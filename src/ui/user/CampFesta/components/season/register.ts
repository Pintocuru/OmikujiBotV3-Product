// products/src/ui/user/CampFesta/components/season/register.ts
import type { CampFestaComponentOf } from '@product/types/ui'
import { registerCampFestaComponents, type CampFestaUiComponent } from '../../CampFestaRegistry'

/** 季節セット(格付けチェック特番・クリスマス) */
const seasonComponents = {
  ratingCheck: {
    labelKey: 'uiComponents.campFesta.ratingCheck.label',
    loader: () => import('./RatingCheck.vue'),
  },
  santaHands: {
    labelKey: 'uiComponents.campFesta.santaHands.label',
    loader: () => import('./SantaHands.vue'),
  },
} satisfies Record<CampFestaComponentOf<'season'>, CampFestaUiComponent>

export const registerSeasonCampFestaComponents = (select: ReadonlySet<string>) =>
  registerCampFestaComponents({ season: seasonComponents }, select)
