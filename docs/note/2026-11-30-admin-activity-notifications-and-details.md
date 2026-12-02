# Administrator Activity notifications and detail refinement

**Date:** 2026-11-30  
**Status:** COMPLETED with focused automated and desktop/mobile browser validation  
**Decision authority:** Repository owner

## Approved scope

The Administrator top bar may expose a compact notification center inspired by the supplied reference. It is an alternate view of the existing protected audit activity, not a restored general-purpose notification subsystem. The Student workspace remains unchanged and has no notification bell.

The Administrator Student record no longer presents the redundant `Print report` action. The shared recorded-result view and its supported image-download behavior are not changed.

The Activity page presents more useful audit context through safe server-generated summaries, plain-language record categories, exact timestamps, and a record-type filter.

## Security and data boundary

- Laravel remains authoritative for audit records, authorization, filtering, and safe summaries.
- The notification center reads `/api/v1/admin/activity`; no notification table, producer, dispatcher, scheduler, or new API contract was introduced.
- Read state is stored locally per Administrator and browser. It is presentation state, not institution-wide delivery or acknowledgement evidence.
- The Activity page remains the authoritative complete audit view.
- Raw metadata and internal subject references are not rendered in the notification center or Activity timeline.

## UI behavior

- The top-bar bell exposes All and Unread views, loading/error/empty states, a local Mark all read action, relative time, and a route to the full Activity page.
- The Activity page retains the open-canvas Admin design, adds Record type filtering, and shows each safe summary, category, responsible Administrator, and exact recorded time.
- The Student record header no longer contains `Print report`.

## Validation evidence

- Changed-file ESLint: passed.
- Focused Vitest coverage: 2 files, 18 tests passed.
- Production Vite build: passed; the existing large-chunk advisory remains non-blocking.
- Backend safe-audit contract: 1 test, 5 assertions passed.
- Focused Playwright validation: desktop Chrome and mobile Chrome passed, including notification read behavior, Print report absence, safe Activity details, overflow, console, and serious/critical accessibility checks.
- `git diff --check`: passed at handoff.

## Known unrelated blockers

- `npm run check:architecture` points to the stale non-repository path `C:\MyProjects\apps\frontend\src` and cannot validate this separate frontend clone until that script is corrected in a dedicated maintenance task.
- The broad Admin Playwright workflow has pre-existing Reports-page heading assertions that no longer match the current Reports page. The focused test validates this change independently.

## Files affected

- Administrator notification-center component and top-bar integration.
- Administrator Activity presentation, types, and date formatting.
- Administrator Student detail action set.
- Frontend fixtures, component tests, and Playwright coverage.
- Design, architecture, requirements, roadmap, and documentation index.

## Student submissions in the bell

**Status: IMPLEMENTED** with focused desktop and mobile Chrome coverage using API fixtures. The Admin-only `GET /api/v1/admin/student-notifications` returns `data.cor` and `data.feedback`, each with `count` and nullable `latestAt`. COR counts current pending verifications and uses the latest submission time. Feedback counts saved responses and uses the latest update time. The bell links to Students or Feedback and refreshes on open, tab visibility, and once a minute while visible. Each type uses a browser-local read timestamp. No student identifiers, file references, or comment text are included. Audit entries continue to use `/api/v1/admin/activity`.

Seven Laravel Admin tests, two focused component tests, desktop and mobile Chrome, changed-file ESLint, and the production build passed. The architecture script still points at the legacy monorepo path. Live deployment verification is pending.

The COR feed now includes up to ten recent student records in `data.corItems`. Each contains `studentId`, `studentName`, `photoUrl`, `status`, and `occurredAt`. The row opens the protected student record, and the avatar shows a green verified, amber pending, or red rejected dot. Additional pending submissions remain available through the Students link. The separate feedback summary still contains only a count and timestamp.
