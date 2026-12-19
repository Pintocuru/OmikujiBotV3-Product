<!-- products/src/ui/bot/PromptCard/editor/PromptCardMessagePreview.vue -->
<template>
  <HudPreview>
    <PromptCardSelector
      editorPreview
      :settings="settings"
      :lines="lines"
      :messageId="messageId"
      :fontFamily="data.ui.fontFamily"
    />

    <!-- 右下HUD: ダミー投稿を追加(押すたびに次のパターンへ切り替わり、motionも再生) -->
    <template #hud>
      <button
        type="button"
        class="btn btn-square btn-xs btn-primary"
        :title="t('uiSettings.promptCard.preview.addComment')"
        :aria-label="t('uiSettings.promptCard.preview.addComment')"
        @click="addDummyPost"
      >
        <MessageSquarePlus class="h-4 w-4" />
      </button>
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { MessageSquarePlus } from '@lucide/vue'
  import { PromptCardSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import { pickPreviewMessage, usePreviewBotMessages } from '@/common/MockBot'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import PromptCardSelector from '../PromptCardSelector.vue'

  const props = defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { t, locale } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const settings = computed(() => PromptCardSchema.parse(data.value.ui.settings.promptCard ?? {}))

  // slotReel時は固有の絵柄パターンをProduct側に残し、通常時は本体MockBotのgreetingプリセットを使う
  const SLOT_REEL_PATTERNS: readonly string[][] = [
    ['7', '🍒', 'BAR', '🔔', '7', '🍋', '💎', '🍒'],
    ['🍒', '7', '🍋', '💎', 'BAR', '🍒', '🔔', '7'],
  ]

  type PreviewCardMessage = { id: string; lines: string[] }
  const previewLocale = () => (locale.value === 'en' ? 'en' : 'ja')

  const { current, next: addDummyPost } = usePreviewBotMessages<PreviewCardMessage>(
    (preset, seq) => {
      if (settings.value.component === 'slotReel') {
        return [{ id: '', lines: SLOT_REEL_PATTERNS[(seq - 1) % SLOT_REEL_PATTERNS.length] }]
      }
      return [{ id: '', lines: [preset.text] }]
    },
    {
      selectPreset: () => pickPreviewMessage('greeting', previewLocale(), { mode: 'cycle' }),
      seed: () =>
        settings.value.component === 'slotReel'
          ? [{ id: '', lines: SLOT_REEL_PATTERNS[0] }]
          : [{ id: '', lines: [pickPreviewMessage('greeting', previewLocale(), { mode: 'cycle' }).text] }],
    }
  )

  const slotText = (key: string): string => {
    const value = props.slots?.[key]
    return typeof value === 'string' ? value : ''
  }
  // 投稿フォームの入力があればそちらを優先し、なければダミー投稿を表示する
  const inputLines = computed(() => Array.from({ length: 8 }, (_, i) => slotText(`line${i + 1}`)))
  const hasInput = computed(() => !!(inputLines.value.some((v) => v) || props.message))
  const lines = computed(() => {
    if (!hasInput.value) return current.value[0]?.lines ?? []
    const values = [...inputLines.value]
    if (values.every((v) => !v)) values[0] = props.message || ''
    return values
  })
  // messageIdを変えてmotionアニメーションを再生する
  const messageId = computed(() => current.value[0]?.id ?? 'preview-0')
</script>
