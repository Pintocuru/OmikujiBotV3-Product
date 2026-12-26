<!-- products/src/ui/bot/CommentBubble/components/toast/ToastStack.vue -->
<!-- トースト: 表示中の全件を縦に積む(新しいものが下)。画面の左下 / 右下に置く -->
<template>
  <div
    class="absolute bottom-0 flex flex-col p-6"
    :class="side === 'left' ? 'left-0 items-start' : 'right-0 items-end'"
  >
    <MotionWrapper
      v-for="item in lines"
      :key="item.id"
      v-model:visible="item.display.visible"
      :motion="settings.enterMotion"
      :leave-motion="settings.leaveMotion ?? settings.enterMotion"
      :auto-hide="false"
      @after-leave="() => removeComment(item.id)"
    >
      <component
        :is="ITEMS[variant]"
        :message="item.slots.message"
        :color="colorOf(item)"
        :icon-layers="iconLayersOf(item)"
        :side="side"
      />
    </MotionWrapper>
  </div>
</template>

<script setup lang="ts">
  import { computed, inject } from 'vue'
  import { CharacterColorSchema, type CharacterColorType } from '@/types/OmikujiData'
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import type { DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import { previewColorKey } from '@/ui/bot/CommentBubble/previewColor'
  import ToastStandardItem from './items/ToastStandardItem.vue'
  import ToastSimpleItem from './items/ToastSimpleItem.vue'
  import ToastCardItem from './items/ToastCardItem.vue'

  const props = defineProps<
    Pick<CommentBubbleComponentProps, 'displayedComments' | 'removeComment' | 'settings'> & {
      variant: 'standard' | 'simple' | 'card'
      side: 'left' | 'right'
    }
  >()

  const ITEMS = {
    standard: ToastStandardItem,
    simple: ToastSimpleItem,
    card: ToastCardItem,
  } as const
  const DEFAULT_COLOR = CharacterColorSchema.parse({})

  // displayedComments は新しい順。トーストは新しいものが下
  const lines = computed(() => [...props.displayedComments].reverse())

  const { getCharacterColor, getCharacterLayers } = useAppCharacters()
  const previewColor = inject(previewColorKey, null)

  const colorOf = (item: DisplayedBotMessage): CharacterColorType =>
    previewColor?.value ?? getCharacterColor(item.characterKey ?? '') ?? DEFAULT_COLOR

  // 登録済みのキャラで、画像があるときだけアイコンを出す(なければ空)
  const iconLayersOf = (item: DisplayedBotMessage): string[] => getCharacterLayers(item)
</script>
