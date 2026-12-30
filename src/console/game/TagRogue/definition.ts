// products/src/console/game/TagRogue/definition.ts
import { defineConsoleView } from "@/register/define/defineConsoleView";

export const tagRogueView = defineConsoleView({
  key: "tagRogue",
  loader: () => import("./TagRogue.vue"),
  meta: {
    label: "TagRogue",
    labelKey: "consoleViews.tagRogue.label",
    icon: "Swords",
    category: "game",
    launch: "window",
    windowSize: { width: 704, height: 448 },
  },
});
