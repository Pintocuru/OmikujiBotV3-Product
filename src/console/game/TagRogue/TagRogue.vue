<!-- products/src/console/game/TagRogue/TagRogue.vue -->
<template>
  <div class="relative h-screen select-none overflow-hidden bg-[#17110d] text-sm text-[#e8eef7]">
    <canvas
      ref="canvas"
      :width="GRID_COLS * CELL_PX"
      :height="GRID_ROWS * CELL_PX"
      class="size-full object-contain"
      @click="openBag"
    />

    <TagRogueHud :game="game" />

    <TagRogueBag
      v-if="bag && phase === 'playing'"
      :cards="game.cards"
      :craft-penalty="game.craftPenalty"
      :crafting="crafting"
      :hint-limit="game.hintLimit"
      :hint-charges="game.hintCharges"
      :hint-suggestions="game.hintSuggestions"
      :utensils="game.utensils"
      :pot-level="game.potLevel"
      :knife-cooldown="game.knifeCooldown"
      @close="bag = false"
      @craft-dishes="craftDishes"
      @craft-hint="craftHint"
      @cut-letter="(char) => game.cutLetter(char)"
    />

    <TagRogueQueueDialog :game="game" @answer="(accept) => game.answer(accept)" />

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
      @ai-settings="aiSettingsOpen = true"
    />
    <TagRogueCodex v-if="codexOpen" :recipes="discoveredRecipes" @close="codexOpen = false" />

    <WordAlchemyAiSettings
      v-if="aiSettingsOpen"
      :settings="aiSettings.settings.value"
      :busy="aiSettings.busy.value"
      :error="aiSettings.error.value"
      @close="aiSettingsOpen = false"
      @save="aiSettings.save"
    />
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
  import WordAlchemyAiSettings from '../WordAlchemy/components/WordAlchemyAiSettings.vue'
  import { useAiSettings } from '../WordAlchemy/composables/useAiSettings'
  import TagRogueBag from './components/TagRogueBag.vue'
  import TagRogueCodex from './components/TagRogueCodex.vue'
  import TagRogueHud from './components/TagRogueHud.vue'
  import TagRogueQueueDialog from './components/TagRogueQueueDialog.vue'
  import TagRogueTitle from './components/TagRogueTitle.vue'
  import { useTagRogueCodex } from './composables/useTagRogueCodex'
  import { useTagRogueComments } from './composables/useTagRogueComments'
  import { useTagRogueKeys } from './composables/useTagRogueKeys'
  import { createFieldDrawer } from './render/drawField'
  import { saveTagRogueResult } from './scripts/saveTagRogueResult'
  import { askTagRogueAi } from './scripts/tagRogueAi'
  import { findRecipe, TagRogue, type AiCraftResult, type Mode, type Recipe } from './scripts/tagRogueEngine'

  // private を持つクラスなので、ref の展開型ではなく Ref<TagRogue> として扱う
  const game = ref(new TagRogue()) as Ref<TagRogue>
  const phase = ref<'idle' | 'countdown' | 'playing'>('idle')
  const countdown = ref(0)
  const fadeOpacity = ref(0)
  const fadeTransition = ref('none')
  const bag = ref(false)
  const crafting = ref(false)
  const codexOpen = ref(false)
  const aiSettingsOpen = ref(false)
  const aiSettings = useAiSettings()
  const canvas = ref<HTMLCanvasElement>()
  const audio = new OshikuraChainAudio()
  const draw = createFieldDrawer()
  let wait = 0
  let last = 0
  let frame = 0
  let timer: ReturnType<typeof setInterval> | undefined

  const { discoveredRecipes, saveDiscoveredRecipes } = useTagRogueCodex()
  const { speakers } = useTagRogueComments((speaker, text) => {
    if (phase.value === 'playing') game.value.comment(speaker, text)
  })
  const { held } = useTagRogueKeys(
    // ゲーム終了後はAI設定などへ w/a/s/d を入力できるよう、キー処理を止める
    () => phase.value === 'playing' && game.value.status === 'playing',
    () => game.value.queue.length > 0,
    (accept) => game.value.answer(accept)
  )

  const start = (mode: Mode) => {
    resumeAudio()
    clearInterval(timer)
    game.value = new TagRogue(mode, speakers.size ? [...speakers.values()] : undefined)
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
  // 鍋で複数品をまとめて調理する。AI判定は品ごとに順番に行う
  const craftDishes = async (
    dishes: { pot: number[]; picked: { cardId: number; char: string }[] }[]
  ) => {
    if (crafting.value) return
    crafting.value = true
    const target = game.value
    try {
      const withAi: typeof dishes & { aiResult?: AiCraftResult | null }[] = []
      for (const dish of dishes) {
        const selected = dish.picked.map((tile) => tile.char).join('')
        let aiResult: AiCraftResult | null = null
        if (!findRecipe(selected, target.made) && aiSettings.configured.value) {
          const materials = target.cards.filter((card) => dish.pot.includes(card.id)).map((card) => card.text)
          aiResult = await askTagRogueAi(materials, selected)
        }
        withAi.push({ ...dish, aiResult })
      }
      // 判定待ちの間に再開始していたら、前の調理を新しいゲームへ適用しない
      if (game.value !== target) return
      target.craftDishes(withAi)
      void saveDiscoveredRecipes(target.madeRecipes)
      bag.value = false
    } finally {
      crafting.value = false
    }
  }

  // ヒントクリックで自動作成。素材は通常どおり消費される
  const craftHint = (recipe: Recipe) => {
    if (crafting.value) return
    if (game.value.craftHint(recipe)) {
      void saveDiscoveredRecipes(game.value.madeRecipes)
      bag.value = false
    }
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
    void aiSettings.load()
    frame = requestAnimationFrame(loop)
  })
  onUnmounted(() => {
    cancelAnimationFrame(frame)
    clearInterval(timer)
  })
</script>
