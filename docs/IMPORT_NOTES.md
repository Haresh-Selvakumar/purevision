# Replacement and rollback - 3 December 2026

- Source: `daynera-by-pure-vision-main.zip`, user-supplied; safe archive paths checked before extraction.
- Target: `Haresh-Selvakumar/purevision`, default branch `main`.
- Previous main: `827045949aaeeda3fb116b2fbe240691213866e9`.
- Backup: `backup/daynera-before-upload-2026-12-03` at the previous main commit.
- Replace the active source tree with this upload plus updated documents, preview labels and a build-only CI workflow. Do not carry obsolete components, tests or campaigns into the active implementation.
- Preserve repository visibility and history; do not force-push or delete the repository.
- Existing PR template is retained. Update CI to match current package scripts; the old tests are not compatible with this replacement.
- Vercel configuration is retained from the upload. A default-branch push may trigger an existing hosting integration; deployment success is a separate check.

## Recovery

Use a new revert/restoration commit or a reviewed PR from the backup tree. Avoid resetting/force-pushing main, which would lose subsequent team work. Verify build and deployed version after restoring.

## Scope of document updates

README, frontend brief, assets, site map, store setup and validation now describe the uploaded code. Added current-status audit and a status-aware checklist/PDF. The checklist keeps the original 118 launch task IDs and distinguishes partial UI from working production integrations.

Archive SHA-256: `dd4a6a0df2d9b60bdd3fb64239624f04c871fd6f46b6d7a7ecfdd706d2bcc77d`.
