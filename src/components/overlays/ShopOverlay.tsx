"use client";

/**
 * The market stall: spend coins on things with a fixed price.
 *
 *   ┌ The Market Stall ───────────────── [coins] [Close] ┐
 *   │ (what the last click did, in one line)              │
 *   │ SUPPLIES                │ TODAY'S STOCK   [Restock]│
 *   │  Health Potion    [25]  │  Rubber Duck ★★     [120]│
 *   │  Phoenix Feather  [80]  │  Halo ★★★★          [700]│
 *   │ TRAINING                │  Bit Stream ★★★     [300]│
 *   │  Vitality   ■□□   [80]  │  Golden Duck ★★★★   [700]│
 *   │  Keen Eye   □□□   [80]  │                          │
 *   │  Quick Feet □□□   [80]  │                          │
 *   └─────────────────────────────────────────────────────┘
 *
 * Every row is one line of text high, so all of it fits the smallest game
 * window (see parts/panelSizes.ts) without scrolling.
 *
 * Nothing is decided here. Every price, limit and "may I buy this?" comes
 * from src/lib/game/shop.ts: a click asks a rule for the save after the
 * purchase and stores it; null means the rule refused, and the button shakes.
 * Like chests and wishes, a purchase is saved the moment it is clicked.
 */
import { useState } from "react";
import { Modal } from "@/components/ui/kit";
import type { SfxName } from "@/game/bridge";
import {
  RESTOCK_COST,
  SUPPLIES,
  TRAININGS,
  buyStockItem,
  buySupply,
  buyTraining,
  restock,
  restockRefusal,
  shopStock,
  stockRefusal,
  supplyCount,
  supplyRefusal,
  trainingCost,
  trainingRefusal,
  trainingTier,
} from "@/lib/game";
import { useStore } from "@/lib/game/useStore";
import type { SaveData } from "@/lib/types";
import { CoinBalance } from "./parts/CoinBalance";
import { PanelHeader } from "./parts/PanelHeader";
import { PANEL_LARGE } from "./parts/panelSizes";
import { BuyButton } from "./parts/shop/BuyButton";
import { ShelfRow, ShelfTitle, TierPips } from "./parts/shop/ShelfRow";
import { StockCard } from "./parts/shop/StockCard";
import { REVEAL_SFX } from "./parts/sounds";
import { shopSprite } from "./parts/sprites";
import type { OverlayProps } from "./types";

// These lines sit under the title, so they are kept short enough for the smallest game window.
const WELCOME = "어서 와요! 던전을 정화하면 진열대가 공짜로 바뀌어요.";
const TOO_POOR = "코인이 부족해요. 버그를 잡아 더 모으세요!";

export default function ShopOverlay({ ctx }: OverlayProps<"shop">) {
  const { audio } = ctx;
  const save = useStore(ctx.save, (current) => current);
  /** One line under the title: what the last click did. */
  const [note, setNote] = useState(WELCOME);
  /** The button that was just refused (it plays the "can't afford" shake). */
  const [refused, setRefused] = useState<string | null>(null);

  /**
   * Every Buy button ends up here. `after` is what the rule returned: the
   * save after the purchase, or null when it was refused.
   */
  function settle(button: string, after: SaveData | null, done: string, sound: SfxName) {
    if (!after) {
      audio.sfx("error");
      setRefused(button);
      setNote(TOO_POOR);
      return;
    }
    ctx.save.set(after); // paid and saved at once
    audio.sfx(sound);
    setNote(done);
  }

  const stock = shopStock(save);
  const restockBlocked = restockRefusal(save);

  return (
    <Modal label="장터 가판대" onClose={ctx.close} className={PANEL_LARGE}>
      <PanelHeader title="장터 가판대" subtitle={<span aria-live="polite">{note}</span>} actions={<CoinBalance coins={save.coins} />} onClose={ctx.close} />

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-4">
        {/* Left: supplies and training */}
        <div className="px-scroll flex min-h-0 flex-col gap-1 pr-1">
          <ShelfTitle>보급품</ShelfTitle>
          {SUPPLIES.map((supply) => {
            const button = `supply:${supply.id}`;
            return (
              <ShelfRow key={supply.id} icon={shopSprite(supply.id)} name={supply.name} detail={supply.blurb} status={`가방 ${supplyCount(save, supply.id)}/${supply.carryLimit}`}>
                <BuyButton
                  price={supply.cost}
                  refusal={supplyRefusal(save, supply.id)}
                  blockedLabel="가방 가득 참"
                  label={`${supply.name} 사기`}
                  shaking={refused === button}
                  onShakeEnd={() => setRefused(null)}
                  onBuy={() => settle(button, buySupply(save, supply.id), `${supply.name}을(를) 샀어요.`, "coin")}
                />
              </ShelfRow>
            );
          })}

          <ShelfTitle>훈련</ShelfTitle>
          {TRAININGS.map((training) => {
            const button = `training:${training.id}`;
            const tier = trainingTier(save, training.id);
            return (
              <ShelfRow key={training.id} icon={shopSprite(training.id)} name={training.name} detail={`단계당 ${training.perTier}`} status={<TierPips tier={tier} />}>
                <BuyButton
                  price={trainingCost(save, training.id) ?? 0}
                  refusal={trainingRefusal(save, training.id)}
                  blockedLabel="마스터"
                  label={`Train ${training.name}`}
                  shaking={refused === button}
                  onShakeEnd={() => setRefused(null)}
                  onBuy={() => settle(button, buyTraining(save, training.id), `${training.name}이(가) ${tier + 1}단계가 됐어요: ${training.perTier}.`, "equip")}
                />
              </ShelfRow>
            );
          })}
        </div>

        {/* Right: today's stock */}
        <div className="flex min-h-0 flex-col gap-2">
          <div className="flex items-center gap-2">
            <ShelfTitle>오늘의 상품</ShelfTitle>
            <span className="ml-auto" />
            <BuyButton
              price={RESTOCK_COST}
              refusal={restockBlocked}
              blockedLabel="새 물건 없음"
              label="진열대 새로 채우기"
              prefix="새로 채우기"
              shaking={refused === "restock"}
              onShakeEnd={() => setRefused(null)}
              onBuy={() => settle("restock", restock(save), "진열대에 새 물건이 올라왔어요.", "uiMove")}
            />
          </div>
          {stock.length === 0 ? (
            <p className="m-auto max-w-[260px] text-center font-bold">가판대에서 파는 모든 것을 가지고 있어요. 물약이 필요하면 다시 오세요!</p>
          ) : (
            <div className="px-scroll flex min-h-0 flex-1 flex-col gap-2.5 p-1">
              {stock.map((entry) => {
                const button = `stock:${entry.item.id}`;
                return (
                  <StockCard key={entry.item.id} entry={entry}>
                    <BuyButton
                      price={entry.price}
                      refusal={stockRefusal(save, entry.item.id)}
                      blockedLabel="품절"
                      label={`Buy ${entry.item.name}`}
                      shaking={refused === button}
                      onShakeEnd={() => setRefused(null)}
                      onBuy={() => settle(button, buyStockItem(save, entry.item.id), `${entry.item.name}은(는) 이제 당신 거예요! 가방(I)에서 장착하세요.`, REVEAL_SFX[entry.item.rarity])}
                    />
                  </StockCard>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
