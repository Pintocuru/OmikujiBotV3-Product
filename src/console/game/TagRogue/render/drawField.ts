// products/src/console/game/TagRogue/render/drawField.ts
// 盤面の描画。主人公・ことばは、おしくらチェインの描画をそのまま使う
import { drawHero } from "../../OshikuraChain/render/draw/hero";
import {
  drawParticipantIcon,
  VIEW_PX,
} from "../../OshikuraChain/render/draw/participantIcon";
import { ImageCache } from "../../OshikuraChain/render/draw/imageCache";
import { getParticipantIconTraits } from "../../OshikuraChain/scripts/participantIconTraits";
import { drawWord } from "../../OshikuraChain/render/draw/word";
import {
  CELL_PX,
  GRID_COLS,
  GRID_ROWS,
} from "../../OshikuraChain/scripts/oshikuraChainConstants";
import {
  HERO_INTERVAL,
  roomOf,
  type Pos,
  type TagRogue,
} from "../scripts/tagRogueEngine";

export const createFieldDrawer = () => {
  /** 表示中の位置 (マス単位)。実際の位置へ、主人公の1歩と同じ時間で追いつく */
  const shown = new Map<number | string, Pos>();

  const images = new ImageCache();

  return (ctx: CanvasRenderingContext2D, game: TagRogue, seconds: number) => {
    const step = seconds / HERO_INTERVAL;
    const smooth = (key: number | string, to: Pos): Pos => {
      const from = shown.get(key);
      if (!from || Math.abs(from.x - to.x) + Math.abs(from.y - to.y) > 2) {
        shown.set(key, { x: to.x, y: to.y });
        return to;
      }
      from.x += Math.max(-step, Math.min(step, to.x - from.x));
      from.y += Math.max(-step, Math.min(step, to.y - from.y));
      return from;
    };

    const hero = smooth("hero", game.hero);
    const left = hero.x - (GRID_COLS - 1) / 2;
    const top = hero.y - (GRID_ROWS - 1) / 2;
    const at = (p: Pos, draw: () => void) => {
      ctx.save();
      ctx.translate((p.x - left) * CELL_PX, (p.y - top) * CELL_PX);
      draw();
      ctx.restore();
    };

    // 冷蔵庫: 色は部屋ごと。壁は棚、床は庫内
    const { hue } = roomOf(game.floor);
    ctx.fillStyle = `hsl(${hue} 30% 12%)`;
    ctx.fillRect(0, 0, GRID_COLS * CELL_PX, GRID_ROWS * CELL_PX);
    for (let y = Math.floor(top); y <= top + GRID_ROWS; y++)
      for (let x = Math.floor(left); x <= left + GRID_COLS; x++) {
        const open = game.isFloor({ x, y });
        const shade = (x * 7 + y * 13) & 3;
        at({ x, y }, () => {
          if (open) {
            ctx.fillStyle = `hsl(${hue} 28% ${26 + shade}%)`;
            ctx.fillRect(0, 0, CELL_PX + 1, CELL_PX + 1);
          } else {
            ctx.fillStyle = `hsl(${hue} 18% ${55 + shade * 2}%)`;
            ctx.fillRect(1, 1, CELL_PX - 2, CELL_PX - 2);
          }
        });
      }

    for (const c of game.customers)
      at(smooth(c.id, c), () => {
        ctx.save();
        ctx.translate((CELL_PX - VIEW_PX) / 2, (CELL_PX - VIEW_PX) / 2);
        const body = {
          userName: c.userName,
          traits: getParticipantIconTraits(c.userId),
        };
        drawParticipantIcon(
          ctx,
          body as Parameters<typeof drawParticipantIcon>[1],
          images.get(c.profileImage),
        );
        ctx.restore();
        const hint = c.leaveIn !== undefined ? "満足！" : game.customerHint(c);
        if (hint) {
          ctx.font = "bold 14px sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#fde68a";
          ctx.fillText(hint, CELL_PX / 2, 0);
        }
      });
    for (const word of game.words)
      at(smooth(word.id, word), () => {
        const body = { text: word.text, kind: "normal" };
        drawWord(ctx, body as Parameters<typeof drawWord>[1], 99, CELL_PX - 6);
      });
    at(hero, () => drawHero(ctx));
  };
};
