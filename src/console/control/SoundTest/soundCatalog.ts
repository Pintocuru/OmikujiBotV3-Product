// products/src/console/control/SoundTest/soundCatalog.ts
// サウンドテストに並べる音の一覧。合成音を追加したら、ここに 1 件足すだけで画面に出る。
// 開発専用(devManifest からしか読み込まれない)ので、静的 import で構わない。
import { playNoise, playTone } from '@/common/sounds/synth/audioCore'

export type SoundGroup = 'base' | 'game' | 'ui' | 'stream'

export const SOUND_GROUP_LABELS: Record<SoundGroup, string> = {
  base: '基盤(audioCore)',
  game: 'ゲーム進行系',
  ui: 'UI 系',
  stream: '配信演出系',
}

/** 段階や長さなど、音ごとの数値パラメータ(combo の段階、charge の長さなど) */
export type SoundParam = { label: string; min: number; max: number; step: number; defaultValue: number }

export type SoundEntry = {
  key: string
  label: string
  group: SoundGroup
  /** 連打時の最小間隔の目安(ミリ秒)。連打テストの初期値に使う */
  minIntervalMs?: number
  param?: SoundParam
  /** volume は 0〜1、param は param を持つ音だけ渡される */
  play: (options: { volume: number; param: number }) => void
}

export const SOUND_CATALOG: readonly SoundEntry[] = [
  { key: 'baseSine', label: 'サイン波 440Hz', group: 'base', play: ({ volume }) => playTone({ frequency: 440, durationSeconds: 0.3, volume }) },
  {
    key: 'baseSquare',
    label: '矩形波 880Hz',
    group: 'base',
    play: ({ volume }) => playTone({ frequency: 880, durationSeconds: 0.15, volume, type: 'square' }),
  },
  {
    key: 'baseSweepUp',
    label: '上昇スイープ',
    group: 'base',
    play: ({ volume }) => playTone({ frequency: 300, endFrequency: 1200, durationSeconds: 0.3, volume, type: 'triangle' }),
  },
  {
    key: 'baseSweepDown',
    label: '下降スイープ',
    group: 'base',
    play: ({ volume }) => playTone({ frequency: 1200, endFrequency: 200, durationSeconds: 0.4, volume, type: 'sawtooth' }),
  },
  { key: 'baseNoise', label: 'ノイズ(短)', group: 'base', play: ({ volume }) => playNoise({ durationSeconds: 0.12, volume }) },
  {
    key: 'baseArpeggio',
    label: 'delaySeconds の確認(ドミソ)',
    group: 'base',
    play: ({ volume }) => {
      ;[523, 659, 784].forEach((frequency, i) =>
        playTone({ frequency, durationSeconds: 0.18, volume, type: 'triangle', delaySeconds: i * 0.12 })
      )
    },
  },
  {
    key: 'baseStep',
    label: '段階で音程が上がる(param の確認)',
    group: 'base',
    param: { label: '段階', min: 0, max: 12, step: 1, defaultValue: 0 },
    play: ({ volume, param }) => playTone({ frequency: 440 * 2 ** (param / 12), durationSeconds: 0.12, volume, type: 'square' }),
  },
]
