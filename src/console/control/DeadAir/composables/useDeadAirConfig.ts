// products/src/console/control/DeadAir/composables/useDeadAirConfig.ts
// ルール設定の読み込み・編集・保存 (サーバーの game-configs/deadAir.json)。OshikuraChain の useOshikuraChainConfig に準拠
import { useI18n } from 'vue-i18n'
import { reactive, ref } from 'vue'
import { gameConfigApi } from '@/manager/services/gameConfigApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { CONFIG_GAME_KEY } from '../scripts/deadAirConstants'
import { createDefaultConfig, parseConfig, sanitizeConfig, type DeadAirConfig } from '../scripts/deadAirConfig'

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function useDeadAirConfig() {
  const { t } = useI18n()

  /** 編集中の設定。ゲームは、開始したときに commit した値を使う */
  const draft = reactive<DeadAirConfig>(createDefaultConfig())
  const online = ref(true)
  const loadError = ref('')
  const saveError = ref('')

  const assign = (config: DeadAirConfig) => Object.assign(draft, config)

  const load = async () => {
    loadError.value = ''
    try {
      const raw = await gameConfigApi.loadConfig(CONFIG_GAME_KEY)
      online.value = true
      if (raw === null) return
      const { config, warning } = parseConfig(raw)
      assign(config)
      if (warning === 'droppedRules') loadError.value = t('deadAir.config.droppedRules')
    } catch (error) {
      if (error instanceof ConnectionError) online.value = false
      else loadError.value = t('deadAir.config.loadError', { message: messageOf(error) })
    }
  }

  /** 設定を保存する。保存に失敗しても、ゲームは開始できる */
  const commit = async (): Promise<DeadAirConfig> => {
    const config = sanitizeConfig(draft)
    assign(config)
    saveError.value = ''
    try {
      await gameConfigApi.saveConfig(CONFIG_GAME_KEY, { ...config, rules: config.rules.map((rule) => ({ ...rule })) })
      online.value = true
    } catch (error) {
      if (error instanceof ConnectionError) online.value = false
      else saveError.value = t('deadAir.config.saveError', { message: messageOf(error) })
    }
    return config
  }

  const reset = () => assign(createDefaultConfig())

  return { draft, online, loadError, saveError, load, commit, reset }
}
