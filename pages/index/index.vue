<template>
  <view class="page">
    <view class="header">
      <text class="title">偏旁汉字收集</text>
      <text class="subtitle">选择一个偏旁开始收集</text>
    </view>

    <view class="players">
      <text class="players-title">参与人数</text>
      <view class="players-options">
        <button
          v-for="count in playerOptions"
          :key="count"
          class="players-btn"
          :class="{ active: playerCount === count }"
          @click="playerCount = count"
        >
          {{ count }} 人
        </button>
      </view>
    </view>

    <view v-if="radicalList.length" class="card-list">
      <view
        v-for="item in radicalList"
        :key="item.symbol"
        class="card"
        @click="goGame(item)"
      >
        <view class="card-symbol">{{ item.symbol }}</view>
        <view class="card-name">{{ item.name }}</view>
        <view class="card-count">{{ item.count }} 字</view>
        <view class="card-samples">
          {{ getSamplesText(item.symbol) }}
        </view>
      </view>
    </view>

    <view v-else class="empty">
      <text>字库尚未生成，请先运行构建脚本</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from "vue";
import radicalsTop from "../../data/radicals_top.json";
import radicalNameMap from "../../data/radicalNameMap.js";

const radicalList = computed(() => {
  if (radicalsTop && Array.isArray(radicalsTop.meta) && radicalsTop.meta.length) {
    return radicalsTop.meta;
  }
  const data = (radicalsTop && radicalsTop.data) || {};
  return Object.keys(data).map((symbol) => ({
    symbol,
    name: radicalNameMap[symbol] || symbol,
    count: data[symbol]?.length || 0,
  }));
});

function getSamplesText(symbol) {
  const list = radicalsTop?.data?.[symbol] || [];
  return list.slice(0, 3).join("、") || "暂无示例";
}

function goGame(item) {
  uni.navigateTo({
    url: `/pages/game/game?symbol=${encodeURIComponent(item.symbol)}&players=${playerCount.value}`,
  });
}

const playerOptions = [1, 2, 3, 4];
const playerCount = ref(1);
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  background: linear-gradient(180deg, #f6f8fb 0%, #ffffff 100%);
  box-sizing: border-box;
}

.header {
  margin-bottom: 24rpx;
}

.title {
  font-size: 40rpx;
  font-weight: 700;
  color: #1f2937;
}

.subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #6b7280;
}

.card-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.players {
  margin-bottom: 20rpx;
  padding: 16rpx;
  background: #ffffff;
  border-radius: 16rpx;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.08);
}

.players-title {
  font-size: 26rpx;
  color: #334155;
}

.players-options {
  margin-top: 12rpx;
  display: flex;
  gap: 12rpx;
}

.players-btn {
  flex: 1;
  height: 64rpx;
  border-radius: 12rpx;
  background: #f1f5f9;
  color: #334155;
  font-size: 24rpx;
}

.players-btn.active {
  background: #2563eb;
  color: #ffffff;
}

.card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 20rpx;
  box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.08);
}

.card-symbol {
  font-size: 36rpx;
  font-weight: 700;
  color: #0f172a;
}

.card-name {
  margin-top: 8rpx;
  font-size: 26rpx;
  color: #334155;
}

.card-count {
  margin-top: 4rpx;
  font-size: 22rpx;
  color: #94a3b8;
}

.card-samples {
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #64748b;
}

.empty {
  margin-top: 80rpx;
  text-align: center;
  color: #9ca3af;
  font-size: 26rpx;
}
</style>
