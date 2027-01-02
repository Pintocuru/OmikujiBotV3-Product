<template>
  <div class="board-wrap">
    <canvas ref="canvasRef" class="game-canvas" aria-label="OshikuraChain game board" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { DEFAULT_GRID } from '../../src/console/game/OshikuraChain/scripts/oshikuraChainEngine'
import { OshikuraChainStage, type OshikuraChainStageSource } from '../../src/console/game/OshikuraChain/render/OshikuraChainStage'

const props = defineProps<{ source: OshikuraChainStageSource }>()
const canvasRef = ref<HTMLCanvasElement | null>(null)
let stage: OshikuraChainStage | null = null

onMounted(() => {
  if (canvasRef.value) stage = new OshikuraChainStage(canvasRef.value, DEFAULT_GRID, props.source)
})
onBeforeUnmount(() => {
  stage?.dispose()
  stage = null
})
</script>
