"use client";

/**
 * A treasure chest: the reward for well-kept code (a clean file) or for
 * purifying a dungeon. The emotional core of "good code = rewards".
 *
 * Stages:  sealed ──Space──► opening ──(burst)──► loot
 *   sealed   the chest wobbles; its glow hints at what's inside
 *   opening  chestOpen sound, flash of light, the lid flies open
 *   loot     item card with rarity effects, coins counting up, and
 *            "Why this code earned it" (the file's quality highlights)
 * Space/Enter moves to the next stage and finally closes.
 *
 * SAFETY: the loot is rolled once, when the overlay opens, and saved
 * immediately (before any animation), so closing early can neither lose the
 * reward nor open the same chest twice.
 */
import { useEffect, useRef, useState } from "react";
import { KeyCap, Modal, PixelButton } from "@/components/ui/kit";
import { equipItem, openChest } from "@/lib/game";
import type { ChestLoot as Loot } from "@/lib/game";
import { useStore } from "@/lib/game/useStore";
import { ChestLoot } from "./parts/chest/ChestLoot";
import { ChestSealed } from "./parts/chest/ChestSealed";
import { prepareChest } from "./parts/chest/chestSetup";
import { GradeBadge } from "./parts/GradeBadge";
import { PANEL_MEDIUM } from "./parts/panelSizes";
import { isConfirmKey, useCountUp, useKeyDown, useReady, useTimeout } from "./parts/hooks";
import { charmSwapText } from "./parts/itemText";
import { playCoinTick, REVEAL_SFX } from "./parts/sounds";
import type { OverlayContext, OverlayProps } from "./types";

type Stage = "sealed" | "opening" | "loot";

/** Length of the burst between opening the lid and showing the loot. */
const OPENING_MS = 900;
const COIN_COUNT_MS = 1100;
/** Ignore Space/Enter briefly, so the key that opened the chest in the world doesn't also skip a stage. */
const INPUT_GRACE_MS = 350;
/** The loot stays up at least this long before Space/Enter can close it, so mashing can't skip the payoff. */
const LOOT_MIN_MS = 900;

export default function ChestOverlay({ request, ctx }: OverlayProps<"chest">) {
  // Rolled exactly once. (Nothing is saved here: React may run this twice in dev mode and keep one.)
  const [chest] = useState(() => prepareChest(request, ctx.analysis, ctx.save.get(), ctx.repoKey, Math.random));

  // Save the loot right away. The ref guards against React's dev-mode double effects;
  // `openChest` itself also ignores a second opening of the same path.
  const committed = useRef(false);
  useEffect(() => {
    if (chest.status !== "ready" || committed.current) return;
    committed.current = true;
    ctx.save.set((save) => openChest(save, ctx.repoKey, chest.loot, request.path));
  }, [chest, ctx.save, ctx.repoKey, request.path]);

  if (chest.status === "ready") return <ChestReveal loot={chest.loot} request={request} ctx={ctx} />;
  return <ChestNote opened={chest.status === "opened"} onClose={ctx.close} />;
}

interface ChestRevealProps {
  loot: Loot;
  request: OverlayProps<"chest">["request"];
  ctx: OverlayContext;
}

function ChestReveal({ loot, request, ctx }: ChestRevealProps) {
  const [stage, setStage] = useState<Stage>("sealed");
  const [equipped, setEquipped] = useState(false);
  const [lootSettled, setLootSettled] = useState(false);
  const ready = useReady(INPUT_GRACE_MS);
  const wornCharms = useStore(ctx.save, (save) => save.equipped.charms);
  const clean = request.source === "clean-file";

  const coins = useCountUp(loot.coins, {
    durationMs: COIN_COUNT_MS,
    running: stage === "loot",
    onTick: (progress) => playCoinTick(ctx.audio, progress),
  });

  function open() {
    ctx.audio.sfx("chestOpen");
    setStage("opening");
  }

  function reveal() {
    ctx.audio.sfx(REVEAL_SFX[loot.rarity ?? "common"]);
    setStage("loot");
  }
  useTimeout(reveal, OPENING_MS, stage === "opening");
  useTimeout(() => setLootSettled(true), LOOT_MIN_MS, stage === "loot");

  function equipNow() {
    if (!loot.item) return;
    const id = loot.item.id;
    ctx.save.set((save) => equipItem(save, id));
    ctx.audio.sfx("equip");
    setEquipped(true);
  }

  useKeyDown((event) => {
    if (!isConfirmKey(event)) return;
    event.preventDefault();
    if (stage === "sealed") open();
    else if (stage === "opening") reveal();
    else if (!coins.done) coins.finish();
    else if (lootSettled) ctx.close();
  }, ready);

  const canEquip = loot.item !== null && loot.isNew;
  const swapNote = loot.item?.slot === "charm" && !equipped ? charmSwapText(wornCharms, loot.item.id) : null;

  return (
    <Modal label="보물 상자" onClose={ctx.close} className={PANEL_MEDIUM}>
      <header className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="font-title text-pixel-sm leading-snug">{clean ? "잘 관리된 코드를 찾았어요!" : "던전 정화 완료!"}</h2>
          {/* Once open, clean files explain the reward here ("Grade S code! An epic reward for …"). */}
          <p className="truncate font-bold opacity-75">{stage === "loot" && clean ? loot.headline : request.path}</p>
        </div>
        {loot.grade && <GradeBadge grade={loot.grade} size="md" withWord />}
      </header>

      <div className="min-h-0 flex-1">
        {stage === "loot" ? (
          <ChestLoot loot={loot} coins={coins.value} clean={clean} />
        ) : (
          <ChestSealed opening={stage === "opening"} rarity={loot.rarity} onOpen={open} />
        )}
      </div>

      {stage === "loot" && (
        <footer className="anim-fade-in flex flex-wrap items-center justify-end gap-2">
          {swapNote && <p className="mr-auto max-w-sm text-sm">{swapNote}</p>}
          {canEquip && (
            <PixelButton tone="sky" onClick={equipNow} disabled={equipped}>
              {equipped ? "장착됨!" : "지금 장착"}
            </PixelButton>
          )}
          <PixelButton tone="gold" onClick={ctx.close}>
            멋져요! <KeyCap>스페이스</KeyCap>
          </PixelButton>
        </footer>
      )}
    </Modal>
  );
}

/** Shown instead of a reveal when the chest is already open (or its file is unknown). */
function ChestNote({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  useKeyDown((event) => {
    if (isConfirmKey(event)) {
      event.preventDefault();
      onClose();
    }
  });
  return (
    <Modal label="보물 상자" onClose={onClose} className="flex max-w-md flex-col items-center gap-4 p-6 text-center">
      <h2 className="font-title text-pixel-sm leading-relaxed">{opened ? "이미 털었어요!" : "음… 아무것도 없네요."}</h2>
      <p>
        {opened
          ? "이 상자는 이미 열었어요. 파일마다 하나씩이니 다른 걸 찾아보세요!"
          : "이 상자는 어딘가로 사라진 것 같아요. 다른 건물을 찾아보세요!"}
      </p>
      <PixelButton tone="gold" onClick={onClose}>
        OK
      </PixelButton>
    </Modal>
  );
}
