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
        const prevState = win.state === 'fullscreen' ? 'normal' : win.state;

        chrome.storage.session.set({ [storageKey]: prevState }, () => {
          chrome.windows.update(winId, { state: 'fullscreen' }, () => {
            sendResponse({ ok: !chrome.runtime.lastError });
          });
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
});
