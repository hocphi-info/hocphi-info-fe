import type { ComponentType } from "react";

import HypeCycleMap from "./HypeCycleMap";
import LechPhaChart from "./LechPhaChart";

// Khối nhúng trong bài viết: id (viết trong Markdown là ```embed <id>```) → component.
// Danh sách id phải khớp src/lib/post-embeds.json: bước build kiểm tra id trong
// Markdown theo file đó, còn scripts/blog/render.test.mjs kiểm tra hai bên khớp nhau.
export const EMBEDS = {
  "lech-pha-nganh-hot": LechPhaChart,
  "ban-do-con-sot": HypeCycleMap,
} satisfies Record<string, ComponentType>;

export type EmbedId = keyof typeof EMBEDS;
