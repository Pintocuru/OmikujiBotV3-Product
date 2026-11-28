// products/src/main.ts
import { registerAllPrivate } from './register/registerPrivate'
import '@assets/styles/DaisyUiAll.css'

registerAllPrivate()

const [{ default: App }, { createAppNotOneSDK }] = await Promise.all([
  import('@/editor/App.vue'),
  import('@/common/EntryCore/editorCore'),
])

createAppNotOneSDK(App)
