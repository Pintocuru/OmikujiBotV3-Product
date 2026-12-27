// products/src/console/control/ContestRank/scripts/quizProblemSet.test.ts
import { describe, expect, it } from 'vitest'
import {
  parseProblemSetFile,
  problemSetSaveConflict,
  resolveImportIds,
  selectionAfterRemove,
  serializeProblemSets,
  setChoice,
  toQuizChoiceData,
} from './quizProblemSet'
import { quizProblemSetPresets } from '../presets/quizProblemSetPresets'

const set = { id: 's1', name: 'セット', problems: [{ id: 'q1', question: '問題', choices: ['a', '', 'c'] }] }

describe('quizProblemSet', () => {
  it('エクスポートした JSON は再インポートできる', () => {
    expect(parseProblemSetFile(serializeProblemSets([set, { ...set, id: 's2' }]))).toEqual({
      ok: true,
      problemSets: [set, { ...set, id: 's2' }],
    })
  })

  it.each([
    'not json',
    '[]',
    JSON.stringify({ type: 'contestRank.quizProblemSets', version: 2, problemSets: [set] }),
    serializeProblemSets([{ ...set, name: '' }]),
    serializeProblemSets([{ ...set, problems: [{ id: 'q1', question: '', choices: [] }] }]),
    serializeProblemSets([{ ...set, problems: [{ id: 'q1', question: 'q', choices: ['1', '2', '3', '4', '5'] }] }]),
    serializeProblemSets([{ ...set, id: '../x' }]),
  ])('不正な内容は取り込まない: %s', (text) => {
    expect(parseProblemSetFile(text).ok).toBe(false)
  })

  it('重複する ID は振り直し、保存済みの ID は使わない', () => {
    let n = 0
    const result = resolveImportIds(
      [set, { ...set, problems: [set.problems[0]!, set.problems[0]!] }],
      ['s1'],
      () => `new${++n}`
    )
    expect(result.map((s) => s.id)).toEqual(['new1', 'new2'])
    expect(result[1]!.problems.map((p) => p.id)).toEqual(['q1', 'new3'])
  })

  it('途中の空欄は残し、末尾の空欄は落とす', () => {
    expect(setChoice(['a'], 2, 'c')).toEqual(['a', '', 'c'])
    expect(setChoice(['a', '', 'c'], 2, '')).toEqual(['a'])
  })
})

describe('problemSetSaveConflict', () => {
  it('他 Console の変更・削除・新規 ID 衝突を検出する', () => {
    expect(problemSetSaveConflict([set], 's1', JSON.stringify(set))).toBeNull()
    expect(problemSetSaveConflict([{ ...set, name: '変更後' }], 's1', JSON.stringify(set))).toBe('changed')
    expect(problemSetSaveConflict([], 's1', JSON.stringify(set))).toBe('deleted')
    expect(problemSetSaveConflict([set], 's1', '')).toBe('changed')
    expect(problemSetSaveConflict([], 's1', '')).toBeNull()
  })
})

describe('備考', () => {
  const noted = { ...set, problems: [{ id: 'q1', question: '問題', choices: ['a'], note: '正解:a' }] }

  it('エクスポート → インポートで保持され、備考なしのデータも読める', () => {
    expect(parseProblemSetFile(serializeProblemSets([noted, { ...set, id: 's2' }]))).toEqual({
      ok: true,
      problemSets: [noted, { ...set, id: 's2' }],
    })
  })

  it('公開データに含めない', () => {
    expect(toQuizChoiceData(noted.problems[0]!)).toEqual({ question: '問題', choices: ['a'], highlight: null })
  })
})

describe('toQuizChoiceData', () => {
  it('空白と末尾の空欄を落とし、強調はなしにする', () => {
    expect(toQuizChoiceData({ id: 'q', question: ' 問 ', choices: ['a', ' ', 'c', ' '] })).toEqual({
      question: '問',
      choices: ['a', '', 'c'],
      highlight: null,
    })
  })
})

describe('selectionAfterRemove', () => {
  const problems = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]

  it('次を選び、なければ前を選ぶ', () => {
    expect(selectionAfterRemove(problems, 0)).toBe('b')
    expect(selectionAfterRemove(problems, 2)).toBe('b')
    expect(selectionAfterRemove([{ id: 'a' }], 0)).toBe('')
  })
})

describe('貼り付け用の最小形式', () => {
  it('IDなしの1セットを取り込める', () => {
    const result = parseProblemSetFile(
      JSON.stringify({
        name: '生成セット',
        problems: [{ question: 'q', choices: ['a', 'b', 'c', 'd'], note: '正解: 1' }],
      })
    )
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.problemSets[0]!.name).toBe('生成セット')
      expect(result.problemSets[0]!.problems[0]!.note).toBe('正解: 1')
      expect(result.problemSets[0]!.id).toBeTruthy()
    }
  })

  it('コードフェンス付きでも取り込める', () => {
    const text = '```json\n' + JSON.stringify({ name: 's', problems: [{ question: 'q', choices: [] }] }) + '\n```'
    expect(parseProblemSetFile(text).ok).toBe(true)
  })

  it('問題が空のセットは取り込まない', () => {
    expect(parseProblemSetFile(JSON.stringify({ name: 's', problems: [] })).ok).toBe(false)
  })
})

describe('問題セットのプリセット', () => {
  it('3セット・各20問・正解の備考つき（嗜好クイズは2択、他は4択）', () => {
    expect(quizProblemSetPresets).toHaveLength(3)
    for (const preset of quizProblemSetPresets) {
      expect(preset.problems).toHaveLength(20)
      for (const problem of preset.problems) {
        expect(problem.choices).toHaveLength(preset.id === 'streamerPreference20' ? 2 : 4)
        expect(problem.note).toContain('正解')
      }
    }
    expect(parseProblemSetFile(serializeProblemSets(quizProblemSetPresets)).ok).toBe(true)
  })
})
