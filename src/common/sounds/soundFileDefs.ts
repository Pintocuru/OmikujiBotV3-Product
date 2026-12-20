// products/src/common/sounds/soundFileDefs.ts
// 素材ファイル(mp3)の音の定義。「どのファイルを、標準でどの音量で鳴らすか」だけを持つ(再生方法は持たない)。
// SoundTest のカタログと、各ゲームの効果音が同じ定義を参照する。ゲームは本番にも入るので、dev 専用のカタログとは別ファイルにしてある。
// 再生方法はゲームごとに選ぶ: 単発なら playSoundFile、事前読み込みや同時再生数の制限が要るなら、ゲーム側で定義の file / volume を使う
export type SoundFileDef = {
  /** sounds/ からの相対パス */
  file: string
  /** 標準の音量(0〜1)。ゲームごとに変えたいときは、ゲーム側の対応表で上書きする */
  volume: number
}

export const SOUND_FILE_DEFS = {
  cute: { file: 'core/cute.mp3', volume: 0.6 },
  explosion: { file: 'core/explosion.mp3', volume: 0.9 },
  applause: { file: 'core_more/applause.mp3', volume: 0.8 },
  collect: { file: 'core/collect.mp3', volume: 0.7 },
  fail: { file: 'core/fail.mp3', volume: 0.8 },
  cash: { file: 'core/cash.mp3', volume: 0.8 },
  twinkle: { file: 'core/twinkle.mp3', volume: 0.7 },
  cancel: { file: 'core/cancel.mp3', volume: 0.7 },
  fanfare: { file: 'core/fanfare.mp3', volume: 0.8 },
  warn: { file: 'core/warn.mp3', volume: 0.7 },
} as const satisfies Record<string, SoundFileDef>

export type SoundFileKey = keyof typeof SOUND_FILE_DEFS
