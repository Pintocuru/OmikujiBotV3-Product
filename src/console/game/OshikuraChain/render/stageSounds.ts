// products/src/console/game/OshikuraChain/render/stageSounds.ts
// 効果音の一覧。ゲームの意味のキー(land など)から、SoundTest と共有する素材の定義(common/sounds/soundFileDefs.ts)への対応表。
// どのファイルを鳴らすかはそちらが決める。ここには、このゲームでだけ変えたい音量と、再生の制限だけを置く。
// 素材がなくても、その音が鳴らないだけでゲームは動く
import { SOUND_FILE_DEFS, type SoundFileKey } from '@product/common/sounds/soundFileDefs'

export type SoundKey =
  | 'land'
  | 'bossLand'
  | 'explosion'
  | 'remove'
  | 'collect'
  | 'wordBlast'
  | 'bigChain'
  | 'heatUp'
  | 'gameOver'
  | 'timeAttackClear'
  | 'gift'
  | 'bonusStable'
  | 'dangerDrop'
  | 'bossRush'
  | 'cutin'

/** volume を書いたときだけ、定義の標準音量の代わりに使う */
export const SOUND_SOURCES: Record<SoundKey, { sound: SoundFileKey; volume?: number }> = {
  /** 邪魔者の着地 */
  land: { sound: 'cute' },
  /** ボスの着地 */
  bossLand: { sound: 'explosion' },
  /** 爆発して消えた */
  explosion: { sound: 'explosion' },
  /** 主人公が取り除いた (アイコン・ことばが、画面の外へ出た) */
  remove: { sound: 'explosion', volume: 0.6 },
  /** ワードを仲間にした */
  collect: { sound: 'collect' },
  /** ことばの爆発 */
  wordBlast: { sound: 'explosion' },
  /** 大連鎖の祝い (連鎖が BIG_CHAIN_MIN 以上で終わったとき) */
  bigChain: { sound: 'applause' },
  /** 倍率 (ヒート) の段階が上がった */
  heatUp: { sound: 'collect' },
  /** ゲームオーバー (耐久で、残り時間が 0 になったとき) */
  gameOver: { sound: 'fail' },
  /** タイムアタックをクリアした */
  timeAttackClear: { sound: 'applause' },
  /** ギフトを受け取った */
  gift: { sound: 'cash' },
  /** ボーナス語が安定した (素材は暫定。依頼者が選び直す) */
  bonusStable: { sound: 'twinkle' },
  /** 危険語が降ってきた */
  dangerDrop: { sound: 'cancel' },
  /** ボスラッシュ発動 (素材は暫定) */
  bossRush: { sound: 'fanfare' },
  /** 連鎖カットイン (得点の音階に重なるので、控えめ) */
  cutin: { sound: 'twinkle', volume: 0.4 },
}

/** 鳴らすファイル(sounds/ からの相対パス)と、音量 */
export const soundFileOf = (key: SoundKey): { file: string; volume: number } => {
  const source = SOUND_SOURCES[key]
  const def = SOUND_FILE_DEFS[source.sound]
  return { file: def.file, volume: source.volume ?? def.volume }
}

/**
 * 同じ音の最小の間隔 (秒)。ここにない音は制限しない。
 * 危険語はコメントが一気に来たりボスラッシュで連続したりするので、0.5 秒に 1 回までにする
 */
export const SOUND_MIN_INTERVAL_SECONDS: Partial<Record<SoundKey, number>> = {
  dangerDrop: 0.5,
  cutin: 0.1,
}

/** 同じ音を同時に鳴らせる数 (コメントが一気に届いたとき、音が重なって割れないようにする) */
export const MAX_CONCURRENT_PER_SOUND = 3
