/* Keep only an opaque idempotency key and payload digest for uncertain writes. */
(() => {
  const STORAGE_KEY = 'ttvina.production.pending-write.v1';
  let memoryRecord = null;

  function getStorage() {
    try { return window.sessionStorage; } catch (_) { return null; }
  }

  function validRecord(record) {
    return !!record && record.version === 1 && Number.isSafeInteger(record.actorId) && record.actorId > 0 &&
      /^[a-z0-9_]{1,64}$/i.test(record.action || '') && /^[a-f0-9]{64}$/.test(record.fingerprint || '') &&
      /^[a-f0-9]{48}$/.test(record.key || '') && typeof record.persisted === 'boolean';
  }

  function getPending() {
    const storage = getStorage();
    if (storage) {
      try {
        const raw = storage.getItem(STORAGE_KEY);
        if (raw) {
          const record = JSON.parse(raw);
          if (validRecord(record)) return record;
          storage.removeItem(STORAGE_KEY);
        }
      } catch (_) {}
    }
    return memoryRecord;
  }

  async function fingerprint(action, payload) {
    if (!window.crypto || !window.crypto.subtle || typeof TextEncoder === 'undefined') {
      throw new Error('Không thể tạo dấu vân tay an toàn cho yêu cầu. Không gửi thao tác ghi.');
    }
    const bytes = new TextEncoder().encode(action + '\0' + JSON.stringify(payload));
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function newKey() {
    if (!window.crypto || !window.crypto.getRandomValues) throw new Error('Bộ sinh mã yêu cầu an toàn chưa sẵn sàng.');
    return Array.from(window.crypto.getRandomValues(new Uint8Array(24)), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  async function prepare(action, payload, actorId) {
    const id = Number(actorId);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Chưa xác định được tài khoản thực hiện. Tải lại phiên làm việc.');
    const digest = await fingerprint(action, payload);
    const current = getPending();
    if (current) {
      if (current.actorId !== id) {
        const error = new Error('Có thao tác chưa xác nhận của tài khoản khác. Nhờ quản lý đối chiếu trước khi tiếp tục.');
        error.code = 'UNRESOLVED_WRITE';
        throw error;
      }
      if (current.action !== action || current.fingerprint !== digest) {
        const error = new Error('Có thao tác chưa xác nhận. Chỉ gửi lại đúng cùng nội dung để dùng lại mã yêu cầu; nếu cần đổi nội dung, hãy nhờ quản lý đối chiếu trước.');
        error.code = 'UNRESOLVED_WRITE';
        throw error;
      }
      return { key: current.key, persisted: current.persisted, reused: true };
    }

    const record = { version: 1, actorId: id, action, fingerprint: digest, key: newKey(), persisted: false };
    memoryRecord = record;
    const storage = getStorage();
    if (storage) {
      try {
        record.persisted = true;
        storage.setItem(STORAGE_KEY, JSON.stringify(record));
      } catch (_) { record.persisted = false; }
    }
    return { key: record.key, persisted: record.persisted, reused: false };
  }

  function clear(key) {
    const current = getPending();
    if (!current || current.key !== key) return;
    memoryRecord = null;
    const storage = getStorage();
    if (storage) {
      try { storage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }

  async function decodeResponse(response) {
    if (!response || Number(response.status) === 401) return { kind: 'session' };
    if (typeof response.json !== 'function') return { kind: 'invalid' };
    try {
      const body = await response.json();
      if (!body || typeof body !== 'object' || Array.isArray(body)) return { kind: 'invalid' };
      return { kind: 'json', body };
    } catch (error) {
      return { kind: 'invalid', error };
    }
  }

  window.TTVinaProductionRecovery = { prepare, getPending, clear, decodeResponse };
})();
