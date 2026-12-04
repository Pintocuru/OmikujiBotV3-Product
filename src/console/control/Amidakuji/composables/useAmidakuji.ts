// products/src/console/control/Amidakuji/composables/useAmidakuji.ts
// 募集 → 抽選の確定。確定した結果を共有ステートへ預ける (発表の演出は、OBS 側の UI が持つ)
import { useI18n } from 'vue-i18n'
import { computed, ref } from 'vue'
import { DEFAULT_COMPONENT_ID, PLAYER_MAX, PLAYER_MIN } from '../scripts/amidakujiConstants'
import { drawWinners, type DrawWinner } from '../scripts/draw'
import { countTotalPrizes, type PrizeInput } from '../scripts/goals'
import { checkHitCount } from '../scripts/requirements'
import { buildAmidakujiState } from '../scripts/state'
import { useAmidakujiSync } from './useAmidakujiSync'
import { useJoinComments, type AmidakujiPlayer, type JoinResult } from './useJoinComments'

export type AmidakujiPhase = 'recruiting' | 'drawn'
export type DrawResult = { drawId: string; winners: DrawWinner<AmidakujiPlayer>[] }

/** 募集・確定のたびに新しくする ID (UI が、新しい募集・確定を見分けるため) */
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function useAmidakuji() {
  const { t } = useI18n()
  const phase = ref<AmidakujiPhase>('recruiting')
  /** 上限などの、画面に出す知らせ */
  const notice = ref('')

  // 参加者
  const players = ref<AmidakujiPlayer[]>([])
  // 削除したコメント参加者は、コメントしても再参加させない
  const removedIds = new Set<string>()
  let manualSeq = 0

  // 当たりリスト
  let prizeSeq = 1
  const prizes = ref<PrizeInput[]>([{ id: '1', name: t('consoleViews.amidakuji.setup.defaultPrize'), count: 1 }])
  const loseLabel = ref(t('consoleViews.amidakuji.setup.defaultLoseLabel'))

  // 表示コンポーネント (OBS 側の UI が、この ID で発表する)
  const componentId = ref<string>(DEFAULT_COMPONENT_ID)

  const sessionId = ref(newId())
  const result = ref<DrawResult | null>(null)

  const totalPrizes = computed(() => countTotalPrizes(prizes.value))

  // --- 参加者 (募集中だけ) ---
  const addPlayer = (player: AmidakujiPlayer): JoinResult => {
    if (phase.value !== 'recruiting') return 'duplicate'
    if (removedIds.has(player.id) || players.value.some((p) => p.id === player.id)) return 'duplicate'
    if (players.value.length >= PLAYER_MAX) {
      notice.value = t('consoleViews.amidakuji.setup.maxReached', { count: PLAYER_MAX })
      return 'full'
    }
    players.value.push(player)
    return 'added'
  }

  // 1 行 1 人で、手動追加
  const addManualPlayers = (namesText: string) => {
    if (phase.value !== 'recruiting') return
    const names = namesText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0)
    let skipped = 0
    for (const name of names) {
      if (players.value.length >= PLAYER_MAX) {
        skipped++
        continue
      }
      players.value.push({ id: `manual-${++manualSeq}-${Date.now()}`, name, isManual: true })
    }
    notice.value = skipped > 0 ? t('consoleViews.amidakuji.setup.skipped', { max: PLAYER_MAX, count: skipped }) : ''
  }

  const removePlayer = (id: string) => {
    if (phase.value !== 'recruiting') return
    const target = players.value.find((p) => p.id === id)
    if (!target) return
    if (!target.isManual) removedIds.add(id)
    players.value = players.value.filter((p) => p.id !== id)
    notice.value = ''
  }

  const commentJoin = useJoinComments(addPlayer)

  // --- 当たり ---
  const addPrize = () => {
    const id = String(++prizeSeq)
    prizes.value.push({
      id,
      name: t('consoleViews.amidakuji.setup.prizeName', { count: prizes.value.length + 1 }),
      count: 1,
    })
  }

  const removePrize = (id: string) => {
    prizes.value = prizes.value.filter((p) => p.id !== id)
  }

  // --- 確定 ---
  /** 確定できない理由 (確定できるときは空) */
  const validationMessage = computed(() => {
    if (players.value.length < PLAYER_MIN) return t('consoleViews.amidakuji.setup.minPlayers', { count: PLAYER_MIN })
    if (totalPrizes.value > players.value.length) return t('consoleViews.amidakuji.setup.tooManyPrizes')

    // 表示コンポーネントが、結果に求める条件
    const check = checkHitCount(componentId.value, totalPrizes.value)
    if (check.ok) return ''
    if (check.min === check.max) return t('consoleViews.amidakuji.display.hitExact', { count: check.min })
    return check.reason === 'tooFew'
      ? t('consoleViews.amidakuji.display.hitMin', { count: check.min })
      : t('consoleViews.amidakuji.display.hitMax', { count: check.max })
  })

  const canDraw = computed(() => phase.value === 'recruiting' && validationMessage.value === '')

  /** 抽選を確定して、結果を共有ステートへ送る (OBS 側の UI が、これを受けて発表を始める) */
  const draw = () => {
    if (!canDraw.value) return
    commentJoin.stopRecruiting()
    result.value = { drawId: newId(), winners: drawWinners(players.value, prizes.value, loseLabel.value) }
    phase.value = 'drawn'
    void sync.flush()
  }

  /** 募集に戻る (参加者・当たりの設定はそのまま。新しい募集として扱う) */
  const resetToRecruiting = () => {
    result.value = null
    phase.value = 'recruiting'
    sessionId.value = newId()
    void sync.flush()
  }

  // --- 共有ステート ---
  const sharedState = computed(() =>
    buildAmidakujiState({
      sessionId: sessionId.value,
      componentId: componentId.value,
      players: players.value,
      result: result.value ?? undefined,
    })
  )
  const sync = useAmidakujiSync(sharedState)

  return {
    phase,
    notice,
    players,
    prizes,
    loseLabel,
    componentId,
    result,
    totalPrizes,
    validationMessage,
    canDraw,
    commentJoin,
    syncError: sync.error,
    addManualPlayers,
    removePlayer,
    addPrize,
    removePrize,
    draw,
    resetToRecruiting,
  }
}
