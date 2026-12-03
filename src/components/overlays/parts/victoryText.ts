/**
 * The victory screen's closing nudge. Victory only comes once every bug is
 * gone from the code (SPEC.md F1): fixed for real, or sealed with `# noqa`.
 * A clean sweep of real fixes is celebrated; seals get a gentle reminder
 * that they are accepted, not fixed.
 */
import type { RepoHealth } from "@/lib/game";

export const ALL_FIXED_TAKEAWAY = "모든 버그를 코드에서 직접 고쳤어요! 패치는 작업실의 변경 사항 탭에서 기다리고 있어요.";

export function victoryTakeaway(health: Pick<RepoHealth, "fixed" | "sealed">): string {
  if (health.sealed === 0) return ALL_FIXED_TAKEAWAY;
  const ignored = health.sealed === 1 ? "1 bug is only ignored" : `버그 ${health.sealed}개는 무시만 했어요`;
  return `진짜로 ${health.fixed}개를 고치고 ${ignored}개는 # noqa로 처리했어요. 언젠가 제대로 고치러 돌아오세요!`;
}

/** "fixed" or "fixed or ignored": how the bugs were dealt with, for the victory headline. */
export function howDealtWith(health: Pick<RepoHealth, "sealed">): string {
  return health.sealed === 0 ? "fixed" : "수정 또는 무시";
}
