// products/src/console/game/OshikuraChain/scripts/oshikuraChainEngine.test.ts
import { describe, expect, it } from 'vitest'
import { createConfigForDifficulty, type OshikuraChainConfig } from './oshikuraChainConfig'
import {
  advance,
  createGame,
  getContributionRanking,
  multiplierOf,
  type GameState,
  type OshikuraChainEvent,
  type ParticipantIcon,
  type SpawnRequest,
  type Word,
  DEFAULT_GRID,
} from './oshikuraChainEngine'
import type { HeroInput } from '../../common/heroInput'
import { getGiantIconTraits, getParticipantIconTraits } from './participantIconTraits'
import { createRng } from '../../common/rng'

// 配信スタイル1 (まったり): iconSeconds 5 / wordSeconds 1 / multiplierRisePerMinute 0.2 / maxSeconds 1800 / multiplierMax 5
const config = createConfigForDifficulty(1)

const icon = (id: number, col: number, row: number, userId = `u${id}`): ParticipantIcon => ({
  id,
  userId,
  userName: userId,
  profileImage: '',
  traits: getParticipantIconTraits(userId),
  col,
  row,
  prevCol: col,
  prevRow: row,
  movedAt: 0,
})

const word = (id: number, col: number, row: number, patch: Partial<Word> = {}): Word => ({
  id,
  kind: 'normal',
  userId: 'u1',
  userName: 'u1',
  profileImage: '',
  text: 'ことば',
  col,
  row,
  prevCol: col,
  prevRow: row,
  movedAt: 0,
  expiresAt: 999,
  ...patch,
})

const stateWith = (patch: Partial<GameState>, cfg: OshikuraChainConfig = config): GameState => {
  const state = createGame(cfg)
  Object.assign(state, patch)
  return state
}

const run = (
  state: GameState,
  untilSeconds: number,
  input: HeroInput = { dx: 0, dy: 0 },
  spawns: SpawnRequest[] = [],
  cfg: OshikuraChainConfig = config
) => advance(state, cfg, untilSeconds, input, spawns, createRng(42))

const scoresOf = (events: OshikuraChainEvent[]) => events.filter((e) => e.type === 'score')

describe('連鎖', () => {
  it('得点で連鎖が増え、獲得秒数に連鎖数が掛かる', () => {
    const state = stateWith({
      icons: [icon(1, 0, 3), icon(2, 1, 3)],
      hero: { col: 2, row: 3, cooldown: 0 },
      nextId: 3,
    })
    const result = run(state, 2, { dx: -1, dy: 0 })
    const scores = scoresOf(result.events)
    expect(scores.map((s) => (s.type === 'score' ? s.seconds : 0))).toEqual([5, 10])
    expect(result.state.chain).toBe(2)
    expect(result.state.bestChain).toBe(2)
    expect(result.state.chainTotal).toBe(15)
  })

  it('得点のない動きで連鎖が切れる', () => {
    const state = stateWith({ chain: 3, chainTotal: 30, hero: { col: 5, row: 3, cooldown: 0 } })
    const result = run(state, 0.1, { dx: -1, dy: 0 })
    expect(result.state.chain).toBe(0)
    expect(result.events).toContainEqual({ type: 'chainBreak', chain: 3, total: 30 })
  })

  it('止まっているだけでは連鎖は切れない', () => {
    const state = stateWith({ chain: 3, chainTotal: 30 })
    const result = run(state, 1)
    expect(result.state.chain).toBe(3)
    expect(result.events.some((e) => e.type === 'chainBreak')).toBe(false)
  })

  // 仕様: 壁際で押し続けても連鎖を維持できるようにするため (そうしないと壁際の連鎖が成立しない)
  it('壁に向かって押しても (動けない) 連鎖は切れない', () => {
    const state = stateWith({ chain: 2, chainTotal: 15, hero: { col: 0, row: 3, cooldown: 0 } })
    const result = run(state, 0.5, { dx: -1, dy: 0 })
    expect(result.state.chain).toBe(2)
  })
})

describe('獲得秒数', () => {
  it('ことばは wordSeconds × 連鎖数', () => {
    const state = stateWith({ words: [word(1, 0, 3)], hero: { col: 1, row: 3, cooldown: 0 }, nextId: 2 })
    const result = run(state, 0.5, { dx: -1, dy: 0 })
    expect(scoresOf(result.events)).toMatchObject([{ source: 'word', seconds: 1, chain: 1 }])
  })

  it('巨大アイコンは 5 倍 (連鎖数は増やさない)', () => {
    const giant = { ...icon(1, 0, 3), traits: getGiantIconTraits('u1') }
    const state = stateWith({ icons: [giant], hero: { col: 2, row: 3, cooldown: 0 }, nextId: 2 })
    const result = run(state, 0.5, { dx: -1, dy: 0 })
    expect(scoresOf(result.events)).toMatchObject([{ source: 'icon', seconds: 25, applied: 25, chain: 1 }])
    expect(result.state.contributions['u1'].seconds).toBe(25)
  })

  // 仕様: 巨大アイコンは、一部でも盤外に出た時点で得点になる
  it('右へ押すと、左上が盤内でも得点になる', () => {
    const giant = { ...icon(1, DEFAULT_GRID.cols - 2, 3), traits: getGiantIconTraits('u1') }
    const state = stateWith({ icons: [giant], hero: { col: DEFAULT_GRID.cols - 3, row: 3, cooldown: 0 }, nextId: 2 })
    const result = run(state, 0.05, { dx: 1, dy: 0 })
    expect(scoresOf(result.events)).toHaveLength(1)
    expect(result.state.icons).toHaveLength(0)
  })

  it('耐久では maxSeconds で頭打ちになる (貢献度は全額数える)', () => {
    const state = stateWith({
      icons: [icon(1, 0, 3)],
      hero: { col: 1, row: 3, cooldown: 0 },
      nextId: 2,
      timeLeft: config.maxSeconds - 2,
    })
    const result = run(state, 0.05, { dx: -1, dy: 0 })
    expect(scoresOf(result.events)).toMatchObject([{ seconds: 5, applied: 2 }])
    expect(result.state.gainedSeconds).toBe(2)
    expect(result.state.contributions['u1'].seconds).toBe(5)
    expect(result.state.timeLeft).toBeCloseTo(config.maxSeconds - 0.05)
  })
})

describe('倍率', () => {
  it('時間経過で上がり、上限 5 倍で止まる', () => {
    expect(multiplierOf(0, 0, config)).toBe(1)
    expect(multiplierOf(300, 0, config)).toBe(2)
    expect(multiplierOf(100000, 0, config)).toBe(5)
  })

  it('爆発の加熱で基準が負でも、ギフトは金額ぶんだけ冷やす', () => {
    const state = stateWith({ elapsed: 10, multiplierResetAt: -170, timeLeft: 1200 })
    const before = multiplierOf(10.05, -170, config)
    const result = run(state, 10.05, { dx: 0, dy: 0 }, [
      { atSeconds: 10, userId: 'g', userName: 'g', profileImage: '', giftPrice: 100 },
    ])
    expect(multiplierOf(10, result.state.multiplierResetAt, config)).toBeCloseTo(before - 0.1, 1)
  })

  it('初見コメントで 1 に戻る', () => {
    const state = stateWith({ elapsed: 300, multiplierResetAt: 0, multiplierLevel: 2, timeLeft: 1200 })
    const result = run(state, 300.2, { dx: 0, dy: 0 }, [
      { atSeconds: 300.05, userId: 'new', userName: 'new', profileImage: '', isFirst: true },
    ])
    expect(result.state.multiplierResetAt).toBeGreaterThan(299)
    expect(multiplierOf(result.state.elapsed, result.state.multiplierResetAt, config)).toBeCloseTo(1)
    expect(result.events.some((e) => e.type === 'multiplierReset')).toBe(true)
  })
})

describe('巨大アイコン', () => {
  it('120 秒経過後の最初の出現が巨大化し、次の権利は 240 秒になる', () => {
    const state = stateWith({ elapsed: 120.9, timeLeft: 1200 })
    const result = run(state, 121.2, { dx: 0, dy: 0 }, [
      { atSeconds: 121, userId: 'u1', userName: 'u1', profileImage: '' },
    ])
    expect(result.events).toContainEqual(expect.objectContaining({ type: 'iconSpawn', isBoss: true }))
    expect(result.state.icons[0].traits.kind).toBe('boss')
    expect(result.state.nextGiantAt).toBe(240)
  })

  it('外周のマスにかからない位置に降る', () => {
    // 外周より内側は、右下の 2×2 (左上が 8, 4) だけが空くように塞ぐ。外周は丸ごと空いている
    const { cols, rows } = DEFAULT_GRID
    const blockers = [
      ...[2, 4].flatMap((row) => [2, 4, 6, 8].filter((col) => col !== 8 || row !== 4).map((col) => [col, row])),
      [7, 3],
      [9, 3],
      [7, 5],
    ]
    const icons = blockers.map(([col, row], i) => icon(i + 1, col, row))
    const state = stateWith({ elapsed: 120, icons, hero: { col: 0, row: 0, cooldown: 0 }, nextId: icons.length + 1 })
    const result = run(state, 120.05, { dx: 0, dy: 0 }, [
      { atSeconds: 120, userId: 'u', userName: 'u', profileImage: '' },
    ])
    expect(result.state.icons.at(-1)).toMatchObject({ col: cols - 3, row: rows - 3 })
  })

  it('120 秒前は巨大化しない', () => {
    const state = stateWith({ elapsed: 118.9, timeLeft: 1200 })
    const result = run(state, 119.2, { dx: 0, dy: 0 }, [
      { atSeconds: 119, userId: 'u1', userName: 'u1', profileImage: '' },
    ])
    expect(result.events).toContainEqual(expect.objectContaining({ type: 'iconSpawn', isBoss: false }))
    expect(result.state.nextGiantAt).toBe(120)
  })

  it('2x2 の空きがないときは通常サイズで出て、権利が持ち越される', () => {
    const small = createGame(config, { cols: 4, rows: 3 })
    // 市松模様に置くと、どの 2x2 にも必ずアイコンが入る (主人公は (2,1))
    small.icons = [icon(1, 0, 0), icon(2, 2, 0), icon(3, 1, 1), icon(4, 3, 1), icon(5, 0, 2), icon(6, 2, 2)]
    small.nextId = 7
    small.elapsed = 120.9
    small.timeLeft = 1200
    const result = run(small, 121.2, { dx: 0, dy: 0 }, [
      { atSeconds: 121, userId: 'u9', userName: 'u9', profileImage: '' },
    ])
    expect(result.events).toContainEqual(expect.objectContaining({ type: 'iconSpawn', isBoss: false }))
    expect(result.state.nextGiantAt).toBe(120)
  })
})

describe('ことば', () => {
  it('上限を超えると古いものから消える', () => {
    const words = Array.from({ length: 30 }, (_, i) => word(i + 1, i % 10, Math.floor(i / 10)))
    const state = stateWith({ words, nextId: 31 })
    const result = run(state, 0.2, { dx: 0, dy: 0 }, [
      { atSeconds: 0.05, userId: 'u1', userName: 'u1', profileImage: '', comment: 'ありがとうございます' },
    ])
    expect(result.state.words).toHaveLength(30)
    expect(result.state.words.some((w) => w.id === 1)).toBe(false)
    expect(result.state.words.some((w) => w.id === 2)).toBe(false)
    expect(result.state.words.map((w) => w.text)).toContain('ありがとう')
  })

  it('押されないと爆発し、周囲 8 マスが消える (得点なし、連鎖は切れない)', () => {
    const state = stateWith({
      words: [word(1, 5, 2, { expiresAt: 0.1 }), word(2, 6, 2), word(3, 9, 2)],
      icons: [icon(4, 4, 2), icon(5, 8, 2)],
      nextId: 6,
      chain: 2,
      chainTotal: 15,
    })
    const result = run(state, 0.3)
    expect(result.state.words.map((w) => w.id)).toEqual([3])
    expect(result.state.icons.map((n) => n.id)).toEqual([5])
    // 減る秒数: アイコン 5×1 + ことば 1×2 = 7 秒 (アイコン → ことばの順に数える)
    expect(result.events).toContainEqual(
      expect.objectContaining({ type: 'wordExplode', id: 1, victims: [2], victimCount: 2, penaltySeconds: 7 })
    )
    expect(result.events).toContainEqual(expect.objectContaining({ type: 'iconRemoved', id: 4, cause: 'exploded' }))
    expect(result.state.chain).toBe(2)
    expect(result.state.gainedSeconds).toBe(0)
    expect(result.state.timeLeft).toBeCloseTo(1200 - 7 - 0.3 * 1.1, 1)
  })

  it('巻き込み 0 個では秒数は減らないが、倍率は上がる', () => {
    const state = stateWith({ words: [word(1, 5, 2, { expiresAt: 0 })], nextId: 2, timeLeft: 1200 })
    const result = run(state, 0.1)
    expect(result.events).toContainEqual(
      expect.objectContaining({ type: 'wordExplode', victimCount: 0, penaltySeconds: 0 })
    )
    expect(multiplierOf(result.state.elapsed, result.state.multiplierResetAt, config)).toBeCloseTo(1.1, 1)
  })

  it('巻き込み 1 個は基本秒数 × 1、3 個は ×1 + ×2 + ×3', () => {
    const one = run(
      stateWith({ words: [word(1, 5, 2, { expiresAt: 0 })], icons: [icon(2, 5, 3)], nextId: 3, timeLeft: 1200 }),
      0.1
    )
    expect(one.events).toContainEqual(expect.objectContaining({ type: 'wordExplode', penaltySeconds: 5 }))
    const three = run(
      stateWith({
        words: [word(1, 5, 2, { expiresAt: 0 }), word(2, 6, 2)],
        icons: [icon(3, 4, 2), icon(4, 5, 3)],
        nextId: 5,
        timeLeft: 1200,
      }),
      0.1
    )
    // アイコン 5×1 + アイコン 5×2 + ことば 1×3 = 18
    expect(three.events).toContainEqual(
      expect.objectContaining({ type: 'wordExplode', victimCount: 3, penaltySeconds: 18 })
    )
  })

  it('倍率は上限 multiplierMax を超えない', () => {
    const state = stateWith({
      words: [word(1, 5, 2, { expiresAt: 6000 })],
      nextId: 2,
      elapsed: 6000,
      multiplierResetAt: 0,
      multiplierLevel: 5,
      timeLeft: 1200,
    })
    const result = run(state, 6000.1)
    expect(multiplierOf(result.state.elapsed, result.state.multiplierResetAt, config)).toBe(5)
  })

  it('爆発で残り時間が 0 以下になったらゲームオーバーになる', () => {
    const state = stateWith({
      words: [word(1, 5, 2, { expiresAt: 0 })],
      icons: [icon(2, 5, 3)],
      nextId: 3,
      timeLeft: 3,
    })
    const result = run(state, 0.5)
    expect(result.state.over).toBe(true)
    expect(result.state.timeLeft).toBe(0)
    expect(result.events).toContainEqual({ type: 'gameOver', cleared: false })
  })

  it('タイムアタックでは獲得秒数から引き、倍率は上げない', () => {
    const taConfig = createConfigForDifficulty(1, 'timeAttack')
    const state = stateWith(
      {
        words: [word(1, 5, 2, { expiresAt: 0 }), word(2, 6, 2)],
        icons: [icon(3, 4, 2)],
        nextId: 4,
        gainedSeconds: 100,
      },
      taConfig
    )
    const result = run(state, 0.1, { dx: 0, dy: 0 }, [], taConfig)
    // アイコン 5×1 + ことば 1×2 = 7
    expect(result.state.gainedSeconds).toBe(93)
    expect(result.state.multiplierResetAt).toBe(0)
  })

  it('保護されたことばは爆発しない', () => {
    const state = stateWith({ words: [word(1, 5, 2, { expiresAt: 0, protected: true })], nextId: 2 })
    const result = run(state, 0.3)
    expect(result.state.words).toHaveLength(1)
  })

  it('移動するたびに残り時間が +10 秒される', () => {
    const state = stateWith({
      words: [word(1, 4, 3, { expiresAt: 3 })],
      hero: { col: 5, row: 3, cooldown: 0 },
      nextId: 2,
    })
    const result = run(state, 0.1, { dx: -1, dy: 0 })
    expect(result.state.words[0].col).toBe(3)
    expect(result.state.words[0].expiresAt).toBe(13)
  })

  it('残り時間は 30 秒で頭打ちになる', () => {
    const state = stateWith({
      words: [word(1, 4, 3, { expiresAt: 25 })],
      hero: { col: 5, row: 3, cooldown: 0 },
      nextId: 2,
    })
    const result = run(state, 0.1, { dx: -1, dy: 0 })
    // 移動は開始直後の刻み (elapsed 0) で起きるので、上限は 0 + 30
    expect(result.state.words[0].expiresAt).toBe(30)
  })

  it('保護中は上限なしで延びる', () => {
    const state = stateWith({
      words: [word(1, 4, 3, { expiresAt: 25, protected: true })],
      hero: { col: 5, row: 3, cooldown: 0 },
      nextId: 2,
    })
    const result = run(state, 0.1, { dx: -1, dy: 0 })
    expect(result.state.words[0].expiresAt).toBe(35)
  })

  it('押し出し (得点) では加算されない', () => {
    const state = stateWith({
      words: [word(1, 0, 3, { expiresAt: 3 })],
      hero: { col: 1, row: 3, cooldown: 0 },
      nextId: 2,
    })
    const result = run(state, 0.1, { dx: -1, dy: 0 })
    expect(result.state.words).toHaveLength(0)
    expect(scoresOf(result.events)).toHaveLength(1)
  })
})

describe('wordsOnly (ことばだけの追加)', () => {
  it('アイコンを出さず、ことばだけ降る。初見リセットもしない', () => {
    const result = run(stateWith({ timeLeft: 1200, multiplierResetAt: 0 }), 0.1, undefined, [
      {
        atSeconds: 0,
        userId: 'u1',
        userName: 'u1',
        profileImage: '',
        comment: 'ことば',
        wordsOnly: true,
        isFirst: true,
      },
    ])
    expect(result.state.icons).toHaveLength(0)
    expect(result.state.words.length).toBeGreaterThan(0)
    expect(result.events.some((e) => e.type === 'multiplierReset')).toBe(false)
  })
})

describe('ことばの種類 (ボーナス語・危険語)', () => {
  const spawnKind = (elapsed: number, roll: number) => {
    const state = stateWith({ elapsed, timeLeft: 1200 })
    const result = advance(
      state,
      config,
      elapsed + 0.2,
      { dx: 0, dy: 0 } as const,
      [{ atSeconds: elapsed + 0.05, userId: 'u1', userName: 'u1', profileImage: '', comment: 'ありがとう' }],
      () => roll
    )
    return result.state.words[0]?.kind
  }

  it('出現し始める時刻と確率 (乱数固定)', () => {
    expect(spawnKind(60, 0)).toBe('normal') // 120 秒前はボーナス語も出ない
    expect(spawnKind(200, 0)).toBe('bonus')
    expect(spawnKind(200, 0.1)).toBe('normal') // ボーナス率 0.08 を超えたら普通
    expect(spawnKind(400, 0)).toBe('danger')
    expect(spawnKind(400, 0.1)).toBe('bonus') // 危険 0.08 の次がボーナス 0.08
    expect(spawnKind(400, 0.5)).toBe('normal')
  })

  it('ボーナス語は触れる前は爆発し、押されると安定して爆発しなくなる', () => {
    const untouched = run(stateWith({ words: [word(1, 5, 2, { kind: 'bonus', expiresAt: 0 })], nextId: 2 }), 0.1)
    expect(untouched.events).toContainEqual(expect.objectContaining({ type: 'wordExplode', kind: 'bonus' }))
    const pushedOnce = run(
      stateWith({
        words: [word(1, 4, 3, { kind: 'bonus', expiresAt: 3 })],
        hero: { col: 5, row: 3, cooldown: 0 },
        nextId: 2,
        timeLeft: 1200,
      }),
      0.1,
      { dx: -1, dy: 0 }
    )
    const pushed = run(pushedOnce.state, 20)
    expect(pushed.state.words).toHaveLength(1)
    expect(pushed.state.words[0].stable).toBe(true)
    // 安定化のイベントは、安定した瞬間に 1 回だけ出る (効果音用)
    expect(pushedOnce.events.filter((e) => e.type === 'bonusStable')).toHaveLength(1)
    const pushedAgain = run(pushed.state, 0.1, { dx: -1, dy: 0 })
    expect(pushedAgain.events.filter((e) => e.type === 'bonusStable')).toHaveLength(0)
  })

  it('ボーナス語の得点は iconSeconds、巻き込まれたときの基本秒数も iconSeconds', () => {
    const scored = run(
      stateWith({ words: [word(1, 0, 3, { kind: 'bonus' })], hero: { col: 1, row: 3, cooldown: 0 }, nextId: 2 }),
      0.1,
      { dx: -1, dy: 0 }
    )
    expect(scoresOf(scored.events)).toMatchObject([{ source: 'word', seconds: 5, chain: 1 }])
    const victim = run(
      stateWith({ words: [word(1, 5, 2, { expiresAt: 0 }), word(2, 6, 2, { kind: 'bonus' })], nextId: 3 }),
      0.1
    )
    expect(victim.events).toContainEqual(expect.objectContaining({ type: 'wordExplode', penaltySeconds: 5 }))
  })

  it('危険語の爆発は減る秒数と倍率の増加が 3 倍、巻き込まれた危険語は普通と同じ', () => {
    const danger = run(
      stateWith({
        words: [word(1, 5, 2, { kind: 'danger', expiresAt: 0 })],
        icons: [icon(2, 5, 3)],
        nextId: 3,
        timeLeft: 1200,
      }),
      0.1
    )
    expect(danger.events).toContainEqual(
      expect.objectContaining({ type: 'wordExplode', kind: 'danger', penaltySeconds: 15 })
    )
    expect(multiplierOf(danger.state.elapsed, danger.state.multiplierResetAt, config)).toBeCloseTo(1.3, 1)
    const victim = run(
      stateWith({ words: [word(1, 5, 2, { expiresAt: 0 }), word(2, 6, 2, { kind: 'danger' })], nextId: 3 }),
      0.1
    )
    expect(victim.events).toContainEqual(expect.objectContaining({ type: 'wordExplode', penaltySeconds: 1 }))
  })

  it('ギフトの保護が切れても、安定したボーナス語は爆発しない', () => {
    const state = stateWith({
      words: [word(1, 5, 2, { kind: 'bonus', stable: true, expiresAt: 0 })],
      nextId: 2,
      timeLeft: 1200,
      wordProtectUntil: 1,
    })
    const result = run(state, 5, { dx: 0, dy: 0 }, [
      { atSeconds: 0.05, userId: 'g1', userName: 'g1', profileImage: '', giftPrice: 100 },
    ])
    expect(result.state.words.some((w) => w.id === 1)).toBe(true)
  })
})

describe('ギフト', () => {
  it('既存ワードを保護し、倍率を冷まし、アイコンとことばも出す', () => {
    const state = stateWith({
      words: [word(1, 5, 2)],
      nextId: 2,
      elapsed: 600,
      multiplierResetAt: 0,
      multiplierLevel: 3,
      timeLeft: 1200,
    })
    const result = run(state, 600.2, { dx: 0, dy: 0 }, [
      { atSeconds: 600.05, userId: 'g1', userName: 'g1', profileImage: '', comment: 'ありがとう', giftPrice: 3000 },
    ])
    expect(result.events).toContainEqual(
      expect.objectContaining({ type: 'giftReceived', price: 3000, protectSeconds: 30, coolAmount: 3 })
    )
    expect(result.state.words.find((w) => w.id === 1)?.protected).toBe(true)
    expect(result.state.words.some((w) => w.text === 'ありがとう' && w.protected)).toBe(true)
    expect(result.state.icons.some((n) => n.userId === 'g1')).toBe(true)
    // 倍率 3 (600 秒経過) から 3 下がって 1 に戻る
    expect(multiplierOf(result.state.elapsed, result.state.multiplierResetAt, config)).toBeCloseTo(1)
    expect(result.state.wordProtectUntil).toBeGreaterThan(629)
  })

  it('giftPrice がない・0 のときはギフト効果が発動しない', () => {
    const state = stateWith({ words: [word(1, 5, 2)], nextId: 2 })
    const result = run(state, 0.2, { dx: 0, dy: 0 }, [
      { atSeconds: 0.05, userId: 'u1', userName: 'u1', profileImage: '', giftPrice: 0 },
    ])
    expect(result.events.some((e) => e.type === 'giftReceived')).toBe(false)
    expect(result.state.words[0].protected).toBeUndefined()
  })

  it('タイムアタックでは倍率冷却はしないが保護はする', () => {
    const taConfig = createConfigForDifficulty(1, 'timeAttack')
    const state = stateWith({ words: [word(1, 5, 2)], nextId: 2, elapsed: 600, multiplierResetAt: 0 }, taConfig)
    const result = run(
      state,
      600.2,
      { dx: 0, dy: 0 },
      [{ atSeconds: 600.05, userId: 'g1', userName: 'g1', profileImage: '', giftPrice: 3000 }],
      taConfig
    )
    expect(result.state.words[0].protected).toBe(true)
    expect(result.state.multiplierResetAt).toBe(0)
  })
})

describe('タイムアタック', () => {
  it('目標秒数に達したらクリアで終わる (残り時間は使わない)', () => {
    const taConfig = { ...createConfigForDifficulty(1, 'timeAttack'), targetSeconds: 10 }
    const state = stateWith(
      { icons: [icon(1, 0, 3), icon(2, 1, 3)], hero: { col: 2, row: 3, cooldown: 0 }, nextId: 3 },
      taConfig
    )
    const result = run(state, 2, { dx: -1, dy: 0 }, [], taConfig)
    expect(result.state.over).toBe(true)
    expect(result.state.cleared).toBe(true)
    expect(result.state.gainedSeconds).toBe(15)
    expect(result.state.timeLeft).toBe(0)
    expect(result.events).toContainEqual({ type: 'gameOver', cleared: true })
  })

  it('目標未達では時間で終わらない', () => {
    const taConfig = createConfigForDifficulty(1, 'timeAttack')
    const result = run(stateWith({}, taConfig), 5, { dx: 0, dy: 0 }, [], taConfig)
    expect(result.state.over).toBe(false)
    expect(result.state.elapsed).toBeCloseTo(5)
  })
})

describe('貢献度', () => {
  it('生んだ秒数の多い順に並ぶ', () => {
    const spawned = run(createGame(config), 0.2, { dx: 0, dy: 0 }, [
      { atSeconds: 0.05, userId: 'u1', userName: 'u1', profileImage: '' },
      { atSeconds: 0.06, userId: 'u2', userName: 'u2', profileImage: '' },
    ]).state
    const u1 = spawned.icons.find((n) => n.userId === 'u1')!
    const u2 = spawned.icons.find((n) => n.userId === 'u2')!
    Object.assign(u1, { col: 0, row: 3, prevCol: 0, prevRow: 3 })
    Object.assign(u2, { col: 1, row: 3, prevCol: 1, prevRow: 3 })
    spawned.hero = { col: 2, row: 3, cooldown: 0 }
    const result = run(spawned, 2, { dx: -1, dy: 0 })
    const ranking = getContributionRanking(result.state)
    expect(ranking.map((c) => [c.userId, c.seconds, c.spawned])).toEqual([
      ['u2', 10, 1],
      ['u1', 5, 1],
    ])
  })
})

describe('ボスラッシュ', () => {
  // オートモード専用。通常の降下 (5 秒ごと) のことばを波に置き換える
  const config2 = createConfigForDifficulty(2, 'endurance', 'auto')
  const config3 = createConfigForDifficulty(3, 'endurance', 'auto')
  const bossDrops = (events: OshikuraChainEvent[]) => events.filter((e) => e.type === 'bossWordDrop')
  /** オートの通常降下 (5 秒ごと。追加ワード付き) */
  const autoSpawns = (from: number, to: number): SpawnRequest[] => {
    const spawns: SpawnRequest[] = []
    for (let at = from; at <= to; at += 5) {
      spawns.push({ atSeconds: at, userId: `auto${at}`, userName: 'auto', profileImage: '', comment: 'ことば' })
      spawns.push({
        atSeconds: at,
        userId: `auto${at}`,
        userName: 'auto',
        profileImage: '',
        comment: 'ついか',
        wordsOnly: true,
      })
    }
    return spawns
  }

  it('まったり・配信モードでは発動しない', () => {
    const mattari = createConfigForDifficulty(1, 'endurance', 'auto')
    const a = run(stateWith({ timeLeft: 1800 }, mattari), 200, { dx: 0, dy: 0 }, autoSpawns(5, 200), mattari)
    expect(a.events.some((e) => e.type === 'bossRushStart')).toBe(false)
    const live = createConfigForDifficulty(2)
    const b = run(stateWith({ timeLeft: 1200 }, live), 200, { dx: 0, dy: 0 }, autoSpawns(5, 200), live)
    expect(b.events.some((e) => e.type === 'bossRushStart')).toBe(false)
    expect(bossDrops(b.events)).toHaveLength(0)
  })

  it('60 秒の降下から 4 回分が波に置き換わる (各波 5〜8 語・0.25 秒間隔)。アイコンは通常どおり', () => {
    const first = run(stateWith({ timeLeft: 1200 }, config2), 90, { dx: 0, dy: 0 }, autoSpawns(5, 90), config2)
    expect(first.events.filter((e) => e.type === 'bossRushStart')).toHaveLength(1)
    const drops = bossDrops(first.events)
    const waves = [0, 1, 2, 3].map((wave) => drops.filter((d) => d.type === 'bossWordDrop' && d.wave === wave))
    waves.forEach((wave, i) => {
      expect(wave.length).toBeGreaterThanOrEqual(5)
      expect(wave.length).toBeLessThanOrEqual(8)
      // 波は通常の降下の時刻 (60・65・70・75 秒) に始まる
      const head = wave[0]
      if (head.type === 'bossWordDrop') expect(head.atSeconds).toBeCloseTo(60 + i * 5, 0)
      for (let j = 1; j < wave.length; j++) {
        const prev = wave[j - 1]
        const cur = wave[j]
        if (prev.type === 'bossWordDrop' && cur.type === 'bossWordDrop') {
          expect(cur.atSeconds - prev.atSeconds).toBeCloseTo(0.25, 1)
          expect(cur.index).toBe(prev.index + 1)
        }
      }
    })
    // ラッシュ中 (60〜79 秒) は通常ワード・追加ワードが降らない。80 秒から通常に戻る
    const before = run(stateWith({ timeLeft: 1200 }, config2), 59.9, { dx: 0, dy: 0 }, autoSpawns(5, 55), config2)
    const during = run(before.state, 79.9, { dx: 0, dy: 0 }, autoSpawns(60, 75), config2)
    expect(during.events.filter((e) => e.type === 'wordSpawn')).toHaveLength(0)
    const after = run(during.state, 80.1, { dx: 0, dy: 0 }, autoSpawns(80, 80), config2)
    expect(after.events.filter((e) => e.type === 'wordSpawn').length).toBeGreaterThan(0)
    // アイコンはラッシュ中も通常どおり出る
    expect(first.state.icons.length).toBeGreaterThan(0)
    // 2 回目は 180 秒の降下から
    const second = run(first.state, 200, { dx: 0, dy: 0 }, autoSpawns(95, 200), config2)
    expect(second.events.filter((e) => e.type === 'bossRushStart')).toHaveLength(1)
    const secondDrops = bossDrops(second.events)
    const head = secondDrops[0]
    if (head.type === 'bossWordDrop') expect(head.atSeconds).toBeCloseTo(180, 0)
  })

  it('波の中の語の生存時間は同じ長さ', () => {
    const result = run(stateWith({ timeLeft: 1200 }, config2), 62, { dx: 0, dy: 0 }, autoSpawns(5, 60), config2)
    const drops = bossDrops(result.events).filter((d) => d.type === 'bossWordDrop' && d.wave === 0)
    expect(drops.length).toBeGreaterThan(0)
    const lives = drops.map((d) => {
      if (d.type !== 'bossWordDrop') return 0
      const w = result.state.words.find((word) => word.id === d.id)
      return w ? w.expiresAt - d.atSeconds : 0
    })
    for (const life of lives) expect(life).toBeCloseTo(lives[0], 5)
  })

  it('WORD_MAX を超えても降る (古いことばを消さない)', () => {
    const words = Array.from({ length: 30 }, (_, i) => word(i + 1, i % 11, Math.floor(i / 11), { expiresAt: 9999 }))
    const state = stateWith({ timeLeft: 1200, words, nextId: 31, elapsed: 59.95, nextBossAttackAt: 60 }, config2)
    const result = run(state, 60.1, { dx: 0, dy: 0 }, autoSpawns(60, 60), config2)
    expect(result.state.words.length).toBeGreaterThan(30)
    expect(result.state.words.filter((w) => w.source === 'boss').length).toBeGreaterThan(0)
  })

  it('人気はボーナス語のみ・炎上は危険語のみが出る (専用確率)', () => {
    const popular = run(stateWith({ timeLeft: 1200 }, config2), 90, { dx: 0, dy: 0 }, autoSpawns(5, 90), config2)
    expect(bossDrops(popular.events).every((d) => d.type !== 'bossWordDrop' || d.kind !== 'danger')).toBe(true)
    const onFire = run(stateWith({ timeLeft: 600 }, config3), 90, { dx: 0, dy: 0 }, autoSpawns(5, 90), config3)
    expect(bossDrops(onFire.events).every((d) => d.type !== 'bossWordDrop' || d.kind !== 'bonus')).toBe(true)
  })

  it('ボスのことばを押し出しても貢献度に含まれない', () => {
    const state = stateWith(
      {
        timeLeft: 1200,
        words: [word(1, 4, 3, { source: 'boss', userId: 'oshikura-boss', userName: '' })],
        hero: { col: 5, row: 3, cooldown: 0 },
        nextId: 2,
      },
      config2
    )
    let current = state
    for (let i = 0; i < 10 && current.words.length; i++) {
      current = run(current, current.elapsed + 1, { dx: -1, dy: 0 }, [], config2).state
    }
    expect(current.words).toHaveLength(0)
    expect(current.contributions['oshikura-boss']).toBeUndefined()
    expect(getContributionRanking(current)).toEqual([])
  })
})
