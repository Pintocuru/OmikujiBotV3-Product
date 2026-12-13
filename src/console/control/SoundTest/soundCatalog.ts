// products/src/console/control/SoundTest/soundCatalog.ts
// サウンドテストに並べる音の一覧。合成音を追加したら、ここに 1 件足すだけで画面に出る。
// 開発専用(devManifest からしか読み込まれない)ので、静的 import で構わない。
import { playNoise, playTone } from '@product/common/sounds/audioCore'
import { playJump } from '@product/common/sounds/game/playJump'
import { playDrop } from '@product/common/sounds/game/playDrop'
import { playPowerUp } from '@product/common/sounds/game/playPowerUp'
import { playDrumRoll } from '@product/common/sounds/game/playDrumRoll'
import { playSiren } from '@product/common/sounds/game/playSiren'
import { playCharge } from '@product/common/sounds/game/playCharge'
import { playRelease } from '@product/common/sounds/game/playRelease'
import { playShield } from '@product/common/sounds/game/playShield'
import { playHeal } from '@product/common/sounds/game/playHeal'
import { playMagic } from '@product/common/sounds/game/playMagic'
import { playCoin } from '@product/common/sounds/game/playCoin'
import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'
import { playLevelUp } from '@product/common/sounds/game/playLevelUp'
import { playStartJingle } from '@product/common/sounds/game/playStartJingle'
import { playTick } from '@product/common/sounds/game/playTick'
import { playTimeUp } from '@product/common/sounds/game/playTimeUp'
import { playSoundFile } from '@product/common/sounds/soundFile'
import { SOUND_FILE_DEFS, type SoundFileKey } from '@product/common/sounds/soundFileDefs'
import { createScaleStepper, playRisingScale } from '@product/common/sounds/scale'
import { playJan } from '@product/common/sounds/stream/playJan'
import { playConfirm } from '@product/common/sounds/stream/playConfirm'
import { playPikopiko } from '@product/common/sounds/stream/playPikopiko'
import { playExplosionSmall } from '@product/common/sounds/stream/playExplosionSmall'
import { playExplosionBig } from '@product/common/sounds/stream/playExplosionBig'

export type SoundGroup = 'base' | 'game' | 'ui' | 'stream' | 'file'

export const SOUND_GROUP_LABELS: Record<SoundGroup, string> = {
  base: '基盤(audioCore)',
  game: 'ゲーム進行系',
  ui: 'UI 系',
  stream: '配信演出系',
  file: '素材ファイル(mp3)',
}

/** 段階や長さなど、音ごとの数値パラメータ(音程の段階、charge の長さなど) */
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

/**
 * mp3 などの素材ファイルを、カタログに 1 件足すための部品。file は sounds/ からの相対パス(例: 'core/cute.mp3')。
 * 画面の音量スライダーは、合成音と同じく絶対値(0〜1)としてそのまま渡す
 */
export const fileSound = (entry: { key: string; label: string; file: string; minIntervalMs?: number }): SoundEntry => ({
  key: entry.key,
  label: entry.label,
  group: 'file',
  minIntervalMs: entry.minIntervalMs,
  play: ({ volume }) => playSoundFile(entry.file, { volume }),
})

/** soundFileDefs.ts の素材を全部並べる(ゲームが使う素材は、そこに足すだけでここに出る)。標準音量は、スライダーで合わせて聞き比べる */
const FILE_SOUNDS: readonly SoundEntry[] = (Object.keys(SOUND_FILE_DEFS) as SoundFileKey[]).map((key) =>
  fileSound({
    key,
    label: `${key}(mp3・標準音量 ${SOUND_FILE_DEFS[key].volume})`,
    file: SOUND_FILE_DEFS[key].file,
  })
)

export const SOUND_CATALOG: readonly SoundEntry[] = [
  {
    key: 'baseSine',
    label: 'サイン波 440Hz',
    group: 'base',
    play: ({ volume }) => playTone({ frequency: 440, durationSeconds: 0.3, volume }),
  },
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
    play: ({ volume }) =>
      playTone({ frequency: 300, endFrequency: 1200, durationSeconds: 0.3, volume, type: 'triangle' }),
  },
  {
    key: 'baseSweepDown',
    label: '下降スイープ',
    group: 'base',
    play: ({ volume }) =>
      playTone({ frequency: 1200, endFrequency: 200, durationSeconds: 0.4, volume, type: 'sawtooth' }),
  },
  {
    key: 'baseNoise',
    label: 'ノイズ(短)',
    group: 'base',
    play: ({ volume }) => playNoise({ durationSeconds: 0.12, volume }),
  },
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
    play: ({ volume, param }) =>
      playTone({ frequency: 440 * 2 ** (param / 12), durationSeconds: 0.12, volume, type: 'square' }),
  },
  {
    key: 'baseRisingScale',
    label: 'playRisingScale(0.5秒ごとに1音ずつ上げる・8音)',
    group: 'base',
    param: { label: '間隔(秒)', min: 0.1, max: 1, step: 0.05, defaultValue: 0.5 },
    play: ({ volume, param }) => playRisingScale(8, { volume, intervalSeconds: param }),
  },
  {
    key: 'baseScaleStepper',
    label: 'createScaleStepper(押すたびに1音上がる・リセットは再読込)',
    group: 'base',
    play: (() => {
      const stepper = createScaleStepper({ maxDegree: 14 })
      return ({ volume }: { volume: number }) => {
        if (stepper.degree >= 14) stepper.reset()
        stepper.next({ volume })
      }
    })(),
  },
  {
    key: 'countdownBeep',
    label: 'countdownBeep(3・2・1)',
    group: 'game',
    play: ({ volume }) => playCountdownBeep({ volume }),
  },
  { key: 'countdownGo', label: 'countdownGo(GO!)', group: 'game', play: ({ volume }) => playCountdownGo({ volume }) },
  {
    key: 'tick',
    label: 'tick(カチカチ)',
    group: 'game',
    minIntervalMs: 50,
    play: ({ volume }) => playTick({ volume }),
  },
  { key: 'timeUp', label: 'timeUp(時間切れ)', group: 'game', play: ({ volume }) => playTimeUp({ volume }) },
  {
    key: 'startJingle',
    label: 'startJingle(ゲーム開始)',
    group: 'game',
    play: ({ volume }) => playStartJingle({ volume }),
  },
  { key: 'levelUp', label: 'levelUp(レベルアップ)', group: 'game', play: ({ volume }) => playLevelUp({ volume }) },
  { key: 'coin', label: 'coin(得点加算)', group: 'game', play: ({ volume }) => playCoin({ volume }) },
  { key: 'powerUp', label: 'powerUp(パワーアップ)', group: 'game', play: ({ volume }) => playPowerUp({ volume }) },
  { key: 'jump', label: 'jump(ジャンプ)', group: 'game', play: ({ volume }) => playJump({ volume }) },
  { key: 'drop', label: 'drop(落下)', group: 'game', play: ({ volume }) => playDrop({ volume }) },
  {
    key: 'drumRoll',
    label: 'drumRoll(ドラムロール)',
    group: 'game',
    param: { label: '秒', min: 0.2, max: 10, step: 0.1, defaultValue: 1.5 },
    play: ({ volume, param }) => playDrumRoll({ volume, durationSeconds: param }),
  },
  {
    key: 'siren',
    label: 'siren(サイレン)',
    group: 'game',
    param: { label: '秒', min: 0.6, max: 10, step: 0.1, defaultValue: 3 },
    play: ({ volume, param }) => playSiren({ volume, durationSeconds: param }),
  },
  {
    key: 'charge',
    label: 'charge(チャージ)',
    group: 'game',
    param: { label: '秒', min: 0.1, max: 10, step: 0.1, defaultValue: 1 },
    play: ({ volume, param }) => playCharge({ volume, durationSeconds: param }),
  },
  { key: 'release', label: 'release(解放)', group: 'game', play: ({ volume }) => playRelease({ volume }) },
  { key: 'shield', label: 'shield(防御)', group: 'game', play: ({ volume }) => playShield({ volume }) },
  { key: 'heal', label: 'heal(回復)', group: 'game', play: ({ volume }) => playHeal({ volume }) },
  { key: 'magic', label: 'magic(魔法)', group: 'game', play: ({ volume }) => playMagic({ volume }) },
  { key: 'jan', label: 'jan(ジャーン)', group: 'stream', play: ({ volume }) => playJan({ volume }) },
  { key: 'confirm', label: 'confirm(決定)', group: 'ui', play: ({ volume }) => playConfirm({ volume }) },
  {
    key: 'pikopiko',
    label: 'pikopiko(電子音の連打)',
    group: 'stream',
    param: { label: '回数', min: 1, max: 30, step: 1, defaultValue: 6 },
    play: ({ volume, param }) => playPikopiko({ volume, count: param }),
  },
  {
    key: 'explosionSmall',
    label: 'explosionSmall(小爆発)',
    group: 'stream',
    play: ({ volume }) => playExplosionSmall({ volume }),
  },
  {
    key: 'explosionBig',
    label: 'explosionBig(大爆発)',
    group: 'stream',
    play: ({ volume }) => playExplosionBig({ volume }),
  },
  ...FILE_SOUNDS,
]
