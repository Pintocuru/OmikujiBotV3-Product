// products/src/ui/counter/CookieCounter/components/mini/register.ts
import {
  registerCookieCounterComponents,
  type CookieCounterComponent,
} from '@/ui/counter/CookieCounter/CookieCounterRegistry'

const miniComponents: Record<string, CookieCounterComponent> = {
  miniColumn: {
    labelKey: 'uiComponents.cookieCounter.miniColumn.label',
    maxCounters: 8,
    isColor: true,
    maxCharacters: 0,
    loader: () => import('../miniColumn/MiniColumn.vue'),
  },
  miniRow: {
    labelKey: 'uiComponents.cookieCounter.miniRow.label',
    maxCounters: 8,
    isColor: true,
    maxCharacters: 0,
    loader: () => import('../miniRow/MiniRow.vue'),
  },
}

export const registerMiniCookieComponents = (select: ReadonlySet<string>) =>
  registerCookieCounterComponents({ mini: miniComponents }, select)
