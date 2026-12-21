// products/src/console/control/ContestRank/composables/useContestRankSettings.ts
// ランク・回答の設定。前回の設定を localStorage から読み、変えるたびに保存する
import { ref, watch } from 'vue'
import type { ContestRankSettings } from '../scripts/contestRank'
import {
  CONTEST_RANK_STORAGE_KEY,
  initialContestRankSettings,
  serializeContestRankSettings,
} from '../scripts/contestRankSettings'

/** 前回の設定 (Chrome の localStorage)。保存がない最初の起動では、既定のプリセットが入る */
const loadSettings = (): ContestRankSettings => {
  try {
    return initialContestRankSettings(localStorage.getItem(CONTEST_RANK_STORAGE_KEY))
  } catch {
    return initialContestRankSettings(null)
  }
}

const saveSettings = (value: ContestRankSettings) => {
  try {
    localStorage.setItem(CONTEST_RANK_STORAGE_KEY, serializeContestRankSettings(value))
  } catch {
    // 保存できなくても、画面は使える
  }
}

export function useContestRankSettings() {
  const settings = ref<ContestRankSettings>(loadSettings())

  // 最初の起動で入れたプリセットも、すぐ保存する(次の起動で、ランクを消したことと区別するため)
  saveSettings(settings.value)
  watch(settings, saveSettings, { deep: true })

  return { settings }
}
