// products/src/ui/comment/UserComment/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardUserCommentComponents } from '@product/ui/comment/UserComment/components/standard/register'

export const userCommentUi = defineUi({
  kind: 'userComment',
  icon: 'MessagesSquare',
  loader: () => import('@product/ui/comment/UserComment/UserComment.vue'),
  editor: () => import('@product/ui/comment/UserComment/editor/UserCommentEditor.vue'),
  messageSpec: { bubble: 'comment', slots: {} },
  registerComponents: (select) => registerStandardUserCommentComponents(select),
})
