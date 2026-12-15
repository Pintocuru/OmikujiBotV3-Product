<!-- products/src/ui/game/EternalDoor/components/EternalDoorHud.vue -->
<!-- 盤面の上に重ねる文字・バー(カウントダウン・通過・ゲームオーバー・進捗バー・突破数・遊び方)。揺らさない。盤面(position: relative)の直下に置く -->
<template>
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
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { EternalDoorView } from '../composables/useEternalDoor'
  import { ETERNAL_DOOR_TEXT as TEXT } from '../scripts/eternalDoorText'

  const props = defineProps<{
    view: EternalDoorView
    /** 内部解像度 1px あたりの、画面上の px */
    unit: number
  }>()

  const px = (internal: number) => `${(internal * props.unit).toFixed(2)}px`

  const chipStyle = computed(() => ({
    fontSize: px(8),
    padding: `${px(1)} ${px(4)}`,
    borderRadius: px(2),
  }))
  const progressStyle = computed(() => ({ left: px(6), right: px(6), top: px(5), gap: px(4) }))
  const barStyle = computed(() => ({ height: px(7), flex: '1 1 0%', borderWidth: px(1) }))
  const scoreStyle = computed(() => ({ left: px(6), top: px(18), gap: px(4) }))
  const howToStyle = computed(() => ({ left: px(6), bottom: px(3) }))
</script>

<style scoped>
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
