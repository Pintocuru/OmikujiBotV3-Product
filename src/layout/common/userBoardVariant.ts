// products/src/layout/common/userBoardVariant.ts
// 本体 UserBoard に Product の teams / battle / motif セットを追加する。
import { defineLayout } from '@/register/define/defineLayout'
import { userBoardRuntime } from '@/ui/user/UserBoard/definition'
import { userBoardLayout } from '@/layout/userBoard.layout'
import { registerTeamsBoardComponents } from '@product/ui/user/UserBoard/components/teams/register'
import { registerBattleBoardComponents } from '@product/ui/user/UserBoard/components/battle/register'
import { registerMotifBoardComponents } from '@product/ui/user/UserBoard/components/motif/register'

export const userBoardProductRuntime = {
  ...userBoardRuntime,
  registerComponents: (select: ReadonlySet<string>) => {
    userBoardRuntime.registerComponents?.(select)
    registerTeamsBoardComponents(select)
    registerBattleBoardComponents(select)
    registerMotifBoardComponents(select)
  },
}

export const userBoardProductLayout = defineLayout({
  ...userBoardLayout,
  uis: [userBoardProductRuntime],
})
