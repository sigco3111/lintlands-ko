"use client";

/**
 * The Workshop's top bar: where you are (repo › folders › file), what you
 * have (coins and level from the save, ticking up when a forge pays), and
 * the big actions (Forge, Forge all, Polish, Back to the world), each with
 * its shortcut printed on it.
 */
import { PixelSprite } from "@/components/overlays/parts/PixelSprite";
import { uiIcon } from "@/components/overlays/parts/sprites";
import { useTweenedNumber } from "@/components/hud/useTweenedNumber";
import { PixelButton } from "@/components/ui/kit";
import type { MouseEvent } from "react";
import { levelForXp } from "@/lib/game";
import { useStore } from "@/lib/game/useStore";
import type { SaveData, Store } from "@/lib/types";
import { ShortcutKeys, clip, useShortcutText } from "./bits";

/** Longest repo name and path part drawn in the breadcrumbs. */
const MAX_CRUMB_LENGTH = 40;

interface TopBarProps {
  repoName: string;
  activePath: string | null;
  save: Store<SaveData>;
  /** A file is open and loaded. */
  canForge: boolean;
  /** The file in front has unforged typing: the Forge button glows. */
  hot: boolean;
  /** How many files have unforged typing. */
  dirtyCount: number;
  canPolish: boolean;
  busy: boolean;
  onForge: () => void;
  onForgeAll: () => void;
  onPolish: () => void;
  onHelp: () => void;
  onBack: () => void;
}

/** Clicking a toolbar button leaves the keyboard where it was (in the code), like a desktop editor; Tab still reaches the buttons. */
function keepFocus(event: MouseEvent) {
  event.preventDefault();
}

function Breadcrumbs({ repoName, path }: { repoName: string; path: string | null }) {
  const parts = path ? path.split("/").filter(Boolean) : [];
  return (
    <ol className="ws-crumbs" aria-label="위치">
      <li className="ws-crumb-repo">{clip(repoName, MAX_CRUMB_LENGTH)}</li>
      {parts.map((part, i) => (
        <li key={`${i}:${part}`} className={i === parts.length - 1 ? "ws-crumb-file" : undefined}>
          {clip(part, MAX_CRUMB_LENGTH)}
        </li>
      ))}
    </ol>
  );
}

function Purse({ save }: { save: Store<SaveData> }) {
  const coins = useStore(save, (s) => s.coins);
  const xp = useStore(save, (s) => s.xp);
  const shownCoins = useTweenedNumber(coins);
  const level = levelForXp(xp);
  return (
    <div className="ws-purse" aria-label={`코인 ${coins}개, ${level.level}레벨`}>
      <span className="ws-purse-coins">
        <PixelSprite sprite={uiIcon("coin")} scale={2} />
        <span className="tabular-nums">{shownCoins}</span>
      </span>
      <span className="ws-purse-level" title={level.title}>
        Lv {level.level}
      </span>
    </div>
  );
}

export function TopBar(props: TopBarProps) {
  const { repoName, activePath, save, canForge, hot, dirtyCount, canPolish, busy } = props;
  const forgeText = useShortcutText("forge");
  const forgeAllText = useShortcutText("forgeAll");
  const polishText = useShortcutText("polish");
  return (
    <header className="ws-top">
      <div className="ws-top-title">
        <span className="font-title ws-logo">작업실</span>
        <Breadcrumbs repoName={repoName} path={activePath} />
      </div>
      <Purse save={save} />
      <div className="ws-actions" role="toolbar" aria-label="작업실 동작">
        <PixelButton
          tone="gold"
          small
          className={hot ? "ws-forge-hot" : undefined}
          disabled={!canForge}
          aria-busy={busy}
          onMouseDown={keepFocus}
          onClick={props.onForge}
          title={`저장: 코드를 저장하고 다시 검사해 세계를 갱신해요(${forgeText})`}
          data-ws-primary
        >
          {busy ? "저장 중…" : "저장"} <ShortcutKeys command="forge" />
        </PixelButton>
        {dirtyCount > 1 && (
          <PixelButton tone="cream" small onMouseDown={keepFocus} onClick={props.onForgeAll} title={`저장 안 된 입력이 있는 모든 파일 저장(${forgeAllText})`}>
            모두 저장 {dirtyCount} <ShortcutKeys command="forgeAll" />
          </PixelButton>
        )}
        <PixelButton tone="sky" small disabled={!canPolish} onMouseDown={keepFocus} onClick={props.onPolish} title={`다듬기: Ruff로 코드 포맷(${polishText})`}>
          다듬기 <ShortcutKeys command="polish" />
        </PixelButton>
        <PixelButton tone="cream" small onClick={props.onHelp} aria-label="작업실 사용법" title="작업실 사용법">
          ?
        </PixelButton>
        <PixelButton tone="rose" small onClick={props.onBack} title={dirtyCount > 0 ? "저장하지 않은 입력은 다음을 위해 여기 남아요" : "세계로 돌아가기"}>
          세계로 돌아가기 <ShortcutKeys command="back" />
        </PixelButton>
      </div>
    </header>
  );
}
