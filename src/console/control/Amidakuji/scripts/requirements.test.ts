// products/src/console/control/Amidakuji/scripts/requirements.test.ts
import { describe, expect, it } from 'vitest'
import { amidakujiUiComponentSets, amidakujiUiRequirements, getAmidakujiRequirement } from '@product/types/ui'
import { amidakujiComponentIds, checkHitCount } from './requirements'

describe('requirements', () => {
  it('選択できるコンポーネントは、全セットの ID で、すべてに要求が登録されている', () => {
    expect([...amidakujiComponentIds].sort()).toEqual(Object.values(amidakujiUiComponentSets).flat().sort())
    for (const id of amidakujiComponentIds) expect(Object.keys(amidakujiUiRequirements)).toContain(id)
  })

  it('valentineCoupling は、当たりの合計がちょうど 2 でなければならない', () => {
    expect(checkHitCount('valentineCoupling', 2)).toEqual({ ok: true })
    expect(checkHitCount('valentineCoupling', 1)).toMatchObject({ ok: false, reason: 'tooFew', min: 2, max: 2 })
    expect(checkHitCount('valentineCoupling', 3)).toMatchObject({ ok: false, reason: 'tooMany', min: 2, max: 2 })
  })

  it('topStars / shrineOmikuji は、当たりが 1 以上なら上限なし', () => {
    for (const id of ['topStars', 'shrineOmikuji']) {
      expect(checkHitCount(id, 0)).toMatchObject({ ok: false, reason: 'tooFew' })
      expect(checkHitCount(id, 1)).toEqual({ ok: true })
      expect(checkHitCount(id, 100)).toEqual({ ok: true })
    }
  })

  it('登録のないコンポーネントは、最低限の条件 (当たり 1 以上) で扱う', () => {
    expect(getAmidakujiRequirement('unknown').hitCount).toEqual({ min: 1 })
    expect(checkHitCount('unknown', 0)).toMatchObject({ ok: false })
    expect(checkHitCount('unknown', 5)).toEqual({ ok: true })
  })
})
