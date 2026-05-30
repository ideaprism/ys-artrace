"use client";

import {
  BookOpen,
  Check,
  ChevronRight,
  GripVertical,
  Library,
  NotebookTabs,
  Presentation,
  Save,
  Settings2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { ArtworkImageView } from "@/components/artwork-image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { getArtworkCredit } from "@/lib/portfolio/artwork-credit";
import { filterCurationSetsForArtworks, sanitizeCurationSet, saveCurationSet } from "@/lib/portfolio/curation";
import { mediaUrl } from "@/lib/portfolio/media";
import type { Artwork, ArtworkImage, CurationSet, PortfolioIndex, PortfolioRole } from "@/lib/portfolio/types";
import {
  ARTWORK_TYPE_OPTIONS,
  SCHOOL_STAGE_OPTIONS,
  filterArtworksForTimeline,
  normalizeStageRange,
  selectStageByButton,
  toggleArtworkTypeFilter,
  type StageRange,
  type TimelineArtworkTypeFilter,
} from "@/lib/portfolio/timeline-filters";
import { sanitizeTheme, themeToCssVariables } from "@/lib/theme/artwork-theme";
import {
  assignArtworkAsTheme,
  closeArtworkDetail,
  getActiveThemeArtworkId,
  getThemeIntensityForLevel,
  selectArtworkForDetail,
  type ThemeSelectionState,
} from "@/lib/theme/theme-selection";
import { cn } from "@/lib/utils";

type ViewMode = "timeline" | "curation";
const LOCAL_CURATIONS_KEY = "ys-artrace-curations";

const VIEW_OPTIONS: Array<{ value: ViewMode; label: string; icon: typeof NotebookTabs }> = [
  { value: "timeline", label: "성장 타임라인", icon: NotebookTabs },
  { value: "curation", label: "큐레이션 모드", icon: Presentation },
];

function getPrimaryImage(artwork: Artwork) {
  return artwork.images.find((image) => image.kind === "final") ?? artwork.images[0];
}

function getArtworkImageSrc(image?: ArtworkImage) {
  return image?.url ?? (image?.pathname ? mediaUrl(image.pathname) : "");
}

function cssImageUrl(src: string) {
  return src ? `url("${src.replaceAll("\"", "\\\"")}")` : "none";
}

function SectionTitle({ icon: Icon, title }: { icon: typeof BookOpen; title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-md bg-[#263333] text-white">
        <Icon aria-hidden="true" className="h-4 w-4" />
      </span>
      <h2 className="font-serif text-2xl font-semibold text-[#202827]">{title}</h2>
    </div>
  );
}

export function PortfolioShell({
  initialPortfolio,
  role,
}: {
  initialPortfolio: PortfolioIndex;
  role: PortfolioRole;
}) {
  const artworks = initialPortfolio.artworks;
  const publishedArtworks = useMemo(
    () => initialPortfolio.artworks.filter((artwork) => artwork.status === "published"),
    [initialPortfolio.artworks],
  );
  const firstArtwork = artworks[0];
  const [view, setView] = useState<ViewMode>("timeline");
  const [themeSelection, setThemeSelection] = useState<ThemeSelectionState>({
    selectedArtworkId: firstArtwork?.id ?? "",
    themeArtworkId: firstArtwork?.id ?? "",
    themeLevel: "level-2",
    detailOpen: false,
  });
  const selectedArtwork = artworks.find((artwork) => artwork.id === themeSelection.selectedArtworkId) ?? firstArtwork;
  const themeArtwork = artworks.find((artwork) => artwork.id === themeSelection.themeArtworkId) ?? firstArtwork;
  const activeThemeArtworkId = getActiveThemeArtworkId(themeSelection);
  const activeThemeArtwork = activeThemeArtworkId ? artworks.find((artwork) => artwork.id === activeThemeArtworkId) : undefined;
  const themeIntensity = getThemeIntensityForLevel(themeSelection.themeLevel);
  const [stageRange, setStageRange] = useState<StageRange>([0, SCHOOL_STAGE_OPTIONS.length]);
  const [stageButtonAnchor, setStageButtonAnchor] = useState<number | null>(null);
  const [artworkTypeFilter, setArtworkTypeFilter] = useState<TimelineArtworkTypeFilter>([]);
  const availableArtworkIds = useMemo(() => new Set(publishedArtworks.map((artwork) => artwork.id)), [publishedArtworks]);
  const firstCuration = initialPortfolio.curationSets?.[0];
  const [curationSets, setCurationSets] = useState<CurationSet[]>(initialPortfolio.curationSets ?? []);
  const [activeCurationId, setActiveCurationId] = useState(firstCuration?.id ?? "curation-draft");
  const [curationName, setCurationName] = useState(firstCuration?.title ?? "새 큐레이션");
  const [curationIds, setCurationIds] = useState<string[]>(
    firstCuration?.artworkIds ?? publishedArtworks.slice(0, 4).map((artwork) => artwork.id),
  );

  const themeVars = useMemo(() => {
    if (!activeThemeArtwork || !themeIntensity) {
      return {
        ...themeToCssVariables(sanitizeTheme({ intensity: "subtle" })),
        "--art-theme-strength": "0",
        "--art-image-opacity": "0",
        "--art-theme-image": "none",
      } as React.CSSProperties;
    }

    const theme = sanitizeTheme({
      ...activeThemeArtwork.theme,
      intensity: themeIntensity,
    });
    const imageSrc = getArtworkImageSrc(getPrimaryImage(activeThemeArtwork));

    return {
      ...themeToCssVariables(theme),
      "--art-theme-image": cssImageUrl(imageSrc),
    } as React.CSSProperties;
  }, [activeThemeArtwork, themeIntensity]);
  const [stageStart, stageEnd] = normalizeStageRange(stageRange);
  const timelineArtworks = useMemo(
    () =>
      filterArtworksForTimeline(artworks, {
        stageRange,
        artworkTypes: artworkTypeFilter,
      }),
    [artworkTypeFilter, artworks, stageRange],
  );
  const stageTrackLeft = (stageStart / SCHOOL_STAGE_OPTIONS.length) * 100;
  const stageTrackWidth = ((stageEnd - stageStart) / SCHOOL_STAGE_OPTIONS.length) * 100;
  const stageEndLabelIndex = Math.max(stageStart, stageEnd - 1);

  function selectArtwork(artwork: Artwork) {
    setThemeSelection((current) => selectArtworkForDetail(current, artwork.id));
  }

  function assignSelectedArtworkAsTheme() {
    setThemeSelection((current) => assignArtworkAsTheme(current, selectedArtwork.id));
  }

  function closeSelectedArtworkDetail() {
    setThemeSelection((current) => closeArtworkDetail(current));
  }

  function updateStageStart(value: number) {
    setStageButtonAnchor(null);
    setStageRange((current) => normalizeStageRange([value, current[1]]));
  }

  function updateStageEnd(value: number) {
    setStageButtonAnchor(null);
    setStageRange((current) => normalizeStageRange([current[0], value]));
  }

  function selectStageButton(index: number) {
    const next = selectStageByButton({ range: stageRange, anchor: stageButtonAnchor }, index);
    setStageRange(next.range);
    setStageButtonAnchor(next.anchor);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(LOCAL_CURATIONS_KEY);
        if (!stored) {
        return;
      }

      const parsed = JSON.parse(stored) as CurationSet[];
      const localSets = filterCurationSetsForArtworks(parsed, availableArtworkIds);
      setCurationSets((current) => {
        const byId = new Map(current.map((set) => [set.id, set]));
        for (const set of localSets) {
          byId.set(set.id, set);
        }
        return Array.from(byId.values());
      });
    } catch {
      window.localStorage.removeItem(LOCAL_CURATIONS_KEY);
    }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [availableArtworkIds]);

  useEffect(() => {
    if (!themeSelection.detailOpen) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setThemeSelection((current) => closeArtworkDetail(current));
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [themeSelection.detailOpen]);

  function loadCuration(set: CurationSet) {
    setActiveCurationId(set.id);
    setCurationName(set.title);
    setCurationIds(set.artworkIds);

    const firstSelected = artworks.find((artwork) => artwork.id === set.artworkIds[0]);
    if (firstSelected) {
      setThemeSelection((current) => ({
        ...current,
        selectedArtworkId: firstSelected.id,
      }));
    }
  }

  function toggleCurationArtwork(id: string) {
    setCurationIds((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }

      return [...current, id];
    });
  }

  function saveCurrentCuration() {
    const input = {
      id: activeCurationId === "curation-draft" ? undefined : activeCurationId,
      title: curationName,
      artworkIds: curationIds,
    };
    const nextSets = saveCurationSet(
      curationSets,
      input,
      availableArtworkIds,
    );
    const expectedId = sanitizeCurationSet(input, availableArtworkIds).id;
    const savedSet = nextSets.find((set) => set.id === expectedId) ?? nextSets[nextSets.length - 1];

    setCurationSets(nextSets);
    setActiveCurationId(savedSet.id);
    setCurationName(savedSet.title);
    window.localStorage.setItem(LOCAL_CURATIONS_KEY, JSON.stringify(nextSets));
  }

  function startNewCuration() {
    setActiveCurationId("curation-draft");
    setCurationName("새 큐레이션");
    setCurationIds([]);
  }

  if (!selectedArtwork) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <section className="paper-panel rounded-lg p-8 text-center">
          <p className="font-serif text-2xl font-semibold">아직 등록된 작품이 없습니다.</p>
          {role === "admin" ? (
            <Link className="mt-4 inline-block text-sm font-semibold art-accent-text" href="/admin">
              관리자 화면으로 이동
            </Link>
          ) : null}
        </section>
      </main>
    );
  }

  const themeCredit = themeArtwork ? getArtworkCredit(initialPortfolio.owner.name, themeArtwork) : null;
  const selectedIsActiveTheme = themeSelection.themeLevel !== "off" && themeArtwork?.id === selectedArtwork.id;

  return (
    <main style={themeVars} className="theme-root min-h-screen px-4 py-5 text-[#202827] md:px-8 md:py-8">
      <div className="mx-auto grid w-full max-w-7xl gap-6">
        <header className="paper-panel theme-header rounded-lg p-5 md:p-7">
          <div className="theme-header-content grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-[color:color-mix(in_srgb,var(--art-header-ink)_58%,white)]">
                Y&apos;s ARTRACE
              </p>
              <h1 className="korean-title mt-4 max-w-3xl font-serif text-4xl font-semibold leading-tight md:text-5xl xl:text-6xl">
                {initialPortfolio.owner.focus}
              </h1>
              <div className="mt-5 flex flex-wrap gap-2 text-sm text-[color:color-mix(in_srgb,var(--art-header-ink)_68%,white)]">
                <span>{initialPortfolio.owner.school}</span>
                <span aria-hidden="true">/</span>
                <span>{publishedArtworks.length} published works</span>
                <span aria-hidden="true">/</span>
                <span>{new Date(initialPortfolio.updatedAt).toLocaleDateString("ko-KR")}</span>
              </div>
              {themeCredit ? (
                <div className="theme-credit mt-5 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-md px-3 py-2 text-sm">
                  <span className="font-semibold">{themeCredit.artist}</span>
                  <span aria-hidden="true">/</span>
                  <strong className="font-serif text-base">{themeCredit.title}</strong>
                  <span aria-hidden="true">/</span>
                  <span>{themeCredit.date}</span>
                </div>
              ) : null}
            </div>

            <div className="header-control-panel grid gap-4">
              <div className="header-view-tabs">
                {VIEW_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <Button
                      key={option.value}
                      variant={view === option.value ? "quiet" : "outline"}
                      size="sm"
                      onClick={() => setView(option.value)}
                    >
                      <Icon aria-hidden="true" className="h-4 w-4" />
                      {option.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {view === "timeline" ? (
          <section className="grid gap-4">
            <SectionTitle icon={NotebookTabs} title="성장 타임라인" />
            <div className="paper-panel rounded-lg p-5">
              <div className="grid gap-6">
                <section aria-labelledby="school-stage-filter" className="grid gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 id="school-stage-filter" className="text-sm font-semibold text-[#263333]">
                      학령
                    </h3>
                    <p className="text-sm text-[#596361]">
                      {SCHOOL_STAGE_OPTIONS[stageStart]} - {SCHOOL_STAGE_OPTIONS[stageEndLabelIndex]}
                    </p>
                  </div>

                  <div className="stage-range">
                    <div className="stage-range-track" aria-hidden="true">
                      <div
                        className="stage-range-fill"
                        style={{
                          left: `${stageTrackLeft}%`,
                          width: `${stageTrackWidth}%`,
                        }}
                      />
                    </div>
                    <input
                      aria-label="학령 시작 핸들"
                      className="stage-range-input"
                      type="range"
                      min={0}
                      max={SCHOOL_STAGE_OPTIONS.length}
                      value={stageStart}
                      onChange={(event) => updateStageStart(Number(event.target.value))}
                    />
                    <input
                      aria-label="학령 종료 핸들"
                      className="stage-range-input"
                      type="range"
                      min={0}
                      max={SCHOOL_STAGE_OPTIONS.length}
                      value={stageEnd}
                      onChange={(event) => updateStageEnd(Number(event.target.value))}
                    />
                    <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 text-xs font-semibold text-[#596361] sm:grid-cols-5 lg:grid-cols-10">
                      {SCHOOL_STAGE_OPTIONS.map((stage, index) => (
                        <button
                          key={stage}
                          className={cn(
                            "rounded-md px-2 py-1.5 text-center transition",
                            index >= stageStart && index < stageEnd
                              ? "bg-[color-mix(in_srgb,var(--art-accent)_14%,white)] art-accent-text"
                              : "hover:bg-black/5",
                          )}
                          onClick={() => selectStageButton(index)}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#697372]">
                    <GripVertical aria-hidden="true" className="h-4 w-4" />
                    핸들을 움직이거나 학령 버튼을 두 번 눌러 구간을 잡을 수 있습니다.
                  </div>
                </section>

                <section aria-labelledby="artwork-type-filter" className="grid gap-3 border-t border-[var(--line)] pt-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 id="artwork-type-filter" className="text-sm font-semibold text-[#263333]">
                      작품 유형
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant={artworkTypeFilter.length === 0 ? "primary" : "outline"}
                        size="sm"
                        onClick={() => setArtworkTypeFilter([])}
                      >
                        전체
                      </Button>
                      {ARTWORK_TYPE_OPTIONS.map((type) => (
                        <Button
                          key={type}
                          variant={artworkTypeFilter.includes(type) ? "primary" : "outline"}
                          size="sm"
                          onClick={() => setArtworkTypeFilter((current) => toggleArtworkTypeFilter(current, type))}
                        >
                          {type}
                        </Button>
                      ))}
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <p className="text-sm text-[#596361]">
              조건에 맞는 작품 {timelineArtworks.length}개를 보여줍니다.
            </p>

            <div className="grid gap-4 lg:grid-cols-3">
              {timelineArtworks.map((artwork) => (
                <article
                  key={artwork.id}
                  className={cn(
                    "paper-panel overflow-hidden rounded-lg transition hover:-translate-y-0.5 hover:shadow-xl",
                    selectedArtwork.id === artwork.id && "art-rule border-2",
                  )}
                >
                  <button className="block w-full text-left" onClick={() => selectArtwork(artwork)}>
                    <div className="aspect-[4/3] overflow-hidden">
                      <ArtworkImageView artwork={artwork} image={getPrimaryImage(artwork)} />
                    </div>
                    <div className="grid gap-4 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#697372]">
                            {artwork.schoolStage} / {artwork.artworkType}
                          </p>
                          <h3 className="mt-2 font-serif text-2xl font-semibold">{artwork.title}</h3>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-xs font-semibold",
                            artwork.status === "published" ? "bg-[#dfe9e5] text-[#23403d]" : "bg-[#eee1d8] text-[#7a3f32]",
                          )}
                        >
                          {artwork.status}
                        </span>
                      </div>
                      <p className="line-clamp-3 text-sm leading-6 text-[#596361]">{artwork.summary}</p>
                      <div className="flex items-center justify-between border-t border-[var(--line)] pt-4 text-sm font-semibold art-accent-text">
                        <span>{artwork.semester || artwork.medium || "시기 미기록"}</span>
                        <ChevronRight aria-hidden="true" className="h-4 w-4" />
                      </div>
                    </div>
                  </button>
                </article>
              ))}
              {timelineArtworks.length === 0 ? (
                <div className="paper-panel rounded-lg p-6 text-sm leading-6 text-[#596361]">
                  선택한 학령과 작품 유형에 맞는 작품이 없습니다.
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {view === "curation" ? (
          <section className="grid gap-5">
            <SectionTitle icon={Presentation} title="큐레이션 모드" />
            <div className="paper-panel rounded-lg p-5">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {curationSets.map((set) => (
                  <Button
                    key={set.id}
                    variant={activeCurationId === set.id ? "quiet" : "outline"}
                    size="sm"
                    onClick={() => loadCuration(set)}
                  >
                    <Library aria-hidden="true" className="h-4 w-4" />
                    {set.title}
                  </Button>
                ))}
                <Button variant="ghost" size="sm" onClick={startNewCuration}>
                  새 큐레이션
                </Button>
              </div>

              <div className="grid gap-3 border-t border-[var(--line)] pt-4 md:grid-cols-[minmax(180px,280px)_1fr_auto] md:items-center">
                <Input value={curationName} onChange={(event) => setCurationName(event.target.value)} />
                <p className="text-sm leading-6 text-[#596361]">
                  선택한 {curationIds.length}개 작품만 보여줍니다. 학원용, 학교용, 입시용처럼 여러 세트를 저장할 수 있습니다.
                </p>
                <Button onClick={saveCurrentCuration} disabled={!curationName.trim() || curationIds.length === 0}>
                  <Save aria-hidden="true" className="h-4 w-4" />
                  저장
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {publishedArtworks.map((artwork) => {
                  const active = curationIds.includes(artwork.id);
                  return (
                    <Button
                      key={artwork.id}
                      variant={active ? "primary" : "outline"}
                      size="sm"
                      onClick={() => toggleCurationArtwork(artwork.id)}
                    >
                      {active ? <Check aria-hidden="true" className="h-4 w-4" /> : null}
                      {artwork.title}
                    </Button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {curationIds.length === 0 ? (
                <div className="paper-panel rounded-lg p-6 text-sm leading-6 text-[#596361]">
                  보여줄 작품을 선택하면 이 영역에 큐레이션 세트가 만들어집니다.
                </div>
              ) : null}
              {publishedArtworks
                .filter((artwork) => curationIds.includes(artwork.id))
                .map((artwork) => (
                  <article key={artwork.id} className="paper-panel rounded-lg p-5">
                    <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                      <div className="aspect-[4/3] overflow-hidden rounded-md">
                        <ArtworkImageView artwork={artwork} image={getPrimaryImage(artwork)} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#697372]">
                          {artwork.semester}
                        </p>
                        <h3 className="mt-2 font-serif text-2xl font-semibold">{artwork.title}</h3>
                        <p className="mt-3 text-sm leading-6 text-[#4f5b59]">
                          {artwork.reflection.interviewPoint || artwork.summary}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        ) : null}

        {themeSelection.detailOpen ? (
          <div className="detail-modal-backdrop" onClick={closeSelectedArtworkDetail}>
            <section
              aria-labelledby="artwork-detail-title"
              aria-modal="true"
              className="detail-modal paper-panel"
              role="dialog"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                aria-label="작품 상세 닫기"
                className="detail-modal-close"
                type="button"
                onClick={closeSelectedArtworkDetail}
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>

              <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="overflow-hidden rounded-lg">
                  <ArtworkImageView artwork={selectedArtwork} image={getPrimaryImage(selectedArtwork)} />
                </div>
                <div className="grid content-start gap-5">
                  <div className="theme-wash rounded-lg p-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold art-accent-text">{selectedArtwork.semester}</p>
                        <h2 id="artwork-detail-title" className="mt-3 font-serif text-4xl font-semibold">
                          {selectedArtwork.title}
                        </h2>
                      </div>
                      <div className="artwork-theme-action">
                        <Button
                          className="h-7 px-2 text-[11px]"
                          variant={selectedIsActiveTheme ? "quiet" : "outline"}
                          size="sm"
                          onClick={assignSelectedArtworkAsTheme}
                        >
                          <Settings2 aria-hidden="true" className="h-3.5 w-3.5" />
                          {selectedIsActiveTheme ? "앱 테마 적용 중" : "앱 테마로 지정"}
                        </Button>
                      </div>
                    </div>
                    <p className="mt-4 leading-7 text-[#4f5b59]">{selectedArtwork.summary}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {selectedArtwork.tags.map((tag) => (
                        <span key={tag} className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1 text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <section className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["작품 의도", selectedArtwork.reflection.intent],
                      ["시행착오", selectedArtwork.reflection.process],
                      ["피드백", selectedArtwork.reflection.feedback],
                      ["다음 변화", selectedArtwork.reflection.growth],
                    ].map(([label, value]) => (
                      <article key={label} className="rounded-lg border border-[var(--line)] bg-white/70 p-5">
                        <h3 className="text-sm font-semibold art-accent-text">{label}</h3>
                        <p className="mt-3 text-sm leading-6 text-[#4f5b59]">{value || "기록 전"}</p>
                      </article>
                    ))}
                  </section>
                  <section className="rounded-lg border border-[var(--line)] border-l-4 bg-white/78 p-5 art-rule">
                    <h3 className="text-sm font-semibold art-accent-text">면접 포인트</h3>
                    <p className="mt-3 text-base leading-7 text-[#263333]">
                      {selectedArtwork.reflection.interviewPoint || "기록 전"}
                    </p>
                  </section>
                </div>
              </div>
            </section>
          </div>
        ) : null}

        <footer className="flex flex-wrap items-center justify-between gap-3 pb-4 text-sm text-[#596361]">
          <span>Private portfolio for review and counseling.</span>
          {role === "admin" ? (
            <Link className="font-semibold art-accent-text" href="/admin">
              관리자 화면
            </Link>
          ) : null}
        </footer>
      </div>
    </main>
  );
}
