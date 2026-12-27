// products/src/console/game/TagRogue/scripts/tagRogueEngine.ts
// 骨組み: 地形・敵・戦闘・鍵穴 (描画と入力は TagRogue.vue)。敵のタグはダミー (誕生月×日)

export const SIZE = 60
export const LAST_FLOOR = 15
export const MAX_GAUGE = 1000
const MAX_ENEMIES = 30
const SPAWN_SECONDS = 5
export const ELEMENTS = ['水', '火', '風', '土'] as const
export const TAG_SIZES = [12, 31] as const

export type Pos = { x: number; y: number }
export type Enemy = Pos & { id: number; element: number; hp: number; tags: [number, number] }
export type Exit = Pos & { keys: [number, number]; open: [boolean, boolean] }

type Rng = () => number
const int = (rng: Rng, n: number) => Math.floor(rng() * n)
const same = (a: Pos, b: Pos) => a.x === b.x && a.y === b.y
const distance = (a: Pos, b: Pos) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

/** 属性は、次の番号の弱点を突ける (水→火→風→土→水) */
export const multiplier = (attacker: number, target: number) => ((attacker + 1) % 4 === target ? 2 : 1)

/** 4×4 の区画に部屋を 1 つずつ作り、右と下の区画へ通路をつなぐ (全部屋がつながる) */
export const createMap = (rng: Rng) => {
  const floor = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false))
  const sector = SIZE / 4
  const centers: Pos[] = []
  for (let i = 0; i < 16; i++) {
    const w = 5 + int(rng, 7)
    const h = 5 + int(rng, 7)
    const left = (i % 4) * sector + 1 + int(rng, sector - w - 1)
    const top = Math.floor(i / 4) * sector + 1 + int(rng, sector - h - 1)
    for (let y = top; y < top + h; y++) floor[y].fill(true, left, left + w)
    centers.push({ x: left + (w >> 1), y: top + (h >> 1) })
  }
  const connect = (a: Pos, b: Pos) => {
    for (let x = Math.min(a.x, b.x); x <= Math.max(a.x, b.x); x++) floor[a.y][x] = true
    for (let y = Math.min(a.y, b.y); y <= Math.max(a.y, b.y); y++) floor[y][b.x] = true
  }
  centers.forEach((center, i) => {
    if (i % 4 < 3) connect(center, centers[i + 1])
    if (i < 12) connect(center, centers[i + 4])
  })
  return floor
}

export class TagRogue {
  floorNumber = 1
  floor: boolean[][] = []
  hero: Pos = { x: 0, y: 0 }
  element = 0
  gauge = MAX_GAUGE
  elapsed = 0
  status: 'playing' | 'over' | 'clear' = 'playing'
  message = 'WASD で移動、体当たりで攻撃'
  enemies: Enemy[] = []
  exits: Exit[] = []
  /** 持っているタグ。[種類][値] = 個数 */
  tags: number[][] = TAG_SIZES.map((n) => Array<number>(n).fill(0))
  private library: [number, number][]
  private nextId = 0
  private enemyWait = 0
  private spawnWait = 0

  constructor(private rng: Rng = Math.random) {
    this.library = Array.from({ length: MAX_ENEMIES }, () => [int(rng, 12), int(rng, 31)])
    this.element = int(rng, 4)
    this.buildFloor()
  }

  private buildFloor() {
    this.floor = createMap(this.rng)
    this.enemies = []
    this.exits = []
    this.hero = this.freeCell(0)
    for (let i = 0; i < 3; i++) {
      const cell = this.freeCell(15)
      this.exits.push({ ...cell, keys: [int(this.rng, 12), int(this.rng, 31)], open: [false, false] })
    }
    this.library.forEach((tags) => this.spawn(tags))
    this.gauge = MAX_GAUGE // 調合 (回復) が未実装の間は、階を降りると全回復
  }

  private enemyAt(pos: Pos) {
    return this.enemies.find((e) => same(e, pos))
  }

  private freeCell(minDistance: number): Pos {
    for (;;) {
      const pos = { x: int(this.rng, SIZE), y: int(this.rng, SIZE) }
      if (!this.floor[pos.y][pos.x] || distance(pos, this.hero) < minDistance) continue
      if (!this.enemyAt(pos) && !this.exits.some((e) => same(e, pos))) return pos
    }
  }

  private spawn(tags: [number, number]) {
    const hp = 17 + this.floorNumber * 3
    this.enemies.push({ ...this.freeCell(8), id: this.nextId++, element: int(this.rng, 4), hp, tags })
  }

  move(dx: number, dy: number) {
    if (this.status !== 'playing') return
    const next = { x: this.hero.x + dx, y: this.hero.y + dy }
    if (!this.floor[next.y]?.[next.x]) return
    const enemy = this.enemyAt(next)
    if (enemy) return this.attack(enemy)
    const exit = this.exits.find((e) => same(e, next))
    if (exit) {
      // 通路を塞がないよう、出口のマスは通り抜けられる。階を降りたときはここで終わる
      const before = this.floorNumber
      this.unlock(exit)
      if (before !== this.floorNumber || this.status !== 'playing') return
    }
    this.hero = next
    this.spend(1)
  }

  private attack(enemy: Enemy) {
    enemy.hp -= 10 * multiplier(this.element, enemy.element)
    if (enemy.hp > 0) return
    this.enemies = this.enemies.filter((e) => e !== enemy)
    enemy.tags.forEach((value, kind) => this.tags[kind][value]++)
    this.element = enemy.element
    this.message = `${enemy.tags[0] + 1}月と${enemy.tags[1] + 1}日のタグを入手`
  }

  private unlock(exit: Exit) {
    exit.keys.forEach((value, kind) => {
      if (exit.open[kind] || !this.tags[kind][value]) return
      this.tags[kind][value]--
      exit.open[kind] = true
    })
    const done = exit.open.every(Boolean) || this.exits.every((e) => e.open.some(Boolean))
    this.message = `鍵穴は ${exit.keys[0] + 1}月 と ${exit.keys[1] + 1}日`
    if (!done) return
    if (this.floorNumber === LAST_FLOOR) {
      this.status = 'clear'
      return
    }
    this.floorNumber++
    this.buildFloor()
    this.message = `${this.floorNumber}階に降りた`
  }

  private spend(amount: number) {
    this.gauge = Math.max(0, this.gauge - amount)
    if (this.gauge === 0) this.status = 'over'
  }

  tick(seconds: number) {
    if (this.status !== 'playing') return
    this.elapsed += seconds
    this.spawnWait += seconds
    if (this.spawnWait >= SPAWN_SECONDS) {
      this.spawnWait = 0
      if (this.enemies.length < MAX_ENEMIES) this.spawn(this.library[int(this.rng, this.library.length)])
    }
    this.enemyWait += seconds
    if (this.enemyWait < 0.6) return
    this.enemyWait = 0
    for (const enemy of this.enemies) {
      const gap = distance(enemy, this.hero)
      if (gap === 1) {
        this.spend(8 * multiplier(enemy.element, this.element))
        continue
      }
      const steps = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 },
      ]
        .map((d) => ({ x: enemy.x + d.x, y: enemy.y + d.y }))
        .filter((p) => this.floor[p.y]?.[p.x] && !this.enemyAt(p) && !this.exits.some((e) => same(e, p)))
      // 6 マス以内なら追いかけ、遠ければときどきうろつく
      const step =
        gap <= 6
          ? steps.find((p) => distance(p, this.hero) < gap)
          : this.rng() < 0.3
            ? steps[int(this.rng, steps.length)]
            : undefined
      if (step) Object.assign(enemy, step)
    }
  }
}
