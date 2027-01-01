<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenu.vue -->
<!-- メニュー: 外枠と、部品の組み立て (モード・コメント・配信スタイル・スタート・遊び方)。選んだ値は親へ返すだけで、保存はしない -->
<template>
  <div class="absolute inset-0 flex items-center justify-center bg-black/50 p-4" @click.self="emit('close')">
    <div class="rounded-box flex max-h-full w-full max-w-md flex-col bg-base-100 p-4 text-base-content shadow-2xl">
      <div class="overflow-y-auto">
        <div class="relative">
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

        <p v-if="!online" class="alert alert-warning mt-3 py-2 text-xs">{{ t('oshikuraChain.menu.offline') }}</p>
        <p v-if="loadError" class="alert alert-warning mt-3 py-2 text-xs break-all">
          {{ t('oshikuraChain.menu.configLoadError', { message: loadError }) }}
        </p>
        <p v-if="saveError" class="alert alert-error mt-3 py-2 text-xs break-all">
          {{ t('oshikuraChain.menu.configSaveError', { message: saveError }) }}
        </p>

        <section class="mt-5 flex flex-col gap-3">
          <OshikuraChainMenuToggle
            :label="t('oshikuraChain.menu.mode')"
            :selected="draft.gameMode"
            :options="modeOptions"
            idPrefix="oshikura-chain-mode-hint"
            @select="emit('gameMode', $event)"
          />
          <OshikuraChainMenuToggle
            :label="t('oshikuraChain.menu.commentSource')"
            :selected="draft.commentSource"
            :options="commentOptions"
            idPrefix="oshikura-chain-comment-hint"
            @select="emit('commentSource', $event)"
          />
        </section>

        <OshikuraChainMenuStyle
          class="mt-5"
          :level="draft.difficulty"
          :gameMode="draft.gameMode"
          @select="emit('difficulty', $event)"
        />
      </div>

      <OshikuraChainMenuStart
        :gameMode="draft.gameMode"
        :difficulty="draft.difficulty"
        :commentSource="draft.commentSource"
        :commentStatus="commentStatus"
        @start="emit('start')"
        @startWithAuto="emit('startWithAuto')"
      />
    </div>

    <OshikuraChainMenuHowTo v-if="showHowTo" @close="showHowTo = false" @secret="showLanguage = true" />
    <OshikuraChainLanguageDialog
      v-if="showLanguage"
      @close="showLanguage = false"
      @select="selectLanguage"
      :customWords="draft.customWords"
      @customWords="selectCustomWords"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useGameI18n } from '../i18n'
  import { Bot, CircleHelp, Hourglass, Radio, Timer } from '@lucide/vue'
  import OshikuraChainLanguageDialog from './OshikuraChainLanguageDialog.vue'
  import OshikuraChainMenuHowTo from './OshikuraChainMenuHowTo.vue'
  import OshikuraChainMenuStart from './OshikuraChainMenuStart.vue'
  import OshikuraChainMenuStyle from './OshikuraChainMenuStyle.vue'
  import OshikuraChainMenuToggle from './OshikuraChainMenuToggle.vue'
  import type { CommentStatus } from '../composables/useOshikuraChain'
  import type { CommentSource, DifficultyLevel, GameMode, OshikuraChainConfig } from '../scripts/oshikuraChainConfig'
  import { AUTO_COMMENT_INTERVAL_SECONDS } from '../scripts/oshikuraChainConstants'
  import type { GameLanguageSelection } from '../scripts/gameLanguage'
  import type { CustomWordSet } from '../scripts/customWords'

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
    difficulty: [value: DifficultyLevel]
    gameMode: [value: GameMode]
    commentSource: [value: CommentSource]
    language: [value: GameLanguageSelection]
    customWords: [value: CustomWordSet]
  }>()

  const showHowTo = ref(false)
  const showLanguage = ref(false)
  const selectLanguage = (language: GameLanguageSelection) => {
    showLanguage.value = false
    emit('language', language)
  }
  const selectCustomWords = (customWords: CustomWordSet) => {
    showLanguage.value = false
    emit('customWords', customWords)
  }
  const { t } = useGameI18n()

  const MODE_OPTIONS = [
    { value: 'endurance', icon: Hourglass },
    { value: 'timeAttack', icon: Timer },
  ] as const

  const COMMENT_OPTIONS = [
    { value: 'live', icon: Radio },
    { value: 'auto', icon: Bot },
  ] as const

  // ボタンごとのツールチップ (説明) も、選択肢と一緒に渡す
  const modeOptions = computed(() =>
    MODE_OPTIONS.map((mode) => ({
      ...mode,
      label: t(`oshikuraChain.menu.modes.${mode.value}`),
      hint:
        mode.value === 'timeAttack'
          ? t('oshikuraChain.menu.timeAttackHint', { minutes: Math.round(props.draft.targetSeconds / 60) })
          : t('oshikuraChain.menu.enduranceHint', { max: props.draft.multiplierMax }),
    }))
  )
  const commentOptions = computed(() =>
    COMMENT_OPTIONS.map((source) => ({
      ...source,
      label: t(`oshikuraChain.menu.commentSources.${source.value}`),
      hint:
        source.value === 'auto'
          ? t('oshikuraChain.menu.autoHint', { seconds: AUTO_COMMENT_INTERVAL_SECONDS })
          : t('oshikuraChain.menu.liveHint'),
    }))
  )
</script>
