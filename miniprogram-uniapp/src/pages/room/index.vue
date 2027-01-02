<template>
  <view class="page" :class="'theme-' + currentTheme">
    <!-- SEAMLESS CUSTOM TOP HEADER (ROW 1 CLEARS WECHAT CAPSULE; ROW 2 FULL-WIDTH TOOLBAR) -->
    <view class="hero-header" :style="{ paddingTop: headerPadTop + 'px' }" v-if="room">
      <view class="header-row" :style="{ paddingRight: headerPadRight + 'px' }">
        <view class="glass-circle" @tap="goLobby">🏠</view>

        <view class="header-center" @tap="showQrModal = true">
          <text class="room-title">{{ room.name }}</text>
          <view class="room-sub-line">
            <view class="pulse-dot" :class="{ online: wsConnected }"></view>
            <text>{{ wsConnected ? `${room.seats.length}/${room.maxSeats}人` : '重连中' }}</text>
            <text class="sep">·</text>
            <text class="qr-hint">扫码进房 ›</text>
          </view>
        </view>
      </view>

      <!-- FULL-WIDTH 4-BUTTON COMFORTABLE GLASS TOOLBAR (ZERO CAPSULE CROWDING) -->
      <view class="header-tools-bar">
        <view class="ht-btn" :class="{ muted: !soundEnabled }" @tap="openVoiceModal('packs')">
          <text class="ht-ic">{{ !soundEnabled ? '🔇' : ttsEnabled ? '🔊' : '🔔' }}</text>
          <text class="ht-lb">{{ !soundEnabled ? '静音' : ttsEnabled ? '语音' : '音效' }}</text>
        </view>
        <view class="ht-btn" @tap="onCycleTheme">
          <text class="ht-ic">🎨</text>
          <text class="ht-lb">皮肤</text>
        </view>
        <view class="ht-btn" @tap="showSettingsModal = true">
          <text class="ht-ic">⚙️</text>
          <text class="ht-lb">设置</text>
        </view>
        <button class="ht-btn ht-share-btn" open-type="share">
          <text class="ht-ic">📤</text>
          <text class="ht-lb">邀请</text>
        </button>
      </view>
    </view>

    <!-- ROW 2: UNIFIED 3-TAB BAR + TABLE/LIST LAYOUT -->
    <view class="sub-bar" v-if="room">
      <view class="seg-tabs">
        <view class="seg-tab" :class="{ active: tabIndex === 0 }" @tap="switchTab(0)">
          <text>♠ 牌桌</text>
        </view>
        <view class="seg-tab" :class="{ active: tabIndex === 1 }" @tap="switchTab(1)">
          <text>📜 流水</text>
          <text v-if="room.transfers.length > 0" class="tab-badge">{{ room.transfers.length }}</text>
        </view>
        <view class="seg-tab" :class="{ active: tabIndex === 2 }" @tap="switchTab(2)">
          <text>📈 走势</text>
        </view>
      </view>

      <view class="layout-chip" @tap="toggleLayoutMode">
        <text>{{ layoutMode === 'table' ? '🪑 围坐' : '☰ 列表' }}</text>
      </view>
    </view>

    <!-- STATUS STRIPS -->
    <view class="strips-wrap" v-if="room">
      <view v-if="room.adFreeActive" class="sponsor-strip active">
        <text>👑 本场由【{{ room.adFreeSponsorName || '房主' }}】开启全桌纯净免打扰</text>
      </view>
      <view v-else class="sponsor-strip" @tap="showAdFreeModal = true">
        <text>{{ canCashPay ? '✨ ¥1.9 单晚全桌免广告 · 全桌免打扰+金色霸屏' : '✨ 免费开启本场全桌纯净模式 · 触发金色霸屏荣誉' }}</text>
        <text class="sponsor-cta">{{ canCashPay ? '赞助 ›' : '开启 ›' }}</text>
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
      <view
        v-for="req in incomingTakeRequests"
        :key="'in-' + req.id"
        class="take-req-strip incoming"
        @tap="openTakeReqModal(req)"
      >
        <text class="tr-strip-txt">🔔 【{{ req.toName }}】申请向你拿 {{ req.amount }} 分（{{ takeReqLeftSec(req) }}s）</text>
        <text class="tr-strip-cta">去确认 ›</text>
      </view>
      <view
        v-for="req in outgoingTakeRequests"
        :key="'out-' + req.id"
        class="take-req-strip outgoing"
      >
        <text class="tr-strip-txt">⏳ 等【{{ req.fromName }}】同意拿 {{ req.amount }} 分（{{ takeReqLeftSec(req) }}s）</text>
        <view class="tr-strip-cancel" @tap="respondTakeRequest(req, 'cancel')">撤回</view>
      </view>
    </view>

    <!-- MULTI-TRACK FLYING VOICE DANMAKU OVERLAY -->
    <view v-if="flyingDanmaku.length > 0" class="fly-danmaku-stage">
      <view
        v-for="dm in flyingDanmaku"
        :key="dm.uid"
        class="fly-dm-item"
        :class="'tone-' + dm.tone"
        :style="{ top: (dm.track * 78) + 'rpx' }"
      >
        <image v-if="dm.avatar" class="fly-dm-av" :src="resolveAvatarSrc(dm.avatar)" mode="aspectFill" />
        <text class="fly-dm-wave">🔊</text>
        <text class="fly-dm-em">{{ dm.emoji }}</text>
        <text class="fly-dm-name">{{ dm.actorName }}：</text>
        <text class="fly-dm-txt">{{ dm.text }}</text>
      </view>
    </view>

    <!-- FLOATING DANMAKU TOAST -->
    <view v-if="danmakuToast" class="danmaku-pill">
      <text>{{ danmakuToast }}</text>
    </view>

    <!-- SWIPEABLE 3-PAGE ROOM VIEWPORT (LEFT/RIGHT SWIPE JUST LIKE H5!) -->
    <swiper
      v-if="room"
      class="room-swiper"
      :current="tabIndex"
      :duration="260"
      @change="onSwiperChange"
    >
      <!-- ==================== PAGE 0: 牌桌 ==================== -->
      <swiper-item>
        <scroll-view scroll-y class="pane-scroll">
          <view class="pane-body">
            <!-- MODE A: OVAL VELVET FELT POKER TABLE -->
            <view v-if="layoutMode === 'table'" class="poker-table-stage">
              <view class="table-orbit"></view>

              <!-- TOP OPPONENTS -->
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
                    <text v-if="titles[slot.seat.id]" class="title-pill" :class="'t-' + titles[slot.seat.id].tone">{{ titles[slot.seat.id].text }}</text>
                    <text v-else class="sn-pos">{{ slot.label }}</text>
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

              <!-- MIDDLE ROW: LEFT + CENTER FELT + RIGHT -->
              <view class="table-mid-row">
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
                    <text v-if="titles[leftSlot.seat.id]" class="title-pill" :class="'t-' + titles[leftSlot.seat.id].tone">{{ titles[leftSlot.seat.id].text }}</text>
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

                <!-- SCULPTED GOLD-TRIMMED VELVET FELT OVAL -->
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
                    <view class="felt-gold-btn" @tap="openPotSweepModal">收/分锅底</view>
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
                    <text v-if="titles[rightSlot.seat.id]" class="title-pill" :class="'t-' + titles[rightSlot.seat.id].tone">{{ titles[rightSlot.seat.id].text }}</text>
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

              <!-- EXTRA SEATS FOR 7-12 PLAYER TABLES -->
              <view v-if="extraSlots.length > 0" class="table-extra-row" :class="'ext-' + Math.min(3, extraSlots.length)">
                <view v-for="(slot, idx) in extraSlots" :key="'ext-' + idx" class="slot-wrap">
                  <view
                    v-if="slot.seat"
                    class="seat-node compact"
                    :class="{ leader: leaderId === slot.seat.id }"
                    @tap="onSeatTap(slot.seat)"
                  >
                    <view class="sn-av-wrap sm" :class="{ online: !slot.seat.isVirtual && isOnline(slot.seat.id), leader: leaderId === slot.seat.id }">
                      <image class="sn-av" :src="resolveAvatarSrc(slot.seat.avatar)" mode="aspectFill" />
                      <text v-if="leaderId === slot.seat.id" class="badge-crown">👑</text>
                      <text v-if="room.dealerId === slot.seat.id" class="badge-dealer">庄</text>
                      <view v-if="!slot.seat.isVirtual" class="sn-dot" :class="{ on: isOnline(slot.seat.id) }"></view>
                    </view>
                    <text class="sn-name">{{ slot.seat.name }}</text>
                    <text v-if="titles[slot.seat.id]" class="title-pill" :class="'t-' + titles[slot.seat.id].tone">{{ titles[slot.seat.id].text }}</text>
                    <view class="sn-score-pill sm" :class="scoreBgClass(scores[slot.seat.id] || 0)">
                      <text :class="scoreClass(scores[slot.seat.id] || 0)">{{ formatScore(scores[slot.seat.id] || 0) }}</text>
                    </view>
                    <view class="sn-give-pill" @tap.stop="openGiveModal(slot.seat)"><text>给分</text></view>
                  </view>
                  <view v-else class="seat-empty-slot compact" @tap="showQrModal = true">
                    <view class="empty-plus">+</view>
                    <text class="empty-lb">{{ slot.label }}</text>
                    <text class="empty-sub">邀人</text>
                  </view>
                </view>
              </view>

              <!-- SELF EXECUTIVE BOTTOM BAR -->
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
                      <text v-if="titles[selfSeat.id]" class="title-pill" :class="'t-' + titles[selfSeat.id].tone">{{ titles[selfSeat.id].text }}</text>
                    </view>
                    <text class="self-sub">点头像改昵称 / 换表情包 · 右上角切换5套语音</text>
                  </view>
                </view>
                <view class="self-score-pill" :class="scoreBgClass(scores[selfSeat.id] || 0)">
                  <text class="self-score-num" :class="scoreClass(scores[selfSeat.id] || 0)">{{ formatScore(scores[selfSeat.id] || 0) }}</text>
                </view>
              </view>
            </view>

            <!-- MODE B: LIST MODE -->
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
                      <text v-if="titles[seat.id]" class="title-pill" :class="'t-' + titles[seat.id].tone">{{ titles[seat.id].text }}</text>
                    </view>
                    <text class="pc-sub">{{ seat.isVirtual ? '线下代记位' : isOnline(seat.id) ? '🟢 在线' : '⚪ 离线' }}</text>
                  </view>
                  <text class="pc-score" :class="scoreClass(scores[seat.id] || 0)">{{ formatScore(scores[seat.id] || 0) }}</text>
                  <view v-if="seat.id !== myId" class="pc-give" @tap.stop="openGiveModal(seat)"><text>给分</text></view>
                </view>
              </view>
            </view>

            <!-- QUICK VOICE & TAUNT CARD (ZERO-SCROLL 3x2 + 1-TAP EXPAND ALL 10) -->
            <view class="voice-quick-card">
              <view class="vq-head">
                <view class="vq-status" :class="{ muted: !soundEnabled, speaking: isSpeaking }" @tap="openVoiceModal('packs')">
                  <view class="vq-dot" :class="{ on: soundEnabled && ttsEnabled, sfx: soundEnabled && !ttsEnabled, pulse: isSpeaking }"></view>
                  <text class="vq-status-txt">{{ voiceStatusLabel }}</text>
                </view>
                <view class="vq-head-acts">
                  <view class="vq-mini-btn accent" @tap="sendRandomTaunt">
                    <text>🎲 整活</text>
                  </view>
                  <view class="vq-mini-btn" @tap="openVoiceModal('packs')">
                    <text>🎙️ 换声</text>
                  </view>
                </view>
              </view>
              <view class="vq-grid">
                <view
                  v-for="t in visibleQuickTaunts"
                  :key="t.key"
                  class="vq-btn"
                  :class="{ firing: activeTauntKey === t.key }"
                  @tap="sendTaunt(t)"
                >
                  <text class="vq-em">{{ t.emoji }}</text>
                  <text class="vq-lb">{{ t.short || t.label }}</text>
                </view>
              </view>
              <view class="vq-more-row" @tap="showAllQuickTaunts = !showAllQuickTaunts">
                <text>{{ showAllQuickTaunts ? '收起至常用 6 句 ▴' : `展开全部 ${QUICK_TAUNTS.length} 句原型嘴炮 ▾` }} · v1.4.1</text>
              </view>
            </view>

            <!-- LIVE ACTIVITY FEED CARD -->
            <view class="card-surface feed-card">
              <view class="feed-head">
                <view class="feed-title-wrap">
                  <view class="feed-dot"></view>
                  <text class="feed-title">牌桌动态 · 左滑看全部流水</text>
                </view>
                <view class="feed-acts">
                  <text v-if="lastTx" class="feed-pill brand" @tap="repeatTransfer(lastTx)">⚡ 再记</text>
                  <text v-if="lastTx && canUndo(lastTx)" class="feed-pill red" @tap="confirmUndo(lastTx)">撤回</text>
                  <text class="feed-more" @tap="switchTab(1)">流水 →</text>
                </view>
              </view>

              <view v-if="room.transfers.length === 0" class="feed-empty">
                <text class="feed-empty-txt">
                  {{ room.seats.length < room.maxSeats ? `当前 ${room.seats.length}/${room.maxSeats} 人已入座，点空位或邀请牌友秒进！` : '全员就位！点牌友「给分」秒记账，点头像可看交手战绩/收分/扔道具！' }}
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
        </scroll-view>
      </swiper-item>

      <!-- ==================== PAGE 1: 流水 ==================== -->
      <swiper-item>
        <scroll-view scroll-y class="pane-scroll">
          <view class="pane-body">
            <view class="filter-bar">
              <view class="filter-chip" :class="{ active: ledgerFilter === 'all' }" @tap="ledgerFilter = 'all'">
                <text>全部 ({{ room.transfers.length }})</text>
              </view>
              <view class="filter-chip" :class="{ active: ledgerFilter === 'mine' }" @tap="ledgerFilter = 'mine'">
                <text>我给出的</text>
              </view>
            </view>

            <view v-if="filteredTransfers.length === 0" class="empty-card">
              <text>暂无流水记录，右滑回牌桌点击牌友头像即可快速记分</text>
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
                <text class="ad-tag">特权</text>
                <text class="ad-desc">¥1.9 单晚全桌免广告，点此一键关闭本桌全部广告</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </swiper-item>

      <!-- ==================== PAGE 2: 走势与排行 ==================== -->
      <swiper-item>
        <scroll-view scroll-y class="pane-scroll">
          <view class="pane-body">
            <!-- LIVE SCORE TREND CURVE CANVAS -->
            <view class="card-surface">
              <view class="card-head">
                <text class="card-title">📈 本轮积分走势曲线</text>
                <text class="brand-link" @tap="copyFullReport">📋 复制总榜</text>
              </view>
              <canvas canvas-id="trendCanvas" class="trend-canvas" />
              <view class="legend-row">
                <view v-for="(s, i) in room.seats" :key="s.id" class="legend-item">
                  <view class="legend-dot" :style="{ background: CHART_COLORS[i % CHART_COLORS.length] }"></view>
                  <text class="legend-txt">{{ s.name }}</text>
                </view>
              </view>
            </view>

            <!-- RANKING & STATS -->
            <view class="card-surface">
              <view class="card-head">
                <text class="card-title">🏆 本轮实时积分榜</text>
                <text class="brand-link" @tap="openPoster">生成战报海报 ›</text>
              </view>
              <view v-for="(row, idx) in rankedSeats" :key="row.id" class="rank-item">
                <text class="rank-idx">{{ idx === 0 ? '👑' : idx + 1 }}</text>
                <image class="rank-av" :src="resolveAvatarSrc(row.avatar)" mode="aspectFill" />
                <view class="rank-mid">
                  <view class="rank-name-row">
                    <text class="rank-name">{{ row.name }}</text>
                    <text v-if="titles[row.id]" class="title-pill" :class="'t-' + titles[row.id].tone">{{ titles[row.id].text }}</text>
                    <text class="rank-stat">收{{ row.inCount }}/给{{ row.outCount }}</text>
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
                <text class="ad-tag">特权</text>
                <text class="ad-desc">开通 VIP 或 ¥1.9 全桌免广告卡永久隐藏</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </swiper-item>
    </swiper>

    <!-- EXECUTIVE STICKY BOTTOM 5-KEY GOLDEN THUMB DOCK -->
    <view class="dock-footer" v-if="room">
      <view class="dock-primary" @tap="openFastCalc">
        <text>⚔️ 批量 / 1v3 / 2v2</text>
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

    <!-- ANIMATED FULLSCREEN TAKEOVER OVERLAY -->
    <view v-if="takeoverBanner" class="takeover-overlay" @tap="takeoverBanner = null">
      <view class="takeover-ring"></view>
      <view class="takeover-rain">
        <text v-for="n in 12" :key="n" class="rain-drop" :style="{ left: (n * 8) + '%', animationDelay: ((n % 4) * 0.25) + 's' }">
          {{ takeoverBanner.rainSym || '✨' }}
        </text>
      </view>
      <view class="takeover-box">
        <text class="takeover-emoji">{{ takeoverBanner.emoji }}</text>
        <text class="takeover-title">{{ takeoverBanner.title }}</text>
        <text class="takeover-sub">{{ takeoverBanner.sub }}</text>
      </view>
    </view>

    <!-- MODAL: VOICE & 5-PACK TTS SETTINGS -->
    <view v-if="showVoiceModal" class="modal-mask" @tap="showVoiceModal = false">
      <view class="modal-sheet voice-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <view>
            <text class="modal-title">🎙️ 牌桌语音中心</text>
            <text class="modal-sub">当前：{{ currentVoicePack.name }} · {{ currentVoiceTimbre.label }}</text>
          </view>
          <text class="modal-close" @tap="showVoiceModal = false">✕</text>
        </view>

        <!-- 1-ROW 3-MODE AUDIO SWITCH (REPLACES 2 BULKY SWITCH CARDS) -->
        <view class="audio-mode-bar">
          <view class="am-item" :class="{ active: audioMode === 'mute' }" @tap="setAudioMode('mute')">
            <text>🔇 静音</text>
          </view>
          <view class="am-item" :class="{ active: audioMode === 'sfx' }" @tap="setAudioMode('sfx')">
            <text>🔔 仅音效</text>
          </view>
          <view class="am-item" :class="{ active: audioMode === 'all' }" @tap="setAudioMode('all')">
            <text>🔊 音效+播报</text>
          </view>
        </view>

        <view class="calc-tabs compact">
          <view class="calc-tab" :class="{ active: voiceModalTab === 'packs' }" @tap="voiceModalTab = 'packs'">
            <text>🎛️ 音色 & 风格包</text>
          </view>
          <view class="calc-tab" :class="{ active: voiceModalTab === 'taunts' }" @tap="voiceModalTab = 'taunts'">
            <text>📣 快捷语音嘴炮</text>
          </view>
        </view>

        <scroll-view scroll-y class="voice-modal-scroll" show-scrollbar="false">
          <template v-if="voiceModalTab === 'packs'">
            <view class="voice-sec-head">
              <text class="voice-sec-title">① 播报音色</text>
              <text class="voice-sec-hint">左右滑 · 点一下立即试听</text>
            </view>
            <scroll-view scroll-x class="timbre-scroll" :show-scrollbar="false">
              <view class="timbre-row">
                <view
                  v-for="tb in VOICE_TIMBRES"
                  :key="tb.id"
                  class="timbre-pill"
                  :class="{ active: voiceTimbreId === tb.id, featured: tb.id === 'apple' }"
                  @tap="setVoiceTimbre(tb.id)"
                >
                  <text>{{ tb.label }}</text>
                </view>
              </view>
            </scroll-view>

            <view class="voice-sec-head mt20">
              <text class="voice-sec-title">② 台词风格包</text>
              <text class="voice-sec-hint">5 套不重样词库</text>
            </view>
            <view class="voice-list">
              <view
                v-for="vp in VOICE_PACKS"
                :key="vp.id"
                class="voice-card"
                :class="{ active: voicePackId === vp.id }"
                @tap="pickVoicePack(vp.id)"
              >
                <view class="vp-em-box">
                  <text class="vp-em">{{ vp.emoji }}</text>
                </view>
                <view class="vp-mid">
                  <view class="vp-row">
                    <text class="vp-name">{{ vp.name }}</text>
                    <text v-if="voicePackId === vp.id" class="vp-using">使用中</text>
                    <text v-else class="vp-badge">{{ vp.badge }}</text>
                  </view>
                  <text class="vp-desc">{{ vp.desc }}</text>
                </view>
                <view
                  class="vp-play-pill"
                  :class="{ playing: previewingPackId === vp.id }"
                  @tap.stop="onPreviewVoicePack(vp.id)"
                >
                  <text>{{ previewingPackId === vp.id ? '🔊 播报中' : '▶ 试听' }}</text>
                </view>
              </view>
            </view>
          </template>

          <template v-else>
            <view class="taunt-rand-banner" @tap="sendRandomTauntFromModal">
              <text class="trb-title">🎲 随机整活喊一句</text>
              <text class="trb-sub">18 条独立爆笑彩蛋金句 · 不重样全桌秒播</text>
            </view>
            <view class="taunt-modal-grid">
              <view
                v-for="t in QUICK_TAUNTS"
                :key="t.key"
                class="tm-card"
                @tap="sendTauntFromModal(t)"
              >
                <view class="tm-top">
                  <text class="tm-em">{{ t.emoji }}</text>
                  <text class="tm-title">{{ t.short || t.label }}</text>
                </view>
                <text class="tm-preview">{{ getTauntPreview(t.key, voicePackId) || t.label }}</text>
              </view>
            </view>
          </template>
        </scroll-view>
      </view>
    </view>

    <!-- MODAL: GIVE SCORE KEYPAD (SUPPORTS GIVE TO TARGET OR COLLECT FROM TARGET!) -->
    <view v-if="giveTarget" class="modal-mask" @tap="giveTarget = null">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <view class="modal-target-row">
            <image class="modal-av" :src="resolveAvatarSrc(giveTarget.avatar)" mode="aspectFill" />
            <text class="modal-title">{{ giveDirection === 'collect' ? `收【${giveTarget.name}】的分` : `给【${giveTarget.name}】记分` }}</text>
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
        <view v-if="needTakeApprovalForTarget" class="take-approval-hint">
          <text>🔔 已开启拿分确认：发起后将向【{{ giveTarget.name }}】弹窗提醒（30秒内同意即入账）</text>
        </view>
        <button class="btn-brand" :loading="submitting" @tap="submitSingleGive">
          {{
            giveDirection === 'collect'
              ? needTakeApprovalForTarget
                ? `发起拿分申请（需 ${giveTarget.name} 同意）· ${giveAmount || 0} 分`
                : `确认收 ${giveTarget.name} ${giveAmount || 0} 分`
              : `确认给 ${giveTarget.name} ${giveAmount || 0} 分`
          }}
        </button>
      </view>
    </view>

    <!-- MODAL: SEAT PROFILE + HEAD-TO-HEAD + QUICK COLLECT + POKE PROPS -->
    <view v-if="profileSeat" class="modal-mask" @tap="profileSeat = null">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <view class="modal-target-row">
            <image class="modal-av" :src="resolveAvatarSrc(profileSeat.avatar)" mode="aspectFill" />
            <view>
              <text class="modal-title">{{ profileSeat.name }}</text>
              <text class="modal-sub">当前总分：{{ formatScore(scores[profileSeat.id] || 0) }} 分</text>
            </view>
          </view>
          <text class="modal-close" @tap="profileSeat = null">✕</text>
        </view>

        <!-- Head-to-Head Stats Box -->
        <view class="h2h-box">
          <view class="h2h-col">
            <text class="h2h-lb">我给 TA</text>
            <text class="h2h-v">{{ h2hStats.iGave }} 分</text>
          </view>
          <view class="h2h-col">
            <text class="h2h-lb">TA 给我</text>
            <text class="h2h-v">{{ h2hStats.theyGave }} 分</text>
          </view>
          <view class="h2h-col">
            <text class="h2h-lb">我对 TA 净胜</text>
            <text class="h2h-v" :class="scoreClass(h2hStats.net)">{{ formatScore(h2hStats.net) }}</text>
          </view>
        </view>

        <text class="sub-label">向 TA 扔个互动道具：</text>
        <view class="prop-grid">
          <view v-for="pr in POKE_PROPS" :key="pr.id" class="prop-btn" @tap="sendPoke(profileSeat, pr)">
            <text class="prop-em">{{ pr.emoji }}</text>
            <text class="prop-lb">{{ pr.label }}</text>
          </view>
        </view>

        <view class="dual-cta">
          <button class="btn-soft-half" @tap="switchProfileToGive('collect')">💰 收他分</button>
          <button class="btn-brand-half" @tap="switchProfileToGive('give')">💸 给 TA 分</button>
        </view>
      </view>
    </view>

    <!-- MODAL: MY PROFILE (NICKNAME + 48 AVATARS IN ROOM) -->
    <view v-if="showMyProfileModal" class="modal-mask" @tap="showMyProfileModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">编辑我的牌桌资料</text>
          <text class="modal-close" @tap="showMyProfileModal = false">✕</text>
        </view>

        <view class="room-profile-card">
          <button
            class="room-av-pick-btn"
            open-type="chooseAvatar"
            @chooseavatar="onRoomChooseWxAvatar"
            @tap="onRoomTapAvatarFallback"
          >
            <image class="room-av-pick-img" :src="resolveAvatarSrc(selfSeat?.avatar || authState.profile?.avatar)" mode="aspectFill" />
            <view class="room-av-pick-cap"><text>换头像</text></view>
          </button>
          <view class="room-name-col">
            <text class="room-name-label">牌桌昵称（修改后全桌同步）</text>
            <view class="room-name-row">
              <input
                type="nickname"
                class="room-name-input"
                v-model="myProfileNameInput"
                maxlength="16"
                confirm-type="done"
                placeholder="点此输入或选微信昵称"
                @change="onRoomNicknameChange"
                @confirm="saveMyRoomNickname"
              />
              <view class="room-dice-btn" @tap="rollMyRoomNickname"><text>🎲</text></view>
              <view class="room-save-btn" :class="{ disabled: savingMyProfile }" @tap="saveMyRoomNickname">
                <text>{{ savingMyProfile ? '保存中' : '保存' }}</text>
              </view>
            </view>
          </view>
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
          <view class="mini-chip accent" @tap="pickRoomAlbumAvatar">📷 相册</view>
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
              <view class="av-thumb-box"><image class="av-thumb" :src="`/static/memes/${av.file}`" mode="aspectFill" /></view>
              <text class="av-name">{{ av.label }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- MODAL: 1v3 / 2v2 / BATCH MULTI-PLAYER FAST CALC -->
    <view v-if="showFastCalcModal" class="modal-mask" @tap="showFastCalcModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">⚔️ 批量 / 1v3 / 2v2 速算</text>
          <text class="modal-close" @tap="showFastCalcModal = false">✕</text>
        </view>

        <view class="calc-tabs">
          <view class="calc-tab" :class="{ active: fastMode === '1vN' }" @tap="fastMode = '1vN'"><text>1v3 单人赢</text></view>
          <view v-if="(room?.seats?.length || 0) === 4" class="calc-tab" :class="{ active: fastMode === '2v2' }" @tap="fastMode = '2v2'"><text>2v2 搭档赢</text></view>
          <view class="calc-tab" :class="{ active: fastMode === 'batch' }" @tap="fastMode = 'batch'"><text>我给多人</text></view>
        </view>

        <template v-if="fastMode === '1vN'">
          <text class="sub-label">选择本局大赢家（其他在座牌友各付底分）：</text>
          <view class="chip-wrap">
            <view v-for="s in room?.seats || []" :key="s.id" class="pick-chip" :class="{ active: fastWinnerId === s.id }" @tap="fastWinnerId = s.id">
              <text>{{ s.name }}</text>
            </view>
          </view>
        </template>

        <template v-else-if="fastMode === '2v2'">
          <text class="sub-label">选出本局获胜的 2 位搭档（另 2 位各付底分）：</text>
          <view class="chip-wrap">
            <view v-for="s in room?.seats || []" :key="s.id" class="pick-chip" :class="{ active: fastWinners2v2.includes(s.id) }" @tap="toggle2v2Winner(s.id)">
              <text>{{ s.name }}</text>
            </view>
          </view>
        </template>

        <template v-else>
          <text class="sub-label">勾选你要同时给分的牌友（每人收到相同分值）：</text>
          <view class="chip-wrap">
            <view
              v-for="s in (room?.seats || []).filter((x) => x.id !== myId)"
              :key="s.id"
              class="pick-chip"
              :class="{ active: batchRecipients.includes(s.id) }"
              @tap="toggleBatchRecipient(s.id)"
            >
              <text>{{ s.name }}</text>
            </view>
          </view>
        </template>

        <text class="sub-label">单人分值：</text>
        <view class="preset-row">
          <view v-for="v in [2, 5, 10, 20, 50]" :key="v" class="keypad-key" :class="{ active: fastBase === v }" @tap="fastBase = v">
            <text>{{ v }}分</text>
          </view>
        </view>
        <button class="btn-brand" :loading="submitting" @tap="submitFastCalc">
          {{ fastCalcCtaText }}
        </button>
      </view>
    </view>

    <!-- MODAL: MULTI-WINNER SPLIT POT SWEEP -->
    <view v-if="showPotSweepModal && room" class="modal-mask" @tap="showPotSweepModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">🪙 收 / 平分公池锅底（{{ room.potBalance }} 分）</text>
          <text class="modal-close" @tap="showPotSweepModal = false">✕</text>
        </view>
        <text class="sub-label">勾选 1 位赢家独吞，或勾选多位赢家平分锅底：</text>
        <view class="chip-wrap">
          <view
            v-for="s in room.seats"
            :key="s.id"
            class="pick-chip"
            :class="{ active: potWinners.includes(s.id) }"
            @tap="togglePotWinner(s.id)"
          >
            <text>{{ s.name }}</text>
          </view>
        </view>
        <button class="btn-gold" :loading="submitting" @tap="submitPotSweep">
          {{ potWinners.length > 1 ? `确认 ${potWinners.length} 人平分 ${room.potBalance} 分` : `确认独吞锅底 ${room.potBalance} 分` }}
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
          <text class="set-t">开启公池 / 锅底栏</text>
          <switch :checked="room.potEnabled" color="#3235b8" @change="toggleSetting('potEnabled', $event.detail.value)" />
        </view>
        <view class="setting-row">
          <view class="set-info">
            <text class="set-t">拿分需对方弹窗同意</text>
            <text class="set-s">
              {{ isHost ? '开启后向牌友拿分需对方 30 秒内确认；熟人统一记分时可关' : `仅房主可切换 · 当前${room.requireTakeApproval !== false ? '已开启' : '已关闭'}` }}
            </text>
          </view>
          <switch
            :checked="room.requireTakeApproval !== false"
            :disabled="!isHost"
            color="#3235b8"
            @change="toggleSetting('requireTakeApproval', $event.detail.value)"
          />
        </view>
        <view class="setting-row" v-if="isHost">
          <text class="set-t">红涨绿跌配色</text>
          <switch :checked="room.redPositive" color="#e03b35" @change="toggleSetting('redPositive', $event.detail.value)" />
        </view>
        <view class="seat-cap-box" v-if="isHost">
          <view class="seat-cap-head">
            <text class="set-t">牌桌座位数（左右滑随时扩容）</text>
            <text class="seat-cap-meta">当前 {{ room.seats.length }}/{{ room.maxSeats || 4 }} 人</text>
          </view>
          <scroll-view scroll-x class="seat-cap-scroll" :show-scrollbar="false">
            <view class="seat-cap-row">
              <view
                v-for="n in [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]"
                :key="'cap-' + n"
                class="seat-cap-btn"
                :class="{ active: (room.maxSeats || 4) === n, disabled: n < room.seats.length }"
                @tap="changeMaxSeats(n)"
              >
                <text>{{ n }}人</text>
              </view>
            </view>
          </scroll-view>
        </view>
        <view class="setting-actions" v-if="isHost">
          <button class="btn-soft-brand-full" @tap="addVirtualSeat">+ 添加线下代记座位</button>
          <button class="btn-danger" @tap="confirmResetEpoch">🔄 清零开启新一轮（保留历史总榜）</button>
        </view>
        <text v-else class="footnote">当前房主：{{ seatName(room.hostId) }}（仅房主可改人数/拿分开关/清零）</text>
      </view>
    </view>

    <!-- MODAL: WHOLE-TABLE AD-FREE SPONSOR (A+B Dual Engine) -->
    <view v-if="showAdFreeModal && room" class="modal-mask" @tap="showAdFreeModal = false">
      <view class="modal-sheet" @tap.stop>
        <view class="sheet-handle"></view>
        <view class="modal-head">
          <text class="modal-title">{{ canCashPay ? '👑 全桌免广告赞助卡' : '👑 全桌纯净模式' }}</text>
          <text class="modal-close" @tap="showAdFreeModal = false">✕</text>
        </view>
        <view class="adfree-hero">
          <text class="adfree-price">
            {{ isVip ? 'VIP 免费开启' : canCashPay ? PRICING.roomAdFreePrice : '限免免费' }}
          </text>
          <text class="adfree-desc">
            {{
              isVip
                ? '您是尊贵 VIP，可直接免费为全桌开启 12 小时免广告 + 金色霸屏荣誉'
                : canCashPay
                  ? PRICING.roomAdFreeDesc
                  : liveRewardedAd
                    ? `观看一段激励视频即可为全桌免费开启 ${adRewardHours} 小时免广告 + 金色霸屏荣誉`
                    : `新版本上线限免福利，点击即可为全桌免费开启 ${adRewardHours} 小时纯净免打扰 + 金色荣誉横幅`
            }}
          </text>
        </view>
        <button v-if="isVip" class="btn-gold" @tap="activateRoomAdFree">
          👑 使用 VIP 特权立即开启（12小时）
        </button>
        <template v-else>
          <button v-if="canCashPay" class="btn-gold" @tap="activateRoomAdFree">
            {{ sqbLive ? `💰 ${PRICING.roomAdFreePrice} 微信支付赞助全桌（12小时）` : `✨ ${PRICING.roomAdFreePrice} 立即赞助全桌（12小时）` }}
          </button>
          <button class="btn-soft-brand-full ad-video-btn" @tap="sponsorRoomByVideo">
            {{ liveRewardedAd ? `🎬 看激励视频免费赞助全桌（${adRewardHours}小时）` : `🎁 立即免费开启全桌纯净模式（${adRewardHours}小时）` }}
          </button>
        </template>
        <text class="footnote">
          {{
            isVip
              ? 'VIP 无限次免费开启好友房间全桌纯净免打扰'
              : canCashPay
                ? '支持微信支付直接赞助 12 小时，或免费开启 3 小时纯净模式'
                : '开启后立即生效，全桌自动触发金色荣誉横幅与播报'
          }}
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

    <!-- MODAL: INCOMING TAKE-SCORE APPROVAL POPUP (30s COUNTDOWN) -->
    <view
      v-if="activeTakeReqModal"
      class="take-approve-mask"
      @tap="minimizeTakeReqModal(activeTakeReqModal)"
    >
      <view class="take-approve-card" @tap.stop>
        <view class="ta-head">
          <view class="ta-badge">🔔 拿分确认申请</view>
          <view class="ta-timer-pill">⏱️ {{ takeReqLeftSec(activeTakeReqModal) }}s 后自动取消</view>
        </view>

        <view class="ta-requester">
          <image class="ta-av" :src="resolveAvatarSrc(activeTakeReqModal.toAvatar)" mode="aspectFill" />
          <view class="ta-req-info">
            <text class="ta-req-name">{{ activeTakeReqModal.toName }}</text>
            <text class="ta-req-sub">申请向你拿取以下分值</text>
          </view>
        </view>

        <view class="ta-amount-box">
          <view class="ta-amount-row">
            <text class="ta-amount-num">{{ activeTakeReqModal.amount }}</text>
            <text class="ta-amount-unit">分</text>
          </view>
          <view v-if="activeTakeReqModal.tag" class="ta-tag-pill">🏷️ {{ activeTakeReqModal.tag }}</view>
        </view>

        <view class="ta-progress-track">
          <view class="ta-progress-fill" :style="{ width: takeReqProgressPct(activeTakeReqModal) + '%' }"></view>
        </view>

        <text class="ta-desc">点「同意给分」后将立即入账并全桌语音播报</text>

        <view class="ta-btn-row">
          <button
            class="ta-btn-reject"
            :disabled="respondingTakeReq"
            @tap="respondTakeRequest(activeTakeReqModal, 'reject')"
          >
            ✕ 拒绝
          </button>
          <button
            class="ta-btn-approve"
            :loading="respondingTakeReq"
            :disabled="respondingTakeReq"
            @tap="respondTakeRequest(activeTakeReqModal, 'approve')"
          >
            ✓ 同意给分
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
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
import { currentTheme, cycleTheme } from '../../utils/theme';
import { computePlayerTitles } from '../../utils/titles';
import {
  VOICE_PACKS,
  VOICE_TIMBRES,
  soundEnabled,
  ttsEnabled,
  voicePackId,
  voiceTimbreId,
  isSpeaking,
  previewingPackId,
  getTauntPreview,
  setSoundEnabled,
  setTtsEnabled,
  setVoicePack,
  setVoiceTimbre,
  previewVoicePack,
  playSfx,
  announceTransfer,
  announceUndo,
  announceTool,
  announceTaunt,
  announcePoke,
  announceTakeover,
  pickRandomWildLine
} from '../../utils/sfx';
import { authState, ensureLoggedIn, saveMyProfile, isVipActive, hasFeatureUnlock } from '../../utils/auth';
import {
  apiRequest,
  postTransferWithRetry,
  loadPendingTransfers,
  flushPendingTransfers,
  chooseAndUploadAvatar,
  uploadLocalAvatarFile
} from '../../utils/api';
import { RoomSocket } from '../../utils/ws';
import {
  shouldShowBanner,
  getBannerUnitId,
  hasLiveRewardedAd,
  requestFeatureUnlock,
  requestRoomAdFreeByVideo
} from '../../utils/ads';
import { canShowCashPay, isShouqianbaLive, startUnifiedPay } from '../../utils/pay';

const CHART_COLORS = [
  '#3235b8', '#e03b35', '#0e9c7f', '#c97308', '#0284c7', '#be185d',
  '#7c3aed', '#059669', '#ea580c', '#4f46e5', '#0d9488', '#db2777'
];

const headerPadTop = ref(48);
const headerPadRight = ref(104);
const roomCode = ref('');
const room = ref(null);
const wsConnected = ref(false);
const tabIndex = ref(0);
const layoutMode = ref('table');
const ledgerFilter = ref('all');
const pendingCount = ref(0);
const submitting = ref(false);

const giveTarget = ref(null);
const giveDirection = ref('give');
const giveAmountStr = ref('');
const giveTag = ref('');
const tierIndex = ref(0);
const profileSeat = ref(null);
const showMyProfileModal = ref(false);
const myProfileNameInput = ref('');
const savingMyProfile = ref(false);
const avCategory = ref('abstract');
const showVoiceModal = ref(false);
const voiceModalTab = ref('packs');
const showAllQuickTaunts = ref(false);
const visibleQuickTaunts = computed(() => (showAllQuickTaunts.value ? QUICK_TAUNTS : QUICK_TAUNTS.slice(0, 6)));
const activeTauntKey = ref('');
const showFastCalcModal = ref(false);
const fastMode = ref('1vN');
const fastWinnerId = ref('');
const fastWinners2v2 = ref([]);
const batchRecipients = ref([]);
const fastBase = ref(5);
const showPotSweepModal = ref(false);
const potWinners = ref([]);
const showToolsModal = ref(false);
const showFunModal = ref(false);
const showSettingsModal = ref(false);
const showAdFreeModal = ref(false);
const showQrModal = ref(false);
const takeoverBanner = ref(null);
const danmakuToast = ref('');
const flyingDanmaku = ref([]);
const countdownLeft = ref(0);
const takeReqNow = ref(Date.now());
const dismissedTakeReqIds = ref([]);
const respondingTakeReq = ref(false);

let socket = null;
let countdownTimer = null;
let takeoverTimer = null;
let danmakuTimer = null;
let takeReqTickTimer = null;
let dmTrackCursor = 0;
const handledTxIds = new Set();
const handledEventIds = new Set();
const notifiedTakeReqIds = new Set();

const myId = computed(() => authState.playerId);
const isHost = computed(() => Boolean(room.value && room.value.hostId === myId.value));
const isVip = computed(() => isVipActive());
const takeoverUnlocked = computed(() => hasFeatureUnlock('takeover', room.value));
const showBanner = computed(() => shouldShowBanner(room.value));
const bannerUnitId = computed(() => getBannerUnitId());
const liveRewardedAd = computed(() => hasLiveRewardedAd());
const canCashPay = computed(() => canShowCashPay());
const sqbLive = computed(() => isShouqianbaLive());
const adRewardHours = computed(() => Number(authState.monetization?.adRewardRoomHours) || 3);
const currentTier = computed(() => SCORE_TIERS[tierIndex.value] || SCORE_TIERS[0]);
const giveAmount = computed(() => Math.round((Number(giveAmountStr.value) || 0) * 100) / 100);
const visibleAvatars = computed(() => AVATAR_LIST.filter((a) => a.category === avCategory.value));
const wxacodeUrl = computed(() =>
  roomCode.value ? `${API_BASE}/api/rooms/${encodeURIComponent(roomCode.value)}/wxacode` : ''
);

const needTakeApprovalForTarget = computed(() =>
  Boolean(
    giveDirection.value === 'collect' &&
      room.value &&
      room.value.requireTakeApproval !== false &&
      giveTarget.value &&
      !giveTarget.value.isVirtual
  )
);

const activeTakeRequests = computed(() =>
  (room.value?.takeRequests || []).filter((r) => r && Number(r.expiresAt) > takeReqNow.value)
);

const incomingTakeRequests = computed(() =>
  activeTakeRequests.value.filter((r) => r.fromId === myId.value)
);

const outgoingTakeRequests = computed(() =>
  activeTakeRequests.value.filter((r) => r.toId === myId.value)
);

const activeTakeReqModal = computed(
  () => incomingTakeRequests.value.find((r) => !dismissedTakeReqIds.value.includes(r.id)) || null
);

function takeReqLeftSec(req) {
  if (!req) return 0;
  return Math.max(0, Math.ceil((Number(req.expiresAt) - takeReqNow.value) / 1000));
}

function takeReqProgressPct(req) {
  if (!req) return 0;
  const total = Math.max(1000, Number(req.expiresAt) - Number(req.createdAt) || 30000);
  const left = Math.max(0, Number(req.expiresAt) - takeReqNow.value);
  return Math.min(100, Math.max(0, Math.round((left / total) * 100)));
}

function minimizeTakeReqModal(req) {
  if (!req || !req.id) return;
  if (!dismissedTakeReqIds.value.includes(req.id)) {
    dismissedTakeReqIds.value = [...dismissedTakeReqIds.value, req.id];
  }
}

function openTakeReqModal(req) {
  if (!req || !req.id) return;
  playSfx('tap');
  dismissedTakeReqIds.value = dismissedTakeReqIds.value.filter((id) => id !== req.id);
}

watch(
  () => (room.value?.takeRequests || []).map((r) => r.id).join(','),
  () => {
    const raw = room.value?.takeRequests || [];
    takeReqNow.value = Date.now();
    if (raw.length > 0 && !takeReqTickTimer) {
      takeReqTickTimer = setInterval(() => {
        takeReqNow.value = Date.now();
        const stillLive = (room.value?.takeRequests || []).some((r) => Number(r.expiresAt) > takeReqNow.value);
        if (!stillLive && takeReqTickTimer) {
          clearInterval(takeReqTickTimer);
          takeReqTickTimer = null;
        }
      }, 500);
    } else if (raw.length === 0 && takeReqTickTimer) {
      clearInterval(takeReqTickTimer);
      takeReqTickTimer = null;
    }

    // Play chime + gentle haptic once for each newly received incoming take request
    const incoming = raw.filter((r) => r && r.fromId === myId.value && Number(r.expiresAt) > Date.now());
    for (const req of incoming) {
      if (!notifiedTakeReqIds.has(req.id)) {
        notifiedTakeReqIds.add(req.id);
        playSfx('coin');
        try {
          uni.vibrateShort();
        } catch (_) {}
      }
    }
    // Clean up dismissed ids that are no longer active
    const liveIdSet = new Set(raw.map((r) => r.id));
    if (dismissedTakeReqIds.value.some((id) => !liveIdSet.has(id))) {
      dismissedTakeReqIds.value = dismissedTakeReqIds.value.filter((id) => liveIdSet.has(id));
    }
  },
  { immediate: true }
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

const titles = computed(() => {
  if (!room.value) return {};
  return computePlayerTitles(room.value.seats || [], metrics.value, room.value.transfers || []);
});

const h2hStats = computed(() => {
  const res = { iGave: 0, theyGave: 0, net: 0 };
  if (!room.value || !profileSeat.value) return res;
  const tid = profileSeat.value.id;
  for (const tx of room.value.transfers || []) {
    for (const it of tx.items || []) {
      const amt = Number(it.amount) || 0;
      if (it.fromId === myId.value && it.toId === tid) res.iGave = Math.round((res.iGave + amt) * 100) / 100;
      if (it.fromId === tid && it.toId === myId.value) res.theyGave = Math.round((res.theyGave + amt) * 100) / 100;
    }
  }
  res.net = Math.round((res.theyGave - res.iGave) * 100) / 100;
  return res;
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

const tableCount = computed(() => {
  if (!room.value) return 4;
  return Math.min(12, Math.max(2, room.value.seats.length, Number(room.value.maxSeats) || 4));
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
  const labels = ['左下', '右下', '中下', '7号位', '8号位', '9号位'];
  const out = [];
  for (let i = 6; i < n; i++) {
    const label = n <= 9 ? (labels[i - 6] || `${i + 1}号位`) : `${i + 1}号位`;
    out.push({ seat: orderedSlots.value[i], label });
  }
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

const fastCalcCtaText = computed(() => {
  if (fastMode.value === '2v2') {
    return `确认 2v2：赢方 2 人各收 ${fastBase.value} 分`;
  }
  if (fastMode.value === 'batch') {
    return `确认给 ${batchRecipients.value.length} 人各 ${fastBase.value} 分（共 ${fastBase.value * batchRecipients.value.length} 分）`;
  }
  const n = Math.max(0, (room.value?.seats?.length || 1) - 1);
  return `确认速算：赢家收 ${fastBase.value * n} 分`;
});

watch(
  [() => tabIndex.value, () => room.value?.transfers?.length],
  () => {
    if (tabIndex.value === 2 && room.value) {
      setTimeout(drawTrendChart, 120);
    }
  }
);

onLoad(async (query) => {
  try {
    const sys = uni.getSystemInfoSync();
    const sb = Number(sys?.statusBarHeight) || 24;
    // #ifdef MP-WEIXIN
    const menu = uni.getMenuButtonBoundingClientRect?.();
    if (menu && menu.top) {
      headerPadTop.value = menu.top;
      headerPadRight.value = Math.max(96, (sys.windowWidth - menu.left) + 8);
    } else {
      headerPadTop.value = sb + 6;
    }
    // #endif
    // #ifndef MP-WEIXIN
    headerPadTop.value = sb + 8;
    headerPadRight.value = 14;
    // #endif
  } catch (_) {}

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
    if (joinRes?.room) {
      room.value = joinRes.room;
      for (const t of joinRes.room.transfers || []) handledTxIds.add(t.id);
      for (const ev of joinRes.room.recentEvents || []) handledEventIds.add(ev.id);
    }
    syncPendingCount();
    startRoomSocket();
    flushPendingOutboxSilent();
  } catch (err) {
    uni.showToast({ title: err.message || '进入房间失败', icon: 'none' });
  }
});

onShow(() => {
  if (roomCode.value) {
    syncPendingCount();
    flushPendingOutboxSilent();
    if (socket && !socket.connected) {
      socket.connect();
    }
  }
});

onUnload(() => {
  if (socket) socket.close();
  if (countdownTimer) clearInterval(countdownTimer);
  if (takeoverTimer) clearTimeout(takeoverTimer);
  if (danmakuTimer) clearTimeout(danmakuTimer);
  if (takeReqTickTimer) clearInterval(takeReqTickTimer);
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

function switchTab(idx) {
  playSfx('tap');
  tabIndex.value = idx;
}

function onSwiperChange(e) {
  tabIndex.value = Number(e?.detail?.current) || 0;
}

function goLobby() {
  const pages = getCurrentPages();
  if (pages.length > 1) uni.navigateBack();
  else uni.switchTab({ url: '/pages/lobby/index' });
}

function onCycleTheme() {
  playSfx('tap');
  const next = cycleTheme();
  uni.showToast({ title: `已切换「${next.name}」`, icon: 'none' });
}

const currentVoicePack = computed(() => VOICE_PACKS.find((p) => p.id === voicePackId.value) || VOICE_PACKS[0]);
const currentVoiceTimbre = computed(() => VOICE_TIMBRES.find((t) => t.id === voiceTimbreId.value) || VOICE_TIMBRES[0]);
const audioMode = computed(() => {
  if (!soundEnabled.value) return 'mute';
  return ttsEnabled.value ? 'all' : 'sfx';
});
const voiceStatusLabel = computed(() => {
  if (!soundEnabled.value) return '已静音 · 点此开启语音';
  if (!ttsEnabled.value) return '仅保留音效 · 点此开播报';
  const shortTimbre = String(currentVoiceTimbre.value.label || '').replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').slice(0, 6);
  return `${currentVoicePack.value.name} · ${shortTimbre}`;
});

function openVoiceModal(tab = 'packs') {
  playSfx('tap');
  voiceModalTab.value = tab;
  showVoiceModal.value = true;
}

function setAudioMode(mode) {
  if (mode === 'mute') {
    setSoundEnabled(false);
    uni.showToast({ title: '已开启静音模式', icon: 'none' });
  } else if (mode === 'sfx') {
    setSoundEnabled(true);
    setTtsEnabled(false);
    uni.showToast({ title: '仅保留积分音效', icon: 'none' });
  } else {
    setSoundEnabled(true);
    setTtsEnabled(true);
    uni.showToast({ title: '音效与语音播报已开启', icon: 'none' });
  }
}

function onToggleSound(val) {
  setSoundEnabled(val);
}

function onToggleTts(val) {
  setTtsEnabled(val);
}

function pickVoicePack(id) {
  setVoicePack(id, true);
}

function onPreviewVoicePack(id) {
  setVoicePack(id, true);
}

function sendTauntFromModal(t) {
  showVoiceModal.value = false;
  sendTaunt(t);
}

function sendRandomTauntFromModal() {
  showVoiceModal.value = false;
  sendRandomTaunt();
}

function toggleLayoutMode() {
  playSfx('tap');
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

function showTakeover(emoji, title, sub, rainSym = '💰') {
  takeoverBanner.value = { emoji, title, sub, rainSym };
  if (takeoverTimer) clearTimeout(takeoverTimer);
  takeoverTimer = setTimeout(() => {
    takeoverBanner.value = null;
  }, 3200);
}

function applyIncomingTransfer(tx, nextRoom) {
  if (nextRoom) room.value = nextRoom;
  if (!tx || !tx.id || handledTxIds.has(tx.id)) return;
  handledTxIds.add(tx.id);
  const items = tx.items || [];
  if (!items.length) return;
  const tot = Math.round(items.reduce((s, x) => s + Number(x.amount || 0), 0) * 100) / 100;

  if (items.length === 1 && items[0].fromId === POT_ID) {
    const w = seatName(items[0].toId);
    showDanmaku(`🪙 ${w} 端走锅底 ${items[0].amount} 分`);
    announceTransfer('公池', w, items[0].amount, tx.tag || '', { kind: 'pot_sweep' });
    return;
  }
  if (items.length > 1 && items.every((x) => x.fromId === POT_ID)) {
    const names = items.map((x) => seatName(x.toId)).join('和');
    showDanmaku(`🪙 ${names} 平分锅底 ${tot} 分`);
    announceTransfer('公池', names, tot, tx.tag || '', { kind: 'pot_split' });
    return;
  }
  if (items.length === 1) {
    const it = items[0];
    const fromN = seatName(it.fromId);
    const toN = seatName(it.toId);
    showDanmaku(`💸 ${fromN} 给 ${toN} ${it.amount} 分`);
    announceTransfer(fromN, toN, it.amount, tx.tag || '');
    return;
  }

  const sameFrom = items.every((x) => x.fromId === items[0].fromId);
  const sameTo = items.every((x) => x.toId === items[0].toId);
  const summary = formatTxSummary(tx);
  showDanmaku(`⚡ ${summary}`);
  if (sameTo) {
    announceTransfer('', seatName(items[0].toId), tot, tx.tag || '', { kind: 'sweep_win' });
  } else if (sameFrom) {
    announceTransfer(seatName(items[0].fromId), '', tot, tx.tag || '', { kind: 'sweep_lose' });
  } else if (items.length === 2) {
    const names = `${seatName(items[0].toId)}和${seatName(items[1].toId)}`;
    announceTransfer('', names, tot, tx.tag || '', { kind: '2v2' });
  } else {
    announceTransfer(seatName(items[0].fromId), seatName(items[0].toId), tot, tx.tag || '速算');
  }
}

function pushFlyingDanmaku({ actorName = '牌友', avatar = '', emoji = '💬', text = '', tone = 'taunt' }) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return;
  const uid = 'dm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const track = dmTrackCursor % 3;
  dmTrackCursor += 1;
  const item = { uid, actorName, avatar, emoji, text: cleanText, tone, track };
  flyingDanmaku.value = [...flyingDanmaku.value.slice(-8), item];
  setTimeout(() => {
    flyingDanmaku.value = flyingDanmaku.value.filter((x) => x.uid !== uid);
  }, 4800);
}

function applyInteractEvent(ev) {
  if (!ev) return;
  if (ev.id) {
    if (handledEventIds.has(ev.id)) return;
    handledEventIds.add(ev.id);
    if (handledEventIds.size > 200) {
      const first = handledEventIds.values().next().value;
      handledEventIds.delete(first);
    }
  }

  const actorSeat = (room.value?.seats || []).find((s) => s.id === ev.actorId);
  const avatar = ev.actorAvatar || actorSeat?.avatar || '';
  const actorName = ev.actorName || actorSeat?.name || '牌友';

  if (ev.kind === 'takeover') {
    const fx = TAKEOVER_EFFECTS.find((x) => x.id === ev.takeoverType);
    const sym = fx?.rainSym || (ev.takeoverType === 'spring_bloom' ? '🌸' : ev.takeoverType === 'lightning_hurry' ? '⚡' : '💰');
    const spoken = announceTakeover(actorName, ev.takeoverType || 'king_bomb', ev.text || fx?.name || '超级霸屏');
    showTakeover(ev.emoji || fx?.emoji || '🎉', ev.text || `${actorName} 释放全屏霸屏！`, spoken || `由 ${actorName} 发起`, sym);
    pushFlyingDanmaku({
      actorName,
      avatar,
      emoji: ev.emoji || fx?.emoji || '🎉',
      text: spoken || ev.text || '释放全屏霸屏！',
      tone: 'takeover'
    });
    return;
  }

  if (ev.kind === 'poke' && ev.targetName) {
    const spoken = announcePoke(actorName, ev.targetName, ev.propType || 'hurry', ev.combo || 1);
    const displayLine = spoken || `对 ${ev.targetName} ${ev.text || '扔了道具'}${ev.combo > 1 ? ` ×${ev.combo}` : ''}`;
    showDanmaku(`${ev.emoji || '🍅'} ${displayLine}`);
    pushFlyingDanmaku({
      actorName,
      avatar,
      emoji: ev.emoji || '🍅',
      text: displayLine,
      tone: 'poke'
    });
    return;
  }

  const spoken = announceTaunt(actorName, ev.text || '', ev.voiceKey || '', ev.sfx || '');
  const displayLine = spoken || ev.text || '';
  showDanmaku(`${ev.emoji || '🔊'} ${actorName}：${displayLine}`);
  pushFlyingDanmaku({
    actorName,
    avatar,
    emoji: ev.emoji || '💬',
    text: displayLine,
    tone: ev.voiceKey === 'wild' ? 'wild' : 'taunt'
  });
}

function syncRecentEvents(nextRoom) {
  const list = nextRoom?.recentEvents;
  if (!Array.isArray(list) || !list.length) return;
  for (const ev of list) {
    if (ev && ev.id && !handledEventIds.has(ev.id)) {
      applyInteractEvent(ev);
    }
  }
}

function handleWsMessage(msg) {
  if (!msg || !msg.type) return;
  if (msg.type === 'transfer_added' && msg.transfer) {
    applyIncomingTransfer(msg.transfer, msg.room);
    return;
  }
  if (msg.room) {
    room.value = msg.room;
    syncRecentEvents(msg.room);
  }
  if (msg.type === 'presence' && room.value && Array.isArray(msg.onlineIds)) {
    room.value = { ...room.value, onlineIds: msg.onlineIds };
  }
  if (msg.type === 'transfer_undone') {
    showDanmaku(`↩️ ${msg.actorName || '牌友'} 撤回了一笔记录`);
    announceUndo(msg.actorName || '牌友');
  }
  if (msg.type === 'table_interact' && msg.event) {
    applyInteractEvent(msg.event);
  }
  if (msg.type === 'take_request_created' && msg.request) {
    const r = msg.request;
    if (r.fromId === myId.value) {
      dismissedTakeReqIds.value = dismissedTakeReqIds.value.filter((id) => id !== r.id);
    } else if (r.toId === myId.value) {
      showDanmaku(`⏳ 已向【${r.fromName}】发起 ${r.amount} 分拿分申请`);
    }
  }
  if (msg.type === 'take_request_resolved' && msg.request) {
    const r = msg.request;
    if (msg.status === 'rejected' && r.toId === myId.value) {
      showDanmaku(`🙅 【${r.fromName}】拒绝了你的 ${r.amount} 分拿分申请`);
      uni.showToast({ title: `${r.fromName} 拒绝了拿分申请`, icon: 'none' });
    } else if (msg.status === 'cancelled' && r.fromId === myId.value) {
      showDanmaku(`↩️ 【${r.toName}】已撤回 ${r.amount} 分拿分申请`);
    }
  }
  if (msg.type === 'take_request_expired' && msg.request) {
    const r = msg.request;
    if (r.toId === myId.value) {
      showDanmaku(`⌛ 向【${r.fromName}】的 ${r.amount} 分拿分申请已超时取消`);
    } else if (r.fromId === myId.value) {
      showDanmaku(`⌛ 【${r.toName}】的 ${r.amount} 分拿分申请已超时取消`);
    }
  }
  if (msg.type === 'tool_result') {
    announceTool(msg.tool, msg);
    if (msg.tool === 'draw_dealer' || msg.tool === 'rotate_dealer') {
      showDanmaku(`🎯 本局庄家：${msg.winnerName}`);
    } else if (msg.tool === 'roll_dice') {
      showDanmaku(`🎲 ${msg.actorName} 掷出 [${(msg.dice || []).join('+')}] = ${msg.sum} 点`);
    } else if (msg.tool === 'roulette') {
      showTakeover('🎡', `${msg.prompt} → ${msg.winnerName}！`, `由 ${msg.actorName} 发起命运转盘`, '✨');
    } else if (msg.tool === 'shuffle_seats') {
      showDanmaku('🌪️ 大风吹换座完成！');
    } else if (msg.tool === 'countdown') {
      startLocalCountdown(msg.endsAt || Date.now() + 30000);
    }
  }
}

function drawTrendChart() {
  if (!room.value) return;
  const seats = room.value.seats || [];
  const txs = room.value.transfers || [];
  const ctx = uni.createCanvasContext('trendCanvas');
  const w = 310;
  const h = 160;
  const padL = 32;
  const padR = 14;
  const padT = 14;
  const padB = 22;

  ctx.clearRect(0, 0, w, h);
  ctx.setFillStyle(currentTheme.value === 'dark' ? '#1a2130' : '#f4f6fc');
  ctx.fillRect(0, 0, w, h);

  // Build cumulative series
  const series = {};
  for (const s of seats) series[s.id] = [0];
  let maxAbs = 10;
  for (const tx of txs) {
    const prev = {};
    for (const s of seats) prev[s.id] = series[s.id][series[s.id].length - 1];
    for (const it of tx.items || []) {
      const amt = Number(it.amount) || 0;
      if (prev[it.fromId] !== undefined) prev[it.fromId] -= amt;
      if (prev[it.toId] !== undefined) prev[it.toId] += amt;
    }
    for (const s of seats) {
      const v = Math.round(prev[s.id] * 100) / 100;
      series[s.id].push(v);
      if (Math.abs(v) > maxAbs) maxAbs = Math.abs(v);
    }
  }

  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const zeroY = padT + plotH / 2;

  // Grid zero line
  ctx.setStrokeStyle('#cbd5e1');
  ctx.setLineWidth(1);
  ctx.beginPath();
  ctx.moveTo(padL, zeroY);
  ctx.lineTo(w - padR, zeroY);
  ctx.stroke();

  ctx.setFillStyle('#94a3b8');
  ctx.setFontSize(10);
  ctx.fillText(`+${Math.round(maxAbs)}`, 4, padT + 8);
  ctx.fillText('0', 12, zeroY + 3);
  ctx.fillText(`-${Math.round(maxAbs)}`, 4, h - padB);

  const steps = Math.max(1, txs.length);
  seats.forEach((s, idx) => {
    const arr = series[s.id] || [0];
    ctx.setStrokeStyle(CHART_COLORS[idx % CHART_COLORS.length]);
    ctx.setLineWidth(2.2);
    ctx.beginPath();
    arr.forEach((val, i) => {
      const x = padL + (i / steps) * plotW;
      const y = zeroY - (val / maxAbs) * (plotH / 2 - 4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  });

  ctx.draw();
}

function startLocalCountdown(endsAt) {
  if (countdownTimer) clearInterval(countdownTimer);
  let wasRunning = false;
  const tick = () => {
    const sec = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    if (sec > 0) wasRunning = true;
    countdownLeft.value = sec;
    if (sec <= 0 && countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
      if (wasRunning) announceTool('countdown_done', {});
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
  if (items.every((x) => x.fromId === POT_ID)) return `平分锅底 共${tot}分`;
  if (items.every((x) => x.toId === items[0].toId)) return `${seatName(items[0].toId)} 收 ${items.length} 人 共+${tot}分`;
  if (items.length === 2 && items[0].toId !== items[1].toId) {
    return `${seatName(items[0].toId)} & ${seatName(items[1].toId)} 搭档胜`;
  }
  return `多人记分 ${items.length} 笔`;
}

function copyRoomCode() {
  if (!room.value) return;
  uni.setClipboardData({
    data: room.value.roomCode,
    success: () => uni.showToast({ title: `房号 ${room.value.roomCode} 已复制`, icon: 'none' })
  });
}

function copyFullReport() {
  if (!room.value) return;
  const lines = rankedSeats.value.map((r, i) => `${i === 0 ? '👑' : `${i + 1}.`} ${r.name}：${formatScore(r.score)} 分`);
  const txt = `🐼 熊猫牌桌记分 · ${room.value.name}（第${room.value.epoch}轮）\n${lines.join('\n')}`;
  uni.setClipboardData({
    data: txt,
    success: () => uni.showToast({ title: '本轮总榜已复制', icon: 'success' })
  });
}

function openMyProfileModal() {
  playSfx('tap');
  const curName = selfSeat.value?.name || authState.profile?.name || '';
  const curAvatar = selfSeat.value?.avatar || authState.profile?.avatar || '';
  myProfileNameInput.value = curName;
  const found = AVATAR_LIST.find((a) => a.id === curAvatar);
  if (found) avCategory.value = found.category;
  showMyProfileModal.value = true;
}

function onSeatTap(seat) {
  if (seat.id === myId.value) {
    openMyProfileModal();
    return;
  }
  playSfx('tap');
  profileSeat.value = seat;
}

function openGiveModal(seat, dir = 'give') {
  if (!seat || seat.id === myId.value) return;
  playSfx('tap');
  giveTarget.value = seat;
  giveDirection.value = dir;
  giveAmountStr.value = '';
  giveTag.value = '';
}

function switchProfileToGive(dir = 'give') {
  const target = profileSeat.value;
  profileSeat.value = null;
  if (target) openGiveModal(target, dir);
}

function onRoomNicknameChange(e) {
  const val = String(e?.detail?.value || '').trim().slice(0, 16);
  if (val) {
    myProfileNameInput.value = val;
    saveMyRoomNickname();
  }
}

function rollMyRoomNickname() {
  playSfx('dice');
  myProfileNameInput.value = pickRandomNickname(myProfileNameInput.value || selfSeat.value?.name || '');
}

async function saveMyRoomNickname() {
  if (savingMyProfile.value) return;
  const clean = String(myProfileNameInput.value || '').trim().slice(0, 16);
  if (!clean) {
    uni.showToast({ title: '昵称不能为空', icon: 'none' });
    return;
  }
  myProfileNameInput.value = clean;
  savingMyProfile.value = true;
  try {
    const ok = await updateMySeatProfile({ name: clean });
    if (ok) {
      playSfx('score');
      uni.showToast({ title: '昵称已全桌同步', icon: 'success' });
      showMyProfileModal.value = false;
    }
  } finally {
    savingMyProfile.value = false;
  }
}

async function onRoomChooseWxAvatar(e) {
  const tempPath = e?.detail?.avatarUrl;
  if (!tempPath) return;
  uni.showLoading({ title: '上传头像中…' });
  try {
    const url = await uploadLocalAvatarFile(tempPath);
    if (url) {
      const ok = await updateMySeatProfile({ avatar: url });
      if (ok) {
        playSfx('score');
        uni.showToast({ title: '微信头像已同步', icon: 'success' });
        showMyProfileModal.value = false;
      }
    }
  } catch (err) {
    uni.showToast({ title: err.message || '头像上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

function onRoomTapAvatarFallback() {
  // #ifndef MP-WEIXIN
  pickRoomAlbumAvatar();
  // #endif
}

async function selectRoomAvatar(av) {
  playSfx('tap');
  const ok = await updateMySeatProfile({ avatar: av.id });
  if (ok) {
    uni.showToast({ title: '资料已更新', icon: 'success' });
    showMyProfileModal.value = false;
  }
}

async function pickRoomAlbumAvatar() {
  try {
    uni.showLoading({ title: '上传头像中…' });
    const url = await chooseAndUploadAvatar();
    if (url) {
      const ok = await updateMySeatProfile({ avatar: url });
      if (ok) {
        showMyProfileModal.value = false;
        uni.showToast({ title: '相册头像已更新', icon: 'success' });
      }
    }
  } catch (err) {
    uni.showToast({ title: err.message || '上传失败', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
}

async function updateMySeatProfile({ name, avatar } = {}) {
  try {
    const typedName = String(myProfileNameInput.value || '').trim().slice(0, 16);
    const nextName = String(name ?? (typedName || selfSeat.value?.name || authState.profile?.name || '牌友')).trim().slice(0, 16);
    const nextAvatar = String(avatar ?? (selfSeat.value?.avatar || authState.profile?.avatar || 'orig_card_cat')).trim();
    const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/seats/${encodeURIComponent(myId.value)}`, 'PATCH', {
      actorId: myId.value,
      name: nextName,
      avatar: nextAvatar
    });
    if (res?.room) room.value = res.room;
    await saveMyProfile(nextName, nextAvatar).catch(() => {});
    return true;
  } catch (err) {
    uni.showToast({ title: err.message || '资料更新失败', icon: 'none' });
    return false;
  }
}

function cycleTier() {
  playSfx('tap');
  tierIndex.value = (tierIndex.value + 1) % SCORE_TIERS.length;
}

function addGiveAmount(val) {
  playSfx('tap');
  const next = Math.round(((Number(giveAmountStr.value) || 0) + val) * 100) / 100;
  giveAmountStr.value = String(next);
}

function doubleGiveAmount() {
  const cur = Number(giveAmountStr.value) || 0;
  if (cur <= 0) return;
  playSfx('tap');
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

  // Single-player take-score approval flow when enabled and target is a real player
  if (needTakeApprovalForTarget.value) {
    submitting.value = true;
    try {
      const targetName = giveTarget.value.name;
      const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/take-requests`, 'POST', {
        actorId: myId.value,
        fromId: giveTarget.value.id,
        amount: amt,
        tag: giveTag.value
      });
      if (res?.direct && res?.room) {
        applyIncomingTransfer(res.transfer, res.room);
      } else if (res?.room) {
        room.value = res.room;
        showDanmaku(`⏳ 已向【${targetName}】发送 ${amt} 分拿分申请`);
        uni.showToast({ title: `已发送申请，等 ${targetName} 确认`, icon: 'none' });
      }
      giveTarget.value = null;
    } catch (err) {
      uni.showToast({ title: err.message || '发起拿分申请失败', icon: 'none' });
    } finally {
      submitting.value = false;
    }
    return;
  }

  const fromId = giveDirection.value === 'collect' ? giveTarget.value.id : myId.value;
  const toId = giveDirection.value === 'collect' ? myId.value : giveTarget.value.id;

  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items: [{ fromId, toId, amount: amt }],
      tag: giveTag.value
    });
    if (res.ok && res.data?.room) {
      applyIncomingTransfer(res.data.transfer, res.data.room);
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

async function respondTakeRequest(req, action) {
  if (!req || !req.id || respondingTakeReq.value) return;
  playSfx('tap');
  respondingTakeReq.value = true;
  try {
    const res = await apiRequest(
      `/api/rooms/${encodeURIComponent(roomCode.value)}/take-requests/${encodeURIComponent(req.id)}/respond`,
      'POST',
      {
        actorId: myId.value,
        action
      }
    );
    if (res?.status === 'approved' && res?.transfer && res?.room) {
      applyIncomingTransfer(res.transfer, res.room);
      uni.showToast({ title: '已同意给分', icon: 'success' });
    } else if (res?.room) {
      room.value = res.room;
      if (action === 'reject') uni.showToast({ title: '已拒绝拿分申请', icon: 'none' });
      else if (action === 'cancel') uni.showToast({ title: '已撤回拿分申请', icon: 'none' });
    }
  } catch (err) {
    uni.showToast({ title: err.message || '处理失败', icon: 'none' });
    // Refresh room state if expired
    try {
      const fresh = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}`);
      if (fresh?.room) room.value = fresh.room;
    } catch (_) {}
  } finally {
    respondingTakeReq.value = false;
  }
}

function openFastCalc() {
  playSfx('tap');
  const seats = room.value?.seats || [];
  fastMode.value = '1vN';
  fastWinnerId.value = myId.value || seats[0]?.id || '';
  fastWinners2v2.value = seats.length === 4 ? [seats[0].id, seats[2].id] : [];
  batchRecipients.value = seats.filter((s) => s.id !== myId.value).map((s) => s.id);
  showFastCalcModal.value = true;
}

function toggle2v2Winner(id) {
  playSfx('tap');
  if (fastWinners2v2.value.includes(id)) {
    fastWinners2v2.value = fastWinners2v2.value.filter((x) => x !== id);
  } else if (fastWinners2v2.value.length < 2) {
    fastWinners2v2.value = [...fastWinners2v2.value, id];
  } else {
    fastWinners2v2.value = [fastWinners2v2.value[1], id];
  }
}

function toggleBatchRecipient(id) {
  playSfx('tap');
  if (batchRecipients.value.includes(id)) {
    batchRecipients.value = batchRecipients.value.filter((x) => x !== id);
  } else {
    batchRecipients.value = [...batchRecipients.value, id];
  }
}

async function submitFastCalc() {
  if (!room.value || submitting.value) return;
  const seats = room.value.seats || [];
  let items = [];
  let tag = '速算';

  if (fastMode.value === '2v2') {
    if (fastWinners2v2.value.length !== 2 || seats.length !== 4) {
      uni.showToast({ title: '请恰好选择 2 位获胜搭档', icon: 'none' });
      return;
    }
    const losers = seats.filter((s) => !fastWinners2v2.value.includes(s.id));
    items = [
      { fromId: losers[0].id, toId: fastWinners2v2.value[0], amount: fastBase.value },
      { fromId: losers[1].id, toId: fastWinners2v2.value[1], amount: fastBase.value }
    ];
    tag = '2v2搭档';
  } else if (fastMode.value === 'batch') {
    if (!batchRecipients.value.length) {
      uni.showToast({ title: '请至少选择 1 位牌友', icon: 'none' });
      return;
    }
    items = batchRecipients.value.map((tid) => ({ fromId: myId.value, toId: tid, amount: fastBase.value }));
    tag = '批量给分';
  } else {
    const losers = seats.filter((s) => s.id !== fastWinnerId.value);
    if (!losers.length) {
      uni.showToast({ title: '至少需要 2 位玩家', icon: 'none' });
      return;
    }
    items = losers.map((l) => ({ fromId: l.id, toId: fastWinnerId.value, amount: fastBase.value }));
    tag = '1v3速算';
  }

  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, { createdBy: myId.value, items, tag });
    if (res.ok && res.data?.room) applyIncomingTransfer(res.data.transfer, res.data.room);
    else if (res.queued) syncPendingCount();
    showFastCalcModal.value = false;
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
    if (res.ok && res.data?.room) applyIncomingTransfer(res.data.transfer, res.data.room);
    else if (res.queued) syncPendingCount();
  } catch (err) {
    uni.showToast({ title: err.message || '下锅底失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
}

function openPotSweepModal() {
  if (!room.value || (Number(room.value.potBalance) || 0) <= 0) {
    uni.showToast({ title: '当前公池为空', icon: 'none' });
    return;
  }
  potWinners.value = [myId.value];
  showPotSweepModal.value = true;
}

function togglePotWinner(id) {
  playSfx('tap');
  if (potWinners.value.includes(id)) {
    if (potWinners.value.length > 1) potWinners.value = potWinners.value.filter((x) => x !== id);
  } else {
    potWinners.value = [...potWinners.value, id];
  }
}

async function submitPotSweep() {
  if (!room.value || submitting.value || !potWinners.value.length) return;
  const bal = Number(room.value.potBalance) || 0;
  if (bal <= 0) return;
  const n = potWinners.value.length;
  const each = Math.floor((bal / n) * 100) / 100;
  const items = potWinners.value.map((wid, idx) => ({
    fromId: POT_ID,
    toId: wid,
    amount: idx === 0 ? Math.round((bal - each * (n - 1)) * 100) / 100 : each
  }));

  submitting.value = true;
  try {
    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items,
      tag: n > 1 ? '平分锅底' : '端锅底'
    });
    if (res.ok && res.data?.room) applyIncomingTransfer(res.data.transfer, res.data.room);
    else if (res.queued) syncPendingCount();
    showPotSweepModal.value = false;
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
    content: `将撤回你给出的记录：${summary}，全桌实时同步并播报语音。`,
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
  const items = tx.items || [];
  const isSingleTake =
    items.length === 1 &&
    items[0].toId === myId.value &&
    items[0].fromId !== myId.value &&
    items[0].fromId !== POT_ID;
  const fromSeat = isSingleTake ? (room.value?.seats || []).find((s) => s.id === items[0].fromId) : null;
  const needsApproval = isSingleTake && room.value?.requireTakeApproval !== false && fromSeat && !fromSeat.isVirtual;

  submitting.value = true;
  try {
    if (needsApproval) {
      const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/take-requests`, 'POST', {
        actorId: myId.value,
        fromId: items[0].fromId,
        amount: items[0].amount,
        tag: tx.tag || ''
      });
      if (res?.direct && res?.room) applyIncomingTransfer(res.transfer, res.room);
      else if (res?.room) {
        room.value = res.room;
        uni.showToast({ title: `已向 ${fromSeat.name} 发送拿分申请`, icon: 'none' });
      }
      return;
    }

    const res = await postTransferWithRetry(roomCode.value, {
      createdBy: myId.value,
      items,
      tag: tx.tag || ''
    });
    if (res.ok && res.data?.room) applyIncomingTransfer(res.data.transfer, res.data.room);
    else if (res.queued) syncPendingCount();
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

function makeClientEventId() {
  return 'ev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}

function getLocalActor() {
  return {
    actorId: myId.value,
    actorName: selfSeat.value?.name || authState.profile?.name || '我',
    actorAvatar: selfSeat.value?.avatar || authState.profile?.avatar || ''
  };
}

const localPokeCombos = new Map();
let lastQuickTauntAt = 0;

async function sendRandomTaunt() {
  const wild = pickRandomWildLine();
  if (!wild) return;
  const now = Date.now();
  if (now - lastQuickTauntAt < 260) return;
  lastQuickTauntAt = now;

  const clientEventId = makeClientEventId();
  const actor = getLocalActor();
  // 0ms optimistic local voice + flying danmaku (no waiting on WS or HTTP)
  applyInteractEvent({
    id: clientEventId,
    kind: 'taunt',
    voiceKey: 'wild',
    sfx: wild.sfx || 'fanfare',
    combo: 1,
    emoji: wild.emoji || '🎲',
    text: wild.text,
    ...actor
  });
  if (!soundEnabled.value || !ttsEnabled.value) {
    uni.showToast({ title: '已发弹幕（点顶部🔊可开启语音）', icon: 'none' });
  }
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      clientEventId,
      kind: 'taunt',
      emoji: wild.emoji || '🎲',
      text: wild.text,
      voiceKey: 'wild',
      sfx: wild.sfx || 'fanfare'
    });
  } catch (err) {
    // Local playback already succeeded; surface only non-cooldown errors
    if (err?.message && !String(err.message).includes('手速太快')) {
      console.warn('[sendRandomTaunt sync failed]', err.message);
    }
  }
}

let activeTauntTimer = null;
async function sendTaunt(t) {
  if (!t) return;
  const now = Date.now();
  if (now - lastQuickTauntAt < 260) return;
  lastQuickTauntAt = now;

  activeTauntKey.value = t.key;
  if (activeTauntTimer) clearTimeout(activeTauntTimer);
  activeTauntTimer = setTimeout(() => {
    activeTauntKey.value = '';
  }, 700);

  const clientEventId = makeClientEventId();
  const actor = getLocalActor();
  // 0ms optimistic local voice + flying danmaku (zero WS/HTTP latency)
  applyInteractEvent({
    id: clientEventId,
    kind: 'taunt',
    voiceKey: t.key,
    sfx: t.sfx || '',
    combo: 1,
    emoji: t.emoji,
    text: t.label,
    ...actor
  });
  if (!soundEnabled.value || !ttsEnabled.value) {
    uni.showToast({ title: '已发弹幕（点顶部🔊可开启语音）', icon: 'none' });
  }
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      clientEventId,
      kind: 'taunt',
      emoji: t.emoji,
      text: t.label,
      voiceKey: t.key,
      sfx: t.sfx || ''
    });
  } catch (err) {
    if (err?.message && !String(err.message).includes('手速太快')) {
      console.warn('[sendTaunt sync failed]', err.message);
    }
  }
}

async function sendPoke(target, pr) {
  profileSeat.value = null;
  if (!target || !pr) return;
  const now = Date.now();
  const cKey = `${target.id}:${pr.id}`;
  const prev = localPokeCombos.get(cKey);
  const combo = prev && now - prev.ts < 3200 ? Math.min(99, prev.count + 1) : 1;
  localPokeCombos.set(cKey, { count: combo, ts: now });

  const clientEventId = makeClientEventId();
  const actor = getLocalActor();
  applyInteractEvent({
    id: clientEventId,
    kind: 'poke',
    propType: pr.id,
    targetId: target.id,
    targetName: target.name,
    combo,
    emoji: pr.emoji,
    text: pr.label,
    ...actor
  });
  if (!soundEnabled.value || !ttsEnabled.value) {
    uni.showToast({ title: '已发道具弹幕（点顶部🔊可开启语音）', icon: 'none' });
  }
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      clientEventId,
      kind: 'poke',
      propType: pr.id,
      targetId: target.id,
      emoji: pr.emoji,
      text: pr.label
    });
  } catch (err) {
    if (err?.message && !String(err.message).includes('手速太快')) {
      console.warn('[sendPoke sync failed]', err.message);
    }
  }
}

let lastTakeoverAt = 0;
async function sendTakeover(ef) {
  if (!ef) return;
  if (ef.premium && !hasFeatureUnlock('takeover', room.value)) {
    const ok = await requestFeatureUnlock('takeover', ef.name, room.value);
    if (!ok) return;
  }
  const now = Date.now();
  if (now - lastTakeoverAt < 1500) {
    uni.showToast({ title: '霸屏冷却中，稍等 1 秒再放~', icon: 'none' });
    return;
  }
  lastTakeoverAt = now;
  showFunModal.value = false;

  const clientEventId = makeClientEventId();
  const actor = getLocalActor();
  applyInteractEvent({
    id: clientEventId,
    kind: 'takeover',
    takeoverType: ef.id,
    combo: 1,
    emoji: ef.emoji,
    text: `${ef.name}！`,
    ...actor
  });
  try {
    await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/interact`, 'POST', {
      actorId: myId.value,
      clientEventId,
      kind: 'takeover',
      takeoverType: ef.id,
      emoji: ef.emoji,
      text: `${ef.name}！`
    });
  } catch (err) {
    if (err?.message) {
      console.warn('[sendTakeover sync failed]', err.message);
    }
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

async function changeMaxSeats(n) {
  if (!room.value || !isHost.value) return;
  if (n < (room.value.seats?.length || 0)) {
    uni.showToast({ title: `当前已有 ${room.value.seats.length} 人在座`, icon: 'none' });
    return;
  }
  playSfx('tap');
  await toggleSetting('maxSeats', n);
  uni.showToast({ title: `已调整为 ${n} 人桌`, icon: 'none' });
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
    if (isVip.value) {
      const res = await apiRequest(`/api/rooms/${encodeURIComponent(roomCode.value)}/ad-free`, 'POST', {
        actorId: myId.value,
        mode: 'vip'
      });
      if (res?.room) room.value = res.room;
      showAdFreeModal.value = false;
      uni.showToast({ title: 'VIP 赞助全桌免广告已生效！', icon: 'success' });
      return;
    }

    const res = await startUnifiedPay({ sku: 'room_ad_free', roomCode: roomCode.value });
    if (!res?.ok) return;
    if (res.room) room.value = res.room;
    showAdFreeModal.value = false;
    if (res.paid) {
      uni.showToast({ title: '全桌免广告已生效！', icon: 'success' });
    }
  } catch (err) {
    uni.showToast({ title: err.message || '开启失败', icon: 'none' });
  }
}

async function sponsorRoomByVideo() {
  try {
    const res = await requestRoomAdFreeByVideo(roomCode.value);
    if (!res?.ok) return;
    if (res.room) room.value = res.room;
    showAdFreeModal.value = false;
    uni.showToast({ title: `已免费赞助全桌 ${res.hours || 3} 小时免广告！`, icon: 'success' });
  } catch (err) {
    uni.showToast({ title: err.message || '免费赞助失败', icon: 'none' });
  }
}

function openPoster() {
  if (!roomCode.value) return;
  uni.navigateTo({ url: `/pages/poster/index?code=${encodeURIComponent(roomCode.value)}` });
}
</script>

<style scoped lang="scss">
.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--ink);
  overflow: hidden;
}

.hero-header {
  padding: 88rpx 24rpx 20rpx 24rpx;
  border-bottom-left-radius: 36rpx;
  border-bottom-right-radius: 36rpx;
  background: linear-gradient(152deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  flex-shrink: 0;
}

.theme-dark .hero-header {
  background: linear-gradient(155deg, #1d2434 0%, #101520 100%);
  color: #f8fafc;
}

.header-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  box-sizing: border-box;
}

.glass-circle {
  width: 64rpx;
  height: 64rpx;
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
  align-items: flex-start;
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
  gap: 6rpx;
  font-size: 21rpx;
  opacity: 0.92;
  margin-top: 2rpx;
}

.pulse-dot {
  width: 11rpx;
  height: 11rpx;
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

.header-tools-bar {
  margin-top: 16rpx;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
}

.ht-btn {
  height: 66rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.15);
  border: 1rpx solid rgba(255, 255, 255, 0.24);
  color: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  box-sizing: border-box;
  transition: transform 0.12s ease, background 0.15s ease;
}

.ht-btn:active {
  transform: scale(0.96);
  background: rgba(255, 255, 255, 0.26);
}

.ht-btn.muted {
  opacity: 0.68;
}

.ht-share-btn {
  margin: 0;
  padding: 0;
  line-height: 1;
  font-size: inherit;
}

.ht-share-btn::after {
  border: none;
}

.ht-ic {
  font-size: 26rpx;
  line-height: 1;
}

.ht-lb {
  font-size: 23rpx;
  font-weight: 800;
  line-height: 1;
}

.sub-bar {
  padding: 16rpx 24rpx 10rpx;
  display: flex;
  align-items: center;
  gap: 10rpx;
  flex-shrink: 0;
}

.seg-tabs {
  flex: 1;
  display: flex;
  padding: 6rpx;
  border-radius: 24rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
}

.seg-tab {
  flex: 1;
  height: 58rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  font-size: 23rpx;
  font-weight: 700;
  color: var(--ink-muted);
}

.seg-tab.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 4rpx 12rpx -4rpx rgba(15, 23, 42, 0.16);
}

.tab-badge {
  font-size: 18rpx;
  padding: 2rpx 8rpx;
  border-radius: 999rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-weight: 800;
}

.layout-chip {
  height: 70rpx;
  padding: 0 18rpx;
  border-radius: 22rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 22rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.share-chip {
  margin: 0;
  height: 70rpx;
  line-height: 70rpx;
  padding: 0 20rpx;
  border-radius: 22rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 22rpx;
  font-weight: 800;
  flex-shrink: 0;
}

.strips-wrap {
  padding: 0 24rpx 8rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  flex-shrink: 0;
}

.sponsor-strip {
  padding: 10rpx 18rpx;
  border-radius: 16rpx;
  background: var(--amber-soft);
  border: 1rpx solid var(--gold-ring);
  color: var(--amber);
  font-size: 21rpx;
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
  padding: 10rpx 18rpx;
  border-radius: 16rpx;
  background: var(--brand-soft);
  color: var(--brand);
  font-size: 21rpx;
  font-weight: 800;
}

.sync-strip {
  padding: 8rpx 18rpx;
  border-radius: 16rpx;
  background: var(--amber-soft);
  color: var(--amber);
  font-size: 21rpx;
  font-weight: 700;
}

.countdown-strip {
  padding: 10rpx 18rpx;
  border-radius: 16rpx;
  background: var(--pos-red-soft);
  color: var(--pos-red);
  font-size: 24rpx;
  font-weight: 900;
  text-align: center;
}

.danmaku-pill {
  position: fixed;
  top: 256rpx;
  left: 50%;
  transform: translateX(-50%);
  z-index: 95;
  max-width: 90vw;
  padding: 12rpx 28rpx;
  border-radius: 999rpx;
  background: rgba(15, 23, 42, 0.9);
  color: #ffffff;
  font-size: 23rpx;
  font-weight: 700;
  white-space: normal;
  text-align: center;
  line-height: 1.35;
  box-shadow: 0 12rpx 28rpx rgba(15, 23, 42, 0.35);
}

.room-swiper {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.pane-scroll {
  height: 100%;
  width: 100%;
}

.pane-body {
  padding: 4rpx 24rpx calc(156rpx + env(safe-area-inset-bottom));
}

/* OVAL VELVET FELT POKER TABLE */
.poker-table-stage {
  position: relative;
  border-radius: 44rpx;
  padding: 20rpx 16rpx 18rpx;
  background: linear-gradient(180deg, var(--stage-bg-1) 0%, var(--stage-bg-2) 100%);
  border: 2rpx solid var(--border-soft);
  box-shadow: inset 0 4rpx 20rpx rgba(15, 23, 42, 0.06);
  margin-bottom: 16rpx;
}

.table-orbit {
  position: absolute;
  left: 34rpx;
  right: 34rpx;
  top: 46rpx;
  bottom: 160rpx;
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
  margin-bottom: 16rpx;
}

.table-top-row.cnt-1 .slot-wrap {
  width: 244rpx;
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
  gap: 12rpx;
  margin-bottom: 18rpx;
}

.side-slot {
  width: 174rpx;
  flex-shrink: 0;
}

.table-extra-row {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.table-extra-row.ext-1 {
  grid-template-columns: 1fr;
  max-width: 260rpx;
  margin-left: auto;
  margin-right: auto;
}

.table-extra-row.ext-3 {
  grid-template-columns: repeat(3, 1fr);
}

.poker-table-felt {
  position: relative;
  flex: 1;
  min-height: 224rpx;
  border-radius: 999rpx;
  padding: 20rpx 14rpx;
  background: radial-gradient(ellipse at 50% 35%, var(--felt-1) 0%, var(--felt-2) 100%);
  color: #ffffff;
  border: 6rpx solid var(--felt-rail);
  box-shadow:
    0 0 0 5rpx var(--felt-rail-outer),
    inset 0 18rpx 32rpx rgba(0, 0, 0, 0.28),
    0 16rpx 34rpx -12rpx rgba(10, 18, 38, 0.45);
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
  font-size: 25rpx;
  font-weight: 900;
}

.felt-meta {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(0, 0, 0, 0.26);
  border: 1rpx solid rgba(255, 255, 255, 0.14);
  font-size: 19rpx;
  color: rgba(255, 255, 255, 0.9);
}

.felt-cta {
  margin-top: 4rpx;
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.18);
  border: 1rpx solid rgba(255, 255, 255, 0.35);
  font-size: 20rpx;
  font-weight: 800;
}

.felt-pot-lb {
  font-size: 20rpx;
  color: #fde68a;
  font-weight: 800;
}

.felt-pot-val {
  font-size: 34rpx;
  font-weight: 900;
}

.felt-pot-btns {
  display: flex;
  gap: 8rpx;
}

.felt-mini-btn {
  padding: 4rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.16);
  border: 1rpx solid rgba(255, 255, 255, 0.28);
  font-size: 19rpx;
  font-weight: 700;
}

.felt-gold-btn {
  margin-top: 4rpx;
  padding: 6rpx 22rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #fcd34d, #f59e0b);
  color: #1e1b4b;
  font-size: 20rpx;
  font-weight: 900;
}

.seat-node {
  background: var(--surface);
  border: 2rpx solid var(--border-soft);
  border-radius: 28rpx;
  padding: 14rpx 10rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 12rpx 26rpx -12rpx rgba(15, 23, 42, 0.2);
}

.seat-node.leader {
  border-color: var(--gold-ring);
}

.sn-av-wrap {
  position: relative;
  width: 86rpx;
  height: 86rpx;
  border-radius: 24rpx;
  border: 3rpx solid var(--border-soft);
  background: var(--surface-subtle);
  flex-shrink: 0;
}

.sn-av-wrap.sm {
  width: 76rpx;
  height: 76rpx;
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
  font-size: 18rpx;
  color: var(--ink-muted);
}

.title-pill {
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  font-size: 17rpx;
  font-weight: 800;
  margin-top: 2rpx;
}

.title-pill.t-amber {
  background: var(--amber-soft);
  color: var(--amber);
}

.title-pill.t-red {
  background: var(--pos-red-soft);
  color: var(--pos-red);
}

.title-pill.t-green {
  background: var(--neg-green-soft);
  color: var(--neg-green);
}

.title-pill.t-brand {
  background: var(--brand-soft);
  color: var(--brand);
}

.title-pill.t-muted {
  background: var(--surface-subtle);
  color: var(--ink-muted);
}

.sn-score-pill {
  margin-top: 6rpx;
  padding: 4rpx 16rpx;
  border-radius: 999rpx;
  font-size: 27rpx;
  font-weight: 900;
}

.sn-score-pill.sm {
  font-size: 24rpx;
  padding: 2rpx 12rpx;
}

.pos-bg { background: var(--pos-red-soft); }
.neg-bg { background: var(--neg-green-soft); }
.zero { background: var(--surface-subtle); }
.pos { color: var(--pos-red); }
.neg { color: var(--neg-green); }

.sn-give-pill {
  width: 100%;
  margin-top: 8rpx;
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
  width: 56rpx;
  height: 56rpx;
  border-radius: 18rpx;
  border: 2rpx dashed var(--ink-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.empty-lb { font-size: 22rpx; font-weight: 700; }
.empty-sub { font-size: 19rpx; opacity: 0.78; }

.seat-node-self {
  position: relative;
  z-index: 2;
  background: var(--surface);
  border: 3rpx solid var(--brand);
  border-radius: 28rpx;
  padding: 18rpx 22rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  box-shadow: 0 14rpx 30rpx -14rpx rgba(50, 53, 184, 0.25);
}

.self-left {
  display: flex;
  align-items: center;
  gap: 18rpx;
  min-width: 0;
  flex: 1;
}

.self-info { min-width: 0; flex: 1; }
.self-name-row { display: flex; align-items: center; gap: 8rpx; flex-wrap: wrap; }
.self-name { font-size: 28rpx; font-weight: 900; color: var(--ink); }

.tag-host-gold {
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: linear-gradient(180deg, #fde68a, #f59e0b);
  color: #451a03;
  font-size: 18rpx;
  font-weight: 800;
}

.self-sub { display: block; margin-top: 6rpx; font-size: 20rpx; color: var(--ink-muted); }
.self-score-pill { padding: 10rpx 22rpx; border-radius: 22rpx; flex-shrink: 0; }
.self-score-num { font-size: 40rpx; font-weight: 900; }

.list-cards { display: flex; flex-direction: column; gap: 14rpx; margin-bottom: 16rpx; }
.player-card { background: var(--surface); border: 2rpx solid var(--border-soft); border-radius: 26rpx; padding: 20rpx; }
.player-card.self { border-color: var(--brand); }
.player-card.leader { border-color: var(--gold-ring); }
.pc-row { display: flex; align-items: center; gap: 16rpx; }
.pc-info { flex: 1; min-width: 0; }
.pc-name { font-size: 27rpx; font-weight: 800; color: var(--ink); }
.pc-sub { display: block; margin-top: 4rpx; font-size: 21rpx; color: var(--ink-muted); }
.pc-score { font-size: 36rpx; font-weight: 900; }
.pc-give { padding: 10rpx 24rpx; border-radius: 18rpx; background: var(--brand-soft); color: var(--brand); font-size: 23rpx; font-weight: 800; }

.voice-quick-card { background: var(--surface); border: 1rpx solid var(--border-soft); border-radius: 26rpx; padding: 16rpx 18rpx 18rpx; margin-bottom: 16rpx; box-shadow: 0 6rpx 18rpx -8rpx rgba(15, 23, 42, 0.08); }
.vq-head { display: flex; align-items: center; justify-content: space-between; gap: 12rpx; margin-bottom: 14rpx; }
.vq-status { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10rpx; padding: 8rpx 14rpx; border-radius: 999rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); }
.vq-status.muted { opacity: 0.72; }
.vq-status.speaking { border-color: var(--brand); background: var(--brand-soft); }
.vq-dot { width: 14rpx; height: 14rpx; border-radius: 50%; background: var(--ink-muted); flex-shrink: 0; }
.vq-dot.on { background: var(--neg-green); }
.vq-dot.sfx { background: var(--amber); }
.vq-dot.pulse { background: var(--brand); box-shadow: 0 0 0 6rpx rgba(50, 53, 184, 0.22); }
.vq-status-txt { font-size: 21rpx; font-weight: 800; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vq-head-acts { display: flex; align-items: center; gap: 8rpx; flex-shrink: 0; }
.vq-mini-btn { padding: 8rpx 16rpx; border-radius: 999rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); color: var(--ink); font-size: 21rpx; font-weight: 800; }
.vq-mini-btn.accent { background: var(--brand-soft); border-color: var(--brand); color: var(--brand); }
.vq-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10rpx; }
.vq-btn { height: 64rpx; padding: 0 10rpx; border-radius: 18rpx; background: var(--surface-subtle); border: 2rpx solid var(--border-soft); display: flex; align-items: center; justify-content: center; gap: 6rpx; transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease; }
.vq-btn.firing { transform: scale(0.95); background: var(--brand); border-color: var(--brand); }
.vq-btn.firing .vq-lb { color: var(--brand-ink); }
.vq-em { font-size: 25rpx; flex-shrink: 0; }
.vq-lb { font-size: 22rpx; font-weight: 800; color: var(--ink); white-space: nowrap; }

.card-surface { background: var(--surface); border: 1rpx solid var(--border-soft); border-radius: 28rpx; padding: 22rpx; margin-bottom: 16rpx; box-shadow: 0 6rpx 18rpx -8rpx rgba(15, 23, 42, 0.08); }
.feed-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 14rpx; border-bottom: 1rpx solid var(--border-soft); margin-bottom: 14rpx; }
.feed-title-wrap { display: flex; align-items: center; gap: 10rpx; }
.feed-dot { width: 14rpx; height: 14rpx; border-radius: 50%; background: var(--neg-green); }
.feed-title { font-size: 23rpx; font-weight: 800; color: var(--ink); }
.feed-acts { display: flex; align-items: center; gap: 12rpx; }
.feed-pill { padding: 4rpx 12rpx; border-radius: 999rpx; font-size: 20rpx; font-weight: 800; }
.feed-pill.brand { background: var(--brand-soft); color: var(--brand); }
.feed-pill.red { background: var(--pos-red-soft); color: var(--pos-red); }
.feed-more { font-size: 22rpx; font-weight: 800; color: var(--brand); }
.feed-empty { display: flex; flex-direction: column; align-items: center; gap: 14rpx; padding: 10rpx 0; text-align: center; }
.feed-empty-txt { font-size: 22rpx; color: var(--ink-muted); }
.btn-soft-sm { padding: 10rpx 26rpx; border-radius: 999rpx; background: var(--brand-soft); color: var(--brand); font-size: 22rpx; font-weight: 800; }
.feed-list { display: flex; flex-direction: column; gap: 12rpx; }
.feed-row { display: flex; align-items: center; gap: 10rpx; font-size: 23rpx; }
.feed-no { padding: 2rpx 10rpx; border-radius: 8rpx; background: var(--surface-subtle); color: var(--ink-muted); font-weight: 800; }
.feed-desc { flex: 1; color: var(--ink); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feed-tag { padding: 2rpx 12rpx; border-radius: 999rpx; background: var(--brand-soft); color: var(--brand); font-size: 19rpx; font-weight: 700; }
.feed-time { color: var(--ink-muted); font-size: 21rpx; }

.filter-bar { display: flex; gap: 12rpx; margin-bottom: 14rpx; }
.filter-chip { padding: 10rpx 24rpx; border-radius: 999rpx; background: var(--surface); border: 1rpx solid var(--border-soft); color: var(--ink-muted); font-size: 23rpx; font-weight: 700; }
.filter-chip.active { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
.empty-card { padding: 64rpx 24rpx; text-align: center; color: var(--ink-muted); font-size: 24rpx; }
.tx-list { display: flex; flex-direction: column; gap: 14rpx; }
.tx-card { margin-bottom: 0; padding: 20rpx; }
.tx-head { display: flex; align-items: center; gap: 12rpx; margin-bottom: 10rpx; }
.tx-time { font-size: 22rpx; color: var(--ink-muted); }
.tx-actions { margin-left: auto; display: flex; gap: 18rpx; }
.tx-act { font-size: 22rpx; font-weight: 800; }
.tx-act.repeat { color: var(--brand); }
.tx-act.undo { color: var(--pos-red); }
.tx-line { display: flex; align-items: center; gap: 10rpx; font-size: 25rpx; padding: 6rpx 0; }
.tx-from { color: var(--ink-muted); font-weight: 600; }
.tx-arrow { color: var(--ink-muted); }
.tx-to { color: var(--ink); font-weight: 800; }
.tx-amt { margin-left: auto; color: var(--amber); font-weight: 900; }

/* Trend Canvas */
.trend-canvas {
  width: 310px;
  height: 160px;
  margin: 0 auto;
  display: block;
  border-radius: 18rpx;
}

.legend-row {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-top: 14rpx;
  justify-content: center;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.legend-dot {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
}

.legend-txt {
  font-size: 21rpx;
  color: var(--ink-muted);
  font-weight: 700;
}

.card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16rpx; }
.card-title { font-size: 27rpx; font-weight: 800; color: var(--ink); }
.brand-link { font-size: 23rpx; color: var(--brand); font-weight: 700; }
.rank-item { display: flex; align-items: center; gap: 12rpx; margin-bottom: 16rpx; }
.rank-idx { width: 42rpx; font-size: 26rpx; font-weight: 900; color: var(--ink-muted); text-align: center; }
.rank-av { width: 62rpx; height: 62rpx; border-radius: 18rpx; flex-shrink: 0; }
.rank-mid { flex: 1; min-width: 0; }
.rank-name-row { display: flex; align-items: center; gap: 8rpx; margin-bottom: 8rpx; }
.rank-name { font-size: 25rpx; font-weight: 800; color: var(--ink); }
.rank-stat { margin-left: auto; font-size: 19rpx; color: var(--ink-muted); }
.bar-track { height: 12rpx; border-radius: 999rpx; background: var(--surface-subtle); overflow: hidden; }
.bar-fill { height: 100%; border-radius: 999rpx; background: var(--ink-muted); }
.bar-fill.pos { background: var(--pos-red); }
.bar-fill.neg { background: var(--neg-green); }
.rank-val { width: 96rpx; text-align: right; font-size: 28rpx; font-weight: 900; }
.epoch-row { display: flex; justify-content: space-between; padding: 14rpx 0; border-top: 1rpx solid var(--border-soft); font-size: 23rpx; }
.epoch-title { color: var(--ink-muted); }
.epoch-top { color: var(--amber); font-weight: 800; }

.ad-slot { margin-top: 16rpx; }
.ad-placeholder { padding: 18rpx 22rpx; border-radius: 20rpx; background: var(--surface); border: 1rpx dashed var(--border-soft); display: flex; align-items: center; gap: 12rpx; }
.ad-tag { font-size: 19rpx; padding: 4rpx 10rpx; border-radius: 8rpx; background: var(--surface-subtle); color: var(--ink-muted); }
.ad-desc { font-size: 22rpx; color: var(--ink-muted); }

/* DOCK (FIXED SOLID FULL-WIDTH BOTTOM BAR, ZERO PEEKING CONTENT) */
.dock-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  box-sizing: border-box;
  z-index: 60;
  padding: 12rpx 20rpx calc(14rpx + constant(safe-area-inset-bottom));
  padding: 12rpx 20rpx calc(14rpx + env(safe-area-inset-bottom));
  background: var(--surface);
  border-top: 1rpx solid var(--border-soft);
  box-shadow: 0 -10rpx 28rpx -14rpx rgba(15, 23, 42, 0.22);
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.dock-primary {
  flex: 1;
  height: 82rpx;
  border-radius: 22rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 23rpx;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 22rpx -8rpx rgba(50, 53, 184, 0.45);
  transition: transform 0.12s ease;
}

.dock-primary:active {
  transform: scale(0.97);
}

.dock-icon-btn {
  width: 86rpx;
  height: 82rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rpx;
  flex-shrink: 0;
  transition: transform 0.12s ease;
}

.dock-icon-btn:active {
  transform: scale(0.95);
}

.dock-icon-btn.hot {
  background: var(--pos-red-soft);
  border-color: rgba(224, 59, 53, 0.35);
  color: var(--pos-red);
}

.dock-ic { font-size: 28rpx; line-height: 1.1; }
.dock-lb { font-size: 18rpx; font-weight: 700; }

/* TAKEOVER ANIMATIONS */
@keyframes ringExpand {
  0% { transform: scale(0.3); opacity: 0.9; }
  100% { transform: scale(2.4); opacity: 0; }
}

@keyframes dropFall {
  0% { transform: translateY(-10vh) rotate(0deg); opacity: 0; }
  15% { opacity: 1; }
  100% { transform: translateY(105vh) rotate(360deg); opacity: 0; }
}

.takeover-overlay {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background: rgba(10, 15, 30, 0.76);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
  overflow: hidden;
}

.takeover-ring {
  position: absolute;
  width: 340rpx;
  height: 340rpx;
  border-radius: 50%;
  border: 10rpx solid rgba(251, 191, 36, 0.85);
  animation: ringExpand 1.1s ease-out infinite;
}

.takeover-rain {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  pointer-events: none;
}

.rain-drop {
  position: absolute;
  top: 0;
  font-size: 46rpx;
  animation: dropFall 2s linear infinite;
}

.takeover-box {
  position: relative;
  z-index: 5;
  width: 82%;
  padding: 44rpx 32rpx;
  border-radius: 36rpx;
  background: linear-gradient(155deg, rgba(180, 83, 9, 0.96), rgba(30, 27, 75, 0.96));
  border: 3rpx solid rgba(251, 191, 36, 0.72);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
  text-align: center;
}

.takeover-emoji { font-size: 92rpx; }
.takeover-title { font-size: 36rpx; font-weight: 900; color: #fde68a; }
.takeover-sub { font-size: 24rpx; color: #e2e8f0; }

/* SHEETS & MODALS */
.modal-mask { position: fixed; left: 0; right: 0; top: 0; bottom: 0; background: rgba(10, 15, 30, 0.62); display: flex; align-items: flex-end; z-index: 120; }
.modal-sheet { width: 100%; background: var(--surface); border-top-left-radius: 36rpx; border-top-right-radius: 36rpx; padding: 18rpx 28rpx calc(40rpx + env(safe-area-inset-bottom)); max-height: 85vh; overflow-y: auto; }
.sheet-handle { width: 72rpx; height: 8rpx; border-radius: 999rpx; background: var(--border-soft); margin: 0 auto 20rpx; }
.modal-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20rpx; }
.modal-target-row { display: flex; align-items: center; gap: 16rpx; }
.modal-av { width: 72rpx; height: 72rpx; border-radius: 20rpx; }
.modal-title { display: block; font-size: 30rpx; font-weight: 900; color: var(--ink); }
.modal-sub { display: block; font-size: 22rpx; color: var(--ink-muted); }
.modal-close { font-size: 34rpx; color: var(--ink-muted); padding: 6rpx 14rpx; }

.voice-sheet { display: flex; flex-direction: column; max-height: 84vh; overflow: hidden; }
.audio-mode-bar { display: flex; gap: 8rpx; padding: 6rpx; border-radius: 22rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); margin-bottom: 14rpx; }
.am-item { flex: 1; height: 64rpx; border-radius: 16rpx; display: flex; align-items: center; justify-content: center; font-size: 22rpx; font-weight: 800; color: var(--ink-muted); }
.am-item.active { background: var(--brand); color: var(--brand-ink); box-shadow: 0 4rpx 12rpx -4rpx rgba(50, 53, 184, 0.35); }
.calc-tabs.compact { margin-bottom: 14rpx; }
.voice-modal-scroll { max-height: 58vh; }
.voice-sec-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12rpx; }
.voice-sec-head.mt20 { margin-top: 22rpx; }
.voice-sec-title { font-size: 24rpx; font-weight: 900; color: var(--ink); }
.voice-sec-hint { font-size: 20rpx; font-weight: 600; color: var(--ink-muted); }
.timbre-scroll { width: 100%; white-space: nowrap; }
.timbre-row { display: inline-flex; gap: 10rpx; padding: 2rpx 2rpx 6rpx; }
.timbre-pill { flex-shrink: 0; padding: 12rpx 22rpx; border-radius: 999rpx; background: var(--surface-subtle); border: 2rpx solid var(--border-soft); color: var(--ink); font-size: 23rpx; font-weight: 800; }
.timbre-pill.featured { border-color: var(--gold-ring); background: var(--amber-soft); color: var(--amber); }
.timbre-pill.active { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); box-shadow: 0 4rpx 12rpx -4rpx rgba(50, 53, 184, 0.32); }
.voice-list { display: flex; flex-direction: column; gap: 12rpx; padding-bottom: 12rpx; }
.voice-card { display: flex; align-items: center; gap: 16rpx; padding: 18rpx 18rpx; border-radius: 24rpx; background: var(--surface-subtle); border: 2rpx solid var(--border-soft); }
.voice-card.active { border-color: var(--brand); background: var(--brand-soft); }
.vp-em-box { width: 72rpx; height: 72rpx; border-radius: 20rpx; background: var(--surface); border: 1rpx solid var(--border-soft); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.vp-em { font-size: 40rpx; }
.vp-mid { flex: 1; min-width: 0; }
.vp-row { display: flex; align-items: center; gap: 8rpx; flex-wrap: wrap; }
.vp-name { font-size: 26rpx; font-weight: 900; color: var(--ink); }
.vp-using { font-size: 18rpx; padding: 3rpx 12rpx; border-radius: 999rpx; background: var(--brand); color: #ffffff; font-weight: 800; }
.vp-badge { font-size: 18rpx; padding: 2rpx 10rpx; border-radius: 999rpx; background: var(--surface); color: var(--ink-muted); font-weight: 700; border: 1rpx solid var(--border-soft); }
.vp-desc { display: block; margin-top: 6rpx; font-size: 21rpx; color: var(--ink-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vp-play-pill { padding: 10rpx 18rpx; border-radius: 999rpx; background: var(--surface); border: 2rpx solid var(--border-soft); font-size: 21rpx; font-weight: 800; color: var(--ink); flex-shrink: 0; }
.vp-play-pill.playing { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
.taunt-rand-banner { display: flex; align-items: center; justify-content: space-between; padding: 18rpx 22rpx; border-radius: 22rpx; background: linear-gradient(135deg, var(--brand) 0%, var(--brand-2) 100%); margin-bottom: 14rpx; }
.trb-title { font-size: 26rpx; font-weight: 900; color: var(--brand-ink); }
.trb-sub { font-size: 20rpx; font-weight: 700; color: rgba(255, 255, 255, 0.85); }
.taunt-modal-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12rpx; padding-bottom: 12rpx; }
.tm-card { padding: 18rpx 16rpx; border-radius: 22rpx; background: var(--surface-subtle); border: 2rpx solid var(--border-soft); display: flex; flex-direction: column; gap: 8rpx; }
.tm-top { display: flex; align-items: center; gap: 8rpx; }
.tm-em { font-size: 30rpx; }
.tm-title { font-size: 24rpx; font-weight: 900; color: var(--ink); }
.tm-preview { font-size: 20rpx; color: var(--ink-muted); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.h2h-box { display: flex; gap: 12rpx; padding: 18rpx; border-radius: 22rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); margin-bottom: 20rpx; }
.h2h-col { flex: 1; text-align: center; }
.h2h-lb { display: block; font-size: 20rpx; color: var(--ink-muted); }
.h2h-v { display: block; margin-top: 6rpx; font-size: 28rpx; font-weight: 900; color: var(--ink); }

.dual-cta { display: flex; gap: 14rpx; }
.btn-soft-half { flex: 1; height: 84rpx; line-height: 84rpx; border-radius: 22rpx; background: var(--amber-soft); color: var(--amber); font-size: 28rpx; font-weight: 800; }
.btn-brand-half { flex: 1; height: 84rpx; line-height: 84rpx; border-radius: 22rpx; background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%); color: var(--brand-ink); font-size: 28rpx; font-weight: 800; }

.calc-tabs { display: flex; gap: 8rpx; padding: 6rpx; border-radius: 20rpx; background: var(--surface-subtle); margin-bottom: 20rpx; }
.calc-tab { flex: 1; height: 60rpx; border-radius: 16rpx; display: flex; align-items: center; justify-content: center; font-size: 23rpx; font-weight: 800; color: var(--ink-muted); }
.calc-tab.active { background: var(--surface); color: var(--brand); box-shadow: 0 4rpx 10rpx -4rpx rgba(15, 23, 42, 0.14); }

.give-display { display: flex; align-items: baseline; gap: 10rpx; padding: 18rpx 22rpx; border-radius: 22rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); margin-bottom: 16rpx; }
.give-amt { font-size: 54rpx; font-weight: 900; color: var(--brand); }
.give-unit { font-size: 25rpx; color: var(--ink-muted); }
.tier-btn { margin-left: auto; padding: 10rpx 18rpx; border-radius: 999rpx; background: var(--brand-soft); color: var(--brand); font-size: 22rpx; font-weight: 800; }
.preset-row { display: flex; gap: 12rpx; margin-bottom: 16rpx; }
.keypad-key { flex: 1; height: 76rpx; border-radius: 20rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); box-shadow: 0 5rpx 0 rgba(15, 23, 42, 0.08); color: var(--ink); font-size: 27rpx; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.keypad-key.active { background: var(--brand); color: var(--brand-ink); border-color: var(--brand); }
.keypad-key.mul { background: var(--amber-soft); color: var(--amber); }
.custom-row { display: flex; gap: 12rpx; margin-bottom: 16rpx; }
.custom-input { flex: 1; height: 76rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); border-radius: 20rpx; padding: 0 22rpx; font-size: 27rpx; color: var(--ink); font-weight: 700; }
.clear-btn { width: 124rpx; height: 76rpx; border-radius: 20rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); color: var(--ink-muted); font-size: 24rpx; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.tag-row { display: flex; flex-wrap: wrap; gap: 10rpx; margin-bottom: 20rpx; }
.tag-chip { padding: 10rpx 20rpx; border-radius: 999rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); color: var(--ink-muted); font-size: 22rpx; font-weight: 700; }
.tag-chip.active { background: var(--brand); color: var(--brand-ink); border-color: var(--brand); }
.prop-grid { display: flex; flex-wrap: wrap; gap: 12rpx; margin-bottom: 20rpx; }
.prop-btn { width: calc(33.33% - 8rpx); padding: 16rpx 8rpx; border-radius: 20rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); display: flex; flex-direction: column; align-items: center; gap: 6rpx; }
.prop-em { font-size: 38rpx; }
.prop-lb { font-size: 21rpx; font-weight: 700; color: var(--ink); }

.room-profile-card { display: flex; align-items: center; gap: 18rpx; padding: 18rpx; border-radius: 22rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); margin-bottom: 18rpx; }
.room-av-pick-btn { position: relative; width: 108rpx; height: 108rpx; padding: 0; margin: 0; border-radius: 24rpx; overflow: hidden; border: 3rpx solid var(--brand); background: var(--surface); flex-shrink: 0; line-height: 1; }
.room-av-pick-btn::after { border: none; }
.room-av-pick-img { width: 100%; height: 100%; display: block; }
.room-av-pick-cap { position: absolute; left: 0; right: 0; bottom: 0; background: rgba(15, 23, 42, 0.62); color: #ffffff; font-size: 18rpx; font-weight: 700; text-align: center; padding: 4rpx 0; }
.room-name-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10rpx; }
.room-name-label { font-size: 21rpx; font-weight: 700; color: var(--ink-muted); }
.room-name-row { display: flex; align-items: center; gap: 10rpx; }
.room-name-input { flex: 1; min-width: 0; height: 68rpx; padding: 0 18rpx; border-radius: 16rpx; background: var(--surface); border: 1rpx solid var(--border-soft); font-size: 26rpx; font-weight: 700; color: var(--ink); }
.room-dice-btn { width: 64rpx; height: 68rpx; flex-shrink: 0; border-radius: 16rpx; background: var(--surface); border: 1rpx solid var(--border-soft); display: flex; align-items: center; justify-content: center; font-size: 30rpx; }
.room-save-btn { height: 68rpx; padding: 0 24rpx; flex-shrink: 0; border-radius: 16rpx; background: var(--brand); color: var(--brand-ink); font-size: 24rpx; font-weight: 800; display: flex; align-items: center; justify-content: center; }
.room-save-btn.disabled { opacity: 0.5; }

.gallery-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14rpx; }
.cat-tabs { display: flex; gap: 8rpx; }
.cat-tab { padding: 8rpx 18rpx; border-radius: 999rpx; background: var(--surface-subtle); color: var(--ink-muted); font-size: 22rpx; font-weight: 700; }
.cat-tab.active { background: var(--brand); color: var(--brand-ink); }
.mini-chip.accent { padding: 8rpx 16rpx; border-radius: 999rpx; background: var(--brand-soft); color: var(--brand); font-size: 22rpx; font-weight: 800; }
.av-modal-scroll { max-height: 410rpx; }
.av-modal-grid { display: flex; flex-wrap: wrap; gap: 12rpx; }
.av-item { width: calc(20% - 10rpx); padding: 8rpx 4rpx; border-radius: 18rpx; border: 2rpx solid var(--border-soft); background: var(--surface-subtle); display: flex; flex-direction: column; align-items: center; gap: 6rpx; }
.av-item.selected { border-color: var(--brand); background: var(--brand-soft); }
.av-thumb-box { width: 88rpx; height: 88rpx; border-radius: 16rpx; overflow: hidden; }
.av-thumb { width: 100%; height: 100%; }
.av-name { font-size: 18rpx; color: var(--ink-muted); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.sub-label { display: block; font-size: 23rpx; color: var(--ink-muted); font-weight: 600; margin-bottom: 12rpx; }
.sub-label.mt16 { margin-top: 16rpx; }
.chip-wrap { display: flex; flex-wrap: wrap; gap: 12rpx; margin-bottom: 20rpx; }
.pick-chip { padding: 12rpx 22rpx; border-radius: 18rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); color: var(--ink); font-size: 24rpx; font-weight: 700; }
.pick-chip.active { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
.action-grid { display: flex; flex-wrap: wrap; gap: 12rpx; }
.action-tile { width: calc(50% - 6rpx); padding: 22rpx 14rpx; border-radius: 20rpx; background: var(--surface-subtle); border: 1rpx solid var(--border-soft); color: var(--ink); font-size: 24rpx; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8rpx; }
.lock-mini { font-size: 22rpx; }

.setting-row { display: flex; align-items: center; justify-content: space-between; padding: 18rpx 0; border-bottom: 1rpx solid var(--border-soft); gap: 16rpx; }
.set-t { display: block; font-size: 26rpx; font-weight: 800; color: var(--ink); }
.set-s { display: block; font-size: 20rpx; color: var(--ink-muted); margin-top: 4rpx; }
.seat-cap-box { padding: 18rpx 0; border-bottom: 1rpx solid var(--border-soft); }
.seat-cap-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14rpx; }
.seat-cap-meta { font-size: 22rpx; font-weight: 700; color: var(--brand); }
.seat-cap-scroll { width: 100%; white-space: nowrap; }
.seat-cap-row { display: inline-flex; gap: 10rpx; padding-bottom: 2rpx; }
.seat-cap-btn { width: 104rpx; height: 64rpx; flex-shrink: 0; border-radius: 16rpx; background: var(--surface-subtle); border: 2rpx solid var(--border-soft); color: var(--ink); font-size: 23rpx; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; }
.seat-cap-btn.active { background: var(--brand); border-color: var(--brand); color: var(--brand-ink); }
.seat-cap-btn.disabled { opacity: 0.35; }
.setting-actions { margin-top: 22rpx; display: flex; flex-direction: column; gap: 14rpx; }

.adfree-hero { padding: 24rpx; border-radius: 22rpx; background: var(--amber-soft); border: 2rpx solid var(--gold-ring); margin-bottom: 20rpx; display: flex; flex-direction: column; gap: 8rpx; }
.adfree-price { font-size: 42rpx; font-weight: 900; color: var(--amber); }
.adfree-desc { font-size: 23rpx; color: var(--ink-muted); }

.qr-sheet { text-align: center; }
.qr-img { width: 340rpx; height: 340rpx; background: #ffffff; border-radius: 24rpx; padding: 16rpx; margin: 10rpx auto 14rpx; display: block; border: 1rpx solid var(--border-soft); }
.qr-code-text { display: block; font-size: 28rpx; font-weight: 900; color: var(--brand); margin-bottom: 22rpx; }

.btn-brand { width: 100%; height: 86rpx; line-height: 86rpx; border-radius: 22rpx; background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%); color: var(--brand-ink); font-size: 29rpx; font-weight: 800; }
.btn-gold { width: 100%; height: 86rpx; line-height: 86rpx; border-radius: 22rpx; background: linear-gradient(135deg, #f59e0b, #d97706); color: #ffffff; font-size: 29rpx; font-weight: 800; }
.btn-soft-brand-full { width: 100%; height: 80rpx; line-height: 80rpx; border-radius: 20rpx; background: var(--brand-soft); color: var(--brand); font-size: 27rpx; font-weight: 800; }
.btn-danger { width: 100%; height: 80rpx; line-height: 80rpx; border-radius: 20rpx; background: var(--pos-red-soft); color: var(--pos-red); font-size: 27rpx; font-weight: 800; }
.footnote { display: block; margin-top: 16rpx; font-size: 21rpx; color: var(--ink-muted); text-align: center; }

/* TAKE-SCORE APPROVAL STRIPS & POPUP */
.set-info { flex: 1; min-width: 0; }
.take-approval-hint {
  margin-bottom: 16rpx;
  padding: 12rpx 18rpx;
  border-radius: 16rpx;
  background: var(--amber-soft);
  border: 1rpx solid var(--gold-ring);
  color: var(--amber);
  font-size: 21rpx;
  font-weight: 700;
  line-height: 1.45;
}
.take-req-strip {
  padding: 12rpx 18rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  font-size: 22rpx;
  font-weight: 800;
}
.take-req-strip.incoming {
  background: linear-gradient(90deg, #fff1f0, #ffe4e6);
  border: 2rpx solid rgba(224, 59, 53, 0.45);
  color: #be123c;
  box-shadow: 0 8rpx 20rpx -8rpx rgba(224, 59, 53, 0.35);
}
.take-req-strip.outgoing {
  background: var(--brand-soft);
  border: 1rpx solid rgba(50, 53, 184, 0.25);
  color: var(--brand);
}
.tr-strip-txt {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tr-strip-cta {
  flex-shrink: 0;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: #e11d48;
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 900;
}
.tr-strip-cancel {
  flex-shrink: 0;
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 20rpx;
  font-weight: 800;
}

.take-approve-mask {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  z-index: 165;
  background: rgba(10, 15, 30, 0.68);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 36rpx;
}
.take-approve-card {
  width: 100%;
  max-width: 620rpx;
  border-radius: 36rpx;
  padding: 30rpx 28rpx 28rpx;
  background: var(--surface);
  border: 2rpx solid var(--gold-ring);
  box-shadow: 0 28rpx 64rpx -16rpx rgba(15, 23, 42, 0.55);
}
.ta-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-bottom: 22rpx;
}
.ta-badge {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: var(--pos-red-soft);
  color: var(--pos-red);
  font-size: 22rpx;
  font-weight: 900;
}
.ta-timer-pill {
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: var(--amber-soft);
  color: var(--amber);
  font-size: 21rpx;
  font-weight: 800;
}
.ta-requester {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 16rpx 18rpx;
  border-radius: 22rpx;
  background: var(--surface-subtle);
  border: 1rpx solid var(--border-soft);
  margin-bottom: 20rpx;
}
.ta-av {
  width: 84rpx;
  height: 84rpx;
  border-radius: 22rpx;
  border: 2rpx solid var(--brand);
  flex-shrink: 0;
}
.ta-req-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}
.ta-req-name {
  font-size: 30rpx;
  font-weight: 900;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ta-req-sub {
  font-size: 22rpx;
  font-weight: 600;
  color: var(--ink-muted);
}
.ta-amount-box {
  padding: 26rpx 20rpx;
  border-radius: 24rpx;
  background: linear-gradient(180deg, var(--brand-soft) 0%, var(--surface-subtle) 100%);
  border: 2rpx solid var(--border-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 18rpx;
}
.ta-amount-row {
  display: flex;
  align-items: baseline;
  gap: 8rpx;
}
.ta-amount-num {
  font-size: 64rpx;
  font-weight: 900;
  color: var(--pos-red);
  line-height: 1;
}
.ta-amount-unit {
  font-size: 26rpx;
  font-weight: 800;
  color: var(--ink-muted);
}
.ta-tag-pill {
  padding: 6rpx 18rpx;
  border-radius: 999rpx;
  background: var(--surface);
  border: 1rpx solid var(--border-soft);
  color: var(--brand);
  font-size: 22rpx;
  font-weight: 800;
}
.ta-progress-track {
  width: 100%;
  height: 8rpx;
  border-radius: 999rpx;
  background: var(--surface-subtle);
  overflow: hidden;
  margin-bottom: 14rpx;
}
.ta-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, var(--amber), var(--pos-red));
  transition: width 0.45s linear;
}
.ta-desc {
  display: block;
  text-align: center;
  font-size: 21rpx;
  color: var(--ink-muted);
  margin-bottom: 24rpx;
}
.ta-btn-row {
  display: flex;
  gap: 16rpx;
}
.ta-btn-reject {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  margin: 0;
  border-radius: 24rpx;
  background: var(--surface-subtle);
  border: 2rpx solid var(--border-soft);
  color: var(--ink);
  font-size: 28rpx;
  font-weight: 800;
}
.ta-btn-reject::after,
.ta-btn-approve::after {
  border: none;
}
.ta-btn-approve {
  flex: 1.35;
  height: 88rpx;
  line-height: 88rpx;
  margin: 0;
  border-radius: 24rpx;
  background: linear-gradient(180deg, var(--brand) 0%, var(--brand-2) 100%);
  color: var(--brand-ink);
  font-size: 29rpx;
  font-weight: 900;
  box-shadow: 0 12rpx 24rpx -10rpx rgba(50, 53, 184, 0.55);
}
.vq-more-row {
  margin-top: 10rpx;
  padding: 8rpx 0 2rpx;
  text-align: center;
  font-size: 21rpx;
  font-weight: 700;
  color: var(--ink-muted);
}

/* MULTI-TRACK FLYING VOICE DANMAKU MARQUEE */
@keyframes flyAcross {
  0% {
    transform: translate3d(750rpx, 0, 0);
    opacity: 0.96;
  }
  92% {
    opacity: 0.98;
  }
  100% {
    transform: translate3d(-115%, 0, 0);
    opacity: 0.25;
  }
}

.fly-danmaku-stage {
  position: fixed;
  top: 290rpx;
  left: 0;
  right: 0;
  height: 248rpx;
  z-index: 120;
  pointer-events: none;
  overflow: hidden;
}

.fly-dm-item {
  position: absolute;
  left: 0;
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 22rpx 10rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(15, 23, 42, 0.88);
  border: 2rpx solid rgba(255, 255, 255, 0.24);
  box-shadow: 0 10rpx 26rpx -8rpx rgba(15, 23, 42, 0.45);
  white-space: nowrap;
  will-change: transform;
  animation: flyAcross 4.6s linear forwards;
}

.fly-dm-item.tone-wild {
  background: linear-gradient(90deg, rgba(88, 28, 135, 0.94), rgba(194, 65, 12, 0.92));
  border-color: rgba(251, 191, 36, 0.72);
}

.fly-dm-item.tone-poke {
  background: linear-gradient(90deg, rgba(190, 18, 60, 0.92), rgba(234, 88, 12, 0.9));
  border-color: rgba(254, 205, 211, 0.6);
}

.fly-dm-item.tone-takeover {
  background: linear-gradient(90deg, rgba(180, 83, 9, 0.95), rgba(217, 119, 6, 0.94));
  border-color: rgba(253, 224, 71, 0.85);
}

.fly-dm-av {
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(255, 255, 255, 0.75);
  flex-shrink: 0;
}

.fly-dm-wave {
  font-size: 22rpx;
  line-height: 1;
}

.fly-dm-em {
  font-size: 24rpx;
  line-height: 1;
}

.fly-dm-name {
  font-size: 22rpx;
  font-weight: 800;
  color: #fde68a;
}

.fly-dm-txt {
  font-size: 24rpx;
  font-weight: 800;
  color: #ffffff;
}

.ad-video-btn {
  margin-top: 16rpx;
}
</style>
