import { Bell, CheckCheck, FileCheck, History, LoaderCircle, MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar } from "radix-ui";
import { useAuthenticatedImageUrl } from "@/components/shared/use-authenticated-image-url";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  type AdminActivityResponse,
  useAdminResource,
} from "@/features/admin/data/admin-api";
import {
  formatRelativeTime,
  humanize,
} from "@/features/admin/data/admin-formatters";

type NotificationFilter = "all" | "unread";
type StudentNotificationTopic = "cor" | "feedback";
type StudentNotificationSummary = Record<StudentNotificationTopic, {
  count: number;
  latestAt: string | null;
}> & { corItems?: CorNotification[] };

const corStatuses = {
  pending: { label: "Pending COR verification", color: "bg-warning" },
  verified: { label: "COR verified", color: "bg-success-ink" },
  rejected: { label: "COR rejected", color: "bg-destructive-ink" },
};

interface CorNotification {
  studentId: number;
  studentName: string;
  photoUrl: string | null;
  status: keyof typeof corStatuses;
  occurredAt: string;
}

const studentTopics = ["cor", "feedback"] as const;

interface AdminNotificationCenterProps {
  administratorId: number;
  onViewActivity: () => void;
  onReviewStudents: () => void;
  onViewStudent: (studentId: number) => void;
  onViewFeedback: () => void;
}

function AdminNotificationCenter({
  administratorId,
  onViewActivity,
  onReviewStudents,
  onViewStudent,
  onViewFeedback,
}: AdminNotificationCenterProps) {
  const storageKey = `tcchoice:admin-activity-seen:${administratorId}`;
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [lastSeenEventId, setLastSeenEventId] = useState(() =>
    readLastSeenEventId(storageKey),
  );
  const resource = useAdminResource<AdminActivityResponse>(
    "/activity?page=1&perPage=10",
  );
  const { data: submissions, retry: refreshSubmissions, error: submissionError, loading: submissionsLoading } =
    useAdminResource<StudentNotificationSummary>("/student-notifications");
  const [seenSubmissions, setSeenSubmissions] = useState(() =>
    Object.fromEntries(studentTopics.map((topic) => [topic, readLastSeenEventId(`${storageKey}:${topic}`)])),
  );
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") refreshSubmissions();
    };
    const interval = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [refreshSubmissions]);

  const auditItems = resource.data?.items ?? [];
  const items = auditItems.map((event) => ({
    key: `audit:${event.id}`,
    title: humanize(event.action.replaceAll(".", " ")),
    summary: event.summary,
    actor: event.actor ?? "Administrator",
    createdAt: event.createdAt,
    unread: event.id > lastSeenEventId,
    icon: History,
    onSelect: onViewActivity,
    student: undefined as CorNotification | undefined,
  }));
  const corItems = submissions?.corItems ?? [];
  for (const student of corItems) {
    items.push({
      key: `cor:${student.studentId}`,
      title: student.studentName,
      summary: corStatuses[student.status].label,
      actor: "",
      createdAt: student.occurredAt,
      unread: Date.parse(student.occurredAt) > (seenSubmissions.cor ?? 0),
      icon: FileCheck,
      onSelect: () => onViewStudent(student.studentId),
      student,
    });
  }
  for (const topic of studentTopics) {
    const summary = submissions?.[topic];
    if (!summary?.count || !summary.latestAt) continue;
    const isCor = topic === "cor";
    const count = isCor ? summary.count - corItems.filter((item) => item.status === "pending").length : summary.count;
    if (count <= 0) continue;
    items.push({
      key: topic,
      title: isCor ? "Pending COR verification" : "Recommendation feedback",
      summary: isCor
        ? `${count} ${corItems.length ? "additional " : ""}COR ${count === 1 ? "submission needs" : "submissions need"} review.`
        : `${summary.count} anonymous feedback ${summary.count === 1 ? "submission" : "submissions"}.`,
      actor: isCor ? "Review Students" : "View Feedback",
      createdAt: summary.latestAt,
      unread: Date.parse(summary.latestAt) > (seenSubmissions[topic] ?? 0),
      icon: isCor ? FileCheck : MessageSquare,
      onSelect: isCor ? onReviewStudents : onViewFeedback,
      student: undefined,
    });
  }
  items.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const unreadItems = items.filter((item) => item.unread);
  const visibleItems = filter === "unread" ? unreadItems : items;

  const markAllAsRead = () => {
    const newestEventId = Math.max(lastSeenEventId, ...auditItems.map((item) => item.id));
    setLastSeenEventId(newestEventId);
    writeLastSeenEventId(storageKey, newestEventId);
    const nextSeen = { ...seenSubmissions };
    for (const topic of studentTopics) {
      const latestAt = submissions?.[topic]?.latestAt;
      const timestamps = latestAt ? [Date.parse(latestAt)] : [];
      if (topic === "cor") timestamps.push(...corItems.map((item) => Date.parse(item.occurredAt)));
      if (!timestamps.length) continue;
      nextSeen[topic] = Math.max(nextSeen[topic] ?? 0, ...timestamps);
      writeLastSeenEventId(`${storageKey}:${topic}`, nextSeen[topic]);
    }
    setSeenSubmissions(nextSeen);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) {
          resource.retry();
          refreshSubmissions();
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={
            unreadItems.length
              ? `Open notifications, ${unreadItems.length} unread`
              : "Open notifications"
          }
          className="relative rounded-xs text-muted-foreground hover:text-foreground"
        >
          <Bell aria-hidden="true" />
          {unreadItems.length ? (
            <Badge
              aria-hidden="true"
              className="absolute right-1 top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold leading-none text-white"
            >
              {Math.min(unreadItems.length, 9)}
              {unreadItems.length > 9 ? "+" : ""}
            </Badge>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label="Administrator notifications"
        align="end"
        className="w-[min(30rem,calc(100vw-2rem))] overflow-hidden rounded-xl p-0"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold">Notifications</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!unreadItems.length}
            onClick={markAllAsRead}
            className="shrink-0"
          >
            <CheckCheck aria-hidden="true" data-icon="inline-start" />
            Mark all read
          </Button>
        </div>

        <div
          aria-label="Filter activity notifications"
          className="flex gap-1 border-b border-border px-3 py-2"
        >
          <Button
            type="button"
            size="sm"
            variant={filter === "all" ? "secondary" : "ghost"}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All notifications
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === "unread" ? "secondary" : "ghost"}
            aria-pressed={filter === "unread"}
            onClick={() => setFilter("unread")}
          >
            Unread ({unreadItems.length})
          </Button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {submissionError || resource.error ? (
            <div className="flex items-center justify-between gap-3 px-4 py-2 text-xs text-muted-foreground">
              <span>Some notifications could not be loaded.</span>
              <Button type="button" size="sm" variant="outline" onClick={() => { resource.retry(); refreshSubmissions(); }}>Try again</Button>
            </div>
          ) : null}
          {!items.length && ((resource.loading && !resource.data) || submissionsLoading) ? (
            <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-muted-foreground">
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Loading notifications
            </div>
          ) : visibleItems.length ? (
            <ul className="divide-y divide-border">
              {visibleItems.map((event) => {
                const Icon = event.icon;
                return (
                  <li key={event.key}>
                    <button
                      type="button"
                      data-unread={event.unread ? "true" : undefined}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[unread=true]:bg-destructive/12 data-[unread=true]:hover:bg-destructive/20"
                      onClick={() => {
                        setOpen(false);
                        event.onSelect();
                      }}
                    >
                      {event.student ? <CorStudentAvatar student={event.student} /> : <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-primary-ink">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-foreground">
                          {event.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                          {event.summary}
                        </span>
                        {event.actor ? <span className="mt-1 block text-[11px] text-muted-foreground">{event.actor}</span> : null}
                      </span>
                      <span className="flex min-w-16 shrink-0 flex-col items-end gap-2 pt-1 text-right">
                        {event.unread ? (
                          <>
                            <span className="sr-only">Unread</span>
                            <span aria-hidden="true" className="size-2.5 rounded-full bg-destructive-ink" />
                          </>
                        ) : <span aria-hidden="true" className="size-2.5" />}
                        <time dateTime={event.createdAt} className="whitespace-nowrap text-[11px] text-muted-foreground">{formatRelativeTime(event.createdAt)}</time>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : submissionError || resource.error ? null : (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-semibold text-foreground">
                {filter === "unread" ? "You are all caught up" : "No activity yet"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Student submissions and administrative changes will appear here.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-border p-2">
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => {
              setOpen(false);
              onViewActivity();
            }}
          >
            View all activity
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function CorStudentAvatar({ student }: { student: CorNotification }) {
  const { imageUrl } = useAuthenticatedImageUrl(student.photoUrl);
  const initials = student.studentName.trim().split(/\s+/).slice(0, 2).map((name) => name[0]).join("").toUpperCase();

  return (
    <span aria-hidden="true" className="relative mt-0.5 size-9 shrink-0">
      <Avatar.Root className="flex size-full overflow-hidden rounded-full border border-border bg-secondary">
        {imageUrl ? <Avatar.Image src={imageUrl} alt="" className="size-full object-cover" /> : null}
        <Avatar.Fallback className="grid size-full place-items-center text-xs font-semibold text-primary-ink">{initials}</Avatar.Fallback>
      </Avatar.Root>
      <span className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-background ${corStatuses[student.status].color}`} />
    </span>
  );
}

function readLastSeenEventId(key: string) {
  try {
    const value = window.localStorage.getItem(key);
    const parsed = Number(value);
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeLastSeenEventId(key: string, eventId: number) {
  try {
    window.localStorage.setItem(key, String(eventId));
  } catch {
    // Read state remains available for this session when storage is blocked.
  }
}

export { AdminNotificationCenter };
