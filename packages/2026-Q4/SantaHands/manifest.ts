// products/packages/2026-Q4/SantaHands/manifest.ts
import { defineManifest } from '@/register/manifest/defineManifest'
import { santaHandsLayout } from '@product/layout/2026-Q4/santaHands.layout'

export const manifest = defineManifest({
  layouts: [santaHandsLayout],
  componentSets: {
    campFesta: ['standard'],
    promptCard: ['standard'],
  },
})
