/**
 * Dynamic Poker Table Titles Engine ("江湖称号")
 * Computes fun, live-updating badges per player once at least 3 hands have been recorded.
 */
export function computePlayerTitles(seats, metrics, transfers, series) {
  const result = {};
  if (!seats.length || transfers.length < 3) return result;

  // Count bomb / spring / 2v2-double-down wins & consecutive loss streaks per player
  const bombWins = {};
  const sweepWins = {};
  const lossStreak = {};
  seats.forEach((s) => { lossStreak[s.id] = 0; });

  for (const tx of transfers) {
    const net = {};
    for (const it of tx.items || []) {
      net[it.fromId] = (net[it.fromId] || 0) - Number(it.amount || 0);
      net[it.toId] = (net[it.toId] || 0) + Number(it.amount || 0);
    }
    for (const [sid, delta] of Object.entries(net)) {
      if (delta > 0) {
        lossStreak[sid] = 0;
        if (tx.tag === '炸弹' || tx.tag === '2v2炸弹') bombWins[sid] = (bombWins[sid] || 0) + 1;
        if (tx.tag === '春天' || tx.tag === '2v2双下') sweepWins[sid] = (sweepWins[sid] || 0) + 1;
      } else if (delta < 0) {
        lossStreak[sid] = (lossStreak[sid] || 0) + 1;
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

function pickOne(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Detects streak, comeback, or leader-overtake easter egg announcement on a brand-new transfer.
 * IMPORTANT: Only triggers streak for a player who actually received points in THIS transfer (txDeltas[s.id] > 0),
 * and distinguishes active overtake vs passive "躺赢登顶" when the previous leader dropped below #2!
 */
export function detectVoiceEasterEgg(prevLeaderId, seats, metrics, txDeltas = {}) {
  if (!seats.length) return null;
  const sorted = [...seats].sort((a, b) => (metrics[b.id]?.score || 0) - (metrics[a.id]?.score || 0));
  const top = sorted[0];
  const topScore = top ? metrics[top.id]?.score || 0 : 0;

  // 1. Check if any player who GAINED points in THIS transfer just hit a 3+ win streak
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

  // 2. Check if a new #1 leader overtook the previous leader
  if (top && topScore > 0 && prevLeaderId && top.id !== prevLeaderId) {
    const activeGain = (txDeltas[top.id] || 0) > 0;
    if (activeGain) {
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

    // Passive overtake ("躺赢登顶") — previous leader lost points so top moved into #1 without gaining!
    return {
      winnerName: top.name,
      speech: pickOne([
        `哈哈躺赢登顶！前榜首失血，${top.name} 坐享渔翁之利爬上第一！`,
        `局势大变！${top.name} 啥也没干就稳稳接过榜首宝座！`
      ]),
      roastSpeech: pickOne([
        `笑死，${top.name} 全程看戏居然白捡一个全桌第一！`,
        `前榜首自己摔了一跤，直接把第一名拱手让给了 ${top.name}！`
      ]),
      dramaSpeech: pickOne([
        `家人们快看躺赢天花板！${top.name} 坐着不动直接登顶榜首！`,
        `绝了！前面打得不可开交，${top.name} 悄悄坐上了第一把交椅！`
      ]),
      hypeSpeech: pickOne([
        `榜首易主！前领跑者失分，${top.name} 顺势接管积分第一！`
      ]),
      toast: `👑 ${top.name} 躺赢登顶第 1 名！`,
      confetti: true
    };
  }

  // 3. Dramatic comeback from deep negative (<= -10 -> >= 0) in THIS hand!
  const comeback = seats.find((s) => {
    const delta = txDeltas[s.id] || 0;
    const cur = metrics[s.id]?.score || 0;
    const prev = cur - delta;
    return delta > 0 && prev <= -10 && cur >= 0;
  });
  if (comeback) {
    return {
      winnerName: comeback.name,
      speech: pickOne([
        `漂亮回血！${comeback.name} 扭亏为盈，强势上岸！`,
        `绝地反击！${comeback.name} 一把翻身，彻底走出低谷！`
      ]),
      roastSpeech: pickOne([
        `哟，${comeback.name} 居然起死回生爬上岸了，差点以为今晚没救了！`,
        `${comeback.name} 终于回本上岸啦，长舒一口气吧！`
      ]),
      dramaSpeech: pickOne([
        `家人们见证奇迹！${comeback.name} 绝地回血直接上岸，太燃了！`,
        `逆风翻盘剧本启动！${comeback.name} 成功回本不再流汗！`
      ]),
      hypeSpeech: pickOne([
        `史诗级回血！${comeback.name} 成功扭亏为盈，士气大振！`
      ]),
      toast: `⚡ ${comeback.name} 绝地回血成功上岸！`,
      confetti: true
    };
  }

  return null;
}
