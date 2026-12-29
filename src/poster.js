/**
 * Local Canvas PNG Scorecard Poster Generator (zero external dependencies)
 * Draws a crisp retina scorecard image with real player avatars, awards strip,
 * and smooth trend curves — ready to save & share into WeChat groups.
 */

import { getAvatarImageSrc } from './avatars.js';

const POSTER_PALETTES = {
  indigo: {
    bg: '#f3f5fc',
    card: '#ffffff',
    subtle: '#f5f7fd',
    border: '#e2e7f4',
    brand1: '#3b38c2',
    brand2: '#252194',
    brandInk: '#ffffff',
    ink: '#141928',
    muted: '#667085',
    pos: '#e5423b',
    neg: '#109e85',
    amber: '#d97706',
    amberBg: '#fef3c7',
    series: ['#3b38c2', '#e5423b', '#109e85', '#d97706', '#8b5cf6', '#0284c7']
  },
  jade: {
    bg: '#f2f6f4',
    card: '#ffffff',
    subtle: '#f3f8f6',
    border: '#dce8e2',
    brand1: '#0e6f56',
    brand2: '#074535',
    brandInk: '#ffffff',
    ink: '#13221c',
    muted: '#5c7369',
    pos: '#dc3f38',
    neg: '#0f9d7e',
    amber: '#b45309',
    amberBg: '#fef3c7',
    series: ['#0e6f56', '#dc3f38', '#2563eb', '#d97706', '#7c3aed', '#0891b2']
  },
  dark: {
    bg: '#0c0f17',
    card: '#161c29',
    subtle: '#1d2436',
    border: '#293347',
    brand1: '#d4a64a',
    brand2: '#9a6f1f',
    brandInk: '#141108',
    ink: '#f2f5fa',
    muted: '#94a3b8',
    pos: '#f87171',
    neg: '#34d399',
    amber: '#fbbf24',
    amberBg: 'rgba(251,191,36,0.18)',
    series: ['#e6b85c', '#f87171', '#34d399', '#60a5fa', '#c084fc', '#2dd4bf']
  }
};

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fmtSigned(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return v > 0 ? `+${v}` : String(v);
}

function loadImgSafe(src, timeoutMs = 2500) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    img.onload = () => { clearTimeout(timer); finish(img); };
    img.onerror = () => { clearTimeout(timer); finish(null); };
    img.src = src;
  });
}

function drawRoundedAvatar(ctx, img, x, y, size, radius, borderColor, borderWidth = 2.5, fallbackBg = '#e2e8f0') {
  ctx.save();
  roundRect(ctx, x, y, size, size, radius);
  ctx.fillStyle = fallbackBg;
  ctx.fill();
  ctx.clip();
  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const side = Math.min(iw, ih);
    const sx = (iw - side) / 2;
    const sy = (ih - side) / 2;
    ctx.drawImage(img, sx, sy, side, side, x, y, size, size);
  }
  ctx.restore();

  if (borderColor) {
    ctx.save();
    roundRect(ctx, x, y, size, size, radius);
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
    ctx.restore();
  }
}

export async function generateScorecardPoster({ room, seats, metrics, series, titles, themeId, mode = 'round', epochCount = 1 }) {
  const isFullNight = mode === 'full_night';
  const pal = POSTER_PALETTES[themeId] || POSTER_PALETTES.indigo;
  const redPos = room.redPositive !== false;
  const scoreCol = (v) => {
    if (v === 0) return pal.muted;
    return redPos ? (v > 0 ? pal.pos : pal.neg) : (v > 0 ? pal.neg : pal.pos);
  };

  // Preload all player avatars in parallel (WebP / custom upload / SVG data URI)
  const avatarImgs = new Map();
  await Promise.all(
    seats.map(async (s) => {
      const img = await loadImgSafe(getAvatarImageSrc(s.avatar));
      if (img) avatarImgs.set(s.id, img);
    })
  );

  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const rowCount = sorted.length;
  const hasTrend = !isFullNight && series.length > 1;
  const hasAwards = !isFullNight && (room.transfers || []).length > 0 && seats.length >= 2;

  const W = 840;
  const headerH = 228;
  const mvpH = 122;
  const listH = 74 + rowCount * 88;
  const awardsH = hasAwards ? 124 : 0;
  const trendH = hasTrend ? 286 : 0;
  const footerH = 74;
  const H = headerH + mvpH + listH + (hasAwards ? awardsH + 22 : 0) + (hasTrend ? trendH + 24 : 0) + footerH + 74;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, W, H);

  // Curved Brand Header
  const grad = ctx.createLinearGradient(0, 0, W, headerH);
  grad.addColorStop(0, pal.brand1);
  grad.addColorStop(1, pal.brand2);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, headerH - 36);
  ctx.quadraticCurveTo(W / 2, headerH + 22, 0, headerH - 36);
  ctx.closePath();
  ctx.fill();

  // Decorative suit watermarks
  ctx.save();
  ctx.fillStyle = pal.brandInk;
  ctx.globalAlpha = 0.08;
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('♠', 48, 130);
  ctx.fillText('♥', 680, 108);
  ctx.fillText('♦', 735, 190);
  ctx.restore();

  // Header Typography
  ctx.fillStyle = pal.brandInk;
  ctx.textAlign = 'center';
  ctx.font = '600 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.globalAlpha = 0.88;
  ctx.fillText(isFullNight ? '♠ ♥ ♣ ♦  全 晚 累 计 总 榜' : '♠ ♥ ♣ ♦  牌 局 战 绩 海 报', W / 2, 62);
  ctx.globalAlpha = 1;

  ctx.font = '800 42px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(room.name || `多人-${room.roomCode} 房间`, W / 2, 122);

  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  ctx.font = '500 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(
    isFullNight
      ? `房号 ${room.roomCode}  ·  全晚累计 ${epochCount} 轮  ·  ${dateStr}`
      : `房号 ${room.roomCode}  ·  第 ${room.epoch || 1} 轮  ·  共 ${(room.transfers || []).length} 笔  ·  ${dateStr}`,
    W / 2,
    166
  );
  ctx.globalAlpha = 1;

  // MVP Spotlight Card (Overlapping Header, with Real Avatar!)
  const padX = 44;
  const cardW = W - padX * 2;
  let y = headerH - 36;

  const mvp = sorted[0];
  const mvpScore = mvp ? (metrics[mvp.id]?.score || 0) : 0;
  roundRect(ctx, padX, y, cardW, mvpH, 24);
  ctx.fillStyle = pal.card;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = pal.amber;
  ctx.stroke();

  let mvpTextX = padX + 28;
  if (mvp && avatarImgs.has(mvp.id)) {
    drawRoundedAvatar(ctx, avatarImgs.get(mvp.id), padX + 24, y + 25, 72, 20, pal.amber, 3, pal.subtle);
    mvpTextX = padX + 114;
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.amber;
  ctx.font = '700 21px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(isFullNight ? '👑 全晚终极 MVP' : '👑 本场领跑 MVP', mvpTextX, y + 48);

  ctx.fillStyle = pal.ink;
  ctx.font = '800 32px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  const mvpTitle = !isFullNight && mvp && titles[mvp.id] ? ` · ${titles[mvp.id].text}` : '';
  const mvpDisplay = mvp ? `${mvp.name.slice(0, 8)}${mvpTitle}` : '旗鼓相当';
  ctx.fillText(mvpDisplay, mvpTextX, y + 90);

  ctx.textAlign = 'right';
  ctx.fillStyle = scoreCol(mvpScore);
  ctx.font = '800 44px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(`${fmtSigned(mvpScore)} 分`, padX + cardW - 28, y + 78);

  y += mvpH + 22;

  // Player Standings Card (with Real Avatars!)
  roundRect(ctx, padX, y, cardW, listH, 24);
  ctx.fillStyle = pal.card;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = pal.border;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = pal.muted;
  ctx.font = '700 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(isFullNight ? `全晚累计总排行（共 ${epochCount} 轮）` : '实时积分榜', padX + 28, y + 46);
  ctx.textAlign = 'right';
  ctx.fillText('总得分', padX + cardW - 28, y + 46);

  let ry = y + 70;
  const medals = ['🥇', '🥈', '🥉'];
  sorted.forEach((s, idx) => {
    const m = metrics[s.id] || { score: 0, inCount: 0, outCount: 0 };
    const t = titles[s.id];

    // Row subtle bg
    roundRect(ctx, padX + 20, ry, cardW - 40, 74, 18);
    ctx.fillStyle = pal.subtle;
    ctx.fill();

    // Rank medal/number
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ink;
    ctx.font = '700 27px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(medals[idx] || `#${idx + 1}`, padX + 52, ry + 47);

    // Real Avatar
    const avImg = avatarImgs.get(s.id);
    drawRoundedAvatar(
      ctx,
      avImg,
      padX + 82,
      ry + 11,
      52,
      14,
      idx === 0 && m.score > 0 ? pal.amber : pal.border,
      2,
      pal.card
    );

    // Name + title pill
    const nameX = padX + 148;
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.ink;
    ctx.font = '700 25px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    const nameStr = s.name.slice(0, 9);
    ctx.fillText(nameStr, nameX, ry + 36);
    const nameW = ctx.measureText(nameStr).width;

    if (t) {
      ctx.font = '700 17px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      const tw = ctx.measureText(t.text).width + 18;
      roundRect(ctx, nameX + nameW + 10, ry + 15, tw, 26, 13);
      ctx.fillStyle = pal.amberBg;
      ctx.fill();
      ctx.fillStyle = pal.amber;
      ctx.fillText(t.text, nameX + nameW + 19, ry + 34);
    }

    // Sub stats
    ctx.fillStyle = pal.muted;
    ctx.font = '500 18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(`收分 ${m.inCount} 次 · 出分 ${m.outCount} 次`, nameX, ry + 61);

    // Score
    ctx.textAlign = 'right';
    ctx.fillStyle = scoreCol(m.score);
    ctx.font = '800 34px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(fmtSigned(m.score), padX + cardW - 36, ry + 49);

    ry += 88;
  });

  y += listH + 22;

  // Fun Highlights Strip (单笔最猛 / 最长连收 / 牌桌慈善)
  if (hasAwards) {
    const byMaxIn = [...seats].sort((a, b) => (metrics[b.id]?.maxIn || 0) - (metrics[a.id]?.maxIn || 0));
    const byStreak = [...seats].sort((a, b) => (metrics[b.id]?.bestStreak || 0) - (metrics[a.id]?.bestStreak || 0));
    const donor = sorted[sorted.length - 1];
    const items = [
      { emoji: '🔥', label: '单笔最猛', name: byMaxIn[0].name, val: `+${metrics[byMaxIn[0].id]?.maxIn || 0} 分`, col: pal.pos },
      { emoji: '⚡', label: '最长连收', name: byStreak[0].name, val: `${metrics[byStreak[0].id]?.bestStreak || 0} 连收`, col: pal.amber },
      { emoji: '💝', label: '牌桌慈善', name: donor.name, val: `${fmtSigned(metrics[donor.id]?.score || 0)} 分`, col: scoreCol(metrics[donor.id]?.score || 0) }
    ];
    const gap = 16;
    const itemW = (cardW - gap * 2) / 3;
    items.forEach((it, idx) => {
      const ix = padX + idx * (itemW + gap);
      roundRect(ctx, ix, y, itemW, awardsH, 20);
      ctx.fillStyle = pal.card;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = pal.border;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = pal.muted;
      ctx.font = '700 18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(`${it.emoji} ${it.label}`, ix + 18, y + 36);

      ctx.fillStyle = pal.ink;
      ctx.font = '800 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(it.name.slice(0, 8), ix + 18, y + 72);

      ctx.fillStyle = it.col;
      ctx.font = '800 24px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText(it.val, ix + 18, y + 105);
    });
    y += awardsH + 22;
  }

  // Smooth Trend Chart Card
  if (hasTrend) {
    roundRect(ctx, padX, y, cardW, trendH, 24);
    ctx.fillStyle = pal.card;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = pal.border;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.muted;
    ctx.font = '700 22px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText('积分走势曲线', padX + 28, y + 42);

    // Legend inline right
    let lx = padX + cardW - 28;
    ctx.font = '600 18px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    for (let i = seats.length - 1; i >= 0; i--) {
      const s = seats[i];
      const lbl = s.name.slice(0, 6);
      const lw = ctx.measureText(lbl).width;
      ctx.textAlign = 'right';
      ctx.fillStyle = pal.muted;
      ctx.fillText(lbl, lx, y + 40);
      ctx.fillStyle = pal.series[i % pal.series.length];
      ctx.beginPath();
      ctx.arc(lx - lw - 10, y + 34, 5, 0, Math.PI * 2);
      ctx.fill();
      lx -= lw + 30;
    }

    // Plot area
    const px = padX + 64;
    const py = y + 68;
    const pw = cardW - 96;
    const ph = trendH - 106;
    const n = series.length;

    let minV = 0, maxV = 0;
    series.forEach((row) => seats.forEach((s) => {
      const v = row[s.id] || 0;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }));
    if (minV === maxV) { minV = -10; maxV = 10; }
    const span = maxV - minV;
    const yMin = minV - span * 0.14;
    const yMax = maxV + span * 0.14;
    const xp = (idx) => px + (idx / (n - 1)) * pw;
    const yp = (v) => py + ((yMax - v) / (yMax - yMin)) * ph;

    // Gridlines
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.font = '500 17px sans-serif';
    ctx.fillStyle = pal.muted;
    ctx.textAlign = 'right';
    for (let t = 0; t <= 3; t++) {
      const val = yMin + ((yMax - yMin) * t) / 3;
      const gy = yp(val);
      ctx.beginPath();
      ctx.moveTo(px, gy);
      ctx.lineTo(px + pw, gy);
      ctx.stroke();
      ctx.fillText(String(Math.round(val)), px - 10, gy + 5);
    }
    ctx.setLineDash([]);

    // Zero line
    const y0 = yp(0);
    ctx.strokeStyle = pal.muted;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(px, y0);
    ctx.lineTo(px + pw, y0);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Smooth Curves
    seats.forEach((s, si) => {
      const pts = series.map((row, idx) => [xp(idx), yp(row[s.id] || 0)]);
      ctx.strokeStyle = pal.series[si % pal.series.length];
      ctx.lineWidth = 3.6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1] = pts[i - 1];
        const [x2, y2] = pts[i];
        const cx = (x1 + x2) / 2;
        ctx.bezierCurveTo(cx, y1, cx, y2, x2, y2);
      }
      ctx.stroke();
      const [lastX, lastY] = pts[pts.length - 1];
      ctx.fillStyle = pal.series[si % pal.series.length];
      ctx.beginPath();
      ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    y += trendH + 22;
  }

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = pal.muted;
  ctx.font = '600 20px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('多人打牌记分房间 · 实时联机同步 · 长按转发微信群', W / 2, y + 34);

  return canvas.toDataURL('image/png');
}
