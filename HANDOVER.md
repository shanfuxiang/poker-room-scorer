# 🐼 熊猫牌桌记分 · 跨机开发完整交接手册（HANDOVER）

> **安全说明**：本文件已同步至 GitHub，**不包含任何私钥、密钥或敏感凭证明文**。所有生产密钥和持久化业务数据均安全保存在阿里云生产服务器的 `root` 600 权限目录中，换电脑无需重新配置。

---

## 1. 项目总览与当前里程碑（截至 2027-01-02）

- **项目名称**：熊猫牌桌记分（实时多人打牌纯积分记分工具）
- **GitHub 仓库**：`https://github.com/shanfuxiang/poker-room-scorer`（分支 `main`）
- **微信小程序 AppID**：`wx5a278f2d6c4dd70b`
- **生产公网域名**：
  - HTTPS API：`https://poker.shangmaihulian.cn`
  - WebSocket：`wss://poker.shangmaihulian.cn/ws`
  - 收钱吧异步回调：`https://poker.shangmaihulian.cn/api/pay/sqb-notify`
- **当前版本与状态**：
  - **最新已上传微信版本**：`V1.4.1`（正式提审纯净版，用户正在提交微信首次审核）
  - **云端提审开关**：`PAY_REVIEW_MODE=true`（已开启，审核期全端隐藏现金入口，改为“新上线限免福利”，零 2.5.13 拒审风险）
  - **收钱吧生产终端**：已激活并完成签到（门店：鹿屿工作室，终端号 `terminal_sn = 100134020060729305`，`device_id = PandaPoker_MiniApp_2026092901`），官方 RSA 回调公钥已装载至 `/opt/poker-room/data/sqb_public.pem`。**审核通过发布后，只需把云端 `PAY_REVIEW_MODE` 改回 `false` 重启服务即可秒开收钱吧收款，无需重新发版。**

---

## 2. 代码目录结构

```text
poker-room-scorer/
├── server.js                      # Node.js ESM 后端（Express + WebSocket + TTS + 房间/账本/拿分审批/支付路由）
├── payments.js                    # A+B 双引擎变现模块（收钱吧 v2 激活/每日自动签到/预下单/查单/RSA回调验签 + 流量主热配置）
├── src/                           # 原版 H5 网页前端源码（已编译至 dist/）
├── scripts/
│   └── wx-ci-upload.mjs           # 通用 miniprogram-ci 上传与真机预览二维码生成脚本
└── miniprogram-uniapp/            # uni-app (Vue 3 + Vite) 微信小程序源码
    └── src/
        ├── pages.json             # 微信官方原生 tabBar（开桌大厅 + 最近房间）与页面路由
        ├── config/env.js          # API_BASE / WS_BASE / 价格展示与默认广告位占位
        ├── static/
        │   ├── avatars/           # 内置精选头像素材
        │   ├── sfx/               # 5 套内置逼真 foley 音效 (.wav)
        │   └── tabbar/            # 4 张 81x81px 原生底部导航图标
        ├── utils/
        │   ├── auth.js            # wx.login 登录、账号隔离、entitlements 与云端 monetization 热配置同步
        │   ├── api.js             # HTTP 封装、弱网记分重试队列（outbox）与头像上传
        │   ├── ws.js              # WebSocket 重连 + 2.5s 断网定时兜底轮询
        │   ├── sfx.js             # 200+ 嘴炮台词、18 条独立整活、道具连击/霸屏播报、iOS obeyMuteSwitch=false
        │   ├── ads.js             # 微信流量主激励视频（热配 UnitId）+ 限免福利 + 3h 免费赞助全桌
        │   ├── pay.js             # 双通道合规分流（iOS/提审隐藏现金）+ 收钱吧 wx.requestPayment + 主动轮询查单
        │   ├── theme.js           # 3 套主题（经典白/翡翠/暗夜）及 uni.setTabBarStyle 联动
        │   └── constants.js       # 座位档位、表情包头像、快捷嘴炮、霸屏特效配置
        └── pages/
            ├── lobby/index.vue    # 开桌大厅（Tab 1）+ 特权中心弹窗
            ├── recent/index.vue   # 最近房间独立页（Tab 2）
            ├── room/index.vue     # 牌桌核心页（0ms 快捷语音 + 3轨 rpx 飞屏弹幕 + 30s 拿分确认 + 仅撤回自己给出）
            └── poster/index.vue   # 牌局战报长图导出页
```

---

## 3. 阿里云生产服务器环境与持久化数据（红线！）

- **服务器 IP / SSH**：`admin@120.79.168.70:22`
- **反向代理**：Caddy 自动 HTTPS → 反代至本地 `127.0.0.1:3080`
- **服务管理**：`systemd` 服务 `poker-room.service`，工作目录 `/opt/poker-room`
- **环境变量 Drop-in 目录**：`/etc/systemd/system/poker-room.service.d/`（权限 `root:root 600`）
  - `wechat.conf`：`WECHAT_APPID`, `WECHAT_SECRET`
  - `tts.conf`：`SILICONFLOW_API_KEY`, `SILICONFLOW_VOICE_URI`
  - `pay.conf`：`SQB_VENDOR_SN`, `SQB_VENDOR_KEY`, `SQB_APP_ID`, `SQB_DEVICE_ID`, `PAY_REVIEW_MODE`, `PAY_IOS_ENABLED`（后续流量主开通后可在此追加 `WX_AD_BANNER_UNIT_ID`、`WX_AD_REWARDED_UNIT_ID`）
- **微信 CI 代理与密钥目录**：`/opt/poker-room/wx-ci/`
  - `http-proxy.cjs`（本地代理监听 `18899`，用于 IP 白名单穿透上传小程序）
  - `private.wx5a278f2d6c4dd70b.key`（权限 `600`）

> ⚠️ **绝对红线 — 严禁覆盖或删除 `/opt/poker-room/data/` 下任何文件！**
> - `rooms.json`（所有线上房间与历史流水）
> - `profiles.json`（用户资料与 VIP/解锁权益）
> - `.auth_secret`（JWT Token 签名密钥，删了会导致全员掉登录）
> - `avatars/`（用户自定义上传头像）
> - `wx_openids.json`（服务端私密 OpenID 映射，收钱吧 `payer_uid` 必需）
> - `sqb_terminal.json`（已激活收钱吧 `terminal_sn` 与动态签到 `terminal_key`）
> - `sqb_public.pem`（收钱吧官方 RSA 回调验签公钥）
> - `tts-cache/`（已预热缓存的 380+ 条语音音频）

---

## 4. 产品与合规核心约束（后续开发必须遵守）

1. **纯积分合规**：严禁出现赌博、现金结算、第三方商标词或棋牌游戏名称（如“斗地主/麻将/炸金花”），不开放自由文本聊天 UGC。
2. **严格撤回规则**：任何玩家**只能撤回自己创建且由自己给出的给分记录**，且必须带二次确认与全桌语音播报。
3. **拿分确认机制**：单人「收TA分」默认开启房主可控的 30 秒弹窗审批（线下代记虚拟座位免审批）。
4. **原生底部导航**：大厅与最近房间使用微信官方 `pages.json` 原生 `tabBar`，跳转必须用 `uni.switchTab`。
5. **0ms 语音与弹幕**：快捷嘴炮/整活/道具/霸屏采用 `clientEventId` 全桌去重 + 0ms 本地乐观播放 + 3 轨 `750rpx` 飞屏语音弹幕，所有 `InnerAudioContext` 必须 `obeyMuteSwitch = false`。
6. **支付合规分流**：苹果手机默认 `PAY_IOS_ENABLED=false`（严格遵守微信 2.5.13 虚拟支付规范，iOS 仅走激励视频/限免福利，安卓走收钱吧 + 激励视频双通道）。

---

## 5. 新电脑常用操作速查

### 5.1 本地安装与编译小程序
```bash
git clone https://github.com/shanfuxiang/poker-room-scorer.git
cd poker-room-scorer/miniprogram-uniapp
npm install
npm run build:mp-weixin
# 产物目录：miniprogram-uniapp/dist/build/mp-weixin
```

### 5.2 部署后端 `server.js` / `payments.js` 到阿里云
> 注意 `/opt/poker-room` 目录属主为 `root`，新增文件需先 `scp` 到 `/tmp/` 再 `sudo mv`。
```bash
node --check server.js && node --check payments.js
scp server.js payments.js admin@120.79.168.70:/tmp/
ssh admin@120.79.168.70 "sudo mv /tmp/server.js /tmp/payments.js /opt/poker-room/ && sudo chown admin:admin /opt/poker-room/server.js /opt/poker-room/payments.js && sudo systemctl restart poker-room.service && sleep 1 && sudo systemctl is-active poker-room.service"
```

### 5.3 微信审核通过发布后：一键开启收钱吧收款（免重新发版）
```bash
ssh admin@120.79.168.70 "sudo sed -i 's/PAY_REVIEW_MODE=true/PAY_REVIEW_MODE=false/' /etc/systemd/system/poker-room.service.d/pay.conf && sudo systemctl daemon-reload && sudo systemctl restart poker-room.service && curl -sS https://poker.shangmaihulian.cn/api/monetization/config"
```

### 5.4 小程序满 500 UV 开通流量主后：热开广告位（免重新发版）
在 `/etc/systemd/system/poker-room.service.d/pay.conf` 追加两行并重启服务即可：
```ini
Environment=WX_AD_BANNER_UNIT_ID=adunit-你的BannerID
Environment=WX_AD_REWARDED_UNIT_ID=adunit-你的激励视频ID
```

### 5.5 生产数据一键备份
```bash
ssh admin@120.79.168.70 "sudo tar -czf /tmp/poker-data-backup-\$(date +%F).tar.gz -C /opt/poker-room data"
scp admin@120.79.168.70:/tmp/poker-data-backup-*.tar.gz ./
```
