"use client";

/**
 * The status bar under the editor: is the live check running, what would a
 * forge change right now ("Ready to forge: 2 fixes · 1 new"), the last forge
 * ("Forged orders.py ✓"), and where the cursor is.
 */
import { useStore } from "@/lib/game/useStore";
import type { Store } from "@/lib/types";
import type { CheckStatus } from "../hooks/useLiveCheck";
import type { Tick } from "../hooks/useForging";

const CHECK_LABELS: Readonly<Record<CheckStatus, string>> = {
  off: "이 파일 형식에는 몬스터가 없어요",
  checking: "몬스터를 찾는 중…",
  ready: "실시간 검사 켜짐",
  failed: "실시간 검사 사용 불가",
};

interface StatusBarProps {
  hasFile: boolean;
  checkStatus: CheckStatus;
  /** "Ready to forge: 2 fixes", or null when there is nothing to say. */
  forgeText: string | null;
  tick: Tick | null;
  /** The cursor position (its own store: it changes on every key). */
  cursor: Store<{ line: number; col: number }>;
  language: string;
  /** Files with unforged typing (kept when the Workshop closes, and the bar says so). */
  dirtyCount: number;
}

export function StatusBar({ hasFile, checkStatus, forgeText, tick, cursor, language, dirtyCount }: StatusBarProps) {
  const { line, col } = useStore(cursor, (position) => position);
  return (
    <footer className="ws-status">
      {hasFile && (
        <>
          <span className={`ws-check ws-check-${checkStatus}`}>{CHECK_LABELS[checkStatus]}</span>
          {forgeText && (
            <span className="ws-forge-preview" data-testid="forge-preview">
              {forgeText}
            </span>
          )}
        </>
      )}
      <span className="ws-status-spacer" />
      <span role="status" aria-live="polite" className="ws-tick-slot">
        {tick && (
          <span key={tick.id} className={`ws-tick ws-tick-${tick.tone}`}>
            {tick.text}
          </span>
        )}
      </span>
      {dirtyCount > 0 && (
        <span className="ws-kept-note" title="저장하지 않은 입력은 다음 방문까지 유지돼요. 저장하면 세계에 반영돼요">
          {dirtyCount === 1 ? "1 unsaved file" : `저장 안 된 파일 ${dirtyCount}개`}, 나가도 유지돼요
        </span>
      )}
      {hasFile && (
        <>
          <span>
            줄 {line}, 열 {col}
          </span>
          <span>{language}</span>
        </>
      )}
    </footer>
  );
}
