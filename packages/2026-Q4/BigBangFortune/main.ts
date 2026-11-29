// products/packages/2026-Q4/BigBangFortune/main.ts
import App from '@/generator/App.vue'
import { createAppOneSDK } from '@/common/EntryCore/core'
import { definePackage } from '@/register/definePackage'
import { registerFortuneKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/fortune/register'
import '@assets/styles/DaisyUiObs.css'

definePackage({
  kind: 'kujibikiPanel',
  layout: 'kujibikiPanel',
  loader: () => import('@/layout/common/KujibikiPanel/KujibikiPanel.vue'),
  registerComponents: registerFortuneKujibikiComponents,
})

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountGenerator = () => {
  createAppOneSDK(App)
}
