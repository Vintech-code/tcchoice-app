import { ArrowRight, CalendarDays, RefreshCw } from "lucide-react";

import resultIllustration from "@/assets/student-interest-result-v1.webp";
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

interface RecommendationResultsSummaryProps {
  profile: ResultProfile | null;
  snapshot: StudentRecommendationSnapshot;
  canRetake: boolean;
  canShare?: boolean;
  resultCardLoading?: boolean;
  resultCardError?: string;
  onRetake: () => void;
  onExploreProgrammes: () => void;
  onShareResult?: () => void;
}

function RecommendationResultsSummary({
  profile,
  snapshot,
  canRetake,
  onRetake,
  onExploreProgrammes,
}: RecommendationResultsSummaryProps) {
  const leadingDimensions = profile ? getLeadingDimensions(profile) : [];
  const profileVariants = profile?.profileVariants ?? [];
  const hasMultipleProfiles = profileVariants.length > 1;
  const profileCopy = profile && !hasMultipleProfiles ? getRiasecProfileCopy(profile.topCode) : null;

  return (
    <section
      className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left"
      aria-labelledby="recommendation-result-title"
    >
      <div className="relative mx-auto aspect-square w-52 overflow-hidden rounded-4xl border-2 border-primary/20 bg-primary-fixed/30 p-3 shadow-sm sm:w-60">
        <div
          aria-hidden="true"
          className="absolute inset-x-4 bottom-2 h-10 rounded-full bg-primary-fixed/60 blur-lg"
        />
        <img
          src={resultIllustration}
          alt=""
          className="relative size-full object-contain"
        />
      </div>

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

      <div
        className={
          canRetake
            ? "mt-4 grid w-full max-w-md grid-cols-2 gap-2 sm:mt-5 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-3 lg:justify-start"
            : "mt-4 flex justify-center sm:mt-5 lg:justify-start"
        }
      >
        {canRetake ? (
          <Button
            type="button"
            variant="outline"
            onClick={onRetake}
            className="w-full gap-1.5 px-2.5 text-xs sm:w-auto sm:gap-2 sm:px-5 sm:text-sm"
          >
            <RefreshCw aria-hidden="true" className="size-3.5 shrink-0 sm:size-4" />
            <span className="whitespace-nowrap">Retake assessment</span>
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          onClick={onExploreProgrammes}
          className="w-full gap-1.5 px-2.5 text-xs sm:w-auto sm:gap-2 sm:px-5 sm:text-sm"
        >
          <span className="whitespace-nowrap">Explore programmes</span>
          <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 sm:size-4" />
        </Button>
      </div>
    </section>
  );
}

export { RecommendationResultsSummary };
export type { ResultProfile };
