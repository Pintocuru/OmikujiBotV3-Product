<!-- products/src/ui/game/EternalDoor/components/EternalDoorBoard.vue -->
<!-- 画面全体の見た目。配信画面とエディターのプレビューで共通。4:3 の盤面を、はみ出さない最大の大きさで中央に置く -->
<!-- 盤面のドット絵は Excalibur(../render/EternalDoorStage.ts)。キャラクター = EternalDoorCharacter / 文字・バー = EternalDoorHud -->
<template>
  <div ref="areaRef" class="flex h-full w-full items-center justify-center overflow-hidden bg-black/0">
    <div
      class="eternal-door relative overflow-hidden"
      :style="[boxStyle, resolveFontFamilyStyle(fontFamily)]"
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

      <EternalDoorHud :view="view" :progressSource="progressSource" :unit="unit" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import type { FontFamilyType } from '@/types/OmikujiData'
  import type { RecentCommentsManager } from '@/generator/stores/RecentComments/RecentCommentsManager'
  import { EternalDoorSchema, type EternalDoorType } from '@product/types/ui'
  import { useBoardFit } from '../composables/useBoardFit'
  import { useEternalDoor } from '../composables/useEternalDoor'
  import { useEternalDoorStage } from '../composables/useEternalDoorStage'
  import { STAGE_HEIGHT, STAGE_WIDTH, scaledSize } from '../scripts/eternalDoorConstants'
  import EternalDoorCharacter from './EternalDoorCharacter.vue'
  import EternalDoorHud from './EternalDoorHud.vue'

  const props = withDefaults(
    defineProps<{
      /** 走らせるキャラクターの画像(重ねる順)。空のときは代わりの絵を出す */
      characterLayers?: string[]
      /** ドアの画像(3 枠 = 設定の 2〜4 枚目。重ねる順)。空の枠はドット絵のドア。使い分けは scripts/eternalDoorSlots.ts */
      doorLayers?: string[][]
      /** 設定(size・revealByDesign・background・changeBackgroundOnGameOver・各効果音のパス)。スキーマで解決済みのもの */
      settings?: EternalDoorType
      /** 最高記録を GameLog に保存・読み込みする(配信画面) */
      record?: boolean
      /** 疑似リアクションで動かす(エディターのプレビュー) */
      demo?: boolean
      /** 全体設定のフォント */
      fontFamily?: FontFamilyType
      /** 新着コメントの受け皿(配信画面)。コメントもリアクションと同じ押下として扱う */
      commentSource?: Pick<RecentCommentsManager, 'subscribeNew'>
    }>(),
    {
      characterLayers: () => [],
      doorLayers: () => [],
      settings: () => EternalDoorSchema.parse({}),
      record: false,
      demo: false,
      fontFamily: undefined,
      commentSource: undefined,
    }
  )

  const { view, progressSource, stageSource, react, setActive } = useEternalDoor({
    record: props.record,
    demo: props.demo,
    commentSource: props.commentSource,
    extraSounds: () => ({ success: props.settings.successSoundPath, failure: props.settings.failureSoundPath }),
  })

  // 盤面の大きさ(4:3 で、はみ出さない最大)。画面に出ている間だけ動かす制御は useEternalDoorStage
  const areaRef = ref<HTMLElement | null>(null)
  const { unit, boxStyle } = useBoardFit(areaRef)
  const { canvasRef, shakeRef, domDoors } = useEternalDoorStage({ props, areaRef, stageSource, setActive })

  const characterSize = computed(() => scaledSize(props.settings.size).character)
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
