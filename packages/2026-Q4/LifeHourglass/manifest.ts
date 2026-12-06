// products/packages/2026-Q4/LifeHourglass/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { lifeHourglassLayout } from '@product/layout/2026-Q4/lifeHourglass.layout'

export const manifest = defineManifest({
  layouts: [lifeHourglassLayout],
  componentSets: { lifeHourglass: ['standard'] },
})
