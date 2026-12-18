// products/src/layout/2026-Q4/santaHands.layout.ts
// CampFesta(SantaHands)とCharacterStage、発表用PromptCardを1画面に出すクリスマス用レイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { campFestaUi } from '@product/ui/user/CampFesta/definition'
import { promptCardUi } from '@product/ui/bot/PromptCard/definition'

export const santaHandsLayout = defineLayout({
  key: 'santaHands',
  loader: () => import('@product/layout/2026-Q4/SantaHands.vue'),
  uis: [characterStageRuntime, campFestaUi, promptCardUi],
})
