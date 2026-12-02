# Programme media direct save

**Status: IN PROGRESS** — implementation and focused tests pass; real-browser upload, save, and Student display verification remain pending.

The owner requested a single Save changes action for the selected programme. The Admin editor uses the active catalogue rather than the shared draft. Laravel validates programme-specific cover and logo paths, publishes a new audited catalogue version, and preserves the existing shared draft. Source-controlled programme facts remain read-only.

Programme media URLs use the configured API origin; local Vite proxies storage. The missing local Laravel public storage link was created. Deployment requires the equivalent public storage configuration on the server.

Owner-approved extension: the same programme-specific Save action also accepts description, learning areas, and career directions. The source requirement was removed by owner direction on 2026-12-02; the update timestamp remains. Administrator guidance overrides remain distinct from original source content; programme identity, RIASEC profile, and eligibility remain protected. Programme availability retains its separate operational control.

The retained shared draft can contain older values. Publishing it later may overwrite subsequent direct saves; reconcile its contents before any legacy full-catalogue publication. Tests cover programme isolation and draft preservation; browser and concurrent-save validation remain pending.
