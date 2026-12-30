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

    <div class="pointer-events-none absolute inset-x-2 top-1 flex items-center gap-3 drop-shadow-[0_1px_2px_black]">
      <span>{{ game.floor }}階</span>
      <span>{{ Math.floor(game.elapsed) }}秒</span>
      <progress
        class="progress w-40"
        :class="heavy ? 'progress-error' : 'progress-warning'"
        :value="game.gauge"
        :max="MAX_GAUGE"
      />
      <span>札 {{ game.cards.length }}</span>
      <span v-if="game.weapon">{{ game.weapon.name }} {{ game.weapon.durability }}</span>
    </div>
    <div
      class="pointer-events-none absolute inset-x-2 bottom-2 mx-auto max-w-xl rounded bg-black/75 px-3 py-2 text-xs shadow-lg"
      :class="heavy ? 'ring-2 ring-red-500' : 'ring-1 ring-white/20'"
    >
      <p v-for="(line, index) in game.logs" :key="index" class="leading-5">
        {{ line }}
      </p>
    </div>
    <p class="pointer-events-none absolute bottom-16 inset-x-0 text-center text-xs drop-shadow-[0_1px_2px_black]">
      {{ game.message }}　出口 {{ direction }}（{{ exitDistance }}マス）
    </p>
    <div v-if="heavy" class="pointer-events-none absolute inset-0 border-10 border-red-600/40" />

    <div
      v-if="game.hintRemaining > 0"
      class="pointer-events-none absolute right-2 top-12 z-10 max-w-64 rounded bg-indigo-950/90 p-2 text-xs shadow-lg"
    >
      <p class="font-bold">ヒント {{ Math.ceil(game.hintRemaining) }}秒</p>
      <p v-for="recipe in game.hintSuggestions" :key="recipe.word">{{ recipe.word }}（{{ recipe.reading }}）</p>
    </div>

    <TagRogueBag
      v-if="bag && phase === 'playing'"
      :cards="game.cards"
      :craft-disabled="game.craftPenalty > 0"
      :craft-penalty="game.craftPenalty"
      @close="bag = false"
      @craft="craft"
    />

    <div v-if="game.queue[0]" class="absolute left-4 top-1/3 z-20 rounded bg-base-100 p-3 text-base-content shadow-xl">
      <p class="font-bold">「{{ game.queue[0].text }}」もらって！（待ち {{ game.queue.length - 1 }}）</p>
      <div class="mt-2 flex gap-2">
        <button class="btn btn-sm" @click="game.answer(true)">もらう（Z）</button>
        <button class="btn btn-sm btn-error" @click="game.answer(false)">弾く（X）</button>
      </div>
    </div>

    <p v-if="countdown" class="pointer-events-none absolute inset-0 grid place-items-center text-8xl font-black">
      {{ countdown }}
    </p>

    <div
      v-if="phase === 'idle' || game.status !== 'playing'"
      class="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/70"
    >
      <p class="text-3xl font-bold">
        {{ phase === 'idle' ? 'TagRogue' : game.status === 'clear' ? 'クリア' : 'ゲームオーバー' }}
      </p>
      <div v-if="game.status !== 'playing'" class="max-w-md text-center text-xs">
        <p>到達階層：{{ game.floor }}階　救出人数：{{ game.rescuedTotal }}人</p>
        <p>生存時間：{{ Math.floor(game.elapsed) }}秒</p>
        <p>作成レシピ：{{ game.made.length ? game.made.join('、') : 'なし' }}</p>
        <p>レシピ図鑑：{{ discoveredRecipes.length }}種</p>
      </div>
      <button class="btn btn-sm" @click="codexOpen = true">レシピ図鑑（{{ discoveredRecipes.length }}）</button>
      <button class="btn btn-sm" @click="aiSettingsOpen = true">AI設定</button>
      <button class="btn btn-warning" @click="start('capture')">攻略で開始</button>
      <button class="btn" @click="start('endurance')">耐久で開始</button>
    </div>
    <div v-if="codexOpen" class="absolute inset-0 z-40 flex flex-col gap-3 overflow-y-auto bg-black/95 p-5 text-white">
      <div class="flex items-center gap-3">
        <h2 class="text-lg font-bold">レシピ図鑑（{{ discoveredRecipes.length }}）</h2>
        <button class="btn btn-sm ml-auto" @click="codexOpen = false">閉じる</button>
      </div>
      <p v-if="!discoveredRecipes.length">まだレシピを発見していません。</p>
      <div
        v-for="recipe in discoveredRecipes"
        :key="recipeKey(recipe)"
        class="flex justify-between border-b border-white/20 py-1 text-sm"
      >
        <span>{{ recipe.word }}（{{ recipe.reading }}）</span>
        <span>{{ recipe.kind === 'weapon' ? '武器' : recipe.kind === 'recovery' ? '回復' : '補助' }}</span>
      </div>
    </div>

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
  import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
  import { nanoid } from 'nanoid'
  import { gameConfigApi } from '@/manager/services/gameConfigApi'
  import { gameStateApi } from '@/manager/services/gameStateApi'
  import { createOmikenHistory } from '@/common/OmikenHistory'
  import { POST_SETTINGS } from '@/sdk/PostSettings'
  import { GetOmikenComments, unsubscribeOmikenComments } from '@/sdk/subscribe/OmikenComment/GetOmikenComments'
  import type { OmikenCommentType } from '@/types/OmikenComment'
  import { resumeAudio } from '@product/common/sounds/audioCore'
  import { playCountdownBeep } from '@product/common/sounds/game/playCountdownBeep'
  import { playCountdownGo } from '@product/common/sounds/game/playCountdownGo'
  import { isMoveKey, resolveInput } from '../common/heroInput'
  import { OshikuraChainAudio } from '../OshikuraChain/render/OshikuraChainAudio'
  import { CELL_PX, GRID_COLS, GRID_ROWS, MAX_FRAME_SECONDS } from '../OshikuraChain/scripts/oshikuraChainConstants'
  import TagRogueBag from './components/TagRogueBag.vue'
  import WordAlchemyAiSettings from '../WordAlchemy/components/WordAlchemyAiSettings.vue'
  import { useAiSettings } from '../WordAlchemy/composables/useAiSettings'
  import { findRecipe } from './scripts/tagRogueEngine'
  import { askTagRogueAi } from './scripts/tagRogueAi'
  import type { AiCraftResult, Recipe } from './scripts/tagRogueEngine'
  import { createFieldDrawer } from './render/drawField'
  import { HEAVY_CARD_COUNT, MAX_GAUGE, TagRogue, type Mode, type Speaker } from './scripts/tagRogueEngine'

  const game = ref(new TagRogue())
  const phase = ref<'idle' | 'countdown' | 'playing'>('idle')
  const countdown = ref(0)
  const bag = ref(false)
  const aiSettingsOpen = ref(false)
  const aiSettings = useAiSettings()
  const canvas = ref<HTMLCanvasElement>()
  const speakers = new Map<string, Speaker>()
  const discoveredRecipes = ref<Recipe[]>([])
  const codexOpen = ref(false)
  const resultSaved = ref(false)
  const audio = new OshikuraChainAudio()
  const draw = createFieldDrawer()
  const held: string[] = []
  let wait = 0
  let last = 0
  let frame = 0
  let timer: ReturnType<typeof setInterval> | undefined

  const direction = computed(() => {
    const { exit, hero } = game.value
    const v = exit.y < hero.y ? '上' : exit.y > hero.y ? '下' : ''
    return (exit.x < hero.x ? '左' : exit.x > hero.x ? '右' : '') + v
  })
  const exitDistance = computed(() => {
    const { exit, hero } = game.value
    return Math.abs(exit.x - hero.x) + Math.abs(exit.y - hero.y)
  })
  const heavy = computed(() => game.value.cards.length >= HEAVY_CARD_COUNT)

  const start = (mode: Mode) => {
    resultSaved.value = false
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
  const craft = async (pot: number[], picked: { cardId: number; char: string }[]) => {
    const selected = picked.map((tile) => tile.char).join('')
    let aiResult: AiCraftResult | null = null
    if (!findRecipe(selected, game.value.made) && aiSettings.configured.value) {
      const materials = game.value.cards.filter((card) => pot.includes(card.id)).map((card) => card.text)
      aiResult = await askTagRogueAi(materials, selected)
    }
    game.value.craft(pot, picked, aiResult)
    void saveDiscoveredRecipes()
    bag.value = false
  }

  const saveResult = async () => {
    if (resultSaved.value || game.value.status === 'playing') return
    resultSaved.value = true
    const result = {
      floor: game.value.floor,
      rescued: game.value.rescuedTotal,
      recipes: [...game.value.made],
      elapsed: Math.floor(game.value.elapsed),
      cleared: game.value.status === 'clear',
    }
    try {
      await gameStateApi.appendGameLog(
        'tagRogue',
        {
          id: 'tagrogue-' + nanoid(12),
          userId: 'tagrogue',
          userName: 'TagRogue',
          score: result.floor,
          item: JSON.stringify(result),
          flag: result.cleared,
          createdAt: Date.now(),
        },
        undefined,
        { label: 'TagRogue', scoreLabel: '到達階層', itemLabel: 'プレイ結果', flagLabel: 'クリア' }
      )
    } catch (error) {
      console.error('[TagRogue] リザルト保存に失敗しました:', error)
    }
  }

  const recipeKey = (recipe: Recipe) => recipe.kind + ':' + [...recipe.reading].sort().join('')
  const saveDiscoveredRecipes = async () => {
    const recipes = new Map(discoveredRecipes.value.map((recipe) => [recipeKey(recipe), recipe]))
    game.value.madeRecipes.forEach((recipe) => recipes.set(recipeKey(recipe), recipe))
    const next = [...recipes.values()]
    if (next.length === discoveredRecipes.value.length) return
    discoveredRecipes.value = next
    try {
      await gameConfigApi.saveConfig('tagRogueCodex', { dataVersion: 1, recipes: next })
    } catch (error) {
      console.error('[TagRogue] レシピ図鑑の保存に失敗しました:', error)
    }
  }

  watch(
    () => game.value.status,
    (status) => {
      if (status !== 'playing') {
        void saveResult()
        void saveDiscoveredRecipes()
      }
    }
  )

  const history = createOmikenHistory()
  const onComments = (omikens: OmikenCommentType[], isReset: boolean, isFirstLoad: boolean) => {
    if (isReset) return history.clearOmikens()
    const added = history.addOmikens(omikens)
    if (isFirstLoad || document.hidden) return
    for (const omiken of added) {
      if (omiken.userId === POST_SETTINGS.botUserId) continue
      const speaker = {
        userId: omiken.userId,
        userName: omiken.userName,
        profileImage: omiken.profileImage,
      }
      speakers.set(speaker.userId, speaker)
      if (phase.value === 'playing') game.value.comment(speaker, omiken.comment)
    }
  }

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
      game.value.tick(seconds, bag.value)
      game.value.events.splice(0).forEach((key) => audio.play(key))
    }
    const ctx = canvas.value?.getContext('2d')
    if (ctx) draw(ctx, game.value as TagRogue, seconds)
    frame = requestAnimationFrame(loop)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (phase.value !== 'playing') return
    if (game.value.queue.length && (e.code === 'KeyZ' || e.code === 'KeyX')) {
      e.preventDefault()
      game.value.answer(e.code === 'KeyZ')
      return
    }
    if (!isMoveKey(e.code)) return
    e.preventDefault()
    if (!held.includes(e.code)) held.push(e.code)
  }
  const onKeyUp = (e: KeyboardEvent) => {
    const i = held.indexOf(e.code)
    if (i >= 0) held.splice(i, 1)
  }
  const onBlur = () => held.splice(0)

  onMounted(() => {
    void aiSettings.load()
    void gameConfigApi
      .loadConfig('tagRogueCodex')
      .then((raw) => {
        const recipes = raw?.recipes
        if (Array.isArray(recipes)) {
          discoveredRecipes.value = recipes.filter(
            (value): value is Recipe =>
              typeof value === 'object' &&
              value !== null &&
              typeof (value as Record<string, unknown>).word === 'string' &&
              typeof (value as Record<string, unknown>).reading === 'string' &&
              ['weapon', 'recovery', 'hint'].includes(String((value as Record<string, unknown>).kind))
          )
        }
      })
      .catch((error) => console.error('[TagRogue] レシピ図鑑の読み込みに失敗しました:', error))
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
    clearInterval(timer)
    unsubscribeOmikenComments()
  })
</script>
