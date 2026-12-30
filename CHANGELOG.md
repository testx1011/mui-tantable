# Changelog

All library notes are documented according to [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

## [0.1.10] - 2026-12-30

### Added

- [Interactive playground](https://testx1011.github.io/mui-tantable/) with 13 scenarios, live controls and light and dark themes.
- Server pagination with `serverRowCount`, range selection, saved preferences and draft filters with AND/OR matching.
- Browser tests for Chromium, Firefox and WebKit, plus server rendering and hydration checks.

### Changed

- Load virtualization, specialized cells, editing, filters and export controls on demand.
- Replace Storybook with the playground and use Oxlint, Oxfmt and tsdown for development.

### Fixed

- Keep grouped headers sortable, preserve keyboard focus and validate edits before saving.
- Ignore stale server responses and preserve selections across pages with stable row IDs.
- Escape formula-like strings in CSV exports and retain columns with duplicate titles in JSON.

## [0.1.9] - 2026-04-13

### Changed

- Updated package version to `0.1.9` in `package.json`.
- Changed package name to `mui-tantable` to match npm registry install URL.

## [0.1.4] - 2026-03-05

### Added

- Initial version published with `TanTable`, filters, virtualization, list view, toolbar, and export.
- Project documentation (README, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY).

### Changed

- Added GitHub and npm badges to README.

### Fixed

---
