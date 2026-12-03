/**
 * Tips shown one at a time under the loading bar. Each one teaches a piece of
 * the game (which bug becomes which monster, where treasure hides, controls),
 * so the wait doubles as a tutorial. Monster names come from the catalog so a
 * rename there shows up here automatically.
 */
import { MONSTERS } from "@/lib/game/catalog";

export const LOADING_TIPS: readonly string[] = [
  `안 쓰는 import는 ${MONSTERS.dustBunny.name}가 되어 모여요. 한 방 때리면 코인으로 펑!`,
  `TODO 주석은 ${MONSTERS.todoMite.name}를 부화시켜요. 도망치니 구석으로 몰아요!`,
  `재정의되거나 중복된 코드는 ${MONSTERS.echoBat.name}를 불러요. 같은 말을 반복해요. 같은 말을 반복해요.`,
  `정의된 적 없는 이름은 던전에서 ${MONSTERS.phantom.name}이 되어 출몰해요.`,
  `삼켜진 예외는 ${MONSTERS.swallowToad.name}로 자라요. 침을 피하세요!`,
  `얽힌 함수는 ${MONSTERS.spaghetti.name}가 돼요. 느리고 덩치 큰 한 방 감이에요.`,
  `하드코딩된 비밀번호는 ${MONSTERS.keyThief.name}를 불러내요. 진짜 보스전이에요!`,
  "깨끗하고 문서화가 잘 된 파일에는 보물 상자가 숨어 있어요. 좋은 코드, 좋은 전리품!",
  "소원 우물에 코인을 던져 모자, 펫, 전설 무기를 얻으세요.",
  "분수 옆 장터 가판대에서 물약, 훈련, 장비를 정가에 팔아요. Q로 물약을 마셔요!",
  "덤불, 항아리, 상자를 때려 보세요. 코인이 들어 있을 때가 많아요.",
  "쉬프트(또는 K)로 대시해요. 대시 중에는 다치지 않아요!",
  "빠르게 연속으로 때려 콤보를 쌓으세요. 콤보가 클수록 코인이 더 나와요.",
  "길을 잃었나요? M으로 큰 지도를 열어요. 빨간 점은 저주받은 건물이에요.",
  "잡은 버그는 모두 도감(C)에 기록돼요. 저장소를 위한 진짜 할 일 목록이에요.",
];

/** How long each tip stays on screen. */
export const TIP_INTERVAL_MS = 4500;
