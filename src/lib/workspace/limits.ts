/**
 * What the Workshop refuses to open or save, and the friendly messages it
 * shows instead. Repo text is untrusted: a huge, binary or garbled file must
 * produce a clear message, never a hung tab.
 */
import { MAX_STORED_FILE_CHARS } from "./storedEdits";

/** Longest text the Workshop opens, checks or forges (the same limit as storing it, so every forge can be stored). */
export const MAX_EDIT_CHARS = MAX_STORED_FILE_CHARS;
/**
 * A downloaded file in which more than this share of the characters are
 * U+FFFD (what the browser puts in place of bytes that aren't valid UTF-8)
 * is not UTF-8 text.
 */
export const MAX_GARBLED_SHARE = 0.01;

export const MESSAGES = {
  unknownFile: "이 저장소에는 그런 파일이 없어요.",
  notDownloaded: "이 파일을 GitHub에서 내려받지 못해서 열 수 없어요. 세계를 다시 불러와 시도해 보세요.",
  tooLong: `작업실에 넣기에는 텍스트가 너무 많아요(${MAX_EDIT_CHARS.toLocaleString("en-US")}자 초과).`,
  binary: "이 파일은 바이너리 데이터 같아서 작업실에서 열 수 없어요.",
  garbled: "이 파일은 UTF-8 텍스트가 아니어서 작업실에서 열 수 없어요.",
  pythonOnly: "Python 파일만 버그를 검사해요.",
  notLinted: "버그 탐지기가 이 텍스트를 읽지 못해서 저장되지 않았어요. 텍스트는 에디터에 그대로 있어요. 조금 바꿔서 다시 해 보세요.",
  notChecked: "버그 탐지기가 이 텍스트를 읽지 못했어요.",
  notFormatted: "문법 오류가 있는 동안에는 포매터가 코드를 정리할 수 없어요. 먼저 그걸 고치고(글리치왕을 찾아보세요) 다시 해 보세요.",
  closed: "이 세계는 닫혔어요.",
} as const;

/** Rejects text too long to edit. */
export function assertEditable(text: string): void {
  if (text.length > MAX_EDIT_CHARS) throw new Error(MESSAGES.tooLong);
}

/** Checks a downloaded non-Python file before the Workshop opens it. Throws with a friendly message. */
export function assertOpenable(text: string): void {
  assertEditable(text);
  if (text.includes("\u0000")) throw new Error(MESSAGES.binary);
  const garbled = text.split("�").length - 1;
  if (garbled > 0 && garbled > text.length * MAX_GARBLED_SHARE) throw new Error(MESSAGES.garbled);
}
