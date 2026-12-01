<!-- products/src/console/control/Amidakuji/components/setup/RungsSection.vue -->
<template>
  <div class="card bg-base-200 shadow-sm p-3 flex flex-col gap-2">
    <div class="font-bold text-sm">{{ t('consoleViews.amidakuji.setup.rungs') }}</div>
    <div class="text-[10px] opacity-60">
      {{ t('consoleViews.amidakuji.setup.rungHint') }}
    </div>
    <div class="flex items-center justify-between text-xs">
      <span>{{ t('consoleViews.amidakuji.setup.density') }}</span>
      <span class="font-mono font-bold">{{ Math.round(rungDensity * 100) }}%</span>
    </div>
    <input
      v-model.number="rungDensity"
      type="range"
      min="0.1"
      max="0.6"
      step="0.05"
      class="range range-xs range-primary"
    />

    <div class="grid grid-cols-2 gap-1.5 mt-1">
      <button type="button" class="btn btn-xs btn-primary" :disabled="players.length < 2" @click="generateAuto">
        {{ t('consoleViews.amidakuji.setup.autoFill') }}
      </button>
      <button type="button" class="btn btn-xs btn-outline" @click="resetAutoRungs">{{ t('consoleViews.amidakuji.setup.redoAuto') }}</button>
    </div>
    <button type="button" class="btn btn-xs btn-ghost text-error" @click="resetAllRungs">{{ t('consoleViews.amidakuji.setup.resetAll') }}</button>
  </div>
</template>

<script setup lang="ts">
  import { useConsoleT } from '@/console/composables/useConsoleT'
  import { useAmidakujiContext } from '../../composables/useAmidakujiContext'

  const t = useConsoleT()
  const { players, generateAuto, rungs } = useAmidakujiContext()
  const { rungDensity, resetAutoRungs, resetAllRungs } = rungs
</script>
