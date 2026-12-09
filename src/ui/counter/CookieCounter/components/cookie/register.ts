// products/src/ui/counter/CookieCounter/components/cookie/register.ts
import { registerCookieCounterComponents, type CookieCounterComponent } from '@/ui/counter/CookieCounter/CookieCounterRegistry'

const cookieComponents: Record<string, CookieCounterComponent> = {
  sakura: {
    labelKey: 'uiComponents.cookieCounter.sakura.label',
    maxCounters: 2,
    isColor: false,
    maxCharacters: 2,
    loader: () => import('@/ui/counter/CookieCounter/components/standard/Sakura.vue'),
  },
  block3d: {
    labelKey: 'uiComponents.cookieCounter.block3d.label',
    maxCounters: 2,
    isColor: true,
    maxCharacters: 0,
    loader: () => import('./Block3d.vue'),
  },
}

export const registerCookieComponents = (select: ReadonlySet<string>) =>
  registerCookieCounterComponents({ cookie: cookieComponents }, select)
