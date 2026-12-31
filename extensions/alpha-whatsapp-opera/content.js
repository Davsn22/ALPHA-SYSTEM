window.addEventListener("message", event => {
  if (event.source !== window) return;
  if (event.data?.source !== "ALPHA-SYSTEM") return;
  if (event.data?.type !== "OPEN_WHATSAPP") return;

  chrome.runtime.sendMessage({
    type: "OPEN_WHATSAPP",
    url: event.data.url
  }, response => {
    const erro = chrome.runtime.lastError;
    window.postMessage({
      source: "ALPHA-WHATSAPP-EXTENSION",
      type: "WHATSAPP_RESULT",
      ok: !erro && response?.ok === true,
      reason: erro ? "EXTENSION_UNAVAILABLE" : response?.reason
    }, "*");
  });
});
