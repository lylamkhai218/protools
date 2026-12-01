export interface RfqDownloadRuntime {
  document: Pick<Document, 'createElement' | 'body'>;
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
  setTimeout: Pick<Window, 'setTimeout'>['setTimeout'];
}

export function triggerRfqDownload(
  blob: Blob,
  filename: string,
  runtime: RfqDownloadRuntime = {
    document,
    createObjectURL: value => URL.createObjectURL(value),
    revokeObjectURL: url => URL.revokeObjectURL(url),
    setTimeout: window.setTimeout.bind(window)
  }
): void {
  const url = runtime.createObjectURL(blob);
  const link = runtime.document.createElement('a');
  link.href = url;
  link.download = filename;

  let appended = false;
  try {
    runtime.document.body.appendChild(link);
    appended = true;
    link.click();
  } finally {
    if (appended && link.parentNode === runtime.document.body) {
      runtime.document.body.removeChild(link);
    }
    runtime.setTimeout(() => runtime.revokeObjectURL(url), 1000);
  }
}

export function openRfqPrintDocument(
  html: string,
  browserWindow: Pick<Window, 'open'> = window
): boolean {
  const printWindow = browserWindow.open('', '_blank');
  if (!printWindow) return false;

  printWindow.opener = null;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  const startPrint = () => printWindow.setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 150);
  const logo = printWindow.document.querySelector('img');
  if (logo && !logo.complete) {
    logo.addEventListener('load', startPrint, { once: true });
    logo.addEventListener('error', startPrint, { once: true });
  } else {
    startPrint();
  }

  return true;
}
