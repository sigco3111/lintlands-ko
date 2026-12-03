/**
 * The numbers of the victory tally, as plain data: each stat is a number
 * that counts up, with an optional "/total" and a label. No React.
 *
 * Real fixes and ignored bugs are counted apart (SPEC.md F1): the "ignored
 * with # noqa" stat only appears once there are some.
 */
import type { LevelInfo, RepoHealth } from "@/lib/game";
import type { SaveData } from "@/lib/types";

export interface VictoryStat {
  /** React key. */
  key: string;
  /** The number that counts up from zero. */
  count: number;
  /** Shown as "count/total" when set. */
  total?: number;
  /** Text before the number ("Lv "). */
  prefix?: string;
  label: string;
}

/** The stats in the order they are tallied. The hero's level always comes last. */
export function victoryStats(health: RepoHealth, save: Pick<SaveData, "coins" | "stats" | "look">, level: Pick<LevelInfo, "level" | "title">): VictoryStat[] {
  const stats: VictoryStat[] = [{ key: "fixed", count: health.fixed, total: health.total, label: "코드에서 수정함" }];
  // Ignored bugs get their own line, only once there are some.
  if (health.sealed > 0) stats.push({ key: "sealed", count: health.sealed, total: health.total, label: "# noqa로 무시함" });
  stats.push(
    { key: "dungeons", count: health.dungeonsPurified, total: health.dungeonsTotal, label: "정화한 던전" },
    { key: "chests", count: health.chestsOpened, total: health.chestsTotal, label: "연 상자" },
    { key: "coins", count: save.coins, label: "모은 코인" },
    // Lifetime, like the coins: dazed monsters finished with the right fix (src/lib/game/finisher.ts).
    { key: "picks", count: save.stats.fixesPicked, label: "고른 올바른 수정" },
    { key: "level", count: level.level, prefix: "Lv", label: `${save.look.name} the ${level.title}` },
  );
  return stats;
}

/** A stat's text while its number shows `count`: "18/22", "640", "Lv 7". */
export function statText(stat: VictoryStat, count: number): string {
  const total = stat.total === undefined ? "" : `/${stat.total}`;
  return `${stat.prefix ?? ""}${count.toLocaleString()}${total}`;
}
