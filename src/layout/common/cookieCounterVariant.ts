// products/src/layout/common/cookieCounterVariant.ts
// 本体の CookieCounter に Product の cookie / mini セットを追加する。
// 同じ manifest 内で同じ kind の runtime は 1 つの定義オブジェクトを共有する。
import { defineLayout } from '@/register/define/defineLayout'
import { cookieCounterRuntime } from '@/ui/counter/CookieCounter/definition'
import { cookieCounterLayout } from '@/layout/cookieCounter.layout'
import { registerCookieComponents } from '@product/ui/counter/CookieCounter/components/cookie/register'
import { registerMiniCookieComponents } from '@product/ui/counter/CookieCounter/components/mini/register'

export const cookieCounterProductRuntime = {
  ...cookieCounterRuntime,
  registerComponents: (select: ReadonlySet<string>) => {
    cookieCounterRuntime.registerComponents?.(select)
    registerCookieComponents(select)
    registerMiniCookieComponents(select)
  },
}

export const cookieCounterProductLayout = defineLayout({
  ...cookieCounterLayout,
  uis: [cookieCounterProductRuntime],
})

export const cookieCounterPetitLayout = defineLayout({
  key: 'cookieCounterPetit',
  loader: () => import('@product/layout/common/CookieCounterPetit.vue'),
  uis: [cookieCounterProductRuntime],
})
