import { useRef, useState } from "react";
import {
  Calendar,
  Download,
  Hash,
  LoaderCircle,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import { appToast } from "@/components/ui/app-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ResultCardData } from "@/features/student/assessment/assessment-api";
import { formatAssessmentDate } from "@/features/student/assessment/assessment-result-mapper";
import {
  formatRiasecProfileDescription,
  getRiasecProfileCopy,
} from "@/features/student/assessment/riasec-profile-copy";
import { RiasecProfileVariants } from "@/features/student/assessment/components/riasec-profile-variants";

interface StudentResultCardProps {
  card: ResultCardData;
  isPublic?: boolean;
  onClose?: () => void;
  className?: string;
}

const dimensionMeta: Record<
  string,
  { surface: string }
> = {
  R: {
    surface: "bg-riasec-r/15",
  },
  I: {
    surface: "bg-riasec-i/15",
  },
  A: {
    surface: "bg-riasec-a/15",
  },
  S: {
    surface: "bg-riasec-s/15",
  },
  E: {
    surface: "bg-riasec-e/15",
  },
  C: {
    surface: "bg-riasec-c/15",
  },
};

function StudentResultCard({
  card,
  isPublic = false,
  onClose,
  className = "",
}: StudentResultCardProps) {
  const [downloading, setDownloading] = useState<"png" | "pdf" | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const dateLabel = formatAssessmentDate(
    card.resultAvailableAt ?? card.submittedAt ?? card.startedAt,
  );
  const profileCopy = getRiasecProfileCopy(card.topCode);

  async function handleDownload(format: "png" | "pdf") {
    if (!cardRef.current || downloading) return;
    const node = cardRef.current;
    let objectUrl: string | undefined;
    setDownloading(format);
    try {
      if (document.fonts) await document.fonts.ready;
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(node, {
        backgroundColor: "#FBFFF7",
        cacheBust: true,
        height: node.scrollHeight,
        pixelRatio: 2,
        preferredFontFormat: "woff2",
        width: node.scrollWidth,
        style: {
          maxHeight: "none",
          overflow: "visible",
        },
        filter: (element) =>
          !(element instanceof HTMLElement && element.hasAttribute("data-card-action")),
      });
      if (format === "pdf") {
        const { PDFDocument } = await import("pdf-lib");
        const pdf = await PDFDocument.create();
        const image = await pdf.embedPng(dataUrl);
        const width = Math.min(image.width * 0.375, 595.28);
        const height = width * image.height / image.width;
        const page = pdf.addPage([width, height]);
        page.drawImage(image, { x: 0, y: 0, width, height });
        const bytes = Uint8Array.from(await pdf.save());
        objectUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      }
      const link = document.createElement("a");
      link.download = `assessment-result-${card.reference}-attempt-${card.attemptNumber}.${format}`;
      link.href = objectUrl ?? dataUrl;
      document.body.append(link);
      link.click();
      link.remove();
      appToast.success(
        "Result card downloaded",
        `The assessment card was saved as a ${format.toUpperCase()} file.`,
      );
    } catch {
      appToast.error(
        "Could not download the result card",
        "Please try again after the card finishes loading.",
      );
    } finally {
      if (objectUrl) {
        const url = objectUrl;
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setDownloading(null);
    }
  }

  return (
    <div
      ref={cardRef}
      data-assessment-result-card
      className={cn(
        "mx-auto w-full max-w-4xl rounded-3xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <div
        className="sticky top-0 z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-t-3xl border-b border-border/80 bg-card/95 px-4 py-2.5 backdrop-blur-sm sm:flex sm:px-6"
      >
        <div className="col-start-1 row-start-1 flex min-w-0 items-center gap-2 sm:mr-auto">
          <span className="inline-flex size-2 rounded-full bg-primary" />
          <span className="truncate text-xs font-semibold text-muted-foreground">
            {isPublic
              ? "Shared Assessment Result"
              : "Recorded Assessment Result Card"}
          </span>
        </div>
        <div data-card-action className="col-span-2 row-start-2 flex flex-wrap items-center gap-2">
          {(["png", "pdf"] as const).map((format) => (
            <Button
              key={format}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleDownload(format)}
              disabled={downloading !== null}
              className="h-9 gap-1.5 rounded-full px-4 text-xs font-bold"
            >
              {downloading === format ? (
                <LoaderCircle data-icon="inline-start" className="animate-spin" aria-hidden="true" />
              ) : (
                <Download data-icon="inline-start" aria-hidden="true" />
              )}
              {`Download ${format.toUpperCase()}`}
            </Button>
          ))}

        </div>
        {onClose ? (
          <Button
            data-card-action
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="col-start-2 row-start-1 size-9 rounded-full"
            aria-label="Close result card"
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      {/* Main Printable Card Body */}
      <div className="p-4 sm:p-6 lg:p-8">
        {/* Card Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl leading-tight font-black text-foreground sm:text-3xl sm:leading-tight">
              RIASEC Interest Profile
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Recorded RIASEC interest assessment result
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Badge variant="success">
              <ShieldCheck aria-hidden="true" />
              Attempt {card.attemptNumber}
            </Badge>
            {card.isCurrent ? (
              <Badge variant="success">
                Current Record
              </Badge>
            ) : (
              <Badge variant="secondary">
                Historical Retake
              </Badge>
            )}
          </div>
        </div>

        {/* Candidate & Metadata Summary */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-y border-border/70 py-3 sm:grid-cols-3 sm:gap-4">
          <div className="flex items-start gap-2.5">
            <User
              className="mt-0.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Student Name
              </span>
              <span className="mt-0.5 block text-xs font-extrabold text-foreground sm:text-sm">
                {card.studentName}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Hash
              className="mt-0.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Reference
              </span>
              <span className="mt-0.5 block font-mono text-xs font-bold text-foreground sm:text-sm">
                {card.reference}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Calendar
              className="mt-0.5 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Completed Date
              </span>
              <span className="mt-0.5 block text-xs font-bold text-foreground sm:text-sm">
                {dateLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Prominent RIASEC Code Section */}
        <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-primary/20 bg-muted/20 p-4 sm:p-5">
          <div>
            <span className="inline-block text-[10px] font-black uppercase tracking-[0.14em] text-primary-ink">
              Recorded interest pattern
            </span>
            {profileCopy && (card.profileVariants?.length ?? 0) <= 1 ? (
              <h3 className="mt-1 font-display text-2xl font-black text-foreground sm:text-3xl">
                {profileCopy.name}
              </h3>
            ) : null}
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-display text-4xl font-black tracking-wider text-foreground sm:text-5xl">
                {card.topCode}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">
                ({card.formattedTopCode})
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {(card.profileVariants?.length ?? 0) > 1
                ? `${card.profileVariants?.length} result variants were generated from the tied score tiers.`
                : profileCopy
                  ? formatRiasecProfileDescription(profileCopy)
                : "Your highest reported interest alignment in order of statement agreement."}
            </p>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-2">
            {card.topDimensions.map((dim, idx) => {
              const meta = dimensionMeta[dim.code];
              const rankLabels = ["Primary", "Secondary", "Tertiary"];
              const position = dim.rank ?? idx + 1;
              const rankLabel = rankLabels[position - 1] ?? `#${position}`;
              return (
                <div
                  key={dim.code}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 rounded-xl border border-border/70 bg-card px-3 py-2"
                >
                  <span className="col-span-3 text-[10px] font-bold uppercase text-muted-foreground">
                    {dim.isTied ? `Shared ${rankLabel.toLowerCase()}` : rankLabel}:
                  </span>
                  <span
                    className={cn(
                      "inline-flex size-6 items-center justify-center rounded-full text-xs font-black text-foreground",
                      meta?.surface ?? "bg-muted",
                    )}
                  >
                    {dim.code}
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {dim.label}
                  </span>
                  <span className="text-xs font-extrabold tabular-nums text-foreground">
                    {dim.value}/7
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <RiasecProfileVariants
          variants={card.profileVariants ?? []}
          className="mt-3"
        />

        {!isPublic && (
          <section className="mt-5">
            <h3 className="text-sm font-black uppercase tracking-wider text-foreground">
              Recommended Programme Summary
            </h3>
            {card.recommendations?.length ? (
              <>
                <p className="mt-1 text-xs text-muted-foreground">
                  Leading interest matches for this assessment attempt.
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {card.recommendations.map((programme) => (
                    <li
                      key={programme.name}
                      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-xl border border-border/70 bg-card px-3 py-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
                    >
                      <Badge variant="outline">Rank {programme.rank}</Badge>
                      <span className="text-sm font-bold text-foreground">{programme.name}</span>
                      <span className="col-start-2 text-xs font-semibold tabular-nums text-muted-foreground sm:col-start-3">
                        {programme.match}% interest match
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Programme recommendations are unavailable for this attempt.
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export { StudentResultCard };
export type { StudentResultCardProps };
