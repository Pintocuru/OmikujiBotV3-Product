<!-- products/src/ui/game/EternalDoor/components/EternalDoorBoard.vue -->
<!-- 画面全体の見た目。配信画面とエディターのプレビューで共通。4:3 の盤面を、はみ出さない最大の大きさで中央に置く -->
<!-- 盤面のドット絵は Excalibur(../render/EternalDoorStage.ts)。キャラクターの画像・進捗バー・突破数・遊び方は DOM -->
<template>
  <div ref="areaRef" class="flex h-full w-full items-center justify-center overflow-hidden bg-black/0">
    <div class="eternal-door relative overflow-hidden" :style="boxStyle" @click="onClick">
      <div class="absolute inset-0">
        <canvas ref="canvasRef" />
      </div>

      <!-- 走るキャラクター。レーン移動は瞬間移動(transition なし)、走っている間は上下に弾む -->
      <div class="absolute" :style="characterStyle">
        <div class="ed-character" :class="view.phase === 'gameOver' ? 'ed-knocked' : 'ed-running'" :key="view.runId">
          <LayerImage v-if="characterLayers.length > 0" :layers="characterLayers" :size="characterPx" />
          <img
            v-else
            :src="fallbackUrl"
            alt=""
            class="block"
            :style="{ width: `${characterPx}px`, height: `${characterPx}px`, imageRendering: 'pixelated' }"
          />
        </div>
      </div>

      <!-- ドアまでの進捗バー(必須) -->
      <div class="absolute flex items-center" :style="progressStyle">
        <span class="ed-chip" :style="chipStyle">{{ TEXT.progress }}</span>
        <div class="ed-bar" :style="barStyle">
          <div class="ed-bar-fill" :style="{ width: `${Math.min(100, view.progress * 100)}%` }" />
        </div>
      </div>

      <!-- 現在の突破数と最高記録 -->
      <div class="absolute flex" :style="scoreStyle">
        <span class="ed-chip" :style="chipStyle">{{ TEXT.cleared }} {{ view.cleared }}{{ TEXT.unit }}</span>
        <span class="ed-chip" :style="chipStyle">{{ TEXT.best }} {{ view.best }}{{ TEXT.unit }}</span>
      </div>

      <!-- 遊び方(常時、小さく) -->
      <div class="absolute" :style="howToStyle">
        <span class="ed-chip" :style="chipStyle">{{ TEXT.howTo }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import { getDiceBearUrl } from '@/common/DiceBear/getDiceBearUrl'
  import { useEternalDoor } from '../composables/useEternalDoor'
  import { EternalDoorStage } from '../render/EternalDoorStage'
  import { CHARACTER_SIZE, CHARACTER_X, STAGE_HEIGHT, STAGE_WIDTH, laneCenterY } from '../scripts/eternalDoorConstants'
  import { ETERNAL_DOOR_TEXT as TEXT } from '../scripts/eternalDoorText'

  const props = withDefaults(
    defineProps<{
      /** 走らせるキャラクターの画像(重ねる順)。空のときは代わりの絵を出す */
      characterLayers?: string[]
      /** 最高記録を GameLog に保存・読み込みする(配信画面) */
      record?: boolean
      /** 疑似リアクションで動かす(エディターのプレビュー。クリックでもリアクションになる) */
      demo?: boolean
    }>(),
    { characterLayers: () => [], record: false, demo: false }
  )

  // キャラクター未選択・画像なしのときの代わりの絵(DiceBear の pixel-art。種が同じなら、いつも同じ絵)
  const fallbackUrl = getDiceBearUrl('pixel-art', 'EternalDoor')

  const { view, stageSource, react } = useEternalDoor({ record: props.record, demo: props.demo })

  // ---- 盤面の大きさ(4:3 で、はみ出さない最大) ----
  const areaRef = ref<HTMLElement | null>(null)
  const boxWidth = ref(STAGE_WIDTH)
  const boxHeight = ref(STAGE_HEIGHT)
  let observer: ResizeObserver | null = null

  const fit = () => {
    const el = areaRef.value
    if (!el) return
    const width = Math.min(el.clientWidth, (el.clientHeight * STAGE_WIDTH) / STAGE_HEIGHT)
    boxWidth.value = Math.max(1, Math.floor(width))
    boxHeight.value = Math.max(1, Math.floor((width * STAGE_HEIGHT) / STAGE_WIDTH))
  }

  /** 内部解像度 1px あたりの、画面上の px */
  const unit = computed(() => boxHeight.value / STAGE_HEIGHT)
  const px = (internal: number) => `${(internal * unit.value).toFixed(2)}px`

  const boxStyle = computed(() => ({ width: `${boxWidth.value}px`, height: `${boxHeight.value}px` }))
  const characterPx = computed(() => Math.round(CHARACTER_SIZE * unit.value))
  const characterStyle = computed(() => ({
    left: `${(CHARACTER_X / STAGE_WIDTH) * 100}%`,
    top: `${(laneCenterY(view.value.lane) / STAGE_HEIGHT) * 100}%`,
    transform: 'translate(-50%, -50%)',
    '--u': `${unit.value}px`,
  }))
  const chipStyle = computed(() => ({
    fontSize: px(8),
    padding: `${px(1)} ${px(4)}`,
    borderRadius: px(2),
  }))
  const progressStyle = computed(() => ({ left: px(6), right: px(6), top: px(5), gap: px(4) }))
  const barStyle = computed(() => ({ height: px(7), flex: '1 1 0%', borderWidth: px(1) }))
  const scoreStyle = computed(() => ({ left: px(6), top: px(18), gap: px(4) }))
  const howToStyle = computed(() => ({ left: px(6), bottom: px(3) }))

  // ---- 盤面(Excalibur)----
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  let stage: EternalDoorStage | null = null

  onMounted(() => {
    fit()
    if (areaRef.value) {
      observer = new ResizeObserver(fit)
      observer.observe(areaRef.value)
    }
    if (canvasRef.value) stage = new EternalDoorStage(canvasRef.value, stageSource)
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
    stage?.dispose()
    stage = null
  })

  /** プレビューでは、クリックもリアクションとして扱う(試すため) */
  const onClick = () => {
    if (props.demo) react(['heart'])
  }
</script>

<style scoped>
  .eternal-door {
    font-family: 'DotGothic16', 'Press Start 2P', monospace, sans-serif;
    user-select: none;
  }
  .ed-chip {
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    line-height: 1.2;
    white-space: nowrap;
  }
  .ed-bar {
    background: rgba(0, 0, 0, 0.55);
    border-style: solid;
    border-color: #fff;
    overflow: hidden;
  }
  .ed-bar-fill {
    height: 100%;
    background: #ffd34d;
  }

  /* 走っている間は、上下に弾む(2 コマのカクカクした動き) */
  .ed-running {
    animation: ed-run 0.32s steps(1, end) infinite;
  }
  @keyframes ed-run {
    0% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(calc(var(--u) * -3));
    }
  }

  /* ハズレのドアに跳ね返される */
  .ed-knocked {
    animation: ed-knocked 0.45s ease-out forwards;
  }
  @keyframes ed-knocked {
    0% {
      transform: translate(0, 0) rotate(0deg);
    }
    100% {
      transform: translate(calc(var(--u) * -34), calc(var(--u) * -6)) rotate(-28deg);
    }
  }
</style>
