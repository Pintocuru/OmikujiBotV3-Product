<!-- products/src/ui/user/AmidakujiUi/AmidakujiUi.vue -->
<!-- 表示専用。Console(Amidakuji)が共有ステートへ預けた参加者・結果を読み、当選者の発表を自動で進める -->
<template>
  <AmidakujiUiSelector :settings="settings" :view="view" :fontFamily="appStore.data.ui.fontFamily" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { AMIDAKUJI_STATE_KEY, AmidakujiStateSchema, AmidakujiUiSchema } from '@product/types/ui'
  import { useLiveState } from '@product/ui/common/useLiveState'
  import AmidakujiUiSelector from './AmidakujiUiSelector.vue'
  import { useAmidakujiReveal } from './composables/useAmidakujiReveal'

  const appStore = useAppStore()
  const settings = computed(() => AmidakujiUiSchema.parse(appStore.data.ui?.settings?.amidakujiUi ?? {}))

  const { value: state } = useLiveState(AMIDAKUJI_STATE_KEY, AmidakujiStateSchema)
  const { view } = useAmidakujiReveal(
    state,
    computed(() => settings.value.revealIntervalSec)
  )
</script>
