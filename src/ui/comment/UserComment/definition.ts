// products/src/ui/comment/UserComment/definition.ts
import { defineUi } from '@product/register/defineUi'

export const userCommentUi = defineUi({
  kind: 'userComment',
  icon: 'MessagesSquare',
  loader: () => import('@product/ui/comment/UserComment/UserComment.vue'),
  editor: () => import('@product/ui/comment/UserComment/editor/UserCommentEditor.vue'),
  messageSpec: { bubble: 'comment', slots: {} },
})
