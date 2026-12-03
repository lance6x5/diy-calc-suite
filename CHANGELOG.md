# Changelog

All notable changes to **Measure Twice** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.4.1] - 2026-12-02

### Security
- Upgraded the development build and test tooling to clear all open Dependabot alerts (none of this ships in the app itself):
  - vite 7.3.8: GHSA-587h-7wmj-h5pm, GHSA-4w7w-66w2-5vf9, GHSA-698v-4r3x-3vcv, GHSA-9jrq-w75r-8gcw, GHSA-fx2h-pf6j-xcff, GHSA-r825-w8mm-5pxw, GHSA-rq7h-c2jc-7f22, GHSA-v6wh-96g9-6wx3.
  - esbuild 0.28 (via vite): GHSA-67mh-4wv8-2f99.
  - vitest and @vitest/mocker 5.1.2: GHSA-5xrq-8626-4rwp, GHSA-82fw-gwwq-j7x9, GHSA-qxg6-89mg-rqv8.
  - tinypool (GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr): no longer installed, since Vitest 5 does not use it.
  - vite-plugin-pwa 1.3.0 and @vitejs/plugin-react 5.
- Pinned the service-worker build's transitive `glob` to 14.0.7 with npm `overrides`. That brings in minimatch 11.0.10 (GHSA-g3hv-75wg-m249) and fixes glob GHSA-3g3m-2fjr-6pw4. The offline precache list is unchanged.

## [1.4.0] - 2026-11-27

### Added
- "Install app" button in the header. It appears only when the browser can install the app and it isn't installed yet (Chrome, Edge, Android), shows "Share > Add to Home Screen" steps on iPhone/iPad, and disappears once installed.

## [1.3.1] - 2026-11-27

### Changed
- Footer studio credit now uses the Silverlight DevTech company mark (the "47 Ag" periodic-table tile), replacing the interim crescent mark.

## [1.3.0] - 2026-11-27

### Added

- LICENSE.md with the PolyForm Noncommercial License 1.0.0 and its `Required Notice` line.
- Studio credit in the footer ("A Silverlight DevTech project · © 2026 Silverlight DevTech") with the studio mark, a link to the license and a "More apps" link to the apps homepage (https://lance6x5.github.io/).
- Trademark note, License section and author/copyright meta tags; a "Licensing of contributions" note in CONTRIBUTING.md.

### Changed

- Measure Twice is now licensed under the PolyForm Noncommercial License 1.0.0 (source-available; previous versions had no license). Commercial use requires a separate license from Silverlight DevTech.

## [1.2.0] - 2026-11-27

### Added

- Anonymous visit counter in the footer (for example "12,345 visits"), using the open-source Abacus counter. Only the first page load of a browser session is counted; Do Not Track and Global Privacy Control are respected, nothing is counted on localhost, no cookies are used and no app data is sent. Shows nothing if the counter is unreachable.
- Visits badge and a "Privacy & analytics" section in the README.
- Unit tests for the visit counter.

### Changed

- The service worker never caches counter requests (network-only rule for the counter service).

## [1.1.0] - 2026-11-27

### Added

- In-app feedback: "Report a bug" and "Request a feature" links in the footer open a pre-filled GitHub issue (app version and browser filled in automatically; no personal data is sent).
- GitHub issue forms for bug reports and feature requests, labelled `bug`/`enhancement` plus `triage`.
- CONTRIBUTING.md describing the issue triage flow, and a "Feedback & issues" section in the README.
- Unit tests for the feedback URL builder.

### Fixed

- The logo wordmark is now readable on dark backgrounds (for example the README in GitHub dark mode).

## [1.0.0] - 2026-11-27

### Added

- Six material calculators, one tab each: Paint (multiple walls, doors/windows, coats, editable coverage), Deck boards (boards plus joists at 12/16/24 in on-center), Concrete (slab, cylinder footing, steps; cu yd plus 40/60/80 lb bags), Drywall (sheets, screws, joint compound, tape), Flooring/Tile (boxes with 10%/15% waste), and Mulch/Gravel/Soil (cu yd and bags).
- Global Imperial/Metric toggle that converts all inputs and outputs.
- Optional unit prices on each purchasable item, with a cost estimate.
- Purchase quantities rounded up to whole units, with the exact value shown too.
- "How this is calculated" section on every calculator.
- Named projects stored in IndexedDB that bundle calculator results into a shopping list.
- Printable shopping list view with print-friendly CSS.
- JSON export/import of all data, and "Reset all data" with a confirmation step.
- Installable offline PWA with the Measure Twice logo, favicon and 192/512/maskable icons.
- Brand palette with light and dark mode, and the app version shown in the footer.
- Vitest unit tests for every calculation function.
- GitHub Actions workflow that tests, builds and deploys to GitHub Pages.

### Changed

- Nothing yet. This is the first release.

### Fixed

- Nothing yet. This is the first release.

[Unreleased]: https://github.com/lance6x5/diy-calc-suite/compare/v1.4.1...HEAD
[1.4.1]: https://github.com/lance6x5/diy-calc-suite/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/lance6x5/diy-calc-suite/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/lance6x5/diy-calc-suite/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/lance6x5/diy-calc-suite/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/lance6x5/diy-calc-suite/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/lance6x5/diy-calc-suite/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/lance6x5/diy-calc-suite/releases/tag/v1.0.0
