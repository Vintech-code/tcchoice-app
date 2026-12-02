# Shared assessment result card

**Download workflow follow-up:** My Matches places **View result card** in the result summary, before the programme ranking. The card offers PNG and PDF downloads for students to attach in the app of their choice. Previously generated share links continue to resolve through the public results route.

**Recommendation summary follow-up:** Signed-in Student and Administrator result cards and their downloads show the leading programmes from the saved recommendation run for that attempt. The summary uses the run's default number of dense rank positions and includes all ties at the cutoff. Older attempts without recorded ranked results show an unavailable message. Public share links omit the recommendation summary.

The recommendation summary passed five API tests, five card component tests, four desktop and mobile Chrome cases, and the production build. Live deployment is pending. The architecture script still points to the old monorepo path, and PHP formatting flagged the existing Administrator workspace controller style.

**2026-12-02 follow-up:** The shared card embeds its display fonts during capture and gives the heading room to wrap. **Download PNG** and **Download PDF** save the card directly from either workspace. The PDF places the same captured card on one page sized to preserve its proportions. Both workspaces now ask for confirmation before signing out, with Cancel focused by default.

**Follow-up verification:** All 12 focused component and route tests passed. Six desktop and mobile Chrome cases passed for the shared card and Administrator sign-out. The exported PNGs were visually checked, and both PDF files were parsed and verified to contain matching image pixels. The production build passed. Full lint found unrelated errors in the COR banner and enrollment modal, and the architecture script still targets the former monorepo path. Live deployment remains pending.

**Status:** COMPLETED with automated and rendered-browser evidence  
**Date:** 2026-11-16  
**Owning domain:** Student assessment results with Administrator record access

## Audited cause

The Student and Administrator screens already rendered one shared result-card component, but their dialog containers differed. The Administrator dialog applied `overflow-hidden`, preventing access to content below the viewport. The action labelled **Download (PDF)** only called `window.print()` and did not create a downloadable card file.

## Implemented behavior

- Both entry points retain the shared result-card component and now use the same viewport-bounded vertical scrolling behavior.
- The card action bar remains reachable while the record scrolls, and the duplicate primitive close control is suppressed in favor of the card's labelled close action.
- The card uses the controlled RIASEC color tokens, exact scores, accessible progress labels, clearer record wording, and the recorded Student name, reference, completion date, attempt, current/historical state, interest pattern, and complete six-dimension breakdown.
- **Download card** captures the complete card at two-times pixel density and downloads a PNG. Share, download, and close controls are excluded from the captured image.
- The former browser print/PDF action is removed. The separately proposed interpretation and version-details panel is also omitted by repository-owner direction.
- The shared card layout groups the existing record metadata in one band and displays the top dimensions in an aligned responsive grid below the interest pattern. The content, complete dimension breakdown, and export actions are retained.

## Validation evidence

- Focused result-card component suite: 4 passed.
- Changed-file ESLint: passed.
- Frontend architecture check: passed.
- Production build: passed with the existing large-chunk advisory.
- Playwright desktop and mobile Chrome: 4 passed across the Student and Administrator card flows, including viewport scrolling, access to the final dimension, and the Administrator PNG download filename.

## Remaining risk

- Downloaded PNG dimensions follow the rendered card width. Very narrow mobile downloads remain complete but naturally use the stacked mobile layout.
