/**
 * How the hero creator is organised: five sections (the tabs), each with a
 * few option groups, and the ordered choices of every group. Plain data and
 * small pure functions, so the React components stay thin and this is
 * unit tested (tests/character/lookSections.test.ts).
 */
import { randomLook, secondColor, SURPRISE_ODDS, type Facing, type SwatchCrop } from "@/game/art";
import {
  BACK_ITEMS,
  COVERING_HAIR_STYLES,
  EYE_COLORS,
  EYE_STYLE_ORDER,
  EYE_STYLES,
  EYEWEAR,
  FACE_DETAILS,
  FACIAL_HAIR,
  HAIR_COLOR_ORDER,
  HAIR_COLORS,
  HAIR_STYLE_ORDER,
  HAIR_STYLES,
  MOUTHS,
  OUTFIT_COLOR_ORDER,
  OUTFIT_COLORS,
  OUTFIT_ORDER,
  OUTFITS,
  SKIN_TONE_ORDER,
  SKIN_TONES,
  type ColorOption,
} from "@/lib/game/catalog";
import type { CharacterLook } from "@/lib/types";

export const OPTION_NAMES_KO: Readonly<Record<string, string>> = {
  "Short": "짧은 머리",
  "Bob": "단발",
  "Long": "긴 머리",
  "Ponytail": "포니테일",
  "Spiky": "뾰족 머리",
  "Curly": "곱슬",
  "Buns": "똥머리",
  "Bald": "민머리",
  "Pixie": "픽시컷",
  "Undercut": "언더컷",
  "Buzz": "삭발",
  "Mohawk": "모히칸",
  "Afro": "아프로",
  "Puffs": "퐁퐁 머리",
  "Braids": "땋은 머리",
  "Locs": "로크스",
  "Wavy": "웨이브",
  "Twintails": "양갈래",
  "Hijab": "히잡",
  "Tee": "티셔츠",
  "Hoodie": "후드티",
  "Overalls": "멜빵바지",
  "Dress": "원피스",
  "Robe": "로브",
  "Jacket": "재킷",
  "Sweater": "스웨터",
  "Apron": "앞치마",
  "Armor": "갑옷",
  "Cloak": "망토",
  "Sporty": "스포티",
  "Kimono": "기모노",
  "Tunic": "튜닉",
  "Dot": "점눈",
  "Sparkle": "반짝눈",
  "Sleepy": "졸린 눈",
  "Happy": "웃는 눈",
  "Wide": "동그란 눈",
  "Wink": "윙크",
  "Lashes": "속눈썹",
  "Fierce": "매서운 눈",
  "Smile": "미소",
  "Grin": "활짝",
  "Open": "벌린 입",
  "Smirk": "히죽",
  "Tongue": "메롱",
  "Flat": "무표정",
  "None": "없음",
  "Blush": "볼터치",
  "Freckles": "주근깨",
  "Beauty mark": "점",
  "Scar": "흉터",
  "Face paint": "페이스 페인트",
  "Bandage": "반창고",
  "Glasses": "안경",
  "Round specs": "동그란 안경",
  "Shades": "선글라스",
  "Eye patch": "안대",
  "Monocle": "모노클",
  "Mustache": "콧수염",
  "Goatee": "염소수염",
  "Short beard": "짧은 수염",
  "Beard": "수염",
  "Cape": "망토",
  "Backpack": "배낭",
  "Wings": "날개",
  "Quiver": "화살통",
  "Tail": "꼬리"
};

/** A look field that holds an option index (every field but the name). */
export type LookField = Exclude<keyof CharacterLook, "name">;

export type SectionId = "body" | "hair" | "face" | "outfit" | "extras";

/** One choice of a group: the value stored in the look, its name, and for colour groups its colour. */
export interface Choice {
  value: number;
  name: string;
  color?: string;
}

export interface GroupSpec {
  field: LookField;
  label: string;
  /** "chip" = plain colour squares; otherwise live previews of the hero, cropped to this part. */
  swatch: "chip" | SwatchCrop;
  /** Which way the hero faces in its previews (default: towards the player). */
  facing?: Facing;
}

export interface SectionSpec {
  id: SectionId;
  label: string;
  groups: readonly GroupSpec[];
  /** The hat picker lives in this section too (hats are items, not look fields). */
  hats?: boolean;
}

export const SECTIONS: readonly SectionSpec[] = [
  {
    id: "body",
    label: "몸",
    groups: [
      { field: "skin", label: "피부색", swatch: "chip" },
      { field: "faceDetail", label: "피부 디테일", swatch: "face" },
    ],
  },
  {
    id: "hair",
    label: "머리",
    groups: [
      { field: "hairStyle", label: "머리 모양", swatch: "head" },
      { field: "hairColor", label: "머리 색", swatch: "chip" },
      { field: "facialHair", label: "수염", swatch: "face" },
    ],
  },
  {
    id: "face",
    label: "얼굴",
    groups: [
      { field: "eyes", label: "눈", swatch: "face" },
      { field: "eyeColor", label: "눈 색", swatch: "chip" },
      { field: "mouth", label: "입", swatch: "face" },
    ],
  },
  {
    id: "outfit",
    label: "옷",
    groups: [
      { field: "outfit", label: "옷", swatch: "body" },
      { field: "outfitColor", label: "주 색상", swatch: "chip" },
      { field: "outfitColor2", label: "보조 색상", swatch: "chip" },
    ],
  },
  {
    id: "extras",
    label: "소품",
    groups: [
      { field: "eyewear", label: "안경류", swatch: "face" },
      { field: "backItem", label: "등에 메기", swatch: "body", facing: "left" },
    ],
    hats: true,
  },
];

export function getSection(id: SectionId): SectionSpec {
  return SECTIONS.find((section) => section.id === id) ?? SECTIONS[0];
}

/** Every index of `list`, in the display order when there is one. */
function ordered(length: number, order?: readonly number[]): readonly number[] {
  return order ?? Array.from({ length }, (_, index) => index);
}

function named(names: readonly string[], order?: readonly number[]): Choice[] {
  return ordered(names.length, order).map((value) => ({ value, name: OPTION_NAMES_KO[names[value]] ?? names[value] }));
}

function colored(colors: readonly ColorOption[], order?: readonly number[]): Choice[] {
  return ordered(colors.length, order).map((value) => ({ value, name: colors[value].name, color: colors[value].hex }));
}

/**
 * The choices of a group in the order the creator shows them. The second
 * outfit colour starts with "Classic", shown in the colour it gives the
 * current outfit (so it depends on the look).
 */
export function choicesFor(field: LookField, look: CharacterLook): Choice[] {
  switch (field) {
    case "skin":
      return colored(SKIN_TONES, SKIN_TONE_ORDER);
    case "hairStyle":
      return named(HAIR_STYLES, HAIR_STYLE_ORDER);
    case "hairColor":
      return colored(HAIR_COLORS, HAIR_COLOR_ORDER);
    case "outfit":
      return named(OUTFITS, OUTFIT_ORDER);
    case "outfitColor":
      return colored(OUTFIT_COLORS, OUTFIT_COLOR_ORDER);
    case "outfitColor2": {
      const classic: Choice = { value: 0, name: "기본", color: secondColor({ ...look, outfitColor2: 0 }) };
      return [classic, ...colored(OUTFIT_COLORS, OUTFIT_COLOR_ORDER).map((choice) => ({ ...choice, value: choice.value + 1 }))];
    }
    case "eyes":
      return named(EYE_STYLES, EYE_STYLE_ORDER);
    case "eyeColor":
      return colored(EYE_COLORS);
    case "mouth":
      return named(MOUTHS);
    case "faceDetail":
      return named(FACE_DETAILS);
    case "eyewear":
      return named(EYEWEAR);
    case "facialHair":
      return named(FACIAL_HAIR);
    case "backItem":
      return named(BACK_ITEMS);
  }
}

/** A group's heading; the hair colour is the scarf's colour when the "hair" is a head covering. */
export function groupLabel(group: GroupSpec, look: CharacterLook): string {
  const covered = COVERING_HAIR_STYLES.includes(HAIR_STYLES[look.hairStyle] ?? "");
  return group.field === "hairColor" && covered ? "스카프 색" : group.label;
}

/** The look fields a section edits. */
export function sectionFields(id: SectionId): LookField[] {
  return getSection(id).groups.map((group) => group.field);
}

/** A random new value for every field of one section ("Shuffle" button). Other fields are left alone. */
export function shuffleSection(id: SectionId, seed: number): Partial<CharacterLook> {
  const random = randomLook(seed, SURPRISE_ODDS);
  const patch: Partial<CharacterLook> = {};
  for (const field of sectionFields(id)) patch[field] = random[field];
  return patch;
}

/** A whole random look ("Surprise me"); the player keeps their name. */
export function surpriseLook(look: CharacterLook, seed: number): CharacterLook {
  return { ...randomLook(seed, SURPRISE_ODDS), name: look.name };
}
