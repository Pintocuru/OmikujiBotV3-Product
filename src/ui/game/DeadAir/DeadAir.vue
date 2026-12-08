<!-- products/src/ui/game/DeadAir/DeadAir.vue -->
<!-- 表示専用。Console (DeadAir) が共有ステートへ預けた状態を読み、残り時間だけ手元で補間して表示する (ゲームは進めない) -->
<template>
  <DeadAirSelector
    v-if="view"
    :settings="settings"
    :phase="view.phase"
    :formatted-time="view.formattedTime"
    :is-warning="view.isWarning"
    :is-critical="view.isCritical"
    :current-lives="view.currentLives"
    :bonus-enabled="view.bonusEnabled"
    :bonus-fraction="view.bonusFraction"
    :life-fraction="view.lifeFraction"
    :optional-value="view.optionalValue"
    :optional-label="view.optionalLabel"
    :font-family="appStore.data.ui.fontFamily"
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { DEAD_AIR_STATE_KEY, DeadAirSchema, DeadAirStateSchema } from '@product/types/ui'
  import { useLiveState } from '@product/ui/common/useLiveState'
  import DeadAirSelector from './DeadAirSelector.vue'
  import { useDeadAirView } from './composables/useDeadAirView'

  const appStore = useAppStore()
  const settings = computed(() => DeadAirSchema.parse(appStore.data.ui?.settings?.deadAir ?? {}))

  const { value: state } = useLiveState(DEAD_AIR_STATE_KEY, DeadAirStateSchema)
  const { view } = useDeadAirView(state)
</script>
