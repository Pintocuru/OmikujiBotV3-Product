<!-- products/src/ui/game/EternalDoor/components/EternalDoorCharacter.vue -->
<!-- 走るキャラクター。レーン移動は瞬間移動(transition なし)、走っている間は上下に弾む。ゲームオーバーは場外まで吹っ飛ぶ -->
<template>
  <div class="absolute" :style="style">
    <div class="ed-character" :class="phase === 'gameOver' ? 'ed-knocked' : 'ed-running'" :key="runId">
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
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import { getDiceBearUrl } from '@/common/DiceBear/getDiceBearUrl'
  import { CHARACTER_X, STAGE_HEIGHT, STAGE_WIDTH, laneFootY, laneShiftX } from '../scripts/eternalDoorConstants'
  import type { GameState } from '../scripts/eternalDoorEngine'

  const props = defineProps<{
    /** 走らせるキャラクターの画像(重ねる順)。空のときは代わりの絵を出す */
    characterLayers: string[]
    /** キャラクターの大きさ(内部解像度ベース) */
    characterSize: number
    /** 内部解像度 1px あたりの、画面上の px */
    unit: number
    lane: number
    phase: GameState['phase']
    /** 1 プレイごとに変わる値(ゲームオーバーの吹っ飛びを、再開で最初からやり直すため) */
    runId: number
  }>()

  // キャラクター未選択・画像なしのときの代わりの絵(DiceBear の pixel-art。種が同じなら、いつも同じ絵)
  const fallbackUrl = getDiceBearUrl('pixel-art', 'EternalDoor')

  const characterPx = computed(() => Math.round(props.characterSize * props.unit))
  const style = computed(() => ({
    left: `${((CHARACTER_X + laneShiftX(props.lane)) / STAGE_WIDTH) * 100}%`,
    // 足元(下揃え)をレーンの足元に合わせる。レーンを走っている・置いているように見せる
    top: `${(laneFootY(props.lane) / STAGE_HEIGHT) * 100}%`,
    transform: 'translate(-50%, -100%)',
    '--u': `${props.unit}px`,
    // ゲームオーバーで、画面の外まで飛ぶ距離(内部解像度)。キャラの左端が盤面の外に出るまで
    '--out-x': String(-(CHARACTER_X + laneShiftX(props.lane) + props.characterSize + 40)),
    '--out-y': String(-(laneFootY(props.lane) + props.characterSize)),
  }))
</script>

<style scoped>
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
</style>
