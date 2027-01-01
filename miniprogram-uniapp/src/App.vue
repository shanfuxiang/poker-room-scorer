<script setup>
import { onLaunch } from '@dcloudio/uni-app';
import { ensureLoggedIn } from './utils/auth';

onLaunch(() => {
  ensureLoggedIn().catch(() => {});
});
</script>

<style lang="scss">
page {
  background-color: #0b1120;
  color: #f8fafc;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Helvetica Neue', sans-serif;
  box-sizing: border-box;
}

view, text, scroll-view, button, input {
  box-sizing: border-box;
}

button::after {
  border: none;
}
</style>
