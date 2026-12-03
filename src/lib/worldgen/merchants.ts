/**
 * Town Square merchants: one villager for each of the outside packages the
 * repo imports most ("the numpy merchant"). They are flavour only and sell
 * nothing; their lines say how much of the village relies on them.
 */
import { rankPackages } from "@/lib/analysis/imports";
import { clipPath, clipWords } from "@/lib/analysis/repoText";
import type { AnalyzedFile } from "@/lib/types";
import { bubbleText } from "./repoWords";
import { isTrivialInit } from "./regions";
import type { VillagerScript } from "./villagers";

/** At most this many merchants set up stall on the plaza. */
export const MAX_MERCHANTS = 2;
/** Package names longer than this are clipped in a merchant's name. */
const MAX_PACKAGE_NAME = 14;
/** The best customer's path is clipped (from the left) to this length. */
const MAX_CUSTOMER_PATH = 36;

/** The merchants' scripts, most-imported package first (none for a repo without third-party imports). */
export function writeMerchants(files: readonly AnalyzedFile[]): VillagerScript[] {
  // "Houses" are the buildings: every analysed file except near-empty __init__.py lanterns.
  const houses = files.filter((file) => file.status === "ok" && !isTrivialInit(file)).length;
  return rankPackages(files)
    .slice(0, MAX_MERCHANTS)
    .map((pkg) => merchantScript(clipWords(pkg.name, MAX_PACKAGE_NAME), pkg.importers, houses));
}

function merchantScript(name: string, importers: readonly string[], houses: number): VillagerScript {
  const buyers = Math.min(importers.length, Math.max(houses, 1));
  const best = clipPath(importers[0] ?? "", MAX_CUSTOMER_PATH);
  const share = buyers >= houses ? `이곳 모든 집이 저한테서 사요` : `이곳 집 ${houses}채 중 ${buyers}채가 저한테서 사요`;
  return {
    name: `${name} 상인`,
    lines: [`신선한 ${name}, 여기 있어요! ${share} — ${best}이(가) 제 최고의 단골이에요.`, `미안해요, 모험가: ${name}은(는) 코드에게만 팔아요. 소원 우물을 써 보세요!`],
    bubbles: [`신선한 ${name}, 여기 있어요!`, `${buyers} ${buyers === 1 ? "house buys" : "houses buy"} my ${name}!`]
      .map(bubbleText)
      .filter((text): text is string => text !== null),
  };
}
