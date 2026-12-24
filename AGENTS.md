# AGENTS.md

OmikujiBotV3-Product は、[OmikujiBotV3](https://github.com/Pintocuru/OmikujiBotV3)(本体)の `products/` に置く商品専用リポジトリ。
指示書はこのリポジトリのものを使う。本体は、型・登録 API・共通部品の**コード**を確認するときに読む。

- 返答は日本語。変更の報告は、変更内容・例外・未実施のみを端的に書く。

## 準備

```bash
git clone --recurse-submodules https://github.com/Pintocuru/OmikujiBotV3.git
```

- `products/` が指すコミットは古いことがある。作業は `products/` で Product の対象ブランチを checkout してから行う。
- `@/` `@tools/` `@server/` は本体、`@product/` は `products/src/` を指す。
- Docs も編集する場合は、本体の**隣**に `OmikujiBotV3-Docs` を clone する。

## 作業ごとに読む文書

| 作業 | 読む文書 |
| --- | --- |
| UI / ゲームスクリプト / Console の追加・変更 | [add-feature.md](./development/conventions/add-feature.md) |
| パッケージの追加(Docs とセット) | [package-development.md](./development/conventions/package-development.md) |
| SPEC.md を書く・直す | [spec-writing.md](./development/conventions/spec-writing.md) |
| OBS 側の UI に通信を足す | [obs-server-access.md](./development/conventions/obs-server-access.md) |
| 構造を知る | [architecture/README.md](./development/architecture/README.md) |

関係する文書だけを読む。文書と実装が食い違う場合は、実装を確認して報告する。

## 検証(本体のルートで実行)

```bash
npm install
npm run check                          # 型・依存・テスト(Product を含む)
npx vitest run products/src/register   # 登録漏れ
npm run build:private                  # パッケージを追加・変更したとき
```

`build:private` は `packages/index.ts` で有効なものだけをビルドする。実行後、`server/presets/` に意図しない差分がないか確認する。
実行していない検証は「未実施」と報告する。
