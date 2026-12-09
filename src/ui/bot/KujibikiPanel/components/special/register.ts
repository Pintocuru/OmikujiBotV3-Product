// products/src/ui/bot/KujibikiPanel/components/special/register.ts
import {
  registerKujibikiPanelComponents,
  type KujibikiPanelComponent,
} from '@/ui/bot/KujibikiPanel/KujibikiPanelRegistry'

/**
 * KujibikiPanel 特殊セット
 */
const specialComponents = {
  faceCutout: {
    labelKey: 'uiComponents.kujibikiPanel.faceCutout.label',
    isVisual: true,
    loader: () => import('./FaceCutout.vue'),
  },
} satisfies Record<string, KujibikiPanelComponent>

export const registerSpecialKujibikiComponents = (select: ReadonlySet<string>) =>
  registerKujibikiPanelComponents({ special: specialComponents }, select)
