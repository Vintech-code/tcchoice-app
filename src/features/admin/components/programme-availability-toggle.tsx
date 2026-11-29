import { Lock, LockOpen } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { updateProgrammeAvailability } from "@/features/admin/data/admin-api";
import { cn } from "@/lib/utils";

interface ProgrammeAvailabilityToggleProps {
  programmeId: string;
  isOpen: boolean;
  onUpdated: () => void;
  className?: string;
}

export function ProgrammeAvailabilityToggle({
  programmeId,
  isOpen,
  onUpdated,
  className,
}: ProgrammeAvailabilityToggleProps) {
  const [saving, setSaving] = useState(false);

  async function toggle() {
    setSaving(true);
    try {
      await updateProgrammeAvailability(programmeId, !isOpen);
      onUpdated();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={saving}
      onClick={toggle}
      className={cn(
        isOpen
          ? "h-8 rounded-xs border-border px-2.5 text-xs font-semibold text-foreground hover:bg-warning/15 hover:text-warning-ink"
          : "h-8 rounded-xs border-warning/40 bg-warning/15 px-2.5 text-xs font-bold text-warning-ink hover:bg-primary/15 hover:text-primary-ink",
        className,
      )}
      title={isOpen ? "Mark programme as full / closed" : "Reopen programme for enrollment"}
    >
      {isOpen ? (
        <>
          <LockOpen aria-hidden="true" className="size-3.5" />
          Mark Full
        </>
      ) : (
        <>
          <Lock aria-hidden="true" className="size-3.5" />
          Slots Full · Reopen
        </>
      )}
    </Button>
  );
}
