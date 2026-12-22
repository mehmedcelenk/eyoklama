# Architecture & Structural Integrity Rules

Canonical constitution and product decisions live in `AGENTS.md` and `PLAN.md`. This file keeps the quick structural checklist and module split guide without repeating full product specs.

## 1. Quick Pre-Edit Checklist
1. **Line Count:** Run `wc -l` before editing. Split proactively around `>= 280` lines; hard limit is **350 lines** per `.ts`/`.js`/`.css` file in `src/`.
2. **Layer Rank (`npm run check:arch`):** Enforce `app (3) → features (2) → data (1) → shared (0)`, no cross-feature imports (`features/A` → `features/B`), and 0 circular dependencies.
3. **No Inline HTML Events:** Use `addEventListener` or centralized `data-action` delegation in `src/app/shell.ts` (enforced on `index.html` and `.ts` templates).
4. **Verification Gate:** Run `npm run check:arch && npm run check:types && npm run test && npm run build`.

## 2. Proactive Decomposition Map (~280 lines)
- `data/google/`: `auth.ts`, `picker.ts`, `drive.ts`, `sheets-create.ts`, `sheets-io.ts`, `sheets-matrix.ts`, `sheets-diff.ts`, `sheets-append.ts`, `last-attendance.ts`
- `features/classes/`: `classes-view.ts`, `take-attendance.ts`, `setup-wizard.ts`, `range-picker.ts`, `roster-update.ts`, `wizard-*.ts`
- `features/history/`: `pdf-*.ts`, `export-*.ts`, `grouping.ts`, `group-export.ts`, `history-*.ts`
- `features/settings/`: `settings-view.ts`, `settings-subviews.ts`, `sharing-view.ts`, `preferences.ts`, `group-visibility.ts`
- `shared/`: pure utilities (`date`, `formatters`, `sanitization`, `pdf-loader`, `toast`, `attendance-filter`, `web-apis`, `plus`)
