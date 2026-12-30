<!-- products/src/console/game/TagRogue/components/TagRogueTitle.vue -->
<!-- 開始画面とリザルト -->
<template>
  <div class="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/70">
    <p class="text-3xl font-bold">
      {{ idle ? 'TagRogue' : game.status === 'clear' ? 'クリア' : 'ゲームオーバー' }}
    </p>
    <div v-if="game.status !== 'playing'" class="max-w-md text-center text-xs">
      <p>到達階層：{{ game.floor }}階　客に出した料理：{{ game.served }}品</p>
      <p v-if="game.overReason">{{ game.overReason === 'hunger' ? '空腹で倒れた' : '食材に埋もれた' }}</p>
      <p>生存時間：{{ Math.floor(game.elapsed) }}秒</p>
      <p>作成レシピ：{{ game.madeRecipes.length ? game.madeRecipes.map((r) => r.word).join('、') : 'なし' }}</p>
      <p>料理図鑑：{{ recipeCount }}種</p>
    </div>
    <button class="btn btn-sm" @click="emit('codex')">料理図鑑（{{ recipeCount }}）</button>
    <button class="btn btn-warning" @click="emit('start', 'capture')">攻略で開始</button>
    <button class="btn" @click="emit('start', 'endurance')">耐久で開始</button>
  </div>
</template>

<script setup lang="ts">
  import type { Mode, TagRogue } from '../scripts/tagRogueEngine'

  defineProps<{ game: TagRogue; idle: boolean; recipeCount: number }>()
  const emit = defineEmits<{ start: [mode: Mode]; codex: [] }>()
</script>
