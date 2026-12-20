// products/packages/2026-Q4/SantaHands/console.ts
// LiveConsole 用のアクセスポイント。build.ts の getProjects で withConsole を true にしたときだけ同梱される
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { eventPadsView } from '@/console/control/EventPads/definition'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { scoreRecordsView } from '@/console/log/ScoreRecords/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面。使わない画面は、ここから消すと配布物から外れる
startConsole([usersConsoleView, scoreRecordsView, eventPadsView], LiveConsole)
