# Changelog (`1.23.0 -> 1.23.1`)

Release date: 2026-12-06

## Major Highlights

- Named workspaces remain accessible when Chrome stops responding to permissions on a stored folder handle.

## Patch Notes

- File System Access permission checks and requests, and workspace activation's repository open, stop waiting after eight seconds. An unresponsive folder uses the existing unavailable-folder state; the workspace stays selected and the busy state is released. The workspace library reports readiness before folder activation finishes.
- Reconnect opens the folder picker immediately when the active connection is unavailable, avoiding another permission query on its stored handle. A replacement handle is saved only after validating the folder's workspace identity and working copy.
- Regression coverage includes stalled permission queries and requests, switching away and back, fresh-handle reconnection, and late responses after a timeout.
