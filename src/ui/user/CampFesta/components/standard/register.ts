// products/src/ui/user/CampFesta/components/standard/register.ts
import type { CampFestaComponentOf } from '@product/types/ui'
import { registerCampFestaComponents, type CampFestaUiComponent } from '../../CampFestaRegistry'

const standardComponents = {
  standard: {
    labelKey: 'uiComponents.campFesta.standard.label',
    loader: () => import('./Standard.vue'),
  },
  fesComments: {
    labelKey: 'uiComponents.campFesta.fesComments.label',
    loader: () => import('./FesComments.vue'),
  },
  santaHands: {
    labelKey: 'uiComponents.campFesta.santaHands.label',
    loader: () => import('./SantaHands.vue'),
  },
} satisfies Record<CampFestaComponentOf<'standard'>, CampFestaUiComponent>

export const registerStandardCampFestaComponents = (select: ReadonlySet<string>) =>
  registerCampFestaComponents({ standard: standardComponents }, select)
