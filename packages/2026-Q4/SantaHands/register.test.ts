// products/packages/2026-Q4/SantaHands/register.test.ts
import { describe, it, expect, vi } from 'vitest'

vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { manifest } from './manifest'
import '@product/register/productEditorAttachments'
import { collectManifestEditorProblems, registerForEditor } from '@/register/manifest/registerManifest'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'
import { getUiComponentSets } from '@/ui/common/uiComponentRegistry'

const editors = resolveManifestEditors(manifest)

describe('SantaHands の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('santaHands レイアウトと、その UI だけが登録されている', () => {
    expect(getRegisteredUiKinds().sort()).toEqual(['campFesta', 'characterStage', 'promptCard'])
    expect(getRegisteredLayoutKeys()).toEqual(['santaHands'])
    expect([...getLayoutUis('santaHands')!].sort()).toEqual(['campFesta', 'characterStage', 'promptCard'])
    expect(Object.keys(getUiComponentSets('promptCard'))).toEqual(['season'])
    expect(Object.keys(getUiComponentSets('promptCard').season)).toEqual(['christmasCard'])
    expect(Object.keys(getUiComponentSets('campFesta'))).toEqual(['standard'])
    expect(Object.keys(getUiComponentSets('campFesta').standard)).toEqual(['santaHands', 'fesComments'])
  })
})
