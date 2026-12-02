# Product 登録の仕組み

## 役割

Product の UI、ゲームスクリプト、Console 画面、レイアウト、翻訳などを、本家の共通基盤へ接続する登録処理を説明します。

Product は本家の登録 API を利用し、Product 固有の定義を追加します。共通 Registry や登録関数そのものは本家側にあります。

配布ビルドではコード分割を行わないため、Generator 用エントリーポイントから Editor の loader を import しない構成にします。Runtime と Editor を分ける場合は `defineUiRuntime()` / `withUiEditor()` を利用します。

## 登録入口

`src/register/registerPrivate.ts` の `registerAllPrivate()` が Product の登録入口です。現在の処理順は次のとおりです。

1. 本家の `registerAll()` を呼ぶ。
2. 本家の `registerAllConsoleViews()` を呼ぶ。
3. Product の Editor 向け翻訳と Console 向け翻訳を追加する（UI 登録より先に `addMessages(...)` を呼ぶ）。
4. Product の UI レイアウト対応表を登録する。
5. Product の UI 定義を登録する。
6. Product のゲームスクリプト定義を登録する。
7. Product の Console 画面定義を登録する。
8. Product のレイアウト loader を登録する。

登録対象は同ファイル内の配列・オブジェクトに集約されています。

## UI

- 定義関数: 本家の `defineUi`（Runtime / Editor 分離時は `defineUiRuntime()` / `withUiEditor()`）
- 定義一覧: `uiDefinitions`
- 登録関数: 本家の `registerUiDefinitions`
- レイアウト対応表: `src/ui/uiLayoutMap.ts`
- レイアウト loader: `privateLayoutLoaders`

UI は `definition.ts` に Runtime と Editor の情報を定義し、`uiDefinitions` に追加します。レイアウトを使う場合は対応表と loader も更新します。

## レイアウトの定義

レイアウトは `src/layout/<名前>.layout.ts` に、1 ファイル 1 レイアウトで `defineLayout()` を書きます（`key` / `loader` / `uis`）。`key` が保存データの `ui.layout` の値です。

1 ファイル 1 レイアウトにするのは、配布ビルドがコード分割をしないためです。複数のレイアウトを 1 ファイルにまとめると、使わないレイアウトの loader まで他のパッケージに同梱されます。

- 同じ UI は、どのレイアウトでも同じ Runtime 定義オブジェクトを使います。同じ kind で別のオブジェクトを渡すと、登録時に例外になります。
- UI の表示セットだけを絞りたいときは、本体のレイアウト定義を spread し、`uis` の Runtime の `registerComponents` を差し替えます（Product の `src/layout/kujibikiPanelVariant.ts` が例です）。

## ゲームスクリプト

- 定義関数: 本家の `defineGameScript`
- 定義一覧: `gameScriptDefinitions`
- 登録関数: 本家の `registerGameScriptDefinitions`

スクリプトの実装・meta と定義を作成し、キー、loader、Editor 用 meta、アイコンなどを `defineGameScript()` で定義して `gameScriptDefinitions` に追加します。

パッケージは Manifest の `games` に使うものを並べます。本家の標準スクリプトは `src/register/coreManifest.ts` の `coreManifest.games` にまとめており、Product 固有スクリプトは Product 側の `devManifest.ts` などで管理します。

## Console 画面

- 定義関数: 本家の `defineConsoleView`
- 定義一覧: `consoleViewDefinitions`
- 登録関数: 本家の `registerConsoleViewDefinitions`

画面の実装と `definition.ts` を作成し、`defineConsoleView()` でキー、loader、表示メタ情報を定義して `consoleViewDefinitions` に追加します。配列順がタブの並び順に関係するため、追加位置にも注意します。

`registerConsoleViewDefinitions()` や `startConsole()` に渡した画面だけが Registry に登録されます。Console 画面は Generator の Manifest には含めません。Manifest を import する `main.ts` に Console のコードが同梱されるのを防ぐため、`console.ts` から `startConsole([...画面], App)` で別に渡します。

## 全部入りの定義

- 本家: `src/register/coreManifest.ts` が `coreManifest`・`coreEditors`・`coreConsoleViews` を持ちます。全部入りエディター（`src/main.ts`）と LiveConsole（`src/console/main.ts`）が使います。
- Product: `src/register/devManifest.ts` が本体と Product を合わせた全部入りを持ち、`registerAllPrivate()` が使います。全 UI を並べる開発用レイアウト `sesupinTest` もここにあります。

配布パッケージは、全部入りの定義を import しません。import すると全部同梱されます。

## ビルドツール用の静的な対応表

ビルド時に余計な UI 設定を除く処理（`pruneUnusedUiSettings`）は、Node で動くため Registry を import できません。本体 3 レイアウトの対応表を、`src/ui/uiLayoutMap.ts` の静的な `uiLayoutMap` として別に持っています。`coreManifest.test.ts` が、導出した対応表との一致を検査します。

実行時（エディター・Generator）は、Manifest から導出した対応表（`getLayoutUis()`）を使います。

## 新しいパッケージを作るとき

1. 使うレイアウトを決めます。既存で足りなければ `src/layout/<名前>.layout.ts` を追加します。
2. `packages/<名前>/manifest.ts` に `defineManifest({ layouts, games })` を書きます。
3. `main.ts` は `startGenerator(manifest, App)`、`editor.ts` は `startEditor(manifest, [Editor 定義], EditorApp)`、`console.ts` は `startConsole([画面], App)` を書きます。
4. Editor 定義は、レイアウトが使う UI と過不足なく揃えます。ずれると `startEditor` が不足と過剰を示して例外にします。
5. `register.test.ts` で、エディター定義の過不足と登録の同期漏れを検査します。
6. Product の場合は、UI の登録より先に翻訳追加（`addMessages` 相当）を呼びます。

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
