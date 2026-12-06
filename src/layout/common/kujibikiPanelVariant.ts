// products/src/layout/common/kujibikiPanelVariant.ts
// 本体のおみくじレイアウトを、指定した表示セットだけ登録する形にしたもの(MaidenOmikuji / BigBangFortune 用)
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'
import { kujibikiPanelLayout } from '@/layout/kujibikiPanel.layout'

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
