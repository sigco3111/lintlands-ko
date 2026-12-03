/**
 * Hand-picked heroes for the creator's "Quick start" row. Written with
 * option NAMES (not list indices) so they read like a description and keep
 * working if the lists grow; `presetLook` turns them into a real look.
 */
import {
  BACK_ITEMS,
  EYE_COLORS,
  EYE_STYLES,
  EYEWEAR,
  FACE_DETAILS,
  FACIAL_HAIR,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUTHS,
  OUTFIT_COLORS,
  OUTFITS,
  SKIN_TONES,
} from "@/lib/game/catalog";
import type { CharacterLook } from "@/lib/types";

/** A preset in words. Fields left out keep their plain first option ("None", "Smile", "Classic"...). */
export interface PresetSpec {
  title: string;
  skin: string;
  hairStyle: string;
  hairColor: string;
  outfit: string;
  outfitColor: string;
  /** The second outfit colour, or "Classic" when left out. */
  outfitColor2?: string;
  eyes: string;
  eyeColor?: string;
  mouth?: string;
  faceDetail?: string;
  eyewear?: string;
  facialHair?: string;
  backItem?: string;
}

export const PRESETS: readonly PresetSpec[] = [
  { title: "모험가", skin: "모래", hairStyle: "Short", hairColor: "밤색", outfit: "Tunic", outfitColor: "잎새", eyes: "Sparkle", eyeColor: "갈색", backItem: "Backpack" },
  { title: "학자", skin: "도자기", hairStyle: "Bob", hairColor: "검정", outfit: "Sweater", outfitColor: "와인", outfitColor2: "오트", eyes: "Dot", faceDetail: "Freckles", eyewear: "Round specs" },
  { title: "기사", skin: "움버", hairStyle: "Undercut", hairColor: "검정", outfit: "Armor", outfitColor: "네이비", eyes: "Fierce", eyeColor: "갈색", backItem: "Cape" },
  { title: "정원사", skin: "캐러멜", hairStyle: "Puffs", hairColor: "에스프레소", outfit: "Overalls", outfitColor: "잎새", eyes: "Happy", mouth: "Grin", faceDetail: "Blush" },
  { title: "별 마법사", skin: "흑단", hairStyle: "Long", hairColor: "눈", outfit: "Robe", outfitColor: "포도", outfitColor2: "얼음", eyes: "Lashes", eyeColor: "보라", backItem: "Wings" },
  { title: "스케이터", skin: "브론즈", hairStyle: "Mohawk", hairColor: "청록", outfit: "Sporty", outfitColor: "토마토", eyes: "Wink", mouth: "Tongue", eyewear: "Shades", faceDetail: "Bandage" },
  { title: "제빵사", skin: "코코아", hairStyle: "Hijab", hairColor: "베리", outfit: "Apron", outfitColor: "작약", eyes: "Sparkle", eyeColor: "개암", faceDetail: "Blush" },
  { title: "레인저", skin: "복숭아", hairStyle: "Braids", hairColor: "생강", outfit: "Cloak", outfitColor: "숲", eyes: "Wide", eyeColor: "초록", faceDetail: "Freckles", backItem: "Quiver" },
  { title: "현자", skin: "올리브", hairStyle: "Bald", hairColor: "회색", outfit: "Kimono", outfitColor: "네이비", outfitColor2: "해바라기", eyes: "Sleepy", facialHair: "Beard", eyewear: "Monocle" },
];

/** The index of the option called `name` (colour lists hold objects with a name). Throws on a typo. */
export function optionIndex(list: readonly (string | { name: string })[], name: string): number {
  const index = list.findIndex((option) => (typeof option === "string" ? option : option.name) === name);
  if (index < 0) throw new Error(`알 수 없는 옵션 "${name}"`);
  return index;
}

/** A preset as a look (keeping the player's name). */
export function presetLook(preset: PresetSpec, name: string): CharacterLook {
  return {
    name,
    skin: optionIndex(SKIN_TONES, preset.skin),
    hairStyle: optionIndex(HAIR_STYLES, preset.hairStyle),
    hairColor: optionIndex(HAIR_COLORS, preset.hairColor),
    outfit: optionIndex(OUTFITS, preset.outfit),
    outfitColor: optionIndex(OUTFIT_COLORS, preset.outfitColor),
    outfitColor2: preset.outfitColor2 ? optionIndex(OUTFIT_COLORS, preset.outfitColor2) + 1 : 0,
    eyes: optionIndex(EYE_STYLES, preset.eyes),
    eyeColor: preset.eyeColor ? optionIndex(EYE_COLORS, preset.eyeColor) : 0,
    mouth: preset.mouth ? optionIndex(MOUTHS, preset.mouth) : 0,
    faceDetail: preset.faceDetail ? optionIndex(FACE_DETAILS, preset.faceDetail) : 0,
    eyewear: preset.eyewear ? optionIndex(EYEWEAR, preset.eyewear) : 0,
    facialHair: preset.facialHair ? optionIndex(FACIAL_HAIR, preset.facialHair) : 0,
    backItem: preset.backItem ? optionIndex(BACK_ITEMS, preset.backItem) : 0,
  };
}
