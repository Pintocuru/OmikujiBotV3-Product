// products/src/console/control/ContestRank/scripts/validationMessages.ts
// 入力の検証結果(コード)に対応する、画面の文言
import { RANK_NAME_MAX_LENGTH, TAG_KEY_MAX_LENGTH, type KeyError, type RankNameError } from './contestRank'

export const rankNameErrorText = (code: RankNameError): string =>
  ({
    empty: '入力してください',
    tooLong: `${RANK_NAME_MAX_LENGTH} 文字以内で入力してください`,
    duplicate: '同じ名前のランクがあります',
  })[code]

export const tagKeyErrorText = (code: KeyError): string =>
  ({
    empty: '入力してください',
    tooLong: `${TAG_KEY_MAX_LENGTH} 文字以内で入力してください`,
    reserved: 'この名前は使えません',
    same: 'ランク Key と回答 Key は別の名前にしてください',
  })[code]
