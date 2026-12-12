<!-- products/src/console/game/OshikuraChain/components/OshikuraChainLanguageDialog.vue -->
<!-- 裏メニュー: 遊び方のキーボード表示「W」クリックで開く、ゲーム内言語の選択ダイアログ -->
<template>
  <div class="absolute inset-0 z-20 flex items-center justify-center bg-black/55 p-4" @click.self="emit('close')">
    <div class="rounded-box w-full max-w-xs bg-base-100 p-6 text-base-content shadow-2xl">
      <div class="flex flex-col gap-2">
        <button
          v-for="language in GAME_LANGUAGE_SELECTIONS"
          :key="language"
          type="button"
          class="btn"
          :class="language === selection ? 'btn-primary' : 'btn-ghost'"
          @click="emit('select', language)"
        >
          {{ flagOf(language) }} {{ labelOf(language) }}
        </button>
      </div>
      <button type="button" class="btn btn-outline btn-sm mt-5 w-full" @click="emit('close')">
        {{ t('oshikuraChain.menu.close') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useGameI18n } from '../i18n'
  import {
    GAME_LANGUAGE_FLAGS,
    GAME_LANGUAGE_LABELS,
    GAME_LANGUAGE_SELECTIONS,
    RANDOM_LANGUAGE,
    type GameLanguageSelection,
  } from '../scripts/gameLanguage'

  const emit = defineEmits<{ close: []; select: [language: GameLanguageSelection] }>()
  const { t, selection } = useGameI18n()

  const flagOf = (language: GameLanguageSelection) =>
    language === RANDOM_LANGUAGE ? '🇺🇳' : GAME_LANGUAGE_FLAGS[language]
  const labelOf = (language: GameLanguageSelection) =>
    language === RANDOM_LANGUAGE ? t('oshikuraChain.languageRandom') : GAME_LANGUAGE_LABELS[language]
</script>
