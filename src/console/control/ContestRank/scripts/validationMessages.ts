// products/src/console/control/ContestRank/scripts/validationMessages.ts
// 入力の検証結果(コード)に対応する、翻訳キー
import type { KeyError, RankNameError } from './contestRank'

export const VALIDATION_MESSAGE_KEY = {
  empty: 'contestRank.validation.empty',
  tooLong: 'contestRank.validation.tooLong',
  reserved: 'contestRank.validation.reserved',
  same: 'contestRank.validation.same',
  duplicate: 'contestRank.validation.duplicate',
} as const satisfies Record<KeyError | RankNameError, string>
