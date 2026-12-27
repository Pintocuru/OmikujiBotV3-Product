// products/packages/2026-Q4/RatingCheck/console.ts
// LiveConsole 用のアクセスポイント。build.ts の getProjects で withConsole を true にしたときだけ同梱される
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { contestRankView } from '@product/console/control/ContestRank/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面。使わない画面は、ここから消すと配布物から外れる
startConsole([contestRankView, usersConsoleView], LiveConsole)
