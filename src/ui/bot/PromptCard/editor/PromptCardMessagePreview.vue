<!-- products/src/ui/bot/PromptCard/editor/PromptCardMessagePreview.vue -->
<template>
  <HudPreview>
    <div class="relative h-64">
      <PromptCardSelector
        editorPreview
        :settings="settings"
        :line1="line1"
        :line2="line2"
        :messageId="messageId"
        :fontFamily="data.ui.fontFamily"
      />
    </div>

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

  // ダミー投稿パターン(初期表示は1つ目、ボタンで循環)
  const dummyPosts = computed(() => [
    { line1: t('uiSettings.promptCard.sampleLine1'), line2: t('uiSettings.promptCard.sampleLine2') },
    { line1: t('uiSettings.promptCard.sample2Line1'), line2: t('uiSettings.promptCard.sample2Line2') },
    { line1: t('uiSettings.promptCard.sample3Line1'), line2: '' },
  ])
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
  const hasInput = computed(() => !!(slotText('line1') || slotText('line2') || props.message))
  const line2 = computed(() => (hasInput.value ? slotText('line2') : dummyPosts.value[dummyIndex.value].line2))
  const line1 = computed(() =>
    hasInput.value
      ? slotText('line1') || props.message || ''
      : dummyPosts.value[dummyIndex.value].line1
  )
  // messageIdを変えてmotionアニメーションを再生する
  const messageId = computed(() => `preview-${postCount.value}`)
</script>
