chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'SET_WINDOW_FULLSCREEN' && sender.tab?.windowId) {
    const winId = sender.tab.windowId;
    const storageKey = `win_state_${winId}`;

    if (msg.enabled) {
      chrome.windows.get(winId, (win) => {
        if (chrome.runtime.lastError || !win) {
          sendResponse({ ok: false, error: chrome.runtime.lastError?.message || 'Window not found' });
          return;
        }
        chrome.storage.session.get([storageKey], (stored) => {
          const alreadySaved = Boolean(stored && typeof stored[storageKey] === 'string');
          const shouldSave = !alreadySaved && Boolean(win.state) && win.state !== 'fullscreen';
          const enterFullscreen = () => {
            if (win.state === 'fullscreen') {
              sendResponse({ ok: true });
              return;
            }
            chrome.windows.update(winId, { state: 'fullscreen' }, () => {
              sendResponse({ ok: !chrome.runtime.lastError });
            });
          };

          if (shouldSave) {
            chrome.storage.session.set({ [storageKey]: win.state }, enterFullscreen);
          } else {
            enterFullscreen();
          }
        });
      });
    } else {
      chrome.storage.session.get([storageKey], (res) => {
        const prevState = (res && res[storageKey]) || 'normal';
        chrome.storage.session.remove([storageKey], () => {
          chrome.windows.update(winId, { state: prevState }, () => {
            sendResponse({ ok: !chrome.runtime.lastError });
          });
        });
      });
    }
    return true;
  }

  if (msg?.type === 'GWRITER_FETCH_EXPORT') {
    const url = String(msg.url || '');
    if (!url) {
      sendResponse({ ok: false, error: 'Missing export URL' });
      return false;
    }

    (async () => {
      let res = null;
      try {
        res = await fetch(url, { credentials: 'include', redirect: 'follow' });
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok) {
          sendResponse({ ok: false, status: res.status, contentType, error: `HTTP ${res.status}` });
          return;
        }
        if (contentType.includes('text/html')) {
          sendResponse({ ok: false, status: res.status, contentType, error: 'Unexpected text/html response' });
          return;
        }

        if (msg.responseType === 'text') {
          const text = await res.text();
          sendResponse({ ok: true, text, contentType });
          return;
        }

        const buf = await res.arrayBuffer();
        const bytes = new Uint8Array(buf);
        let binary = '';
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
          binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
        }
        sendResponse({ ok: true, base64: btoa(binary), contentType });
      } catch (err) {
        sendResponse({
          ok: false,
          status: res?.status,
          error: err?.message || String(err)
        });
      }
    })();

    return true;
  }
});
