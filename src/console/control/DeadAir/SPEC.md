# DeadAir(15分後に初見が来ないと) 仕様

LiveConsole の `control` カテゴリの画面。**進行と操作を担う**パネルで、残り時間・ライフの進行、カウンターに応じた回復、手動の操作(復活を含む)をすべて持つ。
配信に映る表示は、OBS 側の UI `DeadAir`(`src/ui/game/DeadAir/`)が持つ。**UI は表示専用**で、ゲームを進めない。
画面のキーは `deadAir`。置き場所は `src/console/control/DeadAir/`。

## 表記

- **【決定】**: 方針として決まっていること。
- **【暫定】**: 仮に採用した案。異論があれば変える。
- **【保留】**: 実装時に改めて検討する。
- 「Amidakuji に準拠」とあるものは、`../Amidakuji/SPEC.md` の同名の節と同じ。「OshikuraChain に準拠」は `../../game/OshikuraChain/` の実装と同じ。

## 背景

- 試作は、generator 単体(OBS 側)でゲームを進めていた。ゲームオーバーから戻す操作がなく、OBS の対話モードで操作するのも使いづらいため、失敗とした。
- 作り直しは、Amidakuji と同じ「**console が状態を持ち、共有ステート(live-state)で UI へ預ける**」形にする。【決定】
- 本家(OmikujiBotV3)は変更しない。viewer / upVote / follower / reaction は、本家の既存の購読(`ServiceMetaWatcher` / `GetReactions`、OneSDK の WebSocket)を import して、console が直接受け取る。【決定】

## 概要

- 配信者が、配信中に出す**サバイバルタイマー**。残り時間が 0 になるとミスでライフが 1 減り、ライフが 0 でゲームオーバーになる。【決定】
- カウンター(視聴者数・高評価・フォロワー・リアクション)が増えると、残り時間やライフが回復する(自動ルール)。【決定】
- 配信者は、カウンターを見ながら、**時間・ライフを手動で足せる**。ゲームオーバーからの**復活**もできる。【決定】
- 変数カウンター(評価ブロックの変数)は扱わない。必要なら、配信者がカウンターを見て手動で操作する。【決定】
- 状態は、画面(composable)が持ち、保存はしない(Amidakuji に準拠)。保存するのは**設定(ルール)だけ**。【決定】
- 起動方式は**別ウィンドウ**。embedded だと、タブを切り替えるたびに画面が破棄され、進行中のタイマーが消えるため。【決定】

## 担当の分け方

| 担当       | 内容                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------- |
| console    | ルール設定、タイマーの進行、カウンターの購読、自動ルール、手動操作、共有ステートへの送信 |
| UI(OBS 側) | 共有ステートを読み、残り時間だけ手元で補間して表示する。ゲームは進めない                 |
| editor     | 表示の設定(`component`・`obstacle`)とプレビュー                                          |

- `DeadAirSchema`(editor のデータ)は、**表示設定だけ**にする(`component`・`obstacle`)。ルール系は、console の設定(`DeadAirConfigSchema`)へ移す。【決定】
- generator で表示する UI の設定は、editor で行う。【決定】

## フェーズ

console の状態は、4つ。

| phase      | 意味                               | タイマー |
| ---------- | ---------------------------------- | -------- |
| `ready`    | 開始前。満タンの時間・ライフを表示 | 止まる   |
| `running`  | 進行中                             | 進む     |
| `paused`   | 一時停止                           | 止まる   |
| `gameOver` | ライフ 0                           | 止まる   |

- 既存の表示コンポーネントは、`running` / `gameOver` の2値の `phase` を受け取る。UI は、`ready` と `paused` を `running`(時間が止まった状態)として渡す。型は `DeadAirDisplayPhase`(`DeadAirState.ts`)。components は、この型の import 元だけが変わる。【決定】

## 操作

| 操作             | できるフェーズ       | 動作                                                                                                                                      |
| ---------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 開始             | `ready`              | `running` にする。この時点のカウンター値を基準にする                                                                                      |
| 一時停止 / 再開  | `running` / `paused` | タイマーを止める / 進める。停止中のカウンターの増加は、回復に数えない(捨てる)【暫定】                                                     |
| 復活             | `gameOver`           | ライフ `n`(1 〜 初期ライフ。既定は初期ライフ)・残り時間は満タンで、`running` に戻る                                                       |
| ミス             | `running` / `paused` | 残り時間が 0 になったときと同じ処理(ライフ -1、時間は満タン、ボーナスは 0)。ライフが 0 なら `gameOver`                                    |
| ライフ +1        | `running` / `paused` | 初期ライフを上限に増やす                                                                                                                  |
| 時間 +1分 / -1分 | `running` / `paused` | +は、自動ルールの「時間回復」と同じ処理(上限を超えた分は、ボーナスが有効なら貯める)。-は、残り 1 秒を下回らない(失うときは「ミス」を使う) |
| 最初から         | 常に                 | 状態を `ready` に戻す(確認ボタン付き。誤操作を防ぐ)。設定はそのまま                                                                       |
| 倍速             | `running`            | 1 / 2 / 3 倍。ペナルティで加速させる用途【保留】                                                                                          |

## ルールと設定

設定は console で編集し、`gameConfigApi` に保存する(キー `deadAir`、サーバーの `game-configs/deadAir.json`)。読み込み・保存の扱い(`draft`・`commit`・オフライン・読み込み/保存エラーの表示)は、OshikuraChain の `useOshikuraChainConfig` に準拠する。【決定】

`DeadAirConfigSchema`(console の `scripts/deadAirConfig.ts`):

| 項目                 | 内容                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `initialMinutes`     | 残り時間の初期値(分)。1〜60、既定 5                                                               |
| `initialLives`       | ライフの初期値。3〜10、既定 3                                                                     |
| `bonusEnabled`       | 時間が上限を超えた分をボーナスとして貯め、満タンでライフ +1(上限は初期ライフ)                     |
| `eventRules`         | 自動ルールの配列。`counterKey` / `effect`(`timer` or `life`)/ `value`(1〜10)/ `threshold`(1 以上) |
| `optionalCounterKey` | 表示だけするカウンター(`null` で非表示)                                                           |

- `counterKey` と `optionalCounterKey` に選べるのは、**`viewer` / `upVote` / `follower` / `reaction`** の4つだけ(`DEAD_AIR_COUNTER_KEYS`)。【決定】
- 保存データに知らないキーが入っていたら、そのルールは捨てる(読み込み時に警告を出す)。
- 設定は、`ready` のときだけ編集できる(進行中に、ルールが変わらないようにする)。【暫定】
- 自動ルールの意味: カウンターが、**開始時点の値から** `threshold` 増えるたびに、`effect` を `value` ぶん適用する(generator 版の「閾値の倍数をまたいだら」とは違い、基準値からの増加で数える)。

## カウンター

console が、本家の既存の購読を import して直接受け取る(本家は変更しない)。

| キー                             | 取得元                                                                                                                                                                     | 値の扱い                                                           |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `viewer` / `upVote` / `follower` | `ServiceMetaWatcher.fetchMeta`(OneSDK の WebSocket)。generator の `MetaStateService` と同じ正規化(配信中の先頭サービスを使う。`follower` は `subscriberCount ?? follower`) | **開始以降の最大値(ピーク)**の増加分を、ルールの対象にする【暫定】 |
| `reaction`                       | `GetReactions`。届いた増分を、generator の `ReactionStatsManager.record` と同じく足し込む(全種類の合計)                                                                    | 累計の増加分(「最初から」で 0 に戻す)                              |

- **ピーク基準にする理由**: 増減する値(viewer・upVote)は、閾値の境目をまたいで揺れるたびに効果が発動してしまう。generator 版の判定(`floor(curr/threshold) - floor(prev/threshold)`)にある欠陥。ピークは下がらないので、一度発動した閾値は、再び発動しない。【暫定】
- 基準値は、**開始を押した時点の値**。それ以前の視聴者数は、増加に数えない。
- 一時停止中・ゲームオーバー中は、効果を適用しない。基準値(ピーク・累計)は更新し続ける(再開後に、停止中の増加で一気に回復しない)。【暫定】
- メタを 1 回も受け取っていない間は、自動ルールを止め、「カウンターを取得できていません」と表示する。手動操作は、そのまま使える。接続に失敗したときも、同じ。
- コンソール画面に、4つのカウンターの現在値を表示する(配信者が見て、手動で操作できるように)。
- reaction の購読は、同時に1つだけ(`GetReactions` の仕様)。console は別ウィンドウなので、generator とは競合しない。

## 進行(タイマー)

- 経過時間は、前回の tick からの**実時間**で進める(間引かれても、ずれない)。tick の間隔は 250ms。【暫定】
- 実時間 × 倍速 を、残り時間から引く。0 以下になったら、ミス(ライフ -1、時間は満タン、ボーナスは 0)。ライフが 0 なら `gameOver`。
- 長く止まったあとの tick でも、ミスは 1 回で止める(続けて何回もライフが減らないようにする)。
- ライフの上限は、初期ライフ。ボーナスは、満タン(= 初期の残り時間と同じ量)で、ライフ +1。
- 進行の本体は、純粋関数(`scripts/deadAirEngine.ts`)にして、タイマーと購読は composable に分ける。

## 共有ステート(console → UI)

console は、状態を、汎用の共有ステート API(`liveStateApi`。`development/architecture/Server.md` を参照)へ、キー `deadAir` で預ける。UI は、同じキーを読むだけ。書き込みは console のみ。型は `src/types/ui/game/DeadAirState.ts` に置き、console と UI が共有する。

`DeadAirStateSchema`:

| 項目                             | 内容                                                            |
| -------------------------------- | --------------------------------------------------------------- |
| `v`                              | バージョン(UI は、知らない版を静かに無視する)                   |
| `sessionId`                      | 「最初から」のたびに新しくなる                                  |
| `seq`                            | 送信のたびに +1 する連番(UI が、更新の有無と途絶を検出するため) |
| `phase`                          | `ready` / `running` / `paused` / `gameOver`                     |
| `remainSeconds`                  | 送信時点の残り時間(秒)                                          |
| `speed`                          | 倍速                                                            |
| `lives` / `initialLives`         | 現在のライフと、初期ライフ                                      |
| `bonusEnabled` / `bonusFraction` | ボーナスの有効 / 0〜1 の貯まり具合                              |
| `optional`                       | `{ label, value }` または `null`(表示だけのカウンター)          |

- **送るタイミング**: 状態が変わったとき(フェーズ・ライフ・時間加算・倍速・ボーナス)と、**約 5 秒ごとのハートビート**(`seq` だけ進める)。毎秒は送らない。【暫定】
- **UI の補間**: `running` のとき、`remainSeconds` を受け取った時刻から、手元の実時間 × `speed` ぶん引いて表示する(時計のずれに左右されない)。警告・危険の判定(30 秒以下・10 秒以下)も、補間した値で行う。UI が共有ステートを読む間隔(約 1 秒)ぶん、変化の表示が遅れる。【決定】
- **途絶**: 新しい値を一定時間(15 秒)受け取らなければ、補間を止める。止まるのは、最後の受信から 15 秒ぶん進んだ値(console が閉じられたときに、タイマーが暴走しないように)。【暫定】
- **state がない間**(console が一度も開かれていない): 表示しない。
- 送信に失敗したときは、console の上部に「OBS への送信に失敗」と表示する(Amidakuji に準拠)。サーバーを再起動すると、預けた値は消える(次の送信で、最新の状態が送られる)。
- 共有ステートの上限(64KB)に、十分収まる大きさ(固定長の項目だけ)。

## 画面の構成

- 上部の行: フェーズ・送信エラー・カウンターの取得状態。
- 左: 状態(残り時間・ライフ・ボーナスの表示)と、操作ボタン(開始 / 一時停止 / 復活 / ミス / ライフ +1 / 時間 ±1分 / 最初から)。
- 右: カウンターの現在値(4種)と、設定(ルール)。進行中は、設定を触れない状態にする。
- 文言は OshikuraChain と同じ方式(i18n)。`src/i18n/console/{ja,en}/deadAir.ts` に置く(英訳は生成 AI によるもの)。【決定】

## OBS 側の UI(`src/ui/game/DeadAir/`)の変更

- `DeadAir.vue` は、`useLiveState` で共有ステートを読み、補間した値を `DeadAirSelector` に渡すだけ。`useStreamCounters` と `useAppStore` のカウンター・メタの利用はやめる(表示設定の `component` / `obstacle` と、フォントは、これまでどおり `useAppStore` から読む)。
- `DeadAirSelector.vue` の props を変える: `settings`(`component` と `obstacle` だけ)に加えて、`bonusEnabled` と `optionalLabel` を別の props で受け取る。**`components/` 配下の表示コンポーネントは変更しない**(受け取る props は、今と同じ)。
- `useDeadAirLogic.ts` は廃止する。`collectDeadAirCounterKeys` / `toDeadAirVariableLabelMap` も、変数カウンターをやめるので不要。表示用の型・定数・関数(`DeadAirDisplayPhase`・`formatDeadAirTime`・警告の境目)は、console と UI が共有するため `DeadAirState.ts` へ移す。
- 表示値の組み立ては、純粋関数 `composables/deadAirView.ts`(テストあり)と、補間つきの `useDeadAirView.ts` に分ける。

## editor の変更

- `DeadAirEditor.vue` は、表示設定(表示コンポーネントの選択・背景色)と、プレビューだけにする。ルール系の入力欄と、カウンターキーの候補(`datalist`)は、削除する。
- プレビューは、本番と同じロジックを動かすのをやめ、**状態を直接動かす操作式**にする(残り時間・ライフ・ボーナス・表示カウンターの有無。ライフ 0 でゲームオーバー)。本番と同じ `toDeadAirView` を通すので、警告・危険・ゲームオーバーの見た目を、そのまま確認できる。【決定】
- 編集画面には、ルールと操作がコンソールにある旨を、1 行で案内する。
- `DeadAirSchema`(`src/types/ui/game/DeadAirSchema.ts`)は、`component` と `obstacle` だけにする。`DEAD_AIR_BUILTIN_COUNTER_KEYS` と `DeadAirEventRuleSchema` は、console 側(`DEAD_AIR_COUNTER_KEYS` と `DeadAirConfigSchema`)へ移す。α 版なので、保存済みの旧データのマイグレーションはしない(知らない項目は、スキーマが無視する)。

## 画面の登録

- `definition.ts`(`defineConsoleView`)に、key・loader・meta を 1 つにまとめる。
- `key: 'deadAir'`、`category: 'control'`、`launch: 'window'`、`icon: 'Bomb'`(既存の UI と同じ)。`windowSize` は実機で調整【保留】。
- `definition.ts` は、`src/register/devManifest.ts` の `devConsoleViews` に足す。

## 構成

```
DeadAir/
├─ DeadAir.vue              組み立てと provide だけ
├─ SPEC.md                  この仕様
├─ definition.ts
├─ components/
│  ├─ DeadAirStatusBar.vue     フェーズ・接続・送信エラーの表示
│  ├─ DeadAirStatusPanel.vue   状態の表示 (残り時間・ライフ・ボーナス)
│  ├─ DeadAirControls.vue      操作ボタン
│  ├─ DeadAirCounters.vue      カウンターの現在値と取得状態
│  └─ setup/DeadAirSettings.vue  ルールの設定
├─ composables/
│  ├─ useDeadAir.ts            状態・操作・タイマー・自動ルール
│  ├─ useDeadAirCounters.ts    ServiceMetaWatcher / GetReactions の購読
│  ├─ useDeadAirConfig.ts      設定の読み込み・編集・保存 (gameConfigApi)
│  ├─ useDeadAirSync.ts        共有ステートへの送信 (変化時 + ハートビート)
│  └─ useDeadAirContext.ts     状態を作り、子へ provide / inject で渡す
└─ scripts/                 純粋関数 (テストあり)
   ├─ deadAirConstants.ts   DEAD_AIR_COUNTER_KEYS / tick 間隔 / ハートビート間隔 / 範囲
   ├─ deadAirConfig.ts      ルール設定の型・既定値・読み込み時の検証
   ├─ deadAirEngine.ts      tick・ミス・時間加算(ボーナス)・ライフ・復活
   ├─ counterRules.ts       基準からの増加 (ピーク) から、ルールの発動回数を出す
   └─ state.ts              共有ステートの値の組み立て

src/types/ui/game/DeadAirState.ts   共有ステートのキー・スキーマ、表示まわりの共有定数・関数
src/ui/game/DeadAir/composables/    deadAirView.ts (表示値の組み立て) / useDeadAirView.ts (補間)
```

## 手本にするとき

- 流用する形: console が状態を持ち、共有ステートで UI へ渡す分担。`components/` `composables/` `scripts/`(純粋関数とテスト)の分け方。
- この機能だけの事情: ライフ・タイマーのルール、配信カウンターの購読とピーク基準、旧 generator 版からの移行。

## テスト

純粋関数(`scripts/`)に、テストを書く。

- 進行: tick で時間が減る。倍速が効く。0 でミス(ライフ -1、時間は満タン、ボーナス 0)。ライフ 0 で `gameOver`。長い経過でも、ミスは 1 回。
- 復活・手動操作: `gameOver` から復活できる。ライフの上限・時間の下限(1 秒)・ボーナスの繰り上がり。
- カウンターのルール: ピーク基準で、揺れても二重に発動しない。累計は、増加分だけ発動する。基準値は開始時点。停止中の増加は数えない。複数回分の発動(`threshold` を何回またいだか)。
- 設定: 知らない `counterKey` のルールを捨てる。範囲外の値を丸める。
- 共有ステートの値: スキーマを満たす。`seq` が増える。

## 未確定事項

| 項目                                                       | 状態                                                                   |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| 配置(カテゴリ・起動方式)                                   | 決定(`control` + `window`)                                             |
| 変数カウンター                                             | 決定(扱わない。手動で操作)                                             |
| 設定の置き場所                                             | 決定(ルールは console、表示設定は editor)                              |
| viewer / upVote / follower のピーク基準                    | 暫定(要確認)                                                           |
| 一時停止中のカウンター増加を捨てる                         | 暫定                                                                   |
| 設定を `ready` のときだけ編集可にする                      | 暫定                                                                   |
| ハートビート間隔(5 秒)・途絶の判定(15 秒)                  | 暫定(使って調整)                                                       |
| 倍速の操作                                                 | 保留                                                                   |
| console のリロードで、進行中の状態が消える                 | 保留(Amidakuji と同じ。配信中のリロード対策は、実機で様子を見て決める) |
| console ウィンドウを隠したときの、ブラウザのタイマー間引き | 保留(実機で確認。配信中は、ウィンドウを隠さない運用が前提)             |
| プレビューの操作内容                                       | 決定(操作式)                                                           |
| ウィンドウサイズ・効果音                                   | 保留(サイズは 720×760 で仮置き)                                        |
