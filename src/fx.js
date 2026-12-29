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
  anim.onfinish = () => el.remove();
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
