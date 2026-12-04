<!-- products/src/console/game/RollPlay/RollPlay.vue -->
<!-- ロールプレイ (仮組み): リアクションの玉を2層ロールフィルターで倍加し、主人公を育てて bear と戦う -->
<template>
  <div class="rp-root">
    <header class="rp-bar">
      <strong>ロールプレイ (仮組み)</strong>
      <span>フェーズ: {{ phaseLabel }}</span>
      <span>バトル: {{ battleCount }} / 20</span>
      <span>パワー: {{ power }}</span>
      <span>スコア: {{ score }}</span>
      <span v-if="phase === 'firing'">残り {{ Math.ceil(phaseTimeLeft) }} 秒</span>
      <span>緑チャージ: {{ Math.floor(charge) }}</span>
    </header>

    <main class="rp-field" :style="{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }">
      <!-- 発射口 -->
      <div class="rp-emitter" :style="{ gridColumn: `${emitterCol + 1}`, gridRow: 1 }">▼</div>

      <!-- 玉 -->
      <div
        v-for="ball in balls"
        :key="ball.id"
        class="rp-ball"
        :class="{ gold: ball.gold }"
        :style="{ gridColumn: `${ball.col + 1}`, gridRow: `${Math.floor(ball.row) + 2}` }"
      >
        {{ ball.value }}
      </div>

      <!-- フィルター2層 -->
      <template v-for="(layer, li) in layers" :key="li">
        <div
          v-for="(tile, ci) in layer"
          :key="`${li}-${ci}`"
          class="rp-tile"
          :class="tile.kind"
          :style="{
            gridColumn: `${ci + 1}`,
            gridRow: `${LAYER_ROWS[li] + 2}`,
            opacity: tile.kind === 'green' ? 0.45 + 0.55 * (tile.life / tile.maxLife) : 1,
          }"
          :title="tile.kind === 'green' ? `ライフ ${tile.life}/${tile.maxLife} (仮表示)` : ''"
        >
          {{ tile.label }}{{ tile.kind === 'green' && tile.life <= 1 ? ' ⚠' : '' }}
        </div>
      </template>

      <!-- 主人公 (仮グラフィック) -->
      <div class="rp-hero" :style="{ gridColumn: `${heroCol + 1}`, gridRow: 13 }">
        <span v-if="exploded === 'hero'">💥</span><span v-else>🧍</span>
      </div>

      <!-- バトル: 敵 (bear は仮グラフィック) -->
      <template v-if="phase === 'battle' || phase === 'result'">
        <div
          v-for="(enemy, i) in enemies"
          :key="i"
          class="rp-enemy"
          :style="{ gridColumn: `${enemy.col + 1}`, gridRow: 11 }"
        >
          <span v-if="exploded === 'enemy' && enemy.col === heroCol">💥</span>
          <span v-else>🐻 {{ enemy.value }}</span>
        </div>
      </template>
    </main>

    <section v-if="phase === 'result'" class="rp-panel">
      <p>{{ resultMessage }}</p>
      <button v-if="resultKind === 'win'" @click="nextBattle">次のバトルへ</button>
      <button v-if="resultKind === 'clear' || resultKind === 'lose'" @click="startGame">最初から</button>
    </section>

    <section v-if="phase === 'idle'" class="rp-panel">
      <button @click="startGame">ゲーム開始</button>
    </section>

    <!-- テスト入力 (実リアクション接続までの仮入力。接続点は addReaction / addComment / addGift) -->
    <section class="rp-panel rp-test">
      <span>テスト入力:</span>
      <button @click="addReaction(1)">リアクション +1 (R)</button>
      <button @click="addReaction(10)">+10</button>
      <button @click="addReaction(35)">+35 (上限で消える分を確認)</button>
      <button @click="addComment">コメント +1 (C)</button>
      <button @click="addGift(100)">ギフト100円 (金の玉)</button>
      <span>待機中リアクション: {{ pendingReactions }} / コメント: {{ commentCount }}</span>
    </section>

    <footer class="rp-help">
      発射中: D = 1層目を巻く / A = 2層目を巻く / W = 加速 (0.5秒/マス) / S = 減速 (2秒/マス) ・ バトル中: A/D =
      主人公の左右移動、Space = バトル決着 (仮組みの手動トリガー)
    </footer>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

  // ===== 仮の数値 (SPEC.md の「仮の部分」参照) =====
  const COLS = 5
  const ROWS = 12 // 玉の落下マス数 (底部は ROWS-1)
  const LAYER_ROWS = [6, 8] // フィルター1層目・2層目の行
  const PHASE_SECONDS = 60
  const JUDGE_SECONDS = 3
  const MAX_BALLS_PER_JUDGE = 30
  const EMIT_INTERVAL = 0.1
  const MAX_BATTLES = 20

  type TileKind = 'green' | 'red' | 'blank'
  interface Tile {
    kind: TileKind
    label: string
    op: 'add' | 'mul' | 'kill' | 'none'
    value: number
    life: number
    maxLife: number
  }
  interface Ball {
    id: number
    col: number
    row: number
    value: number
    gold: boolean
    hit: Set<number>
  }
  interface Enemy {
    col: number
    value: number
  }
  type Phase = 'idle' | 'firing' | 'battle' | 'result'

  const phase = ref<Phase>('idle')
  const battleCount = ref(1)
  const power = ref(0)
  const score = ref(0)
  const phaseTimeLeft = ref(PHASE_SECONDS)
  const charge = ref(0) // ロールを動かさないほど (+コメントで) 溜まる緑の恩恵
  const commentCount = ref(0)
  const pendingReactions = ref(0)
  const emitterCol = ref(0)
  const heroCol = ref(2)
  const balls = ref<Ball[]>([])
  const enemies = ref<Enemy[]>([])
  const exploded = ref<'hero' | 'enemy' | null>(null)
  const resultKind = ref<'win' | 'lose' | 'clear'>('win')
  const resultMessage = ref('')

  let judgeTimer = 0
  let emitTimer = 0
  let emitQueue: { gold: boolean; value: number }[] = []
  let emitterTimer = 0
  let emitterDir = 1
  let ballId = 0
  const heldKeys = new Set<string>()

  const phaseLabel = computed(
    () => ({ idle: '待機', firing: '発射', battle: 'バトル', result: 'リザルト' })[phase.value]
  )

  // ===== タイル抽選 (仮の確率・数値) =====
  // charge が高いほど良い緑が出やすい。コメント数も少しだけ効く (仮)
  const drawTile = (): Tile => {
    const quality = Math.min(100, charge.value + commentCount.value * 2)
    const r = Math.random()
    if (r < 0.18) return { kind: 'red', label: '✕', op: 'kill', value: 0, life: Infinity, maxLife: Infinity }
    if (r < 0.33) return { kind: 'blank', label: '', op: 'none', value: 0, life: 0, maxLife: 0 }
    const life = 3 + Math.floor(Math.random() * 3) // 隠れライフ 3〜5 (仮)
    if (quality > 60 && r > 0.9) return { kind: 'green', label: 'x3', op: 'mul', value: 3, life, maxLife: life }
    if (quality > 30 && r > 0.75) return { kind: 'green', label: 'x2', op: 'mul', value: 2, life, maxLife: life }
    const add = quality > 60 ? 50 : quality > 30 ? 20 : 10
    return { kind: 'green', label: `+${add}`, op: 'add', value: add, life, maxLife: life }
  }
  const makeLayer = () => Array.from({ length: COLS }, drawTile)
  const layers = ref<Tile[][]>([makeLayer(), makeLayer()])

  // ===== 入力の接続点 =====
  // TODO(実入力): わんコメ/OneSDK のリアクション購読を Console で使う仕組みが確認できたら、
  // 実リアクション受信時に addReaction(1) を呼ぶ。現状はテスト入力 (ボタン/キー) のみ。
  const addReaction = (n: number) => {
    if (phase.value !== 'firing') return // 時間終了〜次ゲーム開始までのリアクションは無効
    pendingReactions.value += n
  }
  // TODO(実入力): 実コメント購読に接続する。現状はテスト入力のみ。コメントは緑の質に効く
  const addComment = () => {
    commentCount.value++
    charge.value = Math.min(100, charge.value + 5)
  }
  // ギフト: 100円ごとに +10pt の金の玉 (仮組みではテスト入力で模擬)
  const addGift = (yen: number) => {
    if (phase.value !== 'firing') return
    emitQueue.push({ gold: true, value: Math.floor(yen / 100) * 10 })
  }

  // ===== ロール操作 (1押し = 1マス) =====
  const rollLayer = (li: number) => {
    const layer = layers.value[li]
    const fresh = drawTile() // 巻くと入ってくる新規タイルは抽選
    if (li === 0) {
      // 1層目: 左→右に流れる。新規は左端から入る
      layers.value[0] = [fresh, ...layer.slice(0, COLS - 1)]
    } else {
      // 2層目: 右→左に流れる。新規は右端から入る
      layers.value[1] = [...layer.slice(1), fresh]
    }
    charge.value = Math.max(0, charge.value - 20) // 動かしすぎると恩恵が溜まらない (仮の消費量)
  }

  // ===== 玉 =====
  const emitBall = () => {
    const next = emitQueue.shift()
    if (!next) return
    balls.value.push({
      id: ++ballId,
      col: emitterCol.value,
      row: 0,
      value: next.value,
      gold: next.gold,
      hit: new Set(),
    })
  }
  const judge = () => {
    // 3秒判定: 貯めた分を発射キューへ。最大30個、超過分は消える
    const count = Math.min(MAX_BALLS_PER_JUDGE, pendingReactions.value)
    for (let i = 0; i < count; i++) emitQueue.push({ gold: false, value: 1 })
    pendingReactions.value = 0
  }
  const applyTile = (ball: Ball, li: number) => {
    const tile = layers.value[li][ball.col]
    if (!tile || tile.kind === 'blank') return
    if (tile.kind === 'red') {
      balls.value = balls.value.filter((b) => b.id !== ball.id) // バツ: 玉は消滅
      return
    }
    if (tile.op === 'add') ball.value += tile.value
    if (tile.op === 'mul') ball.value *= tile.value
    tile.life-- // 緑の隠れライフ。補正値自体は減らない
    if (tile.life <= 0)
      layers.value[li][ball.col] = { kind: 'blank', label: '', op: 'none', value: 0, life: 0, maxLife: 0 }
  }

  // ===== バトル =====
  // 敵数値 (暫定案): 150 × 戦闘回数 × (1 + 同接/50)。仮組みでは同接が取れないため補正なし (×1)
  const enemyTotal = () => 150 * battleCount.value
  const setupBattle = () => {
    exploded.value = null
    heroCol.value = 2
    const total = enemyTotal()
    if (Math.random() < 0.25) {
      // たまに弱い敵が複数: 全列に敷き詰め、当たる敵を選べる (合計を割り振る・仮)
      const weights = [0.2, 0.3, 0.5, 0.3, 0.2]
      const sum = weights.reduce((a, b) => a + b, 0)
      enemies.value = weights.map((w, col) => ({ col, value: Math.round((total * w) / sum) }))
    } else {
      // 大きい敵1体: 全列ぶんの幅で回避不可。代表として中央に置き、どの列でも同値
      enemies.value = Array.from({ length: COLS }, (_, col) => ({ col, value: total }))
    }
    phase.value = 'battle'
  }
  const resolveBattle = () => {
    const cost = enemies.value.find((e) => e.col === heroCol.value)?.value ?? enemyTotal()
    if (power.value >= cost) {
      power.value -= cost
      exploded.value = 'enemy'
      if (battleCount.value >= MAX_BATTLES) {
        score.value += power.value // クリア時は残りパワーをスコアに加算 (仮)
        resultKind.value = 'clear'
        resultMessage.value = `クリア! 敵 ${cost} を倒した。最終スコア: ${score.value}`
      } else {
        resultKind.value = 'win'
        resultMessage.value = `勝利! 敵 ${cost} を倒した。残りパワー: ${power.value}`
      }
    } else {
      exploded.value = 'hero'
      resultKind.value = 'lose'
      resultMessage.value = `敗北… 敵 ${cost} に対しパワー ${power.value}。最初からリセット。スコア: ${score.value}`
    }
    phase.value = 'result'
  }

  // ===== 進行 =====
  const startGame = () => {
    battleCount.value = 1
    power.value = 0
    score.value = 0
    commentCount.value = 0
    startFiring()
  }
  const startFiring = () => {
    balls.value = []
    emitQueue = []
    pendingReactions.value = 0
    phaseTimeLeft.value = PHASE_SECONDS
    judgeTimer = 0
    layers.value = [makeLayer(), makeLayer()]
    exploded.value = null
    phase.value = 'firing'
  }
  const nextBattle = () => {
    battleCount.value++
    startFiring()
  }

  let lastAt = 0
  let raf = 0
  const loop = (at: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (at - lastAt) / 1000 || 0)
    lastAt = at
    if (phase.value !== 'firing') return

    charge.value = Math.min(100, charge.value + dt * 2) // 動かさないほど溜まる (仮の速度)
    phaseTimeLeft.value -= dt

    // 発射口: ゆっくり左右に移動 (仮: 1.5秒で1マス)
    emitterTimer += dt
    if (emitterTimer > 1.5) {
      emitterTimer = 0
      emitterCol.value += emitterDir
      if (emitterCol.value >= COLS - 1 || emitterCol.value <= 0) emitterDir *= -1
    }

    // 3秒判定と 0.1秒間隔の発射
    judgeTimer += dt
    if (judgeTimer >= JUDGE_SECONDS) {
      judgeTimer = 0
      judge()
    }
    emitTimer += dt
    while (emitTimer >= EMIT_INTERVAL) {
      emitTimer -= EMIT_INTERVAL
      emitBall()
    }

    // 落下: 通常 1秒/マス、W で 0.5秒/マス、S で 2秒/マス
    const rowsPerSec = heldKeys.has('KeyW') ? 2 : heldKeys.has('KeyS') ? 0.5 : 1
    for (const ball of [...balls.value]) {
      const prev = ball.row
      ball.row += rowsPerSec * dt
      LAYER_ROWS.forEach((layerRow, li) => {
        if (prev < layerRow && ball.row >= layerRow && !ball.hit.has(li)) {
          ball.hit.add(li)
          applyTile(ball, li)
        }
      })
      if (ball.row >= ROWS - 1 && balls.value.some((b) => b.id === ball.id)) {
        power.value += ball.value // 底部に届いた玉は全取得
        score.value += ball.value
        balls.value = balls.value.filter((b) => b.id !== ball.id)
      }
    }

    // 1分終了: 玉が全部落ちてからバトルへ
    if (phaseTimeLeft.value <= 0 && balls.value.length === 0 && emitQueue.length === 0) setupBattle()
  }

  const onKeydown = (e: KeyboardEvent) => {
    const t = e.target
    if (t instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return
    heldKeys.add(e.code)
    if (e.repeat) return
    if (e.code === 'KeyR') addReaction(1)
    if (e.code === 'KeyC') addComment()
    if (phase.value === 'firing') {
      if (e.code === 'KeyD') rollLayer(0)
      if (e.code === 'KeyA') rollLayer(1)
    } else if (phase.value === 'battle') {
      if (e.code === 'KeyA') heroCol.value = Math.max(0, heroCol.value - 1)
      if (e.code === 'KeyD') heroCol.value = Math.min(COLS - 1, heroCol.value + 1)
      if (e.code === 'Space') {
        e.preventDefault()
        resolveBattle()
      }
    }
  }
  const onKeyup = (e: KeyboardEvent) => heldKeys.delete(e.code)

  onMounted(() => {
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('keyup', onKeyup)
    raf = requestAnimationFrame(loop)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('keyup', onKeyup)
  })
</script>

<style scoped>
  .rp-root {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    font-family: sans-serif;
  }
  .rp-bar {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }
  .rp-field {
    display: grid;
    grid-template-rows: repeat(13, 32px);
    gap: 2px;
    background: #1f2937;
    padding: 6px;
    border-radius: 8px;
  }
  .rp-emitter {
    color: #fbbf24;
    text-align: center;
  }
  .rp-ball {
    background: #60a5fa;
    color: #fff;
    border-radius: 9999px;
    text-align: center;
    font-size: 12px;
    line-height: 32px;
  }
  .rp-ball.gold {
    background: #f59e0b;
  }
  .rp-tile {
    text-align: center;
    line-height: 32px;
    border-radius: 4px;
    color: #111;
  }
  .rp-tile.green {
    background: #4ade80;
  }
  .rp-tile.red {
    background: #f87171;
    color: #fff;
  }
  .rp-tile.blank {
    background: #374151;
  }
  .rp-hero,
  .rp-enemy {
    text-align: center;
    font-size: 20px;
    line-height: 32px;
  }
  .rp-panel {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .rp-help {
    font-size: 12px;
    opacity: 0.8;
  }
</style>
