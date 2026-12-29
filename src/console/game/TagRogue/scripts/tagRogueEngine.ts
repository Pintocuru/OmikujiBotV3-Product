// products/src/console/game/TagRogue/scripts/tagRogueEngine.ts
export const SIZE = 30
export const MAX_GAUGE = 100
export const LAST_FLOOR = 10
export const TIME_LIMIT = 600

export type Mode = 'endurance' | 'capture'
export type Pos = { x: number; y: number }
export type Word = Pos & { id: number; text: string }
export type Card = { id: number; text: string; x: number; y: number; angle: number; placed: boolean }
export type User = Pos & { name: string; following: boolean }
export type Recipe = { word: string; kind: string; heal?: number; weapon?: boolean }

const recipes = (words: string, kind: string, extra: Partial<Recipe> = {}): Recipe[] =>
  words.split(' ').map((word) => ({ word, kind, ...extra }))

export const RECIPES: Recipe[] = [
  ...recipes('けん かたな なた', '刃物', { weapon: true }),
  ...recipes('つち ばっと', '鈍器', { weapon: true }),
  ...recipes('やり ぼう', '長物', { weapon: true }),
  ...recipes('いし だーつ', '投げ物', { weapon: true }),
  ...recipes('ぱん おにぎり にく', '食料', { heal: 30 }),
  ...recipes('みず おちゃ', '飲み物', { heal: 20 }),
  ...recipes('くすり ほうたい', '薬', { heal: 40 }),
]

const NATURAL = 'ぱん ねこ いし くも やま うみ かたな そら なた つくえ にく すいか'.split(' ')
const SMALL = 'ぁぃぅぇぉっゃゅょゎ'
const BIG = 'あいうえおつやゆよわ'

export const normalize = (text: string) =>
  [...text.normalize('NFD').replace(/[\u3099\u309aー]/g, '')]
    .map((c) => BIG[SMALL.indexOf(c)] ?? c)
    .join('')

/** ひらがなだけの語を取り出す (漢字まじりは変換せず弾く) */
export const pickWords = (comment: string) =>
  comment.split(/[\s、。！？!?,.]+/).filter((w) => /^[ぁ-んー]{2,10}$/.test(w))

/** 置いたカードで作れる、いちばん長いレシピ */
export const findRecipe = (cards: readonly Card[], made: readonly string[]) => {
  for (const recipe of [...RECIPES].sort((a, b) => b.word.length - a.word.length)) {
    if (made.includes(recipe.word)) continue
    const need = [...normalize(recipe.word)]
    const used: Card[] = []
    for (const card of cards) {
      let hit = false
      for (const c of normalize(card.text)) {
        const i = need.indexOf(c)
        if (i < 0) continue
        need.splice(i, 1)
        hit = true
      }
      if (hit) used.push(card)
    }
    if (need.length) continue
    const length = normalize(recipe.word).length
    const ratio = length / used.reduce((n, card) => n + normalize(card.text).length, 0)
    const durability = Math.round(length * (ratio >= 0.8 ? 1.5 : ratio >= 0.5 ? 1.2 : 1))
    return { recipe, used, durability }
  }
  return null
}

const rand = (n: number) => Math.floor(Math.random() * n)
const distance = (a: Pos, b: Pos) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

export class TagRogue {
  floor = 1
  elapsed = 0
  gauge = MAX_GAUGE
  status: 'playing' | 'clear' | 'over' = 'playing'
  hero: Pos = { x: 15, y: 15 }
  exit: Pos = { x: 0, y: 0 }
  words: Word[] = []
  users: User[] = []
  trail: Pos[] = []
  cards: Card[] = []
  /** 返事を待っているワードの id (先頭がダイアログに出る) */
  queue: number[] = []
  weapon: { name: string; durability: number } | null = null
  made: string[] = []
  message = 'WASDで移動'
  private nextId = 1
  private moveWait = 0
  private spawnWait = 0

  constructor(public mode: Mode = 'capture', public names = ['あお', 'みどり', 'こはく']) {
    this.setup()
  }

  private freeCell(): Pos {
    let p: Pos
    do p = { x: rand(SIZE), y: rand(SIZE) }
    while (distance(p, this.hero) < 4)
    return p
  }

  private setup() {
    this.words = []
    this.queue = []
    this.trail = []
    this.exit = this.freeCell()
    this.users = Array.from({ length: Math.min(this.floor, 10) }, (_, i) => ({
      ...this.freeCell(),
      name: this.names[i % this.names.length],
      following: false,
    }))
  }

  spawn(text: string) {
    if (this.status !== 'playing' || this.words.length >= 4 + this.floor) return
    this.words.push({ ...this.freeCell(), id: this.nextId++, text })
  }

  move(dx: number, dy: number) {
    if (this.status !== 'playing') return
    const x = this.hero.x + dx
    const y = this.hero.y + dy
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return
    this.trail = [{ ...this.hero }, ...this.trail].slice(0, 10)
    this.hero = { x, y }
    for (const user of this.users) if (distance(user, this.hero) === 0) user.following = true
    this.users.filter((u) => u.following).forEach((u, i) => Object.assign(u, this.trail[i] ?? this.hero))
    this.contact()
    if (distance(this.hero, this.exit) === 0 && this.users.every((u) => u.following)) {
      if (this.mode === 'capture' && this.floor >= LAST_FLOOR) this.status = 'clear'
      else {
        this.floor++
        this.setup()
      }
    }
  }

  private contact() {
    // 連れがいると接触範囲が広がる
    const range = this.users.some((u) => u.following) ? 1 : 0
    for (const word of [...this.words]) {
      if (distance(word, this.hero) > range || this.queue.includes(word.id)) continue
      if (this.weapon) this.queue.push(word.id)
      else this.take(word.id)
    }
  }

  take(id: number) {
    const word = this.words.find((w) => w.id === id)
    if (!word) return
    this.cards.push({ id, text: word.text, x: rand(75), y: rand(80), angle: rand(61) - 30, placed: false })
    this.remove(id)
  }

  repel(id: number) {
    if (!this.weapon) return
    this.remove(id)
    if (--this.weapon.durability > 0) return
    this.message = `${this.weapon.name}が壊れた`
    this.weapon = null
    for (const waiting of [...this.queue]) this.take(waiting)
  }

  private remove(id: number) {
    this.words = this.words.filter((w) => w.id !== id)
    this.queue = this.queue.filter((q) => q !== id)
  }

  /** 調合を確定する。レシピにないときは、置いたカードがすべて消える */
  craft() {
    const placed = this.cards.filter((c) => c.placed)
    if (!placed.length || this.status !== 'playing') return
    const found = findRecipe(placed, this.made)
    const used = found?.used ?? placed
    this.cards = this.cards.filter((c) => !used.includes(c))
    this.cards.forEach((c) => (c.placed = false))
    if (!found) return void (this.message = '調合に失敗した')
    const { recipe, durability } = found
    this.made.push(recipe.word)
    this.message = `${recipe.word}（${recipe.kind}）ができた`
    if (recipe.weapon) this.weapon = { name: recipe.word, durability }
    if (recipe.heal) this.gauge = Math.min(MAX_GAUGE, this.gauge + recipe.heal)
  }

  tick(seconds: number) {
    if (this.status !== 'playing') return
    this.elapsed += seconds
    this.gauge = Math.max(0, this.gauge - seconds * (0.4 + this.cards.length * 0.1))
    if (this.gauge <= 0) return void (this.status = 'over')
    if (this.mode === 'endurance' && this.elapsed >= TIME_LIMIT) return void (this.status = 'clear')
    if ((this.spawnWait += seconds) >= 3) {
      this.spawnWait = 0
      this.spawn(NATURAL[rand(NATURAL.length)])
    }
    if ((this.moveWait += seconds) < 0.6) return
    this.moveWait = 0
    for (const word of this.words) {
      if (this.queue.includes(word.id)) continue
      const dx = Math.sign(this.hero.x - word.x)
      const dy = Math.sign(this.hero.y - word.y)
      if (dx && (!dy || Math.random() < 0.5)) word.x += dx
      else word.y += dy
    }
    this.contact()
  }
}
