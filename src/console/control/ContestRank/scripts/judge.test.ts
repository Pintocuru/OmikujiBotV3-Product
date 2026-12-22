// products/src/console/control/ContestRank/scripts/judge.test.ts
import { describe, expect, it } from 'vitest'
import { applyPreset, findPreset } from '../presets/contestRankPresets'
import { defaultContestRankSettings, restorableAnswers } from './contestRank'
import { planJudge } from './judge'

const user = (userId: string, rank: string, answer?: string) => ({
  userId,
  userName: userId,
  tags: { contestRank: rank, ...(answer === undefined ? {} : { answer }) } as Record<string, string>,
})
const settingsOf = (id: string) => applyPreset(defaultContestRankSettings(), findPreset(id)!)
const results = (plan: ReturnType<typeof planJudge>) => plan.moves.map((m) => `${m.userId}:${m.to}`)

describe('planJudge: 格付け', () => {
  const settings = settingsOf('kakuzukeCheck')

  it('不正解・無回答・範囲外は 1 段下がり、正解は変化なし', () => {
    const users = [user('a', '一流', '1'), user('b', '一流', '2'), user('c', '普通'), user('d', 'そっくりさん', '9')]
    const plan = planJudge(users, settings, 'kakuzuke', 'question', 1)
    expect(plan.matched).toBe(4)
    expect(results(plan)).toEqual(['b:普通', 'c:二流', 'd:映す価値なし'])
  })

  it('回答できないランクと、未登録の人は対象外', () => {
    const users = [user('a', '参加'), user('b', '映す価値なし'), user('c', 'なし')]
    expect(planJudge(users, settings, 'kakuzuke', 'question', 1).matched).toBe(0)
  })
})

describe('planJudge: 勝ち残り', () => {
  const settings = settingsOf('ultraQuiz')

  it('正解は 1 段進み、不正解・無回答は敗退', () => {
    const users = [user('a', '予選', '3'), user('b', '予選', '1'), user('c', '決勝')]
    expect(results(planJudge(users, settings, 'survival', 'question', 3))).toEqual(['a:準決勝', 'b:敗退', 'c:敗退'])
  })

  it('敗者復活は、正解した敗退者だけが、残っている人の一番下のランクへ戻る', () => {
    const users = [user('a', '敗退', '2'), user('b', '敗退', '1'), user('c', '準決勝', '2'), user('d', '決勝')]
    expect(results(planJudge(users, settings, 'survival', 'revival', 2))).toEqual(['a:準決勝'])
  })

  it('残っている人がいなければ、最初の回答可能ランクへ戻る', () => {
    expect(results(planJudge([user('a', '敗退', '2')], settings, 'survival', 'revival', 2))).toEqual(['a:予選'])
  })
})

describe('restorableAnswers', () => {
  it('新しい回答がある人は、復元しない', () => {
    const undo = {
      rankKey: 'contestRank',
      entries: [],
      answers: {
        key: 'answer',
        entries: [
          { userId: 'a', value: '1' },
          { userId: 'b', value: '2' },
        ],
      },
    }
    const users = [user('a', '一流', ''), user('b', '一流', '3')]
    expect(restorableAnswers(undo, users)).toEqual([{ userId: 'a', value: '1' }])
  })
})
