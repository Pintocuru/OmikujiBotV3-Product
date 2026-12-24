# UI / ゲームスクリプト / Console の追加・変更

## 進め方

1. 対象(変更)または手本(新規)の `SPEC.md` とコードを読む。
2. 「手本を使う」依頼では、下の「写すもの・写さないもの」を守る。
3. 仕様で決まっていないことが結果を左右する場合は、実装前に質問する。
4. 実装し、下の登録箇所を埋める。
5. `SPEC.md` を作る・更新する([spec-writing.md](./spec-writing.md))。
6. [AGENTS.md](../../AGENTS.md) の検証を行う。

## 手本を使って新規作成する

- **写す**: フォルダ構成、登録の形、データの流れ、テストの置き方。
- **写さない**: 手本固有のルール・文言・設定項目・素材・未決定事項・互換用の処理。
- kind / key / 型名 / i18n キー / 共有ステートのキーは、すべて新しい名前にする。
- 手本名で `grep -rn` し、見つかった箇所を登録先の確認表にする。置換し忘れがないか、最後にもう一度 grep する。
- 手本の `SPEC.md` と実装が違う場合は、実装を正として報告する。

指定がないときの手本:

| 種類 | 手本 |
| --- | --- |
| UI | `src/ui/bot/FlashBanner/` |
| ゲームスクリプト(UI と連携するツール) | `src/games/scripts/tool/SnipeTimer/` |
| Console(OBS の UI と連携) | `src/console/control/DeadAir/` と `src/ui/game/DeadAir/` |

## 登録箇所

`<cat>` は `bot` / `comment` / `counter` / `game` / `user`。該当しないものは省く。

### UI

| 場所 | 内容 |
| --- | --- |
| `src/ui/<cat>/<Name>/` | 本体、`definition.ts`、`components/<set>/register.ts`、`editor/`、`SPEC.md` |
| `src/types/ui/<cat>/` と `index.ts` | 設定スキーマ(zod) |
| `src/types/generator/scripts/BotMessageSlotMap.ts` | BOT メッセージを表示する場合の slots |
| `src/i18n/ui/{ja,en}/` と `index.ts` | エディターの文言、コンポーネント名 |
| `src/i18n/editor/{ja,en}/maps/UiMapMessages.ts` | UI 名 |
| `src/register/productEditorAttachments.ts` | エディターの添付 |
| `src/register/devManifest.ts` | `sesupinTestLayout` の `uis` と `componentSets` |
| `src/register/registerPrivate.test.ts` | 期待する一覧 |

配布する場合は、レイアウト(`src/layout/<common|YYYY-QN>/`)とパッケージも追加する。

### ゲームスクリプト

| 場所 | 内容 |
| --- | --- |
| `src/games/scripts/<game\|tool>/<Name>/` | `definition.ts` `meta.ts` `execute.ts`、テスト、`SPEC.md` |
| `src/i18n/editor/{ja,en}/maps/ScenarioMapMessages.ts` | 名前・入力欄の文言 |
| `src/register/devManifest.ts` | `privateGames` |
| `src/register/registerPrivate.test.ts` | 期待する一覧 |

### Console

| 場所 | 内容 |
| --- | --- |
| `src/console/<control\|game>/<Name>/` | `definition.ts`、`<Name>.vue`、`SPEC.md` |
| `src/i18n/console/{ja,en}/` と `index.ts` | 画面の文言、`consoleViews` の画面名 |
| `src/register/devManifest.ts` | `devConsoleViews`(順序がタブの順) |
| `src/register/registerPrivate.test.ts` | 期待する一覧 |

Console から OBS の UI へ値を渡すときは、専用 API を作らず共有ステートを使う([Server](../architecture/Server.md))。

## 既存機能の変更

- 保存データのスキーマ、slots、共有ステートの形を変える場合は、利用しているパッケージと `server/presets/` を確認し、影響を報告する。
- 本体の変更が必要な場合は、実装前に理由と対象を伝えて確認する。
