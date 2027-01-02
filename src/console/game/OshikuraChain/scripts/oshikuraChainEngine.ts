// products/src/console/game/OshikuraChain/scripts/oshikuraChainEngine.ts
// おしくらチェインの進行を決める純粋関数
import {
  BONUS_FROM_SECONDS,
  BONUS_RATE,
  DANGER_FROM_SECONDS,
  DANGER_PENALTY_MULTIPLIER,
  DANGER_RATE,
  EXPLOSION_HEAT,
  GRID_COLS,
  GRID_ROWS,
  HERO_MOVE_INTERVAL_SECONDS,
  HERO_PUSH_INTERVAL_SECONDS,
  MAX_FOOTPRINT,
  MAX_STEPS_PER_ADVANCE,
  PUSH_WAVE_DELAY_SECONDS,
  STEP_SECONDS,
  GIANT_INTERVAL_SECONDS,
  GIANT_SCORE_MULTIPLIER,
  MULTIPLIER_RESET_NOTICE_ABOVE,
  WORD_LIFE_CAP_SECONDS,
  BOSS_ATTACK_FIRST_SECONDS,
  BOSS_ATTACK_INTERVAL_SECONDS,
  BOSS_WAVE_COUNT,
  BOSS_WORD_INTERVAL_SECONDS,
  WORD_CLUSTER_CHANCE,
  WORD_CLUSTER_WINDOW_SECONDS,
  WORD_MAX,
  WORD_MAX_PER_COMMENT,
  WORD_MOVE_BONUS_SECONDS,
  WORD_SECONDS_MAX,
  WORD_SECONDS_MIN,
} from './oshikuraChainConstants'
import type { GameMode, OshikuraChainConfig } from './oshikuraChainConfig'
import { NO_INPUT, type HeroInput } from '../../common/heroInput'
import { getGiantIconTraits, getParticipantIconTraits, type ParticipantIconTraits } from './participantIconTraits'
import { giftCoolAmountOf, giftProtectSecondsOf } from './oshikuraChainGift'
import { bossProfileOf, bossWaveLifeSeconds, bossWaveWordCount, nextBossAttackAt } from './bossAttack'
import { pickBossWord } from './bossWords'
import { pickWordCell, type Cell } from './wordPlacement'
import { splitWords } from './wordSplit'
import { pickCustomWord } from './customWords'
import type { Rng } from '../../common/rng'

export type GridSize = { cols: number; rows: number }
export const DEFAULT_GRID: GridSize = { cols: GRID_COLS, rows: GRID_ROWS }

export type Hero = {
  col: number
  row: number
  /** 次に動けるようになるまでの秒 */
  cooldown: number
}

/** アイコン (コメントした人)。動かない。押し出せる */
export type ParticipantIcon = {
  id: number
  userId: string
  userName: string
  profileImage: string
  traits: ParticipantIconTraits
  /** 占めるマスの左上 */
  col: number
  row: number
  /** 直前にいたマスと、動き出す時刻 (経過秒。連鎖のウェーブでは、未来の時刻になる)。描画でなめらかに動かすために使う */
  prevCol: number
  prevRow: number
  movedAt: number
}

/**
 * コメントの文字 (「ことば」)。コメントの文字数に応じて降ってくる。1 マスを占める。
 * 主人公が押し出せる (押された先のアイコンも連鎖する)。押されないまま時間が経つと、爆発して、周囲 8 マスのアイコン・ことばを消す
 * (得点にはならない。連鎖の邪魔になる)。1 回移動するたびに、残り時間が WORD_MOVE_BONUS_SECONDS 増える (上限 WORD_LIFE_CAP_SECONDS)。
 * ギフト効果により protected が true になったワードは時間経過で爆発しない。
 */
/** ことばの種類。normal = 普通 / bonus = ボーナス語 (緑の縁) / danger = 危険語 (赤の縁) */
export type WordKind = 'normal' | 'bonus' | 'danger'

export type Word = {
  id: number
  kind: WordKind
  userId: string
  userName: string
  profileImage: string
  /** 表示する文字 (コメントの一部) */
  text: string
  col: number
  row: number
  /** 直前にいたマスと、動き出す時刻 (経過秒)。描画でなめらかに動かすために使う */
  prevCol: number
  prevRow: number
  movedAt: number
  /** 爆発する時刻 (開始からの秒)。移動するたびに後ろへ延びる。円グラフで、残り時間を見せる */
  expiresAt: number
  /** ギフトで保護されているか (保護されたワードは爆発しない) */
  protected?: boolean
  /** ボーナス語が押されて安定したか (安定したボーナス語は爆発しない。ギフトの保護とは別の印で、保護の期限では解けない) */
  stable?: boolean
  /** 由来。ボスラッシュのことばは 'boss' (投稿者はいない。貢献度・記録に含めない) */
  source?: 'boss'
}

/** ボスラッシュのことばの予約 userId (実在の視聴者と混ざらない値) */
export const BOSS_USER_ID = 'oshikura-boss'

/** 押し出せるもの (アイコン・ことば) */
type Body = ParticipantIcon | Word

const isWord = (b: Body): b is Word => 'text' in b

/** ユーザーごとの貢献度 (その人のアイコン・ことばが生んだ秒数) */
export type Contribution = {
  userId: string
  userName: string
  profileImage: string
  /** 生んだ秒数 (獲得秒数 × 連鎖数の合計。残り時間が上限のときも、数える) */
  seconds: number
  /** 出現したアイコンの数 (無視されたコメントは数えない) */
  spawned: number
}

export type GameState = {
  /** このゲームのモード (スタート時の設定。結果の表示に使う) */
  gameMode: GameMode
  grid: GridSize
  /** 開始からの経過秒 (ゲームオーバーのあとは、残り時間が 0 になった時刻) */
  elapsed: number
  /** 残り時間 (秒)。0 になるとゲームオーバー (タイムアタックでは使わず、常に 0) */
  timeLeft: number
  hero: Hero
  icons: ParticipantIcon[]
  /** コメントの文字 (ことば) */
  words: Word[]
  nextId: number
  contributions: Record<string, Contribution>
  /** いまの連鎖数と、その連鎖で得た秒数の合計 (連鎖が切れると、どちらも 0) */
  chain: number
  chainTotal: number
  /** 最大の連鎖数 */
  bestChain: number
  /** 倍率が 1 だった時刻 (開始からの秒)。初見コメントによるリセットやギフト冷却時に更新する */
  multiplierResetAt: number
  /** 演出で知らせた倍率の段階 (1〜。倍率の整数部分。上がったときだけ知らせ、リセットで 1 に戻る) */
  multiplierLevel: number
  /** 次に巨大化するユーザーを選ぶ時刻 (開始からの秒) */
  nextGiantAt: number
  /** ギフトによるワード保護効果の終了時刻 (開始からの経過秒) */
  wordProtectUntil: number
  /** 残り時間に足した秒数の合計 (上限で切られた分は含まない)。タイムアタックでは、獲得した秒数の合計 (目標との比較に使う) */
  gainedSeconds: number
  /** 直近に降ったことば (横並びのアンカー用。窓の外に出たら捨てる) */
  recentWordDrops: { id: number; atSeconds: number }[]
  /** 次のボスラッシュの発動時刻 (開始からの秒。まったり・配信モードでは Infinity) */
  nextBossAttackAt: number
  /**
   * 進行中のボスラッシュ (発動していないときは null)。
   * オートモード専用で、通常の降下 BOSS_WAVE_COUNT 回分のことばを波に置き換える (アイコンは通常どおり)
   */
  bossAttack: {
    /** 始めた波の数 (通常の降下のたびに 1 つ始まる) */
    wavesStarted: number
    /** いま降らせている波 (0 始まり) */
    wave: number
    /** この波の語数と、降らせた数 (空きがなく捨てた語も数える) */
    totalWords: number
    droppedWords: number
    /** 次の語を降らせる時刻 (開始からの秒) */
    nextDropAt: number
    /** この波の全語の生存時間 (同じ長さ。爆発は降った順にずれる) */
    lifeSeconds: number
    /** この波で降った語の id (横並びのアンカー用) */
    wordIds: number[]
    /** この波で危険語の音をもう鳴らしたか (波に 1 回だけ) */
    dangerSoundPlayed: boolean
  } | null
  /** 押し出したアイコン / ことばの数 / 上限などで無視したコメントの数 */
  removedCount: number
  removedWordCount: number
  ignoredCount: number
  over: boolean
  /** タイムアタックで、目標の獲得秒数に届いて終わった (やめたときは false) */
  cleared: boolean
  /** 終わった時刻 (開始からの秒)。残り時間が 0 になった時刻、またはプレイヤーがやめた時刻。ゲームオーバーでなければ null */
  endedAt: number | null
}

/** コメント1件ぶんの出現の依頼 */
export type SpawnRequest = {
  /** コメントが届いた時刻 (開始からの秒) */
  atSeconds: number
  userId: string
  userName: string
  profileImage: string
  /** 初見さん (その人の最初のコメント) か。設定が有効なら倍率が 1 に戻る */
  isFirst?: boolean
  /** コメントの本文。あれば、文字数に応じて「ことば」が降ってくる */
  comment?: string
  /** ギフトの金額。指定があれば、ワードを保護し、倍率を下げる (ギフトでなければ省略) */
  giftPrice?: number
  /** ことばだけを降らせる (アイコン・初見・ギフト・倍率の処理をしない)。オートモードの追加ワード用 */
  wordsOnly?: boolean
  /** 本文を分割せず 1 札にする (カスタムワード。記号は落とす) */
  singleWord?: boolean
}

/**
 * 演出に渡すイベント (ゲームの状態とは別。進行の結果として起きたことだけを知らせる)
 * 座標はマス単位 (占めるマスの左上)。演出側は、この情報だけで描く
 */
export type OshikuraChainEvent =
  | {
      type: 'iconSpawn'
      id: number
      userId: string
      col: number
      row: number
      kind: ParticipantIconTraits['kind']
      isBoss: boolean
    }
  | {
      /** アイコンが、画面の外へ押し出された */
      type: 'iconRemoved'
      id: number
      userId: string
      col: number
      row: number
      footprint: number
      hue: number
      /** removed: 主人公が画面の外へ押し出した (得点) / exploded: ことばの爆発に巻き込まれて消えた (得点なし) */
      cause: 'removed' | 'exploded'
      /** 連鎖の途中で押し出されたとき: 押された向きと、動き出すまでの秒 (演出が、ウェーブに合わせて消すため) */
      pushDx?: number
      pushDy?: number
      delaySeconds?: number
    }
  | {
      /** 「ことば」が降ってきた */
      type: 'wordSpawn'
      id: number
      col: number
      row: number
      kind: WordKind
    }
  | {
      /** ボスラッシュが発動した (中央表示と効果音用) */
      type: 'bossRushStart'
    }
  | {
      /** ボスラッシュのことばが降った (階音と危険語の音用。空きがなく捨てた語では出ない) */
      type: 'bossWordDrop'
      id: number
      col: number
      row: number
      kind: WordKind
      /** 波の番号 (0 始まり) と、波の中の順番 (0 始まり。階音の音階) */
      wave: number
      index: number
      /** 降った時刻 (開始からの秒) */
      atSeconds: number
      /** この波で最初の危険語か (危険語の音は波に 1 回だけ) */
      firstDangerInWave: boolean
    }
  | {
      /** ボーナス語が初めて押されて「安定」した (効果音用。1 語につき 1 回だけ) */
      type: 'bonusStable'
      id: number
      col: number
      row: number
    }
  | {
      /** 「ことば」が押し出されて、盤面の外へ出た */
      type: 'wordGone'
      id: number
      col: number
      row: number
      kind: WordKind
      pushDx: number
      pushDy: number
      delaySeconds: number
    }
  | {
      /** 「ことば」が爆発した。周囲 8 マスのことば (victims) は、巻き込まれて消えた (アイコンは iconRemoved の cause 'exploded') */
      type: 'wordExplode'
      id: number
      col: number
      row: number
      kind: WordKind
      victims: number[]
      /** 巻き込んだ数 (アイコン + ことば。爆発したことば自身は含めない) */
      victimCount: number
      /** 減った秒数の合計 (残り時間、タイムアタックでは獲得秒数の合計から引く) */
      penaltySeconds: number
    }
  | {
      /** 得点した (アイコンまたはことばが、画面の外へ押し出された) */
      type: 'score'
      source: 'icon' | 'word'
      userId: string
      userName: string
      /** 得た秒数 (獲得秒数 × 連鎖数。上限で切られる前の値) */
      seconds: number
      /** 実際に、残り時間に足した秒数 (上限のとき、seconds より小さい) */
      applied: number
      /** この得点を含めた連鎖数と、その連鎖の秒数の合計 */
      chain: number
      chainTotal: number
      col: number
      row: number
      /** この得点を生んだ押し出しの向き */
      pushDx: number
      pushDy: number
      /** 押し出したときの主人公の列 (縦押しのカットインの向きを決める) */
      heroCol: number
      /** 連鎖のウェーブに合わせて、演出を遅らせる秒 */
      delaySeconds: number
    }
  | {
      /** 連鎖が切れた (得点しない動きをした) */
      type: 'chainBreak'
      chain: number
      total: number
    }
  | {
      /** 倍率が、次の整数の段階に上がった (エンジンがヒートアップした)。isMax: 上限に達した */
      type: 'multiplierUp'
      level: number
      isMax: boolean
    }
  | {
      /** 初見さんのコメントで、上がっていた倍率が 1 に戻った (エンジンが冷えた) */
      type: 'multiplierReset'
      userName: string
    }
  | {
      /** ゲームが終わった (残り時間が 0 になった / タイムアタックで目標に届いた)。やめたとき (endGame) は出さない */
      type: 'gameOver'
      cleared: boolean
    }
  | {
      /** ギフト効果の発動 (ワード保護とエンジン冷却) */
      type: 'giftReceived'
      userName: string
      price: number
      protectSeconds: number
      coolAmount: number
    }

export const createGame = (config: OshikuraChainConfig, grid: GridSize = DEFAULT_GRID): GameState => ({
  gameMode: config.gameMode,
  grid,
  elapsed: 0,
  timeLeft: config.gameMode === 'timeAttack' ? 0 : config.initialSeconds,
  hero: { col: Math.floor(grid.cols / 2), row: Math.floor(grid.rows / 2), cooldown: 0 },
  icons: [],
  words: [],
  nextId: 1,
  contributions: {},
  chain: 0,
  chainTotal: 0,
  bestChain: 0,
  multiplierResetAt: 0,
  multiplierLevel: 1,
  nextGiantAt: GIANT_INTERVAL_SECONDS,
  wordProtectUntil: 0,
  gainedSeconds: 0,
  recentWordDrops: [],
  nextBossAttackAt:
    config.commentSource === 'auto' && bossProfileOf(config.difficulty) ? BOSS_ATTACK_FIRST_SECONDS : Infinity,
  bossAttack: null,
  removedCount: 0,
  removedWordCount: 0,
  ignoredCount: 0,
  over: false,
  cleared: false,
  endedAt: null,
})

// ---- 大きさ ----

/** アイコンの大きさ (倍率)。成長しない (巨大化したアイコンだけが大きい) */
export const sizeScaleOf = (n: Pick<ParticipantIcon, 'traits'>): number => n.traits.baseSize

/** 占めるマスの一辺 (大きさの倍率を四捨五入して、1〜MAX_FOOTPRINT) */
export const footprintOf = (scale: number): number => Math.min(MAX_FOOTPRINT, Math.max(1, Math.round(scale)))

const measure = (n: ParticipantIcon) => {
  const scale = sizeScaleOf(n)
  return { scale, footprint: footprintOf(scale) }
}

const covers = (n: { col: number; row: number }, footprint: number, col: number, row: number): boolean =>
  col >= n.col && col < n.col + footprint && row >= n.row && row < n.row + footprint

// ---- 倍率 ----

/**
 * 倍率 (残り時間が減る速さ。エンジンのヒートアップ)。タイムアタックでは常に 1。
 * 耐久では、1 から始まり、時間が経つほど上がる (1 分ごとに multiplierRisePerMinute、上限は multiplierMax)
 * resetAt: 倍率が 1 だった時刻 (初見さんのコメントが届いた時刻)
 */
export const multiplierOf = (elapsed: number, resetAt: number, config: OshikuraChainConfig): number => {
  if (config.gameMode === 'timeAttack') return 1 // タイムアタックは、時間が経っても上がらない
  const risen = config.multiplierRisePerMinute * (Math.max(0, elapsed - resetAt) / 60)
  return Math.min(config.multiplierMax, 1 + risen)
}

/** 倍率の段階 (整数部分。×2 になったら 2)。わずかな計算誤差で、段階を取りこぼさない */
export const multiplierLevelOf = (multiplier: number): number => Math.floor(multiplier + 1e-9)

// ---- 状態の複製 ----

const cloneState = (s: GameState): GameState => ({
  ...s,
  hero: { ...s.hero },
  icons: s.icons.map((n) => ({ ...n })),
  words: s.words.map((w) => ({ ...w })),
  recentWordDrops: s.recentWordDrops.map((d) => ({ ...d })),
  bossAttack: s.bossAttack ? { ...s.bossAttack, wordIds: [...s.bossAttack.wordIds] } : null,
  contributions: Object.fromEntries(Object.entries(s.contributions).map(([id, c]) => [id, { ...c }])),
})

const contributionOf = (s: GameState, userId: string, userName: string, profileImage: string): Contribution => {
  const contribution = (s.contributions[userId] ??= { userId, userName, profileImage, seconds: 0, spawned: 0 })
  contribution.userName = userName
  contribution.profileImage = profileImage
  return contribution
}

// ---- 出現 ----

/** 空いているマスをランダムに 1 つ選ぶ。size が 2 以上なら、その一辺ぶんが丸ごと空いている左上のマス */
const freeCellsOf = (s: GameState, size = 1, accept: (col: number, row: number) => boolean = () => true): Cell[] => {
  const occupied = new Set<number>()
  occupied.add(s.hero.row * s.grid.cols + s.hero.col)
  for (const n of s.icons) {
    const { footprint } = measure(n)
    for (let r = n.row; r < n.row + footprint; r++) {
      for (let c = n.col; c < n.col + footprint; c++) occupied.add(r * s.grid.cols + c)
    }
  }
  for (const w of s.words) occupied.add(w.row * s.grid.cols + w.col)
  const isFree = (col: number, row: number) => {
    for (let r = row; r < row + size; r++) {
      for (let c = col; c < col + size; c++) if (occupied.has(r * s.grid.cols + c)) return false
    }
    return true
  }
  const free: Cell[] = []
  for (let row = 0; row + size <= s.grid.rows; row++) {
    for (let col = 0; col + size <= s.grid.cols; col++) {
      if (isFree(col, row) && accept(col, row)) free.push({ col, row })
    }
  }
  return free
}

const pickFreeCell = (
  s: GameState,
  rng: Rng,
  size = 1,
  accept: (col: number, row: number) => boolean = () => true
): Cell | null => {
  const free = freeCellsOf(s, size, accept)
  return free.length ? free[Math.floor(rng() * free.length)] : null
}

/** 巨大アイコンの出現マス。外周にかかると回り込めず自在に動かせないので、外周を避ける */
const pickGiantCell = (s: GameState, rng: Rng, size: number): Cell | null =>
  pickFreeCell(s, rng, size, (col, row) => col > 0 && row > 0 && col + size < s.grid.cols && row + size < s.grid.rows)

/**
 * ことばの種類を乱数 1 回で決める (危険 → ボーナスの順に確率を割り当てる)。
 * 通常は経過で確率が 0 になる形、ボスラッシュはスタイル別の専用確率を渡す
 */
const pickWordKind = (rng: Rng, bonusRate: number, dangerRate: number): WordKind => {
  const roll = rng()
  if (roll < dangerRate) return 'danger'
  if (roll < dangerRate + bonusRate) return 'bonus'
  return 'normal'
}

// ---- ボスラッシュ ----

/**
 * 通常の降下 (オートモードの 1 件) のことばを、ボスラッシュの波に置き換えるかどうか。
 * 発動時刻を過ぎた最初の降下で始まり、BOSS_WAVE_COUNT 回分の降下が波になる。
 * 配信モードでは波が自然に起こるので、ボスラッシュ自体がない
 */
const bossWaveReplacesSpawn = (s: GameState, config: OshikuraChainConfig, request: SpawnRequest): boolean => {
  if (config.commentSource !== 'auto' || !bossProfileOf(config.difficulty)) return false
  if (s.bossAttack) return s.bossAttack.wavesStarted < BOSS_WAVE_COUNT
  return request.atSeconds >= s.nextBossAttackAt
}

/** 波の開始: 語数と生存時間を引き、この降下のことばの代わりに降らせる */
const startBossWave = (s: GameState, rng: Rng, events: OshikuraChainEvent[]): void => {
  if (!s.bossAttack) {
    events.push({ type: 'bossRushStart' })
    s.bossAttack = {
      wavesStarted: 0,
      wave: 0,
      totalWords: 0,
      droppedWords: 0,
      nextDropAt: Infinity,
      lifeSeconds: 0,
      wordIds: [],
      dangerSoundPlayed: false,
    }
  }
  const attack = s.bossAttack
  attack.wave = attack.wavesStarted
  attack.wavesStarted++
  attack.totalWords = bossWaveWordCount(rng)
  attack.droppedWords = 0
  attack.nextDropAt = s.elapsed
  attack.lifeSeconds = bossWaveLifeSeconds(rng)
  attack.wordIds = []
  attack.dangerSoundPlayed = false
}

/**
 * ボスラッシュの波のことばを、BOSS_WORD_INTERVAL_SECONDS 間隔で降らせる。
 * 波のワードは WORD_MAX を超えてよい (古いことばを消さない)。空きマスがないときだけ、その語を捨てる。
 * 最後の波を降らせ終えたら終わり、次の発動時刻を決める
 */
const bossAttackStep = (
  s: GameState,
  config: OshikuraChainConfig,
  rng: Rng,
  events: OshikuraChainEvent[],
  locale: string
): void => {
  const profile = bossProfileOf(config.difficulty)
  const attack = s.bossAttack
  if (!profile || !attack || attack.droppedWords >= attack.totalWords) return
  if (s.elapsed < attack.nextDropAt - 1e-9) return

  const index = attack.droppedWords
  const anchors = attack.wordIds
    .map((id) => s.words.find((w) => w.id === id))
    .filter((w): w is Word => w !== undefined)
    .map((w) => ({ col: w.col, row: w.row }))
  const cell = pickWordCell(freeCellsOf(s), anchors, profile.clusterChance, rng)
  if (cell) {
    const id = s.nextId++
    const kind = pickWordKind(rng, profile.bonusRate, profile.dangerRate)
    const firstDangerInWave = kind === 'danger' && !attack.dangerSoundPlayed
    if (firstDangerInWave) attack.dangerSoundPlayed = true
    s.words.push({
      id,
      kind,
      source: 'boss',
      userId: BOSS_USER_ID,
      userName: '',
      profileImage: '',
      text:
        config.language === 'custom' && config.customWords
          ? pickCustomWord(config.customWords, 'boss', rng)
          : pickBossWord(config.difficulty, locale, rng),
      col: cell.col,
      row: cell.row,
      prevCol: cell.col,
      prevRow: cell.row,
      movedAt: s.elapsed,
      expiresAt: s.elapsed + attack.lifeSeconds,
      protected: s.elapsed < s.wordProtectUntil ? true : undefined,
    })
    attack.wordIds.push(id)
    s.recentWordDrops.push({ id, atSeconds: s.elapsed })
    events.push({
      type: 'bossWordDrop',
      id,
      col: cell.col,
      row: cell.row,
      kind,
      wave: attack.wave,
      index,
      atSeconds: s.elapsed,
      firstDangerInWave,
    })
  }
  attack.droppedWords++
  if (attack.droppedWords < attack.totalWords) {
    attack.nextDropAt = s.elapsed + BOSS_WORD_INTERVAL_SECONDS
  } else if (attack.wavesStarted >= BOSS_WAVE_COUNT) {
    s.bossAttack = null
    s.nextBossAttackAt = nextBossAttackAt(s.nextBossAttackAt, s.elapsed, BOSS_ATTACK_INTERVAL_SECONDS)
  }
  // 波を降らせ終えても、次の通常の降下までは bossAttack を残す (追加ワードを止めるため)
}

/** コメントの文字を、言葉の切れ目で分けた「ことば」にして降らせる (最大 WORD_MAX_PER_COMMENT 個)。空きマスがなければ、そこで止める */
const dropWords = (
  s: GameState,
  config: OshikuraChainConfig,
  request: SpawnRequest,
  rng: Rng,
  events: OshikuraChainEvent[],
  locale: string
): void => {
  const pieces = splitWords(request.comment ?? '', locale)
  const texts = request.singleWord ? [pieces.join('')].filter(Boolean) : pieces.slice(0, WORD_MAX_PER_COMMENT)
  if (!texts.length) return
  const isProtected = s.elapsed < s.wordProtectUntil
  for (const text of texts) {
    // 上限を超えるときは、古いものから消す
    while (s.words.length >= WORD_MAX) s.words.shift()
    // 横並び: 窓以内に降って、いまも盤面にいることばをアンカーにする (配信・オート共通)
    s.recentWordDrops = s.recentWordDrops.filter((d) => s.elapsed - d.atSeconds <= WORD_CLUSTER_WINDOW_SECONDS)
    const anchors = s.recentWordDrops
      .map((d) => s.words.find((w) => w.id === d.id))
      .filter((w): w is Word => w !== undefined)
      .map((w) => ({ col: w.col, row: w.row }))
    const cell = pickWordCell(freeCellsOf(s), anchors, WORD_CLUSTER_CHANCE[config.difficulty] ?? 0, rng)
    if (!cell) return
    const id = s.nextId++
    const lifeSeconds = WORD_SECONDS_MIN + rng() * (WORD_SECONDS_MAX - WORD_SECONDS_MIN) // 最初の持ち時間
    // 種類は降るときに乱数で決める (コメントの内容・オートの語には依存しない)。
    // 経過が FROM_SECONDS に達してから、その確率で出る
    const kind = pickWordKind(
      rng,
      s.elapsed >= BONUS_FROM_SECONDS ? BONUS_RATE : 0,
      s.elapsed >= DANGER_FROM_SECONDS ? DANGER_RATE : 0
    )
    s.words.push({
      id,
      kind,
      userId: request.userId,
      userName: request.userName,
      profileImage: request.profileImage,
      text,
      col: cell.col,
      row: cell.row,
      prevCol: cell.col,
      prevRow: cell.row,
      movedAt: s.elapsed,
      expiresAt: s.elapsed + lifeSeconds,
      protected: isProtected ? true : undefined,
    })
    s.recentWordDrops.push({ id, atSeconds: s.elapsed })
    events.push({ type: 'wordSpawn', id, col: cell.col, row: cell.row, kind })
  }
}

const spawnOne = (
  s: GameState,
  config: OshikuraChainConfig,
  request: SpawnRequest,
  rng: Rng,
  events: OshikuraChainEvent[],
  locale: string
): void => {
  if (request.wordsOnly) {
    // ボスラッシュ中は、追加のことばも波に置き換わるので降らせない
    if (!s.bossAttack) dropWords(s, config, request, rng, events, locale)
    return
  }
  // 初見コメントで倍率が 1 に戻る (常時 ON。配信では「初見さんが来たら助かる」期待込みの仕様)
  if (request.isFirst) {
    if (multiplierOf(s.elapsed, s.multiplierResetAt, config) > MULTIPLIER_RESET_NOTICE_ABOVE) {
      events.push({ type: 'multiplierReset', userName: request.userName })
    }
    s.multiplierResetAt = s.elapsed
    s.multiplierLevel = 1
  }

  // ギフト効果: 既存ワードの保護・新規ワード保護時間の延長・倍率の冷却 (引き下げ)
  if (request.giftPrice !== undefined && request.giftPrice > 0) {
    const price = request.giftPrice
    const protectSeconds = giftProtectSecondsOf(price)
    // タイムアタックは倍率がないので、冷却しない (通知にも出さない)
    const coolAmount = config.gameMode === 'timeAttack' ? 0 : giftCoolAmountOf(price)

    // 1. 盤面上にあるすべてのワードを保護する (効果終了後も爆発しない)
    for (const w of s.words) {
      w.protected = true
    }
    // 2. 保護時間中は、新しく出現するワードも保護対象にする
    const currentProtectLeft = Math.max(0, s.wordProtectUntil - s.elapsed)
    s.wordProtectUntil = s.elapsed + currentProtectLeft + protectSeconds

    // 3. 倍率を 金額/1000 だけ引き下げる (冷却効果)
    if (coolAmount > 0 && config.multiplierRisePerMinute > 0) {
      const currentMultiplier = multiplierOf(s.elapsed, s.multiplierResetAt, config)
      const targetMultiplier = Math.max(1, currentMultiplier - coolAmount)
      const targetElapsedOffset = ((targetMultiplier - 1) / config.multiplierRisePerMinute) * 60
      // 爆発の加熱で、基準の時刻は負にもなる (0 で切ると、冷えすぎる)
      s.multiplierResetAt = s.elapsed - targetElapsedOffset
      s.multiplierLevel = multiplierLevelOf(targetMultiplier)
    }

    events.push({
      type: 'giftReceived',
      userName: request.userName,
      price,
      protectSeconds,
      coolAmount,
    })
  }
  // コメントの文字数に応じて、「ことば」も降ってくる (アイコンが上限で出なくても降る)
  // ボスラッシュ (オート専用): この降下のことばを波に置き換える。アイコンは通常どおり出す
  if (bossWaveReplacesSpawn(s, config, request)) {
    startBossWave(s, rng, events)
  } else {
    dropWords(s, config, request, rng, events, locale)
  }
  // 2 分経過するごとに、その後最初に出現するユーザーを巨大化する
  const canSpawn = s.icons.length < config.maxIcons
  const isGiantDue = request.atSeconds >= s.nextGiantAt
  const giantTraits = isGiantDue ? getGiantIconTraits(request.userId) : null
  const giantCell = canSpawn && giantTraits ? pickGiantCell(s, rng, footprintOf(giantTraits.baseSize)) : null
  // 巨大化できる空きがなければ通常サイズで出す。巨大化の権利は次のユーザーへ持ち越す
  const isBoss = giantCell !== null
  const traits = isBoss ? giantTraits! : getParticipantIconTraits(request.userId)
  const cell = !canSpawn ? null : (giantCell ?? pickFreeCell(s, rng, footprintOf(traits.baseSize)))
  if (!cell) {
    s.ignoredCount++
    return
  }
  if (isBoss) s.nextGiantAt += GIANT_INTERVAL_SECONDS

  s.icons.push({
    id: s.nextId++,
    userId: request.userId,
    userName: request.userName,
    profileImage: request.profileImage,
    traits,
    col: cell.col,
    row: cell.row,
    prevCol: cell.col,
    prevRow: cell.row,
    movedAt: s.elapsed,
  })
  events.push({
    type: 'iconSpawn',
    id: s.nextId - 1,
    userId: request.userId,
    col: cell.col,
    row: cell.row,
    kind: traits.kind,
    isBoss,
  })
  contributionOf(s, request.userId, request.userName, request.profileImage).spawned++
}

// ---- 押し出し ----

/** 画面の外へ押し出されたもの 1 つぶんの得点。連鎖数が 1 増え、獲得秒数 × 連鎖数が、残り時間に足される (上限あり) */
const awardScore = (
  s: GameState,
  config: OshikuraChainConfig,
  body: Body,
  delaySeconds: number,
  push: { dx: number; dy: number },
  events: OshikuraChainEvent[]
): void => {
  s.chain++
  s.bestChain = Math.max(s.bestChain, s.chain)
  // 巨大アイコン (kind: 'boss') は、獲得秒数だけ GIANT_SCORE_MULTIPLIER 倍にする (連鎖数は通常どおり +1)
  const giantMultiplier = !isWord(body) && body.traits.kind === 'boss' ? GIANT_SCORE_MULTIPLIER : 1
  // ボーナス語はアイコンと同じ獲得秒数 (安定前でも)。それ以外のことばは wordSeconds
  const baseSeconds = isWord(body)
    ? body.kind === 'bonus'
      ? config.iconSeconds
      : config.wordSeconds
    : config.iconSeconds
  const seconds = baseSeconds * s.chain * giantMultiplier
  // 耐久: 残り時間に足す (上限あり)。タイムアタック: 残り時間はなく、獲得秒数を、そのまま合計する
  const applied =
    config.gameMode === 'timeAttack' ? seconds : Math.max(0, Math.min(seconds, config.maxSeconds - s.timeLeft))
  if (config.gameMode !== 'timeAttack') s.timeLeft += applied
  s.gainedSeconds += applied
  s.chainTotal += seconds
  // ボスラッシュのことばは、貢献度・記録に含めない (実在の視聴者に混ぜない)
  if (!(isWord(body) && body.source === 'boss')) {
    contributionOf(s, body.userId, body.userName, body.profileImage).seconds += seconds
  }
  events.push({
    type: 'score',
    source: isWord(body) ? 'word' : 'icon',
    userId: body.userId,
    userName: body.userName,
    seconds,
    applied,
    chain: s.chain,
    chainTotal: s.chainTotal,
    col: body.col,
    row: body.row,
    pushDx: push.dx,
    pushDy: push.dy,
    // 縦押しでは列が変わらないので、移動前の列でよい
    heroCol: s.hero.col,
    delaySeconds,
  })
}

const breakChain = (s: GameState, events: OshikuraChainEvent[]): void => {
  if (s.chain > 0) events.push({ type: 'chainBreak', chain: s.chain, total: s.chainTotal })
  s.chain = 0
  s.chainTotal = 0
}

const deathEvent = (
  n: ParticipantIcon,
  footprint: number,
  cause: 'removed' | 'exploded',
  push?: { dx: number; dy: number; delaySeconds: number }
): OshikuraChainEvent => ({
  type: 'iconRemoved',
  id: n.id,
  userId: n.userId,
  col: n.col,
  row: n.row,
  footprint,
  hue: n.traits.hue,
  cause,
  // 連鎖の途中で押し出されたものだけ、ウェーブに合わせて演出を遅らせるための情報をつける
  ...(push && push.delaySeconds > 0 ? { pushDx: push.dx, pushDy: push.dy, delaySeconds: push.delaySeconds } : {}),
})

/**
 * (col, row) にいるアイコン・ことばを、(dx, dy) の向きへ 1 マス押す。押した先にいるものも、連鎖して押す。
 * 押した結果、盤面の外へ出るものは得点になる (押された順に、連鎖数が増える)。重なっているものは、一緒に動かす。
 * 位置は即座に変わるが、動き出す時刻 (movedAt) は、押された順に PUSH_WAVE_DELAY_SECONDS ずつ遅らせる (見た目のウェーブ)
 * 2×2 のアイコンは、一部でも盤面の外へ出た時点で得点になる
 * 戻り値: 得点した数 (0 なら、盤面の外へ出たものはなかった)
 */
const pushChain = (
  s: GameState,
  config: OshikuraChainConfig,
  col: number,
  row: number,
  dx: number,
  dy: number,
  removed: Set<number>,
  events: OshikuraChainEvent[]
): number => {
  const sizes = new Map<number, number>()
  const footprintById = (b: Body) => {
    if (isWord(b)) return 1
    let f = sizes.get(b.id)
    if (f === undefined) sizes.set(b.id, (f = measure(b).footprint))
    return f
  }
  const all: Body[] = [...s.icons, ...s.words]
  // 幅優先で集める (先頭からの段数 = ウェーブの遅れ)
  const depth = new Map<number, number>()
  const pushing: Body[] = []
  for (const b of all) {
    if (covers(b, footprintById(b), col, row)) {
      depth.set(b.id, 0)
      pushing.push(b)
    }
  }
  for (let head = 0; head < pushing.length; head++) {
    const n = pushing[head]
    const f = footprintById(n)
    const next = (depth.get(n.id) ?? 0) + 1
    // 押した先のマス (進む向きの、1 つ外側の辺)
    for (let i = 0; i < f; i++) {
      const c = dx > 0 ? n.col + f : dx < 0 ? n.col - 1 : n.col + i
      const r = dy > 0 ? n.row + f : dy < 0 ? n.row - 1 : n.row + i
      for (const other of all) {
        if (!depth.has(other.id) && covers(other, footprintById(other), c, r)) {
          depth.set(other.id, next)
          pushing.push(other)
        }
      }
    }
  }
  let scored = 0
  for (const n of pushing) {
    const f = footprintById(n)
    const nextCol = n.col + dx
    const nextRow = n.row + dy
    const delaySeconds = (depth.get(n.id) ?? 0) * PUSH_WAVE_DELAY_SECONDS
    if (nextCol < 0 || nextRow < 0 || nextCol + f > s.grid.cols || nextRow + f > s.grid.rows) {
      removed.add(n.id)
      scored++
      if (isWord(n)) {
        s.removedWordCount++
        events.push({
          type: 'wordGone',
          id: n.id,
          col: n.col,
          row: n.row,
          kind: n.kind,
          pushDx: dx,
          pushDy: dy,
          delaySeconds,
        })
      } else {
        s.removedCount++
        events.push(deathEvent(n, f, 'removed', { dx, dy, delaySeconds }))
      }
      awardScore(s, config, n, delaySeconds, { dx, dy }, events)
      continue
    }
    n.prevCol = n.col
    n.prevRow = n.row
    n.movedAt = s.elapsed + delaySeconds
    n.col = nextCol
    n.row = nextRow
    // 移動したことばは、残り時間が延びる (上限あり。保護中は爆発しないので上限をかけない)。
    // 盤面の外へ押し出されたもの (得点) は移動ではないので、ここには来ない
    if (isWord(n)) {
      // ボーナス語は初めて押されたとき (移動したとき) に安定し、爆発しなくなる
      if (n.kind === 'bonus' && !n.stable) {
        n.stable = true
        events.push({ type: 'bonusStable', id: n.id, col: n.col, row: n.row })
      }
      n.expiresAt += WORD_MOVE_BONUS_SECONDS
      if (!n.protected && !n.stable) n.expiresAt = Math.min(n.expiresAt, s.elapsed + WORD_LIFE_CAP_SECONDS)
    }
  }
  return scored
}

// ---- ことばの爆発 ----

/**
 * 爆発までの時間が来たことばを、爆発させる。周囲 8 マスにある (一部でも重なる) アイコン・ことばを消す。
 * 得点にはならず、連鎖も切れない (消えたぶん、並べたアイコンが減る)。巻き込まれたことばは、連鎖して爆発はしない。
 * 主人公は巻き込まれない。ギフトで保護された (protected) ことばは爆発しない。
 *
 * デメリット: 巻き込んだものを アイコン → ことば の順に数え、i 番目 (i = 1, 2, …) は 基本秒数 × i だけ
 * 残り時間 (タイムアタックでは獲得秒数の合計) が減る。基本秒数は得点の逆 (アイコン iconSeconds、巨大は
 * GIANT_SCORE_MULTIPLIER 倍、ことば wordSeconds)。i はこの爆発の中で数え、プレイヤーの連鎖とは無関係。
 * さらに爆発 1 回ごとに倍率が EXPLOSION_HEAT 増える (耐久のみ。上限 multiplierMax)。
 */
const explodeWords = (s: GameState, config: OshikuraChainConfig, events: OshikuraChainEvent[]): void => {
  const due = s.words.filter((w) => !w.protected && !w.stable && w.expiresAt <= s.elapsed)
  if (!due.length) return
  const gone = new Set<number>()
  for (const w of due) {
    if (gone.has(w.id)) continue // 先に爆発したことばに、巻き込まれて消えた
    gone.add(w.id)
    // 巻き込んだものの基本秒数 (アイコン → ことばの順。順序は決定的にするため)
    const victimBases: number[] = []
    for (const n of s.icons) {
      if (gone.has(n.id)) continue
      const { footprint } = measure(n)
      const overlaps =
        n.col <= w.col + 1 &&
        n.col + footprint - 1 >= w.col - 1 &&
        n.row <= w.row + 1 &&
        n.row + footprint - 1 >= w.row - 1
      if (!overlaps) continue
      gone.add(n.id)
      victimBases.push(config.iconSeconds * (n.traits.kind === 'boss' ? GIANT_SCORE_MULTIPLIER : 1))
      events.push(deathEvent(n, footprint, 'exploded'))
    }
    const victims: number[] = []
    for (const other of s.words) {
      if (gone.has(other.id) || Math.abs(other.col - w.col) > 1 || Math.abs(other.row - w.row) > 1) continue
      gone.add(other.id)
      victims.push(other.id)
      // 巻き込まれたボーナス語はアイコンと同じ基本秒数。危険語が巻き込まれても普通のことばと同じ
      victimBases.push(other.kind === 'bonus' ? config.iconSeconds : config.wordSeconds)
    }
    // 危険語が起こす爆発は、減る秒数も倍率の増加も DANGER_PENALTY_MULTIPLIER 倍
    const penaltyScale = w.kind === 'danger' ? DANGER_PENALTY_MULTIPLIER : 1
    const penaltySeconds = victimBases.reduce((sum, base, index) => sum + base * (index + 1), 0) * penaltyScale
    if (config.gameMode === 'timeAttack') {
      s.gainedSeconds = Math.max(0, s.gainedSeconds - penaltySeconds)
    } else {
      s.timeLeft -= penaltySeconds
      // 倍率を EXPLOSION_HEAT 増やす (ギフト冷却の逆。multiplierResetAt を過去へずらす)。
      // 段階が上がったときの multiplierUp は、この刻みの後半の段階チェックが出す
      if (config.multiplierRisePerMinute > 0) {
        const currentMultiplier = multiplierOf(s.elapsed, s.multiplierResetAt, config)
        const targetMultiplier = Math.min(config.multiplierMax, currentMultiplier + EXPLOSION_HEAT * penaltyScale)
        const targetElapsedOffset = ((targetMultiplier - 1) / config.multiplierRisePerMinute) * 60
        s.multiplierResetAt = s.elapsed - targetElapsedOffset
      }
    }
    events.push({
      type: 'wordExplode',
      id: w.id,
      col: w.col,
      row: w.row,
      kind: w.kind,
      victims,
      victimCount: victimBases.length,
      penaltySeconds,
    })
  }
  s.icons = s.icons.filter((n) => !gone.has(n.id))
  s.words = s.words.filter((w) => !gone.has(w.id))
}

// ---- 1 刻み ----

const stepOnce = (
  s: GameState,
  config: OshikuraChainConfig,
  input: HeroInput,
  events: OshikuraChainEvent[],
  rng: Rng,
  locale: string
): void => {
  const dt = STEP_SECONDS

  // ボスラッシュ: 時刻が来たら発動し、波のことばを間隔どおりに降らせる (モード・コメントの源によらない)
  bossAttackStep(s, config, rng, events, locale)

  // 主人公: 向きのマスが空いていれば動く。アイコン・ことばがいれば、連鎖して 1 マス押し出す
  const hero = s.hero
  hero.cooldown = Math.max(0, hero.cooldown - dt)
  const removed = new Set<number>()
  if ((input.dx !== 0 || input.dy !== 0) && hero.cooldown === 0) {
    const col = hero.col + input.dx
    const row = hero.row + input.dy
    if (col >= 0 && row >= 0 && col < s.grid.cols && row < s.grid.rows) {
      const scored = pushChain(s, config, col, row, input.dx, input.dy, removed, events)
      hero.col = col
      hero.row = row
      if (scored > 0) {
        // 得点したあとは、次に動けるまで少しかかる (得点のリズム)
        hero.cooldown = HERO_PUSH_INTERVAL_SECONDS
      } else {
        // 得点しない動きは、連鎖を切る。止まっているだけでは切れない
        hero.cooldown = HERO_MOVE_INTERVAL_SECONDS
        breakChain(s, events)
      }
    }
  }
  if (removed.size) {
    s.icons = s.icons.filter((n) => !removed.has(n.id))
    s.words = s.words.filter((w) => !removed.has(w.id))
  }

  // ことば: 時間が来たら (押されておらず、保護されていなければ) 爆発する
  explodeWords(s, config, events)

  // タイムアタック: 残り時間はない。獲得秒数の合計が目標に届いた時刻 (得点した刻み) で、クリア
  if (config.gameMode === 'timeAttack') {
    if (s.gainedSeconds >= config.targetSeconds) {
      s.over = true
      s.cleared = true
      s.endedAt = s.elapsed
      events.push({ type: 'gameOver', cleared: true })
    } else {
      s.elapsed += dt
    }
    return
  }

  // 倍率: 時間が経つほど上がる。整数の段階を超えたら、演出に知らせる (エンジンのヒートアップ)
  const multiplier = multiplierOf(s.elapsed, s.multiplierResetAt, config)
  const level = multiplierLevelOf(multiplier)
  if (level > s.multiplierLevel) {
    events.push({ type: 'multiplierUp', level, isMax: multiplier >= config.multiplierMax - 1e-9 })
    s.multiplierLevel = level
  }

  // 残り時間: 1 秒ごとに「倍率」秒減る。0 になった時刻 (実時間) で、ゲームオーバー
  const before = s.timeLeft
  const drain = dt * multiplier
  if (before - drain <= 0) {
    s.timeLeft = 0
    s.over = true
    s.endedAt = s.elapsed + Math.max(0, before) / multiplier
    s.elapsed = s.endedAt
    events.push({ type: 'gameOver', cleared: false })
  } else {
    s.timeLeft = before - drain
    s.elapsed += dt
  }
}

// ---- 進行 ----

/** プレイヤーが途中でやめたときの終了。いまの時刻で終わりにする (結果・記録は、時間切れと同じ扱い) */
export const endGame = (state: GameState): GameState =>
  state.over ? state : { ...state, over: true, endedAt: state.elapsed }

export type AdvanceResult = {
  state: GameState
  /** まだ出現させていないコメント (到着時刻が、進めた時刻より先のもの) */
  pending: SpawnRequest[]
  /** 刻みの上限で止まった (まだ追いついていない)。すぐにもう一度 advance を呼ぶ */
  reachedStepLimit: boolean
  /** この呼び出しで起きたこと (時系列順)。演出に渡す。ゲームの状態には含めない */
  events: OshikuraChainEvent[]
}

/**
 * untilSeconds (開始からの秒) まで進める。元の state は変えない
 * - 入力 (input) は、進める間ずっと同じものとして扱う (隠れている間は、キー入力がないため)
 * - spawns は、到着時刻 (atSeconds) の順に並んでいなくてもよい。届いた時刻の刻みで出現する
 * - ゲームオーバーになったら、そこで止まる (残りのコメントは捨てる)
 */
export const advance = (
  state: GameState,
  config: OshikuraChainConfig,
  untilSeconds: number,
  input: HeroInput = NO_INPUT,
  spawns: readonly SpawnRequest[] = [],
  rng: Rng = Math.random,
  maxSteps: number = MAX_STEPS_PER_ADVANCE,
  locale: string = 'ja',
  /** ことば分割の locale (locale が random / custom のときは UI の言語を渡す) */
  splitLocale: string = locale
): AdvanceResult => {
  if (state.over) return { state, pending: [], reachedStepLimit: false, events: [] }
  // 1 刻みも進まないなら、複製せずにそのまま返す (毎フレーム呼んでも軽い)
  if (state.elapsed + STEP_SECONDS > untilSeconds + 1e-9)
    return { state, pending: [...spawns], reachedStepLimit: false, events: [] }

  const s = cloneState(state)
  const queue = [...spawns].sort((a, b) => a.atSeconds - b.atSeconds)
  const events: OshikuraChainEvent[] = []
  let next = 0
  let steps = 0
  while (!s.over && s.elapsed + STEP_SECONDS <= untilSeconds + 1e-9 && steps < maxSteps) {
    const stepEnd = s.elapsed + STEP_SECONDS
    while (next < queue.length && queue[next].atSeconds <= stepEnd + 1e-9)
      spawnOne(s, config, queue[next++], rng, events, splitLocale)
    stepOnce(s, config, input, events, rng, locale)
    steps++
  }

  const reachedStepLimit = !s.over && s.elapsed + STEP_SECONDS <= untilSeconds + 1e-9
  return { state: s, pending: s.over ? [] : queue.slice(next), reachedStepLimit, events }
}

/** 貢献度の順位 (生んだ秒数の多い順。同じなら出現数の多い順) */
export const getContributionRanking = (state: GameState): Contribution[] =>
  Object.values(state.contributions).sort((a, b) => b.seconds - a.seconds || b.spawned - a.spawned)
