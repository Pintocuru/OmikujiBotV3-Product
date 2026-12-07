// products/src/ui/user/UserBoard/composables/useAutoScroll.ts
import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'

// はみ出すランキングだけを、上から下・下から上へゆっくり往復させる
// scrollTop はブラウザ側で整数化されるため、1px 未満の刻みを scrollTop の読み書きで積むと 0 に戻り続けて動かない。
// 位置は JS 側で小数で積算し、scrollTop へ代入する (表示は整数化されても、位置は進む)
const SCROLL_STEP = 0.45
const TICK_MS = 30
const TOP_PAUSE_MS = 10000
const BOTTOM_PAUSE_MS = 2000
const SCROLL_AREA_SELECTOR = '[data-team-scroll]'

export const useAutoScroll = (root: Ref<HTMLElement | null>) => {
  let timer: ReturnType<typeof setInterval> | undefined
  const positions = new Map<HTMLElement, number>()

  const getAreas = () => root.value?.querySelectorAll<HTMLElement>(SCROLL_AREA_SELECTOR) ?? []

  // スクロール範囲は実メンバー行の末尾まで。プレースホルダ行 (limit に足りない分の高さ確保) は
  // スクロール対象にしない (メンバーが少ないチームが、空の行を延々とスクロールしないようにする)
  const getMaxScroll = (area: HTMLElement) => {
    const realRows = area.querySelectorAll<HTMLElement>('[data-real-row]')
    const lastRealRow = realRows[realRows.length - 1]
    const inner = area.firstElementChild
    const realHeight =
      lastRealRow && inner ? lastRealRow.getBoundingClientRect().bottom - inner.getBoundingClientRect().top : 0
    return Math.max(0, realHeight - area.clientHeight)
  }

  const setPosition = (area: HTMLElement, pos: number) => {
    positions.set(area, pos)
    area.scrollTop = pos
  }

  const startPause = (area: HTMLElement, now: number, ms: number, mode: 'topPause' | 'bottomPause') => {
    area.dataset.scrollMode = mode
    area.dataset.pauseUntil = String(now + ms)
  }

  const tickArea = (area: HTMLElement, now: number) => {
    const maxScroll = getMaxScroll(area)
    if (maxScroll <= 1) {
      setPosition(area, 0)
      delete area.dataset.scrollMode
      return
    }

    const current = positions.get(area) ?? area.scrollTop
    switch (area.dataset.scrollMode) {
      case undefined:
        return startPause(area, now, TOP_PAUSE_MS, 'topPause')
      case 'topPause':
        if (now >= Number(area.dataset.pauseUntil)) area.dataset.scrollMode = 'down'
        return
      case 'down': {
        const pos = Math.min(current + SCROLL_STEP, maxScroll)
        setPosition(area, pos)
        if (pos >= maxScroll) startPause(area, now, BOTTOM_PAUSE_MS, 'bottomPause')
        return
      }
      case 'bottomPause':
        if (now >= Number(area.dataset.pauseUntil)) area.dataset.scrollMode = 'up'
        return
      default: {
        const pos = Math.max(current - SCROLL_STEP, 0)
        setPosition(area, pos)
        if (pos <= 0) startPause(area, now, TOP_PAUSE_MS, 'topPause')
      }
    }
  }

  // 表示チーム数や limit が変わったら、DOM 更新後に位置とモードを初期化する
  const reset = async () => {
    await nextTick()
    getAreas().forEach((area) => {
      setPosition(area, 0)
      delete area.dataset.scrollMode
      delete area.dataset.pauseUntil
    })
  }

  onMounted(() => {
    timer = setInterval(() => {
      const now = Date.now()
      getAreas().forEach((area) => tickArea(area, now))
    }, TICK_MS)
  })

  onBeforeUnmount(() => {
    if (timer !== undefined) clearInterval(timer)
  })

  return { reset }
}
