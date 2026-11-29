import { TriangleAlert } from "lucide-react";

import type { StudentRecommendedCourse } from "@/features/student/recommendations/recommendation-types";
import { cn } from "@/lib/utils";

interface ProgrammeEntranceGroupGuidanceProps {
  course: StudentRecommendedCourse;
  className?: string;
}

function ProgrammeEntranceGroupGuidance({
  course,
  className,
}: ProgrammeEntranceGroupGuidanceProps) {
  if (course.eligibleForDeclaredGroup !== false) return null;

  const programmeGroupLabel =
    course.eligibilityGroup === "board"
      ? "Board programme"
      : course.eligibilityGroup === "non_board"
        ? "Non-board programme"
        : "Programme";

  return (
    <div
      className={cn(
        "rounded-2xl border border-warning/35 bg-warning/10 px-3.5 py-2.5 sm:px-4 sm:py-3",
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <TriangleAlert
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0 text-warning-ink sm:size-4"
        />
        <div className="min-w-0">
          <p className="font-label text-xs font-bold leading-snug text-warning-ink">
            {programmeGroupLabel} · admission review needed
          </p>
          <p className="mt-1 text-xs leading-relaxed text-foreground/90">
            Your entrance-exam result is assigned to a different programme group.
            Shown for interest match — check TCC admission requirements.
          </p>
        </div>
      </div>
    </div>
  );
}

export { ProgrammeEntranceGroupGuidance };
