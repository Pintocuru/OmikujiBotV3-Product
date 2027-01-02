<!-- products/src/ui/common/cards/PlayingCard.vue -->
<template>
  <div
    class="flex h-20 w-14 shrink-0 flex-col items-center justify-center rounded-lg border-2 bg-white font-bold shadow-md transition-transform"
    :class="[color, highlight ? '-translate-y-4 border-amber-400 ring-4 ring-amber-300' : 'border-slate-300']"
  >
    <span :class="card === JOKER ? 'text-xs' : 'text-2xl'">{{ labelOf(card) }}</span>
    <span class="text-2xl leading-none">{{ suitOf(card) ?? '🤡' }}</span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { JOKER, labelOf, suitOf, type Card } from './cards'

  const props = defineProps<{ card: Card; highlight?: boolean }>()
  const color = computed(() => {
    if (props.card === JOKER) return 'text-purple-700'
    const suit = suitOf(props.card)
    return suit === '♥' || suit === '♦' ? 'text-red-600' : 'text-slate-900'
  })
</script>
