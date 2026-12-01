<!-- products/src/console/control/Amidakuji/components/setup/RevealSection.vue -->
<template>
  <div class="card bg-base-200 shadow-sm p-3 flex flex-col gap-2">
    <div class="font-bold text-sm">{{ t('consoleViews.amidakuji.setup.reveal') }}</div>
    <div class="flex items-center justify-between text-xs">
      <span>{{ t('consoleViews.amidakuji.setup.revealMode') }}</span>
      <div class="join">
        <input
          v-model="revealMode"
          type="radio"
          name="revealMode"
          value="simultaneous"
           :aria-label="t('consoleViews.amidakuji.setup.simultaneous')"
          class="btn btn-xs join-item"
        />
        <input
          v-model="revealMode"
          type="radio"
          name="revealMode"
          value="individual"
           :aria-label="t('consoleViews.amidakuji.setup.individual')"
          class="btn btn-xs join-item"
        />
      </div>
    </div>

    <div class="flex items-center justify-between text-xs">
      <span>{{ t('consoleViews.amidakuji.setup.speed') }}</span>
      <select v-model="followSpeed" class="select select-xs select-bordered">
        <option value="slow">{{ t('consoleViews.amidakuji.setup.slow') }}</option>
        <option value="normal">{{ t('consoleViews.amidakuji.setup.normal') }}</option>
        <option value="fast">{{ t('consoleViews.amidakuji.setup.fast') }}</option>
      </select>
    </div>

    <div v-if="validationMessage" class="text-error text-xs">
      {{ validationMessage }}
    </div>

    <button
      type="button"
      class="btn btn-sm btn-accent font-bold mt-2 text-white"
      :disabled="!canStartReveal"
      @click="startReveal"
    >
      {{ t('consoleViews.amidakuji.setup.start') }}
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { PLAYER_MIN } from '../../scripts/amidakujiConstants'
  import { useConsoleT } from '@/console/composables/useConsoleT'
  import { useAmidakujiContext } from '../../composables/useAmidakujiContext'

  const t = useConsoleT()
  const { players, totalPrizes, revealMode, followSpeed, canStartReveal, startReveal } = useAmidakujiContext()

  const validationMessage = computed(() => {
    if (players.value.length < PLAYER_MIN) return t('consoleViews.amidakuji.setup.minPlayers', { count: PLAYER_MIN })
    if (totalPrizes.value > players.value.length) return t('consoleViews.amidakuji.setup.tooManyPrizes')
    return ''
  })
</script>
