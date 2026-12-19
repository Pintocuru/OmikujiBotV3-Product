<!-- products/src/ui/bot/CommentBubble/components/toast/ToastStandardRight.vue -->
<!-- トースト・Standard(画面右下) -->
<template>
  <ToastStack
    :displayed-comments="displayedComments"
    :remove-comment="removeComment"
    :settings="settings"
    variant="standard"
    side="right"
  />
</template>

<script setup lang="ts">
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import ToastStack from './ToastStack.vue'

  defineProps<CommentBubbleComponentProps>()
</script>
