// products/src/games/scripts/tool/SnipeTimer/snipeTime.test.ts
import { describe, expect, it } from 'vitest'
import { alignSnipeTime, parseSnipeTime, type SnipeTimeLimits } from './snipeTime'

const limits: SnipeTimeLimits = { minSeconds: 10, maxSeconds: 300, secondAdjust: 10 }
const wide: SnipeTimeLimits = { minSeconds: 10, maxSeconds: 43200, secondAdjust: 10 }
// 2026-11-13 21:00:03(ローカル時刻)
const now = () => new Date(2026, 10, 13, 21, 0, 3, 250)

const hms = (d: Date | null) => d && [d.getHours(), d.getMinutes(), d.getSeconds()].join(':')
const parse = (input: string, l: SnipeTimeLimits = limits, at: Date = now()) => hms(parseSnipeTime(input, l, at))

describe('parseSnipeTime: 相対時間', () => {
  it('30秒後は 10 秒単位に切り上げる', () => {
    expect(parse('30秒後')).toBe('21:0:40')
  })

  it('全角・分表記(２分後)', () => {
    expect(parse('２分後')).toBe('21:2:10')
  })

  it.each(['5m後', '5M後', '5分後', '5ふん後', '5ぷん後', '5 分 後'])('分の表記ゆれ: %s', (input) => {
    expect(parse(input, wide)).toBe('21:5:10')
  })

  it('日をまたぐ相対時間も、足し算のとおりになる(23:55 の 10分後 は翌日 0:05)', () => {
    const late = new Date(2026, 10, 13, 23, 55, 0, 0)
    const target = parseSnipeTime('10分後', wide, late)!
    expect(hms(target)).toBe('0:5:0')
    expect(target.getDate()).toBe(14)
  })

  it('最大秒数を超えたら最大に収める', () => {
    const target = parseSnipeTime('50分後', limits, now())!
    expect(Math.floor((target.getTime() - now().getTime()) / 1000)).toBeLessThanOrEqual(300)
  })

  it('最低秒数に満たなければ引き上げる', () => {
    const target = parseSnipeTime('1秒後', limits, now())!
    expect(target.getTime() - now().getTime()).toBeGreaterThanOrEqual(9000)
  })

  it('0 や「時間」は対象外', () => {
    expect(parse('0分後')).toBeNull()
    expect(parse('3時間後')).toBeNull()
  })
})

describe('parseSnipeTime: 時刻', () => {
  it.each(['21:03', '21時3分', '21時03分', '21h03', '21H03', '２１：０３', '21 : 03', '21じ3ふん'])(
    '表記ゆれ: %s',
    (input) => {
      expect(parse(input)).toBe('21:3:0')
    }
  )

  it('秒つき(21:03:25 / 21時3分25秒)は 10 秒単位に切り上げる', () => {
    expect(parse('21:03:25')).toBe('21:3:30')
    expect(parse('21時3分25秒')).toBe('21:3:30')
  })

  it('HTML タグ(絵文字の img など)は読み飛ばす', () => {
    expect(parse('<img alt="a" src="b">21:03')).toBe('21:3:0')
  })

  it('範囲外の時刻(25:00, 12:60)は対象外', () => {
    expect(parse('25:00', wide)).toBeNull()
    expect(parse('12:60', wide)).toBeNull()
  })

  it('最低秒数に満たなければ引き上げる', () => {
    const target = parseSnipeTime('21:00:05', limits, now())!
    expect(target.getTime() - now().getTime()).toBeGreaterThanOrEqual(9000)
  })

  it('過ぎた時刻は翌日。最大秒数より先なら対象外', () => {
    expect(parse('04:00', wide)).toBe('4:0:0')
    expect(parseSnipeTime('04:00', wide, now())!.getDate()).toBe(14)
    expect(parse('20:00', wide)).toBeNull() // 翌日の 20:00 は 23 時間先
    expect(parse('23:00')).toBeNull()
  })

  it('日をまたぐ時刻(23:59:55 の少し前に 0:00)', () => {
    const late = new Date(2026, 10, 13, 23, 59, 50, 0)
    const target = parseSnipeTime('0:00', wide, late)!
    expect(hms(target)).toBe('0:0:0')
    expect(target.getDate()).toBe(14)
  })
})

describe('parseSnipeTime: 分だけ', () => {
  it('次にその分になる時刻', () => {
    expect(parse('5分', wide)).toBe('21:5:0')
  })

  it('いまの分を過ぎていれば、次の時間', () => {
    expect(parse('0分', wide, new Date(2026, 10, 13, 21, 58, 10))).toBe('22:0:0')
    expect(parse('5分', wide, new Date(2026, 10, 13, 21, 58, 10))).toBe('22:5:0')
  })

  it('60 分以上は対象外', () => {
    expect(parse('75分', wide)).toBeNull()
  })
})

describe('parseSnipeTime: 対象外', () => {
  it.each(['こんにちは', '', '100', '2026/11/13'])('時刻の表記が無ければ null: %j', (input) => {
    expect(parse(input)).toBeNull()
  })
})

describe('alignSnipeTime', () => {
  it('現在時刻 + 30 秒を 10 秒単位にそろえる', () => {
    const base = now()
    expect(hms(alignSnipeTime(new Date(base.getTime() + 30_000), limits, base))).toBe('21:0:40')
  })

  it('日をまたぐ時刻も、そのまま扱う', () => {
    const late = new Date(2026, 10, 13, 23, 59, 50, 0)
    const target = alignSnipeTime(new Date(late.getTime() + 15_000), limits, late)!
    expect(hms(target)).toBe('0:0:10')
    expect(target.getDate()).toBe(14)
  })

  it('最大秒数より先なら null、最低秒数に満たなければ引き上げる', () => {
    const base = now()
    expect(alignSnipeTime(new Date(base.getTime() + 600_000), limits, base)).toBeNull()
    const near = alignSnipeTime(new Date(base.getTime() + 1_000), limits, base)!
    expect(near.getTime() - base.getTime()).toBeGreaterThanOrEqual(9000)
  })
})
