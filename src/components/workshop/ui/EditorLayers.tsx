"use client";

/**
 * Everything drawn over the code: the first-run help or "pick a file" when
 * no file is open, the loading / failed state of a file (with Retry), the
 * forge moment and purified banner, and warnings (Polish on broken code).
 */
import { useState } from "react";
import type { ShownMoment, Tick } from "../hooks/useForging";
import { markHelpSeen, useHelpSeen } from "../hooks/useHelpSeen";
import { ForgeMomentCard, PurifiedBanner } from "./ForgeMoment";
import { HelpPanel } from "./HelpPanel";

interface EditorLayersProps {
  active: string | null;
  loaded: boolean;
  loadError: string | null;
  onRetry: (path: string) => void;
  moment: ShownMoment | null;
  onMomentDone: () => void;
  tick: Tick | null;
}

export function EditorLayers({ active, loaded, loadError, onRetry, moment, onMomentDone, tick }: EditorLayersProps) {
  const helpSeen = useHelpSeen();
  const [bannerDone, setBannerDone] = useState<number | null>(null);
  const showBanner = moment !== null && moment.moment.purified.length > 0 && bannerDone !== moment.id;

  return (
    <>
      {active === null && (
        <div className="ws-editor-state ws-editor-empty">
          {helpSeen ? (
            <p>왼쪽 마을에서 파일을 고르거나 Ctrl/Cmd+P로 이름을 입력해 여세요.</p>
          ) : (
            <HelpPanel onDismiss={markHelpSeen} dismissLabel="알겠어요" />
          )}
        </div>
      )}
      {active !== null && !loaded && (
        <div className="ws-editor-state">
          {loadError ? (
            <>
              <p className="ws-load-error">{loadError}</p>
              <button type="button" className="px-btn gold small" onClick={() => onRetry(active)}>
                다시 시도
              </button>
            </>
          ) : (
            <p className="ws-faint">두루마리를 펼치는 중…</p>
          )}
        </div>
      )}
      {moment && <ForgeMomentCard key={moment.id} shown={moment} onDone={onMomentDone} />}
      {showBanner && <PurifiedBanner key={`banner-${moment.id}`} shown={moment} onDone={() => setBannerDone(moment.id)} />}
      {tick?.tone === "warn" && (
        <p key={tick.id} className="ws-toast" role="alert">
          {tick.text}
        </p>
      )}
    </>
  );
}
