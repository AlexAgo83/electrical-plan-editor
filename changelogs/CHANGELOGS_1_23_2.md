# Changelog (`1.23.1 -> 1.23.2`)

Release date: 2026-12-06

## Major Highlights

- Dependency security updates restore the blocking CI audit for deployment.

## Patch Notes

- Apply dependency security updates for cross-spawn, glob, minimatch, and Terser, clearing the dependency audit without additional allowlist entries. Reject failed or malformed npm audit responses instead of reporting a false success.
