# Full-System Warm Ivory & Crisp White Palette (Option A) — Design Doc

**Date:** 2026-11-19  
**Size:** Small change  
**Target Files:**
- `apps/dinksync/src/app/layout.tsx` & `apps/dinksync/src/app/globals.css` (and `src/`, `apps/paddle-hub/`)
- `apps/dinksync/src/components/Navbar.tsx` & `apps/dinksync/src/components/admin/Sidebar.tsx`
- Top-level page & layout wrappers (`(public)/page.tsx`, `book/page.tsx`, `about/page.tsx`, `bookings/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`, `admin/layout.tsx`, and `loading.tsx` skeletons)

## 1. Intent & Why
Transition the entire system (both Public pages and Admin Dashboard/Schedule/Courts/Bookings) from forced Dark Mode (`bg-slate-950`) to **Option A: Warm Ivory Beige Canvas (`#FAF8F5`) + Crisp White Cards (`#FFFFFF`) + Warm Stone Secondary/Sidebar (`#F2EFE9`) + Royal Court Blue (`#2563EB`)**. This eliminates harsh dark backgrounds and sterile pure-white glare while making white cards, data tables, and court booking slots stand out naturally with high contrast.

## 2. Goals, Non-Goals, Anti-Goals
- **Goals:**
  - Switch `RootLayout` (`layout.tsx`) to default Light Mode (`colorScheme: "light"`, removing forced `.dark` class on `<html>`).
  - Set `:root` CSS variables and `@theme inline` light neutral tokens (`--color-slate-50`, `--color-slate-100`, `--color-slate-200`) in `globals.css` to the Warm Ivory & Crisp White palette.
  - Replace hardcoded unprefixed dark classes (`bg-slate-950`, `bg-slate-900`, `text-slate-100`, `border-slate-800`) on `Navbar.tsx`, `admin/layout.tsx`, top-level page wrappers, and loading skeletons with light-first classes (`bg-background text-foreground`, `bg-white`, `border-slate-200`).
- **Non-Goals:** Altering layout dimensions, booking logic, or brand primary accent colors (`blue-600`, `emerald-600`, `amber-500`).
- **Anti-Goals:** Leaving leftover dark-only bars (like a black navbar or dark loading skeleton) on a light ivory page.

## 3. Constraints
- Must stay synchronized across `apps/dinksync` and root `src/`.
- Must pass all existing Vitest unit tests and TypeScript compilation checks (`tsc --noEmit`).

## 4. Approaches Considered
1. **Approach 1 (Selected): Global Theme Token Remapping + Light-First Layouts** — Configure `:root` and `@theme inline` tokens (`--background: #FAF8F5`, `--card: #FFFFFF`, `--sidebar: #F2EFE9`, `--border: #E6E1D6`, `--color-slate-50: #F4F1EA`, `--color-slate-100: #ECE8DF`, `--color-slate-200: #E2DDD2`) in `globals.css`, unlock Light Mode in `layout.tsx`, and update hardcoded dark wrappers in `Navbar.tsx`, page wrappers, and skeletons.
2. **Approach 2: Manual Per-File Hex Class Replacement** — Rejected because it scatters hardcoded hex values across 50+ files instead of using central theme tokens.

## 5. Decision Details
- **Palette Tokens (`globals.css`):**
  - `--background: #FAF8F5` (Warm Ivory Beige page canvas)
  - `--foreground: #1C1917` (Deep Warm Charcoal text)
  - `--card: #FFFFFF` / `--popover: #FFFFFF` (Crisp White cards, modals, and booking grid)
  - `--secondary: #F2EFE9` / `--muted: #F2EFE9` / `--sidebar: #F2EFE9` (Warm Stone secondary surfaces & Admin sidebar)
  - `--muted-foreground: #57534E`
  - `--border: #E6E1D6` / `--input: #E6E1D6` / `--sidebar-border: #E6E1D6`
  - `--primary: #2563EB` / `--primary-foreground: #FFFFFF` / `--ring: #2563EB`
  - `@theme inline` neutral overrides: `--color-slate-50: #F4F1EA`, `--color-slate-100: #ECE8DF`, `--color-slate-200: #E2DDD2`
- **Navbar (`Navbar.tsx`):**
  - Header bar: `bg-[#FAF8F5]/90 backdrop-blur-md border-b border-slate-200/80`
  - Pill nav container: `bg-slate-100/90 p-1 rounded-full border border-slate-200/80`
  - Active desktop nav link: `font-semibold text-slate-900 bg-white shadow-2xs`
  - Inactive desktop nav link: `font-medium text-slate-600 hover:text-slate-900 hover:bg-white/60`

## 6. Left to the Builder
- Update unit tests in `(public)/loading.test.tsx` (if they assert on outer wrapper classes) and run full test suite + `tsc --noEmit`.
