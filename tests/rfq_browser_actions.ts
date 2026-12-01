import assert from 'node:assert/strict';
import {
  openRfqPrintDocument,
  triggerRfqDownload,
  type RfqDownloadRuntime
} from '../src/utils/rfqBrowserActions';

const downloadEvents: string[] = [];
const revokedUrls: string[] = [];
const scheduledRevocations: Array<() => void> = [];
let createdBlob: Blob | null = null;
let createdUrl = '';
const body = {
  appendChild(node: Node) {
    (node as unknown as { parentNode: unknown }).parentNode = body;
    downloadEvents.push('append');
    return node;
  },
  removeChild(node: Node) {
    (node as unknown as { parentNode: unknown }).parentNode = null;
    downloadEvents.push('remove');
    return node;
  }
};
const anchor = {
  href: '',
  download: '',
  parentNode: null as unknown,
  click() {
    downloadEvents.push('click');
  }
};
const downloadDocument = {
  createElement(tagName: string) {
    assert.equal(tagName, 'a');
    return anchor as unknown as HTMLElement;
  },
  body
} as unknown as Pick<Document, 'createElement' | 'body'>;
const downloadRuntime: RfqDownloadRuntime = {
  document: downloadDocument,
  createObjectURL(blob) {
    createdBlob = blob;
    createdUrl = 'blob:rfq-test';
    return createdUrl;
  },
  revokeObjectURL(url) {
    revokedUrls.push(url);
  },
  setTimeout(callback, delay) {
    assert.equal(delay, 1000);
    scheduledRevocations.push(callback as () => void);
    return 1;
  }
};

const xlsxBlob = new Blob(['workbook'], {
  type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
});
triggerRfqDownload(xlsxBlob, 'TTVina_RFQ-TEST.xlsx', downloadRuntime);
assert.equal(createdBlob, xlsxBlob, 'download creates a URL for the supplied workbook blob');
assert.equal(anchor.href, createdUrl, 'download link uses the generated object URL');
assert.equal(anchor.download, 'TTVina_RFQ-TEST.xlsx', 'download link preserves the requested filename');
assert.deepEqual(downloadEvents, ['append', 'click', 'remove'], 'download clicks and removes its temporary link');
assert.equal(anchor.parentNode, null, 'temporary download link is detached after clicking');
assert.deepEqual(revokedUrls, [], 'object URL remains valid until its cleanup timer runs');
scheduledRevocations[0]();
assert.deepEqual(revokedUrls, [createdUrl], 'object URL is revoked after the delay');

type PrintWindowHarness = {
  opener: WindowProxy | null;
  document: Pick<Document, 'open' | 'write' | 'close' | 'querySelector'>;
  setTimeout: Window['setTimeout'];
  focus: () => void;
  print: () => void;
};

function makePrintHarness(logoComplete: boolean) {
  const documentEvents: string[] = [];
  const scheduledPrints: Array<() => void> = [];
  const logoListeners = new Map<string, EventListener>();
  let focused = 0;
  let printed = 0;
  const logo = {
    complete: logoComplete,
    addEventListener(eventName: string, listener: EventListenerOrEventListenerObject) {
      assert.ok(eventName === 'load' || eventName === 'error');
      assert.equal(typeof listener, 'function');
      logoListeners.set(eventName, listener as EventListener);
    }
  };
  const printDocument = {
    open() { documentEvents.push('open'); },
    write(html: string) { documentEvents.push(`write:${html}`); },
    close() { documentEvents.push('close'); },
    querySelector(selector: string) {
      assert.equal(selector, 'img');
      return logo as unknown as HTMLImageElement;
    }
  } as unknown as PrintWindowHarness['document'];
  const printWindow = {
    opener: {} as WindowProxy | null,
    document: printDocument,
    setTimeout(callback: TimerHandler, delay?: number) {
      assert.equal(delay, 150);
      assert.equal(typeof callback, 'function');
      scheduledPrints.push(callback as () => void);
      return 1;
    },
    focus() { focused += 1; },
    print() { printed += 1; }
  } as unknown as PrintWindowHarness;
  const browserWindow = {
    open(url: string, target?: string) {
      assert.equal(url, '');
      assert.equal(target, '_blank');
      return printWindow as unknown as WindowProxy;
    }
  } as Pick<Window, 'open'>;

  return {
    browserWindow,
    printWindow,
    documentEvents,
    scheduledPrints,
    logoListeners,
    get focused() { return focused; },
    get printed() { return printed; }
  };
}

for (const eventName of ['load', 'error']) {
  const harness = makePrintHarness(false);
  assert.equal(openRfqPrintDocument('<html>RFQ</html>', harness.browserWindow), true);
  assert.equal(harness.printWindow.opener, null, 'print window cannot access its opener');
  assert.deepEqual(harness.documentEvents, [
    'open',
    'write:<html>RFQ</html>',
    'close'
  ], 'print window receives the complete HTML document');
  assert.equal(harness.scheduledPrints.length, 0, 'printing waits until the logo settles');

  const listener = harness.logoListeners.get(eventName);
  assert.ok(listener, `print resumes when the logo emits ${eventName}`);
  listener.call({} as EventTarget, new Event(eventName));
  assert.equal(harness.scheduledPrints.length, 1, 'logo completion schedules printing once');
  harness.scheduledPrints[0]();
  assert.equal(harness.focused, 1, 'print window receives focus before printing');
  assert.equal(harness.printed, 1, 'print is invoked after the logo settles');
}

const completeLogoHarness = makePrintHarness(true);
assert.equal(openRfqPrintDocument('<html>RFQ</html>', completeLogoHarness.browserWindow), true);
assert.equal(completeLogoHarness.scheduledPrints.length, 1, 'a loaded logo does not delay printing');
completeLogoHarness.scheduledPrints[0]();
assert.equal(completeLogoHarness.printed, 1, 'print works when the logo is already loaded');

const blockedWindow = { open: () => null } as Pick<Window, 'open'>;
assert.equal(openRfqPrintDocument('<html>RFQ</html>', blockedWindow), false, 'blocked popup is reported');

console.log('PASS RFQ browser action assertions');
