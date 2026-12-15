// products/src/ui/game/EternalDoor/composables/useEternalDoorStage.ts
// 盤面(Excalibur の EternalDoorStage)の生成・設定の反映・片付けと、「画面に出ている間だけ動かす」制御。
import { onBeforeUnmount, onMounted, ref, shallowRef, watch, type Ref } from 'vue'
import type { EternalDoorBackgroundType } from '@product/types/ui'
import { EternalDoorStage, type EternalDoorStageSource, type StageDoor } from '../render/EternalDoorStage'

export type EternalDoorStageProps = Readonly<{
  size: number
  revealByDesign: boolean
  background: EternalDoorBackgroundType
  changeBackgroundOnGameOver: boolean
  doorLayers: string[][]
}>

export const useEternalDoorStage = (params: {
  props: EternalDoorStageProps
  /** 盤面を置く領域(画面に出ているかの判定に使う) */
  areaRef: Ref<HTMLElement | null>
  stageSource: EternalDoorStageSource
  /** 画面に出たら true / 出なくなったら false(音・時計も止める側) */
  setActive: (active: boolean) => void
}) => {
  const { props, areaRef, stageSource, setActive } = params
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const shakeRef = ref<HTMLElement | null>(null)
  /** 画像で出すドアの、いまの位置(盤面から毎フレーム届く) */
  const domDoors = shallowRef<StageDoor[]>([])
  let stage: EternalDoorStage | null = null
  let visibility: IntersectionObserver | null = null

  const slotImages = () => props.doorLayers.map((layers) => layers.length > 0)

  // 画面に出ている間だけ動かす(音・時計・盤面)。常時マウントされていても、見えていないときは鳴らさない
  const applyActive = (active: boolean) => {
    setActive(active)
    stage?.setRunning(active)
  }

  onMounted(() => {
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
    visibility?.disconnect()
    visibility = null
    stage?.dispose()
    stage = null
  })

  return { canvasRef, shakeRef, domDoors }
}
