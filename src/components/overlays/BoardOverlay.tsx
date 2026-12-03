"use client";

/**
 * The town notice board: a friendly infographic of the repo analysis,
 * pinned up as paper notes on a wooden board, topped by up to three WANTED
 * posters (bounties on monsters, quoting the line of code they hide at).
 * Its numbers follow the code as it is now: a bug fixed (or sealed) in the
 * Workshop is no longer found, and the region bars count it as dealt with;
 * a fight alone does not fill them.
 */
import type { ReactNode } from "react";
import { Modal, PixelBar, PixelPanel } from "@/components/ui/kit";
import { getProgress } from "@/lib/game";
import { useStore } from "@/lib/game/useStore";
import type { AnalyzedFile } from "@/lib/types";
import { mostCursedFiles, monstersBySeverity, regionRows, tidiestFiles, type RegionRow } from "./parts/boardData";
import { findFinding } from "./parts/codexData";
import { BountyNotices } from "./parts/BountyNotices";
import { BoardLairs } from "./parts/BoardLairs";
import { repoLairs } from "@/lib/game/champions";
import { GradeBadge } from "./parts/GradeBadge";
import { MonsterIcon } from "./parts/MonsterIcon";
import { SEVERITIES, SEVERITY_INFO } from "./parts/monsterText";
import { PanelHeader } from "./parts/PanelHeader";
import { PANEL_LARGE } from "./parts/panelSizes";
import type { OverlayProps } from "./types";

/** Big enough for a 32 px boss at 1× (smaller monsters get 2×). */
const SEVERITY_ICON_BOX = 32;
const SHORT_SHA = 7;

export default function BoardOverlay({ ctx }: OverlayProps<"board">) {
  const { analysis } = ctx;
  const progress = useStore(ctx.save, (save) => getProgress(save, ctx.repoKey));
  const { stats, repo } = analysis;
  const regions = regionRows(analysis, progress);
  const monsterKinds = monstersBySeverity(analysis);
  const { bounties } = ctx;
  const biggestSeverity = Math.max(1, ...SEVERITIES.map((severity) => stats.bySeverity[severity]));

  return (
    <Modal label="게시판" tone="wood" onClose={ctx.close} className={PANEL_LARGE}>
      <PanelHeader title="게시판" subtitle={`${repo.owner}/${repo.repo} · 별 ${analysis.stars}개`} onClose={ctx.close} />

      <div className="px-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-3 pr-1">
        {bounties.length > 0 && (
          <Note title="현상수배: 포상금" wide>
            <BountyNotices
              bounties={bounties}
              progress={progress}
              onFix={(bounty) => {
                const finding = findFinding(analysis, bounty.findingId);
                if (finding) ctx.openWorkshop({ path: finding.path, line: finding.line });
              }}
            />
          </Note>
        )}

        <Note title="보스 소굴" wide>
          <BoardLairs lairs={repoLairs(analysis, progress)} analysis={analysis} onFix={(lair) => ctx.openWorkshop({ path: lair.path, line: lair.finding.line })} />
        </Note>

        <Note title="이 저장소에 대해">
          <p className="font-bold">{analysis.description ?? "GitHub에 설명이 없어요."}</p>
          {analysis.readme && <p className="mt-1 break-words text-sm italic">“{analysis.readme}”</p>}
          <p className="mt-1 text-sm">
            브랜치 <code className="font-mono">{repo.ref}</code>, 커밋 <code className="font-mono">{repo.sha.slice(0, SHORT_SHA)}</code>
            {analysis.demo && "· 내장 데모 왕국"}
          </p>
        </Note>

        <Note title="숫자로 보기">
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat value={stats.fileCount} label="Python 파일" />
            <Stat value={stats.lineCount} label="lines" />
            <Stat value={stats.findingCount} label="발견된 버그" />
            <Stat value={stats.cleanFiles} label="깨끗한 파일" />
            <Stat value={stats.buggyFiles} label="저주받은 파일" />
            <Stat value={regions.length} label="regions" />
          </div>
        </Note>

        <Note title="심각도별 몬스터">
          <ul className="flex flex-col gap-2">
            {SEVERITIES.map((severity) => (
              <li key={severity} className="grid grid-cols-[64px_104px_minmax(0,1fr)_28px] items-center gap-2 text-sm">
                <span className="font-bold" style={{ color: SEVERITY_INFO[severity].color }}>
                  {SEVERITY_INFO[severity].plural}
                </span>
                <span className="flex">
                  {monsterKinds[severity].slice(0, 3).map((kind) => (
                    <MonsterIcon key={kind} kind={kind} box={SEVERITY_ICON_BOX} />
                  ))}
                </span>
                <PixelBar value={stats.bySeverity[severity] / biggestSeverity} color={SEVERITY_INFO[severity].color} className="h-3" />
                <span className="text-right font-bold tabular-nums">{stats.bySeverity[severity]}</span>
              </li>
            ))}
          </ul>
        </Note>

        <Note title="지역">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase opacity-70">
                <th className="font-bold">지역</th>
                <th className="font-bold">파일</th>
                <th className="font-bold">버그</th>
                <th className="w-1/3 font-bold">수정</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((row) => (
                <tr key={row.name}>
                  <td className="max-w-0 truncate pr-2 font-bold">{row.name}</td>
                  <td className="tabular-nums">{row.files}</td>
                  <td className="tabular-nums">{row.bugs}</td>
                  <td className="py-1">
                    {row.bugs + row.fixed + row.sealed === 0 ? (
                      <span className="text-xs font-bold text-leaf-deep">깔끔해요!</span>
                    ) : (
                      <PixelBar value={(row.fixed + row.sealed) / (row.bugs + row.fixed + row.sealed)} className="h-2" label={regionLabel(row)} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Note>

        <Note title="가장 깔끔한 두루마리">
          <FileList files={tidiestFiles(analysis)} empty="버그 하나 없는 파일이 아직 없어요." render={(file) => <TidyFile file={file} />} />
        </Note>

        <Note title="가장 저주받은 파일">
          <FileList files={mostCursedFiles(analysis)} empty="저주가 어디에도 없어요. 깔끔해요!" render={(file) => <CursedFile file={file} />} />
        </Note>

        {analysis.warnings.length > 0 && (
          <Note title="공지" wide>
            <ul className="list-inside list-disc text-sm">
              {analysis.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          </Note>
        )}

        <Note title="이 세계가 만들어진 방법" wide>
          <p className="text-sm leading-relaxed">
            린트랜드는 저장소의 Python 파일만 읽어요. GitHub에서 내려받아 진짜 Python 린터인 Ruff로 바로 이 브라우저에서 검사했어요. 최상위 폴더 하나하나가 한 지역이 돼요.
          </p>
        </Note>
      </div>
    </Modal>
  );
}

/** "2 fixed, 1 ignored and 3 subdued, of 9": the region bar's label. */
function regionLabel(row: RegionRow): string {
  const sealed = row.sealed > 0 ? `, 무시 ${row.sealed}` : "";
  return `수정 ${row.fixed}${sealed}, 제압 ${row.subdued} / 전체 ${row.bugs + row.fixed + row.sealed}`;
}

/** A cream paper note pinned to the board. */
function Note({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <PixelPanel className={wide ? "col-span-2 p-3" : "p-3"}>
      <span aria-hidden="true" className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 bg-berry shadow-[0_2px_0_0_#8a2f33]" />
      <h3 className="mb-2 font-label text-xs leading-normal">{title}</h3>
      {children}
    </PixelPanel>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-cream-deep/70 py-1">
      <p className="text-lg font-extrabold leading-tight">{value.toLocaleString()}</p>
      <p className="text-xs">{label}</p>
    </div>
  );
}

interface FileListProps {
  files: AnalyzedFile[];
  empty: string;
  render: (file: AnalyzedFile) => ReactNode;
}

function FileList({ files, empty, render }: FileListProps) {
  if (files.length === 0) return <p className="text-sm">{empty}</p>;
  return (
    <ol className="flex flex-col gap-2">
      {files.map((file) => (
        <li key={file.path}>{render(file)}</li>
      ))}
    </ol>
  );
}

function TidyFile({ file }: { file: AnalyzedFile }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <GradeBadge grade={file.quality.grade} size="sm" />
      <div className="min-w-0">
        <p className="truncate font-bold">{file.path}</p>
        <p className="text-sm">{file.quality.highlights.join(" · ") || "Ruff가 지적할 것이 없어요"}</p>
      </div>
    </div>
  );
}

function CursedFile({ file }: { file: AnalyzedFile }) {
  const count = file.findings.length + file.overflow;
  const worst = file.findings.find((finding) => finding.severity === "boss") ?? file.findings[0];
  return (
    <div className="flex items-center gap-2 text-sm">
      {worst && <MonsterIcon kind={worst.monster} box={SEVERITY_ICON_BOX} />}
      <p className="min-w-0 flex-1 truncate font-bold">{file.path}</p>
      <p className="shrink-0 font-bold text-berry">
        {count} bug{count === 1 ? "" : "s"}
      </p>
    </div>
  );
}
