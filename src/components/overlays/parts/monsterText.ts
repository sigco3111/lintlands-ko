/**
 * Display text and colours for monsters and severities, shared by the
 * codex, the notice board and the boss bug card.
 */
import type { MonsterKind, Severity } from "@/lib/types";

export const SEVERITIES: readonly Severity[] = ["minion", "elite", "boss"];

export const SEVERITY_INFO: Readonly<Record<Severity, { label: string; color: string; plural: string }>> = {
  minion: { label: "졸개", plural: "졸개", color: "#7ec850" },
  elite: { label: "정예", plural: "정예", color: "#ffa94d" },
  boss: { label: "보스", plural: "보스", color: "#e5484d" },
};

/** What kind of real code problem each monster stands for (bestiary "Embodies:" line). */
export const MONSTER_EMBODIES: Readonly<Record<MonsterKind, string>> = {
  dustBunny: "안 쓰는 import, 변수, 인자",
  todoMite: "TODO / FIXME 메모와 주석 처리된 코드",
  echoBat: "중복 코드와 사소한 스타일 실수",
  gremlin: "런타임에 터질 가능성이 높은 버그",
  phantom: "정의된 적 없는 이름",
  mimic: "무해해 보이는 함정, 예: 변경 가능한 기본 인자",
  swallowToad: "오류를 숨기는 베어 또는 지나치게 넓은 except",
  spaghetti: "너무 길거나 너무 얽힌 함수",
  keyThief: "코드에 적힌 비밀번호와 비밀 값",
  evalSerpent: "eval / exec, 셸 인젝션 등 보안 위험",
  glitchKing: "문법 오류: Python이 읽지도 못하는 코드",
};
