<!-- products/src/console/game/TagRogue/TagRogue.vue -->
<template>
  <div class="relative h-screen select-none overflow-hidden bg-[#0f1a22] text-sm text-[#e8eef7]">
    <canvas
      ref="canvas"
      :width="GRID_COLS * CELL_PX"
      :height="GRID_ROWS * CELL_PX"
      class="size-full object-contain"
      @click="openBag"
    />

    <TagRogueHud :game="game" />
    <TagRogueTray v-if="phase === 'playing'" :game="game" />

    <div
      v-if="phase === 'playing' && game.status === 'playing'"
      class="absolute bottom-3 left-3 z-20 grid grid-cols-3 gap-1 sm:hidden"
      @contextmenu.prevent
    >
      <span />
      <button
        class="btn btn-sm size-12 touch-none"
        @pointerdown.prevent="holdDirection('KeyW')"
        @pointerup="releaseDirection('KeyW')"
        @pointerleave="releaseDirection('KeyW')"
        @pointercancel="releaseDirection('KeyW')"
      >
        ↑
      </button>
      <span />
      <button
        class="btn btn-sm size-12 touch-none"
        @pointerdown.prevent="holdDirection('KeyA')"
        @pointerup="releaseDirection('KeyA')"
        @pointerleave="releaseDirection('KeyA')"
        @pointercancel="releaseDirection('KeyA')"
      >
        ←
      </button>
      <button
        class="btn btn-sm size-12 touch-none"
        @pointerdown.prevent="holdDirection('KeyS')"
        @pointerup="releaseDirection('KeyS')"
        @pointerleave="releaseDirection('KeyS')"
        @pointercancel="releaseDirection('KeyS')"
      >
        ↓
      </button>
      <button
        class="btn btn-sm size-12 touch-none"
        @pointerdown.prevent="holdDirection('KeyD')"
        @pointerup="releaseDirection('KeyD')"
        @pointerleave="releaseDirection('KeyD')"
        @pointercancel="releaseDirection('KeyD')"
      >
        →
      </button>
    </div>

    <TagRogueBag
      v-if="phase === 'playing'"
      v-show="bag"
      :key="gameKey"
      :cards="game.cards"
      :utensils="game.utensils"
      :pot-level="game.potLevel"
      :knife-cooldown="game.knifeCooldown"
      :free-slots="game.dishCapacity - game.dishes.length"
      @close="bag = false"
      @craft-dishes="craftDishes"
      @cut-letter="(char) => game.cutLetter(char)"
    />

    <p v-if="countdown" class="pointer-events-none absolute inset-0 grid place-items-center text-8xl font-black">
      {{ countdown }}
    </p>

    <!-- 降りたことが分かるよう、短く暗転する -->
    <div
      class="pointer-events-none absolute inset-0 z-30 bg-black"
      :style="{ opacity: fadeOpacity, transition: fadeTransition }"
    />

    <TagRogueTitle
      v-if="phase === 'idle' || game.status !== 'playing'"
      :game="game"
      :idle="phase === 'idle'"
      :recipe-count="discoveredRecipes.length"
      @start="start"
      @codex="codexOpen = true"
    />
    <TagRogueCodex v-if="codexOpen" :recipes="discoveredRecipes" @close="codexOpen = false" />
  </div>
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
  import { resumeAudio } from '@product/common/sounds/audioCore'
  import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
  import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'
  import { resolveInput } from '../common/heroInput'
  import { OshikuraChainAudio } from '../OshikuraChain/render/OshikuraChainAudio'
  import { CELL_PX, GRID_COLS, GRID_ROWS, MAX_FRAME_SECONDS } from '../OshikuraChain/scripts/oshikuraChainConstants'
  import TagRogueBag from './components/TagRogueBag.vue'
  import TagRogueCodex from './components/TagRogueCodex.vue'
  import TagRogueHud from './components/TagRogueHud.vue'
  import TagRogueTray from './components/TagRogueTray.vue'
  import TagRogueTitle from './components/TagRogueTitle.vue'
  import { useTagRogueCodex } from './composables/useTagRogueCodex'
  import { useTagRogueComments } from './composables/useTagRogueComments'
  import { useTagRogueKeys } from './composables/useTagRogueKeys'
  import { createFieldDrawer } from './render/drawField'
  import { saveTagRogueResult } from './scripts/saveTagRogueResult'
  import { TagRogue, type Mode } from './scripts/tagRogueEngine'

  // private を持つクラスなので、ref の展開型ではなく Ref<TagRogue> として扱う
  const game = ref(new TagRogue()) as Ref<TagRogue>
  const gameKey = ref(0)
  const phase = ref<'idle' | 'countdown' | 'playing'>('idle')
  const countdown = ref(0)
  const fadeOpacity = ref(0)
  const fadeTransition = ref('none')
  const bag = ref(false)
  const codexOpen = ref(false)
  const canvas = ref<HTMLCanvasElement>()
  const audio = new OshikuraChainAudio()
  const draw = createFieldDrawer()
  let wait = 0
  let last = 0
  let frame = 0
  let timer: ReturnType<typeof setInterval> | undefined

  const { discoveredRecipes, saveDiscoveredRecipes } = useTagRogueCodex()
  const { speakers } = useTagRogueComments((_speaker, text) => {
    if (phase.value === 'playing') {
      if (!game.value.speakers.some((s) => s.userId === _speaker.userId)) game.value.speakers.push(_speaker)
      game.value.comment(text)
    }
  })
  const { held } = useTagRogueKeys(
    // ゲーム終了後はキー処理を止める
    () => phase.value === 'playing' && game.value.status === 'playing'
  )

  const start = (mode: Mode) => {
    resumeAudio()
    clearInterval(timer)
    game.value = new TagRogue(mode, speakers.size ? [...speakers.values()] : undefined)
    gameKey.value++
    bag.value = false
    held.length = 0
    phase.value = 'countdown'
    countdown.value = 3
    playCountdownBeep()
    timer = setInterval(() => {
      if (--countdown.value > 0) return playCountdownBeep()
      clearInterval(timer)
      playCountdownGo()
      phase.value = 'playing'
    }, 500)
  }

  const openBag = () => {
    if (phase.value !== 'playing') return
    bag.value = true
    held.length = 0
  }

  const holdDirection = (code: string) => {
    if (phase.value === 'playing' && game.value.status === 'playing' && !bag.value && !held.includes(code))
      held.push(code)
  }
  const releaseDirection = (code: string) => {
    const index = held.indexOf(code)
    if (index >= 0) held.splice(index, 1)
  }
  const craftDishes = (dishes: { pot: number[]; picked: { cardId: number; char: string }[] }[]) => {
    game.value.craftDishes(dishes)
    void saveDiscoveredRecipes(game.value.madeRecipes)
    bag.value = false
  }

  // 階が変わったら暗転して、降りたことが分かるようにする (操作は止めない)
  watch(
    () => game.value.floor,
    (floor, previous) => {
      if (floor <= previous) return
      fadeTransition.value = 'none'
      fadeOpacity.value = 1
      requestAnimationFrame(() => {
        fadeTransition.value = 'opacity 600ms ease-out'
        fadeOpacity.value = 0
      })
    }
  )

  // status は1ゲームにつき1回だけ playing から変わる
  watch(
    () => game.value.status,
    (status) => {
      if (status !== 'playing') {
        void saveTagRogueResult(game.value)
        void saveDiscoveredRecipes(game.value.madeRecipes)
      }
    }
  )

  const loop = (now: number) => {
    const seconds = Math.min((now - (last || now)) / 1000, MAX_FRAME_SECONDS)
    last = now
    if (phase.value === 'playing') {
      wait -= seconds
      const { dx, dy } = resolveInput(held)
      if (!bag.value && (dx || dy) && wait <= 0) {
        game.value.move(dx, dy)
        wait = game.value.heroMoveInterval
      }
      game.value.tick(seconds)
      game.value.events.splice(0).forEach((key) => audio.play(key))
    }
    const ctx = canvas.value?.getContext('2d')
    if (ctx) draw(ctx, game.value, seconds)
    frame = requestAnimationFrame(loop)
  }

  onMounted(() => {
    frame = requestAnimationFrame(loop)
  })
  onUnmounted(() => {
    cancelAnimationFrame(frame)
    clearInterval(timer)
  })
</script>
