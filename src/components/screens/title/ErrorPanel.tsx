"use client";

/**
 * Shown on the title screen when building a world failed. It explains what
 * happened in plain words (the analysis already wrote a friendly message),
 * counts down when GitHub asked us to wait, and always offers a way to keep
 * playing: try again, or the offline Demo Kingdom.
 */
import { useEffect, useState } from "react";
import type { AudioApi } from "@/game/bridge";
import { Modal, PixelButton } from "@/components/ui/kit";
import { targetLabel, type FlowError, type WorldTarget } from "@/components/app/flow";
import { EXAMPLE_REPOS } from "./recentRepos";

/** A headline for each kind of failure; the message from the error goes underneath. */
const HEADLINES: Record<FlowError["code"], string> = {
  bad_input: "음, 저장소 이름이 아닌 것 같아요",
  not_found: "그 왕국은 지도에 없어요",
  rate_limited: "GitHub가 숨 돌릴 시간이 필요해요",
  no_python: "Python이 없어요!",
  upstream: "GitHub가 잠시 불안정해요",
  network: "GitHub로 가는 길이 막혔어요",
  linter_failed: "버그 탐지기가 깨어나지 않아요",
  aborted: "취소됨",
  unknown: "무언가 어긋났어요",
};

const NO_PYTHON_NOTE = "린트랜드는 지금은 Python만 이해해요. 이런 저장소는 Python이 가득해요:";

/** Seconds left before "Try again" makes sense (counts down once per second). */
function useCountdown(seconds: number | undefined): number {
  const [left, setLeft] = useState(Math.max(0, Math.ceil(seconds ?? 0)));
  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);
  return left;
}

function formatWait(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0 ? `${minutes}:${String(rest).padStart(2, "0")}` : `${rest}s`;
}

interface Props {
  error: FlowError;
  audio: AudioApi;
  onRetry: () => void;
  onDemo: () => void;
  onPick: (target: WorldTarget) => void;
  onClose: () => void;
}

export function ErrorPanel({ error, audio, onRetry, onDemo, onPick, onClose }: Props) {
  const wait = useCountdown(error.retryAfterSec);
  const isNoPython = error.code === "no_python";

  const click = (action: () => void) => () => {
    audio.sfx("uiSelect");
    action();
  };

  return (
    <Modal label="세계를 만들지 못했어요" onClose={onClose} className="flex w-[min(560px,100%)] flex-col gap-3 p-6">
      <h2 className="font-title text-pixel-sm leading-relaxed text-berry">{HEADLINES[error.code]}</h2>
      <p className="font-semibold">{error.message}</p>
      {error.target.kind === "repo" && <p className="text-ink-soft">Repo: {targetLabel(error.target)}</p>}

      {isNoPython && (
        <div className="flex flex-col gap-1">
          <p className="text-ink-soft">{NO_PYTHON_NOTE}</p>
          <div className="flex flex-wrap">
            {EXAMPLE_REPOS.map((name) => {
              const [owner, repo] = name.split("/");
              return (
                <PixelButton key={name} tone="cream" small onClick={click(() => onPick({ kind: "repo", owner, repo }))}>
                  {name}
                </PixelButton>
              );
            })}
          </div>
        </div>
      )}

      {wait > 0 && (
        <p className="font-bold text-ink" aria-live="polite">
          다시 시도할 수 있어요: <span className="text-grape">{formatWait(wait)}</span>후에, 또는 기다리는 동안 데모를 해 보세요.
        </p>
      )}

      <div className="mt-2 flex flex-wrap justify-end gap-1">
        <PixelButton tone="cream" onClick={click(onClose)}>
          닫기
        </PixelButton>
        {!isNoPython && (
          <PixelButton tone="sky" disabled={wait > 0} onClick={click(onRetry)}>
            다시 시도
          </PixelButton>
        )}
        <PixelButton onClick={click(onDemo)}>대신 데모 왕국 해 보기</PixelButton>
      </div>
    </Modal>
  );
}
