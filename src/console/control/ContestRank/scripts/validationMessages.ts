// products/src/console/control/ContestRank/scripts/validationMessages.ts
// 入力の検証結果(コード)に対応する、画面の文言
import { RANK_NAME_MAX_LENGTH, TAG_KEY_MAX_LENGTH, type KeyError, type RankNameError } from './contestRank'

type Translate = (key: string, params?: Record<string, unknown>) => string

export const rankNameErrorText = (t: Translate, code: RankNameError): string =>
  t(`contestRank.validation.${code}`, { max: RANK_NAME_MAX_LENGTH })

export const tagKeyErrorText = (t: Translate, code: KeyError): string =>
  t(`contestRank.validation.${code}`, { max: TAG_KEY_MAX_LENGTH })
