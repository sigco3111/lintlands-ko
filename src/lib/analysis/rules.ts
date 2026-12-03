/**
 * The linter's rulebook: which Ruff rules Lintlands turns on, and which
 * monster each rule becomes.
 *
 * This file is deliberately *data*, not logic. To add a monster for a new rule:
 *   1. add its code (or its family prefix) to MONSTER_RULES,
 *   2. add a row to RULE_TABLE with a friendly title, a monster and a tip.
 * Rules without a row still work: they fall back to PREFIX_FALLBACKS.
 *
 * Which rules are BOSSES (SPEC section F3): only what is as serious as it
 * gets, in three families. A secret leaks (Key Thief): passwords in the
 * code, and certificate checks switched off, which hands every secret sent
 * to an eavesdropper. Input becomes code or commands (Eval Serpent): eval /
 * exec, shells, unpickling, SQL glued from strings, a debug console open to
 * visitors. The file does not run at all (Glitch King): a syntax error, or
 * code Python parses but refuses to compile (`return` outside a function…),
 * which stops the whole file just the same.
 *
 * Rule codes are Ruff's: https://docs.astral.sh/ruff/rules/
 * The rule selection below was tuned by linting ~15 real Python packages
 * (click, attrs, boltons, conda, matplotlib, httpx, …) and dropping rules
 * that produced lots of hits nobody would call a bug.
 */
import { MONSTERS } from "@/lib/game/catalog";
import type { FileKind, FindingCategory, MonsterKind, Severity } from "@/lib/types";

// ───────────────────────── Rule selection ─────────────────────────

/** Rules whose hits become monsters. */
export const MONSTER_RULES: readonly string[] = [
  // Pyflakes: unused imports/variables, undefined names, broken format strings…
  // Almost never wrong, so we take the whole family.
  "F",
  // pycodestyle: only the rules that point at real mistakes, not whitespace.
  // (Syntax errors need no rule: Ruff always reports them as `invalid-syntax`.)
  "E711", // == None
  "E712", // == True
  "E721", // type(x) == y
  "E722", // bare except
  "E731", // lambda assigned to a name
  "E741", // variable called l / O / I
  // flake8-bugbear: classic Python gotchas (mutable defaults, loop closures…).
  "B",
  // flake8-bandit: security problems (eval, shell=True, hardcoded passwords…).
  "S",
  // McCabe complexity: functions with too many paths through them.
  "C901",
  // Pylint errors (code that will crash) and the "too many …" size checks.
  // PLR0912 (too many branches) is left out on purpose: C901 already counts
  // branches, and enabling both spawned two monsters for the same function.
  "PLE",
  "PLR0911", // too many return statements
  "PLR0913", // too many arguments
  "PLR0915", // too many statements
  // A few valuable Pylint warnings (each one is almost always a real slip).
  "PLW0120", // else on a loop without break
  "PLW0127", // x = x
  "PLW0128", // a, a = …
  "PLW0129", // assert "non-empty string" (always true)
  "PLW0131", // walrus used where it does nothing
  "PLW0133", // ValueError("…") without raise
  "PLW0177", // x == float("nan")
  "PLW0211", // @staticmethod with a `self` argument
  "PLW0602", // `global x` but x is never assigned
  "PLW0642", // reassigning self / cls
  "PLW0711", // except A or B
  "PLW1501", // open() with an invalid mode
  "PLW1508", // os.getenv default that is not a string
  "PLW2101", // `with threading.Lock():` that locks nothing
  "PLW3301", // max(a, max(b, c))
  // Catching every exception, shadowing builtins, leftover notes.
  "BLE001",
  "A001", // variable named like a builtin (list = …)
  "A002", // argument named like a builtin (def f(list): …)
  "ERA001", // commented-out code
  "FIX001", // FIXME
  "FIX002", // TODO
  "FIX003", // XXX
  "FIX004", // HACK
  // A *small* set of simplifications that make code clearly nicer.
  // SIM108 (ternary instead of if/else) was dropped: it is a matter of taste
  // and was the most frequent hit in matplotlib.
  "SIM101", // isinstance(x, A) or isinstance(x, B)
  "SIM102", // nested ifs that could be one
  "SIM103", // if cond: return True else: return False
  "SIM110", // a loop that re-implements any()/all()
  "SIM118", // key in d.keys()
  "SIM210", // True if cond else False
  "SIM300", // "yoda" comparisons: if 42 == answer
];

/**
 * "Quality probe" rules never become monsters. They are only counted to grade
 * how nice a file is (see quality.ts).
 */
export const PROBE_RULES: readonly string[] = [
  // Missing docstrings: module, class, method, function.
  "D100",
  "D101",
  "D102",
  "D103",
  // Missing type hints: argument, public return, private return.
  "ANN001",
  "ANN201",
  "ANN202",
  // Tidiness: very long lines, several statements on one line, odd names.
  "E501",
  "E701",
  "E702",
  "N801", // class names should be CapWords
  "N802", // function names should be snake_case
  "N803", // argument names should be snake_case
  "N806", // local variable names should be snake_case
];

/** Rules inside the selected families that we switch off again. */
export const IGNORED_RULES: readonly string[] = [
  "S101", // assert: pytest is built on it
  "S311", // random: games and simulations use it legitimately all the time
  "S603", // subprocess without shell=True: flags every subprocess call
  "S606", // starting a process without a shell: same
  "S607", // "partial executable path": flags `git`, `python`, …
  "B028", // warnings.warn without stacklevel: pedantic
  "B905", // zip() without strict=: style preference
  "B911", // itertools.batched() without strict=
  "B912", // map() without strict=
  "F405", // "may be undefined from star import": one hit per *use*, very noisy
];

/**
 * Ruff in the browser only sees source text, not file names, so it cannot
 * apply per-file ignores. We drop these codes ourselves in test files, where
 * fake passwords and many-argument fixtures are normal.
 */
export const IGNORED_IN_TESTS: ReadonlySet<string> = new Set([
  "S105", // TEST_PASSWORD = "hunter2"
  "S106",
  "S107",
  "S108", // "/tmp/…" paths
  "PLR0913", // pytest tests take one argument per fixture
]);

/**
 * Options for `new Workspace(RUFF_OPTIONS, PositionEncoding.Utf16)`.
 * Keys must be kebab-case exactly as in Ruff's docs: Ruff silently ignores
 * unknown keys, so a typo here would quietly do nothing (a test guards this).
 */
export const RUFF_OPTIONS = {
  // Newest Python, so modern syntax (match, type X = …) is never a "syntax error".
  "target-version": "py314",
  // Only used by the E501 probe; 100 is a common, forgiving limit.
  "line-length": 100,
  lint: {
    select: [...MONSTER_RULES, ...PROBE_RULES],
    ignore: [...IGNORED_RULES],
    mccabe: { "max-complexity": 10 },
    // 8+ arguments is a genuine smell; Pylint's default of 5 flagged half of httpx.
    pylint: { "max-args": 8, "max-returns": 6, "max-statements": 50 },
    // Parameter names like `id`, `type` and `format` are idiomatic in APIs.
    // Shadowing `list`, `dict`, `str`, … is still reported.
    "flake8-builtins": {
      ignorelist: ["id", "type", "format", "help", "dir", "input", "hash", "filter", "vars", "bin", "hex", "ascii", "license", "copyright", "credits", "exit", "quit"],
    },
  },
};

const PROBE_SET: ReadonlySet<string> = new Set(PROBE_RULES);

/** True for quality-probe rules (graded, never turned into monsters). */
export function isProbeRule(code: string): boolean {
  return PROBE_SET.has(code);
}

/** True when a monster rule should be skipped for this kind of file. */
export function isIgnoredForFile(code: string, kind: FileKind): boolean {
  return kind === "test" && IGNORED_IN_TESTS.has(code);
}

// ─────────────────────── Rule → monster table ───────────────────────

/** Everything a Finding needs to know about its rule. */
export interface RuleInfo {
  title: string;
  severity: Severity;
  category: FindingCategory;
  monster: MonsterKind;
  tip: string;
}

/** One row of the table. Severity always comes from the monster (catalog.ts). */
interface RuleRow {
  monster: MonsterKind;
  title: string;
  tip: string;
  /** Only needed when it differs from the monster's usual category. */
  category?: FindingCategory;
}

/** The code we give syntax errors (Ruff itself reports them without a rule code). */
export const SYNTAX_CODE = "SYNTAX";

/** What each monster usually stands for. */
const MONSTER_CATEGORY: Record<MonsterKind, FindingCategory> = {
  dustBunny: "unused",
  todoMite: "todo",
  echoBat: "style",
  gremlin: "bug",
  phantom: "bug",
  mimic: "trap",
  swallowToad: "error-handling",
  spaghetti: "complexity",
  keyThief: "security",
  evalSerpent: "security",
  glitchKing: "syntax",
};

/** Exact entries for common and important codes. */
const RULE_TABLE: Record<string, RuleRow> = {
  // ── Syntax ──
  [SYNTAX_CODE]: { monster: "glitchKing", title: "문법 오류", tip: "파이썬이 이 파일을 아예 읽지 못해요. 표시된 줄에서 빠진 괄호, 콜론, 따옴표를 확인하세요." },

  // ── Code Python refuses to compile (a SyntaxError the moment the file is imported): bosses ──
  F622: { monster: "glitchKing", title: "`*` 대상이 두 개", tip: "파이썬이 이 파일을 컴파일하지 못해요: `=` 왼쪽에는 `*name`을 하나만 쓸 수 있어요." },
  F701: { monster: "glitchKing", title: "반복문 밖의 `break`", tip: "파이썬이 이 파일을 컴파일하지 못해요: `break`는 `for`나 `while` 반복문 안에서만 쓸 수 있어요." },
  F702: { monster: "glitchKing", title: "반복문 밖의 `continue`", tip: "파이썬이 이 파일을 컴파일하지 못해요: `continue`는 `for`나 `while` 반복문 안에서만 쓸 수 있어요." },
  F704: { monster: "glitchKing", title: "함수 밖의 `yield`", tip: "파이썬이 이 파일을 컴파일하지 못해요: `yield`를 함수 안으로 옮기세요(또는 지우세요)." },
  F706: { monster: "glitchKing", title: "함수 밖의 `return`", tip: "파이썬이 이 파일을 컴파일하지 못해요: `return`은 함수 안에서만 쓸 수 있어요." },
  F707: { monster: "glitchKing", title: "앞에 둔 범용 `except`", tip: "파이썬이 이 파일을 컴파일하지 못해요: 범용 `except:`는 마지막 처리자여야 해요." },
  PLE0115: { monster: "glitchKing", title: "`nonlocal`과 `global`을 동시에", tip: "파이썬이 이 파일을 컴파일하지 못해요: 이름은 `nonlocal`이거나 `global`, 둘 중 하나예요." },
  PLE0117: { monster: "glitchKing", title: "연결할 대상이 없는 `nonlocal`", tip: "파이썬이 이 파일을 컴파일하지 못해요: `nonlocal`은 바깥 함수에 그 이름이 있어야 해요." },
  PLE0118: { monster: "glitchKing", title: "`global` 선언 전에 사용된 이름", tip: "파이썬이 이 파일을 컴파일하지 못해요: 이름을 쓰기 전에 `global` 선언을 먼저 두세요." },
  PLE1142: { monster: "glitchKing", title: "async 함수 밖의 await", tip: "파이썬이 이 파일을 컴파일하지 못해요: 함수를 `async def`로 바꾸거나 여기서는 await를 빼세요." },

  // ── Pyflakes ──
  F401: { monster: "dustBunny", title: "쓰지 않는 import", tip: "import를 지우세요. 다시 내보내려는 거라면 그 이름을 `__all__`에 추가하세요." },
  F402: { monster: "mimic", title: "import를 가리는 반복 변수", tip: "반복 변수 이름을 바꿔서 import된 모듈을 덮어쓰지 않게 하세요." },
  F403: { monster: "echoBat", title: "와일드카드 import", tip: "필요한 이름을 명시적으로 import해서 출처를 알 수 있게 하세요." },
  F541: { monster: "echoBat", title: "치환자가 없는 f-string", tip: "채울 자리가 없으니 `f` 접두사를 빼세요." },
  F601: { monster: "gremlin", title: "중복된 딕셔너리 키", tip: "마지막 값만 살아남아요. 중복 키를 지우거나 이름을 바꾸세요." },
  F632: { monster: "gremlin", title: "리터럴과 `is` 비교", tip: "값 비교는 `==`를 쓰세요. `is`는 동일성을 비교해서 엉뚱하게 실패할 수 있어요." },
  F811: { monster: "echoBat", title: "사용 전 재정의", tip: "앞의 정의를 지우거나 둘 중 하나의 이름을 바꾸세요." },
  F821: { monster: "phantom", title: "정의되지 않은 이름", tip: "이름을 쓰기 전에 정의하거나 import하세요. 오타일 수도 있어요." },
  F822: { monster: "phantom", title: "`__all__`의 정의되지 않은 이름", tip: "모듈이 실제로 정의한 이름만 `__all__`에 적으세요." },
  F823: { monster: "phantom", title: "할당 전에 사용된 변수", tip: "읽기 전에 변수에 값을 할당하세요. 의도했다면 `global`/`nonlocal`로 표시하세요." },
  F841: { monster: "dustBunny", title: "쓰지 않는 변수", tip: "할당을 지우세요. 부수 효과만 필요하다면 `_`를 쓰세요." },
  F842: { monster: "dustBunny", title: "쓰지 않는 타입 표기 변수", tip: "아무것도 사용하지 않는다면 타입만 적힌 줄을 지우세요." },

  // ── pycodestyle ──
  E711: { monster: "echoBat", title: "== 로 None 비교", tip: "`x is None`(또는 `is not None`)으로 쓰세요." },
  E712: { monster: "echoBat", title: "True/False와 비교", tip: "불리언과 비교하지 말고 `if x:` 또는 `if not x:`로 쓰세요." },
  E721: { monster: "echoBat", title: "== 로 타입 비교", tip: "하위 클래스도 받아들이는 `isinstance(x, Kind)`를 쓰세요." },
  E722: { monster: "swallowToad", title: "범용 except", tip: "예상하는 예외만 잡으세요. 예: `except ValueError:`" },
  E731: { monster: "echoBat", title: "이름에 할당된 람다", tip: "일반 `def`를 쓰세요. 트레이스백에 실제 이름이 남아요." },
  E741: { monster: "echoBat", title: "헷갈리는 변수 이름", tip: "`l`, `O`, `I`는 1, 0과 비슷해 보이니 피하세요. 의미 있는 이름을 고르세요." },

  // ── flake8-bugbear ──
  B002: { monster: "gremlin", title: "아무 일도 안 하는 `++x`", tip: "파이썬에는 `++` 연산자가 없어요. `x += 1`로 쓰세요." },
  B004: { monster: "gremlin", title: "믿을 수 없는 callable 검사", tip: "`hasattr(x, '__call__')` 대신 `callable(x)`를 쓰세요." },
  B005: { monster: "mimic", title: "여러 글자로 strip() 호출", tip: "strip()은 접미사가 아니라 문자들을 지워요. `removeprefix`/`removesuffix`를 쓰세요." },
  B006: { monster: "mimic", title: "가변 기본 인수", tip: "기본값을 `None`으로 하고 리스트/딕셔너리는 함수 안에서 만드세요." },
  B007: { monster: "dustBunny", title: "쓰지 않는 반복 변수", tip: "`_`(또는 `_name`)로 바꿔서 일부러 안 쓴다는 걸 표시하세요." },
  B008: { monster: "mimic", title: "기본 인수 안의 함수 호출", tip: "기본값은 한 번만 평가돼요. `None`을 기본값으로 하고 함수는 안에서 호출하세요." },
  B009: { monster: "echoBat", title: "상수로 getattr 호출", tip: "그냥 `obj.name`으로 쓰세요. getattr는 이름이 동적일 때만 필요해요." },
  B010: { monster: "echoBat", title: "상수로 setattr 호출", tip: "그냥 `obj.name = value`로 쓰세요." },
  B011: { monster: "gremlin", title: "assert False", tip: "`python -O`는 assert를 제거해요. `AssertionError`(또는 더 적합한 예외)를 일으키세요." },
  B012: { monster: "swallowToad", title: "finally 안의 return/break", tip: "`finally`에서 빠져나가면 예외가 조용히 버려져요. 블록 밖으로 옮기세요." },
  B015: { monster: "gremlin", title: "버려지는 비교 결과", tip: "결과가 버려져요. `assert`하거나 `=`로 할당하려던 건 아닌가요?" },
  B016: { monster: "gremlin", title: "리터럴을 raise", tip: "예외 객체를 일으키세요. 예: `raise ValueError(…)`" },
  B017: { monster: "swallowToad", title: "모든 예외를 잡는 테스트", tip: "특정 예외 타입을 검사하세요. 그래야 엉뚱한 이유로 통과하지 않아요." },
  B018: { monster: "echoBat", title: "쓸모없는 표현식", tip: "이 줄은 값을 계산하고 버려요. 지우거나 값을 사용하세요." },
  B019: { monster: "mimic", title: "메서드에 건 lru_cache", tip: "캐시가 `self`를 영원히 잡아둬요. 모듈 수준 함수를 캐시하세요." },
  B020: { monster: "mimic", title: "반복 대상을 덮어쓰는 반복 변수", tip: "반복 변수와 순회 대상의 이름을 다르게 하세요." },
  B023: { monster: "mimic", title: "반복 변수를 잡아두는 클로저", tip: "기본 인수로 현재 값을 묶으세요(`lambda x=x: …`)." },
  B024: { monster: "echoBat", title: "추상 메서드가 없는 추상 클래스", tip: "메서드 하나 이상에 `@abstractmethod`를 붙이거나 `ABC`를 빼세요." },
  B026: { monster: "mimic", title: "키워드 인수 뒤의 `*args`", tip: "`*args`를 키워드 인수 앞에 두세요. 지금 순서는 헷갈려요." },
  B027: { monster: "echoBat", title: "추상 클래스의 빈 메서드", tip: "하위 클래스가 반드시 재정의해야 한다면 `@abstractmethod`를 붙이세요." },
  B033: { monster: "echoBat", title: "집합의 중복 항목", tip: "반복된 값을 지우세요." },
  B904: { monster: "swallowToad", title: "사라진 예외 맥락", tip: "`raise NewError(…) from err`로 원래 원인을 남기세요." },
  B909: { monster: "mimic", title: "순회 중 리스트 변경", tip: "사본을 순회하거나(`for x in items[:]`) 새 리스트를 만드세요." },

  // ── flake8-bandit: bosses ──
  S102: { monster: "evalSerpent", title: "exec() 사용", tip: "문자열을 코드로 실행하지 마세요. 진짜 함수를 호출하거나 조회표를 쓰세요." },
  S105: { monster: "keyThief", title: "하드코딩된 비밀번호", tip: "비밀값은 소스가 아니라 환경 변수나 비밀 관리자에서 읽으세요." },
  S106: { monster: "keyThief", title: "하드코딩된 비밀번호 인수", tip: "문자열 리터럴 대신 환경 변수에서 비밀값을 넘기세요." },
  S107: { monster: "keyThief", title: "하드코딩된 비밀번호 기본값", tip: "비밀번호에 기본값을 두지 마세요. 호출자가 꼭 넘기게 하세요." },
  S201: { monster: "evalSerpent", title: "Flask 디버그 모드", tip: "`debug=True`를 배포하지 마세요. 콘솔로 방문자가 서버에서 파이썬을 실행할 수 있어요." },
  S301: { monster: "evalSerpent", title: "위험한 pickle 로드", tip: "신뢰할 수 없는 데이터를 언피클하면 임의 코드가 실행돼요. 직접 만든 데이터가 아니면 JSON을 쓰세요." },
  S302: { monster: "evalSerpent", title: "위험한 marshal 로드", tip: "`marshal` 데이터는 인터프리터를 망가뜨릴 수 있어요. 직접 만든 데이터가 아니면 JSON을 쓰세요." },
  S307: { monster: "evalSerpent", title: "eval() 사용", tip: "데이터에는 `ast.literal_eval`을 쓰거나 입력을 직접 파싱하세요." },
  S323: { monster: "keyThief", title: "검증 없는 SSL 컨텍스트", tip: "서버 인증서를 검사하는 `ssl.create_default_context()`를 쓰세요." },
  S501: { monster: "keyThief", title: "꺼진 TLS 검증", tip: "`verify=False`를 제거하세요. 누구든 서버를 사칭해 비밀을 읽을 수 있어요." },
  S506: { monster: "evalSerpent", title: "위험한 yaml.load", tip: "임의 객체를 만들 수 없는 `yaml.safe_load`를 쓰세요." },
  S507: { monster: "keyThief", title: "확인하지 않는 SSH 호스트 키", tip: "모르는 호스트 키를 자동으로 받아들이지 마세요. known hosts를 불러와 나머지는 거부하세요." },
  S601: { monster: "evalSerpent", title: "SSH 셸 명령", tip: "원격 명령을 입력값으로 조립하지 마세요. `shlex.quote`로 인용하거나 셸을 피하세요." },
  S602: { monster: "evalSerpent", title: "셸 인젝션 (shell=True)", tip: "`shell=True` 없이 인수 리스트로 넘기면 입력이 명령이 되지 못해요." },
  S604: { monster: "evalSerpent", title: "shell=True 호출", tip: "`shell=True`를 피하고 인수는 리스트로 넘기세요." },
  S605: { monster: "evalSerpent", title: "셸을 거친 명령 실행", tip: "`os.system` 대신 인수 리스트를 쓰는 `subprocess.run([...])`을 사용하세요." },
  S608: { monster: "evalSerpent", title: "문자열로 조립한 SQL", tip: "SQL을 직접 포매팅하지 말고 쿼리 파라미터(`?` / `%s`)를 쓰세요." },
  S609: { monster: "evalSerpent", title: "셸 명령의 와일드카드", tip: "셸 명령의 `*`는 공격자가 고른 파일 이름으로 확장돼요. 파일을 직접 나열하세요." },
  S610: { monster: "evalSerpent", title: "Django extra()의 생 SQL", tip: "`extra()`에 SQL 텍스트 대신 Django 쿼리 API(또는 `params=`)를 쓰세요." },
  S611: { monster: "evalSerpent", title: "Django RawSQL", tip: "값을 SQL 텍스트에 포매팅하지 말고 `params`로 넘기세요." },
  S612: { monster: "evalSerpent", title: "logging.config.listen", tip: "리스너는 포트로 온 설정을 그대로 실행해요. 열지 말거나 `verify=`를 넘기세요." },

  // ── flake8-bandit: lower-danger traps (elites) ──
  S103: { monster: "mimic", category: "security", title: "너무 열린 파일 권한", tip: "필요한 권한만 주세요. 개인 파일은 `0o600`처럼요." },
  S104: { monster: "mimic", category: "security", title: "모든 인터페이스에서 수신", tip: "정말 공개가 필요하지 않다면 `127.0.0.1`에만 바인드하세요." },
  S108: { monster: "mimic", category: "security", title: "하드코딩된 임시 파일", tip: "다른 사용자가 경로를 가로채지 못하게 `tempfile` 모듈을 쓰세요." },
  S110: { monster: "swallowToad", title: "try-except-pass", tip: "최소한 예외를 로깅해서 실패가 조용히 사라지지 않게 하세요." },
  S112: { monster: "swallowToad", title: "try-except-continue", tip: "건너뛰기 전에 예외를 로깅해서 무엇이 잘못됐는지 알 수 있게 하세요." },
  S113: { monster: "gremlin", category: "security", title: "타임아웃 없는 요청", tip: "`timeout=…`을 넘겨서 느린 서버가 프로그램을 영원히 멈추게 하지 마세요." },
  S202: { monster: "mimic", category: "security", title: "위험한 tar 압축 해제", tip: "`extractall`에 `filter='data'`를 넘겨 아카이브가 폴더 밖에 쓰지 못하게 하세요." },
  S306: { monster: "mimic", category: "security", title: "안전하지 않은 mktemp", tip: "대신 `tempfile.mkstemp`나 `NamedTemporaryFile`을 쓰세요." },
  S310: { monster: "mimic", category: "security", title: "모든 스킴을 여는 URL open", tip: "열기 전에 URL이 `http://`나 `https://`로 시작하는지 확인하세요." },
  S324: { monster: "mimic", category: "security", title: "약한 해시 함수", tip: "보안용은 SHA-256을 쓰고, 체크섬이면 `usedforsecurity=False`를 넘기세요." },
  S701: { monster: "mimic", category: "security", title: "꺼진 템플릿 자동 이스케이프", tip: "자동 이스케이프를 켜서 사용자 입력이 HTML을 주입하지 못하게 하세요." },

  // ── Complexity ──
  C901: { monster: "spaghetti", title: "너무 복잡한 함수", tip: "한 가지 일만 하는 작은 도우미 함수들로 나누세요." },
  PLR0911: { monster: "spaghetti", title: "너무 많은 return", tip: "조회표나 초기 검증으로 분기를 단순하게 줄이세요." },
  PLR0912: { monster: "spaghetti", title: "너무 많은 분기", tip: "분기 묶음을 도우미 함수로 추출하세요." },
  PLR0913: { monster: "spaghetti", title: "너무 많은 인수", tip: "관련 인수를 dataclass로 묶거나 함수를 나누세요." },
  PLR0915: { monster: "spaghetti", title: "너무 긴 함수", tip: "함수를 잘 이름 붙인 작은 단계들로 나누세요." },

  // ── Pylint ──
  PLE0704: { monster: "gremlin", title: "except 밖의 단독 raise", tip: "단독 `raise`는 `except` 블록 안에서만 동작해요. 구체적인 예외를 일으키세요." },
  PLE1205: { monster: "gremlin", title: "너무 많은 로깅 인수", tip: "`%s` 자리표시자 개수를 인수와 맞추세요." },
  PLE1206: { monster: "gremlin", title: "너무 적은 로깅 인수", tip: "`%s` 자리표시자 개수를 인수와 맞추세요." },
  PLW0120: { monster: "echoBat", title: "의미 없는 반복문 else", tip: "`break`가 없으면 `else`는 항상 실행돼요. 본문의 들여쓰기를 빼세요." },
  PLW0127: { monster: "echoBat", title: "자기 자신에게 할당", tip: "`x = x`는 아무 일도 안 해요. 지우세요." },
  PLW0129: { monster: "gremlin", title: "문자열에 건 assert (항상 참)", tip: "빈 문자열이 아니면 항상 참이에요. 실제 조건을 검사하세요." },
  PLW0133: { monster: "gremlin", title: "만들고 raise 안 한 예외", tip: "앞에 `raise`를 붙이세요. 지금은 오류가 조용히 무시돼요." },
  PLW0177: { monster: "gremlin", title: "NaN과 비교", tip: "NaN은 무엇과도 같지 않아요. `math.isnan(x)`를 쓰세요." },
  PLW0211: { monster: "gremlin", title: "`self`가 있는 스태틱 메서드", tip: "`@staticmethod`나 `self` 매개변수 중 하나를 제거하세요." },
  PLW0602: { monster: "echoBat", title: "불필요한 global 선언", tip: "`global`은 그 이름에 할당할 때만 필요해요. 지우세요." },
  PLW0642: { monster: "mimic", title: "self 재할당", tip: "`self`에 할당해도 지역 이름만 바뀌어요. 새 객체를 반환하세요." },
  PLW0711: { monster: "mimic", title: "`except A or B`", tip: "이렇게 쓰면 A만 잡아요. `except (A, B):`로 쓰세요." },
  PLW1508: { monster: "gremlin", title: "문자열이 아닌 환경변수 기본값", tip: "환경 변수는 문자열이에요. 문자열 기본값을 쓰고 변환하세요." },
  PLW3301: { monster: "echoBat", title: "중첩된 min/max", tip: "평탄하게 쓰세요: `max(a, b, c)`." },

  // ── Exceptions, builtins, leftovers, simplifications ──
  BLE001: { monster: "swallowToad", title: "모든 예외를 잡음", tip: "예상하는 예외만 잡고 진짜 버그는 드러나게 하세요." },
  A001: { monster: "mimic", title: "내장 이름을 가리는 변수", tip: "이름을 바꾸세요. 이 스코프에서는 `list`나 `str` 같은 내장이 가려져요." },
  A002: { monster: "mimic", title: "내장 이름을 가리는 인수", tip: "함수 안에서 내장을 쓸 수 있게 매개변수 이름을 바꾸세요." },
  ERA001: { monster: "todoMite", title: "주석 처리된 코드", tip: "지우세요. 버전 관리가 옛 코드를 기억해줘요." },
  FIX001: { monster: "todoMite", title: "FIXME 주석", tip: "지금 고치거나 잊지 않도록 이슈로 옮기세요." },
  FIX002: { monster: "todoMite", title: "TODO 주석", tip: "TODO를 끝내거나 이슈 트래커로 옮기세요." },
  FIX003: { monster: "todoMite", title: "XXX 주석", tip: "메모를 해결하거나 이슈로 옮기세요." },
  FIX004: { monster: "todoMite", title: "HACK 주석", tip: "가능하면 임시방편을 제대로 된 해결책으로 바꾸세요." },
  SIM101: { monster: "echoBat", title: "반복된 isinstance 호출", tip: "합치세요: `isinstance(x, (A, B))`." },
  SIM102: { monster: "echoBat", title: "중첩된 if", tip: "`and`로 하나의 `if`로 합치세요." },
  SIM103: { monster: "echoBat", title: "불필요한 if/return True", tip: "조건을 바로 반환하세요: `return x > 0`." },
  SIM110: { monster: "echoBat", title: "any()/all()를 다시 구현한 반복문", tip: "`any(...)`나 `all(...)`을 쓰세요. 더 짧고 명확해요." },
  SIM118: { monster: "echoBat", title: "`in dict.keys()`", tip: "`key in d`로 쓰세요. `.keys()`는 불필요해요." },
  SIM210: { monster: "echoBat", title: "`True if x else False`", tip: "`bool(x)`로 쓰세요." },
  SIM300: { monster: "echoBat", title: "요다식 비교", tip: "변수를 앞에 쓰세요: `if answer == 42`." },
};

/**
 * Fallbacks for codes without a row, checked from top to bottom, so more
 * specific prefixes must come first ("SIM" before "S", "PLR" before "PL").
 */
const PREFIX_FALLBACKS: readonly { prefix: string; row: RuleRow }[] = [
  { prefix: "SIM", row: { monster: "echoBat", title: "더 간단하게 쓸 수 있는 코드", tip: "더 짧고 명확하게 쓸 수 있어요." } },
  { prefix: "PLR", row: { monster: "spaghetti", title: "지나치게 커진 코드", tip: "더 작은 조각으로 나누세요." } },
  { prefix: "PLW", row: { monster: "gremlin", title: "수상한 코드", tip: "보이는 대로 동작하지 않을 수 있어요. 다시 확인하세요." } },
  { prefix: "PLE", row: { monster: "gremlin", title: "실행 중 터질 코드", tip: "실행할 때 파이썬이 여기서 오류를 내요. 표시된 줄을 고치세요." } },
  { prefix: "FIX", row: { monster: "todoMite", title: "남겨진 메모", tip: "메모를 해결하거나 이슈 트래커로 옮기세요." } },
  { prefix: "ERA", row: { monster: "todoMite", title: "주석 처리된 코드", tip: "지우세요. 버전 관리가 옛 코드를 기억해줘요." } },
  { prefix: "BLE", row: { monster: "swallowToad", title: "모든 예외를 잡음", tip: "예상하는 예외만 잡으세요." } },
  { prefix: "C9", row: { monster: "spaghetti", title: "너무 복잡한 함수", tip: "더 작은 도우미 함수들로 나누세요." } },
  { prefix: "F5", row: { monster: "gremlin", title: "깨진 문자열 포매팅", tip: "자리표시자와 넘기는 인수를 맞추세요." } },
  { prefix: "F", row: { monster: "gremlin", title: "버그 의심", tip: "Pyflakes가 뭔가 잘못됐다고 확신해요. 메시지를 자세히 읽어보세요." } },
  { prefix: "E", row: { monster: "echoBat", title: "스타일 실수", tip: "메시지가 제안하는 대로 이 줄을 정리하세요." } },
  { prefix: "A", row: { monster: "mimic", title: "내장 이름을 가리는 이름", tip: "내장을 쓸 수 있게 이름을 바꾸세요." } },
  { prefix: "B", row: { monster: "gremlin", title: "파이썬 함정", tip: "이 패턴에는 버그가 숨는 경우가 많아요. 메시지를 읽고 다시 확인하세요." } },
  { prefix: "S", row: { monster: "evalSerpent", title: "보안 위험", tip: "공격자가 악용할 수 있어요. 메시지를 따라 안전하게 바꾸세요." } },
];

/** Used when not even a prefix matches (a rule family we never mapped). */
const UNKNOWN_RULE: RuleRow = { monster: "gremlin", title: "수상한 코드", tip: "린터가 이 줄을 지적했어요. 메시지를 읽고 다시 확인하세요." };

/** Looks up everything Lintlands knows about a Ruff rule code. */
export function ruleInfo(code: string): RuleInfo {
  const row = RULE_TABLE[code] ?? PREFIX_FALLBACKS.find((entry) => code.startsWith(entry.prefix))?.row ?? UNKNOWN_RULE;
  return {
    title: row.title,
    tip: row.tip,
    monster: row.monster,
    severity: MONSTERS[row.monster].severity,
    category: row.category ?? MONSTER_CATEGORY[row.monster],
  };
}
