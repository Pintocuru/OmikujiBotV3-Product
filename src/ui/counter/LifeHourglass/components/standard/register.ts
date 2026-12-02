// products/src/ui/counter/LifeHourglass/components/standard/register.ts
import type { LifeHourglassComponentOf } from '@product/types/ui'
import { registerLifeHourglassComponents, type LifeHourglassUiComponent } from '../../LifeHourglassRegistry'

/**
 * LifeHourglass 標準セット
 */
const standardComponents = {
  sandBowl: { labelKey: 'uiComponents.lifeHourglass.sandBowl.label', loader: () => import('./SandBowl.vue') },
} satisfies Record<LifeHourglassComponentOf<'standard'>, LifeHourglassUiComponent>

export const registerStandardLifeHourglassComponents = (select: ReadonlySet<string>) =>
  registerLifeHourglassComponents({ standard: standardComponents }, select)
