<!-- products/src/console/control/DeadAir/components/DeadAirStatusPanel.vue -->
<!-- 操作者の確認用に、いまの残り時間・ライフ・ボーナスを出す (OBS に映る表示とは別) -->
<template>
  <div class="card flex flex-col gap-3 bg-base-200 p-3 shadow-sm">
    <div class="text-sm font-bold">{{ t('deadAir.status.title') }}</div>

    <div class="flex items-baseline justify-between gap-2">
      <span class="text-xs opacity-70">{{ t('deadAir.status.time') }}</span>
      <span
        class="font-mono text-5xl font-bold tabular-nums"
        :class="{ 'text-error': isCritical || phase === 'gameOver', 'text-warning': isWarning && !isCritical }"
      >
        {{ formattedTime }}
      </span>
    </div>
    <progress
      class="progress h-2 w-full"
      :class="isCritical ? 'progress-error' : isWarning ? 'progress-warning' : 'progress-primary'"
      :value="Math.round(timeFraction * 100)"
      max="100"
    />

    <div class="flex items-center justify-between gap-2">
      <span class="text-xs opacity-70">{{ t('deadAir.status.lives') }}</span>
      <span class="flex items-center gap-1.5">
        <span
          class="flex gap-1"
          :aria-label="t('deadAir.status.livesValue', { lives: engine.lives, max: active.initialLives })"
        >
          <span
            v-for="i in active.initialLives"
            :key="i"
            class="inline-block size-4 rounded-full"
            :class="i <= engine.lives ? 'bg-error' : 'bg-base-300'"
          />
        </span>
        <span class="font-mono text-xs">{{
          t('deadAir.status.livesValue', { lives: engine.lives, max: active.initialLives })
        }}</span>
      </span>
    </div>

    <div v-if="active.bonusEnabled" class="flex items-center justify-between gap-2">
      <span class="text-xs opacity-70">{{ t('deadAir.status.bonus') }}</span>
      <progress class="progress progress-accent h-2 w-40" :value="Math.round(bonus * 100)" max="100" />
    </div>

    <div v-if="engine.speed !== 1" class="text-xs text-warning">
      {{ t('deadAir.status.speed', { value: engine.speed }) }}
    </div>
    <div v-if="phase === 'gameOver'" class="text-center text-lg font-bold text-error">GAME OVER</div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useDeadAirContext } from '../composables/useDeadAirContext'

  const { t } = useI18n()
  const { engine, phase, active, formattedTime, isWarning, isCritical, timeFraction, bonus } = useDeadAirContext()
</script>
