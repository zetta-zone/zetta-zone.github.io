# Project CSS in V5

`importedCss` in each view/device JSON configuration remains the source of truth.
All nine configurations for a project compile into exactly
`catalog/v5-editor/project-styles/<project-id>.css`. Global ZETTA styles are untouched.
Rules use project, logical view, device and the existing registered element identity
(`data-v5-target`). Moving an element keeps its identity. Template changes keep the
logical view/device scope. Existing configurations need no migration.

Re-import merges properties into the same `importedCss[elementId]` map; repeated
properties replace their value. Preview reports when existing CSS will be updated.
Undo, reset and restoration regenerate the live stylesheet from JSON, without
accumulating CSS layers. The editor uses one live style element per project.
Published stylesheets are linked per project. Published/runtime source scopes keep
older deployed files from leaking into local edits or reset configurations.
Imported properties retain priority over the editor's ordinary appearance styles.

## Save, export, generate, publish

1. **Save** records all drafts in browser storage, using the existing backed-up
   transaction. It neither writes repository files nor publishes to GitHub Pages.
2. **Export JSON** downloads the full workspace, including all configurations,
   shared project data, imported CSS, themes and ratings. Keep it as a backup.
3. In a repository checkout, generate CSS from the reviewed export:
   `node catalog/v5-editor/generate-project-css.cjs path/to/workspace.json`
   This writes CSS only. Without an input it rebuilds from published defaults.
4. To prepare both published JSON defaults and matching CSS from the same reviewed
   full export, add `--publish-workspace`. This preserves `commonCard` when omitted
   by an older export. Review the diff: never publish an empty/test workspace over
   the owner's configurations. Keep a Git commit or bundle backup before running.
5. Run the tests and visually compare the affected cards and mobile editor. Commit
   the generated CSS, JSON defaults and any changed cache versions together, then
   push to the Pages branch. Wait for successful Pages deployment and verify its URL.

The generator is deterministic and overwrites each project's existing file; it does
not create numbered files, append rules, edit JSON when generating CSS only, or prune
unrelated project files. Restore by importing the full backup JSON and saving locally;
to restore publication, regenerate/publish from that backup or revert the Git commit.
Browser overrides continue to take precedence over published defaults.

This feature extracts imported declarations, not the existing layout renderer,
theme system or all V5 layout settings. Those remain in their current JSON/runtime
paths to preserve the established layouts.

## Verification

`node --test catalog/v5-editor/tests/project-css.test.cjs` checks deterministic
generation, updates without duplicates, file count and publication round trips.
`project-css-browser.test.cjs` uses Playwright and the owner's full JSON backup
specified by `V5_WORKSPACE_FIXTURE`; it checks the Subterra gold card, save/export/
reload/import restoration, all 13 configurations, shared data and nine CSS scopes.
`project-css-visual-browser.test.cjs` additionally needs `V5_BASELINE_DIR` pointing
to the unchanged repository checkout and compares nine editor viewport screenshots.
It covers the actual phone/tablet/desktop editor, including the mobile toolbar.

The original published 13 configs and shared project data are unchanged by this
release. The owner's later browser export is used for testing, not substituted for
the newer published layouts. Generate from that export to publish its imported CSS.
