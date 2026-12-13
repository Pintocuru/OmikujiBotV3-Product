<!-- products/src/console/game/ReactionRescue/components/ReactionRescueField.vue -->
<!-- 盤面の表示。Excalibur の起動と破棄だけを担当する (描画・演出は ../render/ReactionRescueStage.ts)。画面の大きさに合わせて縮尺が変わる -->
<template>
  <div class="h-full w-full">
    <canvas ref="canvasRef" />
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'
  import { ReactionRescueStage, type ReactionRescueStageSource } from '../render/ReactionRescueStage'

  const props = defineProps<{ source: ReactionRescueStageSource }>()

  const canvasRef = ref<HTMLCanvasElement | null>(null)
  let stage: ReactionRescueStage | null = null

  onMounted(() => {
    if (canvasRef.value) stage = new ReactionRescueStage(canvasRef.value, props.source)
  })
  onBeforeUnmount(() => {
    stage?.dispose()
    stage = null
  })
</script>
