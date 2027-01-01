<script setup>
import { onLaunch } from '@dcloudio/uni-app';
import { ensureLoggedIn } from './utils/auth';
import { applyNavTheme } from './utils/theme';

onLaunch(() => {
  applyNavTheme();
  ensureLoggedIn().catch(() => {});
});
</script>

<style lang="scss">
page {
  background-color: #f1f4fa;
  color: #121826;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Helvetica Neue', sans-serif;
  box-sizing: border-box;
}

view, text, scroll-view, button, input, image {
  box-sizing: border-box;
}

button::after {
  border: none;
}

/* ============================================================
   3 CURATED LUXURY POKER LOUNGE THEMES (1:1 FROM ORIGINAL H5)
   ============================================================ */
.theme-indigo {
  --bg: #f1f4fa;
  --surface: #ffffff;
  --surface-subtle: #f4f6fc;
  --border-soft: #e2e7f3;
  --ink: #121826;
  --ink-muted: #647087;
  --brand: #3235b8;
  --brand-2: #1f2278;
  --brand-soft: #ecefff;
  --brand-ink: #ffffff;
  --pos-red: #e03b35;
  --pos-red-soft: #fff1f0;
  --neg-green: #0e9c7f;
  --neg-green-soft: #e7faf4;
  --amber: #c97308;
  --amber-soft: #fef4dc;
  --gold-ring: rgba(217, 152, 36, 0.55);
  --stage-bg-1: #e7ecf7;
  --stage-bg-2: #dde4f3;
  --stage-ring: rgba(50, 53, 184, 0.16);
  --felt-1: #233378;
  --felt-2: #131c49;
  --felt-rail: #c99b49;
  --felt-rail-outer: #3d2c1e;
}

.theme-jade {
  --bg: #eff4f1;
  --surface: #ffffff;
  --surface-subtle: #f2f7f4;
  --border-soft: #dbe7e0;
  --ink: #12211b;
  --ink-muted: #587065;
  --brand: #0d6d53;
  --brand-2: #074434;
  --brand-soft: #e4f4ee;
  --brand-ink: #ffffff;
  --pos-red: #dc3b35;
  --pos-red-soft: #fff0ef;
  --neg-green: #0e9c7d;
  --neg-green-soft: #e5f9f3;
  --amber: #b45d09;
  --amber-soft: #fef3d6;
  --gold-ring: rgba(212, 148, 34, 0.56);
  --stage-bg-1: #e3eee8;
  --stage-bg-2: #d6e6de;
  --stage-ring: rgba(13, 109, 83, 0.2);
  --felt-1: #137658;
  --felt-2: #084130;
  --felt-rail: #d4a64e;
  --felt-rail-outer: #4b311c;
}

.theme-dark {
  --bg: #0a0d13;
  --surface: #141923;
  --surface-subtle: #1a2130;
  --border-soft: #263042;
  --ink: #f3f5fa;
  --ink-muted: #8c99b0;
  --brand: #dfa94b;
  --brand-2: #a97723;
  --brand-soft: rgba(223, 169, 75, 0.14);
  --brand-ink: #141006;
  --pos-red: #f87171;
  --pos-red-soft: rgba(248, 113, 113, 0.14);
  --neg-green: #34d399;
  --neg-green-soft: rgba(52, 211, 153, 0.14);
  --amber: #fbbf24;
  --amber-soft: rgba(251, 191, 36, 0.15);
  --gold-ring: rgba(223, 169, 75, 0.58);
  --stage-bg-1: #111824;
  --stage-bg-2: #0c111a;
  --stage-ring: rgba(223, 169, 75, 0.18);
  --felt-1: #163038;
  --felt-2: #0b191f;
  --felt-rail: #dfa94b;
  --felt-rail-outer: #2c2317;
}
</style>
