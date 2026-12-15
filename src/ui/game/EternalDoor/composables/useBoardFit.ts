// products/src/ui/game/EternalDoor/composables/useBoardFit.ts
// 盤面の大きさ(4:3 で、はみ出さない最大)と、内部解像度 → 画面 px の換算。
import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { STAGE_HEIGHT, STAGE_WIDTH } from '../scripts/eternalDoorConstants'

/** areaRef = 盤面を置く領域。その大きさに合わせて、盤面を中央に最大化する */
export const useBoardFit = (areaRef: Ref<HTMLElement | null>) => {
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

  onMounted(() => {
    fit()
    if (areaRef.value) {
      observer = new ResizeObserver(fit)
      observer.observe(areaRef.value)
    }
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  /** 内部解像度 1px あたりの、画面上の px */
  const unit = computed(() => boxHeight.value / STAGE_HEIGHT)
  const px = (internal: number) => `${(internal * unit.value).toFixed(2)}px`
  const boxStyle = computed(() => ({ width: `${boxWidth.value}px`, height: `${boxHeight.value}px` }))

  return { unit, px, boxStyle }
}
