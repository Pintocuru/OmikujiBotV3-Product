<!-- products/src/ui/game/EternalDoor/components/EternalDoorBoard.vue -->
<!-- 画面全体の見た目。配信画面とエディターのプレビューで共通。4:3 の盤面を、はみ出さない最大の大きさで中央に置く -->
<!-- 盤面のドット絵は Excalibur(../render/EternalDoorStage.ts)。キャラクター = EternalDoorCharacter / 文字・バー = EternalDoorHud -->
<template>
  <div ref="areaRef" class="flex h-full w-full items-center justify-center overflow-hidden bg-black/0">
    <div
      class="eternal-door relative overflow-hidden"
      :class="useFontFamily(fontFamily)"
      :style="boxStyle"
      @click="onClick"
    >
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

        <EternalDoorCharacter
          :characterLayers="characterLayers"
          :characterSize="characterSize"
          :unit="unit"
          :lane="view.lane"
          :phase="view.phase"
          :runId="view.runId"
        />
      </div>

      <EternalDoorHud :view="view" :unit="unit" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useFontFamily } from '@/common/FontFamily/fontFamily'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import type { FontFamilyType } from '@/types/OmikujiData'
  import type { EternalDoorBackgroundType } from '@product/types/ui'
  import { useBoardFit } from '../composables/useBoardFit'
  import { useEternalDoor } from '../composables/useEternalDoor'
  import { useEternalDoorStage } from '../composables/useEternalDoorStage'
  import { CHARACTER_SIZE, STAGE_HEIGHT, STAGE_WIDTH, scaledSize } from '../scripts/eternalDoorConstants'
  import EternalDoorCharacter from './EternalDoorCharacter.vue'
  import EternalDoorHud from './EternalDoorHud.vue'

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
      /** 疑似リアクションで動かす(エディターのプレビュー) */
      demo?: boolean
      /** 全体設定のフォント */
      fontFamily?: FontFamilyType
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
      fontFamily: undefined,
    }
  )

  const { view, stageSource, react, setActive } = useEternalDoor({
    record: props.record,
    demo: props.demo,
    extraSounds: () => ({ success: props.successSoundPath, failure: props.failureSoundPath }),
  })

  // 盤面の大きさ(4:3 で、はみ出さない最大)。画面に出ている間だけ動かす制御は useEternalDoorStage
  const areaRef = ref<HTMLElement | null>(null)
  const { unit, boxStyle } = useBoardFit(areaRef)
  const { canvasRef, shakeRef, domDoors } = useEternalDoorStage({ props, areaRef, stageSource, setActive })

  const characterSize = computed(() => scaledSize(props.size).character)
  const characterPx = computed(() => Math.round(characterSize.value * unit.value))

  /** テストしやすいよう、画面クリックも常時リアクションとして扱う */
  const onClick = () => {
    react(['heart'])
  }
</script>

<style scoped>
  .eternal-door {
    user-select: none;
  }
</style>
