// products/src/ui/user/AmidakujiUi/components/standard/register.ts
import type { AmidakujiUiComponentOf } from '@product/types/ui'
import { registerAmidakujiUiComponents, type AmidakujiUiUiComponent } from '../../AmidakujiUiRegistry'

/**
 * AmidakujiUi 標準セット
 */
const standardComponents = {
  valentineCoupling: {
    labelKey: 'uiComponents.amidakujiUi.valentineCoupling.label',
    loader: () => import('./ValentineCoupling.vue'),
  },
  topStars: {
    labelKey: 'uiComponents.amidakujiUi.topStars.label',
    loader: () => import('./TopStars.vue'),
  },
  shrineOmikuji: {
    labelKey: 'uiComponents.amidakujiUi.shrineOmikuji.label',
    loader: () => import('./ShrineOmikuji.vue'),
  },
} satisfies Record<AmidakujiUiComponentOf<'standard'>, AmidakujiUiUiComponent>

export const registerStandardAmidakujiUiComponents = (select: ReadonlySet<string>) =>
  registerAmidakujiUiComponents({ standard: standardComponents }, select)
