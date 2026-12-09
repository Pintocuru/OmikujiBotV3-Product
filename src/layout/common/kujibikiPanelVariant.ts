// products/src/layout/common/kujibikiPanelVariant.ts
// 本体のおみくじレイアウトを、指定した表示セットだけ登録する形にしたもの(MaidenOmikuji / BigBangFortune 用)
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'
import { kujibikiPanelLayout } from '@/layout/kujibikiPanel.layout'
import { registerStandardKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/standard/register'
import { registerFortuneKujibikiComponents } from '@product/ui/bot/KujibikiPanel/components/fortune/register'
import { registerSpecialKujibikiComponents } from '@product/ui/bot/KujibikiPanel/components/special/register'

export const defineKujibikiPanelLayout = (registerComponents: (select: ReadonlySet<string>) => void) =>
  defineLayout({
    ...kujibikiPanelLayout,
    uis: [
      {
        ...kujibikiPanelRuntime,
        registerComponents: (select) => registerComponents(select),
      },
      characterStageRuntime,
    ],
  })

// 全セット(standard + fortune + special)を登録する runtime / レイアウト(devManifest と、これを使うレイアウトが共有する)
export const kujibikiPanelProductRuntime = {
  ...kujibikiPanelRuntime,
  registerComponents: (select: ReadonlySet<string>) => {
    registerStandardKujibikiComponents(select)
    registerFortuneKujibikiComponents(select)
    registerSpecialKujibikiComponents(select)
  },
}

export const kujibikiPanelProductLayout = defineLayout({
  ...kujibikiPanelLayout,
  uis: [kujibikiPanelProductRuntime, characterStageRuntime],
})
