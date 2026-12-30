// products/src/console/game/TagRogue/render/drawField.ts
// 盤面の描画。主人公・アイコン・ことばは、おしくらチェインの描画をそのまま使う
import { drawHero } from "../../OshikuraChain/render/draw/hero";
import {
  drawParticipantIcon,
  VIEW_PX,
} from "../../OshikuraChain/render/draw/participantIcon";
import { drawWord } from "../../OshikuraChain/render/draw/word";
import { ImageCache } from "../../OshikuraChain/render/draw/imageCache";
import {
  CELL_PX,
  GRID_COLS,
  GRID_ROWS,
} from "../../OshikuraChain/scripts/oshikuraChainConstants";
import { getParticipantIconTraits } from "../../OshikuraChain/scripts/participantIconTraits";
import {
  HERO_INTERVAL,
  type Icon,
  type Pos,
  type TagRogue,
} from "../scripts/tagRogueEngine";

export const createFieldDrawer = () => {
  const images = new ImageCache();
  /** 表示中の位置 (マス単位)。実際の位置へ、主人公の1歩と同じ時間で追いつく */
  const shown = new Map<number | string, Pos>();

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

    // 洞窟: 壁は岩、床は土
    ctx.fillStyle = "#17110d";
    ctx.fillRect(0, 0, GRID_COLS * CELL_PX, GRID_ROWS * CELL_PX);
    for (let y = Math.floor(top); y <= top + GRID_ROWS; y++)
      for (let x = Math.floor(left); x <= left + GRID_COLS; x++) {
        const open = game.isFloor({ x, y });
        const shade = (x * 7 + y * 13) & 3;
        at({ x, y }, () => {
          if (open) {
            ctx.fillStyle = `hsl(28 24% ${24 + shade}%)`;
            ctx.fillRect(0, 0, CELL_PX + 1, CELL_PX + 1);
          } else {
            ctx.fillStyle = `hsl(24 18% ${11 + shade * 2}%)`;
            ctx.beginPath();
            ctx.arc(20 + shade * 8, 30, 22, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

    at(game.exit, () => {
      ctx.fillStyle =
        game.followers.length >= game.goal ? "#38bdf8" : "#475569";
      ctx.fillRect(8, 8, CELL_PX - 16, CELL_PX - 16);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `出口 ${game.followers.length}/${game.goal}`,
        CELL_PX / 2,
        CELL_PX / 2 + 6,
        CELL_PX - 6,
      );
      const waiting = game.icons[0];
      if (waiting) {
        ctx.save();
        ctx.translate(CELL_PX * 0.68, CELL_PX * 0.12);
        ctx.scale(0.32, 0.32);
        drawParticipantIcon(
          ctx,
          {
            userName: waiting.userName,
            traits: getParticipantIconTraits(waiting.userId),
          } as Parameters<typeof drawParticipantIcon>[1],
          images.get(waiting.profileImage),
        );
        ctx.restore();
      }
    });

    const icon = (i: Icon) =>
      at(smooth(i.id, i), () => {
        ctx.translate((CELL_PX - VIEW_PX) / 2, (CELL_PX - VIEW_PX) / 2);
        const body = {
          userName: i.userName,
          traits: getParticipantIconTraits(i.userId),
        };
        drawParticipantIcon(
          ctx,
          body as Parameters<typeof drawParticipantIcon>[1],
          images.get(i.profileImage),
        );
      });
    game.followers.forEach(icon);
    game.icons.forEach(icon);
    for (const word of game.words)
      at(smooth(word.id, word), () => {
        const body = { text: word.text, kind: "normal" };
        drawWord(ctx, body as Parameters<typeof drawWord>[1], 99, CELL_PX - 6);
      });
    at(hero, () => drawHero(ctx));
  };
};
