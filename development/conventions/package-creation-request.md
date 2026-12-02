# パッケージ新規作成依頼テンプレート（修正版）

`packages/` 配下に新しいパッケージを追加する際に使用する依頼書です。
配置先や実装内容はパッケージごとに異なるため、固定せず、依頼時に指定します。

> **このテンプレートの前提（実コードで確認済み）**
> 1つのパッケージは、最低でも次のセットで構成されます。
>
> - `packages/<category>/<PackageName>/` 配下：`build.ts` / `manifest.ts` / `main.ts`、対応に応じて `editor.ts` / `console.ts` / `register.test.ts`
> - `packages/index.ts` への登録（ビルド対象にするか、コメントアウトのままにするかも含む）
> - レイアウトが関係する場合：`src/layout/<layout名>.layout.ts` と `src/layout/<category>/<Layout名>.vue`
> - プリセットJSONを使う場合：パッケージフォルダ内ではなく `server/presets/<名前>.json`（Product側。無ければ本体側が使われる）
>
> Console専用パッケージだけは構成が異なります（該当節を参照）。

## 依頼内容

### 基本情報

- パッケージ名：（フォルダ名がそのまま `key` になります。`build.ts` の位置 `packages/<category>/<key>/build.ts` から key / category が決まり、デフォルトのJSON名 `${key}.json` にも使われるため、大文字小文字まで正確に）
- 配置先：`packages/` 配下のパスを指定（例：`common`、`2026-Q4`、`wip`）
- パッケージの種別：通常（Generatorあり）／ Console専用（Generatorなし）
- `packages/index.ts` への登録：有効化する／コメントアウトのまま登録する（ Console専用は有効化が前提 ）

### build.ts（プロジェクト情報とバリエーション）

`PROJECT`（`PackageProject`）に書く内容：

- タイトル（`title`）：
- 説明文（`description`）：（未定の場合は空欄。その場合、推測で書かず空欄のままにする旨を明記）
- タグ（`tags`）：
- BOOTH ID（`boothId`）：（未定・未発売なら空文字 `''`）
- ライセンス表記（`licenseLabel`）：（例：`CC-BY 4.0`、`利用規約に従う`、`利用規約に準拠`。既存パッケージの表記に合わせる）
- シリーズ名（`series`、任意。既定は key）：通常は指定なし

`VARIANTS`（`PackageVariant[]`）に書く内容。**複数バリエーションもあり得ます**（例：LifeHourglass は通常版 `''` と `Adv` の2つで、Editor対応が異なる）。バリエーションごとに指定してください：

- バリエーション名（`variant`）：（通常版は空文字 `''`。追加版がある場合はその識別子、例：`Adv`）
- Generator（`withGenerator`）：既定は `true`。`false` にできるのは Console専用のみで、その場合は `withConsole: true` が必須
- Editor（`withEditor`）：既定は `false` なので、必要な場合は必ず明示する
- Console（`withConsole`）：既定は `false` なので、必要な場合は必ず明示する
- プリセットJSON（`jsonFileName`）：次の3択で指定する（「データ」の節と一致させること）
  - 指定なし → デフォルトの `${key}.json` を読む。**その場合、そのJSONが `server/presets/` に存在しないとビルドが失敗します**
  - ファイル名を指定 → そのJSONを読む（複数バリエーションで同じJSONを共有する場合もこれ）
  - `null` → JSONなし（アップデート用／Console専用）
- 追加ファイル（`extraFiles`）：同梱する画像などを `{ from, to }` で指定。無い場合は指定なしでよい
  - 例：パッケージ内画像フォルダ、サムネイル（`{ from: '.../<名前>.gif', to: 'thumb.gif' }`）
  - `from` のパス接頭辞は置き場所によって異なる（`products/packages/...`、`packages/...`、`assets/...` など）。類似パッケージの書き方をそのまま確認して合わせること

> `withGenerator / withEditor / withConsole` と、実ファイル（`main.ts / editor.ts / console.ts`）の有無は一致させてください。フラグが `true` でファイルが無いと、ビルダーが「ファイルが見つかりません」で失敗します。

### manifest.ts（このパッケージが使うものの宣言）

パッケージの中心は `manifest.ts` の `defineManifest({ layouts, games, componentSets })` です。ここに書いたものだけが登録・同梱されます。

- レイアウト（`layouts`）：**人力が指定する単位はここです。** 使用するレイアウトを名前で指定してください（複数可）
  - レイアウトから先（そのレイアウトが持つ UI 一式、`editor.ts` や `register.test.ts` に必要な並び）は、レイアウト定義から導出できるので、個別に列挙しなくて構いません
- ゲーム（`games`、任意）：レイアウトからは導出できません。使用するゲームスクリプトがあれば、レイアウトとは別に指定してください（例：GreedyChocolate は `gouseiSuikaGame` を使用）。無ければ「なし」
- コンポーネントセット（`componentSets`）：**必須項目です。省略できません**
  - セットを持つ UI を使う場合、`{ UIのkind: ['セット名'] }` の形で、使用するセットだけを指定してください（例：`{ cookieCounter: ['mini'] }`、`{ commentBubble: ['bubble'], kujibikiPanel: ['standard'] }`）
  - セットを持つ UI で選択を省略することはできません。セットを持たない UI だけのパッケージでは空オブジェクト `{}` を指定してください
  - セット名は、その UI の定義（`definition.ts` と配下の `components/*/register`）を読んで確認すること。推測で書かないこと
  - 旧来の「UIコンポーネント登録関数名を指定する」方式ではありません。登録関数は通常、依頼側も実装側も直接書きません
    - 例外：KujibikiPanel のバリエーション型レイアウト（MaidenOmikuji / BigBangFortune 型）では、レイアウト側で登録関数（`registerStandardKujibikiComponents` / `registerFortuneKujibikiComponents` など）を渡します。この型かどうかも指定してください

### レイアウト

- レイアウト：既存利用／新規作成／KujibikiPanelバリエーション型（既存の `src/layout/kujibikiPanelVariant.ts` を利用）
- 既存利用の場合：レイアウト名（例：`cookieCounterPetitLayout` にあたる既存レイアウト名）
- 新規作成の場合、次の2点セットで作ります。置き場所を混同しないこと：
  - 定義ファイル `src/layout/<layout名>.layout.ts`（`defineLayout({ key, loader, uis })`）。**現行の実例はすべて `src/layout/` 直下にあります。サブフォルダには入れないこと**
  - 画面ファイル `src/layout/<category>/<Layout名>.vue`（`common` / `2026-Q4` など、パッケージの配置先と揃えるのが実例の形）
  - レイアウトの `key`：
  - 配置するUI・要素：（画面に何を置くか。`LayoutPosition` の中に何を置くか程度の指定でよい）
  - レイアウトの構成・補足：

> UI自体の新規作成は、この依頼の範囲外です。新規UIが必要な場合は、その旨を明記してください（`src/ui/` 配下の定義・コンポーネント・エディター・i18nまで含む別作業になります）。

### データ（プリセットJSON）

- 扱い：既存JSONを使う／新規に用意する／JSONなし（`jsonFileName: null`）
- 既存JSONを使う場合：ファイル名（置き場所は Product の `server/presets/`、無ければ本体の `server/presets/` が使われます）
- 新規に用意する場合：その内容・初期データ・設定値の指定（この依頼に添付／別途提供）
- `jsonFileName` の指定：（「build.ts」の節と一致させる。指定なし＝`${key}.json`、ファイル名、または `null`）

> 「JSONデータ：提供なし」だけでは不十分です。デフォルトでは `${key}.json` が必須になるため、提供がない場合は「新規に用意する」のか「`null` にする」のかを必ず決めてください。
> JSONデータが提供されていない場合、既存JSONが存在することを前提にしないでください。必要なデータ構造や初期値が不明な場合は、既存実装を確認したうえで、実装前に質問してください。

### エディター・コンソール

- Editor対応：必要／不要（バリエーションごとに異なる場合は、その内訳も）
  - Editor対応がある場合、`editor.ts` の形は使うUIによって変わります。次のどれに当たるかは、類似パッケージを読んで判断してください（推測で統一しないこと）：
    - 本体側UIのみ：翻訳追加なしの最小形
    - Product側の翻訳を使う場合：UI登録より前に `addMessages(privateMessages)` が必要
    - Product固有UIを使う場合の一部（LifeHourglass / LiverBingo の実例）：`@product/register/productEditorAttachments` の import も必要。ただし CookieCounterPetit / GreedyChocolate の実例には無いため、**使うUIごとに実例を確認すること**
- Console対応：必要／不要
  - 必要な場合は「有無」だけでなく、**同梱する Console画面（View）の一覧**を指定してください。Console画面はレイアウトからは導出できません
    - 例：`gameLogView`（ゲーム記録）、`eventPadsView` / `usersConsoleView`（本体側）、`bingoConsoleView` など Product側の画面（`@product/console/...`）
    - 専用の Console画面が新規に必要な場合は、その旨を明記してください（パッケージ外の作業になります）
- Console専用パッケージの場合（OshikuraChain / WordAlchemy 型）：
  - `main.ts` / `manifest.ts` / `editor.ts` / `register.test.ts` は作りません。作るのは `build.ts` と `console.ts` のみです
  - `build.ts` は `withGenerator: false`、`withConsole: true`、`jsonFileName: null` が必須セットです
  - `console.ts` に同梱する画面の一覧（ゲーム本体の画面＋必要なら `gameLogView`）を指定してください
- その他の対応：

### 参考情報

- 参考にする既存パッケージ・ファイル：（「似ているから」という理由だけで選ばず、レイアウト型・UIの出所（本体／Product）・Console有無が近いものを選ぶこと）
- 参考にしないもの・変更禁止箇所：
- 補足資料・仕様書：

## 実装時のルール

1. 作業前に、対象リポジトリの既存パッケージと関連するUI・レイアウトの実装を確認する。特に次は必ず実物を読むこと：類似パッケージ一式（`build.ts` / `manifest.ts` / `main.ts` / `editor.ts` / `console.ts` / `register.test.ts`）、使うレイアウトの `.layout.ts` と `.vue`、使うUIの `definition.ts` とコンポーネントセットの登録、使う Console画面・ゲームの定義。
2. 配置先は依頼内容に従う。`common` や `2026-Q4` などを推測で決めない。
3. 既存の設計・登録方式・命名規則に合わせる。類似パッケージを参考にする場合も、不要な機能までコピーしない。
4. 依頼にない既存ファイルや共通定義は変更しない。必要な変更がある場合は、理由と対象を説明して確認する。ただし `packages/index.ts` への登録追加は、この依頼に含まれる変更として扱う。
5. JSONデータや設定が未提供の場合、存在を仮定したり、内容を推測して実装したりしない。
6. 不明点が実装結果に影響する場合は、実装前に必要な点だけ質問する。すでに回答済みの事項は再質問しない。
7. 登録テスト（`register.test.ts`）は、既存パッケージの定型に沿って追加する。検証内容は「そのパッケージのレイアウトキー・UI kind・コンポーネントセットだけが登録されていること」の確認まで含めること。Console専用パッケージには追加しない（現行の実例に無いため）。
8. エントリーファイル（`main.ts` / `editor.ts` / `console.ts`）は定型文がある。新規に文面を考えず、類似パッケージのものを土台にし、差分（翻訳追加、editor attachments の import、Console画面の一覧）だけを変えること。
9. 実行できていないテスト・ビルドは、実行済みとして報告しない。
10. 検証は本体リポジトリ側の手順で行う（Product は本体のサブモジュール `products/` として組み込まれている）：型チェック＋テストは `npm run check`（本体テストと Product テストの両方を含む）、Product のビルドは `npm run build:private`。なお Product のビルドは開始時にプリセットJSONの meta をパッケージ定義に合わせて書き換える処理（`syncPresetMeta`）が走るため、ビルド後に presets 側の差分が出ていないかも確認すること。
11. 開発用として全てのプラグインを扱う src/register/devManifest.ts にも、内容を記載すること。

## 作業・Git運用

- 対象リポジトリ：`Pintocuru/OmikujiBotV3-Product`
- ベースブランチ：`main`
- 作業ブランチ：パッケージ名に対応した新規ブランチを作成する。
- 実装後、変更内容を確認して作業ブランチへプッシュする。
- PRは作成しない。確認・マージは依頼者が行う。

## 完了報告

完了時は、次の内容を簡潔に報告する。

- 作業ブランチ名
- 追加・変更したファイル（`packages/index.ts` や `server/presets/` など、パッケージフォルダ外の変更があれば、それも含める）
- 実装した内容
- 実行したテスト・ビルドと結果
- 未実施の確認事項や未解決事項
