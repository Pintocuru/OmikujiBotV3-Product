// products/src/console/game/OshikuraChain/render/stageSounds.test.ts
import { describe, expect, it } from 'vitest'
import { SOUND_FILE_DEFS } from '@product/common/sounds/soundFileDefs'
import { SOUND_SOURCES, soundFileOf, type SoundKey } from './stageSounds'

describe('stageSounds', () => {
  it('すべてのキーが、soundFileDefs の素材を指している', () => {
    for (const key of Object.keys(SOUND_SOURCES) as SoundKey[]) {
      expect(SOUND_FILE_DEFS[SOUND_SOURCES[key].sound]).toBeDefined()
      expect(soundFileOf(key).file).toBe(SOUND_FILE_DEFS[SOUND_SOURCES[key].sound].file)
    }
  })

  it('volume を書いたキーだけ、標準音量の代わりにそれを使う', () => {
    expect(soundFileOf('remove').volume).toBe(0.6)
    expect(soundFileOf('wordBlast').volume).toBe(SOUND_FILE_DEFS.explosion.volume)
  })
})
