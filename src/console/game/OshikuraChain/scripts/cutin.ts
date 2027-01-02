// products/src/console/game/OshikuraChain/scripts/cutin.ts
// 連鎖カットインの判定 (いつ出すか・向き・絵の段階)。描画は components/OshikuraChainCutin.vue
import type { OshikuraChainEvent } from './oshikuraChainEngine'

/** カットインを出し始める連鎖数 */
export const CUTIN_MIN_CHAIN = 5
/** 虹フェードになる連鎖数 */
export const CUTIN_RAINBOW_CHAIN = 15
/** 画面下を横切る秒 */
export const CUTIN_CROSS_SECONDS = 0.5
/** 横切り終えたあと、半透明から消えるまでの秒 */
export const CUTIN_FADE_SECONDS = 1
export const CUTIN_TOTAL_SECONDS = CUTIN_CROSS_SECONDS + CUTIN_FADE_SECONDS

export type CutinTier = 5 | 10 | 15
export type CutinDirection = 'left' | 'right'
export type Cutin = { chain: number; tier: CutinTier; direction: CutinDirection; rainbow: boolean }

export const cutinTierOf = (chain: number): CutinTier | null =>
  chain >= 15 ? 15 : chain >= 10 ? 10 : chain >= CUTIN_MIN_CHAIN ? 5 : null

/** 横押しは押した向き。縦押しは主人公が左半分 (真ん中の列を含む) なら右へ、右半分なら左へ */
export const cutinDirectionOf = (pushDx: number, heroCol: number, cols: number): CutinDirection => {
  if (pushDx !== 0) return pushDx > 0 ? 'right' : 'left'
  return heroCol * 2 <= cols - 1 ? 'right' : 'left'
}

/**
 * まとめて受け取ったイベントから、出すカットインを決める (なければ null)。
 * 得点のたびに連鎖は 1 増えるので、最後の得点を使う。一度に複数増えても、出すのは 1 回だけ
 */
export const cutinOf = (events: readonly OshikuraChainEvent[], cols: number): Cutin | null => {
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i]
    if (e.type !== 'score') continue
    const tier = cutinTierOf(e.chain)
    if (tier === null) continue
    return {
      chain: e.chain,
      tier,
      direction: cutinDirectionOf(e.pushDx, e.heroCol, cols),
      rainbow: e.chain >= CUTIN_RAINBOW_CHAIN,
    }
  }
  return null
}
