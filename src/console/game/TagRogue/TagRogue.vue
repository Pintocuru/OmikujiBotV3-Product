<!-- products/src/console/game/TagRogue/TagRogue.vue -->
<template>
  <div class="flex gap-3 p-3 h-screen bg-[#0f1b2d] text-[#e8eef7] select-none">
    <canvas ref="view" :width="15 * CELL" :height="11 * CELL" class="self-start max-w-[75%] h-auto" />
    <div class="flex flex-col gap-2 text-sm min-w-0 flex-1">
      <canvas ref="map" :width="SIZE * 3" :height="SIZE * 3" class="w-45 max-w-full" />
      <p class="text-lg font-bold">{{ hud.floor }}階 / {{ LAST_FLOOR }}階　{{ hud.time }}</p>
      <p>属性 {{ hud.element }}</p>
      <progress class="progress progress-warning" :value="hud.gauge" :max="MAX_GAUGE" />
      <p>月: {{ hud.months || 'なし' }}</p>
      <p>日: {{ hud.days || 'なし' }}</p>
      <p>{{ hud.message }}</p>
      <p v-if="hud.status !== 'playing'" class="text-xl font-bold">
        {{ hud.status === 'clear' ? 'クリア' : 'ゲームオーバー' }}
      </p>
      <button class="btn btn-sm" @click="restart">最初から</button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, ref, shallowRef } from 'vue'
  import { isMoveKey, resolveInput } from '../common/heroInput'
  import { ELEMENTS, LAST_FLOOR, MAX_GAUGE, SIZE, TagRogue } from './scripts/tagRogueEngine'

  const CELL = 40
  const COLORS = ['#3b9eff', '#ff5a4d', '#4fd08a', '#d9a441']
  const view = ref<HTMLCanvasElement>()
  const map = ref<HTMLCanvasElement>()
  let game = new TagRogue()
  const held: string[] = []
  let moveWait = 0
  let last = 0
  let frame = 0

  const held2text = (counts: number[]) =>
    counts.flatMap((n, i) => (n ? [n > 1 ? `${i + 1}×${n}` : `${i + 1}`] : [])).join('、')

  const snapshot = () => ({
    floor: game.floorNumber,
    time: `${Math.floor(game.elapsed / 60)}:${String(Math.floor(game.elapsed % 60)).padStart(2, '0')}`,
    element: ELEMENTS[game.element],
    gauge: game.gauge,
    months: held2text(game.tags[0]),
    days: held2text(game.tags[1]),
    message: game.message,
    status: game.status,
  })
  const hud = shallowRef(snapshot())

  const draw = () => {
    const c = view.value?.getContext('2d')
    const m = map.value?.getContext('2d')
    if (!c || !m) return
    const left = game.hero.x - 7
    const top = game.hero.y - 5
    c.font = 'bold 14px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let y = 0; y < 11; y++)
      for (let x = 0; x < 15; x++) {
        c.fillStyle = game.floor[top + y]?.[left + x] ? '#24385a' : '#0a1220'
        c.fillRect(x * CELL, y * CELL, CELL - 1, CELL - 1)
      }
    const put = (x: number, y: number, color: string, text: string) => {
      const px = (x - left) * CELL + CELL / 2
      const py = (y - top) * CELL + CELL / 2
      c.fillStyle = color
      c.beginPath()
      c.arc(px, py, CELL * 0.42, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#0a1220'
      c.fillText(text, px, py)
    }
    for (const exit of game.exits) {
      const keys = exit.keys.map((v, k) => (exit.open[k] ? '○' : v + 1))
      put(exit.x, exit.y, '#e8eef7', keys.join('/'))
    }
    for (const enemy of game.enemies) put(enemy.x, enemy.y, COLORS[enemy.element], ELEMENTS[enemy.element])
    put(game.hero.x, game.hero.y, COLORS[game.element], '自')

    // ミニマップ (出口は出さない)
    m.fillStyle = '#0a1220'
    m.fillRect(0, 0, SIZE * 3, SIZE * 3)
    m.fillStyle = '#24385a'
    game.floor.forEach((row, y) => row.forEach((on, x) => on && m.fillRect(x * 3, y * 3, 3, 3)))
    for (const enemy of game.enemies) {
      m.fillStyle = COLORS[enemy.element]
      m.fillRect(enemy.x * 3, enemy.y * 3, 3, 3)
    }
    m.fillStyle = '#fff'
    m.fillRect(game.hero.x * 3 - 1, game.hero.y * 3 - 1, 5, 5)
  }

  const loop = (now: number) => {
    const seconds = Math.min((now - (last || now)) / 1000, 0.1)
    last = now
    moveWait -= seconds
    const { dx, dy } = resolveInput(held)
    if ((dx || dy) && moveWait <= 0) {
      game.move(dx, dy)
      moveWait = 0.14
    }
    game.tick(seconds)
    hud.value = snapshot()
    draw()
    frame = requestAnimationFrame(loop)
  }

  const release = (code: string) => {
    const i = held.indexOf(code)
    if (i >= 0) held.splice(i, 1)
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if (!isMoveKey(e.code) || e.repeat) return
    release(e.code)
    held.push(e.code)
    moveWait = 0
  }
  const onKeyUp = (e: KeyboardEvent) => release(e.code)
  const onBlur = () => held.splice(0)
  const restart = (e: MouseEvent) => {
    game = new TagRogue()
    ;(e.currentTarget as HTMLButtonElement).blur()
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    frame = requestAnimationFrame(loop)
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
    cancelAnimationFrame(frame)
  })
</script>
