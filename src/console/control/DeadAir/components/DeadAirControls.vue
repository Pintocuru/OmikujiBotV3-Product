<!-- products/src/console/control/DeadAir/components/DeadAirControls.vue -->
<!-- 操作ボタン。開始・一時停止・復活と、時間・ライフの手動の加減、倍速、最初から -->
<template>
  <div class="card flex flex-col gap-3 bg-base-200 p-3 shadow-sm">
    <div class="text-sm font-bold">{{ t('deadAir.controls.title') }}</div>

    <!-- 進行 -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-if="phase === 'ready'"
        type="button"
        class="btn btn-accent btn-sm font-bold text-white"
        @click="startGame"
      >
        {{ t('deadAir.controls.start') }}
      </button>

      <button
        v-else-if="phase === 'running' || phase === 'paused'"
        type="button"
        class="btn btn-sm font-bold"
        :class="phase === 'running' ? 'btn-warning' : 'btn-success'"
        @click="togglePause"
      >
        {{ phase === 'running' ? t('deadAir.controls.pause') : t('deadAir.controls.resume') }}
      </button>

      <template v-else>
        <button type="button" class="btn btn-success btn-sm font-bold" @click="reviveGame(reviveLives)">
          {{ t('deadAir.controls.revive') }}
        </button>
        <label class="flex items-center gap-1 text-xs">
          <span class="opacity-70">{{ t('deadAir.controls.reviveLives') }}</span>
          <select v-model.number="reviveLives" class="select select-bordered select-xs w-16">
            <option v-for="n in active.initialLives" :key="n" :value="n">{{ n }}</option>
          </select>
        </label>
      </template>

      <ConfirmButton
        v-if="phase !== 'ready'"
        class="ml-auto"
        :label="t('deadAir.controls.restart')"
        :confirm-label="t('deadAir.controls.restartConfirm')"
        @confirm="restart"
      />
    </div>

    <!-- 手動の加減 (進行中・一時停止中だけ) -->
    <div class="grid grid-cols-2 gap-2">
      <button type="button" class="btn btn-outline btn-sm" :disabled="!canAdjust" @click="gainTime">
        {{ t('deadAir.controls.timePlus') }}
      </button>
      <button type="button" class="btn btn-outline btn-sm" :disabled="!canAdjust" @click="loseTime">
        {{ t('deadAir.controls.timeMinus') }}
      </button>
      <button type="button" class="btn btn-outline btn-sm" :disabled="!canAdjust" @click="gainLife">
        {{ t('deadAir.controls.lifePlus') }}
      </button>
      <button type="button" class="btn btn-outline btn-error btn-sm" :disabled="!canAdjust" @click="missLife">
        {{ t('deadAir.controls.miss') }}
      </button>
    </div>

    <!-- 倍速 -->
    <div class="flex items-center justify-between gap-2 text-xs">
      <span class="opacity-70">{{ t('deadAir.controls.speed') }}</span>
      <div class="join">
        <button
          v-for="s in DEAD_AIR_SPEEDS"
          :key="s"
          type="button"
          class="btn btn-xs join-item"
          :class="{ 'btn-primary': engine.speed === s }"
          :disabled="!canAdjust"
          @click="changeSpeed(s)"
        >
          ×{{ s }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import ConfirmButton from '@/console/parts/ConfirmButton.vue'
  import { DEAD_AIR_SPEEDS } from '../scripts/deadAirConstants'
  import { useDeadAirContext } from '../composables/useDeadAirContext'

  const { t } = useI18n()
  const {
    engine,
    phase,
    active,
    startGame,
    togglePause,
    reviveGame,
    missLife,
    gainLife,
    gainTime,
    loseTime,
    changeSpeed,
    restart,
  } = useDeadAirContext()

  const canAdjust = computed(() => phase.value === 'running' || phase.value === 'paused')

  // 復活するときのライフ (既定は初期ライフ)
  const reviveLives = ref(active.value.initialLives)
  watch(
    () => active.value.initialLives,
    (max) => {
      reviveLives.value = max
    }
  )
</script>
