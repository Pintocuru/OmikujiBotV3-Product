// products/packages/2026-Q4/SantaHands/manifest.ts
import { defineManifest } from '@/register/manifest/defineManifest'
import { santaHandsLayout } from '@product/layout/2026-Q4/santaHands.layout'
import { userTagRegisterGame } from '@/games/scripts/tool/UserTagRegister/definition'

export const manifest = defineManifest({
  layouts: [santaHandsLayout],
  games: [userTagRegisterGame],
  componentSets: {
    campFesta: ['season'],
    promptCard: ['season'],
    commentBubble: ['bubble'],
  },
})
