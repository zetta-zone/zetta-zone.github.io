# CSS import and complete workspace transfer — 2026-12-01

Baseline: `6379e3495808346765849ca9e5e42f85a003e5aa`.
Backup: `backup/v5-editor-before-css-import-20261201` and a local full Git bundle.

## Scope and preservation

Only `/catalog/v5-editor/` changed. Project data, card templates, rendering code and `published-workspace.js` are unchanged. HTML entry points only change editor asset version URLs. No published configuration was rewritten.

The new browser parity test compares every rendered card's complete DOM, text, dimensions and key computed styles against an archive of the checkpoint. List, cards and detail match exactly at widths 390, 768 and 1440. The published data/hash test still verifies all 13 configurations and common project data.

## CSS import

Open **Оформление → Импорт CSS из F12** after selecting an element. Paste declarations or one CSS rule; use **Предпросмотр CSS**, then **Применить к выбранному элементу** or **Отменить предпросмотр**. The preview is a separate text sample, not a clone containing interactive card controls. The original selector is never attached to a document. Applying records declarations against the selected stable node ID, in the current project/view/device only. Normal undo/redo applies. Inherited text properties can affect descendants of the selected element.

An allowlist accepts visual/layout declarations, including gradients, borders, shadows and typography. Directives, multiple rules, HTML, escaped input, resource URLs, custom properties, unresolved variables and unsupported properties are rejected or skipped. Styles are validated again during JSON import and painting. No remote resource is loaded by the CSS tool. Unsupported properties are reported when the browser parser exposes them; syntactically invalid declarations can be discarded by the browser parser itself.

The style library belongs to the current configuration; it is included in save, export, import and undo. Existing card records have no imported CSS, so the new painter makes no changes to them. Help tooltips no longer intercept pointer events over editor controls.

## Save and transfer

**Сохранить** persists all workspace drafts and shared project data in this browser through the existing backed-up transaction. It does not publish to GitHub. **Экспорт JSON** requests a complete workspace download and tells the user to check browser downloads; it does not save to GitHub. **Импорт JSON** validates and stages configurations in the workspace; **Сохранить** is required before relying on reload. Existing settings are backed up before import.

Exports include published defaults, local overrides, all workspace drafts, shared data, themes, ratings, imported CSS, libraries and the legacy configuration. Local overrides also win for configuration keys outside the fixed initial project iteration. Exported configurations pass the same validator as imports, making repeated full transfers stable. Legacy JSON is now staged and saved as well as validated.

## Validation

- 24 existing model, architecture, backup/rollback and published-workspace tests passed.
- `tests/css-import-browser.test.cjs`: CSS safety, preview/cancel, library, apply/undo/redo, save → reload → export → clear storage → import → save → reload → export; deep equality for all 13 configurations, shared data, themes, ratings and legacy data; actual tablet/phone widths and preview/cancel controls.
- `tests/editor-card-parity-browser.test.cjs`: exact checkpoint comparison in all nine view/viewport combinations. Run with `BASELINE_ROOT` pointing to an archive of the baseline commit.
- Syntax and whitespace checks passed.

Some older standalone browser/UI scripts refer to controls hidden or removed before this change (card limit controls in closed sections, old parent-outline checkbox); the older mobile mock lacks DOM `closest()`. The old uniform-list script also expects “Виртуальные майнеры” while the baseline published data renders “Майнеры”. These scripts were not changed or used as release evidence; the checkpoint parity test verifies the actual current content instead.

## Manual check

1. Open `editor.html?project=hashgarden-demo&view=detail&device=desktop` and select a small element.
2. Open **Оформление → Импорт CSS из F12** and paste `color: #ffffff; background-color: #163047; border-radius: 12px;`.
3. Preview, cancel, preview again, apply, undo and redo. Save the style to the library before applying if desired.
4. Save, reload, export JSON, import that file, save and reload again.
5. Switch projects, views and devices. Only explicitly edited configurations receive CSS; the published card baseline remains unchanged.
