<!-- products/src/console/game/TagRogue/components/TagRogueHud.vue -->
<!-- 上部の状態表示・左欄の所持アイテム・ログ・出口の案内。ヒントは調合時に出す -->
<template>
  <div class="pointer-events-none absolute inset-x-2 top-1 flex items-center gap-3 drop-shadow-[0_1px_2px_black]">
    <span>{{ game.floor }}階</span>
    <span>{{ Math.floor(game.elapsed) }}秒</span>
    <span v-if="countdown !== null" class="font-bold text-red-400">残り {{ countdown }}秒</span>
    <progress
      class="progress w-40"
      :class="heavy ? 'progress-error' : 'progress-warning'"
      :value="game.gauge"
      :max="MAX_GAUGE"
    />
    <span>食材 {{ game.cards.length }}<span v-if="game.overloaded" class="font-bold text-red-400">　重すぎて動けない！</span></span>
  </div>
  <div
    v-if="game.heldItems.length"
    class="pointer-events-none absolute left-2 top-12 z-10 max-w-48 rounded bg-black/75 p-2 text-xs shadow-lg ring-1 ring-white/20"
  >
    <p class="font-bold">アイテム</p>
    <button
      v-if="game.bento.length"
      class="btn btn-xs btn-warning pointer-events-auto mb-1"
      @click="game.eatBento()"
    >
      弁当を食べる（{{ game.bento.length }}）
    </button>
    <p v-for="item in game.heldItems" :key="item.name">
      {{ item.name }}<span class="opacity-75">（{{ item.detail }}）</span>
    </p>
  </div>
  <div
    class="pointer-events-none absolute inset-x-2 bottom-2 mx-auto max-w-xl rounded bg-black/75 px-3 py-2 text-xs shadow-lg"
    :class="heavy ? 'ring-2 ring-red-500' : 'ring-1 ring-white/20'"
  >
    <p v-for="(line, index) in game.logs" :key="index" class="leading-5">
      {{ line }}
    </p>
  </div>
  <p class="pointer-events-none absolute bottom-16 inset-x-0 text-center text-xs drop-shadow-[0_1px_2px_black]">
    {{ game.message }}　出口 {{ direction }}（{{ exitDistance }}マス）
  </p>
  <p
    v-if="countdown !== null"
    class="pointer-events-none absolute inset-x-0 top-16 text-center text-6xl font-black text-red-400 drop-shadow-[0_2px_4px_black]"
  >
    {{ countdown }}
  </p>
  <div v-if="heavy" class="pointer-events-none absolute inset-0 border-10 border-red-600/40" />

</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { COUNTDOWN_SECONDS, MAX_GAUGE, type TagRogue } from '../scripts/tagRogueEngine'

  const props = defineProps<{ game: TagRogue }>()

  const direction = computed(() => {
    const { exit, hero } = props.game
    const v = exit.y < hero.y ? '上' : exit.y > hero.y ? '下' : ''
    return (exit.x < hero.x ? '左' : exit.x > hero.x ? '右' : '') + v
  })
  const exitDistance = computed(() => {
    const { exit, hero } = props.game
    return Math.abs(exit.x - hero.x) + Math.abs(exit.y - hero.y)
  })
  const heavy = computed(() => props.game.heavyCards)
  // 耐久モードの残り30秒からカウントダウンを表示する
  const countdown = computed(() => {
    const remaining = props.game.remainingSeconds
    return remaining !== null && remaining <= COUNTDOWN_SECONDS && props.game.status === 'playing'
      ? Math.ceil(remaining)
      : null
  })
</script>
