"use client";

/**
 * The one popup the Workshop can have open at a time: the bug card next to a
 * monster, quick-open, the revert confirmation, the diff view, or help.
 */
import { PixelButton } from "@/components/ui/kit";
import type { SealPlan } from "@/lib/game/seal";
import type { FileChange, LiveFinding, QuickFix, WorkspaceEntry } from "@/lib/workspace/contract";
import { BugCard } from "./BugCard";
import { clip } from "./bits";
import { DiffView } from "./DiffView";
import { HelpPanel } from "./HelpPanel";
import type { CardAnchor } from "./placement";
import { Popup } from "./Popup";
import { QuickOpen } from "./QuickOpen";

export type PopupState =
  | null
  | { kind: "bug"; line: number; ids: string[]; anchor: CardAnchor }
  | { kind: "quickOpen" }
  | { kind: "revert"; path: string }
  | { kind: "diff"; path: string }
  | { kind: "help" };

interface WorkshopPopupsProps {
  popup: PopupState;
  entries: readonly WorkspaceEntry[];
  changes: readonly FileChange[];
  liveFindings: readonly LiveFinding[] | null;
  fixReady: boolean;
  onClose: () => void;
  onOpen: (path: string) => void;
  onUseFix: (fix: QuickFix) => void;
  sealPlan: (live: LiveFinding) => SealPlan;
  onUseSeal: (live: LiveFinding) => void;
  /** True for a bug whose monster still stands: it can't be fixed or ignored yet (src/lib/game/guard.ts). */
  isGuarded: (live: LiveFinding) => boolean;
  onRevert: (path: string) => void;
  onDismissHelp: () => void;
}

/** The findings a card shows: the ones drawn on the line, or (if a newer check renamed them) whatever is on that line now. */
function cardFindings(all: readonly LiveFinding[], ids: readonly string[], line: number): LiveFinding[] {
  const byId = all.filter((live) => ids.includes(live.finding.id));
  return byId.length > 0 ? byId : all.filter((live) => live.finding.line === line);
}

export function WorkshopPopups(props: WorkshopPopupsProps) {
  const { popup, onClose } = props;
  if (popup === null) return null;

  switch (popup.kind) {
    case "bug":
      return (
        <div className="ws-card-layer" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
          <BugCard
            findings={cardFindings(props.liveFindings ?? [], popup.ids, popup.line)}
            anchor={popup.anchor}
            fixReady={props.fixReady}
            onUseFix={props.onUseFix}
            sealPlan={props.sealPlan}
            onUseSeal={props.onUseSeal}
            isGuarded={props.isGuarded}
            onClose={onClose}
          />
        </div>
      );
    case "quickOpen":
      return <QuickOpen entries={props.entries} onOpen={props.onOpen} onClose={onClose} />;
    case "diff": {
      const change = props.changes.find((candidate) => candidate.path === popup.path);
      return <DiffView path={popup.path} original={change?.original ?? ""} saved={change?.saved ?? ""} onClose={onClose} />;
    }
    case "revert":
      return (
        <Popup label="파일 되돌리기" onClose={onClose} className="ws-confirm">
          <h2 className="font-title ws-confirm-title">이 파일을 되돌릴까요?</h2>
          <p>
            <code>{clip(popup.path, 80)}</code> 은(는) 저장소의 원래 텍스트로 돌아가요. 저장한 편집과 저장하지 않은 입력은 사라져요.
          </p>
          <p className="ws-faint-ink">버그가 몬스터로 다시 돌아와요(불이익 없음).</p>
          <div className="ws-confirm-actions">
            <PixelButton tone="cream" small onClick={onClose} data-autofocus>
              편집 유지
            </PixelButton>
            <PixelButton tone="berry" small onClick={() => props.onRevert(popup.path)}>
              되돌리기
            </PixelButton>
          </div>
        </Popup>
      );
    case "help":
      return (
        <Popup label="작업실 사용법" onClose={onClose} className="ws-help-popup">
          <HelpPanel onDismiss={props.onDismissHelp} dismissLabel="코드로 돌아가기" />
        </Popup>
      );
  }
}
