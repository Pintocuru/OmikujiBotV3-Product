// products/src/ui/user/QuizChoice/quizChoiceSource.test.ts
import { describe, expect, it } from 'vitest'
import { createQuizChoiceSource } from './quizChoiceSource'

const d = (question: string) => ({ question, choices: [], highlight: null })

describe('createQuizChoiceSource', () => {
  it('Console の状態がある間は slots を無視する(非公開を含む)', () => {
    const source = createQuizChoiceSource(d('slots'))
    source.applyConsole(d(''))
    source.applySlots(d('slots2'))
    expect(source.data.value.question).toBe('')
  })

  it('reset 後は非表示になり、次の slots を使う', () => {
    const source = createQuizChoiceSource(d(''))
    source.applyConsole(d('console'))
    source.reset()
    expect(source.data.value.question).toBe('')
    source.applySlots(d('slots'))
    expect(source.data.value.question).toBe('slots')
  })

  it('Console 未使用なら reset で slots の表示を消さない', () => {
    const source = createQuizChoiceSource(d('slots'))
    source.reset()
    expect(source.data.value.question).toBe('slots')
  })
})
