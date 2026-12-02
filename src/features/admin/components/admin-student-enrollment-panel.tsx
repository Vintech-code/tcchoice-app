import { CheckCircle2, ExternalLink, FileText, XCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  verifyStudentEnrollment,
  type AdminStudentRecord,
} from "@/features/admin/data/admin-api";
import { openProtectedFile } from "@/services/api-client";

interface AdminStudentEnrollmentPanelProps {
  studentId: number;
  enrollment: NonNullable<AdminStudentRecord["enrollment"]>;
  onUpdated: () => void;
}

export function AdminStudentEnrollmentPanel({
  studentId,
  enrollment,
  onUpdated,
}: AdminStudentEnrollmentPanelProps) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const status = enrollment.verificationStatus ?? "pending";

  async function handleAction(nextStatus: "verified" | "rejected") {
    if (nextStatus === "rejected" && note.trim() === "") {
      setError("Enter a short reason why this COR is rejected.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await verifyStudentEnrollment(studentId, nextStatus, note);
      setRejecting(false);
      setNote("");
      onUpdated();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not update verification status.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-4 grid gap-x-6 gap-y-3 border-t border-border pt-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center" aria-label="Enrollment and COR">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="font-display text-base font-bold">Enrollment and COR</h2>
          <span className={`rounded-full px-2.5 py-1 font-label text-xs font-bold ${
            status === "verified" ? "bg-success/15 text-success-ink"
              : status === "rejected" ? "bg-destructive/15 text-destructive-ink"
                : "bg-warning/15 text-warning-ink"
          }`}>
            {status === "verified" ? "Verified" : status === "rejected" ? "Rejected" : "Pending review"}
          </span>
        </div>
        <dl className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">Enrolled programme</dt>
            <dd className="mt-1 break-words font-semibold">{enrollment.enrolledProgrammeName ?? enrollment.enrolledProgrammeId}</dd>
          </div>
          {enrollment.studentIdNumber ? (
            <div>
              <dt className="text-xs text-muted-foreground">Student ID</dt>
              <dd className="mt-1 font-mono font-semibold">{enrollment.studentIdNumber}</dd>
            </div>
          ) : null}
          {enrollment.corReference ? (
            <div>
              <dt className="text-xs text-muted-foreground">COR reference</dt>
              <dd className="mt-1 font-semibold">{enrollment.corReference}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2 lg:max-w-md lg:justify-end print:hidden">
        {enrollment.hasCorFile && enrollment.corFileUrl ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void openProtectedFile(
                enrollment.corFileUrl!,
                enrollment.corOriginalName ?? "cor",
              ).catch((caught) =>
                setError(
                  caught instanceof Error
                    ? caught.message
                    : "Could not open the COR file.",
                ),
              );
            }}
          >
            <FileText data-icon="inline-start" aria-hidden="true" />
            View COR
            <ExternalLink data-icon="inline-end" aria-hidden="true" />
          </Button>
        ) : null}
        {status !== "verified" && !rejecting ? (
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={() => handleAction("verified")}
          >
            <CheckCircle2 data-icon="inline-start" aria-hidden="true" />
            Verify COR
          </Button>
        ) : null}
        {!rejecting ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={saving}
            onClick={() => {
              setRejecting(true);
              setError(null);
            }}
            className="text-destructive-ink"
          >
            <XCircle data-icon="inline-start" aria-hidden="true" />
            Reject COR
          </Button>
        ) : (
          <div className="flex w-full flex-wrap items-center gap-2 lg:justify-end">
            <Input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              aria-label="Reason for rejection"
              placeholder="Reason for rejection"
              className="w-full sm:w-64"
            />
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={saving}
              onClick={() => handleAction("rejected")}
            >
              Confirm rejection
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={saving}
              onClick={() => {
                setRejecting(false);
                setError(null);
              }}
            >
              Cancel
            </Button>
          </div>
        )}
      </div>

      {enrollment.verificationNote && status === "rejected" ? (
        <p className="text-xs text-destructive-ink lg:col-span-2">
          Note: {enrollment.verificationNote}
        </p>
      ) : null}
      {error ? <p role="alert" className="text-xs font-medium text-destructive-ink lg:col-span-2">{error}</p> : null}
    </section>
  );
}
