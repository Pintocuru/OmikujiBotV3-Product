import {
  advance,
  createGame,
  endGame,
  type GameState,
  type OshikuraChainEvent,
  type SpawnRequest,
} from '../../../src/console/game/OshikuraChain/scripts/oshikuraChainEngine'
import { createConfigForDifficulty, type DifficultyLevel, type OshikuraChainConfig } from '../../../src/console/game/OshikuraChain/scripts/oshikuraChainConfig'
import { autoWordCountAt } from '@product/console/game/OshikuraChain/scripts/autoComment'
import { AUTO_COMMENT_INTERVAL_SECONDS } from '@product/console/game/OshikuraChain/scripts/oshikuraChainConstants'
import { pickAutoWord } from '../../../src/console/game/OshikuraChain/scripts/autoWords'
import { resolveInput, isMoveKey } from '../../../src/console/game/common/heroInput'
import type { OshikuraChainStageSource } from '../../../src/console/game/OshikuraChain/render/OshikuraChainStage'

/** OneComme・APIを使わず、既存エンジンに自動コメントを供給するWeb専用コントローラー。 */
export class WebGameController implements OshikuraChainStageSource {
  private readonly config: OshikuraChainConfig
  private state: GameState
  private events: OshikuraChainEvent[] = []
  private nextCommentAt = 1
  private frameId = 0
  private lastFrameAt = 0
  private heldKeys: string[] = []
  private nextUser = 0
  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (!isMoveKey(event.code)) return
    event.preventDefault()
    this.heldKeys = [...this.heldKeys.filter((key) => key !== event.code), event.code]
  }
  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.heldKeys = this.heldKeys.filter((key) => key !== event.code)
  }
  private readonly onBlur = (): void => {
    this.heldKeys = []
  }

  constructor(difficulty: DifficultyLevel = 2) {
    this.config = createConfigForDifficulty(difficulty, 'endurance', 'auto', 'ja')
    this.state = createGame(this.config)
  }

  start(): void {
    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
    this.lastFrameAt = performance.now()
    this.frameId = requestAnimationFrame(this.tick)
  }

  stop(): void {
    cancelAnimationFrame(this.frameId)
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
    this.heldKeys = []
  }

  finish(): void {
    this.state = endGame(this.state)
    this.stop()
  }

  getState = (): GameState => this.state
  getConfig = (): OshikuraChainConfig => this.config
  getClock = (): number => this.state.elapsed
  drainEvents = (): OshikuraChainEvent[] => {
    const events = this.events
    this.events = []
    return events
  }

  private readonly tick = (now: number): void => {
    if (this.state.over) return
    const dt = Math.min(0.25, Math.max(0, (now - this.lastFrameAt) / 1000))
    this.lastFrameAt = now
    const until = this.state.elapsed + dt
    const spawns: SpawnRequest[] = []

    while (this.nextCommentAt <= until + 1e-9) {
      const atSeconds = this.nextCommentAt
      const userIndex = this.nextUser++ % 50
      const userId = `web-viewer-${userIndex + 1}`
      const userName = `Viewer ${String(userIndex + 1).padStart(2, '0')}`
      const comment = pickAutoWord(atSeconds, 'ja', Math.random)
      spawns.push({ atSeconds, userId, userName, profileImage: '', comment })
      const extraCount = autoWordCountAt(this.config.difficulty, atSeconds) - 1
      for (let i = 0; i < extraCount; i++) {
        spawns.push({
          atSeconds,
          userId,
          userName,
          profileImage: '',
          comment: pickAutoWord(atSeconds, 'ja', Math.random),
          wordsOnly: true,
        })
      }
      this.nextCommentAt += AUTO_COMMENT_INTERVAL_SECONDS
    }

    const result = advance(this.state, this.config, until, resolveInput(this.heldKeys), spawns)
    this.state = result.state
    this.events.push(...result.events)
    if (!this.state.over) this.frameId = requestAnimationFrame(this.tick)
  }
}
