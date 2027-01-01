chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type !== "OPEN_WHATSAPP") return false;

  const url = String(message.url || "");
  if (!url.startsWith("https://wa.me/")) {
    sendResponse({ ok: false, reason: "INVALID_URL" });
    return false;
  }

  chrome.windows.getCurrent({ populate: false }, currentWindow => {
    chrome.tabs.query({ url: "*://web.whatsapp.com/*" }, tabs => {
      if (!tabs.length) {
        sendResponse({ ok: false, reason: "NO_WHATSAPP_TAB" });
        return;
      }

      const currentWindowId = currentWindow?.id;
      const tab = tabs.find(t => t.windowId === currentWindowId && t.active)
        || tabs.find(t => t.active)
        || [...tabs].sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];

      chrome.tabs.update(tab.id, { active: true, url }, () => {
        if (chrome.runtime.lastError) {
          sendResponse({ ok: false, reason: "TAB_UPDATE_FAILED" });
          return;
        }
        chrome.windows.update(tab.windowId, { focused: true }, () => {
          sendResponse({ ok: true });
        });
      });
    });
  });

  return true;
});
