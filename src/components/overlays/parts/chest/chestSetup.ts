/**
 * Deciding what a chest overlay shows, before anything is animated.
 *
 * The roll happens once when the overlay opens; the overlay then saves it
 * straight away (see ChestOverlay) so that closing early can neither lose
 * the loot nor let the same chest be opened twice.
 */
import { getProgress, goneFindings, rollChest } from "@/lib/game";
import type { ChestLoot } from "@/lib/game";
import type { Rng } from "@/lib/rng";
import type { AnalyzedFile, RepoAnalysis, SaveData } from "@/lib/types";
import type { OverlayRequest } from "../../types";

export type PreparedChest =
  /** No analysed file at that path (should not happen; handled kindly anyway). */
  | { status: "missing" }
  /** This chest was opened before. */
  | { status: "opened" }
  | { status: "ready"; loot: ChestLoot };

type ChestRequest = Extract<OverlayRequest, { kind: "chest" }>;

export function prepareChest(request: ChestRequest, analysis: RepoAnalysis, save: SaveData, key: string, rng: Rng): PreparedChest {
  const file = analysis.files.find((candidate) => candidate.path === request.path && candidate.status === "ok");
  if (!file) return { status: "missing" };
  if (getProgress(save, key).opened.includes(request.path)) return { status: "opened" };
  return { status: "ready", loot: rollChest({ source: request.source, file: chestFile(file, request.source), owned: save.owned }, rng) };
}

/**
 * The file a chest is rolled from. A dungeon's prize is only given once the
 * dungeon is purified, when its code has no finding left; the loot tables
 * judge it by the bugs it HELD (the toughest one, and how many), which are
 * the findings gone from its code (fixed or sealed).
 */
function chestFile(file: AnalyzedFile, source: ChestRequest["source"]): AnalyzedFile {
  if (source !== "dungeon-clear" || file.findings.length > 0) return file;
  return { ...file, findings: goneFindings(file) };
}

/**
 * Why each quality highlight (from the analysis) matters, in one sentence.
 * This is where the game teaches what good code looks like; highlights
 * without an entry are simply shown on their own.
 */
export const HIGHLIGHT_LESSONS: Readonly<Record<string, string>> = {
  "Every function has a docstring": "함수마다 하는 일이 적혀 있어서, 다음 독자(미래의 당신일지도)가 헤맬 필요가 없어요.",
  "Well documented": "대부분의 정의에 독스트링이 있어요. 독자들이 고마워해요.",
  "Fully type-hinted": "함수마다 무엇이 들어가고 나오는지 적혀 있어서, 도구가 실행 전에 실수를 잡아내요.",
  "Mostly type-hinted": "대부분의 함수가 기대하는 타입을 밝혀서, 도구가 일찍 실수를 잡을 수 있어요.",
  "Short, focused functions": "한 가지 일만 하는 작은 함수는 읽고, 테스트하고, 재사용하기 쉬워요.",
  "Helpful comments": "좋은 주석 몇 개가 코드가 왜 그렇게 동작하는지 설명해요.",
  "Neat and tidy": "린터가 지적할 만큼 얽힌 로직이나 너무 긴 함수가 없어요.",
  "Small and tidy": "고칠 게 하나도 없는 작은 파일. 단순한 게 좋아요!",
  "No bugs spotted": "Ruff가 모든 줄을 검사했는데 잘못된 게 없었어요.",
  "Ruff found nothing to complain about": "Ruff가 모든 줄을 검사했는데 잘못된 게 없었어요.",
};
