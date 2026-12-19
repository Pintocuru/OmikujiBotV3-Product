// products/src/ui/user/CampFesta/components/rating/register.ts
import type { CampFestaComponentOf } from '@product/types/ui'
import { registerCampFestaComponents, type CampFestaUiComponent } from '../../CampFestaRegistry'

/** 格付けセット(1つ目は豪華、最後はボロボロ) */
const ratingComponents = {
  ratingCheck: {
    labelKey: 'uiComponents.campFesta.ratingCheck.label',
    loader: () => import('./RatingCheck.vue'),
  },
} satisfies Record<CampFestaComponentOf<'rating'>, CampFestaUiComponent>

export const registerRatingCampFestaComponents = (select: ReadonlySet<string>) =>
  registerCampFestaComponents({ rating: ratingComponents }, select)
