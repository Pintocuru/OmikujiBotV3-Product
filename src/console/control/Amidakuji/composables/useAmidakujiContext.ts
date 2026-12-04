// products/src/console/control/Amidakuji/composables/useAmidakujiContext.ts
// Amidakuji.vue が作った状態を、子コンポーネントが inject で受け取る (props・emit の素通しをなくす)
import { inject, provide, type InjectionKey } from 'vue'
import { useAmidakuji } from './useAmidakuji'

export const createAmidakujiContext = () => useAmidakuji()

export type AmidakujiContext = ReturnType<typeof createAmidakujiContext>

const KEY: InjectionKey<AmidakujiContext> = Symbol('amidakuji')

export const provideAmidakuji = (ctx: AmidakujiContext) => provide(KEY, ctx)

export const useAmidakujiContext = (): AmidakujiContext => {
  const ctx = inject(KEY)
  if (!ctx) throw new Error('[Amidakuji] provideAmidakuji() の外で useAmidakujiContext() が呼ばれました')
  return ctx
}
