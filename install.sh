#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# 多人打牌记分房间 · Linux 云服务器一键部署脚本
# 支持 Ubuntu / Debian / CentOS / Alibaba Cloud Linux / TencentOS
# 用法：
#   sudo bash install.sh          # 默认部署在 8080 端口
#   sudo PORT=80 bash install.sh  # 部署在 80 端口（浏览器可省略端口号）
# ============================================================

APP_NAME="poker-room"
INSTALL_DIR="/opt/${APP_NAME}"
PORT="${PORT:-8080}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ "$(id -u)" -ne 0 ]; then
  echo "[提示] 请使用 root 或 sudo 运行：sudo bash install.sh"
  exit 1
fi

echo "=========================================="
echo "  多人打牌记分房间 · 一键部署 (${PORT} 端口)"
echo "=========================================="

# 1. 复制文件到 /opt/poker-room（保留已有的 data/ 战绩数据）
mkdir -p "${INSTALL_DIR}/data"
cp -f "${SCRIPT_DIR}/server.js" "${INSTALL_DIR}/"
cp -f "${SCRIPT_DIR}/package.json" "${INSTALL_DIR}/"
[ -f "${SCRIPT_DIR}/nginx-poker-room.conf" ] && cp -f "${SCRIPT_DIR}/nginx-poker-room.conf" "${INSTALL_DIR}/"
rm -rf "${INSTALL_DIR}/dist"
cp -r "${SCRIPT_DIR}/dist" "${INSTALL_DIR}/dist"

# 2. 检查或安装 Node.js（优先使用本机 Node >= 18，否则从国内 npmmirror 镜像免包管理快速下载）
NODE_BIN=""
NPM_BIN=""
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed 's/^v//' | cut -d. -f1)"
  if [ "${NODE_MAJOR:-0}" -ge 18 ]; then
    NODE_BIN="$(command -v node)"
    NPM_BIN="$(command -v npm 2>/dev/null || true)"
    echo "[OK] 检测到本机 Node.js $(node -v) (${NODE_BIN})"
  fi
fi

if [ -z "${NODE_BIN}" ] && [ -x "${INSTALL_DIR}/runtime/bin/node" ]; then
  NODE_BIN="${INSTALL_DIR}/runtime/bin/node"
  NPM_BIN="${INSTALL_DIR}/runtime/bin/npm"
  echo "[OK] 使用已安装的独立 Node.js $(${NODE_BIN} -v)"
fi

if [ -z "${NODE_BIN}" ]; then
  ARCH="$(uname -m)"
  case "${ARCH}" in
    x86_64|amd64) NODE_ARCH="x64" ;;
    aarch64|arm64) NODE_ARCH="arm64" ;;
    *)
      echo "[错误] 不支持的 CPU 架构: ${ARCH}，请先手动安装 Node.js 20+"
      exit 1
      ;;
  esac
  NODE_VER="v22.14.0"
  TAR_NAME="node-${NODE_VER}-linux-${NODE_ARCH}.tar.xz"
  MIRROR_URL="https://npmmirror.com/mirrors/node/${NODE_VER}/${TAR_NAME}"
  echo "[下载] 未检测到 Node.js 18+，正在从国内镜像下载 Node.js ${NODE_VER} (${NODE_ARCH})..."
  TMP_TAR="/tmp/${TAR_NAME}"
  if command -v curl >/dev/null 2>&1; then
    curl -fL --connect-timeout 15 --max-time 180 -o "${TMP_TAR}" "${MIRROR_URL}"
  elif command -v wget >/dev/null 2>&1; then
    wget -T 15 -O "${TMP_TAR}" "${MIRROR_URL}"
  else
    echo "[错误] 缺少 curl/wget，请先手动安装 Node.js 20+"
    exit 1
  fi
  rm -rf "${INSTALL_DIR}/runtime"
  mkdir -p "${INSTALL_DIR}/runtime"
  tar -xJf "${TMP_TAR}" -C "${INSTALL_DIR}/runtime" --strip-components=1
  rm -f "${TMP_TAR}"
  NODE_BIN="${INSTALL_DIR}/runtime/bin/node"
  NPM_BIN="${INSTALL_DIR}/runtime/bin/npm"
  echo "[OK] Node.js $(${NODE_BIN} -v) 安装完成"
fi

# 3. 准备生产依赖（仅 express / ws / qrcode，使用国内 npmmirror 镜像几秒完成）
if [ -d "${SCRIPT_DIR}/node_modules" ]; then
  rm -rf "${INSTALL_DIR}/node_modules"
  cp -r "${SCRIPT_DIR}/node_modules" "${INSTALL_DIR}/node_modules"
  echo "[OK] 已直接复制内置生产依赖"
else
  if [ -z "${NPM_BIN}" ]; then
    NPM_BIN="$(dirname "${NODE_BIN}")/npm"
  fi
  echo "[安装] 正在通过国内镜像安装运行依赖（express / ws / qrcode）..."
  (
    cd "${INSTALL_DIR}"
    PATH="$(dirname "${NODE_BIN}"):${PATH}" "${NPM_BIN}" install --omit=dev --no-audit --no-fund --registry=https://registry.npmmirror.com
  )
  echo "[OK] 运行依赖安装完成"
fi

# 4. 写入 systemd 服务（开机自启 + 崩溃自动拉起）
SERVICE_FILE="/etc/systemd/system/${APP_NAME}.service"
cat > "${SERVICE_FILE}" <<EOF
[Unit]
Description=Poker Room Real-time Scorer
After=network.target

[Service]
Type=simple
WorkingDirectory=${INSTALL_DIR}
Environment=PORT=${PORT}
Environment=HOST=0.0.0.0
Environment=NODE_ENV=production
ExecStart=${NODE_BIN} ${INSTALL_DIR}/server.js
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable "${APP_NAME}" >/dev/null 2>&1
systemctl restart "${APP_NAME}"

# 5. 尝试放行系统防火墙（ufw / firewalld）
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -qi "Status: active"; then
  ufw allow "${PORT}/tcp" >/dev/null 2>&1 || true
  echo "[OK] 已在 ufw 防火墙放行 ${PORT}/tcp"
elif command -v firewall-cmd >/dev/null 2>&1 && systemctl is-active --quiet firewalld 2>/dev/null; then
  firewall-cmd --permanent --add-port="${PORT}/tcp" >/dev/null 2>&1 || true
  firewall-cmd --reload >/dev/null 2>&1 || true
  echo "[OK] 已在 firewalld 防火墙放行 ${PORT}/tcp"
fi

# 6. 健康检查
sleep 1.5
if curl -fsS "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
  echo "[OK] 服务健康检查通过！"
else
  echo "[警告] 服务启动中或端口 ${PORT} 被占用，请运行：journalctl -u ${APP_NAME} -n 30 --no-pager"
  exit 1
fi

# 7. 获取公网 IP 供直接访问
PUB_IP=""
if command -v curl >/dev/null 2>&1; then
  PUB_IP="$(curl -fsS --max-time 3 http://members.3322.org/dyndns/getip 2>/dev/null || curl -fsS --max-time 3 http://ifconfig.me 2>/dev/null || true)"
  PUB_IP="$(echo "${PUB_IP}" | tr -d '[:space:]')"
fi

echo ""
echo "=========================================="
echo "  部署成功！牌局记分服务已在后台稳定运行"
echo "=========================================="
if [ -n "${PUB_IP}" ]; then
  if [ "${PORT}" = "80" ]; then
    echo "  直接访问地址：http://${PUB_IP}"
  else
    echo "  直接访问地址：http://${PUB_IP}:${PORT}"
  fi
else
  echo "  直接访问地址：http://<你的服务器公网IP>:${PORT}"
fi
echo ""
echo "  【重要】请确认已在阿里云/腾讯云/华为云控制台"
echo "  「安全组 / 防火墙」入方向放行 TCP 端口：${PORT}"
echo ""
echo "  常用运维命令："
echo "    查看状态：systemctl status ${APP_NAME}"
echo "    查看日志：journalctl -u ${APP_NAME} -f"
echo "    重启服务：systemctl restart ${APP_NAME}"
echo "    停止服务：systemctl stop ${APP_NAME}"
echo "  数据保存位置：${INSTALL_DIR}/data/rooms.json"
echo "=========================================="
