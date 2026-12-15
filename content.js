// YouTube Skip: tự bấm "Bỏ qua" khi quảng cáo YouTube cho phép bỏ qua.
// Chỉ làm đúng việc người dùng vẫn bấm tay: đợi nút hiện ra (sau khi đếm ngược xong) rồi bấm.
(() => {
  if (window.__youtubeSkipLoaded) return;  // tránh chạy 2 lần (tự chạy lúc cài + lúc tải trang)
  window.__youtubeSkipLoaded = true;

  // YouTube hay đổi tên class của nút, nên thử nhiều kiểu, cuối cùng tìm theo chữ trên nút.
  const SELECTORS = [
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-ad-skip-button-container button",
    "button[id^='skip-button']",
    "[class*='skip-ad'] button",
    "button[class*='skip']",
  ];
  const SKIP_TEXT = /^(bỏ qua( quảng cáo)?|skip( ads?)?)[\s▶▸►›»>|⏭]*$/i;  // chữ trên nút, có thể kèm mũi tên

  function visible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return false;
    }
    return true;
  }

  const textOf = (el) => (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();

  function findSkipButton(player) {
    for (const sel of SELECTORS) {
      for (const el of player.querySelectorAll(sel)) if (visible(el) && (sel !== "button[class*='skip']" || SKIP_TEXT.test(textOf(el)))) return el;
    }
    for (const el of player.querySelectorAll("button, [role='button']")) {
      if (SKIP_TEXT.test(textOf(el)) && visible(el)) return el;
    }
    return null;
  }

  function isAdPlaying(player) {
    return player.classList.contains("ad-showing") || player.classList.contains("ad-interrupting") ||
      !!player.querySelector(".ytp-ad-player-overlay, .ytp-ad-player-overlay-layout, .video-ads .ytp-ad-module > *");
  }

  function report(kind, extra) {
    try { chrome.runtime.sendMessage({ kind, ...extra }); } catch (e) { /* tiện ích vừa được nạp lại */ }
  }

  function toast(player) {
    const t = document.createElement("div");
    t.textContent = "⏭ Đã bỏ qua quảng cáo";
    Object.assign(t.style, {
      position: "absolute", top: "12px", left: "50%", transform: "translateX(-50%)", zIndex: 9999,
      background: "rgba(0,0,0,.75)", color: "#fff", font: "500 13px/1.4 'Segoe UI', sans-serif",
      padding: "6px 12px", borderRadius: "14px", pointerEvents: "none", transition: "opacity .4s",
    });
    player.appendChild(t);
    setTimeout(() => (t.style.opacity = "0"), 1600);
    setTimeout(() => t.remove(), 2100);
  }

  // Chỉ bấm bằng cú bấm chuột thật (isTrusted), nhờ background gửi qua chrome.debugger.
  // KHÔNG bấm giả (el.click / dispatchEvent) và KHÔNG tua quảng cáo: đã thử trên YouTube thật 12/2026,
  // YouTube nhận cú bấm giả nhưng coi đó là trình chặn quảng cáo và hiện cảnh báo ngay; tua quảng cáo cũng bị bắt.
  const RETRY_MS = 1500, MAX_TRIES = 3;
  let clickedBtn = null, clickedAt = 0, tries = 0, pending = null;
  function tick() {
    const now = Date.now();
    if (pending && (!isAdPlaying(pending.player) || !findSkipButton(pending.player))) {
      toast(pending.player);  // quảng cáo đã qua sau cú bấm
      report("skipped");
      console.info("[YouTube Skip] đã bỏ qua quảng cáo");
      pending = null;
    }
    for (const player of document.querySelectorAll(".html5-video-player")) {
      if (!isAdPlaying(player)) continue;
      const btn = findSkipButton(player);
      if (!btn) continue;
      if (btn === clickedBtn && (now - clickedAt < RETRY_MS || tries >= MAX_TRIES)) continue;
      tries = btn === clickedBtn ? tries + 1 : 1;
      clickedBtn = btn; clickedAt = now; pending = { player };
      const r = btn.getBoundingClientRect();
      // Tab ẩn: bấm chuột không tới được, nên đặt focus vào nút rồi nhờ background nhấn Enter thật.
      let key = false;
      if (document.hidden) { btn.focus({ preventScroll: true }); key = document.activeElement === btn; }
      report("trusted-click", { x: r.left + r.width / 2, y: r.top + r.height / 2, key });
      console.info("[YouTube Skip] bấm Bỏ qua bằng cú bấm thật (lần " + tries + ")");
    }
  }

  console.info("[YouTube Skip] đang chạy trên tab này");
  report("alive");
  setInterval(tick, 250);
  // Tab đang ẩn (bạn ở tab khác): Chrome chỉ cho setInterval chạy ~1 lần/giây, nên kiểm tra thêm mỗi khi
  // video chạy tiếp (timeupdate vẫn phát ~4 lần/giây cả khi tab ẩn) và ngay khi quay lại tab.
  document.addEventListener("timeupdate", (e) => { if (e.target instanceof HTMLVideoElement) tick(); }, true);
  document.addEventListener("visibilitychange", tick);
})();
