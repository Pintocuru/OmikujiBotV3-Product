// products/src/ui/bot/KujibikiPanel/components/fortune/register.ts
import {
  registerKujibikiPanelComponents,
  type KujibikiPanelComponent,
} from '@/ui/bot/KujibikiPanel/KujibikiPanelRegistry'

/**
 * KujibikiPanel 占いセット
 */
const fortuneComponents = {
  flower: {
    labelKey: 'uiComponents.kujibikiPanel.flower.label',
    isVisual: false,
    loader: () => import('./Flower.vue'),
  },
  bigBang: {
    labelKey: 'uiComponents.kujibikiPanel.bigBang.label',
    isVisual: false,
    loader: () => import('./BigBang.vue'),
  },
} satisfies Record<string, KujibikiPanelComponent>

export const registerFortuneKujibikiComponents = (select: ReadonlySet<string>) =>
  registerKujibikiPanelComponents({ fortune: fortuneComponents }, select)
