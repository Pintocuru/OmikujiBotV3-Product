// products/src/ui/game/EternalDoor/composables/eternalDoorSound.ts
// ゲームの音。読み込み・再生に失敗しても、ゲームは止めない。
import { playSoundResolved } from '@/common/sounds'
import { getSoundPath } from '@/common/AppEnv'
import { playJump } from '@product/common/sounds/game/playJump'
import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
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
    countdown: (label: string) => (label === 'GO!' ? playCountdownGo() : playCountdownBeep()),
    laneMove: () => playJump(),
    success: () => {
      playSoundResolved('explosion')
      playExtra(extraSounds?.().success)
    },
    failure: () => {
      playSoundResolved('fail')
      playExtra(extraSounds?.().failure)
    },
    newRecord: () => playSoundResolved('', getSoundPath('core/applause.mp3')),
  }
}
