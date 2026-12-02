import { ArrowRight, CalendarDays, FileText, RefreshCw } from "lucide-react";

import artisticPortrait from "@/assets/images/artistic.png";
import balancedPortrait from "@/assets/images/balanced.png";
import conventionalPortrait from "@/assets/images/conventional.png";
import enterprisingPortrait from "@/assets/images/enterprising.png";
import investigativePortrait from "@/assets/images/investigative.png";
import realisticPortrait from "@/assets/images/realistic.png";
import socialPortrait from "@/assets/images/social.png";
import { Button } from "@/components/ui/button";
import type { AssessmentDisplayResult } from "@/features/student/assessment/assessment-types";
import { formatAssessmentDate } from "@/features/student/assessment/assessment-result-mapper";
import {
  formatRiasecProfileDescription,
  getRiasecProfileCopy,
} from "@/features/student/assessment/riasec-profile-copy";
import type {
  StudentRecommendationProfile,
  StudentRecommendationSnapshot,
} from "@/features/student/recommendations/recommendation-types";
import { getLeadingDimensions } from "@/features/student/recommendations/utils/recommendation-result-utils";
import { formatAreaList } from "@/features/student/utils/format-area-list";
import { RiasecProfileVariants } from "@/features/student/assessment/components/riasec-profile-variants";

type ResultProfile = StudentRecommendationProfile | AssessmentDisplayResult;

const portraitsByInterest: Partial<Record<string, string>> = {
  R: realisticPortrait,
  I: investigativePortrait,
  A: artisticPortrait,
  S: socialPortrait,
  E: enterprisingPortrait,
  C: conventionalPortrait,
};

const summaryActionClass = "min-h-11 gap-1 px-2.5 text-xs sm:gap-2 sm:px-4 sm:text-sm";

interface RecommendationResultsSummaryProps {
  profile: ResultProfile | null;
  snapshot: StudentRecommendationSnapshot;
  canRetake: boolean;
  canViewResultCard: boolean;
  resultCardLoading?: boolean;
  resultCardError?: string;
  onRetake: () => void;
  onExploreProgrammes: () => void;
  onViewResultCard: () => void;
}

function RecommendationResultsSummary({
  profile,
  snapshot,
  canRetake,
  canViewResultCard,
  resultCardLoading,
  resultCardError,
  onRetake,
  onExploreProgrammes,
  onViewResultCard,
}: RecommendationResultsSummaryProps) {
  const leadingDimensions = profile ? getLeadingDimensions(profile) : [];
  const profileVariants = profile?.profileVariants ?? [];
  const hasMultipleProfiles = profileVariants.length > 1;
  const profileCopy = profile && !hasMultipleProfiles ? getRiasecProfileCopy(profile.topCode) : null;
  const leadingCode = profile?.topCode.trim().charAt(0).toUpperCase() ?? "";
  const portrait = hasMultipleProfiles
    ? balancedPortrait
    : (portraitsByInterest[leadingCode] ?? balancedPortrait);

  return (
    <section
      className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left"
      aria-labelledby="recommendation-result-title"
    >
      <img
        data-testid="recommendation-profile-portrait"
        src={portrait}
        alt=""
        width={600}
        height={600}
        className="mx-auto aspect-square w-52 max-w-full object-contain sm:w-60"
      />

      {profile ? (
        <>
          <h1
            id="recommendation-result-title"
            className="mt-3.5 max-w-2xl font-display text-2xl font-black leading-tight tracking-[-0.03em] text-balance text-primary-ink sm:mt-4 sm:text-4xl lg:text-5xl"
          >
            {hasMultipleProfiles
              ? "Balanced interest profile"
              : profileCopy?.name ?? formatAreaList(profile.topLabels)}
          </h1>
          <p className="mt-1.5 font-label text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-sm">
            {hasMultipleProfiles
              ? `${profileVariants.length} generated RIASEC results`
              : `${leadingDimensions
                  .map((dimension) => dimension.label.toUpperCase())
                  .join(" AND ")} · ${profile.topCode}`}
          </p>
          <p className="mt-3 font-label text-xs font-bold uppercase tracking-[0.12em] text-primary-ink sm:mt-3.5 sm:text-sm">
            Why it fits you
          </p>
          <p className="mt-1.5 max-w-lg text-sm font-medium leading-relaxed text-balance text-foreground/90 sm:text-base sm:leading-7">
            {hasMultipleProfiles
              ? "Two or more interest areas share a leading score tier. Higher-score tiers stay ahead of lower tiers, while tied primary and secondary areas are reordered and tied tertiary areas appear as alternative third codes."
              : profileCopy
              ? formatRiasecProfileDescription(profileCopy)
              : leadingDimensions.length === 3
              ? `Your three leading recorded areas are ${leadingDimensions[0].label.toLowerCase()}, ${leadingDimensions[1].label.toLowerCase()}, and ${leadingDimensions[2].label.toLowerCase()}. Programme matches compare all six recorded scores with each programme's three-area profile.`
              : "These are the interest areas with the highest recorded counts in your completed assessment."}
          </p>
          <RiasecProfileVariants
            variants={profileVariants}
            className="mt-3.5 w-full max-w-2xl text-left sm:mt-4"
          />
          {leadingDimensions.length > 0 ? (
            <div className="mt-4 w-full sm:mt-5">
              <p className="font-label text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-sm">
                Your leading areas
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:gap-2 lg:justify-start">
                {leadingDimensions.map((dimension) => (
                  <span
                    key={dimension.code}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/15 bg-primary-fixed px-3 py-1 font-label text-xs font-semibold text-on-primary-fixed sm:px-4 sm:py-1.5 sm:text-sm"
                  >
                    {dimension.label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <>
          <h1
            id="recommendation-result-title"
            className="mt-5 font-display text-3xl font-black leading-[0.98] tracking-[-0.045em] text-primary-ink sm:text-4xl lg:text-5xl"
          >
            Your academic matches
          </h1>
          <p className="mt-4 max-w-xl text-base font-medium leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Compare the programmes generated from your completed assessment.
          </p>
        </>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-medium text-muted-foreground sm:mt-5 sm:gap-x-6 sm:text-sm lg:justify-start">
        <span className="flex items-center gap-1.5">
          <CalendarDays aria-hidden="true" className="size-3.5 sm:size-4" />
          Generated {formatAssessmentDate(snapshot.generatedAt)}
        </span>
        {snapshot.entranceExamination ? (
          <span>
            Programme group:{" "}
            <strong className="font-semibold text-foreground">
              {snapshot.entranceExamination.eligibilityGroup === "board"
                ? "Board programmes"
                : "Non-board programmes"}
            </strong>
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-nowrap items-center justify-center gap-2 sm:mt-5 lg:justify-start">
        {canViewResultCard ? (
          <Button
            type="button"
            variant="outline"
            onClick={onViewResultCard}
            disabled={resultCardLoading}
            aria-label="View result card"
            aria-busy={resultCardLoading}
            aria-haspopup="dialog"
            className={summaryActionClass}
          >
            <FileText data-icon="inline-start" aria-hidden="true" />
            Result
          </Button>
        ) : null}
        {canRetake ? (
          <Button
            type="button"
            variant="outline"
            onClick={onRetake}
            aria-label="Retake assessment"
            className={summaryActionClass}
          >
            <RefreshCw data-icon="inline-start" aria-hidden="true" />
            Retake
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={onExploreProgrammes}
          aria-label="Explore programmes"
          className={summaryActionClass}
        >
          Explore
          <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
      {resultCardError ? (
        <p role="alert" className="mt-2 text-sm font-medium text-destructive-ink">
          {resultCardError}
        </p>
      ) : null}
    </section>
  );
}

export { RecommendationResultsSummary };
export type { ResultProfile };
