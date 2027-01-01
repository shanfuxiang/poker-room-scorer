import { POT_ID } from './constants';

export function computePlayerTitles(seats, metrics, transfers) {
  const result = {};
  if (!Array.isArray(seats) || !seats.length) return result;

  const bombWins = {};
  const sweepWins = {};
  const lossStreak = {};
  const curScore = {};
  const minEver = {};

  for (const s of seats) {
    bombWins[s.id] = 0;
    sweepWins[s.id] = 0;
    lossStreak[s.id] = 0;
    curScore[s.id] = 0;
    minEver[s.id] = 0;
  }

  for (const tx of transfers || []) {
    const tag = String(tx.tag || '');
    const items = tx.items || [];
    const net = {};
    for (const it of items) {
      const amt = Number(it.amount) || 0;
      if (it.fromId !== POT_ID) net[it.fromId] = (net[it.fromId] || 0) - amt;
      if (it.toId !== POT_ID) net[it.toId] = (net[it.toId] || 0) + amt;
    }
    for (const [id, d] of Object.entries(net)) {
      if (curScore[id] === undefined) continue;
      curScore[id] += d;
      if (curScore[id] < minEver[id]) minEver[id] = curScore[id];
      if (d < 0) lossStreak[id] = (lossStreak[id] || 0) + 1;
      else if (d > 0) lossStreak[id] = 0;
      if (d > 0 && /炸弹|王炸/.test(tag)) bombWins[id] = (bombWins[id] || 0) + 1;
      if (d > 0 && (/春天|清场/.test(tag) || items.length >= Math.max(2, seats.length - 1))) {
        sweepWins[id] = (sweepWins[id] || 0) + 1;
      }
    }
  }

  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const leader = sorted[0] && (metrics[sorted[0].id]?.score || 0) > 0 ? sorted[0] : null;
  const trailing = sorted[sorted.length - 1] && (metrics[sorted[sorted.length - 1].id]?.score || 0) < 0 ? sorted[sorted.length - 1] : null;

  for (const s of seats) {
    const m = metrics[s.id] || { score: 0, inCount: 0, outCount: 0, streak: 0 };
    if (m.streak >= 3) {
      result[s.id] = { text: '连胜战神', tone: 'amber' };
    } else if ((bombWins[s.id] || 0) >= 2) {
      result[s.id] = { text: '炸弹狂魔', tone: 'red' };
    } else if ((sweepWins[s.id] || 0) >= 1 && m.score > 0) {
      result[s.id] = { text: '清场大师', tone: 'brand' };
    } else if (minEver[s.id] <= -10 && m.score > 0) {
      result[s.id] = { text: '翻盘大王', tone: 'brand' };
    } else if (leader && s.id === leader.id && m.score >= 15) {
      result[s.id] = { text: '牌桌收割机', tone: 'amber' };
    } else if (leader && s.id === leader.id && m.score > 0) {
      result[s.id] = { text: '暂居牌王', tone: 'amber' };
    } else if ((lossStreak[s.id] || 0) >= 3) {
      result[s.id] = { text: '急需转运', tone: 'green' };
    } else if (trailing && s.id === trailing.id && m.score <= -15) {
      result[s.id] = { text: '慈善大使', tone: 'green' };
    } else if (m.inCount + m.outCount >= 3 && Math.abs(m.score) <= 5) {
      result[s.id] = { text: '稳如泰山', tone: 'muted' };
    }
  }
  return result;
}
