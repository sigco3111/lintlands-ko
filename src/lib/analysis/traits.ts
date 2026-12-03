/**
 * MONSTER TRAITS: how a monster's fight shows the bug it stands for, and
 * the one plain-English line that says so (shown in the Codex, on the boss
 * bug card and in the Finisher).
 *
 * Like rules.ts next door, this file is deliberately DATA. A rule code gets
 * a row in TRAITS_BY_CODE; codes without a row get their monster's row in
 * TRAITS_BY_MONSTER, or no trait at all. Keying on the rule code matters:
 * one monster kind stands for several rules, and a behaviour only makes
 * sense for some of them (the Echo Bat only brings a twin for code that
 * really says something twice).
 *
 * `behaviour` picks what the engine does (src/game/entities/monsters/traits/);
 * null means the monster's usual way of fighting already fits, so it only
 * gets the line. In a line, {name} becomes a name read from the finding
 * (traitNames.ts) — the line is shown as plain text, never as HTML.
 */
import type { Finding, MonsterKind } from "@/lib/types";
import { firstName, undefinedName, unusedTag } from "./traitNames";

export type TraitBehaviour =
  /** Phantom: a shimmer until a rune with its name is stepped on (or it is hit a few times). */
  | "undefinedName"
  /** Grows bigger (and slower) with every hit: state kept between calls. */
  | "growsWhenHit"
  /** Swallow Toad: gulps the hero's projectiles, then burps them back up. */
  | "swallowsShots"
  /** Echo Bat: comes with an echo, a second body for the same finding. */
  | "echoTwin"
  /** Dust Bunny / Key Thief: leaves the name nobody used (or the leaked secret) behind. */
  | "leavesName"
  /** Todo Mite: squeaks its own note while it runs. */
  | "squeaksNote"
  /** Mimic: wears the builtin's name while it hides. */
  | "wearsName"
  /** Spaghetti Beast: one flailing noodle per branch (or argument). */
  | "noodles";

export interface TraitRow {
  behaviour: TraitBehaviour | null;
  /** May contain {name}. */
  line: string;
}

/** Every toad line ends the same way, so players learn the counter. */
const BURP = "세 번 꿀꺽 삼키고는 어질어질한 채로 다시 게워낸다.";
/** Every echo line ends the same way. */
const ECHO = "둘 다 빠르게 잡으면 보너스.";
const UNDEFINED = (bug: string): TraitRow => ({ behaviour: "undefinedName", line: `{name}이라고 적힌 룬을 밟기 전까지는 희미한 잔상일 뿐이다. ${bug}` });
const SWALLOW = (like: string): TraitRow => ({ behaviour: "swallowsShots", line: `네 공격을 꿀꺽 삼킨다. 마치 ${like}처럼. ${BURP}` });
const TWIN = (why: string): TraitRow => ({ behaviour: "echoTwin", line: `메아리를 데리고 온다: ${why}. ${ECHO}` });
const LEAVES = (what: string): TraitRow => ({ behaviour: "leavesName", line: `잡으면 {name}(${what})을 떨어뜨리고 먼지가 쓸려 나간다.` });
const WEARS = (why: string): TraitRow => ({ behaviour: "wearsName", line: `가까이 오기 전까지 {name}이라는 이름을 쓰고 있다: ${why}.` });
const NOODLES = (why: string): TraitRow => ({ behaviour: "noodles", line: `${why}, 면 한 가닥을 휘두른다.` });
const EAVESDROPS = (why: string): TraitRow => ({ behaviour: null, line: `네가 보내는 모든 비밀을 엿듣는다: ${why}. 그래서 네트워크의 누구든 읽을 수 있다.` });
const WONT_COMPILE: TraitRow = { behaviour: null, line: "파르르 떨리다 무너진다: Python이 이 파일의 컴파일을 거부해서 아무것도 실행되지 않는다." };

export const TRAITS_BY_CODE: Readonly<Record<string, TraitRow>> = {
  // ── Phantom: names that do not exist ──
  F821: UNDEFINED("Python은 정의되지 않은 이름은 쓸 수 없다."),
  F822: UNDEFINED("`__all__`에 모듈이 정의하지 않은 이름이 적혀 있다."),
  F823: UNDEFINED("변수에 값이 담기기 전에 읽혔다."),

  // ── Mutable defaults: state that leaks from one call to the next ──
  B006: { behaviour: "growsWhenHit", line: "맞을 때마다 커져서 그대로 유지된다: 변경 가능한 기본값은 한 호출에서 모은 것을 다음 호출까지 간직한다." },
  B039: { behaviour: "growsWhenHit", line: "맞을 때마다 커져서 그대로 유지된다: 변경 가능한 ContextVar 기본값은 공유되므로 추가된 것을 모두 간직한다." },

  // ── Swallow Toad: errors that vanish ──
  E722: SWALLOW("모든 오류를 삼키는 베어 `except:`"),
  BLE001: SWALLOW("진짜 버그까지 모두 잡아버리는 `except Exception`"),
  S110: SWALLOW("오류를 흔적도 없이 지우는 `except: pass`"),
  S112: SWALLOW("오류를 말없이 건너뛰는 `except: continue`"),
  B012: SWALLOW("오류를 조용히 버리는 `finally` 속 `return`"),
  B017: SWALLOW("어떤 오류가 나도 통과하는 테스트"),
  B904: SWALLOW("원래 오류를 잃어버리는, `from err` 없는 다시 발생시키기"),

  // ── Echo Bat: code that says the same thing twice ──
  F811: TWIN("같은 이름이 두 번 정의되고 마지막 것만 유효하다"),
  B033: TWIN("한 세트에 같은 항목이 두 번 적혀 있다"),
  PLW0127: TWIN("`x = x`가 이름을 스스로에게 건넨다"),
  PLW3301: TWIN("한 번이면 충분한데 `max(a, max(b, c))`가 같은 함수를 두 번 부른다"),
  SIM101: TWIN("튜플 한 번이면 되는데 `isinstance`를 두 번 부른다"),
  SIM102: TWIN("중첩된 두 `if`는 `if a and b` 하나가 될 수 있다"),
  SIM103: TWIN("`if x: return True else: return False`는 조건을 두 번 말한다"),
  SIM110: TWIN("루프가 `any()` / `all()`이 이미 하는 일을 다시 쓴다"),
  SIM118: TWIN("`key in d.keys()`는 키를 두 번 말하고, `key in d`가 이미 확인한다"),
  SIM210: TWIN("`True if x else False`는 불을 두 번 말하고, `bool(x)`면 충분하다"),
  E712: TWIN("`x == True`는 True를 두 번 말하고, `if x:`면 충분하다"),

  // ── Dust Bunny: things nobody used ──
  F401: LEAVES("아무도 안 쓴 import"),
  F841: LEAVES("아무도 안 쓴 변수"),
  F842: LEAVES("아무도 안 쓴 타입 표기 변수"),
  B007: LEAVES("아무도 안 쓴 루프 변수"),

  // ── Todo Mite: notes left for later ──
  FIX001: { behaviour: "squeaksNote", line: "자기 FIXME를 삑삑거리며 도망친다: '나중에' 고치겠다며 계속 미뤄지는 알려진 문제." },
  FIX002: { behaviour: "squeaksNote", line: "자기 TODO를 삑삑거리며 도망친다: '나중에' 하겠다고만 하는 일." },
  ERA001: { behaviour: "squeaksNote", line: "옛 코드를 중얼거리며 도망친다: 아무도 실행하지 않는 주석 처리된 코드." },

  // ── Mimic: names that hide builtins and imports ──
  A001: WEARS("내장 이름을 쓴 변수가 나머지 코드에서 진짜 {name}을 가린다"),
  A002: WEARS("내장 이름을 쓴 인자가 함수 안에서 진짜 {name}을 가린다"),
  F402: WEARS("루프 변수가 import 이름을 재사용해 그 import를 가린다"),

  // ── Spaghetti Beast: code with too many paths ──
  PLR0911: NOODLES("함수의 모든 분기마다: 출구가 너무 많아 다 따라갈 수 없다"),
  PLR0913: NOODLES("인자마다: 이렇게 많이 받는 함수는 제대로 부르기 어렵다"),
  PLR0915: NOODLES("함수의 모든 분기마다: 너무 길고 얽혀 한 번에 읽기 어렵다"),

  // ── Key Thief: secrets in plain sight ──
  S105: { behaviour: "leavesName", line: "열쇠를 사방에 흩뿌리고 잡으면 {name}을 떨어뜨린다: 코드에 적힌 비밀번호는 읽는 모든 사람에게 새어 나간다." },
  S106: { behaviour: "leavesName", line: "열쇠를 사방에 흩뿌리고 잡으면 {name}을 떨어뜨린다: 리터럴로 전달된 비밀번호는 읽는 모든 사람에게 새어 나간다." },
  S107: { behaviour: "leavesName", line: "열쇠를 사방에 흩뿌리고 잡으면 {name}을 떨어뜨린다: 기본 비밀번호는 코드를 읽는 모든 사람에게 새어 나간다." },
  S323: EAVESDROPS("검증 안 된 SSL 컨텍스트는 상대가 누구인지 확인하지 않는다"),
  S501: EAVESDROPS("`verify=False`는 인증서 확인을 꺼 버린다"),
  S507: EAVESDROPS("어떤 호스트 키든 믿는 SSH 클라이언트는 사기꾼과도 통신한다"),

  // ── Eval Serpent: input that becomes code ──
  S102: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: `exec`는 어떤 텍스트든 코드로 돌린다. 공격자의 것도." },
  S307: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: `eval`은 어떤 텍스트든 코드로 돌린다. 공격자의 것도." },
  S602: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: `shell=True`는 텍스트를 셸 명령으로 바꾼다." },
  S604: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: `shell=True`는 텍스트를 셸 명령으로 바꾼다." },
  S605: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: 텍스트를 셸에 통과시키면 명령이 된다." },
  S608: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: 문자열로 이어 붙인 SQL은 입력을 명령으로 바꾼다." },
  S201: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: Flask 디버그 콘솔은 방문자가 입력한 어떤 Python이든 실행한다." },

  // ── Glitch King: code Python refuses to compile ──
  F622: WONT_COMPILE,
  F701: WONT_COMPILE,
  F702: WONT_COMPILE,
  F704: WONT_COMPILE,
  F706: WONT_COMPILE,
  F707: WONT_COMPILE,
  PLE0115: WONT_COMPILE,
  PLE0117: WONT_COMPILE,
  PLE0118: WONT_COMPILE,
  PLE1142: WONT_COMPILE,
};

/** The fallback for codes without a row: what the kind always does. */
export const TRAITS_BY_MONSTER: Readonly<Partial<Record<MonsterKind, TraitRow>>> = {
  phantom: UNDEFINED("Python은 정의되지 않은 이름은 쓸 수 없다."),
  swallowToad: SWALLOW("오류를 숨기는 `except`"),
  dustBunny: LEAVES("아무도 안 쓴 이름"),
  todoMite: { behaviour: "squeaksNote", line: "자기 쪽지를 삑삑거리며 도망친다: '나중에'를 기약하며 계속 기다리는 메모." },
  mimic: { behaviour: null, line: "가까이 오기 전까지 무해한 상자인 척 가만히 앉아 있다: 순진해 보이지만 함정을 숨긴 코드." },
  spaghetti: NOODLES("함수의 모든 분기마다: 한꺼번에 따라가기엔 길이 너무 많다"),
  keyThief: { behaviour: "leavesName", line: "열쇠를 사방에 흩뿌리고 잡으면 {name}을 떨어뜨린다: 코드에 적힌 비밀은 읽는 모든 사람에게 새어 나간다." },
  evalSerpent: { behaviour: null, line: "먹여 주는 것은 무엇이든 실행한다: 코드나 명령이 되는 입력은 공격자가 악용할 수 있다." },
  glitchKing: { behaviour: null, line: "파르르 떨리다 무너진다: Python이 이 파일을 읽지조차 못해서 아무것도 실행되지 않는다." },
};

type TraitFinding = Pick<Finding, "code" | "monster" | "message" | "snippet">;

/** The trait row for a finding, or null when its monster fights the plain way. */
export function traitRow(finding: Pick<Finding, "code" | "monster">): TraitRow | null {
  return TRAITS_BY_CODE[finding.code] ?? TRAITS_BY_MONSTER[finding.monster] ?? null;
}

/** Which behaviour the engine gives this finding's monster (null = its usual fight). */
export function traitBehaviour(finding: Pick<Finding, "code" | "monster">): TraitBehaviour | null {
  return traitRow(finding)?.behaviour ?? null;
}

/** The name a line's {name} stands for, quoted like code: `cauldron`, `import os`, `list`. */
function lineName(finding: TraitFinding, behaviour: TraitBehaviour | null): string {
  const name = behaviour === "undefinedName" ? undefinedName(finding) : behaviour === "leavesName" ? (unusedTag(finding) ?? firstName(finding)) : firstName(finding);
  return `\`${name ?? "it"}\``;
}

/** The plain-English trait line for a finding (with its own names filled in), or null when it has none. */
export function traitLine(finding: TraitFinding): string | null {
  const row = traitRow(finding);
  if (!row) return null;
  return row.line.replaceAll("{name}", lineName(finding, row.behaviour));
}
