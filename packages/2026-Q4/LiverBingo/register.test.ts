// products/packages/2026-Q4/LiverBingo/register.test.ts
// 配布パッケージの登録に、同期漏れとエディターの過不足がないことを検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { manifest } from './manifest'
import { collectManifestEditorProblems, registerForEditor } from '@/register/registerManifest'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'
import { liverBingoUi } from '@product/ui/game/LiverBingo/definition'

const editors = [liverBingoUi]

describe('LiverBingo の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('このパッケージのレイアウトと UI だけが登録されている', () => {
    expect(getRegisteredLayoutKeys()).toEqual(['liverBingo'])
    expect([...getLayoutUis('liverBingo')!].sort()).toEqual(['liverBingo'])
    expect(getRegisteredUiKinds().sort()).toEqual(['liverBingo'])
  })
})
