// scripts/index.js
(function () {
  // ====== DOM ======
  const splash      = document.getElementById('splash');
  const countdownEl = document.getElementById('countdown');
  const ddayEl      = document.getElementById('dday');
  const logoEl      = document.getElementById('logo');

  // 🔹 스플래시용 미러 요소
  const countdownSplashEl = document.getElementById('countdown-splash');
  const ddaySplashEl      = document.getElementById('dday-splash');

  // ====== CONFIG ======
  const RELEASE_AT = new Date('2025-12-01T10:00:00+09:00'); // 12월 1일 10시 목표
  const DDAY_DATE  = new Date(RELEASE_AT.getFullYear(), RELEASE_AT.getMonth(), RELEASE_AT.getDate()); // 12/1 00:00
  const FADE_MS = 500;

  // ====== STATE ======
  let ticker = null;
  let lastCountdownText = '';
  let lastDdayText = '';

  // ====== LOTTIE ======
  const animation = bodymovin.loadAnimation({
    container: document.getElementById('bm'),
    renderer: 'svg',
    loop: false,
    autoplay: true,
    path: 'data.json'
  });

  animation.addEventListener('complete', endSplash);
  const fallback = setTimeout(endSplash, 4000);

  function endSplash() {
    clearTimeout(fallback);
    if (!splash.classList.contains('fade')) {
      splash.classList.add('fade');
      setTimeout(() => { splash.remove(); }, FADE_MS);
    }
  }

  // ====== TIMER ======
  updateTimeUI();          // ✅ 스플래시 시작과 동시에 값 갱신
  startAlignedTicker();    // ✅ 1초 정렬 틱 시작

  function startAlignedTicker() {
    const now = Date.now();
    const delay = 1000 - (now % 1000);
    setTimeout(() => {
      updateTimeUI();
      ticker = setInterval(updateTimeUI, 1000);
    }, delay);
  }

  function updateTimeUI() {
    const now = new Date();
    const diffMs = RELEASE_AT.getTime() - now.getTime();

    // ===== 카운트다운 (일:시:분:초) =====
    let countdownText;
    if (diffMs > 0) {
      const { d, h, m, s } = toDHMS(diffMs);
      countdownText = `${pad2(d)}:${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    } else {
      countdownText = '00:00:00:00';
      if (ticker) clearInterval(ticker);
    }

    if (countdownText !== lastCountdownText) {
      // 🔹 메인 + 스플래시 둘 다 갱신
      setText(countdownEl, countdownSplashEl, countdownText);
      lastCountdownText = countdownText;
    }

    // ===== D-day 계산 =====
    const dayMs = 24 * 60 * 60 * 1000;
    const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.floor((+DDAY_DATE - +todayZero) / dayMs);

    let ddayText;
    if (diffDays > 0) {
      ddayText = `D-${diffDays}`;   // 11/6이면 D-25
    } else if (diffDays === 0) {
      ddayText = 'D-day';
    } else {
      const daysPast = Math.floor((+todayZero - +DDAY_DATE) / dayMs);
      ddayText = `D+${daysPast}`;
    }

    if (ddayText !== lastDdayText) {
      // 🔹 메인 + 스플래시 둘 다 갱신
      setText(ddayEl, ddaySplashEl, ddayText);
      lastDdayText = ddayText;
    }
  }

  // ====== UTILS ======
  function toDHMS(ms) {
    const totalSec = Math.floor(ms / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return { d, h, m, s };
  }

  function pad2(n) { return String(Math.max(0, n)).padStart(2, '0'); }

  // 🔹 두 타겟을 동시에 세팅(없는 경우는 무시)
  function setText(primaryEl, mirrorEl, text) {
    if (primaryEl) primaryEl.textContent = text;
    if (mirrorEl)  mirrorEl.textContent  = text;
  }
})();
