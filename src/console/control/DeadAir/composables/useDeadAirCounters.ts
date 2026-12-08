// products/src/console/control/DeadAir/composables/useDeadAirCounters.ts
// カウンター (viewer / upVote / follower / reaction) の購読。本家の既存の購読を、OneSDK の WebSocket で直接受け取る
// - viewer / upVote / follower: ServiceMetaWatcher (generator の MetaStateService と同じ正規化)
// - reaction: GetReactions (届いた増分を足し込む。開始前からの累計は、基準で相殺される)
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import type { ServiceMeta } from '@onecomme.com/onesdk/types/Service'
import { ServiceMetaWatcher } from '@/sdk/subscribe/GetServiceMeta'
import { GetReactions, unsubscribeReactions } from '@/sdk/subscribe/GetReactions'
import type { CounterSnapshot } from '../scripts/counterRules'

export type CounterConnection = 'connecting' | 'ready' | 'error'

/** 数でない値 (YouTube に登録者数がないなど) は、取得できていないものとして undefined にする */
const optionalNumber = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined

/** 配信中の先頭の枠のメタから、カウンターの値を取り出す (ServiceMetaWatcher は、配信中の枠を先頭に並べて渡す) */
export const metaToCounters = (metas: readonly ServiceMeta[]): CounterSnapshot => {
  const meta = metas[0]
  if (!meta) return {}
  const counters: CounterSnapshot = {}
  const viewer = optionalNumber(meta.viewer)
  const upVote = optionalNumber(meta.upVote)
  const follower = optionalNumber(meta.subscriberCount ?? meta.follower)
  if (viewer !== undefined) counters.viewer = viewer
  if (upVote !== undefined) counters.upVote = upVote
  if (follower !== undefined) counters.follower = follower
  return counters
}

export function useDeadAirCounters() {
  /** 取得できているカウンター。取得できていないキーは、含まれない */
  const counters = shallowRef<CounterSnapshot>({})
  const metaStatus = ref<CounterConnection>('connecting')
  const reactionStatus = ref<CounterConnection>('connecting')

  let reactionTotal = 0
  let stopped = false

  const setMeta = (next: CounterSnapshot) => {
    const { reaction } = counters.value
    counters.value = reaction === undefined ? { ...next } : { ...next, reaction }
  }
  const setReaction = (total: number) => {
    counters.value = { ...counters.value, reaction: total }
  }

  const connect = async () => {
    metaStatus.value = 'connecting'
    reactionStatus.value = 'connecting'

    const watcher = ServiceMetaWatcher.getInstance()
    const [meta, reaction] = await Promise.all([
      watcher
        .fetchMeta((metas) => {
          if (!stopped) setMeta(metaToCounters(metas))
        })
        .then((result) => result.ok)
        .catch(() => false),
      GetReactions((aggregated) => {
        if (stopped) return
        reactionTotal += Object.values(aggregated).reduce((sum, value) => sum + value, 0)
        setReaction(reactionTotal)
      }).catch(() => false),
    ])
    if (stopped) return
    metaStatus.value = meta ? 'ready' : 'error'
    reactionStatus.value = reaction ? 'ready' : 'error'
    if (reaction) setReaction(reactionTotal)
  }

  /** 「最初から」のとき、リアクションの累計を 0 に戻す */
  const resetReactions = () => {
    reactionTotal = 0
    if (reactionStatus.value === 'ready') setReaction(0)
  }

  onMounted(() => void connect())
  onBeforeUnmount(() => {
    stopped = true
    ServiceMetaWatcher.getInstance().stop()
    unsubscribeReactions()
  })

  return { counters, metaStatus, reactionStatus, connect, resetReactions }
}
