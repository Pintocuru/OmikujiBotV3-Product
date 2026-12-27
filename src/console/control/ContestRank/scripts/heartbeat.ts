// products/src/console/control/ContestRank/scripts/heartbeat.ts
// 隠れたウィンドウでも間引かれにくいハートビート。
// ブラウザは隠れたページのタイマーを 1 分に 1 回まで間引くことがあるため、Web Worker で刻む。
// Worker が使えない環境では setInterval にする。戻り値は停止する関数。
export function startHeartbeat(tick: () => void, intervalMs: number): () => void {
  try {
    const url = URL.createObjectURL(
      new Blob([`setInterval(() => postMessage(0), ${intervalMs})`], { type: 'text/javascript' })
    )
    try {
      const worker = new Worker(url)
      worker.onmessage = tick
      return () => worker.terminate()
    } finally {
      URL.revokeObjectURL(url)
    }
  } catch {
    const timer = setInterval(tick, intervalMs)
    return () => clearInterval(timer)
  }
}
