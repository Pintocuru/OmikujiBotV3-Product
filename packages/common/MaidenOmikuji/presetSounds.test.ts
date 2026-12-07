// products/packages/common/MaidenOmikuji/presetSounds.test.ts
// プリセットの soundPath が、配布レイアウト(sounds/<soundPath>)と実ファイルに一致することを検査する
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const packageDir = path.dirname(fileURLToPath(import.meta.url))
const presetPath = path.resolve(packageDir, '../../../server/presets/common/MaidenOmikuji.json')
const soundsDir = path.resolve(packageDir, 'sounds')

const collectSoundPaths = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(collectSoundPaths)
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      key === 'soundPath' && typeof entry === 'string' && entry ? [entry] : collectSoundPaths(entry)
    )
  }
  return []
}

describe('MaidenOmikuji プリセットの soundPath', () => {
  const preset = JSON.parse(fs.readFileSync(presetPath, 'utf-8'))
  const soundPaths = [...new Set(collectSoundPaths(preset))]

  it('soundPath が存在する', () => {
    expect(soundPaths.length).toBeGreaterThan(0)
  })

  it('カテゴリ名を含まない配布レイアウトのパスである', () => {
    for (const soundPath of soundPaths) {
      expect(soundPath.startsWith('MaidenOmikuji/')).toBe(true)
    }
  })

  it('参照先の音声ファイルが存在する', () => {
    for (const soundPath of soundPaths) {
      expect(fs.existsSync(path.resolve(soundsDir, soundPath))).toBe(true)
    }
  })
})
