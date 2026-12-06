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

  function press(el) {
    const r = el.getBoundingClientRect();
    const opts = { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) {
      const Ctor = type.startsWith("pointer") ? PointerEvent : MouseEvent;
      el.dispatchEvent(new Ctor(type, opts));
    }
    el.click();
  }

  // YouTube chỉ nhận cú bấm chuột thật, bỏ qua cú bấm do tiện ích tạo (đã kiểm tra trên YouTube thật 12/2026).
  // Nên sau khi bấm, nếu quảng cáo vẫn còn thì tua quảng cáo tới cuối: kết quả giống hệt bấm "Bỏ qua".
  // Chỉ tua khi player đang ở chế độ quảng cáo (ad-showing), để không bao giờ tua video chính.
  function finishAd(player) {
    const video = player.querySelector("video");
    if (player.classList.contains("ad-showing") && video && isFinite(video.duration) && video.duration > 0) {
      video.currentTime = video.duration;
      return true;
    }
    return false;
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

  let pressedAt = 0, pressedBtn = null, triedSeek = false, triedTrusted = false;
  function tick() {
    for (const player of document.querySelectorAll(".html5-video-player")) {
      if (!isAdPlaying(player)) continue;
      const btn = findSkipButton(player);
      if (!btn) continue;
      const now = Date.now();
      if (btn !== pressedBtn || now - pressedAt > 4000) {
        pressedBtn = btn; pressedAt = now; triedSeek = false; triedTrusted = false;
        press(btn);
        toast(player);
        report("skipped");
        console.info("[YouTube Skip] đã bấm Bỏ qua quảng cáo");
      } else if (now - pressedAt > 250 && !triedSeek) {
        triedSeek = true;  // đã bấm mà quảng cáo vẫn còn: tua quảng cáo tới cuối
        if (finishAd(player)) console.info("[YouTube Skip] YouTube không nhận cú bấm, tua quảng cáo tới cuối");
      } else if (now - pressedAt > 900 && !triedTrusted) {
        // Vẫn còn (vd. quảng cáo đang dừng hoặc đứng ở màn hình chờ): nhờ background bấm bằng cú bấm thật.
        triedTrusted = true;
        const r = btn.getBoundingClientRect();
        report("trusted-click", { x: r.left + r.width / 2, y: r.top + r.height / 2 });
        console.info("[YouTube Skip] dùng cú bấm thật (chrome.debugger)");
      }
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
