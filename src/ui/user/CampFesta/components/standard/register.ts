// products/src/ui/user/CampFesta/components/standard/register.ts
import type { CampFestaComponentOf } from '@product/types/ui'
import { registerCampFestaComponents, type CampFestaUiComponent } from '../../CampFestaRegistry'

const standardComponents = {
  santaHands: {
    labelKey: 'uiComponents.campFesta.santaHands.label',
    loader: () => import('./SantaHands.vue'),
  },
  fesComments: {
    labelKey: 'uiComponents.campFesta.fesComments.label',
    loader: () => import('./FesComments.vue'),
  },
} satisfies Record<CampFestaComponentOf<'standard'>, CampFestaUiComponent>

export const registerStandardCampFestaComponents = (select: ReadonlySet<string>) =>
  registerCampFestaComponents({ standard: standardComponents }, select)
