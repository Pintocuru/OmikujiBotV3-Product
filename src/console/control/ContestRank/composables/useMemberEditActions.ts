// products/src/console/control/ContestRank/composables/useMemberEditActions.ts
// リスナー 1 人のランク・回答の訂正。クリックですぐ反映する
import { useI18n } from 'vue-i18n'
import { computed, ref, type Ref } from 'vue'
import type { UserListItemType } from '@/types/api'
import { planMemberRank, tagValueOf, type ContestRankSettings } from '../scripts/contestRank'
import type { useContestRank } from './useContestRank'

type ContestRank = ReturnType<typeof useContestRank>

export function useMemberEditActions({
  settings,
  users,
  busy,
  reload,
  migrate,
  setAnswer,
}: {
  settings: Ref<ContestRankSettings>
  users: Ref<UserListItemType[]>
  busy: Ref<boolean>
  reload: ContestRank['reload']
  migrate: ContestRank['migrate']
  setAnswer: ContestRank['setAnswer']
}) {
  const { t } = useI18n()
  const selectedUserId = ref('')
  /** ID だけを持ち、内容は常に最新の一覧から引く */
  const selectedUser = computed(() => users.value.find((user) => user.userId === selectedUserId.value) ?? null)
  /** 取り直している間の連打を止める */
  const working = ref(false)

  const run = async (task: (user: UserListItemType) => Promise<unknown>) => {
    const userId = selectedUserId.value
    if (busy.value || working.value) return
    working.value = true
    try {
      const user = (await reload()).find((entry) => entry.userId === userId)
      if (user) await task(user)
    } finally {
      working.value = false
    }
  }

  const changeRank = (to: string) =>
    run(async (user) => {
      const moves = planMemberRank(user, settings.value.rankKey, to)
      if (moves.length) await migrate(moves, t('contestRank.cause.memberEdit'))
    })

  const changeAnswer = (value: string) =>
    run(async (user) => {
      if ((tagValueOf(user, settings.value.answerKey) ?? '') !== value) await setAnswer(user.userId, value)
    })

  return {
    selectedUserId,
    selectedUser,
    memberBusy: computed(() => busy.value || working.value),
    changeRank,
    changeAnswer,
  }
}
