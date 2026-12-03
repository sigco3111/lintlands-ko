/**
 * Checking a quest against the code as it is *now*.
 *
 * `checkQuest` is a pure test: it reads the current analysis (and, for the
 * monster-squashing chore, the repo progress) and says whether the quest is
 *   open  still to do,
 *   done  its job is finished ("this function now has a docstring"),
 *   gone  its target no longer exists (the function was renamed or deleted,
 *         or the chore can no longer be finished), so it is quietly replaced.
 * Nothing is remembered between checks, so a reload can't confuse it, and
 * shifting line numbers can't either: targets are found by name, rule,
 * message and line text, never by line number.
 *
 * One exception keeps it honest: while a file has a syntax error, Ruff can't
 * see its other bugs at all, so their absence proves nothing. A "Fix it for
 * real" or "Raise the grade" quest about such a file waits until the syntax
 * error is mended (breaking the code never counts as fixing it).
 *
 * A bug SEALED with `# noqa` is gone from the code but not fixed: a "Fix it
 * for real" quest about it, or a "Purify by hand" quest whose file was
 * finished with a seal, is quietly replaced ("gone") instead of paying.
 *
 * `describeQuest` turns a saved spec plus its check into what the board shows.
 */
import { MAX_OUTLINE_COMMENTS } from "@/lib/analysis/outline";
import { SYNTAX_CODE } from "@/lib/analysis/rules";
import { clipPath } from "@/lib/analysis/repoText";
import { fileTally, goneFindings, isSealed } from "@/lib/game/progress";
import type { AnalyzedFile, Definition, RepoAnalysis, RepoProgress } from "@/lib/types";
import { QUEST_REWARDS, isSameBug } from "./quests";
import type { Quest, QuestTarget } from "./quests";
import { PLAIN_FIXES, bugCount, isSpecialMethod, minScoreFor, questableFiles } from "./questsFind";
import type { QuestSpec, TidyQuestSpec, TidyTask } from "./questsTypes";

/** File paths in quest titles are clipped (from the left) to this many characters. */
export const TITLE_PATH_CHARS = 40;

export type QuestState = "open" | "done" | "gone";

export interface QuestCheck {
  state: QuestState;
  /** Where "go there" leads right now. */
  target: QuestTarget;
  /** Steps done so far and steps needed, for quests that have steps. */
  current?: number;
  goal?: number;
  /** Grade quests: the file's score right now. */
  score?: number;
}

/** Definitions the "any docstring" chore counts: like the "document" quests, it skips `__init__` and friends. */
function documentable(file: AnalyzedFile): Definition[] {
  return file.outline.definitions.filter((definition) => !isSpecialMethod(definition.name));
}

/** Grades from best to worst, so a smaller index is a better grade. */
const GRADE_ORDER = ["S", "A", "B", "C"] as const;

function fileAt(analysis: RepoAnalysis, path: string): AnalyzedFile | null {
  return questableFiles(analysis).find((file) => file.path === path) ?? null;
}

const gone = (path: string): QuestCheck => ({ state: "gone", target: { path } });

/** True while Ruff can't read the file: then the absence of a bug proves nothing (see the top of this file). */
function hasSyntaxError(file: AnalyzedFile): boolean {
  return file.findings.some((finding) => finding.code === SYNTAX_CODE);
}

// ───────────────────────── Tidy-up chores ─────────────────────────

/**
 * The number a tidy-up chore watches, measured now. The chore is done once
 * it has climbed `goal` above the number measured when it was posted.
 * Null when it can't be measured any more (the chore's file is gone).
 */
export function tidyMeasure(task: TidyTask, path: string, analysis: RepoAnalysis, progress: RepoProgress): number | null {
  const files = questableFiles(analysis);
  switch (task) {
    case "fixAny":
      return files.reduce((sum, file) => sum + fileTally(file, progress).fixed, 0);
    case "documentAny":
      return files.reduce((sum, file) => sum + documentable(file).filter((d) => d.docstring !== null).length, 0);
    case "squash": {
      const defeated = new Set(progress.defeated);
      return files.reduce((sum, file) => sum + file.findings.filter((f) => defeated.has(f.id)).length, 0);
    }
    case "comment": {
      const file = fileAt(analysis, path);
      return file ? file.outline.comments.length : null;
    }
  }
}

/** How many more steps the code still allows: bugs left to fix, functions left to document… */
export function tidyRoom(task: TidyTask, path: string, analysis: RepoAnalysis, progress: RepoProgress): number {
  const files = questableFiles(analysis);
  switch (task) {
    case "fixAny":
      return files.reduce((sum, file) => sum + bugCount(file), 0);
    case "documentAny":
      return files.reduce((sum, file) => sum + documentable(file).filter((d) => d.docstring === null).length, 0);
    case "squash": {
      const defeated = new Set(progress.defeated);
      return files.reduce((sum, file) => sum + file.findings.filter((f) => !defeated.has(f.id)).length, 0);
    }
    case "comment": {
      const file = fileAt(analysis, path);
      return file ? Math.max(0, MAX_OUTLINE_COMMENTS - file.outline.comments.length) : 0;
    }
  }
}

/** A good file to start an "anywhere" chore in: the first that still has something to do. */
function suggestedPath(spec: TidyQuestSpec, analysis: RepoAnalysis, progress: RepoProgress): string {
  const files = questableFiles(analysis);
  const defeated = new Set(progress.defeated);
  const hasWork = (file: AnalyzedFile): boolean => {
    switch (spec.task) {
      case "fixAny":
        return bugCount(file) > 0;
      case "documentAny":
        return documentable(file).some((d) => d.docstring === null);
      case "squash":
        return file.findings.some((f) => !defeated.has(f.id));
      case "comment":
        return file.path === spec.path;
    }
  };
  return files.find(hasWork)?.path ?? spec.path;
}

function checkTidy(spec: TidyQuestSpec, analysis: RepoAnalysis, progress: RepoProgress): QuestCheck {
  const measure = tidyMeasure(spec.task, spec.path, analysis, progress);
  if (measure === null) return gone(spec.path);
  const current = Math.min(spec.goal, Math.max(0, measure - spec.baseline));
  const target = { path: suggestedPath(spec, analysis, progress) };
  if (current >= spec.goal) return { state: "done", target, current, goal: spec.goal };
  const stillPossible = tidyRoom(spec.task, spec.path, analysis, progress) >= spec.goal - current;
  return { state: stillPossible ? "open" : "gone", target, current, goal: spec.goal };
}

// ─────────────────────────── Checking ───────────────────────────

/** Is the quest open, done or gone, judged only from the code as it is now (and the repo progress)? */
export function checkQuest(spec: QuestSpec, analysis: RepoAnalysis, progress: RepoProgress): QuestCheck {
  if (spec.kind === "tidy") return checkTidy(spec, analysis, progress);
  const file = fileAt(analysis, spec.path);
  if (!file) return gone(spec.path);

  switch (spec.kind) {
    case "fix": {
      const bug = file.findings.find((finding) => isSameBug(spec, finding));
      const hidden = spec.code !== SYNTAX_CODE && hasSyntaxError(file);
      const target = { path: spec.path, line: bug?.line ?? spec.line };
      if (bug || hidden) return { state: "open", target };
      const sealed = goneFindings(file).some((finding) => isSealed(progress, finding) && isSameBug(spec, finding));
      return { state: sealed ? "gone" : "done", target };
    }
    case "document": {
      const matches = file.outline.definitions.filter((definition) => definition.name === spec.name);
      if (matches.length === 0) return gone(spec.path);
      const documented = matches.every((definition) => definition.docstring !== null);
      return { state: documented ? "done" : "open", target: { path: spec.path, line: matches[0].line, name: spec.name } };
    }
    case "grade": {
      const reached = GRADE_ORDER.indexOf(file.quality.grade) <= GRADE_ORDER.indexOf(spec.to) && !hasSyntaxError(file);
      const goal = minScoreFor(spec.to);
      const current = Math.min(goal, file.quality.score);
      return { state: reached ? "done" : "open", target: { path: spec.path }, current, goal, score: file.quality.score };
    }
    case "purify": {
      const left = bugCount(file);
      const current = Math.max(0, spec.bugs - left);
      const state = left > 0 ? "open" : fileTally(file, progress).sealed > 0 ? "gone" : "done";
      return { state, target: { path: spec.path, line: file.findings[0]?.line }, current, goal: spec.bugs };
    }
  }
}

// ─────────────────────────── Describing ───────────────────────────

/** "Fix any bug" / "Fix any 2 bugs". */
function counted(goal: number, one: string, many: string): string {
  return goal === 1 ? one : many.replace("#", String(goal));
}

function titleOf(spec: QuestSpec, check: QuestCheck): string {
  const where = clipPath(spec.path, TITLE_PATH_CHARS);
  switch (spec.kind) {
    case "fix": {
      const action = Object.hasOwn(PLAIN_FIXES, spec.code) ? PLAIN_FIXES[spec.code] : `"${spec.rule}" 수정`;
      return `${where} ${check.target.line ?? spec.line}번째 줄: ${action}`;
    }
    case "document":
      return spec.defKind === "class" ? `${where}의 클래스 ${spec.name}에 문서화하기` : `${where}의 ${spec.name}()에 문서화하기`;
    case "grade":
      return `${where}을(를) ${spec.from}에서 ${spec.to}로 올리기`;
    case "purify":
      return `${where} 손수 정화하기`;
    case "tidy":
      switch (spec.task) {
        case "fixAny":
          return counted(spec.goal, "아무 버그나 진짜로 수정하기", "아무 버그 #개를 진짜로 수정하기");
        case "documentAny":
          return counted(spec.goal, "아무 함수에 독스트링 달기", "아무 함수 #개에 독스트링 달기");
        case "squash":
          return counted(spec.goal, "몬스터 한 마리 제압하기", "몬스터 #마리 제압하기");
        case "comment":
          return `${where}에 메모 남기기`;
      }
  }
}

function descriptionOf(spec: QuestSpec, check: QuestCheck): string {
  switch (spec.kind) {
    case "fix":
      return spec.message;
    case "document":
      return "독스트링을 달면 던전 방에 불이 켜져요.";
    case "grade": {
      const goal = minScoreFor(spec.to);
      return check.score === undefined
        ? `${goal}점에 도달하세요.`
        : `${goal}점에 도달하세요(현재 ${check.score}점): 독스트링, 타입 힌트, 버그 줄이기가 모두 도움이 돼요.`;
    }
    case "purify":
      return spec.bugs === 1 ? "에디터에서 마지막 버그를 고치세요(무시하기는 안 돼요)." : `에디터에서 버그 ${spec.bugs}개를 모두 고치세요(무시하기는 안 돼요).`;
    case "tidy":
      switch (spec.task) {
        case "fixAny":
          return "어느 파일이든 좋아요: 버그를 고치고 저장하세요.";
        case "documentAny":
          return "저장소 어디든 좋아요. 독스트링 하나마다 등불이 켜져요.";
        case "squash":
          return "전투도 인정돼요! 어느 던전이든 좋아요.";
        case "comment":
          return "한 줄을 따로 써서 도움이 되는 # 주석을 달고 저장하세요.";
      }
  }
}

/** What the board shows for a quest. */
export function describeQuest(spec: QuestSpec, check: QuestCheck): Quest {
  const hasSteps = check.current !== undefined && check.goal !== undefined;
  return {
    id: spec.id,
    kind: spec.kind,
    title: titleOf(spec, check),
    description: descriptionOf(spec, check),
    target: check.target,
    reward: QUEST_REWARDS[spec.kind],
    progress: {
      done: check.state === "done",
      ...(hasSteps && { current: check.state === "done" ? check.goal : check.current, goal: check.goal }),
    },
    ...(spec.kind === "fix" && { monster: spec.monster }),
  };
}

/** A completed quest, described without looking at the code (it may have changed since). */
export function describeCompleted(spec: QuestSpec): Quest {
  const goal = spec.kind === "tidy" ? spec.goal : spec.kind === "purify" ? spec.bugs : undefined;
  const line = spec.kind === "fix" || spec.kind === "document" ? spec.line : undefined;
  return describeQuest(spec, { state: "done", target: { path: spec.path, ...(line && { line }) }, current: goal, goal });
}
