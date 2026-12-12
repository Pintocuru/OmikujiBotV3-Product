<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenu.vue -->
<!-- メニュー: 配信スタイル・モード・コメント・スタート。遊び方は「？」のダイアログに分ける -->
<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/55 p-4" @click.self="emit('close')">
    <div class="rounded-box flex max-h-full w-full max-w-md flex-col bg-base-100 p-6 text-base-content shadow-2xl">
      <div class="overflow-y-auto">
      <div class="relative">
        <h2 class="text-center text-2xl font-black">{{ t('oshikuraChain.title') }}</h2>
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm absolute top-0 right-0"
          :title="t('oshikuraChain.menu.howToTitle')"
          :aria-label="t('oshikuraChain.menu.howToTitle')"
          @click="showHowTo = true"
        >
          <CircleHelp :size="22" />
        </button>
      </div>
      <p class="mt-1 text-center text-sm opacity-80">{{ t('oshikuraChain.menu.catch') }}</p>

      <p v-if="!online" class="alert alert-warning mt-3 py-2 text-xs">{{ t('oshikuraChain.menu.offline') }}</p>
      <p v-if="loadError" class="alert alert-warning mt-3 py-2 text-xs break-all">
        {{ t('oshikuraChain.menu.configLoadError', { message: loadError }) }}
      </p>
      <p v-if="saveError" class="alert alert-error mt-3 py-2 text-xs break-all">
        {{ t('oshikuraChain.menu.configSaveError', { message: saveError }) }}
      </p>

      <section class="mt-5 flex flex-col gap-3">
        <div class="flex flex-col gap-1">
          <span class="text-sm font-bold">{{ t('oshikuraChain.menu.mode') }}</span>
          <div class="join w-full">
            <button
              v-for="mode in MODE_OPTIONS"
              :key="mode.value"
              type="button"
              class="btn btn-sm join-item flex-1"
              :class="draft.gameMode === mode.value ? 'btn-primary' : ''"
              @click="emit('gameMode', mode.value)"
            >
              <component :is="mode.icon" :size="16" />
              {{ t(`oshikuraChain.menu.modes.${mode.value}`) }}
            </button>
          </div>
          <p class="text-xs opacity-70">
            {{
              draft.gameMode === 'timeAttack'
                ? t('oshikuraChain.menu.timeAttackHint', { minutes: Math.round(draft.targetSeconds / 60) })
                : t('oshikuraChain.menu.enduranceHint', { max: draft.multiplierMax })
            }}
          </p>
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-sm font-bold">{{ t('oshikuraChain.menu.commentSource') }}</span>
          <div class="join w-full">
            <button
              v-for="source in COMMENT_OPTIONS"
              :key="source.value"
              type="button"
              class="btn btn-sm join-item flex-1"
              :class="draft.commentSource === source.value ? 'btn-primary' : ''"
              @click="emit('commentSource', source.value)"
            >
              <component :is="source.icon" :size="16" />
              {{ t(`oshikuraChain.menu.commentSources.${source.value}`) }}
            </button>
          </div>
          <p class="text-xs opacity-70">
            {{
              draft.commentSource === 'auto'
                ? t('oshikuraChain.menu.autoHint', { seconds: AUTO_COMMENT_INTERVAL_SECONDS })
                : t('oshikuraChain.menu.liveHint')
            }}
          </p>
        </div>
      </section>

      <section class="mt-5 flex flex-col gap-2">
        <span class="text-sm font-bold">{{ t('oshikuraChain.menu.difficulty') }}</span>
        <div
          class="grid grid-cols-3 gap-2"
          role="radiogroup"
          :aria-label="t('oshikuraChain.menu.difficulty')"
          @keydown="onStyleKeydown"
        >
          <button
            v-for="style in STYLE_OPTIONS"
            :key="style.level"
            type="button"
            role="radio"
            :aria-checked="draft.difficulty === style.level"
            :tabindex="draft.difficulty === style.level ? 0 : -1"
            class="btn relative h-auto flex-col gap-1 py-3"
            :class="draft.difficulty === style.level ? 'btn-primary' : 'btn-outline'"
            @click="emit('difficulty', style.level)"
          >
            <span
              v-if="style.level === 2"
              class="badge badge-warning badge-sm absolute -top-2 right-1 font-bold"
            >
              {{ t('oshikuraChain.menu.recommended') }}
            </span>
            <component :is="style.icon" :size="22" />
            <span class="text-sm font-bold">{{ t(`oshikuraChain.menu.styles.${style.level}`) }}</span>
          </button>
        </div>
        <p v-if="draft.gameMode === 'endurance'" class="text-center text-sm font-semibold">
          {{ t('oshikuraChain.menu.estimate', { minutes: DIFFICULTY_PROFILES[draft.difficulty].estimatedMinutes }) }}
        </p>
        <p class="text-center text-xs opacity-60">
          {{
            draft.gameMode === 'endurance'
              ? t('oshikuraChain.menu.difficultyHint')
              : t('oshikuraChain.menu.difficultyHintTimeAttack')
          }}
        </p>
      </section>

      <section v-if="showConfig" class="mt-4 rounded-box bg-base-200 p-3">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs opacity-60">{{ t('oshikuraChain.menu.configNote') }}</span>
          <button type="button" class="btn btn-ghost btn-xs" @click="emit('resetConfig')">
            {{ t('oshikuraChain.menu.resetConfig') }}
          </button>
        </div>
      </section>

      </div>

      <div v-if="showLiveWarning" class="alert alert-warning mt-5 shrink-0 flex-col items-stretch gap-3 py-3">
        <p class="text-sm font-semibold">
          {{
            commentStatus === 'connecting'
              ? t('oshikuraChain.menu.liveWarningConnecting')
              : t('oshikuraChain.menu.liveWarningError')
          }}
        </p>
        <div class="flex flex-wrap justify-center gap-2">
          <button type="button" class="btn btn-primary btn-sm" @click="emit('startWithAuto')">
            {{ t('oshikuraChain.menu.startWithAuto') }}
          </button>
          <button type="button" class="btn btn-outline btn-sm" @click="emit('start')">
            {{ t('oshikuraChain.menu.startAnyway') }}
          </button>
          <button type="button" class="btn btn-ghost btn-sm" @click="liveWarningRequested = false">
            {{ t('oshikuraChain.menu.cancelStart') }}
          </button>
        </div>
      </div>

      <div v-else class="mt-5 flex shrink-0 flex-wrap items-center justify-center gap-2">
        <button type="button" class="btn btn-primary" @click="onStart">
          {{
            draft.gameMode === 'timeAttack'
              ? t('oshikuraChain.menu.startTimeAttack', {
                  style: t(`oshikuraChain.menu.styles.${draft.difficulty}`),
                })
              : t('oshikuraChain.menu.start', {
                  style: t(`oshikuraChain.menu.styles.${draft.difficulty}`),
                  minutes: DIFFICULTY_PROFILES[draft.difficulty].estimatedMinutes,
                })
          }}
        </button>
        <button type="button" class="btn btn-outline" @click="showConfig = !showConfig">
          {{ t('oshikuraChain.menu.config') }}
        </button>
        <button type="button" class="btn btn-ghost" @click="emit('close')">
          {{ t('oshikuraChain.menu.close') }}
        </button>
      </div>
    </div>

    <div
      v-if="showHowTo"
      class="absolute inset-0 z-10 flex items-center justify-center bg-black/55 p-4"
      @click.self="showHowTo = false"
    >
      <div class="rounded-box max-h-full w-full max-w-md overflow-y-auto bg-base-100 p-6 text-base-content shadow-2xl">
        <h3 class="text-center text-xl font-black">{{ t('oshikuraChain.menu.howToTitle') }}</h3>
        <ul class="mt-4 flex list-disc flex-col gap-2 pl-5 text-sm">
          <li v-for="key in HOW_TO_KEYS" :key="key">{{ t(`oshikuraChain.menu.${key}`) }}</li>
        </ul>
        <p class="mt-3 flex flex-wrap items-center gap-1 text-xs opacity-70">
          <kbd class="kbd kbd-sm">W</kbd>
          <kbd class="kbd kbd-sm">A</kbd>
          <kbd class="kbd kbd-sm">S</kbd>
          <kbd class="kbd kbd-sm">D</kbd>
        </p>
        <div class="mt-5 flex justify-center">
          <button type="button" class="btn btn-primary" @click="showHowTo = false">
            {{ t('oshikuraChain.menu.close') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Bot, CircleHelp, Coffee, Flame, Hourglass, Radio, Sparkles, Timer } from '@lucide/vue'
  import type { CommentStatus } from '../composables/useOshikuraChain'
  import {
    DIFFICULTY_PROFILES,
    type CommentSource,
    type DifficultyLevel,
    type GameMode,
    type OshikuraChainConfig,
  } from '../scripts/oshikuraChainConfig'
  import { AUTO_COMMENT_INTERVAL_SECONDS } from '../scripts/oshikuraChainConstants'

  const props = defineProps<{
    draft: OshikuraChainConfig
    online: boolean
    commentStatus: CommentStatus
    loadError: string
    saveError: string
  }>()
  const emit = defineEmits<{
    start: []
    startWithAuto: []
    close: []
    resetConfig: []
    difficulty: [value: DifficultyLevel]
    gameMode: [value: GameMode]
    commentSource: [value: CommentSource]
  }>()

  const showConfig = ref(false)
  const showHowTo = ref(false)
  const { t } = useI18n()

  /** 遊び方ダイアログの行 (i18n キー) */
  const HOW_TO_KEYS = [
    'howToOperation',
    'howToChain',
    'howToWords',
    'howToGift',
    'howToFirst',
    'howToBoss',
    'howToRecord',
  ] as const

  const MODE_OPTIONS = [
    { value: 'endurance', icon: Hourglass },
    { value: 'timeAttack', icon: Timer },
  ] as const

  const COMMENT_OPTIONS = [
    { value: 'live', icon: Radio },
    { value: 'auto', icon: Bot },
  ] as const

  /** 配信スタイルの選択肢 (標準は 2「人気」) */
  const STYLE_OPTIONS = [
    { level: 1, icon: Coffee },
    { level: 2, icon: Sparkles },
    { level: 3, icon: Flame },
  ] as const

  /** ラジオグループの矢印キー移動 (左右で選択が移り、フォーカスも追う) */
  const onStyleKeydown = (event: KeyboardEvent) => {
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!delta) return
    event.preventDefault()
    const next = Math.min(3, Math.max(1, props.draft.difficulty + delta)) as DifficultyLevel
    emit('difficulty', next)
    const group = event.currentTarget as HTMLElement
    requestAnimationFrame(() => {
      group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next - 1]?.focus()
    })
  }

  // 配信モードでコメントを受信できていない (接続中を含む) まま始めると、ことばが降らない。開始時に警告して、オートを案内する
  const liveWarningRequested = ref(false)
  const needsLiveWarning = computed(
    () => props.draft.commentSource === 'live' && props.commentStatus !== 'ready'
  )
  const showLiveWarning = computed(() => liveWarningRequested.value && needsLiveWarning.value)

  const onStart = () => {
    if (needsLiveWarning.value) liveWarningRequested.value = true
    else emit('start')
  }
</script>
