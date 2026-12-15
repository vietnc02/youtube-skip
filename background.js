// Chrome chỉ chạy content script cho trang mở SAU khi cài/nạp lại tiện ích.
// Nên khi vừa cài hoặc cập nhật, tự chạy vào các tab YouTube đang mở (không cần F5).
chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({ url: ["https://www.youtube.com/*", "https://m.youtube.com/*", "https://music.youtube.com/*"] });
  for (const tab of tabs) {
    try {
      await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    } catch (e) {
      console.warn("YouTube Skip: không chạy được vào tab", tab.id, e);
    }
  }
});

// Biểu tượng tiện ích: "ON" xanh = đang canh quảng cáo trên tab này; số = đã bỏ qua bao nhiêu quảng cáo ở tab này.
const skipped = {};
chrome.runtime.onMessage.addListener((msg, sender) => {
  const tabId = sender.tab && sender.tab.id;
  if (tabId == null) return;
  if (msg.kind === "trusted-click") { trustedClick(tabId, msg); return; }
  if (msg.kind === "skipped") skipped[tabId] = (skipped[tabId] || 0) + 1;
  const n = skipped[tabId] || 0;
  chrome.action.setBadgeBackgroundColor({ tabId, color: "#1e8e3e" });
  chrome.action.setBadgeText({ tabId, text: n ? String(n) : "ON" });
  chrome.action.setTitle({ tabId, title: n ? `YouTube Skip: đã bỏ qua ${n} quảng cáo ở tab này` : "YouTube Skip: đang canh quảng cáo ở tab này" });
});
chrome.tabs.onRemoved.addListener((tabId) => delete skipped[tabId]);

// YouTube chỉ nhận cú bấm thật (isTrusted). Gắn chrome.debugger vào tab trong tích tắc để bấm "Bỏ qua", rồi gỡ ra ngay.
// Chrome sẽ hiện thanh thông báo "đang gỡ lỗi trình duyệt" trong lúc đó; không đọc hay gửi dữ liệu gì.
// Tab đang ẩn (bạn ở tab khác, cửa sổ bị che/thu nhỏ): cú bấm chuột giả lập bị treo, nên khi đó content.js đặt
// focus vào nút và ở đây nhấn phím Enter thật: trình duyệt biến nó thành cú bấm thật vào nút (đã thử 12/2026).
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

async function trustedClick(tabId, msg) {
  const target = { tabId };
  try {
    await chrome.debugger.attach(target, "1.3");
  } catch (e) {
    console.warn("YouTube Skip: không gắn được debugger", e);
    return;
  }
  try {
    if (msg.key) {
      for (const type of ["keyDown", "keyUp"]) {
        await withTimeout(chrome.debugger.sendCommand(target, "Input.dispatchKeyEvent",
          { type, key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, ...(type === "keyDown" ? { text: "\r" } : {}) }), 3000);
      }
    } else {
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
        await withTimeout(chrome.debugger.sendCommand(target, "Input.dispatchMouseEvent",
          { type, x: msg.x, y: msg.y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 }), 3000);
      }
    }
  } catch (e) {
    console.warn("YouTube Skip: bấm thật thất bại", e);
  } finally {
    chrome.debugger.detach(target).catch(() => {});
  }
}
