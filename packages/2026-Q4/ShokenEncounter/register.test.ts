// products/packages/2026-Q4/ShokenEncounter/register.test.ts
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
import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'

const editors = resolveManifestEditors(manifest)

describe('ShokenEncounter の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('このパッケージのレイアウトと UI だけが登録されている', () => {
    expect(getRegisteredLayoutKeys()).toEqual(['commentBubble'])
    expect([...getLayoutUis('commentBubble')!].sort()).toEqual(['characterStage', 'commentBubble'])
    expect(getRegisteredUiKinds().sort()).toEqual(['characterStage', 'commentBubble'])
  })

  it('プリセットで使う UserTagRegister が登録されている', () => {
    expect(getRegisteredGameScriptKeys()).toEqual(['UserTagRegister'])
  })

  it('manifest で選択した messageBoard セットだけが登録されている', () => {
    expect(Object.keys(getUiComponentSets('commentBubble'))).toEqual(['messageBoard'])
    expect(Object.keys(getUiComponentSets('commentBubble').messageBoard).sort()).toEqual([
      'chalkBoard',
      'rpgWindow',
      'woodBoard',
    ])
  })

  it('ビルドで同梱されるデータ(jsonMerge の取り込み後)が、このパッケージの登録内容で動く', async () => {
    expect(await collectPresetProblems('ShokenEncounter.json', import.meta.url)).toEqual([])
  })
})
