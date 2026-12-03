"use client";

/**
 * The Bugs tab: every live finding of the file in front, top to bottom.
 * Clicking one moves the cursor to it (and Ctrl/Cmd+. there opens its card).
 */
import { SEVERITY_INFO } from "@/components/overlays/parts/monsterText";
import { MONSTERS } from "@/lib/game/catalog";
import { lookOf } from "@/lib/game/monsterLooks";
import type { LiveFinding } from "@/lib/workspace/contract";
import type { CheckStatus } from "../../hooks/useLiveCheck";
import { ShortcutKeys, clip } from "../bits";
import { MonsterThumb } from "../MonsterThumb";

/** Longest message shown in a list row. */
const MAX_ROW_MESSAGE = 90;
/** The list stops here; a huge generated file can have thousands of findings. */
const MAX_ROWS = 200;
const MONSTER_BOX = 24;

interface BugsTabProps {
  python: boolean;
  findings: readonly LiveFinding[] | null;
  status: CheckStatus;
  /** The text has unforged typing. */
  dirty: boolean;
  onJump: (finding: LiveFinding) => void;
}

export function BugsTab({ python, findings, status, dirty, onJump }: BugsTabProps) {
  if (!python) return <p className="ws-sheet-note">Python 파일에만 몬스터가 있어요. 이 파일은 읽고 편집하기만 할 수 있어요.</p>;
  if (findings === null) return <p className="ws-sheet-note">{status === "failed" ? "지금은 버그 탐지기를 쓸 수 없어요." : "몬스터를 찾는 중…"}</p>;
  if (findings.length === 0) {
    return (
      <div className="ws-sheet-note ws-all-clear">
        <p className="font-title">모두 깨끗해요!</p>
        <p>{dirty ? "이 코드에는 몬스터가 없어요. 저장하면 진짜가 돼요." : "이 파일에는 몬스터가 없어요."}</p>
      </div>
    );
  }

  const shown = findings.slice(0, MAX_ROWS);
  return (
    <div>
      <p className="ws-sheet-note">
        {findings.length} {findings.length === 1 ? "monster" : "monsters"} 실시간 코드에 있어요. <ShortcutKeys command="nextBug" /> next, <ShortcutKeys command="bugCard" /> card
      </p>
      <ul className="ws-bug-list">
        {shown.map((live) => {
          const { finding } = live;
          return (
            <li key={finding.id}>
              <button type="button" className="ws-bug-row" onClick={() => onJump(live)}>
                <MonsterThumb kind={finding.monster} size={MONSTER_BOX} look={lookOf(finding)} />
                <span className="min-w-0 flex-1">
                  <span className="ws-bug-row-title">
                    {finding.title} <span style={{ color: SEVERITY_INFO[finding.severity].color }}>{MONSTERS[finding.monster].name}</span>
                  </span>
                  <span className="ws-bug-row-message">{clip(finding.message, MAX_ROW_MESSAGE)}</span>
                </span>
                <span className="ws-bug-row-line">
                  L{finding.line}
                  {live.quickFix && (
                    <span className="ws-scroll-mark" title="자동 수정 가능">
                      ✦
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {findings.length > shown.length && <p className="ws-sheet-note">…and {findings.length - shown.length} more.</p>}
    </div>
  );
}
