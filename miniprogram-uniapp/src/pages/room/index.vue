<template>
  <view class="page" :class="'theme-' + currentTheme">
    <!-- SLEEK ROUNDED HERO HEADER (1:1 FROM ORIGINAL H5) -->
    <view class="hero-header" v-if="room">
      <view class="header-row">
        <view class="glass-circle" @tap="goLobby">🏠</view>

        <view class="header-center" @tap="showQrModal = true">
          <text class="room-title">{{ room.name }}</text>
          <view class="room-sub-line">
            <view class="pulse-dot" :class="{ online: wsConnected }"></view>
            <text>{{ wsConnected ? `${room.seats.length}/${room.maxSeats}人` : '重连中' }}</text>
            <text class="sep">·</text>
            <text class="qr-hint">扫码进房</text>
          </view>
        </view>

        <view class="glass-capsule">
          <view class="cap-btn" @tap="onCycleTheme">🎨</view>
          <view class="cap-div"></view>
          <button class="cap-btn cap-share" open-type="share">📤</button>
          <view class="cap-div"></view>
          <view class="cap-btn" @tap="showSettingsModal = true">⚙️</view>
        </view>
      </view>
    </view>

    <!-- ROW 2: UNIFIED 3-TAB BAR + TABLE/LIST LAYOUT SWITCHER -->
    <view class="sub-bar" v-if="room">
      <view class="seg-tabs">
        <view class="seg-tab" :class="{ active: activeTab === 'table' }" @tap="activeTab = 'table'">
          <text>♠ 牌桌</text>
        </view>
        <view class="seg-tab" :class="{ active: activeTab === 'ledger' }" @tap="activeTab = 'ledger'">
          <text>📜 流水</text>
          <text v-if="room.transfers.length > 0" class="tab-badge">{{ room.transfers.length }}</text>
        </view>
        <view class="seg-tab" :class="{ active: activeTab === 'trend' }" @tap="activeTab = 'trend'">
          <text>📈 走势</text>
        </view>
      </view>

      <view class="layout-chip" @tap="toggleLayoutMode">
        <text>{{ layoutMode === 'table' ? '🪑 围坐' : '☰ 列表' }}</text>
      </view>

      <view v-if="room.seats.length < room.maxSeats" class="add-chip" @tap="showQrModal = true">
        <text>＋</text>
      </view>
    </view>

    <!-- ROOM AD-FREE & WEAK-NETWORK STRIPS -->
    <view class="strips-wrap" v-if="room">
      <view v-if="room.adFreeActive" class="sponsor-strip active">
        <text>👑 本场由【{{ room.adFreeSponsorName || '土豪房主' }}】赞助全桌免广告</text>
      </view>
      <view v-else class="sponsor-strip" @tap="showAdFreeModal = true">
        <text>✨ ¥1.9 单晚全桌免广告 · 全桌免打扰+金色霸屏</text>
        <text class="sponsor-cta">赞助 ›</text>
      </view>

      <view v-if="pendingCount > 0" class="warn-strip" @tap="retryPendingOutbox">
        <text>⏳ 弱网待补发 {{ pendingCount }} 笔记分（点击立即重发）</text>
      </view>
      <view v-if="!wsConnected" class="sync-strip">
        <text>🔄 实时连接中断，已自动开启定时同步兜底…</text>
      </view>
      <view v-if="countdownLeft > 0" class="countdown-strip">
        <text>⏱️ 思考倒计时：{{ countdownLeft }} 秒</text>
      </view>
    </view>

    <!-- FLOATING DANMAKU TOAST -->
    <view v-if="danmakuToast" class="danmaku-pill">
      <text>{{ danmakuToast }}</text>
    </view>

    <!-- ==================== TAB 1: POKER TABLE / LIST ==================== -->
    <view v-if="room && activeTab === 'table'" class="pane-body">
      <!-- MODE A: LUXURY TOP-DOWN OVAL POKER TABLE (2-8 PLAYERS, 1:1 FROM H5) -->
      <view v-if="layoutMode === 'table'" class="poker-table-stage">
        <view class="table-orbit"></view>

        <!-- TOP OPPONENTS ROW -->
        <view class="table-top-row" :class="'cnt-' + topSlots.length">
          <view v-for="(slot, idx) in topSlots" :key="'top-' + idx" class="slot-wrap">
            <view
              v-if="slot.seat"
              class="seat-node"
              :class="{ leader: leaderId === slot.seat.id }"
              @tap="onSeatTap(slot.seat)"
            >
              <view class="sn-av-wrap" :class="{ online: !slot.seat.isVirtual && isOnline(slot.seat.id), leader: leaderId === slot.seat.id }">
                <image class="sn-av" :src="resolveAvatarSrc(slot.seat.avatar)" mode="aspectFill" />
                <text v-if="leaderId === slot.seat.id" class="badge-crown">👑</text>
                <text v-if="room.dealerId === slot.seat.id" class="badge-dealer">庄</text>
                <text v-if="(metrics[slot.seat.id]?.streak || 0) >= 2" class="badge-fire">🔥{{ metrics[slot.seat.id].streak }}</text>
                <view v-if="!slot.seat.isVirtual" class="sn-dot" :class="{ on: isOnline(slot.seat.id) }"></view>
              </view>
              <text class="sn-name">{{ slot.seat.name }}</text>
              <text class="sn-pos">{{ slot.label }}</text>
              <view class="sn-score-pill" :class="scoreBgClass(scores[slot.seat.id] || 0)">
                <text :class="scoreClass(scores[slot.seat.id] || 0)">{{ formatScore(scores[slot.seat.id] || 0) }}</text>
              </view>
              <view class="sn-give-pill" @tap.stop="openGiveModal(slot.seat)"><text>给分</text></view>
            </view>
            <view v-else class="seat-empty-slot" @tap="showQrModal = true">
              <view class="empty-plus">+</view>
              <text class="empty-lb">{{ slot.label }}</text>
              <text class="empty-sub">点此邀人</text>
            </view>
          </view>
        </view>

        <!-- MIDDLE ROW: LEFT SEAT + SCULPTED VELVET FELT TABLE + RIGHT SEAT -->
        <view class="table-mid-row" :class="{ 'has-sides': Boolean(leftSlot || rightSlot) }">
          <!-- Left Seat -->
          <view v-if="leftSlot" class="side-slot">
            <view
              v-if="leftSlot.seat"
              class="seat-node compact"
              :class="{ leader: leaderId === leftSlot.seat.id }"
              @tap="onSeatTap(leftSlot.seat)"
            >
              <view class="sn-av-wrap sm" :class="{ online: !leftSlot.seat.isVirtual && isOnline(leftSlot.seat.id), leader: leaderId === leftSlot.seat.id }">
                <image class="sn-av" :src="resolveAvatarSrc(leftSlot.seat.avatar)" mode="aspectFill" />
                <text v-if="leaderId === leftSlot.seat.id" class="badge-crown">👑</text>
                <text v-if="room.dealerId === leftSlot.seat.id" class="badge-dealer">庄</text>
                <view v-if="!leftSlot.seat.isVirtual" class="sn-dot" :class="{ on: isOnline(leftSlot.seat.id) }"></view>
              </view>
              <text class="sn-name">{{ leftSlot.seat.name }}</text>
              <view class="sn-score-pill sm" :class="scoreBgClass(scores[leftSlot.seat.id] || 0)">
                <text :class="scoreClass(scores[leftSlot.seat.id] || 0)">{{ formatScore(scores[leftSlot.seat.id] || 0) }}</text>
              </view>
              <view class="sn-give-pill" @tap.stop="openGiveModal(leftSlot.seat)"><text>给分</text></view>
            </view>
            <view v-else class="seat-empty-slot compact" @tap="showQrModal = true">
              <view class="empty-plus">+</view>
              <text class="empty-lb">{{ leftSlot.label }}</text>
              <text class="empty-sub">邀人</text>
            </view>
          </view>

          <!-- Center Sculpted Gold-Trimmed Velvet Felt Oval -->
          <view class="poker-table-felt">
            <view class="felt-stitch"></view>
            <template v-if="room.potEnabled || room.potBalance > 0">
              <text class="felt-pot-lb">🪙 公池锅底</text>
              <text class="felt-pot-val">{{ room.potBalance }} 分</text>
              <view class="felt-pot-btns">
                <view class="felt-mini-btn" @tap="anteAllToPot(1)">全+1</view>
                <view class="felt-mini-btn" @tap="anteAllToPot(2)">全+2</view>
                <view class="felt-mini-btn" @tap="anteAllToPot(5)">全+5</view>
              </view>
              <view class="felt-gold-btn" @tap="sweepPotToMe">收锅底</view>
            </template>
            <template v-else>
              <text class="felt-suits">♠ ♥ ♣ ♦</text>
              <text class="felt-title">{{ tableCount }} 人牌桌</text>
              <view class="felt-meta">
                <text>第{{ room.epoch }}轮 · {{ room.transfers.length > 0 ? `${room.transfers.length}笔` : `${room.seats.length}/${tableCount}人` }}</text>
              </view>
              <view v-if="room.seats.length >= 2" class="felt-cta" @tap="openFastCalc">
                <text>⚔️ {{ room.seats.length === 4 ? '1v3 / 2v2' : '1v3快算' }}</text>
              </view>
            </template>
          </view>

          <!-- Right Seat -->
          <view v-if="rightSlot" class="side-slot">
            <view
              v-if="rightSlot.seat"
              class="seat-node compact"
              :class="{ leader: leaderId === rightSlot.seat.id }"
              @tap="onSeatTap(rightSlot.seat)"
            >
              <view class="sn-av-wrap sm" :class="{ online: !rightSlot.seat.isVirtual && isOnline(rightSlot.seat.id), leader: leaderId === rightSlot.seat.id }">
                <image class="sn-av" :src="resolveAvatarSrc(rightSlot.seat.avatar)" mode="aspectFill" />
                <text v-if="leaderId === rightSlot.seat.id" class="badge-crown">👑</text>
                <text v-if="room.dealerId === rightSlot.seat.id" class="badge-dealer">庄</text>
                <view v-if="!rightSlot.seat.isVirtual" class="sn-dot" :class="{ on: isOnline(rightSlot.seat.id) }"></view>
              </view>
              <text class="sn-name">{{ rightSlot.seat.name }}</text>
              <view class="sn-score-pill sm" :class="scoreBgClass(scores[rightSlot.seat.id] || 0)">
                <text :class="scoreClass(scores[rightSlot.seat.id] || 0)">{{ formatScore(scores[rightSlot.seat.id] || 0) }}</text>
              </view>
              <view class="sn-give-pill" @tap.stop="openGiveModal(rightSlot.seat)"><text>给分</text></view>
            </view>
            <view v-else class="seat-empty-slot compact" @tap="showQrModal = true">
              <view class="empty-plus">+</view>
              <text class="empty-lb">{{ rightSlot.label }}</text>
              <text class="empty-sub">邀人</text>
            </view>
          </view>
        </view>

        <!-- EXTRA LOWER OPPONENTS (FOR 7-8 PLAYER TABLES) -->
        <view v-if="extraSlots.length > 0" class="table-extra-row">
          <view v-for="(slot, idx) in extraSlots" :key="'ext-' + idx" class="slot-wrap">
            <view
              v-if="slot.seat"
              class="seat-node compact"
              :class="{ leader: leaderId === slot.seat.id }"
              @tap="onSeatTap(slot.seat)"
            >
              <view class="sn-av-wrap sm">
                <image class="sn-av" :src="resolveAvatarSrc(slot.seat.avatar)" mode="aspectFill" />
              </view>
              <text class="sn-name">{{ slot.seat.name }}</text>
              <view class="sn-score-pill sm" :class="scoreBgClass(scores[slot.seat.id] || 0)">
                <text :class="scoreClass(scores[slot.seat.id] || 0)">{{ formatScore(scores[slot.seat.id] || 0) }}</text>
              </view>
              <view class="sn-give-pill" @tap.stop="openGiveModal(slot.seat)"><text>给分</text></view>
            </view>
            <view v-else class="seat-empty-slot compact" @tap="showQrModal = true">
              <view class="empty-plus">+</view>
              <text class="empty-lb">{{ slot.label }}</text>
            </view>
          </view>
        </view>

        <!-- SELF WIDE EXECUTIVE BOTTOM BAR -->
        <view v-if="selfSeat" class="seat-node-self" @tap="openMyProfileModal">
          <view class="self-left">
            <view class="sn-av-wrap self-ring">
              <image class="sn-av" :src="resolveAvatarSrc(selfSeat.avatar)" mode="aspectFill" />
              <text v-if="leaderId === selfSeat.id" class="badge-crown">👑</text>
              <text v-if="room.dealerId === selfSeat.id" class="badge-dealer">庄</text>
              <text class="badge-self">自己</text>
            </view>
            <view class="self-info">
              <view class="self-name-row">
                <text class="self-name">{{ selfSeat.name }}</text>
                <text v-if="isHost" class="tag-host-gold">房主</text>
              </view>
              <text class="self-sub">点头像换抽象表情包 / 传照片</text>
            </view>
          </view>
          <view class="self-score-pill" :class="scoreBgClass(scores[selfSeat.id] || 0)">
            <text class="self-score-num" :class="scoreClass(scores[selfSeat.id] || 0)">{{ formatScore(scores[selfSeat.id] || 0) }}</text>
          </view>
        </view>
      </view>

      <!-- MODE B: LIST MODE (1:1 FROM H5) -->
      <view v-else class="list-cards">
        <view
          v-for="seat in room.seats"
          :key="seat.id"
          class="player-card"
          :class="{ self: seat.id === myId, leader: leaderId === seat.id && seat.id !== myId }"
          @tap="onSeatTap(seat)"
        >
          <view class="pc-row">
            <view class="sn-av-wrap">
              <image class="sn-av" :src="resolveAvatarSrc(seat.avatar)" mode="aspectFill" />
              <text v-if="leaderId === seat.id" class="badge-crown">👑</text>
              <text v-if="room.dealerId === seat.id" class="badge-dealer">庄</text>
              <text v-if="seat.id === myId" class="badge-self">自己</text>
            </view>
            <view class="pc-info">
              <view class="self-name-row">
                <text class="pc-name">{{ seat.name }}</text>
                <text v-if="room.hostId === seat.id" class="tag-host-gold">房主</text>
              </view>
              <text class="pc-sub">{{ seat.isVirtual ? '线下代记位' : isOnline(seat.id) ? '🟢 在线' : '⚪ 离线' }}</text>
            </view>
            <text class="pc-score" :class="scoreClass(scores[seat.id] || 0)">{{ formatScore(scores[seat.id] || 0) }}</text>
            <view v-if="seat.id !== myId" class="pc-give" @tap.stop="openGiveModal(seat)">
              <text>给分</text>
            </view>
          </view>
        </view>
      </view>

      <!-- ONE-TAP HORIZONTAL QUICK TAUNT & DANMAKU BAR -->
      <scroll-view scroll-x class="taunt-scroll" show-scrollbar="false">
        <view class="taunt-row">
          <view class="taunt-chip accent" @tap="sendRandomTaunt">🎲 随机整活</view>
          <view v-for="t in QUICK_TAUNTS" :key="t.key" class="taunt-chip" @tap="sendTaunt(t)">
            <text>{{ t.emoji }} {{ t.label }}</text>
          </view>
        </view>
      </scroll-view>

      <!-- COMPACT LIVE ACTIVITY FEED CARD (LAST 3 HANDS) -->
      <view class="card-surface feed-card">
        <view class="feed-head">
          <view class="feed-title-wrap">
            <view class="feed-dot"></view>
            <text class="feed-title">牌桌动态</text>
          </view>
          <view class="feed-acts">
            <text v-if="lastTx" class="feed-pill brand" @tap="repeatTransfer(lastTx)">⚡ 再记</text>
            <text v-if="lastTx && canUndo(lastTx)" class="feed-pill red" @tap="confirmUndo(lastTx)">撤回</text>
            <text class="feed-more" @tap="activeTab = 'ledger'">流水 →</text>
          </view>
        </view>

        <view v-if="room.transfers.length === 0" class="feed-empty">
          <text class="feed-empty-txt">
            {{ room.seats.length < room.maxSeats ? `当前 ${room.seats.length}/${room.maxSeats} 人已入座，点空位或转发邀请牌友秒进！` : '全员就位！点击牌友「给分」秒记账，点头像可扔道具互动！' }}
          </text>
          <view class="btn-soft-sm" @tap="showQrModal = true">📱 房间码：{{ room.roomCode }}</view>
        </view>
        <view v-else class="feed-list">
          <view v-for="(tx, rIdx) in latestThree" :key="tx.id" class="feed-row">
            <text class="feed-no">#{{ room.transfers.length - rIdx }}</text>
            <text class="feed-desc">{{ formatTxSummary(tx) }}</text>
            <text v-if="tx.tag" class="feed-tag">{{ tx.tag }}</text>
            <text class="feed-time">{{ formatTime(tx.createdAt) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- ==================== TAB 2: LEDGER ==================== -->
    <view v-if="room && activeTab === 'ledger'" class="pane-body">
      <view class="filter-bar">
        <view class="filter-chip" :class="{ active: ledgerFilter === 'all' }" @tap="ledgerFilter = 'all'">
          <text>全部 ({{ room.transfers.length }})</text>
        </view>
        <view class="filter-chip" :class="{ active: ledgerFilter === 'mine' }" @tap="ledgerFilter = 'mine'">
          <text>我给出的</text>
        </view>
      </view>

      <view v-if="filteredTransfers.length === 0" class="empty-card">
        <text>暂无流水记录，点击牌友头像即可快速给分</text>
      </view>

      <view v-else class="tx-list">
        <view v-for="tx in filteredTransfers" :key="tx.id" class="card-surface tx-card">
          <view class="tx-head">
            <text class="tx-time">{{ formatTime(tx.createdAt) }}</text>
            <text v-if="tx.tag" class="feed-tag">{{ tx.tag }}</text>
            <view class="tx-actions">
              <text class="tx-act repeat" @tap="repeatTransfer(tx)">⚡ 复记</text>
              <text v-if="canUndo(tx)" class="tx-act undo" @tap="confirmUndo(tx)">撤回</text>
            </view>
          </view>
          <view v-for="(it, i) in tx.items" :key="i" class="tx-line">
            <text class="tx-from">{{ seatName(it.fromId) }}</text>
            <text class="tx-arrow">→</text>
            <text class="tx-to">{{ seatName(it.toId) }}</text>
            <text class="tx-amt">+{{ it.amount }} 分</text>
          </view>
        </view>
      </view>

      <view v-if="showBanner" class="ad-slot">
        <!-- #ifdef MP-WEIXIN -->
        <ad v-if="bannerUnitId" :unit-id="bannerUnitId" ad-type="banner" />
        <!-- #endif -->
        <view v-if="!bannerUnitId" class="ad-placeholder" @tap="showAdFreeModal = true">
          <text class="ad-tag">推广位</text>
          <text class="ad-desc">¥1.9 单晚全桌免广告，点此一键关闭本桌全部广告</text>
        </view>
      </view>
    </view>

    <!-- ==================== TAB 3: TREND & RANKING ==================== -->
    <view v-if="room && activeTab === 'trend'" class="pane-body">
      <view class="card-surface">
        <view class="card-head">
          <text class="card-title">本轮实时积分榜</text>
          <text class="brand-link" @tap="openPoster">生成战报海报 ›</text>
        </view>
        <view v-for="(row, idx) in rankedSeats" :key="row.id" class="rank-item">
          <text class="rank-idx">{{ idx === 0 ? '👑' : idx + 1 }}</text>
          <image class="rank-av" :src="resolveAvatarSrc(row.avatar)" mode="aspectFill" />
          <view class="rank-mid">
            <view class="rank-name-row">
              <text class="rank-name">{{ row.name }}</text>
              <text class="rank-stat">收{{ row.inCount }}次 / 给{{ row.outCount }}次</text>
            </view>
            <view class="bar-track">
              <view class="bar-fill" :class="scoreClass(row.score)" :style="{ width: barWidth(row.score) + '%' }"></view>
            </view>
          </view>
          <text class="rank-val" :class="scoreClass(row.score)">{{ formatScore(row.score) }}</text>
        </view>
      </view>

      <view class="card-surface" v-if="room.epochHistory && room.epochHistory.length > 0">
        <view class="card-head">
          <text class="card-title">历史已完成轮次 ({{ room.epochHistory.length }})</text>
        </view>
        <view v-for="ep in room.epochHistory" :key="ep.epoch" class="epoch-row">
          <text class="epoch-title">第 {{ ep.epoch }} 轮（{{ ep.txCount }} 手）</text>
          <text class="epoch-top">榜首：{{ ep.standings[0]?.name || '-' }} ({{ formatScore(ep.standings[0]?.score || 0) }})</text>
        </view>
      </view>

      <view v-if="showBanner" class="ad-slot">
        <!-- #ifdef MP-WEIXIN -->
        <ad v-if="bannerUnitId" :unit-id="bannerUnitId" ad-type="banner" />
        <!-- #endif -->
        <view v-if="!bannerUnitId" class="ad-placeholder" @tap="showAdFreeModal = true">
          <text class="ad-tag">推广位</text>
          <text class="ad-desc">开通 VIP 或 ¥1.9 全桌免广告卡永久隐藏</text>
        </view>
      </view>
    </view>

    <!-- EXECUTIVE STICKY BOTTOM 5-KEY GOLDEN THUMB DOCK (1:1 FROM H5) -->
    <view class="dock-footer" v-if="room">
      <view class="dock-primary" @tap="openFastCalc">
        <text>⚔️ 批量 / 1v3</text>
      </view>
      <view class="dock-icon-btn" @tap="showToolsModal = true">
        <text class="dock-ic">🎲</text>
        <text class="dock-lb">玩法</text>
      </view>
      <view class="dock-icon-btn hot" @tap="showFunModal = true">
        <text class="dock-ic">🎉</text>
        <text class="dock-lb">霸屏</text>
      </view>
      <view class="dock-icon-btn" @tap="openPoster">
        <text class="dock-ic">🖼️</text>
        <text class="dock-lb">战报</text>
      </view>
      <view class="dock-icon-btn" @tap="showAdFreeModal = true">
        <text class="dock-ic">👑</text>
        <text class="dock-lb">{{ room.adFreeActive ? '已免广' : '免广' }}</text>
      </view>
    </view>

    <!-- FULLSCREEN TAKEOVER OVERLAY -->
    <view v-if="takeoverBanner" class="takeover-overlay" @tap="takeoverBanner = null">
      <view class="takeover-box">
        <text class="takeover-emoji">{{ takeoverBanner.emoji }}</text>
        <text class="takeover-title">{{ takeoverBanner.title }}</text>
        <text class="takeover-sub">{{ takeoverBanner.sub }}</text>
      </view>
    </view>

    <!-- MODAL: GIVE SCORE KEYPAD -->
    <view v-if="giveTarget" class="modal-mask" @tap="giveTarget = null">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <view class="modal-target-row">
            <image class="modal-av" :src="resolveAvatarSrc(giveTarget.avatar)" mode="aspectFill" />
            <text class="modal-title">给【{{ giveTarget.name }}】记分</text>
          </view>
          <text class="modal-close" @tap="giveTarget = null">✕</text>
        </view>
        <view class="give-display">
          <text class="give-amt">{{ giveAmount || 0 }}</text>
          <text class="give-unit">分</text>
          <view class="tier-btn" @tap="cycleTier">分值：{{ currentTier.label }} ↻</view>
        </view>
        <view class="preset-row">
          <view v-for="p in currentTier.presets" :key="p" class="keypad-key" @tap="addGiveAmount(p)">
            <text>+{{ p }}</text>
          </view>
          <view class="keypad-key mul" @tap="doubleGiveAmount">
            <text>×2</text>
          </view>
        </view>
        <view class="custom-row">
          <input
            class="custom-input"
            type="digit"
            v-model="giveAmountStr"
            placeholder="或直接输入任意分值"
            placeholder-style="color:#94a3b8"
          />
          <view class="clear-btn" @tap="clearGiveAmount">清零</view>
        </view>
        <view class="tag-row">
          <view
            v-for="tg in QUICK_TAGS"
            :key="tg"
            class="tag-chip"
            :class="{ active: giveTag === tg }"
            @tap="giveTag = giveTag === tg ? '' : tg"
          >
            <text>{{ tg }}</text>
          </view>
        </view>
        <button class="btn-brand" :loading="submitting" @tap="submitSingleGive">
          确认给 {{ giveTarget.name }} {{ giveAmount || 0 }} 分
        </button>
      </view>
    </view>

    <!-- MODAL: SEAT PROFILE / POKE PROPS -->
    <view v-if="profileSeat" class="modal-mask" @tap="profileSeat = null">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <view class="modal-target-row">
            <image class="modal-av" :src="resolveAvatarSrc(profileSeat.avatar)" mode="aspectFill" />
            <view>
              <text class="modal-title">{{ profileSeat.name }}</text>
              <text class="modal-sub">当前得分：{{ formatScore(scores[profileSeat.id] || 0) }} 分</text>
            </view>
          </view>
          <text class="modal-close" @tap="profileSeat = null">✕</text>
        </view>
        <text class="sub-label">向 TA 扔个互动道具：</text>
        <view class="prop-grid">
          <view v-for="pr in POKE_PROPS" :key="pr.id" class="prop-btn" @tap="sendPoke(profileSeat, pr)">
            <text class="prop-em">{{ pr.emoji }}</text>
            <text class="prop-lb">{{ pr.label }}</text>
          </view>
        </view>
        <button class="btn-brand" @tap="switchProfileToGive">💸 给 {{ profileSeat.name }} 记分</button>
      </view>
    </view>

    <!-- MODAL: MY PROFILE & AVATAR EDIT IN ROOM -->
    <view v-if="showMyProfileModal" class="modal-mask" @tap="showMyProfileModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">更换我的牌桌形象</text>
          <text class="modal-close" @tap="showMyProfileModal = false">✕</text>
        </view>
        <view class="gallery-bar">
          <view class="cat-tabs">
            <view
              v-for="cat in AVATAR_CATEGORIES"
              :key="cat.id"
              class="cat-tab"
              :class="{ active: avCategory === cat.id }"
              @tap="avCategory = cat.id"
            >
              <text>{{ cat.label }}</text>
            </view>
          </view>
          <view class="mini-chip accent" @tap="pickRoomAlbumAvatar">📷 相册上传</view>
        </view>
        <scroll-view scroll-y class="av-modal-scroll">
          <view class="av-modal-grid">
            <view
              v-for="av in visibleAvatars"
              :key="av.id"
              class="av-item"
              :class="{ selected: selfSeat?.avatar === av.id }"
              @tap="selectRoomAvatar(av)"
            >
              <view class="av-thumb-box">
                <image class="av-thumb" :src="`/static/memes/${av.file}`" mode="aspectFill" />
                <text v-if="av.premium && !avatarUnlocked" class="av-lock">🔒</text>
              </view>
              <text class="av-name">{{ av.label }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- MODAL: 1v3 / 2v2 FAST CALC -->
    <view v-if="showFastCalcModal" class="modal-mask" @tap="showFastCalcModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">⚔️ 1v3 / 多人速算</text>
          <text class="modal-close" @tap="showFastCalcModal = false">✕</text>
        </view>
        <text class="sub-label">选择本局大赢家（其他在座牌友各付底分）：</text>
        <view class="chip-wrap">
          <view
            v-for="s in room?.seats || []"
            :key="s.id"
            class="pick-chip"
            :class="{ active: fastWinnerId === s.id }"
            @tap="fastWinnerId = s.id"
          >
            <text>{{ s.name }}</text>
          </view>
        </view>
        <text class="sub-label">每人应付分值：</text>
        <view class="preset-row">
          <view v-for="v in [2, 5, 10, 20, 50]" :key="v" class="keypad-key" :class="{ active: fastBase === v }" @tap="fastBase = v">
            <text>{{ v }}分</text>
          </view>
        </view>
        <button class="btn-brand" :loading="submitting" @tap="submitFastCalc">
          确认速算：赢家收 {{ fastBase * Math.max(0, (room?.seats?.length || 1) - 1) }} 分
        </button>
      </view>
    </view>

    <!-- MODAL: GAMEPLAY TOOLS -->
    <view v-if="showToolsModal" class="modal-mask" @tap="showToolsModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">🎲 牌桌互动工具</text>
          <text class="modal-close" @tap="showToolsModal = false">✕</text>
        </view>
        <view class="action-grid">
          <view class="action-tile" @tap="runTool('draw_dealer')">🎯 随机抽庄</view>
          <view class="action-tile" @tap="runTool('rotate_dealer')">🔄 顺时针轮庄</view>
          <view class="action-tile" @tap="runTool('roll_dice', { count: 2 })">🎲 掷 2 颗骰子</view>
          <view class="action-tile" @tap="runTool('countdown', { seconds: 30 })">⏱️ 30秒倒计时</view>
          <view class="action-tile" @tap="runTool('roulette', { prompt: randomRoulettePrompt() })">🎡 命运转盘</view>
          <view class="action-tile" @tap="runTool('shuffle_seats')">🌪️ 大风吹换座</view>
        </view>
      </view>
    </view>

    <!-- MODAL: FUN & TAKEOVER -->
    <view v-if="showFunModal" class="modal-mask" @tap="showFunModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">🎉 全屏特效霸屏</text>
          <text class="modal-close" @tap="showFunModal = false">✕</text>
        </view>
        <view class="action-grid">
          <view v-for="ef in TAKEOVER_EFFECTS" :key="ef.id" class="action-tile" @tap="sendTakeover(ef)">
            <text>{{ ef.emoji }} {{ ef.name }}</text>
            <text v-if="ef.premium && !takeoverUnlocked" class="lock-mini">🔒</text>
          </view>
        </view>
      </view>
    </view>

    <!-- MODAL: ROOM SETTINGS -->
    <view v-if="showSettingsModal && room" class="modal-mask" @tap="showSettingsModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">⚙️ 房间设置</text>
          <text class="modal-close" @tap="showSettingsModal = false">✕</text>
        </view>
        <view class="setting-row">
          <text>开启公池 / 锅底栏</text>
          <switch :checked="room.potEnabled" color="#3235b8" @change="toggleSetting('potEnabled', $event.detail.value)" />
        </view>
        <view class="setting-row" v-if="isHost">
          <text>红涨绿跌配色</text>
          <switch :checked="room.redPositive" color="#e03b35" @change="toggleSetting('redPositive', $event.detail.value)" />
        </view>
        <view class="setting-actions" v-if="isHost">
          <button class="btn-soft-brand-full" @tap="addVirtualSeat">+ 添加线下代记座位</button>
          <button class="btn-danger" @tap="confirmResetEpoch">🔄 清零开启新一轮（保留历史总榜）</button>
        </view>
        <text v-else class="footnote">当前房主：{{ seatName(room.hostId) }}（仅房主可改人数/清零）</text>
      </view>
    </view>

    <!-- MODAL: 1.9元 ROOM AD-FREE PASS -->
    <view v-if="showAdFreeModal && room" class="modal-mask" @tap="showAdFreeModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">👑 单晚全桌免广告卡</text>
          <text class="modal-close" @tap="showAdFreeModal = false">✕</text>
        </view>
        <view class="adfree-hero">
          <text class="adfree-price">{{ isVip ? 'VIP 免费赞助' : PRICING.roomAdFreePrice }}</text>
          <text class="adfree-desc">{{ PRICING.roomAdFreeDesc }}</text>
        </view>
        <button class="btn-gold" @tap="activateRoomAdFree">
          {{ isVip ? '👑 使用 VIP 特权立即赞助全桌' : '✨ 立即赞助本场全桌免广告' }}
        </button>
        <text class="footnote">
          {{ authState.wechatPayEnabled ? '由微信支付安全结算' : '当前为体验测试模式，点击即可模拟赞助并触发全桌金色霸屏' }}
        </text>
      </view>
    </view>

    <!-- MODAL: INVITE QR / WXACODE -->
    <view v-if="showQrModal && room" class="modal-mask" @tap="showQrModal = false">
      <view class="modal-sheet qr-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">📱 面对面扫码入座</text>
          <text class="modal-close" @tap="showQrModal = false">✕</text>
        </view>
        <image class="qr-img" :src="wxacodeUrl" mode="aspectFit" />
        <text class="qr-code-text" @tap="copyRoomCode">房号：{{ room.roomCode }}（点此复制）</text>
        <button class="btn-brand" open-type="share">直接转发给微信好友 / 群</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad, onShow, onUnload, onShareAppMessage, onShareTimeline } from '@dcloudio/uni-app';
import { API_BASE, PRICING } from '../../config/env';
import {
  POT_ID,
  AVATAR_CATEGORIES,
  AVATAR_LIST,
  SCORE_TIERS,
  QUICK_TAGS,
  POKE_PROPS,
  QUICK_TAUNTS,
  TAKEOVER_EFFECTS,
  ROULETTE_PROMPTS,
  resolveAvatarSrc,
  pickRandomNickname
} from '../../utils/constants';
import { currentTheme, cycleTheme, applyNavTheme } from '../../utils/theme';
import { authState, ensureLoggedIn, saveMyProfile, isVipActive, hasFeatureUnlock } from '../../utils/auth';
import {
  apiRequest,
  postTransferWithRetry,
  loadPendingTransfers,
  flushPendingTransfers,
  chooseAndUploadAvatar
} from '../../utils/api';
import { RoomSocket } from '../../utils/ws';
import { shouldShowBanner, getBannerUnitId, requestFeatureUnlock } from '../../utils/ads';

const roomCode = ref('');
const room = ref(null);
const wsConnected = ref(false);
const activeTab = ref('table');
const layoutMode = ref('table');
const ledgerFilter = ref('all');
const pendingCount = ref(0);
const submitting = ref(false);

const giveTarget = ref(null);
const giveAmountStr = ref('');
const giveTag = ref('');
const tierIndex = ref(0);
const profileSeat = ref(null);
const showMyProfileModal = ref(false);
const avCategory = ref('abstract');
const showFastCalcModal = ref(false);
const fastWinnerId = ref('');
const fastBase = ref(5);
const showToolsModal = ref(false);
const showFunModal = ref(false);
const showSettingsModal = ref(false);
const showAdFreeModal = ref(false);
const showQrModal = ref(false);
const takeoverBanner = ref(null);
const danmakuToast = ref('');
const countdownLeft = ref(0);

let socket = null;
let countdownTimer = null;
let takeoverTimer = null;
let danmakuTimer = null;

const myId = computed(() => authState.playerId);
const isHost = computed(() => Boolean(room.value && room.value.hostId === myId.value));
const isVip = computed(() => isVipActive());
const takeoverUnlocked = computed(() => hasFeatureUnlock('takeover', room.value));
const avatarUnlocked = computed(() => hasFeatureUnlock('avatars', room.value));
const showBanner = computed(() => shouldShowBanner(room.value));
const bannerUnitId = getBannerUnitId();
const currentTier = computed(() => SCORE_TIERS[tierIndex.value] || SCORE_TIERS[0]);
const giveAmount = computed(() => Math.round((Number(giveAmountStr.value) || 0) * 100) / 100);
const visibleAvatars = computed(() => AVATAR_LIST.filter((a) => a.category === avCategory.value));
const wxacodeUrl = computed(() =>
  roomCode.value ? `${API_BASE}/api/rooms/${encodeURIComponent(roomCode.value)}/wxacode` : ''
);

const scores = computed(() => {
  const map = {};
  if (!room.value) return map;
  for (const s of room.value.seats || []) map[s.id] = 0;
  for (const tx of room.value.transfers || []) {
    for (const it of tx.items || []) {
      const amt = Number(it.amount) || 0;
      if (it.fromId !== POT_ID) map[it.fromId] = Math.round(((map[it.fromId] || 0) - amt) * 100) / 100;
      if (it.toId !== POT_ID) map[it.toId] = Math.round(((map[it.toId] || 0) + amt) * 100) / 100;
    }
  }
  return map;
});

const metrics = computed(() => {
  const map = {};
  if (!room.value) return map;
  for (const s of room.value.seats || []) map[s.id] = { score: scores.value[s.id] || 0, inCount: 0, outCount: 0, streak: 0 };
  for (const tx of room.value.transfers || []) {
    const net = {};
    for (const it of tx.items || []) {
      const amt = Number(it.amount) || 0;
      if (map[it.toId]) map[it.toId].inCount++;
      if (map[it.fromId]) map[it.fromId].outCount++;
      if (it.fromId !== POT_ID) net[it.fromId] = (net[it.fromId] || 0) - amt;
      if (it.toId !== POT_ID) net[it.toId] = (net[it.toId] || 0) + amt;
    }
    for (const [id, d] of Object.entries(net)) {
      if (!map[id]) continue;
      if (d > 0) map[id].streak++;
      else if (d < 0) map[id].streak = 0;
    }
  }
  return map;
});

const leaderId = computed(() => {
  if (!room.value) return null;
  let best = null;
  let bestScore = 0;
  for (const s of room.value.seats || []) {
    const sc = scores.value[s.id] || 0;
    if (sc > bestScore) {
      bestScore = sc;
      best = s.id;
    }
  }
  return best;
});

// Clockwise circular slots starting with Self at index 0 (1:1 from original H5 buildPokerTableViewHtml!)
const tableCount = computed(() => {
  if (!room.value) return 4;
  return Math.min(8, Math.max(2, room.value.seats.length, Number(room.value.maxSeats) || 4));
});

const orderedSlots = computed(() => {
  if (!room.value) return [];
  const seats = room.value.seats || [];
  const selfIdx = seats.findIndex((s) => s.id === myId.value);
  const ordered = selfIdx >= 0 ? [...seats.slice(selfIdx), ...seats.slice(0, selfIdx)] : [...seats];
  return Array.from({ length: tableCount.value }, (_, i) => ordered[i] || null);
});

const selfSeat = computed(() => orderedSlots.value[0] || null);

const topSlots = computed(() => {
  const s = orderedSlots.value;
  const n = tableCount.value;
  if (n === 2) return [{ seat: s[1], label: '对家' }];
  if (n === 3) return [{ seat: s[1], label: '上家' }, { seat: s[2], label: '下家' }];
  if (n === 4) return [{ seat: s[2], label: '对家' }];
  if (n === 5) return [{ seat: s[2], label: '左上' }, { seat: s[3], label: '右上' }];
  return [{ seat: s[2], label: '左上' }, { seat: s[3], label: '对家' }, { seat: s[4], label: '右上' }];
});

const leftSlot = computed(() => {
  const n = tableCount.value;
  if (n < 4) return null;
  return { seat: orderedSlots.value[1], label: n === 4 ? '上家' : '左位' };
});

const rightSlot = computed(() => {
  const n = tableCount.value;
  if (n < 4) return null;
  if (n === 4) return { seat: orderedSlots.value[3], label: '下家' };
  if (n === 5) return { seat: orderedSlots.value[4], label: '右位' };
  return { seat: orderedSlots.value[5], label: '右位' };
});

const extraSlots = computed(() => {
  const n = tableCount.value;
  if (n <= 6) return [];
  const out = [{ seat: orderedSlots.value[6], label: '左下' }];
  if (n >= 8) out.push({ seat: orderedSlots.value[7], label: '右下' });
  return out;
});

const lastTx = computed(() => {
  const list = room.value?.transfers || [];
  return list.length ? list[list.length - 1] : null;
});

const latestThree = computed(() => (room.value?.transfers || []).slice(-3).reverse());

const rankedSeats = computed(() => {
  if (!room.value) return [];
  return (room.value.seats || [])
    .map((s) => ({
      id: s.id,
      name: s.name,
      avatar: s.avatar,
      score: scores.value[s.id] || 0,
      inCount: metrics.value[s.id]?.inCount || 0,
      outCount: metrics.value[s.id]?.outCount || 0
    }))
    .sort((a, b) => b.score - a.score);
});

const filteredTransfers = computed(() => {
  const list = (room.value?.transfers || []).slice().reverse();
  if (ledgerFilter.value === 'mine') {
    return list.filter((tx) => (tx.items || []).some((it) => it.fromId === myId.value));
  }
  return list;
});

onLoad(async (query) => {
  applyNavTheme();
  let code = String(query?.code || '').trim();
  if (!code && query?.scene) {
    const decoded = decodeURIComponent(String(query.scene));
    const m = decoded.match(/(\d{6,8})/);
    if (m) code = m[1];
  }
  roomCode.value = code;
  if (!code) {
    uni.showToast({ title: '房间号无效', icon: 'none' });
    return;
  }

  uni.setKeepScreenOn({ keepScreenOn: true });

  try {
    await ensureLoggedIn();
    const myName = authState.profile?.name || pickRandomNickname();
    const myAvatar = authState.profile?.avatar || 'orig_card_cat';
    const joinRes = await apiRequest(`/api/rooms/${encodeURIComponent(code)}/join`, 'POST', {
      playerId: authState.playerId,
      playerName: myName,
      avatar: myAvatar
    });
    if (joinRes?.room) room.value = joinRes.room;
    syncPendingCount();
    startRoomSocket();
    flushPendingOutboxSilent();
  } catch (err) {
    uni.showToast({ title: err.message || '进入房间失败', icon: 'none' });
  }
});

onShow(() => {
  applyNavTheme();
  if (roomCode.value) {
    syncPendingCount();
    flushPendingOutboxSilent();
  }
});

onUnload(() => {
  if (socket) socket.close();
  if (countdownTimer) clearInterval(countdownTimer);
  if (takeoverTimer) clearTimeout(takeoverTimer);
  if (danmakuTimer) clearTimeout(danmakuTimer);
  uni.setKeepScreenOn({ keepScreenOn: false });
});

onShareAppMessage(() => {
  const r = room.value;
  return {
    title: r ? `🐼 邀你来【${r.name}】一起记分（${r.seats.length}/${r.maxSeats}人）` : '🐼 熊猫牌桌记分 · 好友实时联机',
    path: `/pages/room/index?code=${encodeURIComponent(roomCode.value)}`
  };
});

onShareTimeline(() => {
  const r = room.value;
  return {
    title: r ? `🐼 ${r.name} 实时记分牌桌` : '🐼 熊猫牌桌记分',
    query: `code=${encodeURIComponent(roomCode.value)}`
  };
});

function goLobby() {
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
  } else {
    uni.reLaunch({ url: '/pages/lobby/index' });
  }
}

function onCycleTheme() {
  const next = cycleTheme();
  uni.showToast({ title: `已切换「${next.name}」`, icon: 'none' });
}

function toggleLayoutMode() {
  layoutMode.value = layoutMode.value === 'table' ? 'list' : 'table';
}

function startRoomSocket() {
  if (socket) socket.close();
  socket = new RoomSocket(roomCode.value, authState.playerId, {
    onStatus: (ok) => {
      wsConnected.value = ok;
      if (ok) flushPendingOutboxSilent();
    },
    onMessage: (msg) => handleWsMessage(msg)
  });
  socket.start();
}

function showDanmaku(txt) {
  danmakuToast.value = txt;
  if (danmakuTimer) clearTimeout(danmakuTimer);
  danmakuTimer = setTimeout(() => {
    danmakuToast.value = '';
  }, 3200);
}

function showTakeover(emoji, title, sub) {
  takeoverBanner.value = { emoji, title, sub };
  if (takeoverTimer) clearTimeout(takeoverTimer);
  takeoverTimer = setTimeout(() => {
    takeoverBanner.value = null;
  }, 3000);
}

function handleWsMessage(msg) {
  if (!msg || !msg.type) return;
  if (msg.room) room.value = msg.room;
  if (msg.type === 'presence' && room.value && Array.isArray(msg.onlineIds)) {
    room.value = { ...room.value, onlineIds: msg.onlineIds };
  }
  if (msg.type === 'transfer_added' && msg.transfer) {
    const first = msg.transfer.items?.[0];
    if (first && msg.transfer.createdBy !== myId.value) {
      showDanmaku(`💸 ${seatName(first.fromId)} 给 ${seatName(first.toId)} ${first.amount} 分`);
    }
  }
  if (msg.type === 'transfer_undone') {
    showDanmaku(`↩️ ${msg.actorName || '牌友'} 撤回了一笔记录`);
  }
  if (msg.type === 'table_interact' && msg.event) {
    const ev = msg.event;
    if (ev.kind === 'takeover') {
      showTakeover(ev.emoji || '🎉', ev.text || `${ev.actorName} 释放全屏霸屏！`, `由 ${ev.actorName} 发起`);
    } else if (ev.kind === 'poke' && ev.targetName) {
      showDanmaku(`${ev.emoji || '🍅'} ${ev.actorName} 对 ${ev.targetName} ${ev.text || '扔了道具'}${ev.combo > 1 ? ` ×${ev.combo}` : ''}`);
    } else {
      showDanmaku(`${ev.emoji || '💬'} ${ev.actorName}：${ev.text || ''}`);
    }
  }
  if (msg.type === 'tool_result') {
    if (msg.tool === 'draw_dealer' || msg.tool === 'rotate_dealer') {
      showDanmaku(`🎯 本局庄家：${msg.winnerName}`);
    } else if (msg.tool === 'roll_dice') {
      showDanmaku(`🎲 ${msg.actorName} 掷出 [${(msg.dice || []).join('+')}] = ${msg.sum} 点`);
    } else if (msg.tool === 'roulette') {
      showTakeover('🎡', `${msg.prompt} → ${msg.winnerName}！`, `由 ${msg.actorName} 发起命运转盘`);
    } else if (msg.tool === 'shuffle_seats') {
      showDanmaku('🌪️ 大风吹换座完成！');
    } else if (msg.tool === 'countdown') {
      startLocalCountdown(msg.endsAt || Date.now() + 30000);
    }
  }
}

function startLocalCountdown(endsAt) {
  if (countdownTimer) clearInterval(countdownTimer);
  const tick = () => {
    const sec = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    countdownLeft.value = sec;
    if (sec <= 0 && countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  };
  tick();
  countdownTimer = setInterval(tick, 500);
}

function syncPendingCount() {
  pendingCount.value = loadPendingTransfers(roomCode.value).length;
}

async function flushPendingOutboxSilent() {
  if (!roomCode.value) return;
  const res = await flushPendingTransfers(roomCode.value);
  pendingCount.value = res.remaining;
  if (res.room) room.value = res.room;
  if (res.sentCount > 0) {
    uni.showToast({ title: `已补发 ${res.sentCount} 笔弱网记录`, icon: 'success' });
  }
}

async function retryPendingOutbox() {
  await flushPendingOutboxSilent();
  if (pendingCount.value > 0) {
    uni.showToast({ title: '网络仍不稳定，稍后自动重试', icon: 'none' });
  }
}

function isOnline(id) {
  return (room.value?.onlineIds || []).includes(id);
}

function seatName(id) {
  if (id === POT_ID) return '公池锅底';
  const s = (room.value?.seats || []).find((x) => x.id === id);
  return s ? s.name : '离座牌友';
}

function formatScore(sc) {
  const n = Number(sc) || 0;
  return n > 0 ? `+${n}` : String(n);
}

function scoreClass(sc) {
  if (sc === 0) return '';
  const redPos = room.value?.redPositive !== false;
  if (sc > 0) return redPos ? 'pos' : 'neg';
  return redPos ? 'neg' : 'pos';
}

function scoreBgClass(sc) {
  if (sc === 0) return 'zero';
  const redPos = room.value?.redPositive !== false;
  if (sc > 0) return redPos ? 'pos-bg' : 'neg-bg';
  return redPos ? 'neg-bg' : 'pos-bg';
}

function barWidth(sc) {
  const maxAbs = Math.max(10, ...rankedSeats.value.map((x) => Math.abs(x.score)));
  return Math.max(6, Math.round((Math.abs(sc) / maxAbs) * 100));
}

function formatTime(ts) {
  const d = new Date(ts || Date.now());
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatTxSummary(tx) {
  const items = tx?.items || [];
  if (!items.length) return '';
  if (items.length === 1) {
    const it = items[0];
    return `${seatName(it.fromId)} 给 ${seatName(it.toId)} ${it.amount}分`;
  }
  const tot = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;
  if (items.every((x) => x.toId === POT_ID)) return `全员下锅底 共+${tot}分`;
  if (items.every((x) => x.toId === items[0].toId)) return `${seatName(items[0].toId)} 收 ${items.length} 人 共+${tot}分`;
  return `多人记分 ${items.length} 笔`;
}

function copyRoomCode() {
  if (!room.value) return;
  uni.setClipboardData({
    data: room.value.roomCode,
    success: () => uni.showToast({ title: `房号 ${room.value.roomCode} 已复制`, icon: 'none' })
  });
}

function onSeatTap(seat) {
  if (seat.id === myId.value) {
    openMyProfileModal();
    return;
  }
  profileSeat.value = seat;
}

function openGiveModal(seat) {
  if (!seat || seat.id === myId.value) return;
  giveTarget.value = seat;
  giveAmountStr.value = '';
  giveTag.value = '';
}

function switchProfileToGive() {
  const target = profileSeat.value;
  profileSeat.value = null;
  if (target) openGiveModal(target);
}

function openMyProfileModal() {
  showMyProfileModal.value = true;
}

async function selectRoomAvatar(av) {
  if (av.premium && !hasFeatureUnlock('avatars', room.value)) {
    const ok = await requestFeatureUnlock('avatars', `隐藏头像「${av.label}」`, room.value);
    if (!ok) return;
  }
  await updateMySeatAvatar(av.id);
  showMyProfileModal.value = false;
}

async function pickRoomAlbumAvatar() {
  try {
    uni.showLoading({ title: '上传头像中…' });
    const url = await chooseAndUploadAvatar();
    if (url) {
      await updateMySeatAvatar(url);
      showMyProfileModal.value = false;
      uni.showToast({ title: '相册头像已更新', icon: 'success' });
    }
  } catch (err) {
    uni.showToast({ title: err.message || '上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

async function updateMySeatAvatar(avatarVal) {
  try {
    await saveMyProfile(selfSeat.value?.name || authState.profile?.name || '牌友', avatarVal);
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/seats/${encodeURIComponent(myId.value)}`, 'PATCH', {
      actorId: myId.value,
      avatar: avatarVal
    });
    if (res?.room) room.value = res.room;
  } catch (err) {
    uni.showToast({ title: err.message || '头像更新失败', icon: 'none' });
  }
}

function cycleTier() {
  tierIndex.value = (tierIndex.value + 1) % SCORE_TIERS.length;
}

function addGiveAmount(val) {
  const next = Math.round(((Number(giveAmountStr.value) || 0) + val) * 100) / 100;
  giveAmountStr.value = String(next);
}

function doubleGiveAmount() {
  const cur = Number(giveAmountStr.value) || 0;
  if (cur <= 0) return;
  giveAmountStr.value = String(Math.round(cur * 2 * 100) / 100);
}

function clearGiveAmount() {
  giveAmountStr.value = '';
}

async function submitSingleGive() {
  if (!giveTarget.value || submitting.value) return;
  const amt = giveAmount.value;
  if (!Number.isFinite(amt) || amt <= 0) {
    uni.showToast({ title: '请输入大于 0 的分值', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: [{ fromId: myId.value, toId: giveTarget.value.id, amount: amt }],
      tag: giveTag.value
    });
    if (res.ok && res.data?.room) {
      room.value = res.data.room;
      uni.showToast({ title: `已给 ${giveTarget.value.name} ${amt} 分`, icon: 'success' });
    } else if (res.queued) {
      syncPendingCount();
      uni.showToast({ title: '弱网已暂存队列，联网自动补发', icon: 'none' });
    }
    giveTarget.value = null;
  } catch (err) {
    uni.showToast({ title: err.message || '记分失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function openFastCalc() {
  fastWinnerId.value = myId.value || room.value?.seats?.[0]?.id || '';
  showFastCalcModal.value = true;
}

async function submitFastCalc() {
  if (!room.value || !fastWinnerId.value || submitting.value) return;
  const losers = room.value.seats.filter((s) => s.id !== fastWinnerId.value);
  if (!losers.length) {
    uni.showToast({ title: '至少需要 2 位玩家', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const items = losers.map((l) => ({ fromId: l.id, toId: fastWinnerId.value, amount: fastBase.value }));
    const res = await postTransferWithRetry(roomCode.value, { createdBy: myId.value, items, tag: '速算' });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    showFastCalcModal.value = false;
    uni.showToast({ title: res.queued ? '弱网已暂存队列' : '速算记分完成', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '速算失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function anteAllToPot(base = 1) {
  if (!room.value || submitting.value) return;
  const items = room.value.seats.map((s) => ({ fromId: s.id, toId: POT_ID, amount: base }));
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, { createdBy: myId.value, items, tag: '锅底' });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    uni.showToast({ title: `全员各下 ${base} 分入公池`, icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '下锅底失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

async function sweepPotToMe() {
  if (!room.value || submitting.value) return;
  const bal = Number(room.value.potBalance) || 0;
  if (bal <= 0) {
    uni.showToast({ title: '当前公池为空', icon: 'none' });
    return;
  }
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: [{ fromId: POT_ID, toId: myId.value, amount: bal }],
      tag: '端锅底'
    });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    uni.showToast({ title: `已端走公池 ${bal} 分！`, icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '领取失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

// STRICT UNDO RULE: ONLY self-created AND self-given transfers
function canUndo(tx) {
  const items = Array.isArray(tx?.items) ? tx.items : [];
  return tx.createdBy === myId.value && items.length > 0 && items.every((it) => it.fromId === myId.value);
}

function confirmUndo(tx) {
  if (!canUndo(tx)) return;
  const summary = (tx.items || []).map((it) => `给 ${seatName(it.toId)} ${it.amount}分`).join('、');
  uni.showModal({
    title: '确认撤回这笔给分？',
    content: `将撤回你给出的记录：${summary}，全桌实时同步。`,
    confirmColor: '#e03b35',
    confirmText: '确认撤回',
    success: async (res) => {
      if (!res.confirm) return;
      try {
        const data = await apiRequest(
          `/api/rooms/${encodeURIComponent(roomCode.value)}/transfers/${encodeURIComponent(tx.id)}?actorId=${encodeURIComponent(myId.value)}`,
          'DELETE'
        );
        if (data?.room) room.value = data.room;
        uni.showToast({ title: '已撤回该笔给分', icon: 'success' });
      } catch (err) {
        uni.showToast({ title: err.message || '撤回失败', icon: 'none' });
      }
    }
  });
}

async function repeatTransfer(tx) {
  if (submitting.value) return;
  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: tx.items || [],
      tag: tx.tag || ''
    });
    if (res.ok && res.data?.room) room.value = res.data.room;
    else if (res.queued) syncPendingCount();
    uni.showToast({ title: res.queued ? '弱网已暂存复记' : '已快捷复记一笔', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '复记失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function randomRoulettePrompt() {
  return ROULETTE_PROMPTS[Math.floor(Math.random() * ROULETTE_PROMPTS.length)];
}

async function runTool(action, extra = {}) {
  showToolsModal.value = false;
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/tool`, 'POST', {
      actorId: myId.value,
      action,
      ...extra
    });
    if (res?.room) room.value = res.room;
  } catch (err) {
    uni.showToast({ title: err.message || '操作失败', icon: 'none' });
  }
}

function sendRandomTaunt() {
  const pick = QUICK_TAUNTS[Math.floor(Math.random() * QUICK_TAUNTS.length)];
  sendTaunt(pick);
}

async function sendTaunt(t) {
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      kind: 'taunt',
      emoji: t.emoji,
      text: t.label,
      voiceKey: t.key
    });
  } catch (err) {
    uni.showToast({ title: err.message || '发送失败', icon: 'none' });
  }
}

async function sendPoke(target, pr) {
  profileSeat.value = null;
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      kind: 'poke',
      propType: pr.id,
      targetId: target.id,
      emoji: pr.emoji,
      text: pr.label
    });
  } catch (err) {
    uni.showToast({ title: err.message || '互动失败', icon: 'none' });
  }
}

async function sendTakeover(ef) {
  if (ef.premium && !hasFeatureUnlock('takeover', room.value)) {
    const ok = await requestFeatureUnlock('takeover', ef.name, room.value);
    if (!ok) return;
  }
  showFunModal.value = false;
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      kind: 'takeover',
      takeoverType: ef.id,
      emoji: ef.emoji,
      text: `${ef.name}！`
    });
  } catch (err) {
    uni.showToast({ title: err.message || '释放失败', icon: 'none' });
  }
}

async function toggleSetting(field, val) {
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/settings`, 'PATCH', {
      actorId: myId.value,
      [field]: val
    });
    if (res?.room) room.value = res.room;
  } catch (err) {
    uni.showToast({ title: err.message || '修改失败', icon: 'none' });
  }
}

async function addVirtualSeat() {
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/seats`, 'POST', {
      actorId: myId.value
    });
    if (res?.room) room.value = res.room;
    uni.showToast({ title: '已添加线下代记座位', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '添加失败', icon: 'none' });
  }
}

function confirmResetEpoch() {
  uni.showModal({
    title: '开启新一轮记分？',
    content: '本轮积分将归零并归档至历史总榜，可随时在战报里查看全晚累计。',
    confirmText: '确认清零',
    success: async (res) => {
      if (!res.confirm) return;
      try {
        const data = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/settings`, 'PATCH', {
          actorId: myId.value,
          resetEpoch: true
        });
        if (data?.room) room.value = data.room;
        showSettingsModal.value = false;
        uni.showToast({ title: '已开启新一轮！', icon: 'success' });
      } catch (err) {
        uni.showToast({ title: err.message || '清零失败', icon: 'none' });
      }
    }
  });
}

async function activateRoomAdFree() {
  try {
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/ad-free`, 'POST', {
      actorId: myId.value,
      mode: isVip.value ? 'vip' : authState.wechatPayEnabled ? 'order' : 'preview'
    });
    if (res?.room) room.value = res.room;
    showAdFreeModal.value = false;
    uni.showToast({ title: '全桌免广告已生效！', icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '开启失败', icon: 'none' });
  }
}

function openPoster() {
  if (!roomCode.value) return;
  uni.navigateTo({ url: `/pages/poster/index?code=${encodeURIComponent(roomCode.value)}` });
}
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  padding-bottom: 168rpx;
}

.hero-header {
  padding: 18rpx 24rpx 24rpx;
  border-bottom-left-radius: 40rpx;
  border-bottom-right-radius: 40rpx;
  background: linear-gradient(152deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
}

.theme-dark .hero-header {
  background: linear-gradient(155deg, #1d2434 0%, #101520 100%);
  color: #f8fafc;
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
}

.glass-circle {
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  flex-shrink: 0;
}

.header-center {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.room-title {
  font-size: 30rpx;
  font-weight: 800;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-sub-line {
  display: flex;
  align-items: center;
  gap: 8rpx;
  font-size: 21rpx;
  opacity: 0.92;
  margin-top: 4rpx;
}

.pulse-dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #fbbf24;
}

.pulse-dot.online {
  background: #4ade80;
}

.sep {
  opacity: 0.5;
}

.qr-hint {
  font-weight: 700;
}

.glass-capsule {
  height: 68rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.cap-btn {
  width: 54rpx;
  height: 54rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  padding: 0;
  margin: 0;
  background: transparent;
  line-height: 54rpx;
}

.cap-div {
  width: 1rpx;
  height: 26rpx;
  background: rgba(255, 255, 255, 0.28);
}

.sub-bar {
  padding: 18rpx 24rpx 12rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.seg-tabs {
  flex: 1;
  display: flex;
  padding: 6rpx;
  border-radius: 26rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
}

.seg-tab {
  flex: 1;
  height: 60rpx;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: var(--ink-muted);
}

.seg-tab.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 4rpx 12rpx -4rpx rgba(15, 23, 42, 0.16);
}

.tab-badge {
  font-size: 19rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 800;
}

.layout-chip {
  height: 72rpx;
  padding: 0 20rpx;
  border-radius: 24rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 23rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.add-chip {
  width: 72rpx;
  height: 72rpx;
  border-radius: 24rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 34rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.strips-wrap {
  padding: 0 24rpx 10rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.sponsor-strip {
  padding: 12rpx 20rpx;
  border-radius: 18rpx;
  background: var(--amber-soft);
  border: 1rpx solid var(--gold-ring);
  color: var(--amber);
  font-size: 22rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sponsor-strip.active {
  background: linear-gradient(90deg, #fef3c7, #fde68a);
  color: #78350f;
}

.sponsor-cta {
  font-weight: 900;
}

.warn-strip {
  padding: 12rpx 20rpx;
  border-radius: 18rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 22rpx;
  font-weight: 800;
}

.sync-strip {
  padding: 10rpx 20rpx;
  border-radius: 18rpx;
  background: var(--amber-soft);
  color: var(--amber);
  font-size: 22rpx;
  font-weight: 700;
}

.countdown-strip {
  padding: 12rpx 20rpx;
  border-radius: 18rpx;
  background: var(--pos-red-soft);
  color: var(--pos-red);
  font-size: 26rpx;
  font-weight: 900;
  text-align: center;
}

.danmaku-pill {
  position: fixed;
  top: 140rpx;
  left: 50%;
  transform: translateX(-50%);
  z-index: 90;
  padding: 12rpx 28rpx;
  border-radius: 999rpx;
  background: rgba(15, 23, 42, 0.88);
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: 0 12rpx 28rpx rgba(15, 23, 42, 0.35);
}

.pane-body {
  padding: 4rpx 24rpx 24rpx;
}

/* ============================================================
   LUXURY TOP-DOWN OVAL POKER TABLE STAGE (1:1 FROM H5)
   ============================================================ */
.poker-table-stage {
  position: relative;
  border-radius: 44rpx;
  padding: 22rpx 18rpx 20rpx;
  background: linear-gradient(180deg, var(--stage-bg-1) 0%, var(--stage-bg-2) 100%);
  border: 2rpx solid var(--border-soft);
  box-shadow: inset 0 4rpx 20rpx rgba(15, 23, 42, 0.06);
  margin-bottom: 18rpx;
}

.table-orbit {
  position: absolute;
  left: 36rpx;
  right: 36rpx;
  top: 48rpx;
  bottom: 164rpx;
  border-radius: 999rpx;
  border: 2rpx dashed var(--stage-ring);
  pointer-events: none;
}

.table-top-row {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: center;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.table-top-row.cnt-1 .slot-wrap {
  width: 240rpx;
}

.table-top-row.cnt-2 .slot-wrap {
  flex: 1;
  max-width: 260rpx;
}

.table-top-row.cnt-3 .slot-wrap {
  flex: 1;
}

.table-mid-row {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14rpx;
  margin-bottom: 20rpx;
}

.side-slot {
  width: 176rpx;
  flex-shrink: 0;
}

.table-extra-row {
  position: relative;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 18rpx;
}

.table-extra-row .slot-wrap {
  flex: 1;
}

/* Sculpted Velvet Felt Oval */
.poker-table-felt {
  position: relative;
  flex: 1;
  min-height: 224rpx;
  border-radius: 999rpx;
  padding: 22rpx 16rpx;
  background: radial-gradient(ellipse at 50% 35%, var(--felt-1) 0%, var(--felt-2) 100%);
  color: #ffffff;
  border: 6rpx solid var(--felt-rail);
  box-shadow:
    0 0 0 5rpx var(--felt-rail-outer),
    inset 0 18rpx 32rpx rgba(0, 0, 0, 0.28),
    0 18rpx 36rpx -12rpx rgba(10, 18, 38, 0.45);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  text-align: center;
}

.felt-stitch {
  position: absolute;
  left: 10rpx;
  right: 10rpx;
  top: 10rpx;
  bottom: 10rpx;
  border-radius: 999rpx;
  border: 2rpx dashed rgba(254, 240, 199, 0.34);
  pointer-events: none;
}

.felt-suits {
  font-size: 20rpx;
  letter-spacing: 6rpx;
  color: rgba(253, 230, 138, 0.85);
  font-weight: 800;
}

.felt-title {
  font-size: 26rpx;
  font-weight: 900;
  color: #ffffff;
}

.felt-meta {
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(0, 0, 0, 0.26);
  border: 1rpx solid rgba(255, 255, 255, 0.14);
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.9);
}

.felt-cta {
  margin-top: 4rpx;
  padding: 8rpx 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  border: 1rpx solid rgba(255, 255, 255, 0.35);
  font-size: 21rpx;
  font-weight: 800;
  color: #ffffff;
}

.felt-pot-lb {
  font-size: 21rpx;
  color: #fde68a;
  font-weight: 800;
}

.felt-pot-val {
  font-size: 36rpx;
  font-weight: 900;
  color: #ffffff;
}

.felt-pot-btns {
  display: flex;
  gap: 8rpx;
}

.felt-mini-btn {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  font-size: 19rpx;
  font-weight: 700;
}

.felt-gold-btn {
  margin-top: 4rpx;
  padding: 6rpx 24rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #fcd34d, #f59e0b);
  color: #1e1b4b;
  font-size: 21rpx;
  font-weight: 900;
}

/* Porcelain Seat Cards */
.seat-node {
  background: var(--surface);
  border: 2rpx solid var(--border-soft);
  border-radius: 28rpx;
  padding: 16rpx 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 12rpx 26rpx -12rpx rgba(15, 23, 42, 0.22);
}

.seat-node.compact {
  padding: 14rpx 10rpx;
}

.seat-node.leader {
  border-color: var(--gold-ring);
}

.sn-av-wrap {
  position: relative;
  width: 88rpx;
  height: 88rpx;
  border-radius: 24rpx;
  border: 3rpx solid var(--border-soft);
  background: var(--surface-subtle);
  flex-shrink: 0;
}

.sn-av-wrap.sm {
  width: 78rpx;
  height: 78rpx;
  border-radius: 22rpx;
}

.sn-av-wrap.online {
  border-color: var(--neg-green);
}

.sn-av-wrap.leader {
  border-color: var(--amber);
}

.sn-av-wrap.self-ring {
  border-color: var(--brand);
}

.sn-av {
  width: 100%;
  height: 100%;
  border-radius: 20rpx;
  display: block;
}

.badge-crown {
  position: absolute;
  top: -14rpx;
  left: -12rpx;
  font-size: 24rpx;
}

.badge-dealer {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  width: 34rpx;
  height: 34rpx;
  border-radius: 50%;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  color: #451a03;
  font-size: 19rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
}

.badge-fire {
  position: absolute;
  bottom: -10rpx;
  left: -10rpx;
  padding: 2rpx 8rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #f97316, #ef4444);
  color: #ffffff;
  font-size: 17rpx;
  font-weight: 900;
}

.badge-self {
  position: absolute;
  bottom: -12rpx;
  left: 50%;
  transform: translateX(-50%);
  padding: 2rpx 14rpx;
  border-radius: 999rpx;
  background: var(--brand);
  color: var(--brand-ink);
  font-size: 18rpx;
  font-weight: 800;
  white-space: nowrap;
}

.sn-dot {
  position: absolute;
  right: -4rpx;
  bottom: -4rpx;
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  border: 3rpx solid var(--surface);
  background: #94a3b8;
}

.sn-dot.on {
  background: var(--neg-green);
}

.sn-name {
  margin-top: 8rpx;
  font-size: 22rpx;
  font-weight: 800;
  color: var(--ink);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sn-pos {
  font-size: 19rpx;
  color: var(--ink-muted);
}

.sn-score-pill {
  margin-top: 6rpx;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  font-size: 28rpx;
  font-weight: 900;
}

.sn-score-pill.sm {
  font-size: 25rpx;
  padding: 2rpx 12rpx;
}

.pos-bg {
  background: var(--pos-red-soft);
}

.neg-bg {
  background: var(--neg-green-soft);
}

.zero {
  background: var(--surface-subtle);
}

.pos {
  color: var(--pos-red);
}

.neg {
  color: var(--neg-green);
}

.sn-give-pill {
  width: 100%;
  margin-top: 10rpx;
  padding: 8rpx 0;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 21rpx;
  font-weight: 800;
  text-align: center;
}

.seat-empty-slot {
  border-radius: 28rpx;
  padding: 24rpx 12rpx;
  background: rgba(255, 255, 255, 0.55);
  border: 2rpx dashed var(--border-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
  color: var(--ink-muted);
}

.theme-dark .seat-empty-slot {
  background: rgba(20, 25, 35, 0.55);
}

.empty-plus {
  width: 58rpx;
  height: 58rpx;
  border-radius: 18rpx;
  border: 2rpx dashed var(--ink-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  font-weight: 700;
}

.empty-lb {
  font-size: 22rpx;
  font-weight: 700;
}

.empty-sub {
  font-size: 19rpx;
  opacity: 0.78;
}

/* Self Wide Bottom Bar */
.seat-node-self {
  position: relative;
  z-index: 2;
  background: var(--surface);
  border: 3rpx solid var(--brand);
  border-radius: 28rpx;
  padding: 20rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  box-shadow: 0 14rpx 30rpx -14rpx rgba(50, 53, 184, 0.25);
}

.self-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
  min-width: 0;
  flex: 1;
}

.self-info {
  min-width: 0;
  flex: 1;
}

.self-name-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.self-name {
  font-size: 29rpx;
  font-weight: 900;
  color: var(--ink);
}

.tag-host-gold {
  padding: 2rpx 12rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  color: #451a03;
  font-size: 19rpx;
  font-weight: 800;
}

.self-sub {
  display: block;
  margin-top: 6rpx;
  font-size: 21rpx;
  color: var(--ink-muted);
}

.self-score-pill {
  padding: 10rpx 24rpx;
  border-radius: 24rpx;
  flex-shrink: 0;
}

.self-score-num {
  font-size: 42rpx;
  font-weight: 900;
}

/* List Mode Cards */
.list-cards {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 18rpx;
}

.player-card {
  background: var(--surface);
  border: 2rpx solid var(--border-soft);
  border-radius: 26rpx;
  padding: 22rpx;
}

.player-card.self {
  border-color: var(--brand);
}

.player-card.leader {
  border-color: var(--gold-ring);
}

.pc-row {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.pc-info {
  flex: 1;
  min-width: 0;
}

.pc-name {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ink);
}

.pc-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 21rpx;
  color: var(--ink-muted);
}

.pc-score {
  font-size: 38rpx;
  font-weight: 900;
}

.pc-give {
  padding: 12rpx 26rpx;
  border-radius: 20rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 24rpx;
  font-weight: 800;
}

/* Taunt Bar */
.taunt-scroll {
  width: 100%;
  white-space: nowrap;
  margin-bottom: 16rpx;
}

.taunt-row {
  display: inline-flex;
  gap: 12rpx;
  padding: 4rpx 2rpx;
}

.taunt-chip {
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 22rpx;
  font-weight: 700;
}

.taunt-chip.accent {
  background: var(--brand-soft);
  color: var(--brand);
}

/* Feed Card */
.card-surface {
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  border-radius: 28rpx;
  padding: 24rpx;
  margin-bottom: 18rpx;
  box-shadow: 0 6rpx 18rpx -8rpx rgba(15, 23, 42, 0.08);
}

.feed-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid var(--border-soft);
  margin-bottom: 16rpx;
}

.feed-title-wrap {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.feed-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: var(--neg-green);
}

.feed-title {
  font-size: 24rpx;
  font-weight: 800;
  color: var(--ink);
}

.feed-acts {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.feed-pill {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  font-size: 21rpx;
  font-weight: 800;
}

.feed-pill.brand {
  background: var(--brand-soft);
  color: var(--brand);
}

.feed-pill.red {
  background: var(--pos-red-soft);
  color: var(--pos-red);
}

.feed-more {
  font-size: 22rpx;
  font-weight: 800;
  color: var(--brand);
}

.feed-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 12rpx 0;
  text-align: center;
}

.feed-empty-txt {
  font-size: 23rpx;
  color: var(--ink-muted);
}

.btn-soft-sm {
  padding: 10rpx 28rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 23rpx;
  font-weight: 800;
}

.feed-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.feed-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 23rpx;
}

.feed-no {
  padding: 2rpx 10rpx;
  border-radius: 8rpx;
  background: var(--surface-subtle);
  color: var(--ink-muted);
  font-weight: 800;
}

.feed-desc {
  flex: 1;
  color: var(--ink);
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.feed-tag {
  padding: 2rpx 12rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 20rpx;
  font-weight: 700;
}

.feed-time {
  color: var(--ink-muted);
  font-size: 21rpx;
}

/* Ledger & Trend */
.filter-bar {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.filter-chip {
  padding: 10rpx 24rpx;
  border-radius: 999rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink-muted);
  font-size: 23rpx;
  font-weight: 700;
}

.filter-chip.active {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--brand-ink);
}

.empty-card {
  padding: 64rpx 24rpx;
  text-align: center;
  color: var(--ink-muted);
  font-size: 25rpx;
}

.tx-list {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.tx-card {
  margin-bottom: 0;
  padding: 20rpx;
}

.tx-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 10rpx;
}

.tx-time {
  font-size: 22rpx;
  color: var(--ink-muted);
}

.tx-actions {
  margin-left: auto;
  display: flex;
  gap: 18rpx;
}

.tx-act {
  font-size: 22rpx;
  font-weight: 800;
}

.tx-act.repeat {
  color: var(--brand);
}

.tx-act.undo {
  color: var(--pos-red);
}

.tx-line {
  display: flex;
  align-items: center;
  gap: 10rpx;
  font-size: 26rpx;
  padding: 6rpx 0;
}

.tx-from {
  color: var(--ink-muted);
  font-weight: 600;
}

.tx-arrow {
  color: var(--ink-muted);
}

.tx-to {
  color: var(--ink);
  font-weight: 800;
}

.tx-amt {
  margin-left: auto;
  color: var(--amber);
  font-weight: 900;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: 800;
  color: var(--ink);
}

.brand-link {
  font-size: 23rpx;
  color: var(--brand);
  font-weight: 700;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.rank-idx {
  width: 44rpx;
  font-size: 28rpx;
  font-weight: 900;
  color: var(--ink-muted);
  text-align: center;
}

.rank-av {
  width: 64rpx;
  height: 64rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
}

.rank-mid {
  flex: 1;
}

.rank-name-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.rank-name {
  font-size: 26rpx;
  font-weight: 800;
  color: var(--ink);
}

.rank-stat {
  font-size: 20rpx;
  color: var(--ink-muted);
}

.bar-track {
  height: 12rpx;
  border-radius: 999rpx;
  background: var(--surface-subtle);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: var(--ink-muted);
}

.bar-fill.pos {
  background: var(--pos-red);
}

.bar-fill.neg {
  background: var(--neg-green);
}

.rank-val {
  width: 100rpx;
  text-align: right;
  font-size: 30rpx;
  font-weight: 900;
}

.epoch-row {
  display: flex;
  justify-content: space-between;
  padding: 14rpx 0;
  border-top: 1rpx solid var(--border-soft);
  font-size: 23rpx;
}

.epoch-title {
  color: var(--ink-muted);
}

.epoch-top {
  color: var(--amber);
  font-weight: 800;
}

.ad-slot {
  margin-top: 18rpx;
}

.ad-placeholder {
  padding: 18rpx 22rpx;
  border-radius: 20rpx;
  background: var(--surface);
  border: 1rpx dashed var(--border-soft);
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.ad-tag {
  font-size: 19rpx;
  padding: 4rpx 10rpx;
  border-radius: 8rpx;
  background: var(--surface-subtle);
  color: var(--ink-muted);
}

.ad-desc {
  font-size: 22rpx;
  color: var(--ink-muted);
}

/* EXECUTIVE STICKY BOTTOM DOCK (1:1 FROM H5) */
.dock-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 60;
  padding: 16rpx 22rpx calc(16rpx + env(safe-area-inset-bottom));
  background: var(--surface);
  border-top: 1rpx solid var(--border-soft);
  box-shadow: 0 -10rpx 28rpx -12rpx rgba(15, 23, 42, 0.14);
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.dock-primary {
  flex: 1;
  height: 86rpx;
  border-radius: 24rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 26rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 22rpx -8rpx rgba(50, 53, 184, 0.45);
}

.dock-icon-btn {
  width: 96rpx;
  height: 86rpx;
  border-radius: 24rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  flex-shrink: 0;
}

.dock-icon-btn.hot {
  background: var(--pos-red-soft);
  border-color: rgba(224, 59, 53, 0.35);
  color: var(--pos-red);
}

.dock-ic {
  font-size: 30rpx;
  line-height: 1.1;
}

.dock-lb {
  font-size: 19rpx;
  font-weight: 700;
}

/* Overlays & Bottom Sheets */
.takeover-overlay {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(10, 15, 30, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.takeover-box {
  width: 82%;
  padding: 44rpx 32rpx;
  border-radius: 36rpx;
  background: linear-gradient(155deg, rgba(180, 83, 9, 0.96), rgba(30, 27, 75, 0.96));
  border: 3rpx solid rgba(251, 191, 36, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  text-align: center;
}

.takeover-emoji {
  font-size: 92rpx;
}

.takeover-title {
  font-size: 36rpx;
  font-weight: 900;
  color: #fde68a;
}

.takeover-sub {
  font-size: 24rpx;
  color: #e2e8f0;
}

.modal-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(10, 15, 30, 0.62);
  display: flex;
  align-items: flex-end;
  z-index: 120;
}

.modal-sheet {
  width: 100%;
  background: var(--surface);
  border-top-left-radius: 36rpx;
  border-top-right-radius: 36rpx;
  padding: 18rpx 28rpx calc(40rpx + env(safe-area-inset-bottom));
}

.sheet-handle {
  width: 72rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: var(--border-soft);
  margin: 0 auto 20rpx;
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22rpx;
}

.modal-target-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.modal-av {
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
}

.modal-title {
  display: block;
  font-size: 31rpx;
  font-weight: 900;
  color: var(--ink);
}

.modal-sub {
  display: block;
  font-size: 22rpx;
  color: var(--ink-muted);
}

.modal-close {
  font-size: 34rpx;
  color: var(--ink-muted);
  padding: 6rpx 14rpx;
}

.give-display {
  display: flex;
  align-items: baseline;
  gap: 10rpx;
  padding: 20rpx 24rpx;
  border-radius: 24rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  margin-bottom: 18rpx;
}

.give-amt {
  font-size: 56rpx;
  font-weight: 900;
  color: var(--brand);
}

.give-unit {
  font-size: 26rpx;
  color: var(--ink-muted);
}

.tier-btn {
  margin-left: auto;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 22rpx;
  font-weight: 800;
}

.preset-row {
  display: flex;
  gap: 12rpx;
  margin-bottom: 18rpx;
}

.keypad-key {
  flex: 1;
  height: 78rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  box-shadow: 0 5rpx 0 rgba(15, 23, 42, 0.08);
  color: var(--ink);
  font-size: 28rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.keypad-key.active {
  background: var(--brand);
  color: var(--brand-ink);
  border-color: var(--brand);
}

.keypad-key.mul {
  background: var(--amber-soft);
  color: var(--amber);
}

.custom-row {
  display: flex;
  gap: 14rpx;
  margin-bottom: 18rpx;
}

.custom-input {
  flex: 1;
  height: 78rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  border-radius: 20rpx;
  padding: 0 22rpx;
  font-size: 28rpx;
  color: var(--ink);
  font-weight: 700;
}

.clear-btn {
  width: 128rpx;
  height: 78rpx;
  border-radius: 20rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink-muted);
  font-size: 25rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 22rpx;
}

.tag-chip {
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink-muted);
  font-size: 23rpx;
  font-weight: 700;
}

.tag-chip.active {
  background: var(--brand);
  color: var(--brand-ink);
  border-color: var(--brand);
}

.prop-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-bottom: 22rpx;
}

.prop-btn {
  width: calc(33.33% - 10rpx);
  padding: 18rpx 8rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.prop-em {
  font-size: 40rpx;
}

.prop-lb {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--ink);
}

.gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.cat-tabs {
  display: flex;
  gap: 10rpx;
}

.cat-tab {
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: var(--surface-subtle);
  color: var(--ink-muted);
  font-size: 23rpx;
  font-weight: 700;
}

.cat-tab.active {
  background: var(--brand);
  color: var(--brand-ink);
}

.mini-chip.accent {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 22rpx;
  font-weight: 800;
}

.av-modal-scroll {
  max-height: 520rpx;
}

.av-modal-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.av-item {
  width: calc(25% - 11rpx);
  padding: 10rpx 6rpx;
  border-radius: 20rpx;
  border: 3rpx solid transparent;
  background: var(--surface-subtle);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6rpx;
}

.av-item.selected {
  border-color: var(--brand);
  background: var(--brand-soft);
}

.av-thumb-box {
  position: relative;
  width: 92rpx;
  height: 92rpx;
  border-radius: 18rpx;
  overflow: hidden;
}

.av-thumb {
  width: 100%;
  height: 100%;
}

.av-lock {
  position: absolute;
  right: 2rpx;
  top: 2rpx;
  font-size: 22rpx;
  background: rgba(15, 23, 42, 0.7);
  border-radius: 8rpx;
}

.av-name {
  font-size: 19rpx;
  color: var(--ink-muted);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sub-label {
  display: block;
  font-size: 24rpx;
  color: var(--ink-muted);
  font-weight: 600;
  margin-bottom: 14rpx;
}

.chip-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 22rpx;
}

.pick-chip {
  padding: 12rpx 24rpx;
  border-radius: 18rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 24rpx;
  font-weight: 700;
}

.pick-chip.active {
  background: var(--brand);
  border-color: var(--brand);
  color: var(--brand-ink);
}

.action-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.action-tile {
  width: calc(50% - 7rpx);
  padding: 24rpx 14rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 25rpx;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.lock-mini {
  font-size: 22rpx;
}

.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 0;
  border-bottom: 1rpx solid var(--border-soft);
  font-size: 28rpx;
  font-weight: 700;
  color: var(--ink);
}

.setting-actions {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.adfree-hero {
  padding: 26rpx;
  border-radius: 24rpx;
  background: var(--amber-soft);
  border: 2rpx solid var(--gold-ring);
  margin-bottom: 22rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.adfree-price {
  font-size: 44rpx;
  font-weight: 900;
  color: var(--amber);
}

.adfree-desc {
  font-size: 24rpx;
  color: var(--ink-muted);
}

.qr-sheet {
  text-align: center;
}

.qr-img {
  width: 360rpx;
  height: 360rpx;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 16rpx;
  margin: 12rpx auto 16rpx;
  display: block;
  border: 1rpx solid var(--border-soft);
}

.qr-code-text {
  display: block;
  font-size: 30rpx;
  font-weight: 900;
  color: var(--brand);
  margin-bottom: 24rpx;
}

.btn-brand {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 22rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 30rpx;
  font-weight: 800;
}

.btn-gold {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 22rpx;
  background: linear-gradient(135deg, #f59e0b, #d97706);
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 800;
}

.btn-soft-brand-full {
  width: 100%;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 20rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 28rpx;
  font-weight: 800;
}

.btn-danger {
  width: 100%;
  height: 82rpx;
  line-height: 82rpx;
  border-radius: 20rpx;
  background: var(--pos-red-soft);
  color: var(--pos-red);
  font-size: 28rpx;
  font-weight: 800;
}

.footnote {
  display: block;
  margin-top: 18rpx;
  font-size: 22rpx;
  color: var(--ink-muted);
  text-align: center;
}
</style>
