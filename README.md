# 린트랜드 (Lintlands) 한글판

원작: [agongster/project3](https://github.com/agongster/project3) (Lintlands). 이 저장소는 게임 화면과 안내 문구를 한국어로 옮긴 비공식 한글화 포크예요.

Lintlands는 GitHub 저장소를 넣으면 코드 속 버그를 몬스터로, 파일을 던전으로 바꿔 주는 2D 픽셀 던전 크롤러예요. 정적 분석기(Ruff WASM)로 오류와 스타일 문제를 찾아 몬스터로 만들어요.

배포: https://lintlands-ko.vercel.app/

## 스크린샷

| 시작 화면 | 세계 만들기 완료 |
|---|---|
| ![시작 화면](docs/screenshots/01-home.png) | ![세계 준비 완료](docs/screenshots/04-town.png) |
| 마을 광장 | 린트랜드 탐험 |
| ![마을 광장](docs/screenshots/05-world.png) | ![탐험](docs/screenshots/06-world2.png) |

(로컬에서 직접 실행해 찍은 화면이에요.)

## 주요 기능

- GitHub 저장소 주소를 넣으면 파일은 던전, 버그는 몬스터로 바뀌는 세계가 만들어져요.
- 분석은 브라우저 안에서 Ruff(WebAssembly)로 돌아가요.
- 데모 왕국으로 저장소 없이 바로 체험할 수 있어요.
- 영웅 편집, 작업실, 도감, 보물집 등 게임 화면이 모두 한국어예요.

## 기술

Next.js, TypeScript, Ruff WASM, 캔버스 픽셀 렌더링, Vitest.

## 크레딧

- 원작: [agongster/project3](https://github.com/agongster/project3)
- 한글 픽셀 폰트: [갈무리7](https://github.com/quiple/galmuri) (SIL OFL 1.1)

## 실행

```bash
npm install
npm run dev
```

http://localhost:3000 을 열고 "데모 왕국"으로 바로 해 보거나, `karpathy/nanoGPT` 같은 공개 파이썬 저장소 주소를 붙여 넣으세요. Node 22가 필요해요.

## 한글화 메모

- 규칙 코드, 식별자, 파일 경로, 분석 대상 코드에서 나온 문구는 번역하지 않았어요.
- 캔버스 글자는 자체 픽셀 폰트라서 한글 글리프를 [갈무리7](https://github.com/quiple/galmuri) (SIL OFL 1.1)에서 가져와 `src/game/art/fontKo.ts`에 넣었어요. 라이선스 문구는 `public/fonts/Galmuri-OFL.txt`에 있어요.
- 새 한글 문구를 추가하면 글리프를 다시 만들어야 해요.
- 일부 테스트는 영어 문구를 기대하고 있어서 아직 한국어로 고치지 못했어요.
- 원본 README는 `README.en.md`에 두었어요. 원작 라이선스는 원저장소를 확인하세요.
