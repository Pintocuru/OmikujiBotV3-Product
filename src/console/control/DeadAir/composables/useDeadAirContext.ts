// products/src/console/control/DeadAir/composables/useDeadAirContext.ts
// DeadAir.vue が作った状態を、子コンポーネントが inject で受け取る (props・emit の素通しをなくす)
import { inject, provide, type InjectionKey } from 'vue'
import { useDeadAir } from './useDeadAir'

export const createDeadAirContext = () => useDeadAir()

export type DeadAirContext = ReturnType<typeof createDeadAirContext>

const KEY: InjectionKey<DeadAirContext> = Symbol('deadAir')

export const provideDeadAir = (ctx: DeadAirContext) => provide(KEY, ctx)

export const useDeadAirContext = (): DeadAirContext => {
  const ctx = inject(KEY)
  if (!ctx) throw new Error('[DeadAir] provideDeadAir() の外で useDeadAirContext() が呼ばれました')
  return ctx
}
