// products/src/ui/game/BabaCard/composables/useBabaCard.ts
// 進行を時計・コメント・GameLog につなぐ
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { RecentCommentsManager } from '@/generator/stores/RecentComments/RecentCommentsManager'
import { GameLogSchema } from '@/types/api'
import { generateId } from '@/types/core'
import { BabaGame, type Member } from '../scripts/babaGame'
import { BABA_CARD_GAME_LOG_DISPLAY, buildRanking, GAME_KEY, type LossRecord } from '../scripts/babaRecord'

export type BabaCardOptions = {
  commentSource?: Pick<RecentCommentsManager, 'subscribeNew'>
  /** エディターのプレビュー用。仮の参加者で進め、保存も読み込みもしない */
  demo?: boolean
}

const DEMO_NAMES = ['あおい', 'ゆず', 'こはく', 'みなと', 'しおん', 'ひなた']

const report = (message: string, error: unknown) => {
  if (!(error instanceof ConnectionError)) console.error(`[BabaCard] ${message}`, error)
}

export const useBabaCard = ({ commentSource, demo = false }: BabaCardOptions) => {
  const game = new BabaGame()
  const records: LossRecord[] = []
  const snapshot = () => ({
    phase: game.phase,
    players: game.players.map((p) => ({ ...p, hand: [...p.hand] })),
    queueLength: game.queue.length,
    countdown: game.countdown,
    turn: game.turn,
    target: game.phase === 'playing' ? game.target : -1,
    picked: game.picked,
    lastPair: game.lastPair,
    loserId: game.loser?.userId ?? null,
  })
  const view = shallowRef(snapshot())
  const ranking = shallowRef(buildRanking(records))

  let timer: ReturnType<typeof setTimeout> | undefined
  let unsubscribe: (() => void) | undefined
  let disposed = false
  let recordedLoser: string | null = null

  const addRecord = (record: LossRecord) => {
    records.push(record)
    ranking.value = buildRanking(records)
  }

  const saveLoss = async (member: Member) => {
    const record: LossRecord = { ...member, id: generateId(), createdAt: Date.now() }
    addRecord(record)
    if (demo) return
    try {
      const { id, userId, userName, createdAt } = record
      const log = GameLogSchema.parse({ id, userId, userName, score: 1, createdAt })
      await gameStateApi.appendGameLog(GAME_KEY, log, member.profileImage, BABA_CARD_GAME_LOG_DISPLAY)
    } catch (error) {
      report('記録の保存に失敗しました', error)
    }
  }

  const load = async () => {
    try {
      // 配信ごとのファイルを順に読む(読めた分から表示する)
      for (const { streamId } of await gameStateApi.listGameStates()) {
        if (disposed) return
        const state = (await gameStateApi.loadGameState(streamId, GAME_KEY))?.states[GAME_KEY]
        for (const { id, userId, userName = '', createdAt } of state?.logs ?? []) {
          const profileImage = state?.userMap[userId]?.profileImage ?? ''
          addRecord({ id, userId, userName, profileImage, createdAt })
        }
      }
    } catch (error) {
      report('記録の読み込みに失敗しました', error)
    }
  }

  const commit = () => {
    const loser = game.loser
    if (loser && recordedLoser !== loser.userId) {
      const { userId, userName, profileImage } = loser
      void saveLoss({ userId, userName, profileImage })
    }
    recordedLoser = loser?.userId ?? null
    view.value = snapshot()
  }

  const schedule = (delay: number) => {
    timer = setTimeout(() => {
      timer = undefined
      run()
    }, delay)
  }

  const joinDemo = () => DEMO_NAMES.forEach((userName) => game.join({ userId: userName, userName, profileImage: '' }))

  const run = () => {
    const delay = game.step()
    commit()
    if (delay !== null) return schedule(delay)
    if (!demo) return
    joinDemo()
    commit()
    schedule(1000)
  }

  onMounted(() => {
    if (demo) {
      joinDemo()
      game.countdown = 3
      commit()
      schedule(1000)
      return
    }
    void load()
    unsubscribe = commentSource?.subscribeNew((comments) => {
      for (const { userId, userName, profileImage } of comments) game.join({ userId, userName, profileImage })
      commit()
      if (timer === undefined && game.phase !== 'waiting') schedule(1000)
    })
  })

  onBeforeUnmount(() => {
    disposed = true
    clearTimeout(timer)
    unsubscribe?.()
  })

  return { view, ranking }
}
