# TCChoice mobile installation

**Decision:** APPROVED by the repository owner on 2026-11-30 for browser-based PWA delivery of the existing web application.

**Status:** IN PROGRESS for release. The frontend serves a standalone web app manifest, Android-compatible regular and maskable icons, and an Apple touch icon derived from the existing TCChoice logo. The app launches at the public landing page and requires an internet connection.

**Local evidence:** The production build, focused ESLint check, and both Playwright Chrome configurations passed. Chrome reported zero installability errors for the production preview. The architecture check could not run because it still points to the former monorepo source path. Physical phone installation and deployed sign-in remain pending.

**Release checks:** Deploy the built frontend from the existing `dist` branch, verify the manifest and icons on the HTTPS site, then install and verify sign-in and launch from the home screen on Android Chrome and iPhone Safari.
