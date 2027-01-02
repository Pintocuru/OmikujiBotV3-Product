<!-- products/src/console/game/OshikuraChain/components/OshikuraChainCutin.vue -->
<!-- 連鎖カットイン: キャラが中央に現れ、減速しながら進行方向へ流れて消える。見た目だけで、操作も進行も止めない -->
<template>
  <div class="cutin-layer pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    <!-- key が変わると作り直すので、前のカットインは残像ごと消える -->
    <div
      v-if="shown"
      :key="shown.id"
      class="cutin"
      :class="[`cutin--${shown.direction}`, { 'cutin--rainbow': shown.rainbow }]"
    >
      <img v-for="n in TRAIL_COUNT" :key="n" :src="shown.url" alt="" class="cutin__trail" :style="trailStyle(n)" />
      <img :src="shown.url" alt="" class="cutin__body" @animationend.self="onEnd" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { getImagePath } from '@/common/AppEnv'
  import { CUTIN_CROSS_SECONDS, CUTIN_TOTAL_SECONDS, type Cutin, type CutinTier } from '../scripts/cutin'
  import { DEFAULT_GRID } from '../scripts/oshikuraChainEngine'

  const props = defineProps<{ cutin: Cutin | null }>()

  const TRAIL_COUNT = 3
  const TRAIL_STEP_SECONDS = 0.04

  // 連鎖の瞬間に待たないように、先に読み込む。読めなかった段階は、出さないだけ
  const urls = new Map<CutinTier, string>()
  for (const tier of [5, 10, 15] as const) {
    const url = getImagePath(`OshikuraChain/cutin-${tier}.webp`)
    const image = new Image()
    image.onload = () => urls.set(tier, url)
    image.src = url
  }

  const shown = ref<(Cutin & { id: number; url: string }) | null>(null)
  let nextId = 0

  watch(
    () => props.cutin,
    (cutin) => {
      const url = cutin && urls.get(cutin.tier)
      shown.value = cutin && url ? { ...cutin, id: nextId++, url } : null
    }
  )

  const onEnd = (): void => {
    shown.value = null
  }

  const trailStyle = (n: number) => ({
    animationDelay: `${n * TRAIL_STEP_SECONDS}s`,
    opacity: 0,
    '--trail-opacity': `${0.4 - n * 0.1}`,
    zIndex: -n,
  })

  const crossDuration = `${CUTIN_CROSS_SECONDS}s`
  const totalDuration = `${CUTIN_TOTAL_SECONDS}s`
  const rows = DEFAULT_GRID.rows
  const cols = DEFAULT_GRID.cols
</script>

<style scoped>
  .cutin-layer {
    container-type: size;
  }
  /* 盤面の高さ (領域に収まる大きさ) の 1.15 倍。下端に合わせる */
  .cutin {
    --size: calc(min(100cqh, 100cqw * v-bind(rows) / v-bind(cols)) * 1.15);
    position: absolute;
    bottom: 0;
    left: 0;
    width: var(--size);
    height: var(--size);
    isolation: isolate;
  }
  /* 絵は右向きが基準。左へ流れるときは反転する */
  /* 中央から出て、進行方向へ。縦長の画面で絵が領域より大きくても、逆向きにならないように下限を置く */
  .cutin--right,
  .cutin--left {
    --from: calc((100cqw - var(--size)) / 2);
    --travel: max(calc((100cqw - var(--size)) / 2), 10cqw);
  }
  .cutin--right {
    --to: calc(var(--from) + var(--travel));
    --flip: 1;
  }
  .cutin--left {
    --to: calc(var(--from) - var(--travel));
    --flip: -1;
  }
  .cutin img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: bottom;
  }
  .cutin__body {
    animation: cutin-body v-bind(totalDuration) linear both;
  }
  .cutin__trail {
    animation: cutin-trail v-bind(crossDuration) linear both;
  }
  .cutin--rainbow .cutin__body {
    animation:
      cutin-body v-bind(totalDuration) linear both,
      cutin-glow v-bind(totalDuration) linear both;
  }
  .cutin--rainbow .cutin__trail {
    animation:
      cutin-trail v-bind(crossDuration) linear both,
      cutin-hue v-bind(crossDuration) linear both;
  }
  /* 33.333% = 移動の終わり (0.5 / 1.5 秒)。そこで 50% 透明にして、1 秒で消す */
  @keyframes cutin-body {
    0% {
      transform: translateX(var(--from)) scaleX(var(--flip));
      opacity: 1;
      animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); /* 減速 */
    }
    33.333% {
      transform: translateX(var(--to)) scaleX(var(--flip));
      opacity: 1;
    }
    33.334% {
      transform: translateX(var(--to)) scaleX(var(--flip));
      opacity: 0.5;
    }
    100% {
      transform: translateX(var(--to)) scaleX(var(--flip));
      opacity: 0;
    }
  }
  @keyframes cutin-trail {
    0% {
      transform: translateX(var(--from)) scaleX(var(--flip));
      opacity: var(--trail-opacity);
      animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); /* 減速 */
    }
    80% {
      opacity: var(--trail-opacity);
    }
    100% {
      transform: translateX(var(--to)) scaleX(var(--flip));
      opacity: 0;
    }
  }
  /* 本体は色を変えず、輪郭の光だけを虹色にする */
  @keyframes cutin-glow {
    0% {
      filter: drop-shadow(0 0 14px #ff4d6d);
    }
    25% {
      filter: drop-shadow(0 0 14px #ffd84a);
    }
    50% {
      filter: drop-shadow(0 0 14px #4ade80);
    }
    75% {
      filter: drop-shadow(0 0 14px #38bdf8);
    }
    100% {
      filter: drop-shadow(0 0 14px #c084fc);
    }
  }
  @keyframes cutin-hue {
    from {
      filter: sepia(0.6) saturate(3) hue-rotate(0deg);
    }
    to {
      filter: sepia(0.6) saturate(3) hue-rotate(360deg);
    }
  }
</style>
