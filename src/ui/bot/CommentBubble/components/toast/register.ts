// products/src/ui/bot/CommentBubble/components/toast/register.ts
import {
  registerCommentBubbleComponents,
  type CommentBubbleComponent,
} from '@/ui/bot/CommentBubble/CommentBubbleRegistry'

/**
 * CommentBubble トーストセット(表示中の全件を縦に積む。左下 / 右下)
 * 常駐キャラは使わない(メッセージごとのアイコンだけを出す)
 */
const toastComponents = {
  toastStandardLeft: {
    labelKey: 'uiComponents.commentBubble.toastStandardLeft.label',
    hasCharacter: false,
    loader: () => import('./ToastStandardLeft.vue'),
  },
  toastStandardRight: {
    labelKey: 'uiComponents.commentBubble.toastStandardRight.label',
    hasCharacter: false,
    loader: () => import('./ToastStandardRight.vue'),
  },
  toastSimpleLeft: {
    labelKey: 'uiComponents.commentBubble.toastSimpleLeft.label',
    hasCharacter: false,
    loader: () => import('./ToastSimpleLeft.vue'),
  },
  toastSimpleRight: {
    labelKey: 'uiComponents.commentBubble.toastSimpleRight.label',
    hasCharacter: false,
    loader: () => import('./ToastSimpleRight.vue'),
  },
  toastCardLeft: {
    labelKey: 'uiComponents.commentBubble.toastCardLeft.label',
    hasCharacter: false,
    loader: () => import('./ToastCardLeft.vue'),
  },
  toastCardRight: {
    labelKey: 'uiComponents.commentBubble.toastCardRight.label',
    hasCharacter: false,
    loader: () => import('./ToastCardRight.vue'),
  },
} satisfies Record<string, CommentBubbleComponent>

export const registerToastBubbleComponents = (select: ReadonlySet<string>) =>
  registerCommentBubbleComponents({ toast: toastComponents }, select)
