# EternalDoor(エターナルドアダッシュ)仕様書

配信画面の UI(`kind: 'eternalDoor'`)。視聴者のリアクションとコメントでキャラクターを動かし、毎回ランダムに 1 枚だけ「ハズレ」になる 3 枚のドアのうち、ハズレ以外を選び続けるゲーム。ハズレに当たるとゲームオーバー。

## 1. ゲームルール

### 1.1 基本
- レーンは 3 本(上から 0・1・2)。各レーンの先に 1 枚ずつ、計 3 枚のドアが来る。
- ドア 1 組につき、ハズレは 1 枚(ランダム)。残り 2 枚は安全。
- ドアは 20 秒かけて近づき、最後の 0.5 秒だけ画面右端から現れる。
- 20 秒経った時点でキャラクターのいるレーンのドアが当たる。安全なら突破(+1)、ハズレならゲームオーバー。
- 突破しても次のドアは同じレーンから始まり、速くならない。何枚突破しても難易度は変わらない。

### 1.2 リアクション・コメントの効果
リアクションまたはコメントが来るたび、プレイ中(`running`)のみ、次の 2 つが起きる。カウントダウン中・ゲームオーバー中は何も起きない。

| 効果 | 内容 |
| --- | --- |
| レーン移動 | 下へ 1 つ進む。一番下の次は一番上へ戻る(0→1→2→0)。クールダウン 1 秒の間は動かない |
| ヒント | 「光るレーン」を 3 秒間表示する(押下のたびに 3 秒へ延長) |

- 1 回の通知(複数リアクションの集約、または同時に届いた複数コメント)につき、レーン移動は最大 1 回。
- コメントは内容を問わずすべて対象にする。YouTube のスマートフォン視聴者がリアクションを送れない場合の代替入力。
- ヒントのレーンは、ドア 1 組ごとに最初に決まる(乱数 1 回)。安全な 2 レーンのうち 1 つで、ハズレのレーンは絶対に光らない。光が消えたあとに押しても同じレーンが光る。もう 1 つの安全レーンは光らない。
- 突破した時点で、ヒントは消え、次のドア組の抽選に入る。

### 1.3 状態遷移
```
countdown (3 → 2 → 1 → GO!、各 0.5 秒)
   ↓
running (ドア 20 秒 → 判定 → 突破なら次のドア組で running を続ける)
   ↓ ハズレ
gameOver (5 秒) → 自動で再開 → countdown(突破数 0、レーンは真ん中 = 1)
```
- 最初のカウントダウンは、画面に出た最初の瞬間に始まる(§6.3)。
- 突破数が 0 のゲームオーバーも、1 ゲームとして記録する。

### 1.4 固定値(設定にはしない)
`scripts/eternalDoorConstants.ts`

| 名前 | 値 | 意味 |
| --- | --- | --- |
| `DOOR_SECONDS` | 20 | ドア 1 組に着くまでの秒数 |
| `DOOR_VISIBLE_SECONDS` | 0.5 | ドアが見えている秒数(`DOOR_SECONDS` の最後) |
| `MOVE_COOLDOWN_SECONDS` | 1 | レーン移動のクールダウン |
| `HINT_SECONDS` | 3 | ヒントの表示秒数 |
| `RESTART_SECONDS` | 5 | ゲームオーバーから再開まで |
| `COUNTDOWN_STEP_SECONDS` | 0.5 | カウントダウン 1 ステップ |
| `START_LANE` | 1 | 開始・再開時のレーン |
| `LANE_COUNT` | 3(`ETERNAL_DOOR_SLOT_COUNT - 1`) | レーン数 |

## 2. 設定(`EternalDoorSchema`)
`src/types/ui/game/EternalDoorSchema.ts`。範囲・初期値の正はこのスキーマ。不正値は `.catch` で初期値へ戻る。

| 項目 | 型・範囲 | 初期値 | 内容 |
| --- | --- | --- | --- |
| `characters` | 最大 4 枠(`ETERNAL_DOOR_SLOT_COUNT`) | `[]` | 1 枠目 = 走るキャラクター / 2〜4 枠目 = ドアの画像 |
| `size` | 48〜128 | 64 | プレイヤーとドアの共通サイズ(内部解像度ベース) |
| `revealByDesign` | boolean | false | ドアのデザインで当落を見分けられるようにする |
| `background` | 6 種(§4.1) | `stadium` | 開始時の背景 |
| `changeBackgroundOnGameOver` | boolean | false | 再開ごとに背景を変える |
| `successSoundPath` / `failureSoundPath` | mp3 のパス | `''` | 成功・失敗のとき、既定音に加えて鳴らす音(空なら既定音のみ) |

## 3. キャラクター・ドアの画像

### 3.1 枠の使い分け
- キャラクター(1 枠目): 画像がなければ、代わりの絵を出す。
- ドアの画像は 3 枠(設定の 2〜4 枚目 = 枠 0・1・2)。画像のない枠は、ドット絵のドアになる。

`scripts/eternalDoorSlots.ts`(`doorSlotOf`)

| `revealByDesign` | 割り当て |
| --- | --- |
| OFF | レーンの順(上から 枠 0・1・2)。見た目では当落が分からない |
| ON | 安全なドアは 枠 0・1(上の安全なドアが 枠 0)、ハズレは 枠 2 専用。安全なドアは、自分の枠に画像がなければ、もう一方の安全用の枠の画像を使う |

### 3.2 ドアのデザイン(ドット絵)
- OFF: 3 枚とも青。
- ON: 安全なドアは青、ハズレは赤。
- 画像のドアは、デザインではなく画像で見分ける(`revealByDesign` が ON のときの枠の割り当てで)。

### 3.3 サイズ
- 画像のドア・キャラクターは `size` 四方。
- ドット絵のドアは、基準サイズ(`DOOR_BASE_SIZE` = 44)に対する `size` の比で拡縮する。
- レーンの高さ(`LANE_HEIGHT` = 40)は固定。`size` が大きいと、隣のレーンに被って見える。これは仕様。

## 4. 表示

### 4.1 背景
`stadium`(競技場)/ `schoolSportsDay`(学校の運動会)/ `shoppingStreet`(商店街)/ `stationConcourse`(駅のコンコース)/ `shrineApproach`(神社の参道)/ `spaceStation`(宇宙ステーション)

- 背景・地面は左へ流れる(遠景ほどゆっくり)。ゲームオーバー中は止まる。
- `changeBackgroundOnGameOver` が ON のとき、再開ごとに、いまの背景以外からランダムに選ぶ(同じ背景は続かない)。これは実行中だけの状態で、設定の `background` は書き換えない。設定の `background`・`changeBackgroundOnGameOver` が変わったら、開始背景からやり直す。

### 4.2 層の構成
内部解像度 320×240(4:3)のドット絵を拡大して表示する。盤面は、はみ出さない最大の大きさで中央に置く。

1. 盤面 canvas(Excalibur): 背景・地面・ヒント・ドット絵のドア・破片・絵文字・フラッシュ
2. 画像のドア(DOM): 位置は盤面から毎フレーム受け取る(canvas に描くと、別オリジンの画像で描画が失敗するため)
3. キャラクター(DOM)
4. HUD(DOM): カウントダウン・通過表示・ゲームオーバー・進捗バー・突破数・最高記録・遊び方・直近の記録

1〜3 は画面揺れの対象。HUD は揺らさない。

### 4.3 演出
| きっかけ | 演出 |
| --- | --- |
| 突破 | ドアが砕ける破片(22 個)/ 画面揺れ / 残りの 2 枚は左へ流れ去る / 「突破!!」と累計枚数を 1.2 秒表示 |
| ハズレ | ドアが砕ける破片(8 個、白)/ 画面揺れ / 白いフラッシュ / GAME OVER とリザルト(突破数・最高記録)。ドアは跳ね返された位置で止まる |
| 新記録 | リザルトに NEW RECORD!! |
| リアクション | 絵文字を浮かべる(1 回につき最大 6 個。コメントでは浮かべない) |

### 4.4 文言
`scripts/eternalDoorText.ts` にまとめる(配信画面は翻訳辞書を持たない)。説明はなるべく Lucide のアイコンに任せ、文字は最小限にする。

## 5. 音
`composables/eternalDoorSound.ts`。読み込み・再生に失敗しても、ゲームは止めない。

| きっかけ | 音 |
| --- | --- |
| カウントダウン 3・2・1 | ビープ |
| カウントダウン GO! | GO 音 |
| レーン移動 | ジャンプ音 |
| 突破 | `explosion` + `successSoundPath` |
| ハズレ | `fail` + `failureSoundPath` |
| 新記録 | `core_more/applause.mp3`(`fail` は鳴らさない) |

## 6. 動作

### 6.1 リアクション・コメントの取得
- 配信画面: `GetReactions` を購読し、リアクションが来たら §1.2 を実行する。
- コメントは本体の `RecentCommentsManager.subscribeNew` で新着だけを受け取り、§1.2 を実行する。最初に読み込んだ履歴では動かさない。コメント購読は増やさない。
- 画面クリックも、リアクション(heart)として扱う(動作確認用)。
- エディターのプレビュー(`demo`): 購読せず、1.5〜4.5 秒ごとに疑似リアクションを送る。記録の保存・読み込みもしない。

### 6.2 時間の進み方
- ゲームは `requestAnimationFrame` で進む。1 フレームの最大は 0.25 秒(タブが止まっていた後などに、一度に進めない)。
- ゲームの時計(logic)と盤面の時計(Excalibur)は別で、盤面は溜まったイベントを受け取って演出する。

### 6.3 画面に出ている間だけ動かす
`IntersectionObserver` で画面に出ているかを判定する。出ていない間は、時計・疑似リアクション・音・盤面をすべて止める(再び出たら続きから)。最初に画面に出たとき、カウントダウンが始まる。

### 6.4 状態は保存しない
プレイ中の状態(突破数・進捗など)は保存しない。保存するのは、ゲームオーバーごとの記録だけ(§7)。

## 7. 記録(GameLog)
`composables/recordKeeper.ts` / `scripts/eternalDoorRecord.ts`

- 保存: ゲームオーバーごとに 1 件(score = 突破数、0 枚も保存)。キー `eternalDoor`、ユーザーは固定(誰が押したかは区別しない)。
- 読み込み: 画面を出したとき、過去の全配信から最高記録と直近 10 ゲームを読む。配信ファイルは 5 件ずつ並列で読む。
- 最高記録の表示は、読み込んだ値と、いまのプレイ中の突破数の大きいほう。
- 新記録の判定は、読み込み済みの最高記録を超えたとき。
- サーバーに接続できないときは、警告を 1 回だけ出して、ゲームはそのまま続ける。

## 8. ファイル構成
```
EternalDoor/
├─ definition.ts             登録(kind: eternalDoor)
├─ EternalDoor.vue           配信画面(設定を解決して Board へ渡す)
├─ editor/EternalDoorEditor.vue
├─ components/
│  ├─ EternalDoorBoard.vue   画面全体(配信・プレビュー共通)
│  ├─ EternalDoorCharacter.vue
│  ├─ EternalDoorHud.vue
│  └─ EternalDoorProgress.vue  進捗バー(毎フレーム変わるので分離)
├─ composables/
│  ├─ useEternalDoor.ts      ゲームを時計・リアクション・コメント・音・記録につなぐ
│  ├─ useEternalDoorStage.ts 盤面の生成・設定反映・画面に出ている間だけ動かす
│  ├─ eternalDoorSound.ts / recordKeeper.ts / useBoardFit.ts
├─ render/
│  ├─ EternalDoorStage.ts    Excalibur。演出(破片・絵文字・揺れ)とつなぎ役
│  ├─ DoorField.ts           ドア(位置・デザイン・画像の枠・描画)
│  ├─ BackgroundSelector.ts  背景の選択
│  ├─ backgrounds/           背景 6 種 / doorDesign.ts / drawScene.ts / effects.ts / screenShake.ts
└─ scripts/                  純粋な TypeScript(エンジン・定数・枠の割り当て・記録・文言・背景切り替え)
```

### 依存の向き
`scripts`(ゲームの規則。描画・音・保存は知らない)← `composables`(つなぐ)← `components`。`render` は `GameState` を読むだけで、ゲームには何も返さない。

### 設定を足すとき
スキーマ → エディター → `EternalDoor.vue` は `settings` を丸ごと渡しているので不要 → 盤面が使うなら `useEternalDoorStage` の `watch` と `EternalDoorStage` のセッター。

## 9. テスト
`scripts/eternalDoorEngine.test.ts`(進行・ヒント・枠の割り当て・背景切り替え)/ `scripts/eternalDoorRecord.test.ts` / `composables/eternalDoorSound.test.ts`。
Stage・DoorField・Vue コンポーネントは、テストなし。
