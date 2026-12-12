<!-- products/src/console/game/OshikuraChain/components/OshikuraChainMenuStyle.vue -->
<!-- メニューの配信スタイル (まったり / 人気 / 炎上)。ラジオグループ (矢印キーでも選べる)。説明はボタンごとのツールチップ -->
<template>
  <section class="flex flex-col gap-2">
    <span class="text-sm font-bold">{{ t('oshikuraChain.menu.difficulty') }}</span>
    <div
      class="grid grid-cols-3 gap-2"
      role="radiogroup"
      :aria-label="t('oshikuraChain.menu.difficulty')"
      @keydown="onKeydown"
    >
      <!-- 左右の端のボタンは、ツールチップを内側へ伸ばす (スクロール領域の端で切れないように) -->
      <div v-for="style in STYLE_OPTIONS" :key="style.level" class="tooltip tooltip-top" :class="style.align">
        <div :id="hintId(style.level)" role="tooltip" class="tooltip-content">
          <p>{{ t(`oshikuraChain.menu.styleHints.${gameMode}.${style.level}`) }}</p>
          <p v-if="gameMode === 'endurance'" class="mt-1 text-xs opacity-70">
            {{ t('oshikuraChain.menu.estimate', { minutes: DIFFICULTY_PROFILES[style.level].estimatedMinutes }) }}
          </p>
        </div>
        <button
          type="button"
          role="radio"
          :aria-checked="level === style.level"
          :aria-describedby="hintId(style.level)"
          :tabindex="level === style.level ? 0 : -1"
          class="btn relative h-auto w-full flex-col gap-1 py-3"
          :class="level === style.level ? 'btn-primary' : 'btn-outline'"
          @click="emit('select', style.level)"
        >
          <span v-if="style.level === 2" class="badge badge-warning badge-sm absolute -top-2 right-1 font-bold">
            {{ t('oshikuraChain.menu.recommended') }}
          </span>
          <component :is="style.icon" :size="22" />
          <span class="text-sm font-bold">{{ t(`oshikuraChain.menu.styles.${style.level}`) }}</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { useGameI18n } from '../i18n'
  import { Coffee, Flame, Sparkles } from '@lucide/vue'
  import { DIFFICULTY_PROFILES, type DifficultyLevel, type GameMode } from '../scripts/oshikuraChainConfig'

  const props = defineProps<{
    level: DifficultyLevel
    /** 説明文はモードごと。所要時間の目安は耐久のときだけ出す (タイムアタックは時間が決まっていない) */
    gameMode: GameMode
  }>()
  const emit = defineEmits<{ select: [value: DifficultyLevel] }>()
  const { t } = useGameI18n()

  /** 配信スタイルの選択肢 (標準は 2「人気」) */
  const STYLE_OPTIONS = [
    { level: 1, icon: Coffee, align: 'tooltip-start' },
    { level: 2, icon: Sparkles, align: '' },
    { level: 3, icon: Flame, align: 'tooltip-end' },
  ] as const

  const hintId = (level: DifficultyLevel) => `oshikura-chain-style-hint-${level}`

  /** ラジオグループの矢印キー移動 (左右で選択が移り、フォーカスも追う) */
  const onKeydown = (event: KeyboardEvent) => {
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0
    if (!delta) return
    event.preventDefault()
    const next = Math.min(3, Math.max(1, props.level + delta)) as DifficultyLevel
    emit('select', next)
    const group = event.currentTarget as HTMLElement
    requestAnimationFrame(() => {
      group.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next - 1]?.focus()
    })
  }
</script>
