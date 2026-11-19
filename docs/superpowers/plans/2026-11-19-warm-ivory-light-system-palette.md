# Full-System Warm Ivory & Crisp White Palette (Option A) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Switch the entire system (Public pages and Admin Dashboard/Schedule/Courts/Bookings) from forced Dark Mode (`bg-slate-950`) to Option A: Warm Ivory Beige Canvas (`#FAF8F5`) + Crisp White Cards (`#FFFFFF`) + Warm Stone Sidebar/Secondary (`#F2EFE9`) + Royal Court Blue (`#2563EB`).

**Architecture:** Update `RootLayout` (`layout.tsx`) to default Light Mode (`colorScheme: "light"`), configure `:root` and `@theme inline` tokens in `globals.css` to map semantic tokens (`--background`, `--card`, `--sidebar`, `--border`) and light slate surface tokens (`--color-slate-50`, `--color-slate-100`, `--color-slate-200`) to the Warm Ivory & Crisp White palette, and replace remaining hardcoded dark wrappers in `Navbar.tsx`, `admin/layout.tsx`, public page wrappers, and loading skeletons.

**Tech Stack:** Next.js, React, Tailwind CSS v4, Vitest

**Spec:** `docs/superpowers/specs/2026-11-19-warm-ivory-light-system-palette-design.md`

## Global Constraints

- Synchronize changes across `apps/dinksync`, root `src/`, and `apps/paddle-hub`.
- Keep all existing Vitest unit tests and TypeScript checks (`tsc --noEmit`) green.
- Ensure no leftover dark-only bars (`bg-slate-950`, `bg-slate-900`) remain on light pages or loading skeletons.

## Review Focus

- `RootLayout` (`layout.tsx`): `<html>` no longer includes the `.dark` class and sets `colorScheme: "light"`, while clearing any previously persisted `'dark'` value in `localStorage`.
- `Navbar.tsx`: Brand link, header background, and desktop pill nav links are legible in Light Mode (`text-slate-900`, `bg-[#FAF8F5]/90`, `bg-white` active pill).
- `book/page.tsx` and `(public)/page.tsx`: Outer page wrapper uses `bg-background text-foreground` (`#FAF8F5` / `#1C1917`), and the 3-step section on `/book` uses `bg-slate-50/80` instead of `bg-slate-900/40`.
- `BookingGrid.tsx` closed-venue banner: Uses light-first card surface (`bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white`) instead of dark-only `bg-slate-900/90 text-white`.
- `admin/layout.tsx`: Outer shell uses `bg-background text-foreground` (`#FAF8F5`) so the Admin dashboard and tables render on the Warm Ivory canvas.

---

### Task 1: Global Warm Ivory & Crisp White Theme Tokens (`layout.tsx`, `globals.css`)

**Files:**
- Modify: `apps/dinksync/src/app/layout.tsx`
- Modify: `apps/dinksync/src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Modify: `apps/paddle-hub/src/app/layout.tsx`
- Modify: `apps/paddle-hub/src/app/globals.css`

**Interfaces:**
- Consumes: none
- Produces: Light-mode `RootLayout` and Option A CSS custom properties in `globals.css`

- [ ] **Step 1: Add test in `apps/dinksync/src/app/(public)/loading.test.tsx` asserting light-first `bg-background` wrapper on `LandingLoading` and `BookLoading`**

```tsx
        // Must use light-first warm ivory background token instead of forced dark bg-slate-950
        expect(html).toContain("bg-background");
        expect(html).not.toContain("bg-slate-950");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run apps/dinksync/src/app/\(public\)/loading.test.tsx`
Expected: FAIL because `LandingLoading` still uses `bg-slate-950`.

- [ ] **Step 3: Update `layout.tsx` and `globals.css` with Option A Warm Ivory & Crisp White tokens (and update `(public)/loading.tsx` and `book/loading.tsx`)**

1. In `apps/dinksync/src/app/layout.tsx` (and `src/app/layout.tsx`, `apps/paddle-hub/src/app/layout.tsx`):
   - Remove `dark` from `<html className="...">` and set `style={{ colorScheme: "light" }}`.
   - Update the head script to:
     `document.documentElement.classList.remove('dark');localStorage.setItem('theme','light');`
2. In `apps/dinksync/src/app/globals.css` (and `src/app/globals.css`, `apps/paddle-hub/src/app/globals.css`):
   - In `@theme inline`, add:
     ```css
     --color-slate-50: #F4F1EA;
     --color-slate-100: #ECE8DF;
     --color-slate-200: #E2DDD2;
     ```
   - In `:root`, set the Option A light palette:
     ```css
     --background: #FAF8F5;
     --foreground: #1C1917;
     --card: #FFFFFF;
     --card-foreground: #1C1917;
     --popover: #FFFFFF;
     --popover-foreground: #1C1917;
     --primary: #2563EB;
     --primary-foreground: #FFFFFF;
     --secondary: #F2EFE9;
     --secondary-foreground: #1C1917;
     --muted: #F2EFE9;
     --muted-foreground: #57534E;
     --accent: #F2EFE9;
     --accent-foreground: #1C1917;
     --destructive: oklch(0.577 0.245 27.325);
     --border: #E6E1D6;
     --input: #E6E1D6;
     --ring: #2563EB;
     --sidebar: #F2EFE9;
     --sidebar-foreground: #1C1917;
     --sidebar-primary: #2563EB;
     --sidebar-primary-foreground: #FFFFFF;
     --sidebar-accent: #EAE5DC;
     --sidebar-accent-foreground: #1C1917;
     --sidebar-border: #E6E1D6;
     --sidebar-ring: #2563EB;
     ```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run apps/dinksync/src/app/\(public\)/loading.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/dinksync/src/app/layout.tsx apps/dinksync/src/app/globals.css src/app/layout.tsx src/app/globals.css apps/paddle-hub/src/app/layout.tsx apps/paddle-hub/src/app/globals.css
git commit -m "feat(theme): configure warm ivory and crisp white Option A system palette"
```

---

### Task 2: Light-First Navbar, Admin Layout, Page Wrappers & Loading Skeletons

**Files:**
- Modify: `apps/dinksync/src/components/Navbar.tsx`
- Modify: `apps/dinksync/src/app/admin/layout.tsx`
- Modify: `apps/dinksync/src/app/(public)/page.tsx`
- Modify: `apps/dinksync/src/app/book/page.tsx`
- Modify: `apps/dinksync/src/app/about/page.tsx`
- Modify: `apps/dinksync/src/app/bookings/page.tsx`
- Modify: `apps/dinksync/src/app/privacy/page.tsx`
- Modify: `apps/dinksync/src/app/terms/page.tsx`
- Modify: `apps/dinksync/src/components/booking/BookingGrid.tsx`
- Modify: Loading skeletons in `apps/dinksync/src/app/**/loading.tsx` and `ConfirmBookingSkeleton.tsx`
- Sync: `src/` and `apps/paddle-hub/` counterparts

**Interfaces:**
- Consumes: Option A theme tokens from `globals.css`
- Produces: Light-first public and admin layouts with zero hardcoded dark wrappers

- [ ] **Step 1: Add test assertion in `apps/dinksync/src/app/book/page.test.tsx` verifying `BookPage` renders light-first `bg-background` wrapper instead of `bg-slate-950`**

```tsx
        expect(html).toContain("bg-background");
        expect(html).not.toContain("bg-slate-950");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run apps/dinksync/src/app/book/page.test.tsx`
Expected: FAIL because `book/page.tsx` still uses `bg-slate-950 text-slate-100` and `bg-slate-900/40`.

- [ ] **Step 3: Update `Navbar.tsx`, `admin/layout.tsx`, public pages, `BookingGrid.tsx`, and loading skeletons (and sync to `src/` and `apps/paddle-hub/`)**

1. In `Navbar.tsx`:
   - Header: `bg-[#FAF8F5]/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80`
   - Brand link: `text-slate-900 dark:text-white`
   - Center pill nav: `bg-slate-100/90 dark:bg-slate-900/80 p-1 rounded-full border border-slate-200/80 dark:border-slate-800/80`
   - `getDesktopNavLinkClass`:
     - Active: `"font-semibold text-slate-900 dark:text-white bg-white dark:bg-slate-800 shadow-2xs"`
     - Inactive: `"font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60"`
2. In `admin/layout.tsx`, `(public)/page.tsx`, `book/page.tsx`, `about/page.tsx`, `bookings/page.tsx`, `privacy/page.tsx`, `terms/page.tsx`:
   - Replace outer `bg-slate-950 text-slate-100` / `bg-slate-950` with `bg-background text-foreground`.
   - In `book/page.tsx` line 66, replace `bg-slate-900/40` with `bg-slate-50/70 dark:bg-slate-900/40`.
3. In `BookingGrid.tsx` (closed-day card, lines 328-339):
   - Replace dark-only `bg-slate-900/90 border-slate-800 text-white` with `bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white`.
4. In all `loading.tsx` and `ConfirmBookingSkeleton.tsx` files:
   - Replace unprefixed `bg-slate-950`, `bg-slate-900`, `border-slate-800`, `text-slate-100` with `bg-background`, `bg-white dark:bg-slate-900`, `border-slate-200 dark:border-slate-800`, `text-foreground`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run apps/dinksync/src/app/book/page.test.tsx apps/dinksync/src/app/\(public\)/loading.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps/dinksync src apps/paddle-hub
git commit -m "feat(ui): apply warm ivory and crisp white light palette across entire system"
```
