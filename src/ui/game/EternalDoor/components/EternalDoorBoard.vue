<!-- products/src/ui/game/EternalDoor/components/EternalDoorBoard.vue -->
<!-- 画面全体の見た目。配信画面とエディターのプレビューで共通。4:3 の盤面を、はみ出さない最大の大きさで中央に置く -->
<!-- 盤面のドット絵は Excalibur(../render/EternalDoorStage.ts)。キャラクターの画像・進捗バー・突破数・遊び方は DOM -->
<template>
  <div ref="areaRef" class="flex h-full w-full items-center justify-center overflow-hidden bg-black/0">
    <div class="eternal-door relative overflow-hidden" :style="boxStyle" @click="onClick">
      <!-- 画面揺れの層(盤面とキャラクターだけを揺らす。文字・バーは揺らさない) -->
      <div ref="shakeRef" class="absolute inset-0" style="will-change: transform">
        <div class="absolute inset-0">
          <canvas ref="canvasRef" />
        </div>

        <!-- 画像のドア(DOM)。位置は盤面(Stage)から毎フレーム受け取る。足元(下揃え)がレーンの足元 -->
        <div
          v-for="(door, i) in domDoors"
          :key="i"
          class="absolute"
          :style="{
            left: `${(door.x / STAGE_WIDTH) * 100}%`,
            top: `${(door.footY / STAGE_HEIGHT) * 100}%`,
            transform: 'translate(-50%, -100%)',
          }"
        >
          <LayerImage :layers="doorLayers[door.slot] ?? []" :size="characterPx" />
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
      </div>

      <!-- 開始カウントダウン(3 2 1 GO!)。ラベルが変わるたびに作り直して、ポンと出す -->
      <div v-if="view.countdownLabel" class="ed-overlay">
        <span :key="view.countdownLabel" class="ed-pop ed-big" :style="{ fontSize: px(56) }">{{ view.countdownLabel }}</span>
      </div>

      <!-- 通過時の「N枚通過!」(大きく、上寄り) -->
      <div v-if="view.passLabel && view.phase === 'running'" class="ed-overlay ed-overlay-top">
        <span :key="view.passLabel" class="ed-pop ed-big ed-pass" :style="{ fontSize: px(34) }">{{ view.passLabel }}</span>
      </div>

      <!-- ゲームオーバー(中央)+ リザルト -->
      <div v-if="view.phase === 'gameOver'" class="ed-overlay ed-over" :style="{ gap: px(6) }">
        <span class="ed-pop ed-big ed-gameover" :style="{ fontSize: px(40) }">{{ TEXT.gameOver }}</span>
        <div class="ed-result" :style="{ fontSize: px(14), padding: `${px(4)} ${px(10)}`, borderRadius: px(3) }">
          <div>{{ TEXT.result }}: {{ view.cleared }}{{ TEXT.unit }}</div>
          <div>{{ TEXT.best }}: {{ view.best }}{{ TEXT.unit }}</div>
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
  import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import { getDiceBearUrl } from '@/common/DiceBear/getDiceBearUrl'
  import { useEternalDoor } from '../composables/useEternalDoor'
  import { EternalDoorStage, type StageDoor } from '../render/EternalDoorStage'
  import type { EternalDoorBackgroundType } from '@product/types/ui'
  import {
    CHARACTER_SIZE,
    CHARACTER_X,
    STAGE_HEIGHT,
    STAGE_WIDTH,
    laneFootY,
    laneShiftX,
    scaledSize,
  } from '../scripts/eternalDoorConstants'
  import { ETERNAL_DOOR_TEXT as TEXT } from '../scripts/eternalDoorText'

  const props = withDefaults(
    defineProps<{
      /** 走らせるキャラクターの画像(重ねる順)。空のときは代わりの絵を出す */
      characterLayers?: string[]
      /** ドアの画像(3 枠 = 設定の 2〜4 枚目。重ねる順)。空の枠はドット絵のドア。使い分けは scripts/eternalDoorSlots.ts */
      doorLayers?: string[][]
      /** プレイヤーとドアの共通サイズ(内部解像度ベース) */
      size?: number
      /** ドアのデザインで、安全なドアとハズレのドアを見分けられるようにする */
      revealByDesign?: boolean
      /** 開始時の背景 */
      background?: EternalDoorBackgroundType
      /** ゲームオーバーからの再開ごとに、別の背景へ変える */
      changeBackgroundOnGameOver?: boolean
      /** 成功・失敗のときに、既定音に加えて鳴らす mp3 のパス(空なら既定音だけ) */
      successSoundPath?: string
      failureSoundPath?: string
      /** 最高記録を GameLog に保存・読み込みする(配信画面) */
      record?: boolean
      /** 疑似リアクションで動かす(エディターのプレビュー。クリックでもリアクションになる) */
      demo?: boolean
    }>(),
    {
      characterLayers: () => [],
      doorLayers: () => [],
      size: CHARACTER_SIZE,
      revealByDesign: false,
      background: 'stadium',
      changeBackgroundOnGameOver: false,
      successSoundPath: '',
      failureSoundPath: '',
      record: false,
      demo: false,
    }
  )

  // キャラクター未選択・画像なしのときの代わりの絵(DiceBear の pixel-art。種が同じなら、いつも同じ絵)
  const fallbackUrl = getDiceBearUrl('pixel-art', 'EternalDoor')

  const { view, stageSource, react, setActive } = useEternalDoor({
    record: props.record,
    demo: props.demo,
    extraSounds: () => ({ success: props.successSoundPath, failure: props.failureSoundPath }),
  })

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
  const characterSize = computed(() => scaledSize(props.size).character)
  const characterPx = computed(() => Math.round(characterSize.value * unit.value))
  const characterStyle = computed(() => ({
    left: `${((CHARACTER_X + laneShiftX(view.value.lane)) / STAGE_WIDTH) * 100}%`,
    // 足元(下揃え)をレーンの足元に合わせる。レーンを走っている・置いているように見せる
    top: `${(laneFootY(view.value.lane) / STAGE_HEIGHT) * 100}%`,
    transform: 'translate(-50%, -100%)',
    '--u': `${unit.value}px`,
    // ゲームオーバーで、画面の外まで飛ぶ距離(内部解像度)。キャラの左端が盤面の外に出るまで
    '--out-x': String(-(CHARACTER_X + laneShiftX(view.value.lane) + characterSize.value + 40)),
    '--out-y': String(-(laneFootY(view.value.lane) + characterSize.value)),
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
  const shakeRef = ref<HTMLElement | null>(null)
  let stage: EternalDoorStage | null = null
  /** 画像で出すドアの、いまの位置(盤面から毎フレーム届く) */
  const domDoors = shallowRef<StageDoor[]>([])
  const slotImages = () => props.doorLayers.map((layers) => layers.length > 0)

  // ---- 画面に出ている間だけ動かす(音・時計・盤面)。常時マウントされていても、見えていないときは鳴らさない ----
  let visibility: IntersectionObserver | null = null
  const applyActive = (active: boolean) => {
    setActive(active)
    stage?.setRunning(active)
  }

  onMounted(() => {
    fit()
    if (areaRef.value) {
      observer = new ResizeObserver(fit)
      observer.observe(areaRef.value)
    }
    if (canvasRef.value) {
      stage = new EternalDoorStage(canvasRef.value, stageSource, (doors) => (domDoors.value = doors))
      stage.setShakeTarget(shakeRef.value)
      stage.setSize(props.size)
      stage.setDoorSlotImages(slotImages())
      stage.setRevealByDesign(props.revealByDesign)
      stage.setBackground(props.background, props.changeBackgroundOnGameOver)
    }
    if (areaRef.value && typeof IntersectionObserver !== 'undefined') {
      // 最初の通知(出ている / 出ていない)で、開始か待機かが決まる
      visibility = new IntersectionObserver((entries) => {
        const last = entries[entries.length - 1]
        if (last) applyActive(last.isIntersecting)
      })
      visibility.observe(areaRef.value)
    } else {
      applyActive(true)
    }
  })
  watch(
    () => props.size,
    (size) => stage?.setSize(size)
  )
  watch(
    () => props.revealByDesign,
    (reveal) => stage?.setRevealByDesign(reveal)
  )
  watch(
    () => [props.background, props.changeBackgroundOnGameOver] as const,
    ([background, change]) => stage?.setBackground(background, change)
  )
  watch(
    () => props.doorLayers,
    () => stage?.setDoorSlotImages(slotImages()),
    { deep: true }
  )
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
    visibility?.disconnect()
    visibility = null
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

  /* ハズレのドアに当たって、場外まで吹っ飛ぶ(左上へ回転しながら。盤面は overflow:hidden) */
  .ed-knocked {
    animation: ed-knocked 0.9s cubic-bezier(0.2, 0.6, 0.4, 1) forwards;
  }
  @keyframes ed-knocked {
    0% {
      transform: translate(0, 0) rotate(0deg);
    }
    100% {
      transform: translate(calc(var(--u) * var(--out-x)), calc(var(--u) * var(--out-y))) rotate(-900deg);
    }
  }

  /* 中央・上寄りの大きな表示 */
  .ed-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    pointer-events: none;
  }
  .ed-overlay-top {
    justify-content: flex-start;
    padding-top: 18%;
  }
  .ed-big {
    color: #fff;
    font-weight: 900;
    line-height: 1;
    letter-spacing: 0.05em;
    -webkit-text-stroke: 0.06em #1b2a52;
    paint-order: stroke fill;
    text-shadow: 0 0.06em 0 rgba(0, 0, 0, 0.55);
  }
  .ed-pass {
    color: #ffd34d;
  }
  .ed-gameover {
    color: #ff5a4d;
  }
  .ed-result {
    background: rgba(0, 0, 0, 0.65);
    color: #fff;
    text-align: center;
    line-height: 1.4;
  }
  .ed-pop {
    animation: ed-pop 0.25s ease-out;
  }
  @keyframes ed-pop {
    0% {
      transform: scale(1.8);
      opacity: 0;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
</style>
