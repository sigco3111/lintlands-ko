"use client";

/**
 * The pause menu: resume, jump to the Workshop / bag / codex / wardrobe,
 * sound and screen-shake settings, a controls cheat-sheet, and "Leave world"
 * (with a confirm step, although progress is always saved).
 */
import { useState, type ReactNode } from "react";
import { KeyCap, Modal, PixelButton } from "@/components/ui/kit";
import { setSettings } from "@/lib/game";
import { useStore } from "@/lib/game/useStore";
import type { OverlayProps, OverlayRequest } from "./types";

/** What each key does, for the cheat-sheet. Matches the engine's key bindings. */
const CONTROLS: readonly { action: string; keys: readonly string[] }[] = [
  { action: "이동", keys: ["WASD", "방향키"] },
  { action: "공격", keys: ["스페이스", "J", "클릭"] },
  { action: "대시", keys: ["쉬프트", "K"] },
  { action: "체력 물약 마시기", keys: ["Q"] },
  { action: "상호작용 / 빛나는 줄 고치기", keys: ["E", "엔터"] },
  { action: "가방", keys: ["I", "B"] },
  { action: "도감", keys: ["C"] },
  { action: "작업실", keys: ["F"] },
  { action: "지도", keys: ["M"] },
  { action: "메뉴", keys: ["Esc", "Tab"] },
];

const SHORTCUTS: readonly { label: string; request: OverlayRequest; tone: "sky" | "grape" | "rose" }[] = [
  { label: "가방", request: { kind: "bag" }, tone: "sky" },
  { label: "도감", request: { kind: "codex" }, tone: "grape" },
  { label: "옷장", request: { kind: "wardrobe" }, tone: "rose" },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-bold text-ink-soft">{title}</h3>
      {children}
    </section>
  );
}

function VolumeSlider({ label, value, onChange, onRelease }: { label: string; value: number; onChange: (value: number) => void; onRelease?: () => void }) {
  const percent = Math.round(value * 100);
  return (
    <label className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2">
      <span className="font-semibold">{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        onChange={(event) => onChange(Number(event.target.value) / 100)}
        onPointerUp={onRelease}
        onKeyUp={onRelease}
        className="w-full accent-grape"
        aria-valuetext={`${percent}%`}
      />
      <span className="text-right font-bold tabular-nums">{percent}%</span>
    </label>
  );
}

export default function PauseOverlay({ ctx }: OverlayProps<"pause">) {
  const settings = useStore(ctx.save, (s) => s.settings);
  const [confirmLeave, setConfirmLeave] = useState(false);

  // Only the save is updated here: the app keeps the audio engine's volumes in sync
  // with the saved settings (see useAudioSetup), so the change is heard at once.
  const updateSettings = (patch: Partial<typeof settings>) => ctx.save.set((s) => setSettings(s, patch));

  const resume = () => {
    ctx.audio.sfx("uiBack");
    ctx.close();
  };

  return (
    <Modal label="일시정지" onClose={resume} className="w-[min(720px,100%)] overflow-y-auto p-5">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-title text-pixel-md leading-relaxed">일시정지</h2>
        <PixelButton onClick={resume}>계속하기 ▶</PixelButton>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Section title="이동">
            <div className="flex flex-wrap">
              {SHORTCUTS.map((shortcut) => (
                <PixelButton
                  key={shortcut.label}
                  tone={shortcut.tone}
                  onClick={() => {
                    ctx.audio.sfx("uiSelect");
                    ctx.open(shortcut.request);
                  }}
                >
                  {shortcut.label}
                </PixelButton>
              ))}
              <PixelButton
                tone="cream"
                onClick={() => {
                  ctx.audio.sfx("uiSelect");
                  ctx.openWorkshop();
                }}
              >
                작업실
              </PixelButton>
            </div>
          </Section>

          <Section title="설정">
            <VolumeSlider label="효과음" value={settings.sfx} onChange={(sfx) => updateSettings({ sfx })} onRelease={() => ctx.audio.sfx("coin")} />
            <VolumeSlider label="음악" value={settings.music} onChange={(music) => updateSettings({ music })} />
            <label className="flex cursor-pointer items-center gap-2 font-semibold">
              <input type="checkbox" className="h-5 w-5 accent-grape" checked={settings.screenShake} onChange={(event) => updateSettings({ screenShake: event.target.checked })} />
              화면 흔들림
            </label>
          </Section>

          <div className="mt-auto border-t-4 border-cream-deep pt-3">
            {confirmLeave ? (
              <div className="anim-pop flex flex-col gap-1">
                <p className="font-semibold">이 세계를 떠날까요? 진행 상황은 저장돼요.</p>
                <div className="flex flex-wrap">
                  <PixelButton tone="cream" onClick={() => setConfirmLeave(false)}>
                    머물기
                  </PixelButton>
                  <PixelButton
                    tone="berry"
                    onClick={() => {
                      ctx.audio.sfx("uiBack");
                      ctx.exitToTitle();
                    }}
                  >
                    세계 떠나기
                  </PixelButton>
                </div>
              </div>
            ) : (
              <PixelButton tone="berry" onClick={() => setConfirmLeave(true)}>
                세계 떠나기…
              </PixelButton>
            )}
          </div>
        </div>

        <Section title="조작법">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-[15px]">
            {CONTROLS.map((control) => (
              <div key={control.action} className="contents">
                <dt className="font-bold">{control.action}</dt>
                <dd className="flex flex-wrap items-center gap-y-1">
                  {control.keys.map((key) => (
                    <KeyCap key={key}>{key}</KeyCap>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </Modal>
  );
}
