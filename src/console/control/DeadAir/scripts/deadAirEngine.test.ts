// products/src/console/control/DeadAir/scripts/deadAirEngine.test.ts
import { describe, expect, it } from 'vitest'
import {
  addLife,
  addTime,
  applyRule,
  bonusFraction,
  createInitialState,
  loseLife,
  pause,
  resume,
  revive,
  setSpeed,
  start,
  subtractTime,
  tick,
  toEngineConfig,
  type DeadAirEngineConfig,
  type DeadAirEngineState,
} from './deadAirEngine'

const cfg: DeadAirEngineConfig = toEngineConfig({ initialMinutes: 5, initialLives: 3, bonusEnabled: false })
const bonusCfg: DeadAirEngineConfig = toEngineConfig({ initialMinutes: 5, initialLives: 3, bonusEnabled: true })
const running = (patch: Partial<DeadAirEngineState> = {}): DeadAirEngineState => ({
  ...createInitialState(cfg),
  phase: 'running',
  ...patch,
})

describe('createInitialState / start / pause / resume', () => {
  it('開始前は、満タンの時間とライフで ready', () => {
    expect(createInitialState(cfg)).toEqual({ phase: 'ready', remainSeconds: 300, lives: 3, bonusSeconds: 0, speed: 1 })
  })

  it('ready → running → paused → running', () => {
    const ready = createInitialState(cfg)
    const s1 = start(ready)
    expect(s1.phase).toBe('running')
    const s2 = pause(s1)
    expect(s2.phase).toBe('paused')
    expect(resume(s2).phase).toBe('running')
  })

  it('できないフェーズでは、何も変わらない', () => {
    const ready = createInitialState(cfg)
    expect(pause(ready)).toBe(ready)
    expect(resume(ready)).toBe(ready)
    const r = running()
    expect(start(r)).toBe(r)
  })
})

describe('tick', () => {
  it('running のときだけ、実時間 × 倍速で減る', () => {
    expect(tick(running(), cfg, 10).remainSeconds).toBe(290)
    expect(tick(running({ speed: 3 }), cfg, 10).remainSeconds).toBe(270)
    const paused = running({ phase: 'paused' })
    expect(tick(paused, cfg, 10)).toBe(paused)
    const ready = createInitialState(cfg)
    expect(tick(ready, cfg, 10)).toBe(ready)
  })

  it('0 になるとミス: ライフ -1、時間は満タン、ボーナスは 0', () => {
    const next = tick(running({ remainSeconds: 5, bonusSeconds: 100 }), cfg, 5)
    expect(next).toMatchObject({ phase: 'running', lives: 2, remainSeconds: 300, bonusSeconds: 0 })
  })

  it('長く止まったあとでも、ミスは 1 回だけ', () => {
    const next = tick(running({ remainSeconds: 5 }), cfg, 100000)
    expect(next.lives).toBe(2)
    expect(next.remainSeconds).toBe(300)
  })

  it('ライフが 0 になったらゲームオーバー', () => {
    const next = tick(running({ remainSeconds: 1, lives: 1 }), cfg, 2)
    expect(next).toMatchObject({ phase: 'gameOver', lives: 0, remainSeconds: 0 })
    // ゲームオーバー後は進まない
    expect(tick(next, cfg, 10)).toBe(next)
  })
})

describe('loseLife', () => {
  it('一時停止中でもミスにできる。ready / gameOver では何も変わらない', () => {
    expect(loseLife(running({ phase: 'paused' }), cfg).lives).toBe(2)
    const ready = createInitialState(cfg)
    expect(loseLife(ready, cfg)).toBe(ready)
    const over = running({ phase: 'gameOver', lives: 0, remainSeconds: 0 })
    expect(loseLife(over, cfg)).toBe(over)
  })
})

describe('revive', () => {
  const over = running({ phase: 'gameOver', lives: 0, remainSeconds: 0 })

  it('gameOver から、既定は初期ライフ・満タンの時間で復活する', () => {
    expect(revive(over, cfg)).toMatchObject({ phase: 'running', lives: 3, remainSeconds: 300, bonusSeconds: 0 })
  })

  it('ライフは 1〜初期ライフに収める', () => {
    expect(revive(over, cfg, 0).lives).toBe(1)
    expect(revive(over, cfg, 99).lives).toBe(3)
    expect(revive(over, cfg, 2).lives).toBe(2)
  })

  it('gameOver 以外では、何も変わらない', () => {
    const r = running()
    expect(revive(r, cfg)).toBe(r)
  })
})

describe('addLife', () => {
  it('初期ライフを上限に増やす', () => {
    expect(addLife(running({ lives: 1 }), cfg).lives).toBe(2)
    expect(addLife(running({ lives: 3 }), cfg).lives).toBe(3)
    expect(addLife(running({ lives: 2 }), cfg, 5).lives).toBe(3)
  })

  it('ready / gameOver では増えない', () => {
    const ready = createInitialState(cfg)
    expect(addLife(ready, cfg)).toBe(ready)
    const over = running({ phase: 'gameOver', lives: 0 })
    expect(addLife(over, cfg)).toBe(over)
  })
})

describe('addTime', () => {
  it('上限までは、そのまま延びる', () => {
    expect(addTime(running({ remainSeconds: 100 }), cfg, 60).remainSeconds).toBe(160)
  })

  it('上限を超えたぶんは、ボーナスなしなら捨てる', () => {
    const next = addTime(running({ remainSeconds: 290 }), cfg, 60)
    expect(next).toMatchObject({ remainSeconds: 300, bonusSeconds: 0, lives: 3 })
  })

  it('ボーナスありなら貯まり、満タンでライフ +1 (上限は初期ライフ)', () => {
    const s1 = addTime(running({ remainSeconds: 290, lives: 2 }), bonusCfg, 60)
    expect(s1).toMatchObject({ remainSeconds: 300, bonusSeconds: 50, lives: 2 })
    expect(bonusFraction(s1, bonusCfg)).toBeCloseTo(50 / 300)

    const s2 = addTime(running({ remainSeconds: 300, bonusSeconds: 280, lives: 2 }), bonusCfg, 60)
    expect(s2).toMatchObject({ remainSeconds: 300, bonusSeconds: 40, lives: 3 })

    const s3 = addTime(running({ remainSeconds: 300, bonusSeconds: 280, lives: 3 }), bonusCfg, 60)
    expect(s3).toMatchObject({ bonusSeconds: 40, lives: 3 })
  })

  it('ボーナスが無効なら、bonusFraction は 0', () => {
    expect(bonusFraction(running({ bonusSeconds: 100 }), cfg)).toBe(0)
  })

  it('ready / 0 以下の秒数では、何も変わらない', () => {
    const ready = createInitialState(cfg)
    expect(addTime(ready, cfg, 60)).toBe(ready)
    const r = running()
    expect(addTime(r, cfg, 0)).toBe(r)
  })
})

describe('subtractTime', () => {
  it('減らす。残り 1 秒を下回らない', () => {
    expect(subtractTime(running({ remainSeconds: 200 }), 60).remainSeconds).toBe(140)
    expect(subtractTime(running({ remainSeconds: 30 }), 60).remainSeconds).toBe(1)
  })

  it('もともと 1 秒未満なら、それより増えない', () => {
    expect(subtractTime(running({ remainSeconds: 0.4 }), 60).remainSeconds).toBe(0.4)
  })
})

describe('setSpeed / applyRule', () => {
  it('進行中・一時停止中だけ、倍速を変えられる', () => {
    expect(setSpeed(running(), 2).speed).toBe(2)
    const ready = createInitialState(cfg)
    expect(setSpeed(ready, 2)).toBe(ready)
  })

  it('timer は value 分延ばし、life は value 個増やす', () => {
    expect(applyRule(running({ remainSeconds: 100 }), cfg, { effect: 'timer', value: 2 }).remainSeconds).toBe(220)
    expect(applyRule(running({ lives: 1 }), cfg, { effect: 'life', value: 2 }).lives).toBe(3)
  })
})
