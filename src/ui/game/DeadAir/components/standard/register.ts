// products/src/ui/game/DeadAir/components/standard/register.ts
import type { DeadAirComponentOf } from '@product/types/ui'
import { registerDeadAirComponents, type DeadAirUiComponent } from '../../DeadAirRegistry'

/**
 * DeadAir 標準セット
 */
const standardComponents = {
  bomb: { labelKey: 'uiComponents.deadAir.bomb.label', loader: () => import('./DeadAirBomb.vue') },
} satisfies Record<DeadAirComponentOf<'standard'>, DeadAirUiComponent>

export const registerStandardDeadAirComponents = (select: ReadonlySet<string>) =>
  registerDeadAirComponents({ standard: standardComponents }, select)
