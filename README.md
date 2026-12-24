# OmikujiBotV3-Product

[OmikujiBotV3](https://github.com/Pintocuru/OmikujiBotV3) の **商品専用** の部分をまとめたリポジトリです。開発者向けの内部メモです。

本体の `products/` にサブモジュールとして置かれています。本体の `@/` `@tools/` `@server/` を import しているため、**このリポジトリだけではビルド・起動できません**。

## 中身

| フォルダ                             | 内容                                                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/ui/`                            | 配信画面 UI。`bot/` `comment/` `counter/` `game/` `user/` の役割別。エディターを含む                      |
| `src/console/`                       | LiveConsole の画面 (`control/` `game/`)                                                                    |
| `src/games/scripts/`                 | ゲーム・ツール用スクリプト (`game/` `tool/`)                                                               |
| `src/layout/`                        | 複数の UI を組み合わせる画面レイアウト (`2026-Q4/` `common/`)                                                                              |
| `src/types/` `src/i18n/`             | 本体の同名フォルダに足す、Product 側の型・翻訳                                                                                       |
| `src/manager/`                       | Product 側の API クライアント (ビンゴ)                                                                                                     |
| `src/register/registerPrivate.ts`    | 本体への登録の入口 (後述)                                                                                                                  |
| `server/`                            | Product 側のサーバー処理 (`core/handlers/` = ビンゴの保存パターン) と、API 登録 `registerPrivateRoutes.ts`                                 |
| `server/presets/`                    | Product のプリセット JSON                                                                                                                  |
| `packages/`                          | 配布パッケージの定義。`YYYY-QN/<パッケージ名>/` に `build.ts` `editor.ts` `main.ts`。一覧は `index.ts`                                     |

パッケージの一覧とビルド対象は `packages/index.ts` を参照してください。

## 取得方法

```bash
# 本体ごと取得する
git clone --recurse-submodules git@github.com:Pintocuru/OmikujiBotV3.git

# すでに本体を取得済みの場合
git submodule update --init
```

Product を変更したら、**先に Product 側をコミット・プッシュ**してから、本体で `products` の指すコミットを更新してコミットしてください。順番が逆だと、本体を取得した人が `git submodule update` で失敗します。

## 本体とのつながり

- `@product/*` は `products/src/*` を指します (本体の `tsconfig.json`)。
- 開発時 (`import.meta.env.DEV`) だけ、本体の `src/main.ts` (エディター) と `src/console/main.ts` (コンソール) が `@product/register/registerPrivate` を動的に読み込み、`registerAllPrivate()` を呼びます。
  - `registerAllPrivate()` は、開発用 Manifest と Editor 定義を使って Product の機能を登録し、Console 画面と翻訳も追加します。
  - 開発時以外は、本体の登録だけが使われます。
- サーバーは、本体の `server/dev-api.ts` が `registerPrivateServerRoutes()` を呼び、Product 側の API (ビンゴの保存パターン) を足しています。

## 追加するときの手順

[AGENTS.md](AGENTS.md) を参照してください。

## 開発・ビルド

本体のルートで実行します。

| コマンド                | 内容                                                         |
| ----------------------- | ------------------------------------------------------------ |
| `npm run dev`           | 開発サーバー (Express API と Vite)。Product を含めて動きます |
| `npm run build:private` | Product のパッケージをビルド (`products/packages/build.ts`)  |

`build:private` は、ビルド前にプリセットの meta を同期 (`syncPresetMeta`) します。

パッケージに同梱する画像は、`build.ts` の `extraFiles` で**各パッケージの `images/`** から取っています (例: HondaJanken は `packages/HondaJanken/images/honda/`)。

## Product プリセット (`server/presets/`)

エディターの「開く」ダイアログに、本家のプリセットとは別の **「Product プリセット（開発用）」** 欄が出ます。

- 表示の条件: 開発版で、`.env.development` に `VITE_SHOW_PRODUCT_PRESETS=true` があること (`src/common/AppEnv.ts` の `showProductPresets`)。
- 使えるのは開発用 Express サーバーだけです (プラグインでは 404)。
- 読み込み・保存・複製・名前変更・フォルダ移動・削除は、本家のプリセットと同じ操作でできます。読み込んだ Product プリセットの上書き保存は、Product 側に保存されます。
- 保存先は `products/server/presets/` です。変更は Product リポジトリの変更になります。

## `.gitignore` について

実行時に作られるデータ (`server/data/`) はコミットしません。`ai-settings.json` は API キーを含みます。

## ライセンス

本リポジトリは参照目的で公開しています。公開されていることは、収録物の利用・複製・改変・再配布などを許可するものではありません。著作権者の事前の書面による許可なく、商用・非商用を問わず利用できません。詳細は [LICENSE](LICENSE) を参照してください。
