export const POT_ID = '__POT__';

export const AVATAR_LIST = [
  { id: 'meme_panda_rich', emoji: '🐼', label: '暴富熊猫', bg: 'linear-gradient(135deg, #f59e0b, #ea580c)', premium: false },
  { id: 'meme_doge_smug', emoji: '🐶', label: '淡定柴犬', bg: 'linear-gradient(135deg, #eab308, #ca8a04)', premium: false },
  { id: 'meme_cat_shock', emoji: '🙀', label: '震惊猫猫', bg: 'linear-gradient(135deg, #ec4899, #be185d)', premium: false },
  { id: 'meme_capybara', emoji: '🦫', label: '稳如水豚', bg: 'linear-gradient(135deg, #10b981, #047857)', premium: false },
  { id: 'meme_frog_cool', emoji: '🐸', label: '墨镜青蛙', bg: 'linear-gradient(135deg, #22c55e, #15803d)', premium: false },
  { id: 'meme_duck_rush', emoji: '🦆', label: '冲鸭牌友', bg: 'linear-gradient(135deg, #38bdf8, #0284c7)', premium: false },
  { id: 'meme_koi', emoji: '🎏', label: '锦鲤附体', bg: 'linear-gradient(135deg, #fb7185, #e11d48)', premium: false },
  { id: 'meme_husky', emoji: '🐺', label: '二哈上头', bg: 'linear-gradient(135deg, #6366f1, #4338ca)', premium: false },
  { id: 'meme_dragon', emoji: '🐉', label: '隐藏金龙', bg: 'linear-gradient(135deg, #fbbf24, #b45309)', premium: true },
  { id: 'meme_crown_cat', emoji: '👑', label: '牌王皇冠', bg: 'linear-gradient(135deg, #a855f7, #7e22ce)', premium: true },
  { id: 'meme_alien', emoji: '👽', label: '抽象外星', bg: 'linear-gradient(135deg, #14b8a6, #0f766e)', premium: true },
  { id: 'meme_fox', emoji: '🦊', label: '机灵狐狸', bg: 'linear-gradient(135deg, #f97316, #c2410c)', premium: true }
];

export function getAvatarMeta(id) {
  return AVATAR_LIST.find((a) => a.id === id) || AVATAR_LIST[0];
}

export const FUN_NICKNAMES = [
  '摸鱼牌王', '炸弹专业户', '稳如卡皮巴拉', '牌桌显眼包',
  '今晚买单王', '清场小能手', '天选大地主', '顺子收割机',
  '牌桌慈善家', '绝地翻盘王', '顺风局战神', '发牌姬本姬',
  '偷塔老六', '欧气爆棚哥', '淡定水豚君', '王炸收藏家'
];

export function pickRandomNickname(cur = '') {
  const pool = FUN_NICKNAMES.filter((n) => n !== cur);
  return pool[Math.floor(Math.random() * pool.length)] || FUN_NICKNAMES[0];
}

export const SCORE_TIERS = [
  { id: 'small', label: '小分', presets: [1, 2, 5, 10] },
  { id: 'medium', label: '中分', presets: [5, 10, 20, 50] },
  { id: 'large', label: '大分', presets: [10, 20, 50, 100] }
];

export const QUICK_TAGS = ['炸弹', '春天', '明牌', '清场', '加倍', '包赔'];

export const POKE_PROPS = [
  { id: 'hurry', emoji: '⏰', label: '催出牌' },
  { id: 'tomato', emoji: '🍅', label: '砸番茄' },
  { id: 'egg', emoji: '🥚', label: '扔鸡蛋' },
  { id: 'bomb', emoji: '💣', label: '丢炸弹' },
  { id: 'flower', emoji: '🌹', label: '送鲜花' },
  { id: 'cheers', emoji: '🍻', label: '碰一杯' }
];

export const TAKEOVER_EFFECTS = [
  { id: 'king_bomb', emoji: '🚀', name: '超级王炸霸屏', desc: '全屏冲击波核爆动效', premium: false },
  { id: 'gold_rain', emoji: '💰', name: '冠军金币雨', desc: '满屏金色荣耀雨', premium: true },
  { id: 'spring_bloom', emoji: '🌸', name: '春天满屏花雨', desc: '唯美樱花飘落霸屏', premium: true },
  { id: 'lightning_ko', emoji: '⚡', name: '雷霆暴击清场', desc: '全屏闪电震撼特效', premium: true },
  { id: 'meteor_luck', emoji: '🌠', name: '锦鲤流星转运', desc: '流星许愿欧气拉满', premium: true },
  { id: 'roast_stamp', emoji: '🔥', name: '全场高能盖章', desc: '热梗印章霸屏欢呼', premium: true }
];

export const QUICK_TAUNTS = [
  { key: 'hurry', emoji: '⏰', label: '快点啊花都谢了' },
  { key: 'bomb', emoji: '💣', label: '手里憋着炸弹呢' },
  { key: 'acting', emoji: '🎭', label: '别演了牌肯定好' },
  { key: 'luck', emoji: '🍀', label: '这把必须翻盘' },
  { key: 'respect', emoji: '🫡', label: '老板大气！' },
  { key: 'tea', emoji: '🧋', label: '喝口奶茶压压惊' }
];

export const ROULETTE_PROMPTS = [
  '谁请喝奶茶',
  '谁发下一把牌',
  '谁来洗牌',
  '谁表演才艺',
  '谁去拿零食'
];
