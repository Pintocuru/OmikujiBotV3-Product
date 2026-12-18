// products/src/layout/2026-Q4/santaHands.layout.ts
// CampFesta(SantaHands)とCharacterStageを1画面に出すクリスマス用レイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { campFestaUi } from '@product/ui/user/CampFesta/definition'

export const santaHandsLayout = defineLayout({
  key: 'santaHands',
  loader: () => import('@product/layout/2026-Q4/SantaHands.vue'),
  uis: [characterStageRuntime, campFestaUi],
})
