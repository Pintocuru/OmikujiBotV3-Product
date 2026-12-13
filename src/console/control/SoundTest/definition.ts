// products/src/console/control/SoundTest/definition.ts
// 開発専用。devManifest の devConsoleViews だけに登録し、配布パッケージには入れない
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const soundTestView = defineConsoleView({
  key: 'soundTest',
  loader: () => import('./SoundTest.vue'),
  meta: {
    // 開発専用で翻訳しないので labelKey は付けない
    label: 'サウンドテスト(開発用)',
    icon: 'Volume2',
    category: 'control',
    launch: 'embedded',
  },
})
