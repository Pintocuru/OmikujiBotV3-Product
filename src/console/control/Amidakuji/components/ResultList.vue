<!-- products/src/console/control/Amidakuji/components/ResultList.vue -->
<!-- 確定した当選者 (順位順)。OBS 側の UI へは、同じ内容を共有ステートで送っている -->
<template>
  <section class="card border border-base-300 bg-base-200 p-4 shadow-sm">
    <h2 class="flex items-center gap-2 text-base font-black">
      <span>🎉</span> {{ t('consoleViews.amidakuji.result.title') }}
    </h2>
    <p class="mt-1 text-xs opacity-70">{{ t('consoleViews.amidakuji.result.hint') }}</p>

    <p v-if="winners.length === 0" class="mt-3 text-sm opacity-60">{{ t('consoleViews.amidakuji.result.empty') }}</p>
    <ol v-else class="mt-3 flex max-h-72 flex-col gap-1.5 overflow-y-auto pr-1">
      <li
        v-for="(winner, index) in winners"
        :key="winner.player.id"
        class="flex items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm"
      >
        <span class="flex min-w-0 items-center gap-2">
          <span class="w-6 shrink-0 font-mono text-xs opacity-60">{{ index + 1 }}.</span>
          <span class="truncate font-bold" :title="winner.player.name">{{ winner.player.name }}</span>
        </span>
        <span class="badge badge-primary shrink-0 text-xs font-bold">{{ winner.prize }}</span>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { useAmidakujiContext } from '../composables/useAmidakujiContext'

  const { t } = useI18n()
  const { result } = useAmidakujiContext()
  const winners = computed(() => result.value?.winners ?? [])
</script>
