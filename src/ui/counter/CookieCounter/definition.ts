// products/src/ui/counter/CookieCounter/definition.ts
import { defineUi } from '@/register/define/defineUi'
import { registerStandardCookieComponents } from '@product/ui/counter/CookieCounter/components/standard/register'
import { registerCookieComponents as registerCookieSetComponents } from '@product/ui/counter/CookieCounter/components/cookie/register'
import { registerMiniCookieComponents } from '@product/ui/counter/CookieCounter/components/mini/register'

export const cookieCounterUi = defineUi({
  kind: 'cookieCounter',
  icon: 'Hash',
  loader: () => import('@product/ui/counter/CookieCounter/CookieCounter.vue'),
  editor: () => import('@product/ui/counter/CookieCounter/editor/CookieCounterEditor.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => {
    registerStandardCookieComponents(select)
    registerCookieSetComponents(select)
    registerMiniCookieComponents(select)
  },
})
