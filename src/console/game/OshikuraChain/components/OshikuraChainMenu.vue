<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenu.vue -->
<!-- メニュー: 説明・配信スタイル・コンフィグ・スタート -->
<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/55 p-4" @click.self="emit('close')">
    <div class="rounded-box max-h-full w-full max-w-md overflow-y-auto bg-base-100 p-6 text-base-content shadow-2xl">
      <h2 class="text-center text-2xl font-black">{{ t('oshikuraChain.title') }}</h2>
      <p class="mt-3 text-sm opacity-80">{{ t('oshikuraChain.menu.description') }}</p>
      <p class="mt-2 flex flex-wrap items-center gap-1 text-xs opacity-70">
        {{ t('oshikuraChain.menu.howTo') }}
        <kbd class="kbd kbd-sm">W</kbd>
        <kbd class="kbd kbd-sm">A</kbd>
        <kbd class="kbd kbd-sm">S</kbd>
        <kbd class="kbd kbd-sm">D</kbd>
        <span>{{ t('oshikuraChain.menu.pushHint') }}</span>
      </p>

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
              v-for="mode in GAME_MODES"
              :key="mode"
              type="button"
              class="btn btn-sm join-item flex-1"
              :class="draft.gameMode === mode ? 'btn-primary' : ''"
              @click="emit('gameMode', mode)"
            >
              {{ t(`oshikuraChain.menu.modes.${mode}`) }}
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
              v-for="source in COMMENT_SOURCES"
              :key="source"
              type="button"
              class="btn btn-sm join-item flex-1"
              :class="draft.commentSource === source ? 'btn-primary' : ''"
              @click="emit('commentSource', source)"
            >
              {{ t(`oshikuraChain.menu.commentSources.${source}`) }}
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
        <template v-if="draft.gameMode === 'endurance'">
          <label class="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              class="checkbox checkbox-primary checkbox-sm"
              :checked="draft.resetMultiplierOnFirst"
              @change="emit('resetMultiplier', ($event.target as HTMLInputElement).checked)"
            />
            <span class="text-sm">{{ t('oshikuraChain.menu.resetMultiplierOnFirst') }}</span>
          </label>
          <p class="mt-2 text-xs opacity-60">{{ t('oshikuraChain.menu.resetMultiplierHint') }}</p>
        </template>
        <div class="mt-3 flex items-center justify-between gap-2">
          <span class="text-xs opacity-60">{{ t('oshikuraChain.menu.configNote') }}</span>
          <button type="button" class="btn btn-ghost btn-xs" @click="emit('resetConfig')">
            {{ t('oshikuraChain.menu.resetConfig') }}
          </button>
        </div>
      </section>

      <div v-if="showLiveWarning" class="alert alert-warning mt-5 flex-col items-stretch gap-3 py-3">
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

      <div v-else class="mt-5 flex flex-wrap items-center justify-center gap-2">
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
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Coffee, Flame, Sparkles } from '@lucide/vue'
  import type { CommentStatus } from '../composables/useOshikuraChain'
  import {
    COMMENT_SOURCES,
    DIFFICULTY_PROFILES,
    GAME_MODES,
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
    resetMultiplier: [enabled: boolean]
  }>()

  const showConfig = ref(false)
  const { t } = useI18n()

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
