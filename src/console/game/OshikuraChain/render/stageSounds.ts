// products/src/console/game/OshikuraChain/render/stageSounds.ts
// 効果音の一覧。素材は sounds/core/ か sounds/core_more/ のものだけを使う
// ファイル名を変えるときは、ここだけを変える。ファイルがなくても、その音が鳴らないだけでゲームは動く
export type SoundKey =
  | 'land'
  | 'bossLand'
  | 'explosion'
  | 'remove'
  | 'wordBlast'
  | 'bigChain'
  | 'heatUp'
  | 'gameOver'
  | 'timeAttackClear'
  | 'gift'
  | 'bonusStable'
  | 'dangerDrop'
  | 'bossRush'

/** sounds/ からの相対フォルダ */
export type SoundFolder = 'core' | 'core_more'

export const SOUND_FILES: Record<SoundKey, { file: string; volume: number }> = {
  /** 邪魔者の着地 */
  land: { file: 'cute.mp3', volume: 0.6 },
  /** ボスの着地 */
  bossLand: { file: 'explosion.mp3', volume: 0.9 },
  /** 爆発して消えた */
  explosion: { file: 'explosion.mp3', volume: 0.9 },
  /** 主人公が取り除いた (アイコン・ことばが、画面の外へ出た) */
  remove: { file: 'explosion.mp3', volume: 0.6 },
  /** ことばの爆発 (素材がなければ、ブラウザの音で代わりに鳴らす) */
  wordBlast: { file: 'explosion.mp3', volume: 0.9 },
  /** 大連鎖の祝い (連鎖が BIG_CHAIN_MIN 以上で終わったとき) */
  bigChain: { file: 'applause.mp3', volume: 0.8 },
  /** 倍率 (ヒート) の段階が上がった */
  heatUp: { file: 'collect.mp3', volume: 0.7 },
  /** ゲームオーバー (耐久で、残り時間が 0 になったとき) */
  gameOver: { file: 'fail.mp3', volume: 0.8 },
  /** タイムアタックをクリアした */
  timeAttackClear: { file: 'applause.mp3', volume: 0.8 },
  /** ギフトを受け取った */
  gift: { file: 'cash.mp3', volume: 0.8 },
  /** ボーナス語が安定した (素材は暫定。依頼者が選び直す) */
  bonusStable: { file: 'twinkle.mp3', volume: 0.7 },
  /** 危険語が降ってきた */
  dangerDrop: { file: 'cancel.mp3', volume: 0.7 },
  /** ボスラッシュ発動 (素材は暫定) */
  bossRush: { file: 'fanfare.mp3', volume: 0.8 },
}

/**
 * 同じ音の最小の間隔 (秒)。ここにない音は制限しない。
 * 危険語はコメントが一気に来たりボスラッシュで連続したりするので、0.5 秒に 1 回までにする
 */
export const SOUND_MIN_INTERVAL_SECONDS: Partial<Record<SoundKey, number>> = {
  dangerDrop: 0.5,
}

/** 同じ音を同時に鳴らせる数 (コメントが一気に届いたとき、音が重なって割れないようにする) */
export const MAX_CONCURRENT_PER_SOUND = 3
