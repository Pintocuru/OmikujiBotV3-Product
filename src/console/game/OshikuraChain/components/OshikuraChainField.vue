<!-- products/src/console/game/OshikuraChain/components/OshikuraChainField.vue -->
<!-- 盤面の表示。Excalibur の起動と破棄だけを担当する (描画・演出は ../render/OshikuraChainStage.ts)。画面の大きさに合わせて縮尺が変わる -->
<template>
  <div class="h-full w-full">
    <canvas ref="canvasRef" />
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { useGameI18n } from '../i18n'
  import { DEFAULT_GRID } from '../scripts/oshikuraChainEngine'
  import { OshikuraChainStage, type OshikuraChainStageSource } from '../render/OshikuraChainStage'

  const props = defineProps<{ source: OshikuraChainStageSource }>()

  const { t } = useGameI18n()
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  let stage: OshikuraChainStage | null = null

  onMounted(() => {
    if (canvasRef.value)
      stage = new OshikuraChainStage(canvasRef.value, DEFAULT_GRID, props.source, (key, params) => t(key, params ?? {}))
  })
  onBeforeUnmount(() => {
    stage?.dispose()
    stage = null
  })
</script>
