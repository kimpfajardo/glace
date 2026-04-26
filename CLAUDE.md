# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

`dynamic-calendar` — an ultra-realistic, highly stylized calendar showcase built with glassmorphism aesthetics and fluid motion.

## Commands

```bash
bun dev              # start dev server (HMR)
bun run build        # tsc -b && vite build
bun run lint         # eslint
bun run preview      # serve the production build locally
bunx tsc -b --noEmit # type-check only (no typecheck script in package.json)
```

Run `lint` and `bunx tsc -b --noEmit` before reporting work as done.

## Stack

- **Vite 8** + **React 19** + **TypeScript 6** (bundler module resolution, `react-jsx` transform)
- Entry: `src/main.tsx` → `src/App.tsx`
- TypeScript strict: `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `verbatimModuleSyntax` — unused imports/vars fail the build; type-only imports must use `import type`
- ESLint: react-hooks rules + react-refresh (only components exported from their file)
- shadcn CLI available (`bunx shadcn`); components go in `src/`
- Components use co-located CSS files (e.g. `CalendarBase.tsx` + `CalendarBase.css`)

## Calendar Architecture

Two distinct rendering layers stacked via CSS positioning:

**Base layer** — 5 rows × 13 columns grid of date numbers (`CalendarBase`):
- 13 columns because each 7-day visual row is offset by the weekday of the 1st, creating overlapping ranges across rows (row N starts 7 positions after row N-1, but the grid must hold all positions from both)
- Row 5 uses dual-number cells (`date` + `dual`) when dates from two weeks share a slot (e.g. 23/30)
- The `buildGrid` function computes dates via `1 - firstDay + row*7 + col` — the offset ensures column position = weekday
- ROW 1: 6 empty slots, then 1 to 7
- ROW 2: starts at 2 and ends at 14
- ROW 3: starts at 9 and ends at 21
- ROW 4: starts at 16 and ends at 28
- ROW 5: starts at "23/30", "24/31",then 25 to 31, then six empty slots

**Overlay layer** (not yet built) — 5 rows × 7 columns positioned on top:
- Row 1: weekday labels (`SUN`–`SAT`)
- Rows 2–5: punched-hole cells (transparent) so the base layer numbers show through

Cell width (`--cell-w`) must be identical across both layers so grid columns align precisely.

## Styling

- CSS custom properties for theming (defined in `index.css`)
- Aesthetic: **Matured Glassmorphism** — backdrop blur, translucent surfaces, subtle borders
- Motion: smooth resistance timing — animations feel alive, not mechanical
- No default computer-UI language; sensation-first design

## Workflow

For every feature: **PRIME → PLAN → REVIEW → COMMIT**

1. **PRIME** — restate what the user actually needs to align on the goal
2. **PLAN** — technical approach; flag any breaking changes or code-quality risks
3. **REVIEW** — check for deviations, optimizations, scalability
4. **COMMIT** — `feat(xx): …` / `fix(xx): …` / `chore(xx): …` / `revert(xx): …`

Use `/caveman` to reduce token usage during sessions.

## Code Rules

- Arrow functions preferred
- Early returns
- Simple, optimized function structure — no over-abstraction

## Hard RULE
- Never do browser test
- Let human perform visual test and interactions
