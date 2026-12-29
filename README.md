# 多人打牌记分房间（国内直连联机版）

清爽无广告、零外部依赖的 4 人扑克实时联机记分工具：免登录扫码进房、单人给分、批量给分 / 一键收分、全桌 WebSocket 毫秒同步、中文语音播报、给分详情流水与积分走势图。

## Linux 云服务器一行命令部署

SSH 登录到你的阿里云 / 腾讯云 / 华为云 Linux 服务器（或直接在云控制台网页终端里），粘贴下面任意一行回车即可自动完成安装、开机自启与健康检查：

**国内加速一键安装（推荐，无需预先安装 git 或 Node.js）：**
```bash
rm -rf /tmp/poker && mkdir -p /tmp/poker && curl -fL https://ghfast.top/https://github.com/shanfuxiang/poker-room-scorer/archive/refs/heads/main.tar.gz | tar -xz --strip-components=1 -C /tmp/poker && sudo bash /tmp/poker/install.sh
```

**直接克隆安装（备用）：**
```bash
rm -rf /tmp/poker && git clone https://github.com/shanfuxiang/poker-room-scorer.git /tmp/poker && sudo bash /tmp/poker/install.sh
```

> 默认监听 `8080` 端口；如需部署在 `80` 端口，把命令末尾的 `sudo bash /tmp/poker/install.sh` 改为 `sudo PORT=80 bash /tmp/poker/install.sh`。
> 部署完成后，请确保在云厂商控制台的**安全组 / 防火墙**中放行对应的 TCP 端口，即可通过 `http://你的服务器公网IP:8080` 访问。
