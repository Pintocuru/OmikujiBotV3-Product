// products/packages/2026-Q4/LiverBingo/main.ts
import App from '@/generator/App.vue'
import { createAppOneSDK } from '@/common/EntryCore/core'
import '@assets/styles/DaisyUiObs.css'
import { definePackage } from '@/register/definePackage'

definePackage({
  kind: 'liverBingo',
  layout: 'liverBingo',
  loader: () => import('@product/layout/2026-Q4/LiverBingo/LiverBingo.vue'),
  // LiverBingo は内部コンポーネントだけで構成されるため、追加登録は不要
  registerComponents: () => {},
})

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountGenerator = () => {
  createAppOneSDK(App)
}
