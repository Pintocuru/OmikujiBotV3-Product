// products/src/layout/common/userCommentVariant.ts
// 本体の UserComment に Product の rpgWindow セットを足した runtime / レイアウト
// 同じ manifest 内で同じ kind の runtime は 1 つの定義オブジェクトを共有する(別オブジェクトだと登録時に例外になる)
import { defineLayout } from '@/register/define/defineLayout'
import { userCommentRuntime } from '@/ui/comment/UserComment/definition'
import { userCommentLayout } from '@/layout/userComment.layout'
import { registerRpgWindowUserCommentComponents } from '@product/ui/comment/UserComment/components/rpgWindow/register'

export const userCommentProductRuntime = {
  ...userCommentRuntime,
  registerComponents: (select: ReadonlySet<string>) => {
    userCommentRuntime.registerComponents?.(select)
    registerRpgWindowUserCommentComponents(select)
  },
}

export const userCommentProductLayout = defineLayout({
  ...userCommentLayout,
  uis: [userCommentProductRuntime],
})
