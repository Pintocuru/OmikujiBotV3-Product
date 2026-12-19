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
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { MessageSquarePlus } from '@lucide/vue'
  import { PromptCardSchema } from '@product/types/ui'
  import type { BotMessageSlotsType } from '@product/types/generator'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import PromptCardSelector from '../PromptCardSelector.vue'

  const props = defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const settings = computed(() => PromptCardSchema.parse(data.value.ui.settings.promptCard ?? {}))

  // ダミー投稿パターン(初期表示は1つ目、ボタンで循環。slotReel時は絵柄パターン)
  const dummyPosts = computed<string[][]>(() =>
    settings.value.component === 'slotReel'
      ? [
          ['7', '🍒', 'BAR', '🔔', '7', '🍋', '💎', '🍒'],
          ['🍒', '7', '🍋', '💎', 'BAR', '🍒', '🔔', '7'],
        ]
      : [
          [t('uiSettings.promptCard.sampleLine1'), t('uiSettings.promptCard.sampleLine2'), 'test'],
          [t('uiSettings.promptCard.sample2Line1'), t('uiSettings.promptCard.sample2Line2')],
          [t('uiSettings.promptCard.sample3Line1')],
        ]
  )
  const dummyIndex = ref(0)
  const postCount = ref(0)
  const addDummyPost = () => {
    dummyIndex.value = (dummyIndex.value + 1) % dummyPosts.value.length
    postCount.value++
  }

  const slotText = (key: string): string => {
    const value = props.slots?.[key]
    return typeof value === 'string' ? value : ''
  }
  // 投稿フォームの入力があればそちらを優先し、なければダミー投稿を表示する
  const inputLines = computed(() => Array.from({ length: 8 }, (_, i) => slotText(`line${i + 1}`)))
  const hasInput = computed(() => !!(inputLines.value.some((v) => v) || props.message))
  const lines = computed(() => {
    if (!hasInput.value) return dummyPosts.value[dummyIndex.value % dummyPosts.value.length]
    const values = [...inputLines.value]
    if (values.every((v) => !v)) values[0] = props.message || ''
    return values
  })
  // messageIdを変えてmotionアニメーションを再生する
  const messageId = computed(() => `preview-${postCount.value}`)
</script>
