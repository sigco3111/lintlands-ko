/**
 * Friendly loading-screen messages, shared by the real analysis and the demo
 * so both feel the same.
 */
import type { AnalyzeProgress } from "@/lib/types";

export type ProgressCallback = (progress: AnalyzeProgress) => void;

const STAGE_LABELS: Record<AnalyzeProgress["stage"], string> = {
  listing: "왕국 지도를 읽는 중…",
  downloading: "두루마리를 펼치는 중…",
  linting: "버그 냄새를 맡는 중…",
  building: "왕국을 일으키는 중…",
  done: "왕국이 기다려요!",
};

/** Builds a progress event; countable stages get "12/40" appended to the label. */
export function progressEvent(stage: AnalyzeProgress["stage"], done = 0, total = 0): AnalyzeProgress {
  const label = total > 0 ? `${STAGE_LABELS[stage]} ${done}/${total}` : STAGE_LABELS[stage];
  return { stage, done, total, label };
}
