<!-- products/src/console/game/OshikuraChain/components/OshikuraChainLanguageDialog.vue -->
<!-- 裏メニュー: 遊び方のキーボード表示「W」クリックで開く、ゲーム内言語の選択ダイアログ -->
<template>
  <div class="absolute inset-0 z-20 flex items-center justify-center bg-black/55 p-4" @click.self="emit('close')">
    <div class="rounded-box max-h-full w-full max-w-md overflow-y-auto bg-base-100 p-6 text-base-content shadow-2xl">
      <OshikuraChainCustomWords
        v-if="showCustom"
        :customWords="customWords"
        @back="showCustom = false"
        @use="emit('customWords', $event)"
      />
      <div v-else class="grid grid-cols-6 gap-2">
        <div
          v-for="language in GAME_LANGUAGE_SELECTIONS"
          :key="language"
          class="tooltip tooltip-top"
          :data-tip="labelOf(language)"
        >
          <button
            type="button"
            class="btn h-12 w-full px-0 text-2xl"
            :class="language === selection ? 'btn-primary' : 'btn-ghost'"
            :aria-label="labelOf(language)"
            @click="select(language)"
          >
            {{ flagOf(language) }}
          </button>
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm mt-5 w-full" @click="emit('close')">
        {{ t('oshikuraChain.menu.close') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useGameI18n } from '../i18n'
  import OshikuraChainCustomWords from './OshikuraChainCustomWords.vue'
  import type { CustomWordSet } from '../scripts/customWords'
  import {
    CUSTOM_LANGUAGE,
    GAME_LANGUAGE_FLAGS,
    GAME_LANGUAGE_LABELS,
    GAME_LANGUAGE_SELECTIONS,
    RANDOM_LANGUAGE,
    type GameLanguageSelection,
  } from '../scripts/gameLanguage'

  defineProps<{ customWords: CustomWordSet | null }>()
  const emit = defineEmits<{
    close: []
    select: [language: GameLanguageSelection]
    customWords: [value: CustomWordSet]
  }>()
  const { t, selection } = useGameI18n()

  const showCustom = ref(false)
  const select = (language: GameLanguageSelection) => {
    // カスタムはすぐに確定せず、読み込みパネルを開く
    if (language === CUSTOM_LANGUAGE) showCustom.value = true
    else emit('select', language)
  }

  const flagOf = (language: GameLanguageSelection) => {
    if (language === CUSTOM_LANGUAGE) return '✏️'
    return language === RANDOM_LANGUAGE ? '🇺🇳' : GAME_LANGUAGE_FLAGS[language]
  }
  const labelOf = (language: GameLanguageSelection) => {
    if (language === CUSTOM_LANGUAGE) return 'Custom'
    return language === RANDOM_LANGUAGE ? t('oshikuraChain.languageRandom') : GAME_LANGUAGE_LABELS[language]
  }
</script>
