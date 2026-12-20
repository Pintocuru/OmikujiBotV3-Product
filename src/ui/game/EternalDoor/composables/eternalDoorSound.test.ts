// products/src/ui/game/EternalDoor/composables/eternalDoorSound.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { playSoundResolved } from '@/common/sounds'
import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'
import { COUNTDOWN_LABELS } from '../scripts/eternalDoorConstants'
import { createEternalDoorSound } from './eternalDoorSound'

vi.mock('@/common/sounds', () => ({
  playSoundResolved: vi.fn(),
}))

vi.mock('@product/common/sounds/game/playJump', () => ({
  playJump: vi.fn(),
}))

vi.mock('@product/common/sounds/game/playCountdownBeep', () => ({
  playCountdownBeep: vi.fn(),
}))

vi.mock('@product/common/sounds/game/playCountdownGo', () => ({
  playCountdownGo: vi.fn(),
}))

describe('createEternalDoorSound', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('カウントダウンは最後のステップだけ GO の音になる', () => {
    const sound = createEternalDoorSound()
    COUNTDOWN_LABELS.forEach((_, step) => sound.countdown(step))

    expect(playCountdownBeep).toHaveBeenCalledTimes(COUNTDOWN_LABELS.length - 1)
    expect(playCountdownGo).toHaveBeenCalledTimes(1)
  })

  it('新記録では sounds/ を付けずに applause の相対パスを渡す', () => {
    createEternalDoorSound().newRecord()

    expect(playSoundResolved).toHaveBeenCalledWith('', 'core_more/applause.mp3')
  })
})
