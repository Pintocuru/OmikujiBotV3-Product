<!-- products/src/console/game/OshikuraChain/components/OshikuraChainField.vue -->
<!-- 盤面の表示。Excalibur の起動と破棄だけを担当する (描画・演出は ../render/OshikuraChainStage.ts)。画面の大きさに合わせて縮尺が変わる -->
<template>
  <div class="h-full w-full">
    <div class="relative isolate h-full w-full">
      <canvas ref="canvasRef" />
      <OshikuraChainCutin :cutin="cutin" />
    </div>
    <!-- 開発時だけ: カットインの確認ボタン (押すたびに左右が入れ替わる) -->
    <div v-if="isDev" class="absolute bottom-2 left-2 z-40 flex gap-1">
      <button v-for="chain in PREVIEW_CHAINS" :key="chain" type="button" class="btn btn-xs" @click="preview(chain)">
        {{ chain }}連鎖
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
  import OshikuraChainCutin from './OshikuraChainCutin.vue'
  import { isDev } from '@/common/AppEnv'
  import { cutinDirectionOf, cutinTierOf, CUTIN_RAINBOW_CHAIN, type Cutin } from '../scripts/cutin'
  import { useGameI18n } from '../i18n'
  import { DEFAULT_GRID } from '../scripts/oshikuraChainEngine'
  import { OshikuraChainStage, type OshikuraChainStageSource } from '../render/OshikuraChainStage'

  const props = defineProps<{ source: OshikuraChainStageSource }>()

  const { t } = useGameI18n()
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const cutin = shallowRef<Cutin | null>(null)
  let stage: OshikuraChainStage | null = null

  const PREVIEW_CHAINS = [5, 10, 15]
  let previewDx = 1
  const preview = (chain: number): void => {
    const direction = cutinDirectionOf(previewDx, 0, DEFAULT_GRID.cols)
    previewDx = -previewDx
    stage?.playCutin({ chain, tier: cutinTierOf(chain)!, direction, rainbow: chain >= CUTIN_RAINBOW_CHAIN })
  }

  onMounted(() => {
    if (canvasRef.value)
      stage = new OshikuraChainStage(
        canvasRef.value,
        DEFAULT_GRID,
        props.source,
        (key, params) => t(key, params ?? {}),
        (next) => (cutin.value = next)
      )
  })
  onBeforeUnmount(() => {
    stage?.dispose()
    stage = null
  })
</script>
