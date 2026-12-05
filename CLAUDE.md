@AGENTS.md

# store_retail

Next.js 16 (App Router, Turbopack) retail storefront. Dev server: `npm run dev` → http://localhost:3000.
Read `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).

## Active Skills & Workflow

Invoke and combine these skills throughout the project. Design tokens live in `DESIGN.md` (root).

| # | Skill | Where it lives |
|---|---|---|
| 1 | Superpowers | plugin `superpowers@claude-plugins-official` |
| 2 | Emil Kowalski (`emil-design-eng`) | `~/.claude/skills` |
| 3 | Apple Design (`apple-design`) | `~/.claude/skills` |
| 4 | Frontend Design (`frontend-design`) | plugin + `~/.claude/skills` |
| 5 | Impeccable (`impeccable`) | `~/.claude/skills` |
| 6 | Taste (`design-taste-frontend`) | `~/.claude/skills` |
| 7 | Awesome Design | `DESIGN.md` in project root |
| 8 | UI/UX Pro Max (`ui-ux-pro-max`) | `~/.claude/skills` |
| 9 | Framer Motion (`framer-motion-animator`) | `~/.claude/skills` |
| 10 | Playwright CLI (`playwright-cli`) | `~/.claude/skills` + global `@playwright/cli` |

### Workflow
1. **Plan first — Superpowers.** Use brainstorming → writing-plans before any feature; TDD for logic; code review and verification-before-completion before declaring done.
2. **Design foundations — Awesome Design (`DESIGN.md`), UI/UX Pro Max, Frontend Design, Taste, Apple Design.** Before building components, finalize tokens, typography, spacing and anti-generic UI rules in `DESIGN.md`, then build only from those tokens.
3. **Motion — Emil Kowalski + Framer Motion (`motion/react`).** Purposeful micro-interactions, spring physics, interruptible and accessible transitions (`prefers-reduced-motion`). Animate `transform`/`opacity` only.
4. **Verify in a real browser — Impeccable + Playwright.** Inspect live desktop (≥1280px) and mobile (≈390px) renders, audit visual defects, and refine every page before finishing.
