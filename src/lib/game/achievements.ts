/**
 * Achievements: one-time badges for milestones of editing (first real fix,
 * a file purified by hand, a boss mended instead of fought…) and of the
 * game as a whole (first monster subdued, a dungeon made quiet, wishes…).
 * Badges about fixing need a real fix: a seal (`# noqa`) never earns one.
 *
 * The list is plain data; `ACHIEVEMENT_RULES` says, for each badge, what a
 * save must show to deserve it. Earned badges are stored per player in
 * `SaveData.workshop.achievements` (not per repo) and each pays
 * ACHIEVEMENT_REWARD once. `settleQuests` (questsSettle.ts) checks them after
 * every change, so a badge appears the moment it is deserved — including
 * for things done before achievements existed.
 */
import { getProgress, repoHealth } from "@/lib/game/progress";
import type { MonsterKind, RepoAnalysis, RepoProgress, SaveData } from "@/lib/types";
import { QUEST_BOARD_SIZE } from "./quests";
import type { QuestReward } from "./quests";
import { workshopOf } from "./questsStreak";
import type { WorkshopProgress } from "./questsTypes";

/** What every achievement pays once, when it is earned. */
export const ACHIEVEMENT_REWARD: QuestReward = { coins: 25, xp: 10 };

/** The numbers the "how many" achievements ask for. */
export const ACHIEVEMENT_GOALS = {
  /** Real fixes for "Bug Whisperer". */
  manyFixes: 10,
  /** Clean forges in a row for "On a Roll" and "Steady Hands". */
  shortStreak: 3,
  longStreak: 5,
  /** Quests completed in one repo for "Board Cleared": a whole board's worth. */
  boardQuests: QUEST_BOARD_SIZE,
  /** "Light the lantern" quests for "Lamplighter". */
  lanterns: 3,
  /** Monsters subdued in fights for "Monster Hunter". */
  monsters: 100,
  /** Right fixes picked in the finisher for "Sharp Eye". */
  fixesPicked: 5,
  /** Wishes made for "Well Wisher". */
  wishes: 10,
} as const;

/** A badge's picture: one of the game's existing sprites (drawn by the UI, see src/game/art). */
export type AchievementIcon =
  | { type: "ui"; name: "star" | "checkmark" | "chestOpen" | "chestClosed" | "coinBig" | "xpGem" }
  | { type: "monster"; kind: MonsterKind }
  | { type: "item"; id: string };

export type AchievementId =
  | "first-fix"
  | "many-fixes"
  | "hand-purified"
  | "boss-mended"
  | "top-marks"
  | "short-streak"
  | "long-streak"
  | "first-quest"
  | "board-cleared"
  | "lamplighter"
  | "restored"
  | "first-squash"
  | "monster-hunter"
  | "first-dungeon"
  | "sharp-eye"
  | "well-wisher";

export interface Achievement {
  id: AchievementId;
  title: string;
  /** One line on how it is earned (also the hint under a badge not earned yet). */
  how: string;
  icon: AchievementIcon;
}

/** Every achievement, in the order the gallery shows them: editing first, then the rest of the game. */
export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: "first-fix", title: "첫 진짜 수정", how: "코드를 직접 고쳐 버그를 수정한다.", icon: { type: "item", id: "greenCheck" } },
  { id: "many-fixes", title: "버그 조련사", how: `버그 ${ACHIEVEMENT_GOALS.manyFixes}개를 진짜로 수정한다.`, icon: { type: "item", id: "rubberDuck" } },
  { id: "hand-purified", title: "손수 정화", how: "작업실에서 파일의 마지막 버그를 고친다.", icon: { type: "item", id: "halo" } },
  { id: "boss-mended", title: "보스 치료사", how: "싸우기 전에 보스의 코드를 고친다(무시하기로는 안 됨).", icon: { type: "monster", kind: "glitchKing" } },
  { id: "top-marks", title: "최고 성적", how: "파일을 직접 고쳐 S 등급으로 올린다.", icon: { type: "item", id: "crown" } },
  { id: "short-streak", title: "연승 행진", how: `깔끔한 수정을 연속 ${ACHIEVEMENT_GOALS.shortStreak}회 저장한다.`, icon: { type: "item", id: "refactorHammer" } },
  { id: "long-streak", title: "흔들림 없는 손", how: `깔끔한 수정을 연속 ${ACHIEVEMENT_GOALS.longStreak}회 저장한다.`, icon: { type: "item", id: "goldenDuck" } },
  { id: "first-quest", title: "퀘스트 수행자", how: "첫 퀘스트를 완료한다.", icon: { type: "ui", name: "star" } },
  { id: "board-cleared", title: "게시판 정리", how: `한 저장소에서 퀘스트 ${ACHIEVEMENT_GOALS.boardQuests}개를 완료한다.`, icon: { type: "ui", name: "chestOpen" } },
  { id: "lamplighter", title: "등불지기", how: `'등불 밝히기' 퀘스트 ${ACHIEVEMENT_GOALS.lanterns}개를 완료한다.`, icon: { type: "item", id: "docScarf" } },
  { id: "restored", title: "왕국 복원", how: "저장소 건강도를 100%로 만들고, 절반 이상을 직접 고친다(무시하기 제외).", icon: { type: "item", id: "rainbowTrail" } },
  { id: "first-squash", title: "첫 박멸", how: "전투에서 첫 몬스터를 제압한다.", icon: { type: "monster", kind: "dustBunny" } },
  { id: "monster-hunter", title: "몬스터 헌터", how: `전투에서 몬스터 ${ACHIEVEMENT_GOALS.monsters}마리를 제압한다.`, icon: { type: "item", id: "bugNet" } },
  { id: "first-dungeon", title: "던전 탐험가", how: "던전을 조용하게 만든다: 안의 몬스터를 모두 제압한다.", icon: { type: "ui", name: "chestClosed" } },
  { id: "sharp-eye", title: "매서운 눈", how: `올바른 수정을 ${ACHIEVEMENT_GOALS.fixesPicked}회 골라낸다.`, icon: { type: "item", id: "typeBow" } },
  { id: "well-wisher", title: "소원 우물 단골", how: `소원 우물에서 ${ACHIEVEMENT_GOALS.wishes}번 소원을 빈다.`, icon: { type: "ui", name: "coinBig" } },
];

/** Everything the achievement rules look at, gathered from the save and the repo being played. */
export interface AchievementFacts {
  stats: SaveData["stats"];
  workshop: WorkshopProgress;
  /** Quests completed in the repo being played. */
  questsDoneHere: number;
  /** The repo being played is at 100% health, at least half of it fixed by hand. */
  restoredByHand: boolean;
}

/** When each achievement is deserved. */
export const ACHIEVEMENT_RULES: Readonly<Record<AchievementId, (facts: AchievementFacts) => boolean>> = {
  "first-fix": (f) => (f.stats.realFixes ?? 0) >= 1,
  "many-fixes": (f) => (f.stats.realFixes ?? 0) >= ACHIEVEMENT_GOALS.manyFixes,
  "hand-purified": (f) => f.workshop.counts.handPurified >= 1,
  "boss-mended": (f) => f.workshop.counts.bossesMended >= 1,
  "top-marks": (f) => f.workshop.counts.raisedToS >= 1,
  "short-streak": (f) => f.workshop.bestStreak >= ACHIEVEMENT_GOALS.shortStreak,
  "long-streak": (f) => f.workshop.bestStreak >= ACHIEVEMENT_GOALS.longStreak,
  "first-quest": (f) => f.workshop.counts.questsDone >= 1,
  "board-cleared": (f) => f.questsDoneHere >= ACHIEVEMENT_GOALS.boardQuests,
  lamplighter: (f) => f.workshop.counts.lanternsLit >= ACHIEVEMENT_GOALS.lanterns,
  restored: (f) => f.restoredByHand,
  "first-squash": (f) => f.stats.bugsSquashed >= 1,
  "monster-hunter": (f) => f.stats.bugsSquashed >= ACHIEVEMENT_GOALS.monsters,
  "first-dungeon": (f) => f.stats.dungeonsCleared >= 1,
  "sharp-eye": (f) => f.stats.fixesPicked >= ACHIEVEMENT_GOALS.fixesPicked,
  "well-wisher": (f) => f.stats.wishes >= ACHIEVEMENT_GOALS.wishes,
};

/** Achievement ids, for validating a loaded save. */
export const ACHIEVEMENT_IDS: ReadonlySet<string> = new Set(ACHIEVEMENTS.map((achievement) => achievement.id));

/**
 * True when Repo Health is 100% (every bug fixed or sealed) and at least
 * half of all the bugs were really fixed in the code, not sealed.
 */
export function isRestoredByHand(analysis: RepoAnalysis, progress: RepoProgress): boolean {
  const health = repoHealth(analysis, progress);
  return health.fixed > 0 && health.fixed + health.sealed === health.total && health.fixed * 2 >= health.total;
}

/** Gathers the facts for the achievement rules. */
export function achievementFacts(save: SaveData, key: string, analysis: RepoAnalysis): AchievementFacts {
  const progress = getProgress(save, key);
  return {
    stats: save.stats,
    workshop: workshopOf(save),
    questsDoneHere: progress.quests?.done.length ?? 0,
    restoredByHand: isRestoredByHand(analysis, progress),
  };
}

/** The achievements the facts deserve that are not earned yet, in gallery order. */
export function newAchievements(facts: AchievementFacts): Achievement[] {
  const earned = new Set(facts.workshop.achievements);
  return ACHIEVEMENTS.filter((achievement) => !earned.has(achievement.id) && ACHIEVEMENT_RULES[achievement.id](facts));
}

/** Records the newly deserved achievements in the save (each one once). Same save when there are none. */
export function unlockAchievements(save: SaveData, key: string, analysis: RepoAnalysis): { save: SaveData; unlocked: Achievement[] } {
  const unlocked = newAchievements(achievementFacts(save, key, analysis));
  if (unlocked.length === 0) return { save, unlocked };
  const record = workshopOf(save);
  const achievements = [...record.achievements, ...unlocked.map((achievement) => achievement.id)];
  return { save: { ...save, workshop: { ...record, achievements } }, unlocked };
}
