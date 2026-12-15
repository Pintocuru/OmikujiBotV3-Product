// products/src/ui/game/EternalDoor/composables/eternalDoorSound.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { playSoundResolved } from '@/common/sounds'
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

  it('新記録では sounds/ を付けずに applause の相対パスを渡す', () => {
    createEternalDoorSound().newRecord()

    expect(playSoundResolved).toHaveBeenCalledWith('', 'core/applause.mp3')
  })
})
