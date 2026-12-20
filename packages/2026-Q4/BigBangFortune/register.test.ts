// products/packages/2026-Q4/BigBangFortune/register.test.ts
// 配布パッケージの登録に、同期漏れとエディターの過不足がないことを検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { manifest } from './manifest'
import { collectManifestEditorProblems, registerForEditor } from '@/register/manifest/registerManifest'
import { collectPresetProblems } from '@tools/JsonMerge/presetBuildCheck'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'
import { getUiComponentSets } from '@/ui/common/uiComponentRegistry'

const editors = resolveManifestEditors(manifest)

describe('BigBangFortune の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('このパッケージのレイアウトと UI だけが登録されている', () => {
    expect(getRegisteredLayoutKeys()).toEqual(['kujibikiPanel'])
    expect([...getLayoutUis('kujibikiPanel')!].sort()).toEqual(['characterStage', 'kujibikiPanel'])
    expect(getRegisteredUiKinds().sort()).toEqual(['characterStage', 'kujibikiPanel'])
  })

  it('manifest で選択した fortune セットだけが登録されている', () => {
    expect(Object.keys(getUiComponentSets('kujibikiPanel'))).toEqual(['fortune'])
  })

  it('ビルドで同梱されるデータ(jsonMerge の取り込み後)が、このパッケージの登録内容で動く', async () => {
    expect(await collectPresetProblems('BigBangFortune.json', import.meta.url)).toEqual([])
  })
})
