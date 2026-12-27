// products/packages/2026-Q4/RatingCheck/manifest.ts
import { defineManifest } from '@/register/manifest/defineManifest'
import { ratingCheckLayout } from '@product/layout/2026-Q4/ratingCheck.layout'
import { userTagRegisterGame } from '@/games/scripts/tool/UserTagRegister/definition'

export const manifest = defineManifest({
  layouts: [ratingCheckLayout],
  games: [userTagRegisterGame],
  componentSets: {
    quizChoice: ['standard'],
    campFesta: ['season'],
  },
})
