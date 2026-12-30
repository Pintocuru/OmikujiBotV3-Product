<!-- products/src/console/game/TagRogue/components/TagRogueHud.vue -->
<!-- 上部の状態表示・ログ・出口の案内・ヒント -->
<template>
  <div class="pointer-events-none absolute inset-x-2 top-1 flex items-center gap-3 drop-shadow-[0_1px_2px_black]">
    <span>{{ game.floor }}階</span>
    <span>{{ Math.floor(game.elapsed) }}秒</span>
    <progress
      class="progress w-40"
      :class="heavy ? 'progress-error' : 'progress-warning'"
      :value="game.gauge"
      :max="MAX_GAUGE"
    />
    <span>札 {{ game.cards.length }}</span>
    <span v-if="game.weapon">{{ game.weapon.name }} {{ game.weapon.durability }}</span>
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
  <div v-if="heavy" class="pointer-events-none absolute inset-0 border-10 border-red-600/40" />

  <div
    v-if="game.hintLimit > 0"
    class="pointer-events-none absolute right-2 top-12 z-10 max-w-64 rounded bg-indigo-950/90 p-2 text-xs shadow-lg"
  >
    <p class="font-bold">
      ヒント<template v-if="game.hintRemaining > 0"> {{ Math.ceil(game.hintRemaining) }}秒</template>
    </p>
    <p v-for="recipe in game.hintSuggestions" :key="recipe.word">{{ recipe.word }}（{{ recipe.reading }}）</p>
    <p v-if="game.hintSuggestions.length === 0">作れるものはまだない</p>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { HEAVY_CARD_COUNT, MAX_GAUGE, type TagRogue } from '../scripts/tagRogueEngine'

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
  const heavy = computed(() => props.game.cards.length >= HEAVY_CARD_COUNT)
</script>
