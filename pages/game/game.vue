<template>
  <view class="page">
    <view class="header">
      <text class="radical">{{ currentRadical.symbol }}</text>
      <view class="info">
        <text class="name">{{ currentRadical.name }}</text>
        <text class="count">已收集 {{ correctList.length }} / {{ totalCount }} 个</text>
      </view>
    </view>

    <view class="input-area">
      <input
        v-model="inputValue"
        class="input"
        placeholder="输入一个汉字"
        confirm-type="done"
        @confirm="submitInput"
        :focus="isInputFocused"
      />
      <button class="btn primary" @click="submitInput">提交</button>
      <button class="btn ghost" @click="restartGame">重新开始</button>
    </view>

    <view class="list">
      <text class="list-title">已收集汉字</text>
      <view v-if="displayList.length" class="tag-list">
        <view
          v-for="(entry, idx) in displayList"
          :key="`${entry.char}-${idx}`"
          class="tag"
          :class="[
            `player-${entry.player + 1}`,
            entry.char === lastDuplicateChar ? 'blink' : ''
          ]"
        >
          {{ entry.char }}
        </view>
      </view>
      <view v-else class="empty">
        <text>还没有收集到汉字</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import radicalsTop from "../../data/radicals_top.json";
import radicalNameMap from "../../data/radicalNameMap.js";
import { STORAGE_KEYS, getStorage, setStorage } from "../../utils/storage.js";
import { isSingleChineseChar, normalizeInput } from "../../utils/validate.js";

const inputValue = ref("");
const isInputFocused = ref(true);
const currentSymbol = ref("");
const correctList = ref([]);
const correctSet = ref(new Set());
const playerCount = ref(1);
const turnIndex = ref(0);
const lastDuplicateChar = ref("");

const radicalsData = computed(() => radicalsTop?.data || {});
const radicalsMeta = computed(() => radicalsTop?.meta || []);

const currentRadical = computed(() => {
  const symbol = currentSymbol.value;
  const meta = radicalsMeta.value.find((item) => item.symbol === symbol);
  return {
    symbol: symbol || "",
    name: meta?.name || radicalNameMap[symbol] || symbol || "",
  };
});

const displayList = computed(() => {
  return [...correctList.value].reverse();
});

const totalCount = computed(() => {
  const symbol = currentSymbol.value;
  return (radicalsData.value[symbol] || []).length;
});

function loadProgress(symbol) {
  const progress = getStorage(STORAGE_KEYS.CURRENT_PROGRESS, null);
  if (progress && Array.isArray(progress.entries)) {
    correctList.value = progress.entries.map((item, index) => ({
      ...item,
      order: item.order || index + 1,
    }));
    correctSet.value = new Set(progress.entries.map((item) => item.char));
    turnIndex.value = Number(progress.turnIndex || 0);
  } else {
    const legacy = Array.isArray(progress) ? progress : [];
    correctList.value = legacy.map((char, index) => ({ char, player: 0, order: index + 1 }));
    correctSet.value = new Set(legacy);
    turnIndex.value = 0;
  }

  const storedGame = getStorage(STORAGE_KEYS.CURRENT_GAME, null);
  if (!storedGame || storedGame.symbol !== symbol) {
    setStorage(STORAGE_KEYS.CURRENT_GAME, {
      symbol,
      name: currentRadical.value.name,
      startAt: Date.now(),
    });
  }
}

function resetProgress(symbol) {
  correctList.value = [];
  correctSet.value = new Set();
  turnIndex.value = 0;
  setStorage(STORAGE_KEYS.CURRENT_PROGRESS, { entries: [], turnIndex: 0 });
  setStorage(STORAGE_KEYS.CURRENT_GAME, {
    symbol,
    name: currentRadical.value.name,
    startAt: Date.now(),
    players: playerCount.value,
  });
}

function resolveSymbolFromRoute(routeSymbol) {
  if (routeSymbol) {
    return routeSymbol;
  }
  const storedGame = getStorage(STORAGE_KEYS.CURRENT_GAME, null);
  return storedGame?.symbol || "";
}

onLoad((options = {}) => {
  const symbol = decodeURIComponent(options.symbol || "");
  const resolved = resolveSymbolFromRoute(symbol);
  if (!resolved) {
    uni.showToast({ title: "请先选择一个偏旁", icon: "none" });
    setTimeout(() => uni.navigateBack(), 300);
    return;
  }

  const storedGame = getStorage(STORAGE_KEYS.CURRENT_GAME, null);
  const playersParam = Number(options.players || 0);
  playerCount.value = playersParam > 0 ? playersParam : storedGame?.players || 1;
  currentSymbol.value = resolved;

  if (!storedGame || storedGame.symbol !== resolved || storedGame.players !== playerCount.value) {
    resetProgress(resolved);
  } else {
    loadProgress(resolved);
  }
});

function submitInput() {
  const value = normalizeInput(inputValue.value);
  if (!value) {
    uni.showToast({ title: "请输入一个汉字", icon: "none" });
    keepFocus();
    return;
  }
  if (value.length !== 1) {
    uni.showToast({ title: "一次只能输入一个汉字哦", icon: "none" });
    keepFocus();
    return;
  }
  if (!isSingleChineseChar(value)) {
    uni.showToast({ title: "请输入汉字", icon: "none" });
    keepFocus();
    return;
  }

  const symbol = currentSymbol.value;
  const pool = radicalsData.value[symbol] || [];
  if (!pool.includes(value)) {
    uni.showToast({ title: "❌ 不是这个偏旁的字", icon: "none" });
    keepFocus();
    return;
  }

  if (correctSet.value.has(value)) {
    const existedIndex = correctList.value.findIndex((item) => item.char === value);
    const existed = existedIndex >= 0 ? correctList.value[existedIndex] : null;
    const order = existed?.order || existedIndex + 1;
    uni.showToast({ title: `这个字你已经在第${order}次时输过了`, icon: "none" });
    lastDuplicateChar.value = value;
    setTimeout(() => {
      if (lastDuplicateChar.value === value) {
        lastDuplicateChar.value = "";
      }
    }, 600);
    inputValue.value = "";
    keepFocus();
    return;
  }

  const entry = { char: value, player: turnIndex.value, order: correctList.value.length + 1 };
  correctList.value.push(entry);
  correctSet.value.add(value);
  turnIndex.value = (turnIndex.value + 1) % playerCount.value;
  setStorage(STORAGE_KEYS.CURRENT_PROGRESS, {
    entries: correctList.value,
    turnIndex: turnIndex.value,
  });
  uni.showToast({ title: "✅ 正确！已记录", icon: "none" });
  inputValue.value = "";
  keepFocus();
}

function restartGame() {
  if (!currentSymbol.value) {
    return;
  }
  resetProgress(currentSymbol.value);
  uni.showToast({ title: "已重新开始", icon: "none" });
  keepFocus();
}

function keepFocus() {
  isInputFocused.value = false;
  setTimeout(() => {
    isInputFocused.value = true;
  }, 0);
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: #f8fafc;
  box-sizing: border-box;
}

.header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.08);
}

.radical {
  font-size: 48rpx;
  font-weight: 700;
  color: #0f172a;
}

.info {
  display: flex;
  flex-direction: column;
}

.name {
  font-size: 28rpx;
  color: #1f2937;
}

.count {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #64748b;
}

.input-area {
  margin-top: 24rpx;
  padding: 20rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.08);
}

.input {
  width: 100%;
  height: 80rpx;
  padding: 0 16rpx;
  border: 2rpx solid #e2e8f0;
  border-radius: 12rpx;
  font-size: 28rpx;
  box-sizing: border-box;
  margin-bottom: 16rpx;
}

.btn {
  width: 100%;
  height: 72rpx;
  border-radius: 12rpx;
  font-size: 26rpx;
  margin-bottom: 12rpx;
}

.primary {
  background: #2563eb;
  color: #ffffff;
}

.ghost {
  background: #f1f5f9;
  color: #1f2937;
}

.list {
  margin-top: 24rpx;
  padding: 20rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.08);
}

.list-title {
  font-size: 26rpx;
  font-weight: 600;
  color: #1f2937;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  margin-top: 16rpx;
  gap: 12rpx;
}

.tag {
  padding: 8rpx 16rpx;
  border-radius: 999rpx;
  background: #e0f2fe;
  color: #0369a1;
  font-size: 24rpx;
}

.blink {
  animation: blink-highlight 0.9s ease-in-out;
}

@keyframes blink-highlight {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 rgba(239, 68, 68, 0);
    background: #fee2e2;
    color: #b91c1c;
    border: 2rpx solid rgba(239, 68, 68, 0.4);
  }
  40% {
    transform: scale(1.12);
    box-shadow: 0 0 18rpx rgba(239, 68, 68, 0.7);
    background: #fecaca;
    color: #991b1b;
    border: 2rpx solid rgba(239, 68, 68, 0.8);
  }
  70% {
    transform: scale(1.04);
    box-shadow: 0 0 10rpx rgba(239, 68, 68, 0.5);
    background: #fee2e2;
    color: #b91c1c;
    border: 2rpx solid rgba(239, 68, 68, 0.6);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 rgba(239, 68, 68, 0);
    background: inherit;
    color: inherit;
    border: 2rpx solid transparent;
  }
}

.player-1 {
  background: #e0f2fe;
  color: #0369a1;
}

.player-2 {
  background: #fee2e2;
  color: #b91c1c;
}

.player-3 {
  background: #dcfce7;
  color: #15803d;
}

.player-4 {
  background: #fef3c7;
  color: #b45309;
}

.empty {
  margin-top: 20rpx;
  color: #94a3b8;
  font-size: 24rpx;
}
</style>
