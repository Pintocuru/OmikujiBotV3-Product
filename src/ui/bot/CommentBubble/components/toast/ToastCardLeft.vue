<!-- products/src/ui/bot/CommentBubble/components/toast/ToastCardLeft.vue -->
<!-- トースト・Card(画面左下) -->
<template>
  <ToastStack
    :displayed-comments="displayedComments"
    :remove-comment="removeComment"
    :settings="settings"
    variant="card"
    side="left"
  />
</template>

<script setup lang="ts">
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import ToastStack from './ToastStack.vue'

  defineProps<CommentBubbleComponentProps>()
</script>
