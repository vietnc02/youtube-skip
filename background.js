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
  if (msg.kind === "trusted-click") { trustedClick(tabId, msg.x, msg.y); return; }
  if (msg.kind === "skipped") skipped[tabId] = (skipped[tabId] || 0) + 1;
  const n = skipped[tabId] || 0;
  chrome.action.setBadgeBackgroundColor({ tabId, color: "#1e8e3e" });
  chrome.action.setBadgeText({ tabId, text: n ? String(n) : "ON" });
  chrome.action.setTitle({ tabId, title: n ? `YouTube Skip: đã bỏ qua ${n} quảng cáo ở tab này` : "YouTube Skip: đang canh quảng cáo ở tab này" });
});
chrome.tabs.onRemoved.addListener((tabId) => delete skipped[tabId]);

// YouTube chỉ nhận cú bấm thật (isTrusted). Khi bấm thường và tua đều không ăn (quảng cáo đang dừng, đứng ở
// màn hình chờ...), gắn chrome.debugger vào tab trong tích tắc để bấm đúng vào nút "Bỏ qua", rồi gỡ ra ngay.
// Chrome sẽ hiện thanh thông báo "đang gỡ lỗi trình duyệt" trong lúc đó; không đọc hay gửi dữ liệu gì.
async function trustedClick(tabId, x, y) {
  const target = { tabId };
  try {
    await chrome.debugger.attach(target, "1.3");
  } catch (e) {
    console.warn("YouTube Skip: không gắn được debugger", e);
    return;
  }
  try {
    for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
      await chrome.debugger.sendCommand(target, "Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 });
    }
  } catch (e) {
    console.warn("YouTube Skip: bấm thật thất bại", e);
  } finally {
    chrome.debugger.detach(target).catch(() => {});
  }
}
