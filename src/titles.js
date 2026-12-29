/**
 * Dynamic Poker Table Titles Engine ("江湖称号")
 * Computes fun, live-updating badges per player once at least 3 hands have been recorded.
 */
export function computePlayerTitles(seats, metrics, transfers, series) {
  const result = {};
  if (!seats.length || transfers.length < 3) return result;

  // Count bomb tags per player (beneficiary of a '炸弹' hand)
  const bombWins = {};
  for (const tx of transfers) {
    if (tx.tag === '炸弹') {
      const net = {};
      for (const it of tx.items || []) {
        net[it.fromId] = (net[it.fromId] || 0) - Number(it.amount || 0);
        net[it.toId] = (net[it.toId] || 0) + Number(it.amount || 0);
      }
      for (const [sid, delta] of Object.entries(net)) {
        if (delta > 0) bombWins[sid] = (bombWins[sid] || 0) + 1;
      }
    }
  }

  // Track min historical score to spot dramatic comebacks ("翻盘大王")
  const minEver = {};
  seats.forEach((s) => { minEver[s.id] = 0; });
  for (const row of series || []) {
    for (const s of seats) {
      const v = row[s.id] || 0;
      if (v < minEver[s.id]) minEver[s.id] = v;
    }
  }

  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const leader = sorted[0];
  const trailing = sorted[sorted.length - 1];

  for (const s of seats) {
    const m = metrics[s.id];
    if (!m) continue;

    // Priority order so each player gets their most iconic current title
    if (m.streak >= 3) {
      result[s.id] = { text: '连胜战神', tone: 'amber' };
    } else if ((bombWins[s.id] || 0) >= 2) {
      result[s.id] = { text: '炸弹狂魔', tone: 'red' };
    } else if (minEver[s.id] <= -10 && m.score > 0) {
      result[s.id] = { text: '翻盘大王', tone: 'brand' };
    } else if (leader && s.id === leader.id && m.score >= 15) {
      result[s.id] = { text: '牌桌收割机', tone: 'amber' };
    } else if (leader && s.id === leader.id && m.score > 0) {
      result[s.id] = { text: '暂居赌神', tone: 'amber' };
    } else if (trailing && s.id === trailing.id && m.score <= -15) {
      result[s.id] = { text: '慈善大使', tone: 'green' };
    } else if (m.inCount + m.outCount >= 3 && Math.abs(m.score) <= 5) {
      result[s.id] = { text: '稳如泰山', tone: 'muted' };
    }
  }

  return result;
}

/**
 * Detects streak or leader-overtake easter egg announcement on a brand-new transfer.
 */
export function detectVoiceEasterEgg(prevLeaderId, seats, metrics) {
  if (!seats.length) return null;
  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const top = sorted[0];
  const topScore = top ? metrics[top.id]?.score || 0 : 0;

  // Check if any player just hit a 3+ win streak
  const hot = seats.find((s) => (metrics[s.id]?.streak || 0) >= 3 && (metrics[s.id]?.lastDelta || 0) > 0);
  if (hot) {
    const n = metrics[hot.id].streak;
    return {
      speech: `太猛啦！${hot.name} 达成 ${n} 连收，势不可挡！`,
      roastSpeech: `哟，${hot.name} 都 ${n} 连收了，建议另外三家赶紧联合针对一下！`,
      hypeSpeech: `不可阻挡！${hot.name} 豪取 ${n} 连胜，彻底统治牌桌！`,
      toast: `🔥 ${hot.name} 达成 ${n} 连收！`,
      confetti: true
    };
  }

  // Check if a new #1 leader overtook the previous leader
  if (top && topScore > 0 && prevLeaderId && top.id !== prevLeaderId) {
    return {
      speech: `新晋榜首诞生！${top.name} 漂亮反超登顶第一！`,
      roastSpeech: `风水轮流转！${top.name} 偷偷摸摸爬上第一啦！`,
      hypeSpeech: `惊天大逆转！${top.name} 强势登顶榜首！`,
      toast: `👑 ${top.name} 逆袭登顶第 1 名！`,
      confetti: true
    };
  }

  return null;
}
