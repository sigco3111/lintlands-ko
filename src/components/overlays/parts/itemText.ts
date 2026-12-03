/**
 * Plain-language descriptions of items and player stats.
 *
 * The catalog stores raw numbers (cooldowns in ms, ranges in px, HP in
 * half-hearts). Players should never have to do that maths, so this file
 * turns the numbers into short sentences like "3.6 attacks per second".
 * Pure functions only: no React, easy to read and to test.
 */
import { MAX_CHARMS, TILE, getItem } from "@/lib/game/catalog";
import type { AttackStyle, CharmDef, ItemDef, PetPerk, TrailDef, WeaponDef } from "@/lib/game/catalog";
import { BASE_MAGNET_RADIUS } from "@/lib/game";
import type { PlayerStats } from "@/lib/game";
import type { ItemSlot } from "@/lib/types";

/** One row of a stats list. `hearts` (in half-hearts) asks the UI to draw heart icons too. */
export interface StatLine {
  label: string;
  text: string;
  hearts?: number;
}

const MS_PER_SECOND = 1000;
const HALF_HEARTS_PER_HEART = 2;

export const SLOT_LABEL: Readonly<Record<ItemSlot, string>> = {
  weapon: "무기",
  charm: "부적",
  hat: "모자",
  pet: "펫",
  trail: "자취",
};

export const SLOT_PLURAL: Readonly<Record<ItemSlot, string>> = {
  weapon: "무기",
  charm: "부적",
  hat: "모자",
  pet: "펫",
  trail: "자취",
};

/** Bag tab order. */
export const SLOTS: readonly ItemSlot[] = ["weapon", "charm", "hat", "pet", "trail"];

const ATTACK_STYLE_TEXT: Readonly<Record<AttackStyle, string>> = {
  swing: "앞쪽을 크게 휘두름",
  thrust: "일직선 전체를 찌름",
  projectile: "똑바로 발사",
  boomerang: "날아갔다가 돌아옴",
  slam: "주변 전체를 내려침",
  nova: "주위에 고리 모양으로 폭발",
};

const PET_PERK_TEXT: Readonly<Record<PetPerk, string>> = {
  collector: "근처 코인을 네 쪽으로 밀어줌",
  fighter: "몇 초마다 근처 몬스터를 쪼음",
  healer: "가끔 하트를 떨어뜨려 줌",
  lucky: "몬스터가 코인을 조금 더 떨어뜨림",
};

const TRAIL_SHAPE_TEXT: Readonly<Record<TrailDef["shape"], string>> = {
  sparkle: "반짝임",
  petal: "꽃잎",
  heart: "하트",
  bit: "0과 1",
  note: "음표",
};

// ───────────────────────────── Number words ─────────────────────────────

/** 1 → "0.5 heart", 2 → "1 heart", 3 → "1.5 hearts". */
function heartsText(halfHearts: number): string {
  const hearts = halfHearts / HALF_HEARTS_PER_HEART;
  return `하트 ${hearts}개`;
}

/** Pixels → "1.9 tiles" (one decimal, trailing ".0" dropped). */
function tilesText(px: number): string {
  const tiles = Math.round((px / TILE) * 10) / 10;
  return `${tiles}칸`;
}

/** 0.15 → "15%". */
function percent(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/** A cooldown in ms → attacks per second, one decimal. */
function attacksPerSecond(cooldownMs: number): number {
  return Math.round((MS_PER_SECOND / cooldownMs) * 10) / 10;
}

/** A dash cooldown multiplier in words: 0.5 → "2× as often"; one that is not a whole "N times" (0.9, from Quick Feet training) → "Ready 10% sooner". */
function dashText(cooldownMult: number): string {
  const times = 1 / cooldownMult;
  return Number.isInteger(times) ? `${times}배 더 자주` : `${percent(1 - cooldownMult)} 더 빨리 준비`;
}

// ───────────────────────────── Items ─────────────────────────────

function weaponLines(weapon: WeaponDef): StatLine[] {
  const lines: StatLine[] = [
    { label: "방식", text: ATTACK_STYLE_TEXT[weapon.style] },
    { label: "피해", text: heartsText(weapon.damage), hearts: weapon.damage },
    { label: "속도", text: `초당 ${attacksPerSecond(weapon.cooldownMs)}회 공격` },
    { label: "사거리", text: tilesText(weapon.range) },
  ];
  if (weapon.pierce) lines.push({ label: "보너스", text: "길 위의 모든 몬스터를 관통" });
  if (weapon.homing) lines.push({ label: "보너스", text: "몬스터를 향해 스스로 방향을 틈" });
  if (weapon.wave) lines.push({ label: "보너스", text: "휘두를 때마다 파동도 날아감" });
  return lines;
}

/** What a charm does, as one short sentence. */
function charmEffectText(charm: CharmDef): string {
  switch (charm.effect) {
    case "speed":
      return `이동 속도 +${percent(charm.value)}`;
    case "magnet":
      return `${tilesText(charm.value)} 더 먼 곳의 코인까지 끌어당김`;
    case "maxHp":
      return `체력 +${heartsText(charm.value)}`;
    case "coins":
      return `모든 코인 획득량 +${percent(charm.value)}`;
    case "dash":
      return `대시 ${Math.round(1 / charm.value)}배 더 자주`;
    case "regen":
      return `${charm.value}초마다 하트 반 개 회복`;
    case "crit":
      return `${percent(charm.value)} 확률로 두 배 피해`;
    case "thorns":
      return `부딪힌 몬스터가 ${heartsText(charm.value)} 피해를 입음`;
  }
}

/** The stats list shown in the bag's detail pane and on reward cards. */
export function itemStatLines(item: ItemDef): StatLine[] {
  switch (item.slot) {
    case "weapon":
      return weaponLines(item);
    case "charm":
      return [{ label: "효과", text: charmEffectText(item) }];
    case "pet":
      return [
        { label: "특기", text: PET_PERK_TEXT[item.perk] },
        { label: "이동", text: item.flies ? "공중을 날아 따라옴" : "뒤에서 깡충깡충 따라옴" },
      ];
    case "trail":
      return [{ label: "효과", text: `걸을 때마다 ${TRAIL_SHAPE_TEXT[item.shape]} 자취를 남김` }];
    case "hat":
      return [{ label: "효과", text: "순수한 멋. 영웅에게 표시돼요." }];
  }
}

/** The single most important fact about an item, for compact cards. */
export function itemHeadlineStat(item: ItemDef): string {
  return itemStatLines(item)[0].text;
}

// ───────────────────────────── Charms ─────────────────────────────

/**
 * What equipping `charmId` will do to the worn charms, in words, or null
 * when it is simply added. (Mirrors `equipItem`: when MAX_CHARMS are worn,
 * the charm put on first comes off.)
 */
export function charmSwapText(wornCharms: readonly string[], charmId: string): string | null {
  if (wornCharms.includes(charmId) || wornCharms.length < MAX_CHARMS) return null;
  const oldest = getItem(wornCharms[0]);
  return `부적은 ${MAX_CHARMS}개까지 착용할 수 있어요. 이걸 착용하면 ${oldest?.name ?? "가장 오래된 부적"}을(를) 벗어요.`;
}

// ───────────────────────────── Player stats ─────────────────────────────

/**
 * The hero's derived stats as friendly lines. Hearts and weapon always
 * show; every other line appears only when a charm, level or pet changes it.
 */
export function playerStatLines(stats: PlayerStats): StatLine[] {
  const lines: StatLine[] = [
    { label: "체력", text: heartsText(stats.maxHp), hearts: stats.maxHp },
    { label: "무기", text: `${stats.weapon.name} · 한 번에 ${heartsText(stats.weapon.damage)}` },
  ];
  if (stats.speedMult !== 1) lines.push({ label: "속도", text: `${percent(stats.speedMult - 1)} 더 빠름` });
  if (stats.coinMult !== 1) lines.push({ label: "코인", text: `모든 코인 +${percent(stats.coinMult - 1)}` });
  if (stats.magnetRadius > BASE_MAGNET_RADIUS) lines.push({ label: "자석", text: `${tilesText(stats.magnetRadius)} 밖에서도 코인이 날아옴` });
  if (stats.dashCooldownMult !== 1) lines.push({ label: "대시", text: dashText(stats.dashCooldownMult) });
  if (stats.regenEverySec !== null) lines.push({ label: "회복", text: `${stats.regenEverySec}초마다 하트 반 개` });
  if (stats.critChance > 0) lines.push({ label: "치명타", text: `${percent(stats.critChance)} 두 배 피해` });
  if (stats.thorns > 0) lines.push({ label: "가시", text: `공격자에게 ${heartsText(stats.thorns)} 반사` });
  if (stats.petPerk) lines.push({ label: "펫", text: PET_PERK_TEXT[stats.petPerk] });
  return lines;
}
