/**
 * The game's "design sheet": every item, monster, scenery theme and character
 * option lives here as plain data. Nothing in this file has behaviour, so it
 * is the easiest place to tweak the game (rename a weapon, rebalance a
 * monster, add a hat...).
 *
 * Units used throughout the game:
 *   - distances are in pixels (one tile = 16 px)
 *   - HP is counted in half-hearts (the player starts with 10 = five hearts)
 */
import { GAME_CONFIG, scaled } from "@/game.config";
import type { ItemSlot, MonsterKind, Rarity, Severity, ThemeId } from "@/lib/types";

export const TILE = 16;
export const MAX_CHARMS = 2;
/** Starting health; set in src/game.config.ts. */
export const BASE_MAX_HP = GAME_CONFIG.hero.startingHealth;

// ──────────────────────────── Rarity ────────────────────────────

export const RARITIES: readonly Rarity[] = ["common", "rare", "epic", "legendary"];

export const RARITY_INFO: Record<Rarity, { label: string; color: string; stars: number; dupeRefund: number }> = {
  common: { label: "일반", color: "#9fb4c7", stars: 1, dupeRefund: 8 },
  rare: { label: "희귀", color: "#5aa9ff", stars: 2, dupeRefund: 20 },
  epic: { label: "영웅", color: "#c77dff", stars: 3, dupeRefund: 50 },
  legendary: { label: "전설", color: "#ffc93c", stars: 4, dupeRefund: 120 },
};

// ───────────────────────────── Items ────────────────────────────

interface ItemBase {
  id: string;
  name: string;
  slot: ItemSlot;
  rarity: Rarity;
  /** One playful line shown in the inventory and on the gacha reveal. */
  blurb: string;
  /** Starter items are owned from the beginning and never drop from gacha. */
  starter?: boolean;
}

/**
 * How a weapon attacks:
 *  - swing:      a quick arc in front of the player
 *  - thrust:     a long narrow poke that pierces everything in a line
 *  - projectile: fires something that flies straight ahead
 *  - boomerang:  flies out and comes back, hitting both ways
 *  - slam:       slow overhead smash with a round area of effect
 *  - nova:       a ring that bursts outward around the player
 */
export type AttackStyle = "swing" | "thrust" | "projectile" | "boomerang" | "slam" | "nova";

export interface WeaponDef extends ItemBase {
  slot: "weapon";
  style: AttackStyle;
  /** Half-hearts of damage per hit. */
  damage: number;
  /** Minimum time between attacks. */
  cooldownMs: number;
  /** Reach in pixels (swing/thrust/slam/nova radius, or projectile travel distance). */
  range: number;
  /** How far a hit pushes a monster back, in pixels. */
  knockback: number;
  /** Projectiles only: keeps flying through monsters. */
  pierce?: boolean;
  /** Projectiles only: gently steers toward the nearest monster. */
  homing?: boolean;
  /** Extra flourish: swings also launch a short-range wave. */
  wave?: boolean;
}

export type CharmEffect =
  | "speed" // value = move speed multiplier bonus (0.15 = +15%)
  | "magnet" // value = extra coin pickup radius in px
  | "maxHp" // value = extra half-hearts
  | "coins" // value = coin multiplier bonus (0.5 = +50%)
  | "dash" // value = dash cooldown multiplier (0.5 = half)
  | "regen" // value = seconds between healing one half-heart
  | "crit" // value = chance (0–1) to deal double damage
  | "thorns"; // value = damage dealt back to monsters that touch you

export interface CharmDef extends ItemBase {
  slot: "charm";
  effect: CharmEffect;
  value: number;
}

export interface HatDef extends ItemBase {
  slot: "hat";
}

/**
 * What a pet does besides being adorable:
 *  - collector: pulls nearby coins toward you
 *  - fighter:   pecks a nearby monster every couple of seconds
 *  - healer:    occasionally drops a heart
 *  - lucky:     monsters drop a few extra coins
 */
export type PetPerk = "collector" | "fighter" | "healer" | "lucky";

export interface PetDef extends ItemBase {
  slot: "pet";
  perk: PetPerk;
  /** True if the pet floats/flies (no hop animation, ignores walls visually). */
  flies: boolean;
}

export interface TrailDef extends ItemBase {
  slot: "trail";
  /** Particle colors, picked at random per particle. */
  colors: string[];
  /** Particle shape. */
  shape: "sparkle" | "petal" | "heart" | "bit" | "note";
}

export type ItemDef = WeaponDef | CharmDef | HatDef | PetDef | TrailDef;

/** Each weapon as designed, before the multipliers of src/game.config.ts. */
const WEAPON_SHEET: WeaponDef[] = [
  { id: "twig", slot: "weapon", rarity: "common", starter: true, name: "믿음직한 나뭇가지", blurb: "위대한 디버거는 막대기부터 시작한다.", style: "swing", damage: 1, cooldownMs: 280, range: 20, knockback: 6 },
  { id: "bugNet", slot: "weapon", rarity: "common", name: "버그 채집망", blurb: "크게 휘두르면 벌레가 잡힌다. 말 그대로.", style: "swing", damage: 1, cooldownMs: 320, range: 30, knockback: 4 },
  { id: "keyboard", slot: "weapon", rarity: "common", name: "타닥타닥 키보드", blurb: "기계식 스위치. 최고의 쿵 소리.", style: "slam", damage: 2, cooldownMs: 520, range: 22, knockback: 10 },
  { id: "lintRoller", slot: "weapon", rarity: "common", name: "린트 롤러", blurb: "보풀 위를 그대로 굴러간다.", style: "thrust", damage: 1, cooldownMs: 300, range: 34, knockback: 8 },
  { id: "rubberDuck", slot: "weapon", rarity: "rare", name: "러버덕", blurb: "버그에게 설명해 보세요. 그다음 던지세요.", style: "projectile", damage: 2, cooldownMs: 380, range: 110, knockback: 6 },
  { id: "formatterBlade", slot: "weapon", rarity: "rare", name: "포매터 블레이드", blurb: "88열의 날카로운 일관성.", style: "swing", damage: 2, cooldownMs: 220, range: 24, knockback: 6 },
  { id: "typeBow", slot: "weapon", rarity: "rare", name: "타입 힌트 활", blurb: "def arrow() -> Ouch:", style: "projectile", damage: 2, cooldownMs: 340, range: 150, knockback: 5, pierce: true },
  { id: "gitBoomerang", slot: "weapon", rarity: "rare", name: "깃 부메랑", blurb: "푸시한 것은 무엇이든 돌아온다.", style: "boomerang", damage: 2, cooldownMs: 560, range: 90, knockback: 4 },
  { id: "refactorHammer", slot: "weapon", rarity: "epic", name: "리팩터 해머", blurb: "큰 문제를 작은 문제로 부순다.", style: "slam", damage: 4, cooldownMs: 600, range: 34, knockback: 14 },
  { id: "debugWand", slot: "weapon", rarity: "epic", name: "디버거 완드", blurb: "버그를 쫓아가는 브레이크포인트를 찍는다.", style: "projectile", damage: 2, cooldownMs: 260, range: 140, knockback: 3, homing: true },
  { id: "snakeWhip", slot: "weapon", rarity: "epic", name: "파이썬 채찍", blurb: "import antigravity; 휙!", style: "thrust", damage: 3, cooldownMs: 300, range: 52, knockback: 9 },
  { id: "mergeSaber", slot: "weapon", rarity: "legendary", name: "머지 세이버", blurb: "모든 충돌을 한 번의 베기로 해결한다.", style: "swing", damage: 3, cooldownMs: 200, range: 30, knockback: 8, wave: true },
  { id: "zenStaff", slot: "weapon", rarity: "legendary", name: "젠의 지팡이", blurb: "아름다움이 추함보다 낫다.", style: "nova", damage: 3, cooldownMs: 480, range: 56, knockback: 12 },
  { id: "goldenDuck", slot: "weapon", rarity: "legendary", name: "황금 오리", blurb: "코드베이스에 울려 퍼진 꽥 소리.", style: "boomerang", damage: 4, cooldownMs: 420, range: 110, knockback: 8 },
];

/** The weapons the game uses: the sheet above, scaled by GAME_CONFIG.attack. */
export const WEAPONS: WeaponDef[] = WEAPON_SHEET.map((weapon) => ({
  ...weapon,
  damage: scaled(weapon.damage, GAME_CONFIG.attack.damageMultiplier, 1),
  cooldownMs: scaled(weapon.cooldownMs, GAME_CONFIG.attack.cooldownMultiplier, 1),
  range: scaled(weapon.range, GAME_CONFIG.attack.rangeMultiplier, 1),
  knockback: scaled(weapon.knockback, GAME_CONFIG.attack.knockbackMultiplier),
}));

export const CHARMS: CharmDef[] = [
  { id: "hotCoffee", slot: "charm", rarity: "common", name: "뜨거운 커피", blurb: "이동 속도 +15%. 손은 떨리지만 효과는 확실하다.", effect: "speed", value: 0.15 },
  { id: "coinMagnet", slot: "charm", rarity: "common", name: "코인 자석", blurb: "멀리 있는 코인도 날아온다.", effect: "magnet", value: 40 },
  { id: "heartCookie", slot: "charm", rarity: "rare", name: "하트 쿠키", blurb: "하트 +1. 사랑을 담아 구웠다.", effect: "maxHp", value: 2 },
  { id: "luckyClover", slot: "charm", rarity: "rare", name: "행운의 클로버", blurb: "모든 코인 획득량 +50%.", effect: "coins", value: 0.5 },
  { id: "springBoots", slot: "charm", rarity: "rare", name: "스프링 부츠", blurb: "대시를 두 배 자주 쓴다. 통통.", effect: "dash", value: 0.5 },
  { id: "cactusBuddy", slot: "charm", rarity: "epic", name: "선인장 친구", blurb: "부딪히는 것은 무엇이든 찔린다.", effect: "thorns", value: 2 },
  { id: "docScarf", slot: "charm", rarity: "epic", name: "독스트링 스카프", blurb: "천천히 체력을 회복한다. 문서화가 잘 된 따뜻함.", effect: "regen", value: 8 },
  { id: "greenCheck", slot: "charm", rarity: "legendary", name: "초록 체크 표시", blurb: "테스트 전부 통과: 30% 확률로 두 배 피해.", effect: "crit", value: 0.3 },
];

export const HATS: HatDef[] = [
  { id: "beanie", slot: "hat", rarity: "common", starter: true, name: "아늑한 비니", blurb: "야간 코딩 표준 지급 모자." },
  { id: "strawHat", slot: "hat", rarity: "common", starter: true, name: "밀짚모자", blurb: "풀밭을 밟고 싶을 때." },
  { id: "partyHat", slot: "hat", rarity: "common", name: "파티 모자", blurb: "한 번에 컴파일됐어요!" },
  { id: "headphones", slot: "hat", rarity: "common", name: "헤드폰", blurb: "버그를 잡으며 듣는 로파이 비트." },
  { id: "catEars", slot: "hat", rarity: "rare", name: "고양이 귀", blurb: "냥급 생산성." },
  { id: "flowerCrown", slot: "hat", rarity: "rare", name: "꽃 왕관", blurb: "가장 깨끗한 함수들로 엮었다." },
  { id: "topHat", slot: "hat", rarity: "rare", name: "신사 모자", blurb: "디스팅귀시드 엔지니어." },
  { id: "wizardHat", slot: "hat", rarity: "epic", name: "마법사 모자", blurb: "정규식 마법용." },
  { id: "snakeHood", slot: "hat", rarity: "epic", name: "뱀 후드", blurb: "파이썬이 되어라." },
  { id: "halo", slot: "hat", rarity: "legendary", name: "후광", blurb: "경고 0. 죄악 0." },
  { id: "crown", slot: "hat", rarity: "legendary", name: "왕관", blurb: "종신 자비로운 통치자." },
];

export const PETS: PetDef[] = [
  { id: "duckling", slot: "pet", rarity: "common", name: "아기 오리", blurb: "뒤뚱뒤뚱 따라다니며 코인을 밀어준다.", perk: "collector", flies: false },
  { id: "snek", slot: "pet", rarity: "rare", name: "스네크", blurb: "아주 작은 파이썬. 버그를 물어준다.", perk: "fighter", flies: false },
  { id: "byteBat", slot: "pet", rarity: "rare", name: "바이트 박쥐", blurb: "추가 코인 냄새를 맡아낸다.", perk: "lucky", flies: true },
  { id: "pixelCat", slot: "pet", rarity: "epic", name: "픽셀 고양이", blurb: "몬스터를 탁자에서 떨어뜨린다.", perk: "fighter", flies: false },
  { id: "cloudPuff", slot: "pet", rarity: "epic", name: "구름 뭉게", blurb: "가끔 하트를 비처럼 뿌린다.", perk: "healer", flies: true },
  { id: "starSprite", slot: "pet", rarity: "legendary", name: "별 요정", blurb: "떨어진 별이 행운을 샤워처럼 쏟아준다.", perk: "lucky", flies: true },
];

export const TRAILS: TrailDef[] = [
  { id: "sparkleTrail", slot: "trail", rarity: "common", name: "반짝 발걸음", blurb: "걸을 때마다 반짝임이 남는다.", colors: ["#fff6a9", "#ffffff", "#ffd66b"], shape: "sparkle" },
  { id: "petalTrail", slot: "trail", rarity: "rare", name: "꽃잎 길", blurb: "걸은 자리에 꽃이 핀다.", colors: ["#ffb7c5", "#ff8fab", "#ffe5ec"], shape: "petal" },
  { id: "heartTrail", slot: "trail", rarity: "rare", name: "하트 비트", blurb: "클린 코드 사랑이 드러난다.", colors: ["#ff6b81", "#ff9aa2"], shape: "heart" },
  { id: "bitTrail", slot: "trail", rarity: "epic", name: "비트 스트림", blurb: "주머니에서 0과 1이 쏟아진다.", colors: ["#7cf5a4", "#3ddc84", "#b8ffd0"], shape: "bit" },
  { id: "rainbowTrail", slot: "trail", rarity: "legendary", name: "무지개 길", blurb: "머지 그래프의 여섯 가지 색.", colors: ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#b197fc"], shape: "note" },
];

export const ALL_ITEMS: ItemDef[] = [...WEAPONS, ...CHARMS, ...HATS, ...PETS, ...TRAILS];

const ITEM_INDEX: Map<string, ItemDef> = new Map(ALL_ITEMS.map((item) => [item.id, item]));

export function getItem(id: string): ItemDef | undefined {
  return ITEM_INDEX.get(id);
}

export function getWeapon(id: string): WeaponDef {
  const item = ITEM_INDEX.get(id);
  return item && item.slot === "weapon" ? item : WEAPONS[0];
}

export const STARTER_WEAPON = "twig";

// ─────────────────────────── Monsters ───────────────────────────

/**
 * How a monster moves:
 *  - hopper:   lazy little hops in random directions
 *  - skitter:  runs AWAY from the player (catch it!)
 *  - flutter:  drifts around in wobbly circles
 *  - chaser:   walks toward the player, pauses before lunging
 *  - blinker:  fades out, reappears somewhere nearby
 *  - ambusher: sits perfectly still until the player is close, then pounces
 *  - spitter:  keeps its distance and lobs slow projectiles
 *  - tank:     big and slow, shrugs off knockback
 *  - boss:     large, telegraphed attacks, shows a boss health bar
 */
export type MonsterArchetype = "hopper" | "skitter" | "flutter" | "chaser" | "blinker" | "ambusher" | "spitter" | "tank" | "boss";

export interface MonsterDef {
  kind: MonsterKind;
  name: string;
  severity: Severity;
  archetype: MonsterArchetype;
  /** Half-hearts of health. */
  hp: number;
  /** Pixels per second. */
  speed: number;
  /** Half-hearts of damage when it touches the player. */
  touchDamage: number;
  /** Coins dropped: [min, max]. */
  coins: [number, number];
  xp: number;
  /** Sprite size in pixels (square). */
  size: 16 | 24 | 32;
  /** Shown in the bestiary. */
  blurb: string;
}

/** Each monster as designed, before the multipliers of src/game.config.ts. */
const MONSTER_SHEET: Record<MonsterKind, MonsterDef> = {
  dustBunny: { kind: "dustBunny", name: "먼지토끼", severity: "minion", archetype: "hopper", hp: 3, speed: 22, touchDamage: 1, coins: [2, 4], xp: 5, size: 16, blurb: "안 쓰는 import와 변수가 방치된 곳이면 어디든 모여든다." },
  todoMite: { kind: "todoMite", name: "할일진드기", severity: "minion", archetype: "skitter", hp: 2, speed: 48, touchDamage: 0, coins: [3, 6], xp: 5, size: 16, blurb: "TODO 주석을 먹고 산다. '나중에' 나가겠다고 약속한다." },
  echoBat: { kind: "echoBat", name: "메아리박쥐", severity: "minion", archetype: "flutter", hp: 3, speed: 34, touchDamage: 1, coins: [2, 5], xp: 6, size: 16, blurb: "자기 말을 반복한다. 자기 말을 반복한다. 중복 코드에 산다." },
  gremlin: { kind: "gremlin", name: "그렘린", severity: "elite", archetype: "chaser", hp: 9, speed: 36, touchDamage: 1, coins: [8, 12], xp: 15, size: 16, blurb: "평범하고 낡은 버그. 런타임에 이것저것 부수고 킥킥댄다." },
  phantom: { kind: "phantom", name: "팬텀", severity: "elite", archetype: "blinker", hp: 8, speed: 28, touchDamage: 1, coins: [8, 12], xp: 15, size: 16, blurb: "정의된 적 없는 이름의 유령." },
  mimic: { kind: "mimic", name: "미믹", severity: "elite", archetype: "ambusher", hp: 10, speed: 60, touchDamage: 1, coins: [10, 16], xp: 18, size: 16, blurb: "무해한 코드처럼 보인다. 무해한 코드가 아니다." },
  swallowToad: { kind: "swallowToad", name: "꿀꺽두꺼비", severity: "elite", archetype: "spitter", hp: 9, speed: 20, touchDamage: 1, coins: [8, 12], xp: 15, size: 16, blurb: "예외를 통째로 꿀꺽 삼켜 아무도 모르게 한다." },
  spaghetti: { kind: "spaghetti", name: "스파게티 괴수", severity: "elite", archetype: "tank", hp: 9, speed: 16, touchDamage: 1, coins: [12, 18], xp: 20, size: 24, blurb: "너무 얽혀서 지능이 생긴 함수." },
  keyThief: { kind: "keyThief", name: "열쇠도둑", severity: "boss", archetype: "boss", hp: 40, speed: 40, touchDamage: 2, coins: [30, 40], xp: 50, size: 32, blurb: "눈에 뻔히 보이게 하드코딩된 비밀번호를 수집한다." },
  evalSerpent: { kind: "evalSerpent", name: "eval 뱀", severity: "boss", archetype: "boss", hp: 46, speed: 34, touchDamage: 2, coins: [30, 40], xp: 50, size: 32, blurb: "먹여 주는 것은 무엇이든 기쁘게 실행한다." },
  glitchKing: { kind: "glitchKing", name: "글리치왕", severity: "boss", archetype: "boss", hp: 43, speed: 30, touchDamage: 2, coins: [30, 40], xp: 50, size: 32, blurb: "파싱조차 안 되는 코드를 다스린다." },
};

/** One monster with GAME_CONFIG.monsters and GAME_CONFIG.rewards applied. */
function tuned(monster: MonsterDef): MonsterDef {
  const { monsters, rewards } = GAME_CONFIG;
  return {
    ...monster,
    hp: scaled(monster.hp, monsters.healthMultiplier, 1),
    speed: monster.speed * monsters.speedMultiplier,
    coins: [scaled(monster.coins[0], rewards.coinMultiplier), scaled(monster.coins[1], rewards.coinMultiplier)],
    xp: scaled(monster.xp, rewards.xpMultiplier),
  };
}

/** The monsters the game uses: the sheet above, tuned. */
export const MONSTERS = Object.fromEntries(Object.entries(MONSTER_SHEET).map(([kind, monster]) => [kind, tuned(monster)])) as Record<MonsterKind, MonsterDef>;

// ───────────────────────── Scenery themes ───────────────────────

export interface ThemeDef {
  id: ThemeId;
  name: string;
  blurb: string;
  /** Drifting ambient particles drawn over the world. */
  ambient: "pollen" | "petals" | "leaves" | "snow" | "bubbles" | "fireflies";
  /** A representative color for menus/buttons. */
  accent: string;
  /** True for dark themes (the engine adds a soft glow around lamps). */
  dark: boolean;
}

export const THEMES: ThemeDef[] = [
  { id: "meadow", name: "햇살 초원", blurb: "푸른 언덕, 데이지, 따뜻한 바람.", ambient: "pollen", accent: "#7ec850", dark: false },
  { id: "sakura", name: "벚꽃 봄", blurb: "분홍 꽃잎이 풀밭 위에 흩날린다.", ambient: "petals", accent: "#ff9ebb", dark: false },
  { id: "autumn", name: "단풍 가을", blurb: "바스락 낙엽과 황금빛 오후.", ambient: "leaves", accent: "#e8833a", dark: false },
  { id: "snow", name: "눈 덮인 골짜기", blurb: "새 눈 아래 고요한 마을.", ambient: "snow", accent: "#9fd8f0", dark: false },
  { id: "beach", name: "산호 해안", blurb: "모래 길, 야자수, 바닷물보라.", ambient: "bubbles", accent: "#3cc7c0", dark: false },
  { id: "night", name: "반딧불 밤", blurb: "어둠 속 등불과 반딧불.", ambient: "fireflies", accent: "#8a7dff", dark: true },
];

export function getTheme(id: ThemeId): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

// ─────────────────────── Character options ──────────────────────

/*
 * A save stores every look choice as an INDEX into one of these lists, so
 * options are only ever APPENDED: reordering or removing one would change
 * existing heroes. The creator shows each list in the friendlier order of
 * its `..._ORDER` list instead (every index exactly once; a test checks).
 * Style names are also the keys of the pixel art in src/game/art/character*.ts.
 */

/** A named colour choice. `fantasy` colours are skipped by most random villagers. */
export interface ColorOption {
  name: string;
  hex: string;
  fantasy?: boolean;
}

export const SKIN_TONES: readonly ColorOption[] = [
  { name: "복숭아", hex: "#ffe0c2" }, { name: "모래", hex: "#f6c9a0" }, { name: "꿀", hex: "#e0a878" }, { name: "캐러멜", hex: "#c68653" },
  { name: "코코아", hex: "#9a5f3c" }, { name: "움버", hex: "#6b4027" }, { name: "도자기", hex: "#fff0e4" }, { name: "올리브", hex: "#c9a079" },
  { name: "브론즈", hex: "#b2714a" }, { name: "흑단", hex: "#4e2e20" }, { name: "이끼", hex: "#a9d79a", fantasy: true }, { name: "서리", hex: "#bccbff", fantasy: true },
];
export const SKIN_TONE_ORDER = [6, 0, 1, 2, 7, 3, 8, 4, 5, 9, 10, 11];

export const HAIR_STYLES = ["Short", "Bob", "Long", "Ponytail", "Spiky", "Curly", "Buns", "Bald", "Pixie", "Undercut", "Buzz", "Mohawk", "Afro", "Puffs", "Braids", "Locs", "Wavy", "Twintails", "Hijab"];
export const HAIR_STYLE_ORDER = [7, 10, 0, 8, 9, 4, 11, 5, 12, 13, 1, 6, 3, 17, 14, 15, 2, 16, 18];
/** Hair styles that are a head covering: their "hair colour" is the cloth's colour. */
export const COVERING_HAIR_STYLES: readonly string[] = ["Hijab"];

export const HAIR_COLORS: readonly ColorOption[] = [
  { name: "에스프레소", hex: "#3b2a20" }, { name: "밤색", hex: "#6b4226" }, { name: "구리", hex: "#a8672f" }, { name: "금색", hex: "#e3b55c" },
  { name: "아마색", hex: "#f4e3b1" }, { name: "주홍", hex: "#d9534f", fantasy: true }, { name: "버블검", hex: "#ff8fab", fantasy: true }, { name: "바이올렛", hex: "#7c5cff", fantasy: true },
  { name: "하늘", hex: "#4dabf7", fantasy: true }, { name: "민트", hex: "#3ddc97", fantasy: true }, { name: "눈", hex: "#e9ecef" }, { name: "검정", hex: "#2b2b35" },
  { name: "회갈색", hex: "#8b6b52" }, { name: "생강", hex: "#c8582a" }, { name: "딸기", hex: "#e2a072" }, { name: "회색", hex: "#a3a8b4" },
  { name: "베리", hex: "#b8336a", fantasy: true }, { name: "라벤더", hex: "#b79cff", fantasy: true }, { name: "남색", hex: "#3d4fc4", fantasy: true }, { name: "청록", hex: "#1f9e9a", fantasy: true },
];
export const HAIR_COLOR_ORDER = [11, 0, 1, 12, 2, 13, 14, 3, 4, 15, 10, 5, 16, 6, 17, 7, 18, 8, 19, 9];

export const OUTFITS = ["Tee", "Hoodie", "Overalls", "Dress", "Robe", "Jacket", "Sweater", "Apron", "Armor", "Cloak", "Sporty", "Kimono", "Tunic"];
export const OUTFIT_ORDER = [0, 10, 1, 6, 5, 2, 7, 3, 11, 12, 4, 9, 8];

export const OUTFIT_COLORS: readonly ColorOption[] = [
  { name: "토마토", hex: "#e5484d" }, { name: "호박", hex: "#f08c3a" }, { name: "해바라기", hex: "#f2c94c" }, { name: "잎새", hex: "#58b368" },
  { name: "라군", hex: "#3cc7c0" }, { name: "수레국화", hex: "#4a90e2" }, { name: "포도", hex: "#7c5cff" }, { name: "작약", hex: "#e667af" },
  { name: "코코아", hex: "#8d6e63" }, { name: "구름", hex: "#f1f3f5" }, { name: "차콜", hex: "#343a40" }, { name: "와인", hex: "#9b2c4a" },
  { name: "숲", hex: "#3a7a4a" }, { name: "네이비", hex: "#2c4580" }, { name: "꽃", hex: "#ffb3c7" }, { name: "라일락", hex: "#b9a2f0" },
  { name: "얼음", hex: "#a6dcf2" }, { name: "라임", hex: "#a6c84a" }, { name: "오트", hex: "#e8d6b0" }, { name: "카멜", hex: "#b5835a" },
  { name: "슬레이트", hex: "#7a8691" },
];
export const OUTFIT_COLOR_ORDER = [0, 11, 1, 19, 8, 2, 18, 17, 3, 12, 4, 16, 5, 13, 6, 15, 7, 14, 9, 20, 10];

/**
 * The outfit's second colour (trim, sleeves, trousers...): 0 = "Classic",
 * the pairing each outfit was designed with; n ≥ 1 = OUTFIT_COLORS[n - 1].
 */
export const OUTFIT_COLOR2_COUNT = OUTFIT_COLORS.length + 1;

export const EYE_STYLES = ["Dot", "Sparkle", "Sleepy", "Happy", "Wide", "Wink", "Lashes", "Fierce"];
export const EYE_STYLE_ORDER = [0, 1, 4, 6, 3, 5, 2, 7];

/** The first eye colour is the original near-black every hero had before eye colours existed. */
export const EYE_COLORS: readonly ColorOption[] = [
  { name: "검정", hex: "#2b1d34" }, { name: "갈색", hex: "#7a4526" }, { name: "개암", hex: "#8f7a2a" }, { name: "초록", hex: "#2e9a52" }, { name: "파랑", hex: "#3473e0" },
  { name: "회색", hex: "#6f8296" }, { name: "보라", hex: "#8a52e0", fantasy: true }, { name: "호박색", hex: "#d4881a", fantasy: true }, { name: "루비", hex: "#d0344a", fantasy: true },
];

export const MOUTHS = ["Smile", "Grin", "Open", "Smirk", "Tongue", "Flat"];

/** Marks on the skin. Separate from eyewear, so glasses and blush can be worn together. */
export const FACE_DETAILS = ["None", "Blush", "Freckles", "Beauty mark", "Scar", "Face paint", "Bandage"];

export const EYEWEAR = ["None", "Glasses", "Round specs", "Shades", "Eye patch", "Monocle"];

export const FACIAL_HAIR = ["None", "Mustache", "Goatee", "Short beard", "Beard"];

/** Worn on the back: drawn behind the hero, or over the back when seen from behind. */
export const BACK_ITEMS = ["None", "Cape", "Backpack", "Wings", "Quiver", "Tail"];

/**
 * Before face details and eyewear were separate, one "accessory" index held
 * either: None, Glasses, Blush, Freckles. An old save's accessory becomes these.
 */
export const LEGACY_ACCESSORIES: readonly { faceDetail: number; eyewear: number }[] = [
  { faceDetail: 0, eyewear: 0 },
  { faceDetail: 0, eyewear: 1 },
  { faceDetail: 1, eyewear: 0 },
  { faceDetail: 2, eyewear: 0 },
];

// ───────────────────────── Levels & titles ──────────────────────

/** XP needed to *reach* each level (index 0 = level 1). */
export const LEVEL_XP = [0, 40, 100, 180, 280, 400, 550, 730, 950, 1200];

export const LEVEL_TITLES = ["호기심 많은 인턴", "버그 감별사", "주니어 디버거", "린트 견습생", "코드 정원사", "시니어 박멸가", "리팩터 기사", "스태프 정화자", "프린시펄 현자", "자비로운 메인테이너"];
