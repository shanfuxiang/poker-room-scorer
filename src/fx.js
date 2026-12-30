import confetti from 'canvas-confetti';
import { POKE_PROPS } from './sound.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureFxLayers() {
  if (!document.getElementById('danmaku-layer')) {
    const dm = document.createElement('div');
    dm.id = 'danmaku-layer';
    dm.className = 'fixed top-14 left-0 right-0 z-40 pointer-events-none overflow-hidden h-36';
    document.body.appendChild(dm);
  }
  if (!document.getElementById('fx-projectile-layer')) {
    const fx = document.createElement('div');
    fx.id = 'fx-projectile-layer';
    fx.className = 'fixed inset-0 z-50 pointer-events-none overflow-hidden';
    document.body.appendChild(fx);
  }
  if (!document.getElementById('counter-attack-slot')) {
    const slot = document.createElement('div');
    slot.id = 'counter-attack-slot';
    slot.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none w-full max-w-[440px] px-4 flex justify-center';
    document.body.appendChild(slot);
  }
}

// ============================================================
// 1. REAL HORIZONTAL SCROLLING DANMAKU (3 staggered lanes)
// ============================================================
let nextLane = 0;
export function shootDanmaku(emoji, text, { highlight = false } = {}) {
  ensureFxLayers();
  const layer = document.getElementById('danmaku-layer');
  if (!layer) return;

  const lane = nextLane % 3;
  nextLane++;
  const el = document.createElement('div');
  el.className = `danmaku-item ${highlight ? 'danmaku-highlight' : ''}`;
  el.style.top = `${lane * 40 + 4}px`;
  el.innerHTML = `<span class="text-sm leading-none">${esc(emoji)}</span><span>${esc(text)}</span>`;
  layer.appendChild(el);

  // Measure width & animate smoothly from right edge to past left edge
  const w = el.offsetWidth || 200;
  const startX = window.innerWidth + 16;
  const endX = -(w + 40);
  const duration = Math.min(6800, Math.max(4300, 3900 + text.length * 85));

  const anim = el.animate(
    [
      { transform: `translate3d(${startX}px, 0, 0)`, opacity: 0.96 },
      { transform: `translate3d(${endX}px, 0, 0)`, opacity: 0.96 }
    ],
    { duration, easing: 'linear', fill: 'forwards' }
  );
  const cleanup = () => el.remove();
  anim.onfinish = cleanup;
  setTimeout(cleanup, duration + 600);
}

// ============================================================
// 2. ARC FLYING PROJECTILE + CARD IMPACT + COMBO BADGE
// ============================================================
export function launchPropProjectile({ actorId, targetId, propType, emoji, combo = 1 }) {
  ensureFxLayers();
  const layer = document.getElementById('fx-projectile-layer');
  if (!layer) return;

  const prop = POKE_PROPS.find((p) => p.id === propType) || POKE_PROPS[0];
  const targetCard = document.querySelector(`[data-card-id="${CSS.escape(String(targetId))}"]`);
  if (!targetCard) return;

  const tRect = targetCard.getBoundingClientRect();
  const endX = tRect.left + tRect.width * 0.5;
  const endY = tRect.top + tRect.height * 0.5;

  // Start from actor's card if on screen, otherwise bottom center
  const actorCard = actorId ? document.querySelector(`[data-card-id="${CSS.escape(String(actorId))}"]`) : null;
  let startX = window.innerWidth * 0.5;
  let startY = window.innerHeight - 60;
  if (actorCard && actorCard !== targetCard) {
    const aRect = actorCard.getBoundingClientRect();
    startX = aRect.left + aRect.width * 0.25;
    startY = aRect.top + aRect.height * 0.5;
  }

  const midX = (startX + endX) * 0.5 + (startX <= endX ? 46 : -46);
  const midY = Math.min(startY, endY) - 64;

  const flyer = document.createElement('div');
  flyer.className = 'fixed left-0 top-0 text-4xl select-none drop-shadow-lg';
  flyer.textContent = emoji || prop.emoji;
  layer.appendChild(flyer);

  const flyAnim = flyer.animate(
    [
      { transform: `translate3d(${startX - 20}px, ${startY - 20}px, 0) scale(0.6) rotate(-25deg)`, opacity: 0.85 },
      { transform: `translate3d(${midX - 20}px, ${midY - 20}px, 0) scale(1.35) rotate(160deg)`, opacity: 1, offset: 0.52 },
      { transform: `translate3d(${endX - 20}px, ${endY - 20}px, 0) scale(1.1) rotate(360deg)`, opacity: 1 }
    ],
    { duration: 360, easing: 'cubic-bezier(0.25, 0.75, 0.4, 1)', fill: 'forwards' }
  );

  flyAnim.onfinish = () => {
    flyer.remove();

    // Trigger card hit animation
    const fxClass =
      prop.hitFx === 'boom'
        ? 'card-hit-boom'
        : prop.hitFx === 'wobble'
        ? 'card-hit-wobble'
        : prop.hitFx === 'glow'
        ? 'card-hit-glow'
        : 'card-hit-shake';
    targetCard.classList.remove('card-hit-shake', 'card-hit-boom', 'card-hit-wobble', 'card-hit-glow');
    void targetCard.offsetWidth;
    targetCard.classList.add(fxClass);
    setTimeout(() => targetCard.classList.remove(fxClass), 650);

    // Impact burst + combo label
    const burst = document.createElement('div');
    burst.className = 'fixed left-0 top-0 flex flex-col items-center pointer-events-none select-none';
    burst.style.left = `${endX}px`;
    burst.style.top = `${endY}px`;
    burst.innerHTML = `
      <div class="impact-pop text-5xl leading-none drop-shadow-md">${esc(prop.splat || emoji)}</div>
      ${combo >= 2 ? `<div class="combo-pop -mt-1 px-2.5 py-0.5 rounded-full text-xs font-black text-white shadow-md" style="background: linear-gradient(135deg, #f97316, #ef4444)">${combo} 连击!</div>` : ''}
    `;
    layer.appendChild(burst);
    setTimeout(() => burst.remove(), 1150);

    // Mini confetti burst for flowers / cheers / bombs
    if (prop.id === 'bomb' || prop.id === 'flower' || prop.id === 'cheers') {
      try {
        confetti({
          particleCount: prop.id === 'bomb' ? 28 : 22,
          spread: prop.id === 'bomb' ? 85 : 55,
          startVelocity: 22,
          scalar: 0.78,
          origin: {
            x: Math.min(0.92, Math.max(0.08, endX / window.innerWidth)),
            y: Math.min(0.9, Math.max(0.1, endY / window.innerHeight))
          },
          colors:
            prop.id === 'bomb'
              ? ['#ef4444', '#f97316', '#facc15', '#1f2937']
              : ['#f43f5e', '#fb7185', '#fbbf24', '#34d399'],
          disableForReducedMotion: true
        });
      } catch (_) {}
    }
  };
}

// ============================================================
// 3. ONE-TAP COUNTER-ATTACK PILL WHEN YOU GET HIT
// ============================================================
let counterTimer = null;
export function showCounterAttackPill({ actorName, emoji, onCounter }) {
  ensureFxLayers();
  const slot = document.getElementById('counter-attack-slot');
  if (!slot) return;
  clearTimeout(counterTimer);

  slot.innerHTML = `
    <button id="btn-instant-counter" type="button"
      class="pointer-events-auto btn-press sheet-in px-4 py-2 rounded-full text-xs font-extrabold text-white shadow-xl flex items-center gap-2 border border-white/25"
      style="background: linear-gradient(135deg, #e5423b, #f97316)">
      <span>${esc(emoji)} 被 ${esc(actorName)} 袭击了！</span>
      <span class="px-2 py-0.5 rounded-full bg-white/20">💣 点我反击</span>
    </button>
  `;
  const btn = document.getElementById('btn-instant-counter');
  btn.addEventListener('click', () => {
    clearTimeout(counterTimer);
    slot.innerHTML = '';
    onCounter?.();
  });
  counterTimer = setTimeout(() => { slot.innerHTML = ''; }, 4600);
}

// ============================================================
// 4. FULL-TABLE FIREWORKS / CONFETTI CELEBRATION
// ============================================================
export function fireConfetti(big = false) {
  try {
    confetti({
      particleCount: big ? 72 : 40,
      spread: big ? 74 : 58,
      startVelocity: 32,
      origin: { y: 0.72 },
      colors: ['#f59e0b', '#e5423b', '#3b38c2', '#10b981', '#fde047'],
      disableForReducedMotion: true
    });
  } catch (_) {}
}

export function launchTableFireworks() {
  try {
    const origins = [
      { x: 0.25, y: 0.58 },
      { x: 0.75, y: 0.52 },
      { x: 0.5, y: 0.42 }
    ];
    origins.forEach((origin, i) => {
      setTimeout(() => {
        confetti({
          particleCount: 48,
          spread: 95,
          startVelocity: 34,
          origin,
          colors: ['#f59e0b', '#ef4444', '#a855f7', '#10b981', '#38bdf8', '#fde047'],
          disableForReducedMotion: true
        });
      }, i * 240);
    });
  } catch (_) {}
}

// ============================================================
// 5. FULL-SCREEN TAKEOVER ("全屏霸屏动效") ENGINE (6 CINEMA MODES)
// ============================================================
let takeoverTimer = null;

export function launchFullScreenTakeover(type, { title, subtitle, actorName } = {}) {
  const existing = document.getElementById('takeover-stage');
  if (existing) existing.remove();
  clearTimeout(takeoverTimer);

  const stage = document.createElement('div');
  stage.id = 'takeover-stage';
  stage.className = 'fixed inset-0 z-[70] flex items-center justify-center overflow-hidden select-none takeover-fade-in';

  const byline = actorName ? `由 ${actorName} 触发 · 轻触任意处提前关闭` : '轻触任意处提前关闭';
  const appEl = document.getElementById('app');

  const dismiss = () => {
    clearTimeout(takeoverTimer);
    stage.classList.add('takeover-fade-out');
    setTimeout(() => stage.remove(), 260);
  };
  stage.addEventListener('click', dismiss);

  if (type === 'king_bomb') {
    stage.style.background = 'radial-gradient(circle at center, rgba(239,68,68,0.42) 0%, rgba(15,10,18,0.82) 72%)';
    if (appEl) {
      appEl.classList.remove('screen-quake');
      void appEl.offsetWidth;
      appEl.classList.add('screen-quake');
      setTimeout(() => appEl.classList.remove('screen-quake'), 720);
    }
    try { navigator.vibrate?.([140, 40, 180, 40, 120]); } catch (_) {}
    stage.innerHTML = `
      <div class="takeover-shockwave"></div>
      <div class="takeover-shockwave" style="animation-delay: 180ms;"></div>
      <div class="takeover-banner relative z-10 text-center px-6 py-6 rounded-3xl border border-red-400/50 max-w-[88vw]"
        style="background: linear-gradient(155deg, rgba(185,28,28,0.92), rgba(24,10,16,0.95)); box-shadow: 0 24px 64px rgba(239,68,68,0.55)">
        <div class="text-6xl mb-2 drop-shadow-lg">🚀💥</div>
        <div class="text-2xl sm:text-3xl font-black tracking-wide text-amber-300 drop-shadow">${esc(title || '超级王炸 · 轰炸全场！')}</div>
        <div class="text-sm font-bold text-white/90 mt-1.5">${esc(subtitle || '全场起立避让，气场拉满！')}</div>
        <div class="text-[11px] text-white/55 mt-3">${esc(byline)}</div>
      </div>
    `;
    try {
      confetti({ particleCount: 90, spread: 120, startVelocity: 42, origin: { y: 0.52 }, colors: ['#ef4444', '#f97316', '#facc15', '#ffffff'] });
    } catch (_) {}
  } else if (type === 'gold_rain') {
    stage.style.background = 'radial-gradient(circle at center, rgba(245,158,11,0.34) 0%, rgba(16,12,6,0.78) 76%)';
    const coins = Array.from({ length: 30 }, (_, i) => {
      const left = (i * 3.4 + (i % 3) * 2) % 98;
      const delay = (i * 75) % 1300;
      const dur = 1650 + (i % 5) * 240;
      const sym = i % 4 === 0 ? '💰' : i % 4 === 1 ? '🪙' : i % 4 === 2 ? '✨' : '👑';
      const sz = 24 + (i % 3) * 8;
      return `<span class="takeover-rain-drop" style="left:${left}%; font-size:${sz}px; animation-delay:${delay}ms; animation-duration:${dur}ms">${sym}</span>`;
    }).join('');
    stage.innerHTML = `
      <div class="takeover-sunburst"></div>
      <div class="absolute inset-0 pointer-events-none overflow-hidden">${coins}</div>
      <div class="takeover-banner relative z-10 text-center px-6 py-6 rounded-3xl border border-amber-300/60 max-w-[88vw]"
        style="background: linear-gradient(155deg, rgba(180,83,9,0.92), rgba(28,18,6,0.95)); box-shadow: 0 24px 64px rgba(245,158,11,0.48)">
        <div class="text-6xl mb-2 drop-shadow-lg">👑💰</div>
        <div class="text-2xl sm:text-3xl font-black tracking-wide text-amber-200 drop-shadow">${esc(title || '赌神降临 · 满屏金币雨！')}</div>
        <div class="text-sm font-bold text-white/95 mt-1.5">${esc(subtitle || '财神附体，把把收米挡不住！')}</div>
        <div class="text-[11px] text-amber-100/60 mt-3">${esc(byline)}</div>
      </div>
    `;
  } else if (type === 'spring_bloom') {
    stage.style.background = 'radial-gradient(circle at center, rgba(236,72,153,0.28) 0%, rgba(30,12,24,0.72) 78%)';
    const petals = Array.from({ length: 32 }, (_, i) => {
      const left = (i * 3.3) % 100;
      const delay = (i * 80) % 1400;
      const dur = 1900 + (i % 4) * 320;
      const sym = i % 3 === 0 ? '🌸' : i % 3 === 1 ? '🌺' : '✨';
      const sz = 20 + (i % 3) * 7;
      return `<span class="takeover-petal-drop" style="left:${left}%; font-size:${sz}px; animation-delay:${delay}ms; animation-duration:${dur}ms">${sym}</span>`;
    }).join('');
    stage.innerHTML = `
      <div class="absolute inset-0 pointer-events-none overflow-hidden">${petals}</div>
      <div class="takeover-banner relative z-10 text-center px-6 py-6 rounded-3xl border border-pink-300/60 max-w-[88vw]"
        style="background: linear-gradient(155deg, rgba(190,24,93,0.9), rgba(45,12,32,0.94)); box-shadow: 0 24px 64px rgba(236,72,153,0.45)">
        <div class="text-6xl mb-2 drop-shadow-lg">🌸✨</div>
        <div class="text-2xl sm:text-3xl font-black tracking-wide text-pink-100 drop-shadow">${esc(title || '春天清场 · 满屏花雨！')}</div>
        <div class="text-sm font-bold text-white/95 mt-1.5">${esc(subtitle || '对手一张未出，优雅拿下全桌！')}</div>
        <div class="text-[11px] text-pink-100/60 mt-3">${esc(byline)}</div>
      </div>
    `;
  } else if (type === 'tomato_storm') {
    stage.style.background = 'rgba(20, 12, 10, 0.56)';
    const splats = Array.from({ length: 16 }, (_, i) => {
      const x = 8 + ((i * 23 + (i % 4) * 11) % 84);
      const y = 10 + ((i * 19 + (i % 3) * 13) % 76);
      const delay = i * 65;
      const sym = i % 3 === 0 ? '🍳' : '🍅';
      const sz = 44 + (i % 3) * 14;
      return `<span class="takeover-splat-glass" style="left:${x}%; top:${y}%; font-size:${sz}px; animation-delay:${delay}ms">${sym}</span>`;
    }).join('');
    stage.innerHTML = `
      <div class="absolute inset-0 pointer-events-none overflow-hidden">${splats}</div>
      <div class="takeover-banner relative z-10 text-center px-6 py-5 rounded-3xl border border-orange-300/60 max-w-[86vw]"
        style="background: linear-gradient(155deg, rgba(194,65,12,0.92), rgba(38,14,8,0.94)); box-shadow: 0 20px 56px rgba(249,115,22,0.45)">
        <div class="text-5xl mb-1.5">🍅🍳</div>
        <div class="text-xl sm:text-2xl font-black text-amber-100">${esc(title || '全屏番茄糊脸风暴！')}</div>
        <div class="text-xs font-bold text-white/90 mt-1">${esc(subtitle || '屏幕全是番茄酱，快拿雨刷刮一刮！')}</div>
        <div class="text-[11px] text-white/60 mt-2.5">${esc(byline)}</div>
      </div>
    `;
  } else if (type === 'lightning_hurry') {
    stage.style.background = 'radial-gradient(circle at center, rgba(234,179,8,0.32) 0%, rgba(12,14,24,0.84) 74%)';
    try { navigator.vibrate?.([100, 60, 100, 60, 140]); } catch (_) {}
    stage.innerHTML = `
      <div class="takeover-flash-strobe"></div>
      <div class="takeover-hazard-stripe top-0"></div>
      <div class="takeover-hazard-stripe bottom-0"></div>
      <div class="takeover-banner relative z-10 text-center px-6 py-6 rounded-3xl border-2 border-yellow-400/80 max-w-[88vw]"
        style="background: linear-gradient(155deg, rgba(30,27,75,0.94), rgba(15,18,32,0.96)); box-shadow: 0 24px 64px rgba(234,179,8,0.45)">
        <div class="text-6xl mb-2 animate-bounce">⚡⏰</div>
        <div class="text-2xl sm:text-3xl font-black tracking-wide text-yellow-300">${esc(title || '全屏闪电催牌警报！')}</div>
        <div class="text-sm font-bold text-white/95 mt-1.5">${esc(subtitle || '快点出牌吧，花儿都要谢成干花了！')}</div>
        <div class="text-[11px] text-yellow-100/60 mt-3">${esc(byline)}</div>
      </div>
    `;
  } else {
    // grand_fireworks
    stage.style.background = 'radial-gradient(circle at center, rgba(88,28,135,0.36) 0%, rgba(8,10,24,0.82) 78%)';
    stage.innerHTML = `
      <div class="takeover-banner relative z-10 text-center px-6 py-6 rounded-3xl border border-purple-300/50 max-w-[88vw]"
        style="background: linear-gradient(155deg, rgba(76,29,149,0.9), rgba(15,12,36,0.94)); box-shadow: 0 24px 64px rgba(139,92,246,0.45)">
        <div class="text-6xl mb-2 drop-shadow-lg">🎆🎇</div>
        <div class="text-2xl sm:text-3xl font-black tracking-wide text-amber-200">${esc(title || '豪华礼花盛典！')}</div>
        <div class="text-sm font-bold text-white/95 mt-1.5">${esc(subtitle || '承包今晚全桌烟花，祝各位把把好牌！')}</div>
        <div class="text-[11px] text-purple-100/60 mt-3">${esc(byline)}</div>
      </div>
    `;
    launchTableFireworks();
    setTimeout(() => launchTableFireworks(), 750);
  }

  document.body.appendChild(stage);
  takeoverTimer = setTimeout(dismiss, 3100);
}

// ============================================================
// 5. FLYING POKER CHIPS ON EVERY SCORE TRANSFER
// ============================================================
export function launchScoreChips(items, { potId = '__POT__' } = {}) {
  if (!Array.isArray(items) || !items.length) return;
  ensureFxLayers();
  const layer = document.getElementById('fx-projectile-layer');
  if (!layer) return;

  const getAnchorCenter = (id) => {
    let el = null;
    if (id === potId) {
      el = document.querySelector('.poker-table-felt') || document.querySelector('.pot-banner');
    } else {
      el = document.querySelector(`[data-card-id="${CSS.escape(String(id))}"]`);
    }
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5, el };
  };

  items.slice(0, 6).forEach((it, itemIdx) => {
    const fromPos = getAnchorCenter(it.fromId);
    const toPos = getAnchorCenter(it.toId);
    if (!fromPos || !toPos) return;
    if (Math.hypot(toPos.x - fromPos.x, toPos.y - fromPos.y) < 18) return;

    const amt = Number(it.amount) || 1;
    const chipCount = amt >= 30 ? 6 : amt >= 10 ? 5 : 3;

    for (let c = 0; c < chipCount; c++) {
      const chip = document.createElement('div');
      chip.className = 'fixed left-0 top-0 pointer-events-none select-none flex items-center justify-center rounded-full font-black text-[11px]';
      chip.style.cssText =
        'width: 24px; height: 24px; background: radial-gradient(circle at 32% 30%, #fef08a 0%, #f59e0b 55%, #b45309 100%); color: #451a03; border: 2px dashed rgba(255,255,255,0.75); box-shadow: 0 6px 14px rgba(180,83,9,0.45);';
      chip.textContent = '♠';
      layer.appendChild(chip);

      const jitterX = (Math.random() - 0.5) * 26;
      const jitterY = (Math.random() - 0.5) * 18;
      const midX = (fromPos.x + toPos.x) * 0.5 + jitterX;
      const midY = Math.min(fromPos.y, toPos.y) - 38 + jitterY;
      const delay = itemIdx * 60 + c * 52;
      const dur = 420 + Math.round(Math.random() * 90);

      const anim = chip.animate(
        [
          { transform: `translate3d(${fromPos.x - 12}px, ${fromPos.y - 12}px, 0) scale(0.55) rotate(0deg)`, opacity: 0 },
          { transform: `translate3d(${fromPos.x - 12}px, ${fromPos.y - 12}px, 0) scale(1) rotate(40deg)`, opacity: 1, offset: 0.14 },
          { transform: `translate3d(${midX - 12}px, ${midY - 12}px, 0) scale(1.12) rotate(200deg)`, opacity: 1, offset: 0.56 },
          { transform: `translate3d(${toPos.x - 12}px, ${toPos.y - 12}px, 0) scale(0.75) rotate(360deg)`, opacity: 0.15 }
        ],
        { duration: dur, delay, easing: 'cubic-bezier(0.22, 0.8, 0.36, 1)', fill: 'forwards' }
      );
      const chipDone = () => chip.remove();
      anim.onfinish = chipDone;
      setTimeout(chipDone, delay + dur + 500);
    }
  });
}

// ============================================================
// 6. SEAT AVATAR INSTANT SPEECH BUBBLE (TAUNTS & BARRAGE)
// ============================================================
const activeSeatBubbles = new Map();

export function showSeatBubble(seatId, emoji, text) {
  if (!seatId || !text) return;
  ensureFxLayers();
  const layer = document.getElementById('fx-projectile-layer');
  if (!layer) return;

  const targetCard = document.querySelector(`[data-card-id="${CSS.escape(String(seatId))}"]`);
  if (!targetCard) return;
  const r = targetCard.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return;

  const key = String(seatId);
  const prev = activeSeatBubbles.get(key);
  if (prev) {
    clearTimeout(prev.timer);
    prev.el.remove();
    activeSeatBubbles.delete(key);
  }

  const trimmed = String(text).trim();
  const displayText = trimmed.length > 26 ? `${trimmed.slice(0, 25)}…` : trimmed;
  const placeBelow = r.top < 78;

  const bubble = document.createElement('div');
  bubble.className = 'fixed left-0 top-0 pointer-events-none select-none';
  bubble.style.cssText = 'z-index: 55; max-width: 220px; will-change: transform, opacity;';
  bubble.innerHTML = `
    <div style="
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 6px 11px;
      border-radius: 14px;
      font-size: 12px;
      font-weight: 800;
      line-height: 1.3;
      color: var(--ink, #171923);
      background: var(--surface, #ffffff);
      border: 1.5px solid color-mix(in srgb, var(--brand, #3b38c2) 38%, var(--border, #e5e7eb));
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.22);
      word-break: break-word;
    ">
      ${emoji ? `<span style="font-size: 14px; line-height: 1; flex-shrink: 0;">${esc(emoji)}</span>` : ''}
      <span>${esc(displayText)}</span>
      <span data-bubble-tail style="
        position: absolute;
        ${placeBelow ? 'top: -6px;' : 'bottom: -6px;'}
        left: 50%;
        width: 10px;
        height: 10px;
        transform: translateX(-50%) rotate(45deg);
        background: var(--surface, #ffffff);
        ${placeBelow
          ? 'border-left: 1.5px solid color-mix(in srgb, var(--brand, #3b38c2) 38%, var(--border, #e5e7eb)); border-top: 1.5px solid color-mix(in srgb, var(--brand, #3b38c2) 38%, var(--border, #e5e7eb));'
          : 'border-right: 1.5px solid color-mix(in srgb, var(--brand, #3b38c2) 38%, var(--border, #e5e7eb)); border-bottom: 1.5px solid color-mix(in srgb, var(--brand, #3b38c2) 38%, var(--border, #e5e7eb));'}
      "></span>
    </div>
  `;
  layer.appendChild(bubble);

  const bw = bubble.offsetWidth || 140;
  const bh = bubble.offsetHeight || 34;
  const anchorX = r.left + r.width * 0.5;
  const minLeft = 10;
  const maxLeft = Math.max(minLeft, window.innerWidth - bw - 10);
  const left = Math.min(maxLeft, Math.max(minLeft, anchorX - bw * 0.5));
  const top = placeBelow ? r.bottom + 8 : Math.max(8, r.top - bh - 10);

  bubble.style.left = `${Math.round(left)}px`;
  bubble.style.top = `${Math.round(top)}px`;

  // Point the speech bubble tail directly at the avatar center even when clamped near screen edge
  const tail = bubble.querySelector('[data-bubble-tail]');
  if (tail) {
    const tailX = Math.min(bw - 16, Math.max(16, anchorX - left));
    tail.style.left = `${Math.round(tailX)}px`;
  }

  const dy = placeBelow ? -8 : 8;
  bubble.animate(
    [
      { transform: `translate3d(0, ${dy}px, 0) scale(0.75)`, opacity: 0 },
      { transform: 'translate3d(0, 0, 0) scale(1.04)', opacity: 1, offset: 0.65 },
      { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 }
    ],
    { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
  );

  const removeBubble = () => {
    bubble.remove();
    if (activeSeatBubbles.get(key)?.el === bubble) {
      activeSeatBubbles.delete(key);
    }
  };

  const timer = setTimeout(() => {
    const out = bubble.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
        { transform: `translate3d(0, ${placeBelow ? 6 : -8}px, 0) scale(0.92)`, opacity: 0 }
      ],
      { duration: 260, easing: 'ease-in', fill: 'forwards' }
    );
    out.onfinish = removeBubble;
    setTimeout(removeBubble, 400);
  }, 3000);

  activeSeatBubbles.set(key, { el: bubble, timer });
}

