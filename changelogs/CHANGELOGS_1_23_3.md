# Changelog (`1.23.2 -> 1.23.3`)

Release date: 2026-12-26

## Major Highlights

- Teams release notifications now handle missing author names and log webhook errors. The Excel import dependency update addresses GHSA-2756-j7rr-9464.

## Patch Notes

- Fix release author parsing for Teams notifications. Use `unknown` when the author login is missing and log the Power Automate response body if the webhook request fails. (#56, M-1736)
- Pin the version of `unzipper` used by ExcelJS to 0.12.5 to address GHSA-2756-j7rr-9464. (#58, M-1756)
- Update Vite, parse5, and semver to address GHSA-p4f5-76q4-ffq7, GHSA-wp8c-jm64-5g84, and GHSA-rfgr-cjwv-66j6.

## Maintenance

- Parse the exported SVG in network summary tests to check cartouche text, including manufacturer names with ampersands and angle brackets. (#57, M-1745)
