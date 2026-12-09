<!-- products/src/ui/game/GameRanking/components/grid/IconGrid.vue -->
<!-- アイコングリッド: アイコンを大きくしたカードを 5 列の格子状に並べる(順位入れ替えの移動アニメーションはなし) -->
<template>
  <div v-if="settings" class="icon-grid" :style="rootStyle">
    <div
      v-for="(row, index) in rows"
      :key="row.key"
      class="grid-card"
      :class="{ 'is-placeholder': row.placeholder }"
    >
      <!-- 順位バッジ(スコア順のときだけ表示) -->
      <div v-if="showRank" class="rank-badge" :style="getRankBadgeStyle(index)">{{ index + 1 }}</div>

      <!-- アイコン -->
      <div class="grid-icon" :style="row.placeholder ? placeholderIconStyle : undefined">
        <img v-if="!row.placeholder" :src="row.iconUrl" class="h-full w-full object-cover" alt="" />
      </div>

      <!-- 名前 -->
      <div class="grid-name">{{ row.name }}</div>

      <!-- symbol(空でも高さを確保する) -->
      <div class="grid-symbol">{{ row.symbol }}</div>

      <!-- スコア -->
      <div class="grid-score">{{ row.score }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { BotMessageRankingType } from '@/types/generator'
  import type { GameRankingType } from '@/types/ui'
  import { uniqueByLatestUser } from '@/ui/game/GameRanking/scripts/uniqueByLatestUser'
  import { buildRankingRows } from '@product/ui/game/GameRanking/scripts/buildRankingRows'

  const props = defineProps<{
    rankingMessages: BotMessageRankingType[]
    settings: GameRankingType
  }>()

  const listMessages = computed(() =>
    props.settings.uniqueUser ? uniqueByLatestUser(props.rankingMessages) : props.rankingMessages
  )

  const rows = computed(() => buildRankingRows(listMessages.value, props.settings))

  // 順位バッジはスコア順のときだけ(new のときは出さない)
  const showRank = computed(() => props.settings.sortOrder === 'high' || props.settings.sortOrder === 'low')

  // CharacterColorSchema の4色(name/text/background/accent)を CSS 変数として流し込む
  const rootStyle = computed(() => ({
    '--rk-name': props.settings.color.name,
    '--rk-text': props.settings.color.text,
    '--rk-bg': props.settings.color.background,
    '--rk-accent': props.settings.color.accent,
  }))

  const mix = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

  // 金・銀・銅(1〜3位)
  const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'] as const

  const getRankBadgeStyle = (index: number) => {
    const medal = MEDAL_COLORS[index]
    return medal
      ? { backgroundColor: medal, color: '#333' }
      : { backgroundColor: 'var(--rk-accent)', color: 'var(--rk-bg)' }
  }

  // 記録がないときのアイコン(画像の代わりの丸)
  const placeholderIconStyle = { backgroundColor: mix('var(--rk-text)', 20) }
</script>

<style scoped>
  /* 5 列固定。幅はカード幅 × 列数 + 隙間で決まる(absolute 配置はしない) */
  .icon-grid {
    --card-width: 160px;
    --card-gap: 8px;
    display: grid;
    grid-template-columns: repeat(5, var(--card-width));
    gap: var(--card-gap);
    width: fit-content;
  }

  .grid-card {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 12px 8px 10px;
    border-radius: 16px;
    border: 2px solid color-mix(in srgb, var(--rk-accent) 40%, transparent);
    background-color: var(--rk-bg);
    color: var(--rk-text);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
    animation: fadeIn 0.3s ease-in;
  }

  .grid-card.is-placeholder {
    opacity: 0.5;
  }

  .rank-badge {
    position: absolute;
    top: 6px;
    right: 6px;
    display: inline-flex;
    height: 24px;
    min-width: 24px;
    align-items: center;
    justify-content: center;
    padding: 0 6px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 700;
  }

  .grid-icon {
    width: 72px;
    height: 72px;
    flex-shrink: 0;
    overflow: hidden;
    border-radius: 50%;
  }

  .grid-name {
    width: 100%;
    margin-top: 8px;
    overflow: hidden;
    color: var(--rk-name);
    font-size: 18px;
    font-weight: 700;
    line-height: 1.3;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* symbol が空でも 1 行ぶんの高さを確保して、カードの高さをそろえる */
  .grid-symbol {
    width: 100%;
    min-height: 1.25rem;
    overflow: hidden;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.25rem;
    opacity: 0.6;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .grid-score {
    max-width: 100%;
    margin-top: 2px;
    overflow: hidden;
    color: var(--rk-accent);
    font-size: 28px;
    font-weight: 800;
    line-height: 1.2;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      transform: translateY(0);
    }
  }
</style>
