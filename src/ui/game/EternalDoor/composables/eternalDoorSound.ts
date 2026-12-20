// products/src/ui/game/EternalDoor/composables/eternalDoorSound.ts
// ゲームの音。読み込み・再生に失敗しても、ゲームは止めない。
import { playSoundResolved } from '@/common/sounds'
import { playJump } from '@product/common/sounds/game/playJump'
import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
import { COUNTDOWN_LABELS } from '../scripts/eternalDoorConstants'
import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'

export type ExtraSounds = () => { success: string; failure: string }

export const createEternalDoorSound = (extraSounds?: ExtraSounds) => {
  /** 既定音に加えて、指定された mp3 を鳴らす */
  const playExtra = (path: string | undefined) => {
    const trimmed = path?.trim()
    if (!trimmed) return
    try {
      playSoundResolved('', trimmed)
    } catch (error) {
      console.warn('[EternalDoor] 追加の効果音を鳴らせませんでした', error)
    }
  }

  return {
    /** step = カウントダウンの何番目か(0 始まり)。最後(GO!)だけ別の音 */
    countdown: (step: number) => (step >= COUNTDOWN_LABELS.length - 1 ? playCountdownGo() : playCountdownBeep()),
    laneMove: () => playJump(),
    success: () => {
      playSoundResolved('explosion')
      playExtra(extraSounds?.().success)
    },
    failure: () => {
      playSoundResolved('fail')
      playExtra(extraSounds?.().failure)
    },
    newRecord: () => playSoundResolved('', 'core_more/applause.mp3'),
  }
}
