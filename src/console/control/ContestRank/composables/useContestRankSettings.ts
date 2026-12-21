// products/src/console/control/ContestRank/composables/useContestRankSettings.ts
// ランク・回答の設定。前回の設定を localStorage から読み、変えるたびに保存する
import { ref, watch } from 'vue'
import type { ContestRankSettings } from '../scripts/contestRank'
import {
  CONTEST_RANK_STORAGE_KEY,
  parseContestRankSettings,
  serializeContestRankSettings,
} from '../scripts/contestRankSettings'

/** 前回の設定 (Chrome の localStorage。読めないときは既定値) */
const loadSettings = (): ContestRankSettings => {
  try {
    return parseContestRankSettings(localStorage.getItem(CONTEST_RANK_STORAGE_KEY))
  } catch {
    return parseContestRankSettings(null)
  }
}

export function useContestRankSettings() {
  const settings = ref<ContestRankSettings>(loadSettings())

  watch(
    settings,
    (value) => {
      try {
        localStorage.setItem(CONTEST_RANK_STORAGE_KEY, serializeContestRankSettings(value))
      } catch {
        // 保存できなくても、画面は使える
      }
    },
    { deep: true }
  )

  return { settings }
}
