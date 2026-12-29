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

function pickOne(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Detects streak or leader-overtake easter egg announcement on a brand-new transfer.
 * IMPORTANT: Only triggers streak for a player who actually received points in THIS transfer (txDeltas[s.id] > 0).
 */
export function detectVoiceEasterEgg(prevLeaderId, seats, metrics, txDeltas = {}) {
  if (!seats.length) return null;
  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const top = sorted[0];
  const topScore = top ? metrics[top.id]?.score || 0 : 0;

  // Check if any player who GAINED points in THIS transfer just hit a 3+ win streak
  const hot = seats.find((s) => (txDeltas[s.id] || 0) > 0 && (metrics[s.id]?.streak || 0) >= 3);
  if (hot) {
    const n = metrics[hot.id].streak;
    return {
      winnerName: hot.name,
      speech: pickOne([
        `太猛啦！${hot.name} 达成 ${n} 连收，势不可挡！`,
        `手感滚烫！${hot.name} 已经连续收了 ${n} 把，谁能拦得住？`,
        `财神附体！${hot.name} 豪取 ${n} 连收，气势如虹！`
      ]),
      roastSpeech: pickOne([
        `哟，${hot.name} 都 ${n} 连收了，建议其他人赶紧联合针对一下！`,
        `${hot.name} 已经 ${n} 连收了，你们是真打算把分全送他啊？`,
        `好家伙，${hot.name} 达成 ${n} 连收，今晚的奶茶跑不掉了！`
      ]),
      dramaSpeech: pickOne([
        `家人们谁懂啊，${hot.name} 直接 ${n} 连收，遥遥领先！`,
        `汗流浃背了吧大伙！${hot.name} 开启 ${n} 连胜收割模式！`,
        `太离谱啦！${hot.name} 疯狂 ${n} 连收，纯纯牌桌大魔王！`
      ]),
      hypeSpeech: pickOne([
        `不可阻挡！${hot.name} 豪取 ${n} 连胜，彻底统治牌桌！`,
        `超神连击！${hot.name} 达成 ${n} 连收，全场沸腾！`
      ]),
      toast: `🔥 ${hot.name} 达成 ${n} 连收！`,
      confetti: true
    };
  }

  // Check if a new #1 leader overtook the previous leader
  if (top && topScore > 0 && prevLeaderId && top.id !== prevLeaderId) {
    return {
      winnerName: top.name,
      speech: pickOne([
        `新晋榜首诞生！${top.name} 漂亮反超登顶第一！`,
        `格局变啦！${top.name} 后来居上，拿下全场榜首！`,
        `漂亮逆袭！${top.name} 强势跃居积分第一！`
      ]),
      roastSpeech: pickOne([
        `风水轮流转！${top.name} 偷偷摸摸爬上第一啦！`,
        `前榜首请退位！${top.name} 已经把冠军宝座抢走啦！`,
        `哇哦，${top.name} 居然反超登顶了，今晚请客稳了！`
      ]),
      dramaSpeech: pickOne([
        `惊天反转家人们！${top.name} 直接弯道超车拿下第一！`,
        `榜一大哥换人啦！全体起立恭迎 ${top.name} 登顶！`,
        `${top.name} 遥遥领先！直接抢走全桌第一宝座！`
      ]),
      hypeSpeech: pickOne([
        `惊天大逆转！${top.name} 强势登顶榜首！`,
        `王座易主！${top.name} 正式接管全场第一！`
      ]),
      toast: `👑 ${top.name} 逆袭登顶第 1 名！`,
      confetti: true
    };
  }

  return null;
}
