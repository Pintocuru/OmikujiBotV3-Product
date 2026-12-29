<!-- products/src/console/game/TagRogue/TagRogue.vue -->
<template>
  <div class="flex gap-2 p-2 h-screen overflow-hidden bg-[#0f1b2d] text-[#e8eef7] text-sm select-none">
    <div class="flex flex-col gap-1">
      <p>{{ game.floor }}階　{{ Math.floor(game.elapsed) }}秒　{{ game.weapon ? `${game.weapon.name} ${game.weapon.durability}` : '武器なし' }}</p>
      <progress class="progress progress-warning" :value="game.gauge" :max="MAX_GAUGE" />
      <div class="grid grid-cols-[repeat(15,26px)] auto-rows-[26px]">
        <div v-for="(cell, i) in cells" :key="i" class="grid place-items-center text-xs whitespace-nowrap" :class="cell.color">
          {{ cell.label }}
        </div>
      </div>
      <p>出口 {{ direction }}　残り {{ missing.join('・') || 'なし' }}</p>
      <p>{{ game.message }}</p>
      <div class="flex gap-1">
        <button class="btn btn-xs" @click="start('capture', $event)">攻略で開始</button>
        <button class="btn btn-xs" @click="start('endurance', $event)">耐久で開始</button>
      </div>
    </div>

    <div ref="table" class="relative flex-1 min-w-0">
      <div class="absolute inset-[25%] border-2 border-dashed border-warning grid place-items-end justify-center">
        <button class="btn btn-xs btn-warning m-1" @click="confirming = true">調合</button>
      </div>
      <div
        v-for="card in game.cards"
        :key="card.id"
        class="absolute px-3 py-2 rounded bg-[#e8eef7] text-[#0f1b2d] shadow cursor-grab touch-none"
        :style="{ left: `${card.x}%`, top: `${card.y}%`, rotate: `${card.angle}deg` }"
        @pointerdown="grab(card, $event)"
      >
        {{ card.text }}
        <span class="absolute -right-1 -top-1 size-3 rounded-full bg-warning cursor-alias" @pointerdown.stop="turn(card, $event)" />
      </div>
    </div>

    <div v-if="asking" class="fixed left-6 top-1/3 z-20 p-3 rounded bg-base-100 text-base-content shadow-xl">
      <p class="font-bold">「{{ asking.text }}」もらって！（待ち {{ game.queue.length - 1 }}）</p>
      <div class="flex gap-2 mt-2">
        <button class="btn btn-sm" @click="game.take(asking.id)">もらう</button>
        <button class="btn btn-sm btn-error" @click="game.repel(asking.id)">弾く（残り{{ game.weapon?.durability }}）</button>
      </div>
    </div>

    <div v-if="confirming" class="fixed right-6 top-1/3 z-10 p-3 rounded bg-base-100 text-base-content shadow-xl">
      <p>{{ preview ? `${preview.recipe.word}（${preview.recipe.kind}）` : '失敗する（置いたカードは消える）' }}</p>
      <div class="flex gap-2 mt-2">
        <button class="btn btn-sm btn-warning" @click="craft">確定</button>
        <button class="btn btn-sm" @click="confirming = false">やめる</button>
      </div>
    </div>

    <p v-if="game.status !== 'playing'" class="fixed inset-x-0 top-2 text-center text-2xl font-bold">
      {{ game.status === 'clear' ? 'クリア' : 'ゲームオーバー' }}
    </p>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted, ref } from 'vue'
  import { createOmikenHistory } from '@/common/OmikenHistory'
  import { POST_SETTINGS } from '@/sdk/PostSettings'
  import { GetOmikenComments } from '@/sdk/subscribe/OmikenComment/GetOmikenComments'
  import type { OmikenCommentType } from '@/types/OmikenComment'
  import { isMoveKey, resolveInput } from '../common/heroInput'
  import { findRecipe, MAX_GAUGE, pickWords, TagRogue, type Card, type Mode } from './scripts/tagRogueEngine'

  const game = ref(new TagRogue())
  const table = ref<HTMLElement>()
  const confirming = ref(false)
  const names = new Set<string>()
  const held: string[] = []
  let wait = 0
  let last = 0
  let frame = 0

  const asking = computed(() => game.value.words.find((w) => w.id === game.value.queue[0]))
  const preview = computed(() => findRecipe(game.value.cards.filter((c) => c.placed), game.value.made))
  const missing = computed(() => game.value.users.filter((u) => !u.following).map((u) => u.name))
  const direction = computed(() => {
    const { exit, hero } = game.value
    const v = exit.y < hero.y ? '上' : exit.y > hero.y ? '下' : ''
    return (exit.x < hero.x ? '左' : exit.x > hero.x ? '右' : '') + v
  })

  const cells = computed(() => {
    const { hero, words, users, exit } = game.value
    return Array.from({ length: 15 * 11 }, (_, i) => {
      const x = hero.x - 7 + (i % 15)
      const y = hero.y - 5 + Math.floor(i / 15)
      const at = (p: { x: number; y: number }) => p.x === x && p.y === y
      if (at(hero)) return { label: '自', color: 'bg-warning text-black' }
      const word = words.find(at)
      if (word) return { label: word.text, color: 'bg-[#e8eef7] text-black z-10' }
      const user = users.find(at)
      if (user) return { label: user.name.slice(0, 1), color: 'bg-success text-black rounded-full' }
      if (at(exit)) return { label: '出', color: 'bg-info text-black' }
      const inside = x >= 0 && y >= 0 && x < 30 && y < 30
      return { label: '', color: inside ? 'bg-[#24385a]' : 'bg-[#0a1220]' }
    })
  })

  const start = (mode: Mode, e: MouseEvent) => {
    game.value = new TagRogue(mode, names.size ? [...names] : undefined)
    confirming.value = false
    ;(e.currentTarget as HTMLButtonElement).blur()
  }
  const craft = () => {
    game.value.craft()
    confirming.value = false
  }

  const drag = (move: (e: PointerEvent) => void) => {
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  const grab = (card: Card, down: PointerEvent) => {
    const box = table.value!.getBoundingClientRect()
    const from = { x: card.x, y: card.y }
    drag((e) => {
      card.x = Math.max(0, Math.min(85, from.x + ((e.clientX - down.clientX) / box.width) * 100))
      card.y = Math.max(0, Math.min(90, from.y + ((e.clientY - down.clientY) / box.height) * 100))
      card.placed = card.x > 20 && card.x < 65 && card.y > 20 && card.y < 70
    })
  }
  const turn = (card: Card, down: PointerEvent) => {
    const from = card.angle
    drag((e) => (card.angle = from + e.clientX - down.clientX))
  }

  const history = createOmikenHistory()
  const onComments = (omikens: OmikenCommentType[], isReset: boolean, isFirstLoad: boolean) => {
    if (isReset) return history.clearOmikens()
    const added = history.addOmikens(omikens)
    if (isFirstLoad || document.hidden) return
    for (const omiken of added) {
      if (omiken.userId === POST_SETTINGS.botUserId) continue
      names.add(omiken.userName)
      for (const word of pickWords(omiken.comment)) game.value.spawn(word)
    }
  }

  const loop = (now: number) => {
    const seconds = Math.min((now - (last || now)) / 1000, 0.1)
    last = now
    wait -= seconds
    const { dx, dy } = resolveInput(held)
    if ((dx || dy) && wait <= 0) {
      game.value.move(dx, dy)
      wait = 0.14
    }
    game.value.tick(seconds)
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
    wait = 0
  }
  const onKeyUp = (e: KeyboardEvent) => release(e.code)
  const onBlur = () => held.splice(0)

  onMounted(() => {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    frame = requestAnimationFrame(loop)
    GetOmikenComments(onComments).catch((error) => console.error('[TagRogue] コメントの購読に失敗しました:', error))
  })
  onUnmounted(() => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
    cancelAnimationFrame(frame)
  })
</script>
