// products/src/console/game/OshikuraChain/composables/useOshikuraChainConfig.ts
// コンフィグの読み込み・編集・保存 (サーバーの game-configs/oshikuraChain.json)
import { reactive, ref } from 'vue'
import { gameConfigApi } from '@/manager/services/gameConfigApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import {
  createDefaultConfig,
  createConfigForDifficulty,
  parseConfig,
  sanitizeConfig,
  type CommentSource,
  type DifficultyLevel,
  type GameMode,
  type OshikuraChainConfig,
} from '../scripts/oshikuraChainConfig'
import { CONFIG_GAME_KEY } from '../scripts/oshikuraChainConstants'
import type { GameLanguageSelection } from '../scripts/gameLanguage'
import type { CustomWordSet } from '../scripts/customWords'

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function useOshikuraChainConfig() {
  /** 難易度・ゲームモード・コメントの源の設定。ゲーム中は commit 済みの値を使う */
  const draft = reactive<OshikuraChainConfig>(createDefaultConfig())
  const online = ref(true)
  const loadError = ref('')
  const saveError = ref('')

  const assign = (config: OshikuraChainConfig) => Object.assign(draft, config)

  const load = async () => {
    loadError.value = ''
    try {
      const raw = await gameConfigApi.loadConfig(CONFIG_GAME_KEY)
      online.value = true
      if (raw === null) return
      const { config, error } = parseConfig(raw)
      assign(config)
      if (error) loadError.value = error
    } catch (error) {
      if (error instanceof ConnectionError) online.value = false
      else loadError.value = messageOf(error)
    }
  }

  /** 設定を保存する。保存に失敗してもゲームは開始できる */
  const commit = async (): Promise<OshikuraChainConfig> => {
    const config = sanitizeConfig(draft)
    assign(config)
    saveError.value = ''
    try {
      await gameConfigApi.saveConfig(CONFIG_GAME_KEY, {
        difficulty: config.difficulty,
        gameMode: config.gameMode,
        commentSource: config.commentSource,
        language: config.language,
        customWords: config.customWords,
      })
      online.value = true
    } catch (error) {
      if (error instanceof ConnectionError) online.value = false
      else saveError.value = messageOf(error)
    }
    return config
  }

  const setDifficulty = (difficulty: DifficultyLevel) =>
    assign(
      createConfigForDifficulty(difficulty, draft.gameMode, draft.commentSource, draft.language, draft.customWords)
    )
  const setGameMode = (gameMode: GameMode) => {
    draft.gameMode = gameMode
  }
  const setCommentSource = (commentSource: CommentSource) => {
    draft.commentSource = commentSource
  }
  const setLanguage = (language: GameLanguageSelection) => {
    draft.language = language
  }
  const setCustomWords = (customWords: CustomWordSet) => {
    draft.customWords = customWords
  }
  return {
    draft,
    online,
    loadError,
    saveError,
    load,
    commit,
    setDifficulty,
    setGameMode,
    setCommentSource,
    setLanguage,
    setCustomWords,
  }
}
