// products/packages/common/GreedyChocolate/register.test.ts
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

describe('GreedyChocolate の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('このパッケージのレイアウトと UI だけが登録されている', () => {
    expect(getRegisteredLayoutKeys()).toEqual(['greedyChocolate'])
    expect([...getLayoutUis('greedyChocolate')!].sort()).toEqual([
      'characterStage',
      'commentBubble',
      'gameRanking',
      'kujibikiPanel',
    ])
    expect(getRegisteredUiKinds().sort()).toEqual(['characterStage', 'commentBubble', 'gameRanking', 'kujibikiPanel'])
    expect(Object.keys(getUiComponentSets('commentBubble'))).toEqual(['bubble'])
    expect(Object.keys(getUiComponentSets('kujibikiPanel'))).toEqual(['standard'])
    expect(Object.keys(getUiComponentSets('gameRanking'))).toEqual(['standard'])
  })

  it('ビルドで同梱されるデータ(jsonMerge の取り込み後)が、このパッケージの登録内容で動く', async () => {
    expect(await collectPresetProblems('GreedyChocolate.json', import.meta.url)).toEqual([])
  })
})
