# Product 登録の仕組み

## 役割

Product の UI、ゲームスクリプト、Console 画面、レイアウト、翻訳などを、本家の共通基盤へ接続する登録処理を説明します。

Product は本家の登録 API を利用し、Product 固有の定義を追加します。共通 Registry や登録関数そのものは本家側にあります。

配布ビルドではコード分割を行わないため、Generator 用エントリーポイントから Editor の loader を import しない構成にします。Runtime と Editor を分ける場合は `defineUiRuntime()` / `withUiEditor()` を利用します。

## 登録入口

`src/register/registerPrivate.ts` の `registerAllPrivate()` は、開発時に本家と Product の機能をまとめて起動する入口です。Product の定義は `src/register/devManifest.ts` に集約し、`registerForEditor()` で登録します。翻訳を Editor・Console の登録より先に追加し、Console 画面は Manifest と分けて登録します。

配布パッケージは全部入り登録を使わず、各パッケージの Manifest に必要なレイアウトとゲームスクリプトだけを列挙します。

- `main.ts`: `startGenerator(manifest, App)`
- `editor.ts`: 翻訳を追加してから `startEditor(manifest, EditorApp)`
- `console.ts`: `startConsole(views, LiveConsole)`

## UI

- 定義関数: 本家の `defineUi`（Runtime / Editor 分離時は `defineUiRuntime()` / `withUiEditor()`）
- 定義一覧: `src/register/productEditorAttachments.ts` の添付表(Product 固有 UI)。Manifest の UI から `resolveManifestEditors()` が導出する
- 登録関数: 本家の `registerForEditor()` / `startEditor()`

UI は `definition.ts` に定義します。Product 固有の UI は `productEditorAttachments.ts` にも追加します。`editor.ts` と `register.test.ts` は、使うレイアウトに `@product/ui` の UI がある場合、このファイルを import します。配布 Generator が Editor の loader を同梱しないよう、必要に応じて Runtime と Editor を `defineUiRuntime()` / `withUiEditor()` で分離します。レイアウトが使う Runtime 定義は各 Manifest のレイアウトから登録されます。

## レイアウトの定義

レイアウトは `src/layout/<common|YYYY-QN>/<名前>.layout.ts` に、1 ファイル 1 レイアウトで `defineLayout()` を書きます（`key` / `loader` / `uis`）。`key` が保存データの `ui.layout` の値です。

1 ファイル 1 レイアウトにするのは、配布ビルドがコード分割をしないためです。複数のレイアウトを 1 ファイルにまとめると、使わないレイアウトの loader まで他のパッケージに同梱されます。

- 同じ UI は、どのレイアウトでも同じ Runtime 定義オブジェクトを使います。同じ kind で別のオブジェクトを渡すと、登録時に例外になります。
- UI の表示セットだけを絞りたいときは、本体のレイアウト定義を spread し、`uis` の Runtime の `registerComponents` を差し替えます（Product の `src/layout/common/kujibikiPanelVariant.ts` が例です）。

## ゲームスクリプト

- 定義関数: 本家の `defineGameScript`
- 定義一覧: `devManifest.ts` の `privateGames`
- 登録関数: 本家の `registerGameScriptDefinitions`

スクリプトの実装・meta と定義を作成し、キー、loader、Editor 用 meta、アイコンなどを `defineGameScript()` で定義して `privateGames` に追加します。

パッケージは Manifest の `games` に使うものを並べます。Product の開発用全部入り Manifest は `src/register/devManifest.ts` に定義します。

## Console 画面

- 定義関数: 本家の `defineConsoleView`
- 登録関数: 本家の `registerConsoleViewDefinitions`

画面の実装と `definition.ts` を作成し、`defineConsoleView()` でキー、loader、表示メタ情報を定義します。配布パッケージでは `startConsole()` に渡した画面だけが登録され、配列順がタブの並び順になります。

`registerConsoleViewDefinitions()` や `startConsole()` に渡した画面だけが Registry に登録されます。Console 画面は Generator の Manifest には含めません。Manifest を import する `main.ts` に Console のコードが同梱されるのを防ぐため、`console.ts` から `startConsole([...画面], App)` で別に渡します。

## 全部入りの定義

- 本家: `src/register/manifest/coreManifest.ts` が `coreManifest`・`coreEditors`・`coreConsoleViews` を持ちます。全部入りエディター（`src/main.ts`）と LiveConsole（`src/console/main.ts`）が使います。
- Product: `src/register/devManifest.ts` が本体と Product を合わせた全部入りを持ち、`registerAllPrivate()` が使います。全 UI を並べる開発用レイアウト `sesupinTest` もここにあります。

配布パッケージは、全部入りの定義を import しません。import すると全部同梱されます。

## ビルドツール用の静的な対応表

ビルド時に余計な UI 設定を除く処理（`pruneUnusedUiSettings`）は、Node で動くため Registry を import できません。本体 3 レイアウトの対応表を、`src/ui/uiLayoutMap.ts` の静的な `uiLayoutMap` として別に持っています。`coreManifest.test.ts` が、導出した対応表との一致を検査します。

実行時（エディター・Generator）は、Manifest から導出した対応表（`getLayoutUis()`）を使います。

## 新しいパッケージを作るとき

1. 使うレイアウトを決めます。既存で足りなければ `src/layout/<common|YYYY-QN>/<名前>.layout.ts` を追加します。
2. `packages/<category>/<名前>/manifest.ts` に `defineManifest({ layouts, games, componentSets })` を書きます。
3. `main.ts` は `startGenerator(manifest, App)`、`editor.ts` は必要な翻訳を追加してから `startEditor(manifest, EditorApp)`、`console.ts` は `startConsole(views, LiveConsole)` を呼びます。
4. Editor 定義は Manifest から導出されます。添付が足りないと `startEditor` が例外にします。
5. `register.test.ts` で、エディター定義の過不足と登録の同期漏れを検査します。

## Server API

Product の Server API は別の入口 `server/registerPrivateRoutes.ts` から登録します。本家の `registerApiRoutes` を利用し、Product の API アクションとハンドラーを共通 Router に追加します。詳細は [Server](./Server.md) を参照してください。

## 本家側との接続

本家の開発用 Editor / Console 起動処理が Product の登録入口を読み込みます。また、本家の開発用 API 起動処理が Product の Server 登録関数を呼び出します。

このため、Product リポジトリだけを clone しても、登録・起動の全体像は確認できません。本家側の呼び出し元と alias 設定も併せて確認してください。

## 登録漏れの確認

本家側には登録の整合性を確認するテストがあります。Product の登録内容を変更した場合は、本家側の Product 登録テストも含めて実行してください。

```bash
npx vitest run products/src/register
```

実行場所は本家リポジトリのルートです。テスト対象のパスは、本家内に Product サブモジュールが `products/` として配置されていることを前提とします。
