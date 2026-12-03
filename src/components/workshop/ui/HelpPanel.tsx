"use client";

/**
 * "How this works": the four ideas of the Workshop in a few lines. Shown in
 * the editor area the first time the Workshop opens with no file, and from
 * the "?" button any time.
 */
import { PixelButton } from "@/components/ui/kit";
import { ShortcutKeys } from "./bits";

const STEPS = [
  { title: "마음껏 입력하세요", text: "아무 파일이나 편집하세요. 입력하는 동안 몬스터가 여백에 나타나지만 세계는 아직 바뀌지 않아요." },
  { title: "저장해야 진짜가 돼요", text: "Save stores the file and checks it again. Bugs you fixed are defeated for good; new ones just join the dungeon. A bug whose monster still stands can't be saved away: beat the monster first." },
  { title: "고쳐서 끝내기", text: "전투에서 쓰러뜨린 몬스터는 제압일 뿐이에요. 줄을 고치면 완전히 끝나고 보상을 줘요. 버그 카드의 자동 수정이 대신 해 줄 수도 있어요." },
  { title: "막혔나요? 무시하세요", text: "모든 버그 카드에는 이 버그 무시하기도 있어요: # noqa를 추가해 검사기가 그 줄을 건너뛰게 해요. 몬스터는 떠나지만 무시는 보상이 없어요." },
];

export function HelpPanel({ onDismiss, dismissLabel }: { onDismiss: () => void; dismissLabel: string }) {
  return (
    <div className="ws-help">
      <h2 className="font-title ws-help-title">작업실에 오신 것을 환영해요</h2>
      <ol className="ws-help-steps">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="ws-help-num font-title">{i + 1}</span>
            <span>
              <strong>{step.title}.</strong> {step.text}
            </span>
          </li>
        ))}
      </ol>
      <p className="ws-help-keys">
        <span>
          <ShortcutKeys command="forge" /> 저장
        </span>
        <span>
          <ShortcutKeys command="quickOpen" /> 파일 열기
        </span>
        <span>
          <ShortcutKeys command="bugCard" /> 버그 카드
        </span>
        <span>
          <ShortcutKeys command="nextRegion" /> 다음 패널
        </span>
        <span>
          <ShortcutKeys command="back" /> 세계로 돌아가기
        </span>
      </p>
      <p className="ws-faint">편집 내용은 이 브라우저에 남아요. 변경 사항 탭에서 패치나 zip으로 내려받으세요.</p>
      <PixelButton tone="gold" onClick={onDismiss} data-autofocus>
        {dismissLabel}
      </PixelButton>
    </div>
  );
}
