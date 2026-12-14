// products/src/ui/comment/UserComment/components/rpgWindow/register.ts
import {
  registerUserCommentComponents,
  type UserCommentComponentDefinition,
} from '@/ui/comment/UserComment/UserCommentRegistry'

/**
 * UserComment RPGウィンドウセット
 * 受信した全コメントを新しい順に表示する
 */
const rpgWindowComponents = {
  rpgWindow: {
    labelKey: 'uiComponents.userComment.rpgWindow.label',
    source: 'allComments',
    loader: () => import('./RpgWindow.vue'),
  },
} satisfies Record<string, UserCommentComponentDefinition>

export const registerRpgWindowUserCommentComponents = (select: ReadonlySet<string>) =>
  registerUserCommentComponents({ rpgWindow: rpgWindowComponents }, select)
