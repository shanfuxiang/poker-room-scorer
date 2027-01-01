import { API_BASE } from '../config/env';

export const POT_ID = '__POT__';

export const AVATAR_CATEGORIES = [
  { id: 'abstract', label: '🤪 抽象' },
  { id: 'meme', label: '🔥 爆款' },
  { id: 'classic', label: '🐾 萌宠' }
];

export const AVATAR_LIST = [
  // 20 🤪 抽象表情包（1:1 匹配原版 H5）
  { id: 'orig_card_cat', label: '仰拍亮牌猫', category: 'abstract', file: 'orig_card_cat.jpg', premium: false },
  { id: 'orig_cold_hoodie', label: '冷漠卫衣', category: 'abstract', file: 'orig_cold_hoodie.jpg', premium: false },
  { id: 'orig_brick_hamster', label: '举砖暴躁鼠', category: 'abstract', file: 'orig_brick_hamster.jpg', premium: false },
  { id: 'orig_eye_egg', label: '沧桑人眼蛋', category: 'abstract', file: 'orig_eye_egg.jpg', premium: false },
  { id: 'orig_poker_pigeon', label: '捏牌肥鸽子', category: 'abstract', file: 'orig_poker_pigeon.jpg', premium: false },
  { id: 'orig_tantrum_duck', label: '撒泼打滚鸭', category: 'abstract', file: 'orig_tantrum_duck.jpg', premium: false },
  { id: 'orig_fight_cats', label: '锁喉双猫', category: 'abstract', file: 'orig_fight_cats.jpg', premium: false },
  { id: 'orig_smug_tabby', label: '斜眼挑衅猫', category: 'abstract', file: 'orig_smug_tabby.jpg', premium: false },
  { id: 'orig_fisheye_dog', label: '俯拍求饶狗', category: 'abstract', file: 'orig_fisheye_dog.jpg', premium: false },
  { id: 'orig_flat_cat', label: '摊平输麻猫', category: 'abstract', file: 'orig_flat_cat.jpg', premium: false },
  { id: 'orig_whisper_dogs', label: '贴耳密谋狗', category: 'abstract', file: 'orig_whisper_dogs.jpg', premium: false },
  { id: 'orig_chin_monkey', label: '托腮沉思猴', category: 'abstract', file: 'orig_chin_monkey.jpg', premium: false },
  { id: 'abs_smoke_cat', label: '抽烟橘猫', category: 'abstract', file: 'abs_smoke_cat.jpg', premium: false },
  { id: 'abs_watergun_dog', label: '水枪呲你', category: 'abstract', file: 'abs_watergun_dog.jpg', premium: false },
  { id: 'abs_point_husky', label: '就你二哈', category: 'abstract', file: 'abs_point_husky.jpg', premium: false },
  { id: 'abs_poker_frog', label: '打牌墨镜蛙', category: 'abstract', file: 'abs_poker_frog.jpg', premium: false },
  { id: 'abs_huh_doodle', label: '啊这简笔', category: 'abstract', file: 'abs_huh_doodle.jpg', premium: false },
  { id: 'abs_tea_panda', label: '喝茶熊猫', category: 'abstract', file: 'abs_tea_panda.jpg', premium: false },
  { id: 'abs_phone_cat', label: '熬夜看机', category: 'abstract', file: 'abs_phone_cat.jpg', premium: false },
  { id: 'abs_gold_duck', label: '金链大白鸭', category: 'abstract', file: 'abs_gold_duck.jpg', premium: false },

  // 20 🔥 爆款表情包（1:1 匹配原版 H5）
  { id: 'meme_panda_rich', label: '暴富熊猫', category: 'meme', file: 'meme_panda_rich.jpg', premium: false },
  { id: 'meme_doge_smug', label: '狗头保命', category: 'meme', file: 'meme_doge_smug.jpg', premium: false },
  { id: 'meme_cat_shock', label: '震惊猫', category: 'meme', file: 'meme_cat_shock.jpg', premium: false },
  { id: 'meme_capybara', label: '佛系水豚', category: 'meme', file: 'meme_capybara.jpg', premium: false },
  { id: 'meme_beaver', label: '坏笑海狸', category: 'meme', file: 'meme_beaver.jpg', premium: false },
  { id: 'meme_panda_peek', label: '暗中观察', category: 'meme', file: 'meme_panda_peek.jpg', premium: false },
  { id: 'meme_cat_polite', label: '礼貌微笑', category: 'meme', file: 'meme_cat_polite.jpg', premium: false },
  { id: 'meme_doge_sweat', label: '汗流浃背', category: 'meme', file: 'meme_doge_sweat.jpg', premium: false },
  { id: 'meme_cat_cry', label: '别炸我了', category: 'meme', file: 'meme_cat_cry.jpg', premium: false },
  { id: 'meme_frog_cool', label: '摸鱼酷蛙', category: 'meme', file: 'meme_frog_cool.jpg', premium: false },
  { id: 'meme_doge_boss', label: '牌桌大佬', category: 'meme', file: 'meme_doge_boss.jpg', premium: false },
  { id: 'meme_cat_lucky', label: '招财元宝', category: 'meme', file: 'meme_cat_lucky.jpg', premium: false },
  { id: 'meme_husky', label: '无语二哈', category: 'meme', file: 'meme_husky.jpg', premium: false },
  { id: 'meme_duck_rush', label: '墨镜冲鸭', category: 'meme', file: 'meme_duck_rush.jpg', premium: false },
  { id: 'meme_salted_fish', label: '躺平咸鱼', category: 'meme', file: 'meme_salted_fish.jpg', premium: false },
  { id: 'meme_koi', label: '暴富锦鲤', category: 'meme', file: 'meme_koi.jpg', premium: false },
  { id: 'meme_panda_sweat', label: '无语流汗', category: 'meme', file: 'meme_panda_sweat.jpg', premium: false },
  { id: 'meme_pig_king', label: '欧皇猪猪', category: 'meme', file: 'meme_pig_king.jpg', premium: false },
  { id: 'meme_monkey_giggle', label: '捂嘴偷笑', category: 'meme', file: 'meme_monkey_giggle.jpg', premium: false },
  { id: 'meme_bunny_god', label: '牌桌战神', category: 'meme', file: 'meme_bunny_god.jpg', premium: false },

  // 8 🐾 经典萌宠（1:1 匹配原版 H5）
  { id: 'bunny', label: '软萌兔', category: 'classic', file: 'classic_bunny.jpg', premium: false },
  { id: 'boss', label: '牌神哥', category: 'classic', file: 'classic_boss.jpg', premium: false },
  { id: 'shiba', label: '招财柴', category: 'classic', file: 'classic_shiba.jpg', premium: false },
  { id: 'cat', label: '布偶猫', category: 'classic', file: 'classic_cat.jpg', premium: false },
  { id: 'panda', label: '滚滚', category: 'classic', file: 'classic_panda.jpg', premium: false },
  { id: 'fox', label: '灵狐', category: 'classic', file: 'classic_fox.jpg', premium: false },
  { id: 'spade', label: '黑桃A', category: 'classic', file: 'classic_spade.jpg', premium: false },
  { id: 'heart', label: '红桃A', category: 'classic', file: 'classic_heart.jpg', premium: false }
];

export function resolveAvatarSrc(id) {
  const str = String(id || '').trim();
  if (str.startsWith('http://') || str.startsWith('https://')) return str;
  if (str.startsWith('/api/avatars/')) return `${API_BASE}${str}`;
  const found = AVATAR_LIST.find((a) => a.id === str);
  if (found) return `/static/memes/${found.file}`;
  return `/static/memes/${AVATAR_LIST[0].file}`;
}

export function pickRandomAvatar(cur = '') {
  const pool = AVATAR_LIST.filter((a) => a.id !== cur);
  const chosen = pool[Math.floor(Math.random() * pool.length)] || AVATAR_LIST[0];
  return chosen.id;
}

export const SEAT_PRESETS = [
  { count: 2, label: '2人', sub: '单挑' },
  { count: 3, label: '3人', sub: '斗地主' },
  { count: 4, label: '4人', sub: '经典桌' },
  { count: 5, label: '5人', sub: '围坐' },
  { count: 6, label: '6人', sub: '大桌' },
  { count: 7, label: '7人', sub: '聚会桌' },
  { count: 8, label: '8人', sub: '八人桌' },
  { count: 9, label: '9人', sub: '满员局' },
  { count: 10, label: '10人', sub: '十人桌' },
  { count: 12, label: '12人', sub: '超大桌' }
];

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
  { id: 'king_bomb', emoji: '🚀', name: '超级王炸霸屏', desc: '全屏冲击波核爆动效', accent: '#ef4444', sfx: 'bomb', rainSym: '💥', premium: false },
  { id: 'gold_rain', emoji: '💰', name: '冠军金币雨', desc: '满屏金色荣耀雨', accent: '#f59e0b', sfx: 'fanfare', rainSym: '💰', premium: true },
  { id: 'spring_bloom', emoji: '🌸', name: '春天满屏花雨', desc: '唯美樱花飘落零封', accent: '#ec4899', sfx: 'flower', rainSym: '🌸', premium: true },
  { id: 'tomato_storm', emoji: '🍅', name: '番茄糊脸风暴', desc: '满屏番茄鸡蛋轰炸', accent: '#f97316', sfx: 'splat', rainSym: '🍅', premium: false },
  { id: 'lightning_hurry', emoji: '⚡', name: '闪电催牌警报', desc: '雷电闪屏十级催出牌', accent: '#eab308', sfx: 'bell', rainSym: '⚡', premium: false },
  { id: 'grand_fireworks', emoji: '🎆', name: '豪华礼花盛典', desc: '暗夜星空礼花连续绽放', accent: '#8b5cf6', sfx: 'fanfare', rainSym: '🎆', premium: true }
];

export const QUICK_TAUNTS = [
  { key: 'hurry', emoji: '⏰', short: '催出牌', sfx: 'bell', label: '快点吧我等到花儿都谢了' },
  { key: 'bomb', emoji: '💣', short: '炸弹预警', sfx: 'bomb', label: '都别跑手里藏着王炸呢' },
  { key: 'mock', emoji: '🤣', short: '闭眼乱杀', sfx: 'fanfare', label: '这手牌我闭着眼睛都能赢' },
  { key: 'mercy', emoji: '🙏', short: '大佬轻虐', sfx: 'undo', label: '各位大佬手下留情啊' },
  { key: 'bluff', emoji: '🕵️', short: '别演了', sfx: 'tap', label: '别演了你手里肯定有好牌' },
  { key: 'sweat', emoji: '💦', short: '汗流浃背', sfx: 'splat', label: '汗流浃背了压力拉满' },
  { key: 'luck', emoji: '🧧', short: '锦鲤附体', sfx: 'flower', label: '锦鲤附体今天牌运起飞' },
  { key: 'tea', emoji: '🧋', short: '请喝奶茶', sfx: 'cheers', label: '谁赢最多请全桌喝奶茶' },
  { key: 'cheers', emoji: '🍻', short: '全桌干杯', sfx: 'cheers', label: '牌友相聚来来来干一杯' },
  { key: 'double', emoji: '🔥', short: '下把翻倍', sfx: 'score', label: '不服再来下把直接翻倍' }
];

export const ROULETTE_PROMPTS = [
  '谁请喝奶茶',
  '谁来洗牌发牌',
  '谁表演个才艺',
  '下局谁先出',
  '谁去拿零食'
];
