import { aiApi } from "@/manager/services/aiApi";
import type { RecipeKind } from "./tagRogueEngine";

export type TagRogueAiResult =
  | { judgement: "normal"; word: string; kind: RecipeKind }
  | { judgement: "iffy" }
  | { judgement: "bad" };

/** WordAlchemy と同じ配信者設定を使い、調合結果だけを判定する。通信失敗時は null。 */
export const askTagRogueAi = async (materials: readonly string[], selected: string): Promise<TagRogueAiResult | null> => {
  const prompt = [
    "あなたは日本語の言葉を使うゲームの調合判定AIです。",
    `素材カード:${JSON.stringify(materials)}`,
    `選ばれた文字:${JSON.stringify(selected)}`,
    "判定は normal / iffy / bad のいずれか。",
    "normal: 選ばれた文字から自然なアイテム名が成立する。kind は weapon / recovery / hint。",
    "iffy: アイテムとしては成立しないが、食べ物・飲み物として解釈できる。",
    "bad: 上記以外。",
    "normal の name は短い日本語のアイテム名。iffy と bad では name と kind は不要。",
    'JSONのみで出力: {"judgement":"normal","name":"剣","kind":"weapon"}',
  ].join("\n");
  try {
    const { text } = await aiApi.ask(prompt);
    const source = text.replace(/```(?:json)?/gi, "").trim();
    const start = source.indexOf("{");
    const end = source.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    const value: unknown = JSON.parse(source.slice(start, end + 1));
    if (typeof value !== "object" || value === null) return null;
    const data = value as Record<string, unknown>;
    if (data.judgement === "iffy") return { judgement: "iffy" };
    if (data.judgement === "bad") return { judgement: "bad" };
    if (data.judgement !== "normal" || typeof data.name !== "string") return null;
    const word = data.name.normalize("NFC").trim().slice(0, 20);
    if (!word || !["weapon", "recovery", "hint"].includes(String(data.kind))) return null;
    return { judgement: "normal", word, kind: data.kind as RecipeKind };
  } catch {
    return null;
  }
};