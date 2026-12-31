// GZFS — دخول/خروج ملء الشاشة + قفل أفقي للألعاب الأفقية (كل حاجة في try/catch)
(() => {
  if (window.GZFS) return;
  const D = document, H = D.documentElement;
  let want = false, armed = null;
  const isFs = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch {} };
  function enter() {
    try {
      if (isFs()) { lock(); return; }
      const f = H.requestFullscreen || H.webkitRequestFullscreen;
      if (!f) { lock(); return; }
      const p = f.call(H);
      if (p && p.then) p.then(lock, () => {}); else lock();
    } catch {}
  }
  function disarm() {
    if (!armed) return;
    for (const e of ['pointerdown', 'touchend', 'keydown']) D.removeEventListener(e, armed, true);
    armed = null;
  }
  // أول لمسة/ضغطة بعد البدء تدخّل الفل سكرين (المتصفح بيطلب لمسة من اللاعب)
  function arm() {
    if (armed || isFs()) return;
    armed = () => { disarm(); if (want) enter(); };
    for (const e of ['pointerdown', 'touchend', 'keydown']) D.addEventListener(e, armed, true);
  }
  function exit() {
    want = false; disarm();
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch {}
    try { if (isFs()) { const f = D.exitFullscreen || D.webkitExitFullscreen; const p = f && f.call(D); if (p && p.catch) p.catch(() => {}); } } catch {}
  }
  window.GZFS = {
    isFs,
    // من ضغطة (بداية مرحلة): ندخل فورًا
    enter() { want = true; enter(); },
    // بدون ضغطة (بداية جولة جماعية): نجرّب فورًا ولو اترفض نستنى أول لمسة
    auto() { if (want) return; want = true; enter(); setTimeout(() => { if (want && !isFs()) arm(); }, 250); },
    exit,
  };
  // لو اللاعب خرج بنفسه (زر الرجوع/Esc) منرجّعوش غصب
  D.addEventListener('fullscreenchange', () => { if (!isFs()) disarm(); });
})();
