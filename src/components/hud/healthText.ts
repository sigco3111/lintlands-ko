/**
 * The words behind the two-tone Repo Health bar: only fixed and sealed bugs
 * fill it (they are gone from the code); bugs subdued in a fight show as its
 * lighter part until they are fixed. Pure, so it is unit-tested.
 */
import type { RepoHealth } from "@/lib/game";

/**
 * The bar's tooltip and screen-reader label, e.g.
 * "Repo Health 40%: 10 fixed, 2 ignored, 5 subdued (fix their lines!), 13 still fighting".
 */
export function healthTooltip(health: Pick<RepoHealth, "ratio" | "fixed" | "sealed" | "subdued" | "alive" | "total">): string {
  const percent = Math.round(health.ratio * 100);
  if (health.total === 0) return "저장소 건강도 100%: Ruff가 버그를 찾지 못했어요";
  const parts = [`${health.fixed} fixed`];
  if (health.sealed > 0) parts.push(`${health.sealed} ignored`);
  if (health.subdued > 0) parts.push(`제압 ${health.subdued}(해당 줄을 고치세요!)`);
  if (health.alive > 0) parts.push(`전투 중 ${health.alive}`);
  return `저장소 건강도 ${percent}%: ${parts.join(", ")}`;
}
