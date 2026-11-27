/* Local-only OCR. No fuzzy matching and no inventory writes from recognition. */
window.TTVinaScanner = (() => {
  let stream, worker, videoTrack, videoTrackEnded, timer, busy = false, generation = 0, previous = '', hits = 0, done, opener;
  const dialog = () => document.getElementById('scanner-dialog');
  const status = text => { document.getElementById('scan-status').textContent = text; };
  const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function exactMatches(text, tools) {
    if (typeof text !== 'string' || !Array.isArray(tools)) return [];
    return tools.filter(tool => {
      const code = tool && typeof tool.tool_code === 'string' ? tool.tool_code : '';
      if (!code) return false;
      return new RegExp(`(^|[^A-Za-z0-9_./-])${escape(code)}($|[^A-Za-z0-9_./-])`).test(text);
    });
  }
  async function releaseResources() {
    clearTimeout(timer);
    if (videoTrack && videoTrackEnded) videoTrack.removeEventListener('ended', videoTrackEnded);
    videoTrack = null; videoTrackEnded = null;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    const old = worker; worker = null;
    if (old) { try { await old.terminate(); } catch (_) { /* Worker may be terminating a recognition. */ } }
    busy = false;
    const video = document.getElementById('scan-video');
    if (video) video.srcObject = null;
  }
  async function stop() {
    generation++;
    await releaseResources();
    if (dialog().open) dialog().close();
    const returnFocus=opener;opener=null;
    if (returnFocus?.isConnected) returnFocus.focus();
  }
  async function open(callback, tools) {
    const trigger=document.activeElement;
    await stop();
    opener=trigger?.isConnected?trigger:document.getElementById('open-scanner');
    const session = generation;
    done = callback; previous = ''; hits = 0;
    dialog().showModal(); document.getElementById('scan-capture')?.focus(); status('Đang tải bộ đọc và mở camera…');
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.Tesseract) throw new Error('Camera hoặc bộ đọc chưa sẵn sàng. Kiểm tra HTTPS và tải lại trang.');
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      if (session !== generation) { media.getTracks().forEach(t => t.stop()); return; }
      stream = media;
      videoTrack = media.getVideoTracks?.()[0] || null;
      if (videoTrack) {
        videoTrackEnded = async () => {
          if (session !== generation) return;
          await stop();
          window.dispatchEvent(new CustomEvent('production-scan-error', { detail: 'Camera đã bị ngắt. Mở lại máy quét trước khi tiếp tục.' }));
        };
        videoTrack.addEventListener('ended', videoTrackEnded, { once: true });
      }
      const video = document.getElementById('scan-video'); video.srcObject = stream;
      await video.play();
      if (session !== generation) return;
      if (video.videoWidth) video.parentElement.style.aspectRatio = `${video.videoWidth}/${video.videoHeight}`;
      const instance = await Tesseract.createWorker('eng', 1, { workerPath: '/office/vendor/ocr/worker.min.js', corePath: '/office/vendor/ocr/', langPath: '/office/vendor/ocr/', workerBlobURL: false, gzip: true });
      if (session !== generation) { await instance.terminate(); return; }
      worker = instance;
      const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Trình duyệt không khởi tạo được vùng đọc OCR. Đóng và thử lại trên trình duyệt hỗ trợ.');
      async function read() {
        if (busy || session !== generation || !worker) return;
        busy = true;
        try {
          const width = video.videoWidth, height = video.videoHeight;
          if (!width || !height) throw new Error('Đang chờ hình camera.');
          canvas.width = Math.round(width * .8); canvas.height = Math.round(height * .3);
          ctx.drawImage(video, width * .1, height * .35, width * .8, height * .3, 0, 0, canvas.width, canvas.height);
          status('Đang đọc vùng tem. Giữ riêng một hộp trong khung…');
          const result = await worker.recognize(canvas);
          if (session !== generation) return;
          const text = result.data.text;
          const matches = exactMatches(text, tools);
          if (matches.length === 1) {
            const code = matches[0].tool_code;
            hits = code === previous ? hits + 1 : 1; previous = code;
            if (hits >= 2) {
              const callback = done;
              const evidence=canvas.toDataURL('image/jpeg',.8);
              await stop();
              try { await callback(matches[0],evidence); }
              catch(error) { window.dispatchEvent(new CustomEvent('production-scan-error',{detail:error.message||'Không xác nhận được mã đã đọc.'})); }
              return;
            }
            status(`Đang kiểm tra lại mã ${code}. Giữ yên…`);
          } else {
            previous = ''; hits = 0;
            status(matches.length > 1 ? 'Có nhiều mã trong khung. Đưa riêng một hộp vào.' : 'Chưa khớp chính xác mã. Chỉnh ánh sáng hoặc đưa tem rõ hơn vào khung.');
          }
        } catch (error) { if (session === generation) status(error.message || 'Chưa đọc được tem.'); }
        finally { if (session === generation) { busy = false; timer = setTimeout(read, 700); } }
      }
      document.getElementById('scan-capture').onclick = () => { clearTimeout(timer); if (!busy) read(); };
      read();
    } catch (error) {
      if (session !== generation) return;
      await releaseResources();
      status(error.name === 'NotAllowedError' ? 'Chưa có quyền camera. Cho phép camera rồi mở lại.' : (error.message || 'Không mở được camera.'));
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('scan-close').onclick = stop;
    dialog().addEventListener('cancel', event => { event.preventDefault(); stop(); });
    dialog().addEventListener('click', event => { if (event.target === dialog()) { const r=dialog().getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) stop(); } });
  });
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return { open, stop, exactMatches };
})();
