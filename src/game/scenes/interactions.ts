/**
 * "Press E to …": things the hero can interact with.
 *
 * Each Interactable says WHERE the hero should stand (a spot + radius,
 * usually the tile in front of a door or prop), WHAT the prompt says, and
 * what happens on E. Every step the scene asks `nearestInteractable` for the
 * closest one in range, shows its prompt in the HUD, and calls `activate`
 * when interact is pressed.
 */
import type { Prop } from "@/lib/types";
import type { SceneContext } from "./context";

export interface Interactable {
  /** Where the hero should stand (world px, compared with the hero's feet). */
  x: number;
  y: number;
  radius: number;
  prompt(): string;
  activate(): void;
}

/** The closest interactable whose spot contains the hero's feet, or null. */
export function nearestInteractable(ctx: SceneContext, list: Iterable<Interactable>): Interactable | null {
  const p = ctx.game.player;
  let best: Interactable | null = null;
  let bestDist = Infinity;
  for (const it of list) {
    const d = Math.hypot(it.x - p.x, it.y - (p.y - 3));
    if (d <= it.radius && d < bestDist) {
      best = it;
      bestDist = d;
    }
  }
  return best;
}

/** Spot in front of (south of) a prop's tile, where the hero stands to use it. */
function frontOf(prop: Prop): { x: number; y: number } {
  return { x: prop.x * 16 + 8, y: prop.y * 16 + 22 };
}

/** Readable props (signs, lanterns, stumps, plaques) open a dialog. */
const READABLE: Record<string, { speaker: string; lines: (text: string) => string[]; prompt: string }> = {
  sign: { speaker: "표지판", lines: (t) => [t], prompt: "표지판 읽기" },
  lantern: { speaker: "등불", lines: (t) => [t, "빈 __init__.py. 패키지를 위해 불만 켜 두고 있어요."], prompt: "등불 보기" },
  stump: { speaker: "오래된 그루터기", lines: (t) => [t, "이 파일을 가져오지 못해서 그루터기만 남았어요."], prompt: "그루터기 보기" },
  plaque: { speaker: "명판", lines: (t) => [t], prompt: "명판 읽기" },
};

/**
 * Interactables for landmark props: the Wishing Well, the wardrobe, the
 * market stall, the notice board and anything with text. Props without a use return null.
 */
export function propInteractable(ctx: SceneContext, prop: Prop): Interactable | null {
  const spot = frontOf(prop);
  const game = ctx.game;
  const make = (prompt: string, activate: () => void, radius = 12): Interactable => ({ ...spot, radius, prompt: () => prompt, activate });
  switch (prop.kind) {
    case "well":
      return make("소원 우물에서 소원 빌기", () => game.emitPausing({ type: "gacha" }));
    case "wardrobe":
      return make("옷장에서 모습 바꾸기", () => game.emitPausing({ type: "wardrobe" }));
    case "stall":
      return make("장터 가판대에서 쇼핑", () => game.emitPausing({ type: "shop" }));
    case "board":
      return make("게시판 읽기", () => game.emitPausing({ type: "board" }));
    default: {
      const readable = READABLE[prop.kind];
      if (!readable || !prop.text) return null;
      const text = prop.text;
      // Lanterns are not solid: you may also stand right on them.
      const radius = prop.kind === "lantern" ? 16 : 12;
      return make(readable.prompt, () => game.emitPausing({ type: "dialog", speaker: readable.speaker, lines: readable.lines(text) }), radius);
    }
  }
}
