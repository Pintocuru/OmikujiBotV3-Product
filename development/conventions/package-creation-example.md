## 記入例：CookieCounterPetit

GitHub 連携ツールで Pintocuru/OmikujiBotV3-Product を、ツール経由で読んでください。
development\conventions\package-creation-request.md に従って、以下の条件で packages 等にデータを作成してください。

- パッケージ名：`CookieCounterPetit`
- 配置先：`packages/common/`
- パッケージの種別：通常（Generatorあり）
- `packages/index.ts` への登録：有効化する
- 用途・目的：カウンターが正常に稼働するかの動作確認にも使える、シンプルなパッケージ
- build.ts：
  - タイトル：`CookieCounter Petit`
  - 説明文：`CookieCounter の mini コンポーネントを使用する、カウンター動作確認用のシンプルなパッケージ`
  - タグ：`CookieCounter`、`カウンター`、`動作確認`
  - BOOTH ID：空文字にすること
  - ライセンス表記：`利用規約に準拠`
  - バリエーション：`''` の1つだけ。`withEditor: true`、Consoleなし、JSONはデフォルト、追加ファイルは[]とすること。
- manifest.ts：
  - レイアウト：`cookieCounterPetitLayout`（新規作成）
  - ゲーム：なし
  - コンポーネントセット：`{ cookieCounter: ['mini'] }`
- レイアウト：新規作成
  - 定義：`src/layout/cookieCounterPetit.layout.ts`（key：`cookieCounterPetit`、UIは `cookieCounterUi` のみ）
  - 画面：`src/layout/common/CookieCounterPetit.vue`（`LayoutPosition` の中に `CookieCounter` のみを配置）
- 使用するUI：既存の `CookieCounter`
- データ（プリセットJSON）：`server/presets/CookieCounterPetit.json` を使用（デフォルトの `${key}.json` 解決に任せる）
- Editor対応：必要
- Console対応：不要
