// products/packages/2026-Q4/LifeHourglass/editor.ts
import EditorApp from '@/editor/App.vue'
import { startEditor } from '@/register/startEditor'
import { addMessages } from '@/i18n/editorI18n'
import { privateMessages } from '@product/i18n'
import { lifeHourglassUi } from '@product/ui/counter/LifeHourglass/definition'
import { manifest } from './manifest'
import '@assets/styles/DaisyUi.css'

// Product の翻訳を、UI エディターの登録より先に追加する
addMessages(privateMessages)

// エディターは、マニフェストのレイアウトが使う UI と過不足なく対応している必要がある(ずれると起動時に例外)
startEditor(manifest, [lifeHourglassUi], EditorApp)
