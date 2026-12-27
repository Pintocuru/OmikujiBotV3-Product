// products/src/ui/common/useLiveState.ts
// 共有ステート API (live-state) を、ポーリングで読む汎用の composable (OBS 側の UI 用。読むだけで、書かない)
// - 値の検証は、渡された zod スキーマで行う。未保存・検証に失敗した値は、無視して、いまの値を保つ
//   (知らないバージョンの値が来ても、壊れない)
// - サーバーがない・つながらないときは、静かに何もしない (OBS 規約)
import { onScopeDispose, shallowRef, type ShallowRef } from 'vue'
import type { z } from 'zod'
import { liveStateApi } from '@product/manager/services/liveStateApi'

/** 共有ステートを、サーバーへ確認する間隔(ミリ秒) */
export const LIVE_STATE_POLL_INTERVAL_MS = 1000

export type UseLiveStateOptions = {
  intervalMs?: number
  /** 受け取り済みの値がサーバーから消えた(再起動した)ときに呼ぶ */
  onReset?: () => void
}

export function useLiveState<S extends z.ZodType>(
  key: string,
  schema: S,
  options: UseLiveStateOptions = {}
): { value: ShallowRef<z.infer<S> | null>; stop: () => void } {
  const interval = options.intervalMs ?? LIVE_STATE_POLL_INTERVAL_MS
  const value: ShallowRef<z.infer<S> | null> = shallowRef(null)

  /** 最後に受け取った rev。未設定のときは sinceRev を付けず、サーバーの現在の値を受け取る */
  let lastRev: number | undefined
  let timer: ReturnType<typeof setTimeout> | null = null
  let stopped = false

  // 前の確認が終わってから次を予約する (確認が重ならない)
  const poll = async () => {
    try {
      const result = await liveStateApi.load(key, lastRev)
      if (stopped) return
      if (result.changed) {
        if (lastRev && result.rev === 0) options.onReset?.()
        lastRev = result.rev
        const parsed = schema.safeParse(result.value)
        if (parsed.success) value.value = parsed.data
      }
    } catch {
      // サーバーがない (OBS のみで使っているなど) ときは何もしない
    } finally {
      if (!stopped) timer = setTimeout(() => void poll(), interval)
    }
  }

  const stop = () => {
    stopped = true
    if (timer) clearTimeout(timer)
    timer = null
  }

  void poll()
  onScopeDispose(stop)

  return { value, stop }
}
