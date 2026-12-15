<!-- products/src/ui/game/EternalDoor/components/EternalDoorHud.vue -->
<!-- 盤面の上に重ねる文字・バー(カウントダウン・通過・ゲームオーバー・進捗バー・突破数・遊び方)。揺らさない。盤面(position: relative)の直下に置く -->
<template>
  <!-- 開始カウントダウン(3 2 1 GO!)。ラベルが変わるたびに作り直して、ポンと出す -->
  <div v-if="view.countdownLabel" class="ed-overlay">
    <span :key="view.countdownLabel" class="ed-pop ed-big" :style="{ fontSize: px(56) }">{{
      view.countdownLabel
    }}</span>
  </div>

  <!-- 通過時の「N枚通過!」(大きく、上寄り) -->
  <div v-if="view.passLabel && view.phase === 'running'" class="ed-overlay ed-overlay-top">
    <span class="ed-pop ed-big ed-pass" :style="{ fontSize: px(48) }">突破!!</span>
    <span :key="view.passLabel" class="ed-pop ed-big ed-pass flex gap-2 pt-3" :style="{ fontSize: px(36) }"
      ><Flag :size="iconSize(36)" :stroke-width="3" />{{ view.passLabel }}</span
    >
  </div>

  <!-- ゲームオーバー(中央)+ リザルト -->
  <div v-if="view.phase === 'gameOver'" class="ed-overlay ed-over" :style="{ gap: px(6) }">
    <span class="ed-pop ed-big ed-gameover" :style="{ fontSize: px(40) }">{{ TEXT.gameOver }}</span>
    <div class="ed-result" :style="{ fontSize: px(14), padding: `${px(4)} ${px(10)}`, borderRadius: px(3) }">
      <div class="ed-stat pr-4"><Flag :size="iconSize(14)" :stroke-width="3" />{{ view.cleared }}</div>
      <div class="ed-stat"><Trophy :size="iconSize(14)" :stroke-width="3" />{{ view.best }}</div>
    </div>
    <span v-if="view.newRecord" class="ed-new-record ed-pop" :style="{ fontSize: px(20), marginTop: px(4) }">NEW RECORD!!</span>
  </div>

  <!-- ドアまでの進捗バー(必須) -->
  <div class="absolute flex items-center" :style="progressStyle">
    <span class="ed-chip ed-stat" :style="chipStyle"><Footprints :size="iconSize(9)" :stroke-width="3" /></span>
    <div class="ed-bar" :style="barStyle">
      <div class="ed-bar-fill" :style="{ width: `${Math.min(100, view.progress * 100)}%` }" />
    </div>
  </div>

  <!-- 現在の突破数と最高記録 -->
  <div class="absolute flex" :style="scoreStyle">
    <span class="ed-chip ed-stat" :style="chipStyle"
      ><Flag :size="iconSize(9)" :stroke-width="3" />{{ view.cleared }}</span
    >
    <span class="ed-chip ed-stat" :style="chipStyle"
      ><Trophy :size="iconSize(9)" :stroke-width="3" />{{ view.best }}</span
    >
  </div>

  <!-- 遊び方(常時、小さく) -->
  <div class="absolute" :style="howToStyle">
    <span class="ed-chip ed-stat" :style="chipStyle">
      <Heart :size="iconSize(9)" :stroke-width="3" />{{ TEXT.howTo }}
    </span>
  </div>

  <!-- 直近 10 ゲームの記録(右端。新しい順に上から) -->
  <div class="absolute flex flex-col items-end" :style="historyStyle">
    <span
      v-for="(item, i) in view.history"
      :key="`${item.createdAt}-${i}`"
      class="ed-chip ed-stat"
      :style="{ ...chipStyle, opacity: 1 - i * 0.055 }"
    >
      <Flag :size="iconSize(9)" :stroke-width="3" />{{ item.cleared }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { ArrowRight, Check, Footprints, Flag, Heart, Lightbulb, Trophy, X } from '@lucide/vue'
  import type { EternalDoorView } from '../composables/useEternalDoor'
  import { ETERNAL_DOOR_TEXT as TEXT } from '../scripts/eternalDoorText'

  const props = defineProps<{
    view: EternalDoorView
    /** 内部解像度 1px あたりの、画面上の px */
    unit: number
  }>()

  const px = (internal: number) => `${(internal * props.unit).toFixed(2)}px`
  /** Lucide アイコンの大きさ(内部解像度 → 画面 px の数値) */
  const iconSize = (internal: number) => Math.max(6, Math.round(internal * props.unit * 100) / 100)

  const chipStyle = computed(() => ({
    fontSize: px(8),
    padding: `${px(1)} ${px(4)}`,
    borderRadius: px(2),
  }))
  const progressStyle = computed(() => ({ left: px(6), right: px(6), top: px(5), gap: px(4) }))
  const barStyle = computed(() => ({ height: px(7), flex: '1 1 0%', borderWidth: px(1) }))
  const scoreStyle = computed(() => ({ left: px(6), top: px(18), gap: px(4) }))
  const howToStyle = computed(() => ({ left: px(6), bottom: px(3) }))
  // 右端。進捗バー(top: 5)・スコア(top: 18)の下から並べる
  const historyStyle = computed(() => ({ right: px(4), top: px(34), gap: px(2) }))
</script>

<style scoped>
  .ed-chip {
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    line-height: 1.2;
    white-space: nowrap;
  }
  .ed-stat {
    display: inline-flex;
    align-items: center;
    gap: 0.25em;
  }
  .ed-ok {
    color: #8dff9c;
  }
  .ed-ng {
    color: #ff8a80;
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
  .ed-new-record {
    color: #ffe36a;
    font-weight: 900;
    letter-spacing: 0.04em;
    -webkit-text-stroke: 0.04em #6b3f00;
    paint-order: stroke fill;
    text-shadow: 0 0.08em 0 rgba(0, 0, 0, 0.65);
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
