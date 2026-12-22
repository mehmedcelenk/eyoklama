# State Management Architecture & Standards

This document establishes the canonical 3-slice state architecture for **eYoklama v4.0** (`src/app/store.ts` and `src/data/models/types.ts`).

---

## 0. Autonomous Agent State Protocol
Whenever reading or mutating state:
1. **Find Target Slice:** Use only the 3 domain slices (`session`, `classes`, `history`).
2. **No Ad-Hoc Global Properties:** Do not attach loose properties directly to `AppState`.
3. **Slice-Level Updates:** Always update via `setState({ sliceName: { key: value } })` or a functional updater.
4. **Keep Transient UI State Local:** Input focus, search query text, active taking-attendance toggles, wizard steps, and range-picker selection stay local to their view modules. Do NOT persist unfinished attendance drafts.

---

## 1. The 3 Normalized Slices

1. **`session` (`SessionState`):**
   - `isAuthenticated`: Google sign-in status
   - `userId`, `displayName`, `email`, `accessToken`
   - `currentTab`: `'classes' | 'history' | 'settings'` (UI labels: `Yoklamalar`, `Çıktı Al`, `Ayarlar`)
2. **`classes` (`ClassesState`):**
   - Connected eYoklama notebooks discovered via Drive `appProperties: { eyoklama: 'true' }` + Picker (`fileId`, `name`, `ownedByMe`, `canEdit`, `meta`)
   - Active notebook's attendance groups (`lists`, each with `yoklamaId`, `name`, active/passive `students`, `sortMode`, `courseTags`)
   - Locally pinned/starred group IDs (`★`)
   - `isLoading`
3. **`history` (`HistoryState`):**
   - Attendance records parsed from Google Sheets matrix tabs for the `Çıktı Al` export engine
   - `groupingMode` (`'day' | 'week' | 'month'`), `groupIndex`, `sessionDetailsCache`, `showArchived`

---

## 2. Persistence & Safety Rules

- **Immutability:** `store.setState()` shallow-merges each provided slice and notifies subscribers inside `try/catch` blocks.
- **No Direct Mutation:** Views must never mutate `getState()` directly.
- **Google Sheet as Source of Truth:** All authoritative student rosters, metadata (`_eYoklamaMeta`), and attendance logs live inside the user's `eYoklama` Google Sheet.
- **Local Storage (`src/data/storage/local-storage.ts`):** Stores ONLY lightweight device preferences (last active notebook ID, starred group IDs `★`, recent save timestamps for the 3-minute duplicate guard). No new offline attendance queue is persisted and notebooks are not persisted across accounts; any legacy pending queue entries are only recovered for a verified matching account and never silently deleted when ownership is uncertain.
