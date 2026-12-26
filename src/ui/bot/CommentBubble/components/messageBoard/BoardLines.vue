<!-- products/src/ui/bot/CommentBubble/components/messageBoard/BoardLines.vue -->
<!-- ボード面に並べるコメント(新しいものが下)。1 件の見た目は、各ボードがスロットで決める -->
<template>
  <div class="flex h-full flex-col justify-end gap-3 overflow-hidden" :style="FADE_TOP">
    <MotionWrapper
      v-for="item in lines"
      :key="item.id"
      v-model:visible="item.display.visible"
      class="shrink-0"
      :motion="motion"
      :leave-motion="leaveMotion ?? motion"
      :auto-hide="false"
      @after-leave="() => removeComment(item.id)"
    >
      <slot :speaker="item.name ?? ''" :message="item.slots.message" :color="colorOf(item)" :index="indexOf(item)" />
    </MotionWrapper>
  </div>
</template>

<script setup lang="ts">
  import { computed, inject } from 'vue'
  import { CharacterColorSchema, CharacterColorType, EnterMotionType } from '@/types/OmikujiData'
  import type { DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import { previewColorKey } from '@/ui/bot/CommentBubble/previewColor'

  const props = defineProps<{
    displayedComments: DisplayedBotMessage[]
    removeComment: (id: string) => void
    motion: EnterMotionType
    leaveMotion?: EnterMotionType // 未指定なら motion と同じ
  }>()

  // 古い行が上端で切れるとき、ぶつ切りに見えないよう上端をぼかす
  const FADE_MASK = 'linear-gradient(to bottom, transparent 0, #000 28px)'
  const FADE_TOP = { maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK } // 古い CEF(OBS)向けに接頭辞付きも指定
  const DEFAULT_COLOR = CharacterColorSchema.parse({})

  // displayedComments は新しい順。ボード面は新しいものが下
  const lines = computed(() => [...props.displayedComments].reverse())
  const indexOf = (item: DisplayedBotMessage) => props.displayedComments.indexOf(item)

  const { getCharacterColor } = useAppCharacters()
  const previewColor = inject(previewColorKey, null)
  const colorOf = (item: DisplayedBotMessage): CharacterColorType =>
    previewColor?.value ?? getCharacterColor(item.characterKey ?? '') ?? DEFAULT_COLOR
</script>
