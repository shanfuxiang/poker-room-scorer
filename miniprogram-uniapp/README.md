# 牌桌记分宝 · uni-app 多端小程序工程

基于 **uni-app (Vue 3 + Vite)** 构建，一套代码可编译为 **微信小程序 (`mp-weixin`)**、**抖音小程序 (`mp-toutiao`)**、**支付宝小程序 (`mp-alipay`)** 与 H5，后端直接对接已上线的 HTTPS / WSS 生产服务 `https://poker.shangmaihulian.cn`。

## 一、核心特性（V1 已全部预埋就绪）

- **微信账号隔离与云端同步**：调用 `uni.login` → `POST /api/auth/wx-login` 生成独立账号与 Bearer Token；未配置真实 AppSecret 前自动进入测试隔离模式，换机后自动云端同步个人资料、历史牌桌与 VIP 权益。
- **弱网防丢分**：给分自带 `clientTxId` 服务端幂等去重、3 次自动重试、本地离线补发队列 (`pendingTransfers`)，以及 WebSocket 断线 5.5 秒 HTTP 自动兜底。
- **严格撤回权限**：仅允许撤回**自己创建且由自己给出**的分值记录，带二次弹窗确认与全桌同步通知。
- **原生微信体验**：支持转发好友/群卡片 (`onShareAppMessage`)、朋友圈分享 (`onShareTimeline`)、面对面小程序码/二维码 (`/api/rooms/:code/wxacode`)、打牌常亮不息屏 (`uni.setKeepScreenOn`)。
- **商业化变现预埋**：
  1. **微信流量主 Banner 广告位**：仅出现在大厅、流水、排行底部，不遮挡牌桌记分；VIP 或本场全桌免广告自动隐藏。
  2. **激励视频解锁**：看一段视频解锁 6 小时隐藏款抽象头像 / 高级全屏霸屏特效 / 高清无水印战报海报。
  3. **¥1.9 单晚全桌免广告卡** + **¥9.9 月卡 / ¥29.9 永久 VIP**：测试阶段支持一键模拟体验完整权益与全桌金色赞助霸屏。
- **微信审核合规**：全量清理敏感词，纯桌游积分计数定位，无任何资金结算与提现功能。

## 二、本地编译 & 导入微信开发者工具

```bash
cd miniprogram-uniapp
npm install
npm run build:mp-weixin
```

编译产物位于：`dist/build/mp-weixin`

1. 打开 **微信开发者工具** → 选择「导入项目」。
2. 目录选择 `miniprogram-uniapp/dist/build/mp-weixin`。
3. AppID 先选「测试号」体验全部功能（正式注册后替换 [src/manifest.json](src/manifest.json) 中的 `mp-weixin.appid`）。
4. 开发调试期可在右上角「详情 → 本地设置」勾选「不校验合法域名」，正式发布前在微信公众平台配置如下白名单：
   - **request 合法域名**：`https://poker.shangmaihulian.cn`
   - **socket 合法域名**：`wss://poker.shangmaihulian.cn`
   - **downloadFile 合法域名**：`https://poker.shangmaihulian.cn`

## 三、切换到正式微信 OpenID 隔离 & 流量主广告

1. 在阿里云服务器 `/etc/systemd/system/poker-room.service` 的 `[Service]` 下添加：
   ```ini
   Environment=WECHAT_APPID=你的正式小程序AppID
   Environment=WECHAT_SECRET=你的正式小程序AppSecret
   ```
   然后执行 `systemctl daemon-reload && systemctl restart poker-room`，服务端即自动切换为真实微信 `openid` 账号隔离与官方无限小程序码。
2. 累计 UV 达到 500 开通流量主后，在 [src/config/env.js](src/config/env.js) 填入 `bannerUnitId` 和 `rewardedUnitId` 重新编译即可产生广告收益。
