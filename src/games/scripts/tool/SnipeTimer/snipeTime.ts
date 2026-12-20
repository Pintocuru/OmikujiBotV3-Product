// products/src/games/scripts/tool/SnipeTimer/snipeTime.ts
// スナイプタイマーの時刻パース(旧 NextTimer の TimerAbsolute を、状態を持たない関数にしたもの)。
// このスクリプト(execute)と、UI(useSnipeTimerCore)が使う。

/** 秒数を丸める単位 */
export const SNIPE_SECOND_ADJUSTS = [10, 15, 20, 30] as const
export type SnipeSecondAdjust = (typeof SNIPE_SECOND_ADJUSTS)[number]

/** 目標時刻までの最大秒数の上限(12 時間) */
export const SNIPE_MAX_SECONDS_LIMIT = 43200

export type SnipeTimeLimits = {
  minSeconds: number // 目標時刻までの最低秒数
  maxSeconds: number // 目標時刻までの最大秒数(SNIPE_MAX_SECONDS_LIMIT で頭打ち)
  secondAdjust: SnipeSecondAdjust // 秒数を丸める単位(60 の約数)
}

// ---- 表記のパターン ----
// 入力は先に NFKC で正規化する(全角の数字・英字・「：」は半角になる)ので、半角だけを書く。
// 表記ゆれに対応するときは、ここの単位・区切りだけを直す(すべてのパターンがここから作られる)
const DIGITS = '[0-9]{1,2}'
const UNIT_SECOND = '(?:秒|びょう|s)'
const UNIT_MINUTE = '(?:分|ふん|ぷん|m)'
const HOUR_SEPARATOR = '(?::|時|じ|h)'
const NOT_AFTER_DIGIT = '(?<![0-9])'

/** 相対時間: 10分後 / 30秒後 / 5m後 */
const RELATIVE_PATTERN = new RegExp(`${NOT_AFTER_DIGIT}([0-9]{1,3})\\s*(${UNIT_SECOND}|${UNIT_MINUTE})\\s*後`, 'i')

/**
 * 時刻: 14:30 / 14:30:45 / 14時30分 / 14時30分45秒 / 14h30
 * 1: 時 / 2: 分 / 3: 秒(「:秒」の形) / 4: 秒(「分」のあとの形)
 */
const CLOCK_PATTERN = new RegExp(
  `${NOT_AFTER_DIGIT}(${DIGITS})\\s*${HOUR_SEPARATOR}\\s*(${DIGITS})` +
    `(?:\\s*:\\s*(${DIGITS})(?:\\s*${UNIT_SECOND})?|\\s*${UNIT_MINUTE}(?:\\s*(${DIGITS})(?:\\s*${UNIT_SECOND})?)?)?`,
  'i'
)

/** 分だけ: 30分 */
const MINUTES_ONLY_PATTERN = new RegExp(`${NOT_AFTER_DIGIT}(${DIGITS})\\s*${UNIT_MINUTE}`, 'i')

const IS_MINUTE_UNIT = new RegExp(`^${UNIT_MINUTE}$`, 'i')

// 全角を半角にし(NFKC)、HTML タグ(絵文字などの <img>)を削る
const normalizeInput = (input: string): string => input.normalize('NFKC').replace(/<[^>]*>/g, '')

const maxSecondsOf = (limits: SnipeTimeLimits): number => Math.min(limits.maxSeconds, SNIPE_MAX_SECONDS_LIMIT)

// ミリ秒を捨て、秒を secondAdjust の倍数に切り上げる(60 になれば、分・時・日に繰り上がる)
const roundUpSeconds = (date: Date, secondAdjust: number): Date => {
  const rounded = new Date(date.getTime())
  rounded.setMilliseconds(0)
  rounded.setSeconds(Math.ceil(rounded.getSeconds() / secondAdjust) * secondAdjust)
  return rounded
}

// 目標時刻までの秒数を、最低・最大秒数に収める(範囲外なら、now を基準にした範囲の端にする)
const clampToLimits = (target: Date, limits: SnipeTimeLimits, now: Date): Date => {
  const minSeconds = Math.max(limits.minSeconds, limits.secondAdjust)
  const maxSeconds = maxSecondsOf(limits)
  const diffSeconds = Math.floor((target.getTime() - now.getTime()) / 1000)

  if (diffSeconds >= minSeconds && diffSeconds <= maxSeconds) return target
  const clamped = new Date(now.getTime() + (diffSeconds < minSeconds ? minSeconds : maxSeconds) * 1000)
  clamped.setMilliseconds(0)
  return clamped
}

// 相対時間(例: 10分後)。日をまたいでも、そのまま足し算で求める
const parseRelative = (match: RegExpMatchArray, limits: SnipeTimeLimits, now: Date): Date | null => {
  const value = Number(match[1])
  if (value <= 0) return null

  const seconds = IS_MINUTE_UNIT.test(match[2]) ? value * 60 : value
  const target = roundUpSeconds(new Date(now.getTime() + seconds * 1000), limits.secondAdjust)
  return clampToLimits(target, limits, now)
}

// 時刻(例: 14:30:45)。今日のその時刻(過ぎていれば明日)。最大秒数より先の時刻は、タイマーのコメントではないとみなして null
const parseClock = (match: RegExpMatchArray, limits: SnipeTimeLimits, now: Date): Date | null => {
  const hours = Number(match[1])
  const minutes = Number(match[2])
  const seconds = Number(match[3] ?? match[4] ?? 0)
  if (hours >= 24 || minutes >= 60 || seconds >= 60) return null

  const today = new Date(now.getTime())
  today.setHours(hours, minutes, seconds, 0)
  return alignToNext(today, limits, now)
}

// 分だけ(例: 30分)。次にその分になる時刻
const parseMinutesOnly = (match: RegExpMatchArray, limits: SnipeTimeLimits, now: Date): Date | null => {
  const minutes = Number(match[1])
  if (minutes >= 60) return null

  const target = new Date(now.getTime())
  target.setMinutes(minutes, 0, 0)
  if (target <= now) target.setHours(target.getHours() + 1)
  return clampToLimits(target, limits, now)
}

// 秒を丸め、今より先の時刻(過ぎていれば翌日)にして、最低・最大秒数に収める。最大秒数より先なら null
const alignToNext = (time: Date, limits: SnipeTimeLimits, now: Date): Date | null => {
  const target = roundUpSeconds(time, limits.secondAdjust)
  if (target <= now) target.setDate(target.getDate() + 1)
  const diffSeconds = Math.floor((target.getTime() - now.getTime()) / 1000)
  return diffSeconds <= maxSecondsOf(limits) ? clampToLimits(target, limits, now) : null
}

/**
 * コメントから目標時刻を取り出す(相対 → 時刻 → 分だけ の順に試す)
 * 時刻の表記が無ければ null。あれば最低・最大秒数に収めた目標時刻を返す
 */
export const parseSnipeTime = (input: string, limits: SnipeTimeLimits, now: Date = new Date()): Date | null => {
  const text = normalizeInput(input)

  const relative = text.match(RELATIVE_PATTERN)
  if (relative) return parseRelative(relative, limits, now)

  const clock = text.match(CLOCK_PATTERN)
  if (clock) return parseClock(clock, limits, now)

  const minutesOnly = text.match(MINUTES_ONLY_PATTERN)
  if (minutesOnly) return parseMinutesOnly(minutesOnly, limits, now)

  return null
}

/**
 * 指定した時刻を、秒数を丸める単位にそろえて最低・最大秒数に収める(クリックで開始するとき用)
 * 最大秒数より先の時刻は null
 */
export const alignSnipeTime = (date: Date, limits: SnipeTimeLimits, now: Date = new Date()): Date | null => {
  const target = roundUpSeconds(date, limits.secondAdjust)
  const diffSeconds = Math.floor((target.getTime() - now.getTime()) / 1000)
  return diffSeconds <= maxSecondsOf(limits) ? clampToLimits(target, limits, now) : null
}
