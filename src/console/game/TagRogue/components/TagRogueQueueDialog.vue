<!-- products/src/console/game/TagRogue/components/TagRogueQueueDialog.vue -->
<!-- 押し売りの返事 -->
<template>
  <div v-if="game.queue[0]" class="absolute left-4 top-1/3 z-20 rounded bg-base-100 p-3 text-base-content shadow-xl">
    <p class="font-bold">「{{ game.queue[0].text }}」もらって！（待ち {{ game.queue.length - 1 }}）</p>
    <div class="mt-2 flex gap-2">
      <button class="btn btn-sm" @click="emit('answer', true)">もらう（Z）</button>
      <button class="btn btn-sm btn-error" @click="emit('answer', false)">弾く（X）</button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { Card } from '../scripts/tagRogueEngine'

  defineProps<{ game: { queue: Card[] } }>()
  const emit = defineEmits<{ answer: [accept: boolean] }>()
</script>
