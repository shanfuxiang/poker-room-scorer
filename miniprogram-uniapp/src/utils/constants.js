import { API_BASE } from '../config/env';

export const POT_ID = '__POT__';

export const AVATAR_CATEGORIES = [
  { id: 'abstract', label: '🤪 抽象' },
  { id: 'meme', label: '🔥 爆款' }
];

export const AVATAR_LIST = [
  // 20 🤪 抽象表情包（与原版 H5 完全一致）
  { id: 'orig_card_cat', label: '仰拍亮牌猫', category: 'abstract', file: 'orig_card_cat.webp', premium: false },
  { id: 'orig_cold_hoodie', label: '冷漠卫衣', category: 'abstract', file: 'orig_cold_hoodie.webp', premium: false },
  { id: 'orig_brick_hamster', label: '举砖暴躁鼠', category: 'abstract', file: 'orig_brick_hamster.webp', premium: false },
  { id: 'orig_eye_egg', label: '沧桑人眼蛋', category: 'abstract', file: 'orig_eye_egg.webp', premium: false },
  { id: 'orig_poker_pigeon', label: '捏牌肥鸽子', category: 'abstract', file: 'orig_poker_pigeon.webp', premium: false },
  { id: 'orig_tantrum_duck', label: '撒泼打滚鸭', category: 'abstract', file: 'orig_tantrum_duck.webp', premium: false },
  { id: 'orig_fight_cats', label: '锁喉双猫', category: 'abstract', file: 'orig_fight_cats.webp', premium: false },
  { id: 'orig_smug_tabby', label: '斜眼挑衅猫', category: 'abstract', file: 'orig_smug_tabby.webp', premium: false },
  { id: 'orig_fisheye_dog', label: '俯拍求饶狗', category: 'abstract', file: 'orig_fisheye_dog.webp', premium: false },
  { id: 'orig_flat_cat', label: '摊平输麻猫', category: 'abstract', file: 'orig_flat_cat.webp', premium: false },
  { id: 'orig_whisper_dogs', label: '贴耳密谋狗', category: 'abstract', file: 'orig_whisper_dogs.webp', premium: false },
  { id: 'orig_chin_monkey', label: '托腮沉思猴', category: 'abstract', file: 'orig_chin_monkey.webp', premium: false },
  { id: 'abs_smoke_cat', label: '抽烟橘猫', category: 'abstract', file: 'abs_smoke_cat.webp', premium: false },
  { id: 'abs_watergun_dog', label: '水枪呲你', category: 'abstract', file: 'abs_watergun_dog.webp', premium: false },
  { id: 'abs_point_husky', label: '就你二哈', category: 'abstract', file: 'abs_point_husky.webp', premium: false },
  { id: 'abs_poker_frog', label: '打牌墨镜蛙', category: 'abstract', file: 'abs_poker_frog.webp', premium: false },
  { id: 'abs_huh_doodle', label: '啊这简笔', category: 'abstract', file: 'abs_huh_doodle.webp', premium: true },
  { id: 'abs_tea_panda', label: '喝茶熊猫', category: 'abstract', file: 'abs_tea_panda.webp', premium: true },
  { id: 'abs_phone_cat', label: '熬夜看机', category: 'abstract', file: 'abs_phone_cat.webp', premium: true },
  { id: 'abs_gold_duck', label: '金链大白鸭', category: 'abstract', file: 'abs_gold_duck.webp', premium: true },

  // 20 🔥 爆款表情包（与原版 H5 完全一致）
  { id: 'meme_panda_rich', label: '暴富熊猫', category: 'meme', file: 'meme_panda_rich.webp', premium: false },
  { id: 'meme_doge_smug', label: '狗头保命', category: 'meme', file: 'meme_doge_smug.webp', premium: false },
  { id: 'meme_cat_shock', label: '震惊猫', category: 'meme', file: 'meme_cat_shock.webp', premium: false },
  { id: 'meme_capybara', label: '佛系水豚', category: 'meme', file: 'meme_capybara.webp', premium: false },
  { id: 'meme_beaver', label: '坏笑海狸', category: 'meme', file: 'meme_beaver.webp', premium: false },
  { id: 'meme_panda_peek', label: '暗中观察', category: 'meme', file: 'meme_panda_peek.webp', premium: false },
  { id: 'meme_cat_polite', label: '礼貌微笑', category: 'meme', file: 'meme_cat_polite.webp', premium: false },
  { id: 'meme_doge_sweat', label: '汗流浃背', category: 'meme', file: 'meme_doge_sweat.webp', premium: false },
  { id: 'meme_cat_cry', label: '别炸我了', category: 'meme', file: 'meme_cat_cry.webp', premium: false },
  { id: 'meme_frog_cool', label: '摸鱼酷蛙', category: 'meme', file: 'meme_frog_cool.webp', premium: false },
  { id: 'meme_doge_boss', label: '牌桌大佬', category: 'meme', file: 'meme_doge_boss.webp', premium: false },
  { id: 'meme_cat_lucky', label: '招财元宝', category: 'meme', file: 'meme_cat_lucky.webp', premium: false },
  { id: 'meme_husky', label: '无语二哈', category: 'meme', file: 'meme_husky.webp', premium: false },
  { id: 'meme_duck_rush', label: '墨镜冲鸭', category: 'meme', file: 'meme_duck_rush.webp', premium: false },
  { id: 'meme_salted_fish', label: '躺平咸鱼', category: 'meme', file: 'meme_salted_fish.webp', premium: false },
  { id: 'meme_koi', label: '暴富锦鲤', category: 'meme', file: 'meme_koi.webp', premium: false },
  { id: 'meme_panda_sweat', label: '无语流汗', category: 'meme', file: 'meme_panda_sweat.webp', premium: false },
  { id: 'meme_pig_king', label: '欧皇猪猪', category: 'meme', file: 'meme_pig_king.webp', premium: true },
  { id: 'meme_monkey_giggle', label: '捂嘴偷笑', category: 'meme', file: 'meme_monkey_giggle.webp', premium: true },
  { id: 'meme_bunny_god', label: '牌桌战神', category: 'meme', file: 'meme_bunny_god.webp', premium: true }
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
  const free = AVATAR_LIST.filter((a) => !a.premium && a.id !== cur);
  const chosen = free[Math.floor(Math.random() * free.length)] || AVATAR_LIST[0];
  return chosen.id;
}

export const SEAT_PRESETS = [
  { count: 2, label: '2人', sub: '单挑' },
  { count: 3, label: '3人', sub: '斗地主' },
  { count: 4, label: '4人', sub: '标准桌' },
  { count: 6, label: '6人', sub: '聚会局' },
  { count: 8, label: '8人', sub: '大牌桌' }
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
