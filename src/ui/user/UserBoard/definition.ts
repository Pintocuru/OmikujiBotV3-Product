// products/src/ui/user/UserBoard/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardBoardComponents } from '@product/ui/user/UserBoard/components/standard/register'
import { registerTeamsBoardComponents } from '@product/ui/user/UserBoard/components/teams/register'
import { registerBattleBoardComponents } from './components/battle/register'
import { registerMotifBoardComponents } from './components/motif/register'

export const userBoardUi = defineUi({
  kind: 'userBoard',
  icon: 'Users',
  loader: () => import('@product/ui/user/UserBoard/UserBoard.vue'),
  editor: () => import('@product/ui/user/UserBoard/editor/UserBoardEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => {
    registerStandardBoardComponents(select)
    registerTeamsBoardComponents(select)
    registerBattleBoardComponents(select)
    registerMotifBoardComponents(select)
  },
})
