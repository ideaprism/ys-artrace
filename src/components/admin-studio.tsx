"use client";

import { upload } from "@vercel/blob/client";
import { Check, ImagePlus, Save, Wand2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ArtworkImageView } from "@/components/artwork-image";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { buildArtworkImagePath } from "@/lib/portfolio/media";
import { ARTWORK_TYPE_OPTIONS, SCHOOL_STAGE_OPTIONS } from "@/lib/portfolio/timeline-filters";
import type { Artwork, ArtworkImage, ArtworkType, PortfolioIndex, SchoolStage } from "@/lib/portfolio/types";
import type { ThemeIntensity } from "@/lib/theme/artwork-theme";
import { sanitizeTheme, themeToCssVariables } from "@/lib/theme/artwork-theme";

const EMPTY_FORM = {
  id: "",
  title: "",
  status: "draft",
  year: new Date().getFullYear().toString(),
  semester: "",
  schoolStage: "고2 1학기" as SchoolStage,
  artworkType: "기타" as ArtworkType,
  medium: "",
  size: "",
  tags: "",
  summary: "",
  intent: "",
  process: "",
  feedback: "",
  growth: "",
  interviewPoint: "",
  accent: "#7a5c3f",
  wash: "#f7f2ec",
  ink: "#1f2933",
  intensity: "point",
};

type AdminForm = typeof EMPTY_FORM;

function formFromArtwork(artwork: Artwork): AdminForm {
  return {
    id: artwork.id,
    title: artwork.title,
    status: artwork.status,
    year: `${artwork.year}`,
    semester: artwork.semester,
    schoolStage: artwork.schoolStage,
    artworkType: artwork.artworkType,
    medium: artwork.medium,
    size: artwork.size,
    tags: artwork.tags.join(", "),
    summary: artwork.summary,
    intent: artwork.reflection.intent,
    process: artwork.reflection.process,
    feedback: artwork.reflection.feedback,
    growth: artwork.reflection.growth,
    interviewPoint: artwork.reflection.interviewPoint,
    accent: artwork.theme.accent,
    wash: artwork.theme.wash,
    ink: artwork.theme.ink,
    intensity: artwork.theme.intensity,
  };
}

function extensionFromFile(file: File) {
  if (file.type === "image/png") return "png";
  if (file.type === "image/jpeg") return "jpg";
  return "webp";
}

function firstImage(artwork?: Artwork) {
  return artwork?.images.find((image) => image.kind === "final") ?? artwork?.images[0];
}

export function AdminStudio({ initialPortfolio }: { initialPortfolio: PortfolioIndex }) {
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [form, setForm] = useState<AdminForm>(() =>
    initialPortfolio.artworks[0] ? formFromArtwork(initialPortfolio.artworks[0]) : EMPTY_FORM,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  const selectedArtwork = portfolio.artworks.find((artwork) => artwork.id === form.id);
  const previewArtwork = selectedArtwork ?? portfolio.artworks[0];
  const themeVars = useMemo(
    () =>
      themeToCssVariables(
        sanitizeTheme({
          source: "manual",
          accent: form.accent,
          wash: form.wash,
          ink: form.ink,
          intensity: form.intensity as ThemeIntensity,
        }),
      ) as React.CSSProperties,
    [form.accent, form.ink, form.intensity, form.wash],
  );

  function update<K extends keyof AdminForm>(key: K, value: AdminForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function selectArtwork(artwork: Artwork) {
    setForm(formFromArtwork(artwork));
    setMessage("");
  }

  async function uploadImageIfNeeded(existingImages: ArtworkImage[]): Promise<ArtworkImage[]> {
    if (!selectedFile) {
      return existingImages;
    }

    const imageId = "main";
    const pathname = buildArtworkImagePath(form.id, imageId, extensionFromFile(selectedFile));
    const blob = await upload(pathname, selectedFile, {
      access: "private",
      handleUploadUrl: "/api/uploads/token",
      contentType: selectedFile.type,
    });

    return [
      {
        id: imageId,
        kind: "final",
        pathname: blob.pathname,
        alt: form.title,
      },
      ...existingImages.filter((image) => image.id !== imageId),
    ];
  }

  async function saveArtwork(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");

    try {
      const existingImages = selectedArtwork?.images ?? [];
      const images = await uploadImageIfNeeded(existingImages);
      const response = await fetch("/api/artworks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id,
          title: form.title,
          status: form.status,
          year: Number(form.year),
          semester: form.semester,
          schoolStage: form.schoolStage,
          artworkType: form.artworkType,
          medium: form.medium,
          size: form.size,
          tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          summary: form.summary,
          reflection: {
            intent: form.intent,
            process: form.process,
            feedback: form.feedback,
            growth: form.growth,
            interviewPoint: form.interviewPoint,
          },
          images,
          theme: {
            source: "manual",
            accent: form.accent,
            wash: form.wash,
            ink: form.ink,
            intensity: form.intensity,
          },
          sortOrder: selectedArtwork?.sortOrder ?? portfolio.artworks.length + 1,
        }),
      });

      const body = (await response.json().catch(() => null)) as
        | { message?: string; portfolio?: PortfolioIndex }
        | null;

      if (!response.ok || !body?.portfolio) {
        throw new Error(body?.message ?? "저장에 실패했습니다.");
      }

      setPortfolio(body.portfolio);
      setSelectedFile(null);
      setMessage("저장되었습니다.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "저장에 실패했습니다.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main style={themeVars} className="min-h-screen px-4 py-5 md:px-8 md:py-8">
      <div className="mx-auto grid max-w-7xl gap-6">
        <header className="paper-panel theme-wash rounded-lg p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#596361]">Admin Studio</p>
              <h1 className="korean-title mt-3 font-serif text-4xl font-semibold text-[#202827]">
                작품과 성장 기록
              </h1>
            </div>
            <Link className="text-sm font-semibold art-accent-text" href="/">
              포트폴리오 보기
            </Link>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <aside className="grid content-start gap-3">
            {portfolio.artworks.map((artwork) => (
              <button
                key={artwork.id}
                className="paper-panel rounded-lg p-4 text-left transition hover:-translate-y-0.5"
                onClick={() => selectArtwork(artwork)}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#697372]">
                      {artwork.status}
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-semibold">{artwork.title}</h2>
                  </div>
                  {form.id === artwork.id ? <Check aria-hidden="true" className="h-5 w-5 art-accent-text" /> : null}
                </div>
              </button>
            ))}
            <Button variant="outline" onClick={() => setForm(EMPTY_FORM)}>
              <Wand2 aria-hidden="true" className="h-4 w-4" />
              새 작품
            </Button>
          </aside>

          <form className="paper-panel rounded-lg p-5 md:p-6" onSubmit={saveArtwork}>
            <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
              <div className="grid gap-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="작품 ID">
                    <Input
                      required
                      value={form.id}
                      onChange={(event) => update("id", event.target.value)}
                      placeholder="light-study-01"
                    />
                  </Field>
                  <Field label="제목">
                    <Input required value={form.title} onChange={(event) => update("title", event.target.value)} />
                  </Field>
                  <Field label="상태">
                    <Select value={form.status} onChange={(event) => update("status", event.target.value)}>
                      <option value="draft">draft</option>
                      <option value="published">published</option>
                    </Select>
                  </Field>
                  <Field label="연도">
                    <Input value={form.year} onChange={(event) => update("year", event.target.value)} />
                  </Field>
                  <Field label="시기">
                    <Input value={form.semester} onChange={(event) => update("semester", event.target.value)} />
                  </Field>
                  <Field label="학령">
                    <Select
                      value={form.schoolStage}
                      onChange={(event) => update("schoolStage", event.target.value as SchoolStage)}
                    >
                      {SCHOOL_STAGE_OPTIONS.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="작품 유형">
                    <Select
                      value={form.artworkType}
                      onChange={(event) => update("artworkType", event.target.value as ArtworkType)}
                    >
                      {ARTWORK_TYPE_OPTIONS.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="재료">
                    <Input value={form.medium} onChange={(event) => update("medium", event.target.value)} />
                  </Field>
                  <Field label="크기">
                    <Input value={form.size} onChange={(event) => update("size", event.target.value)} />
                  </Field>
                  <Field label="태그">
                    <Input value={form.tags} onChange={(event) => update("tags", event.target.value)} />
                  </Field>
                </div>

                <Field label="요약">
                  <Textarea value={form.summary} onChange={(event) => update("summary", event.target.value)} />
                </Field>

                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="작품 의도">
                    <Textarea value={form.intent} onChange={(event) => update("intent", event.target.value)} />
                  </Field>
                  <Field label="시행착오">
                    <Textarea value={form.process} onChange={(event) => update("process", event.target.value)} />
                  </Field>
                  <Field label="피드백">
                    <Textarea value={form.feedback} onChange={(event) => update("feedback", event.target.value)} />
                  </Field>
                  <Field label="다음 변화">
                    <Textarea value={form.growth} onChange={(event) => update("growth", event.target.value)} />
                  </Field>
                </div>

                <Field label="면접 포인트">
                  <Textarea
                    value={form.interviewPoint}
                    onChange={(event) => update("interviewPoint", event.target.value)}
                  />
                </Field>
              </div>

              <div className="grid content-start gap-5">
                <div className="overflow-hidden rounded-lg border border-[var(--line)]">
                  {previewArtwork ? (
                    <ArtworkImageView artwork={previewArtwork} image={firstImage(previewArtwork)} />
                  ) : (
                    <div className="artwork-placeholder min-h-64" />
                  )}
                </div>

                <Field label="이미지">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  />
                </Field>

                <div className="grid gap-3 rounded-lg border border-[var(--line)] bg-white/60 p-4">
                  <p className="text-sm font-semibold text-[#263333]">테마 색</p>
                  <div className="grid grid-cols-3 gap-3">
                    <Field label="포인트">
                      <Input type="color" value={form.accent} onChange={(event) => update("accent", event.target.value)} />
                    </Field>
                    <Field label="워시">
                      <Input type="color" value={form.wash} onChange={(event) => update("wash", event.target.value)} />
                    </Field>
                    <Field label="잉크">
                      <Input type="color" value={form.ink} onChange={(event) => update("ink", event.target.value)} />
                    </Field>
                  </div>
                  <Field label="테마 강도">
                    <Select value={form.intensity} onChange={(event) => update("intensity", event.target.value)}>
                      <option value="subtle">담백</option>
                      <option value="point">포인트</option>
                      <option value="immersive">몰입</option>
                      <option value="presentation">발표</option>
                    </Select>
                  </Field>
                </div>

                {message ? <p className="text-sm font-semibold art-accent-text">{message}</p> : null}
                <Button type="submit" disabled={pending || !form.id.trim() || !form.title.trim()}>
                  {selectedFile ? <ImagePlus aria-hidden="true" className="h-4 w-4" /> : <Save aria-hidden="true" className="h-4 w-4" />}
                  저장
                </Button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
