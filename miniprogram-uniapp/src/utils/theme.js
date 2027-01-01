import { ref } from 'vue';

const THEME_KEY = 'poker_mp_theme_v1';

export const THEMES = [
  { id: 'indigo', name: '皇家云瓷蓝', swatch: '#3235b8', navBg: '#272a99' },
  { id: 'jade', name: '翡翠牌室', swatch: '#0d6d53', navBg: '#0b5c46' },
  { id: 'dark', name: '暗夜黑金', swatch: '#dfa94b', navBg: '#141923' }
];

const saved = uni.getStorageSync(THEME_KEY);
export const currentTheme = ref(THEMES.some((t) => t.id === saved) ? saved : 'indigo');

export function applyNavTheme(id = currentTheme.value) {
  const meta = THEMES.find((t) => t.id === id) || THEMES[0];
  try {
    uni.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: meta.navBg,
      animation: { duration: 180, timingFunc: 'easeInOut' }
    });
  } catch (_) {}
}

export function setTheme(id) {
  if (!THEMES.some((t) => t.id === id)) return;
  currentTheme.value = id;
  uni.setStorageSync(THEME_KEY, id);
  applyNavTheme(id);
}

export function cycleTheme() {
  const idx = THEMES.findIndex((t) => t.id === currentTheme.value);
  const next = THEMES[(idx + 1) % THEMES.length];
  setTheme(next.id);
  return next;
}
