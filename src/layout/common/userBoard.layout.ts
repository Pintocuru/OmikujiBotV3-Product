// products/src/layout/common/userBoard.layout.ts

import { defineLayout } from '@/register/define/defineLayout'

import { userBoardUi } from '@product/ui/user/UserBoard/definition'

export const userBoardLayout = defineLayout({
  key: 'userBoard',
  loader: () => import('@product/layout/common/UserBoard.vue'),
  uis: [userBoardUi],
})