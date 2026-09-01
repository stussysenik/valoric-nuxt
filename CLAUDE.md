# Valoric Nuxt — Working Agreement

## Core Axiom — Code Is a Sacred Liability

LOC is debt. Every character must earn its place. The bar is the professional
tool judged as the destination — not a toy, not a demo, not a facade.

- **Surgical strike.** Touch only what is necessary. No drive-by refactors.
  Match existing style obsessively.
- **Atomic batching.** Diff target <100 LOC per atomic step. More LOC = signal
  to decompose, not to compress.
- **Thinking > acting.** Grep context, list impacted files, read the lines you
  will change — before a single edit.
- **Right-sized performance.** Boring solution first. Optimize only when a real
  constraint demands it, never speculatively.

## Data-Oriented Design (Casey Muratori)

Think about **data layout and transformation**, not objects and abstractions.

- **Separate code from data.** Generic, immutable structures. Procedures that
  transform them. No hidden state in objects.
- **Hot/cold splitting.** Data that changes frequently lives apart from static
  configuration. The IR is the hot path; the design tokens are cold.
- **Flat over nested.** Prefer flat arrays of structs. Deep hierarchies are a
  sign the data model hasn't been thought through.
- **Cache-friendly.** Sequential memory access patterns. The IR walks its tree
  in order — keep it that way.
- **No over-abstraction.** Don't abstract before you have 3+ use cases. The
  7 NodeKind constructors are the extension point; a new kind is the only
  kind of growth.

## UI = f(state)

State is immutable. Return new copies, never mutate in place.

- **Components dispatch intents and render.** Business logic lives in isolated,
  testable modules (kernel, parser, builder, edit).
- **Displayed = ready.** Anything rendered is real, wired, and working the
  moment it is seen. No mock states, no dead buttons.
- **Exhaustive pattern matching.** Adding a NodeKind or token must fail
  compilation if not handled everywhere. No default branches on the IR.

## The IR — The Interlingua

One contract, both ends. The engine renders it; the parser emits it.

- `state = fold(ledger)`. The renderer, the inspector, and the sync engine all
  read one thing.
- The renderer never special-cases an app. It walks the closed node-kind set.
- The IR describes structure, state, and presentation. It never describes a
  vendor's API shape.
- **Primitive law.** 7 NodeKind constructors. IR is timeless. Emit
  exhaustiveness required without default branches.

## Design Tokens — The Seam

Closed sets. A new token is a decision, not a convenience.

- **Token-only.** A hex literal or px literal in a component file is a defect.
- `UI = f(theme, document)` — every pixel resolves from a named scale, never a
  literal invented at render time.
- The current token set lives in UnoCSS config and CSS custom properties
  (`--ink-*`, `--paper-*`, `--accent`). Extend deliberately.

## Architecture — SRP, KISS, DRY

- **SRP.** A new flag/boolean on an existing function → extract to a composed
  wrapper or distinct function.
- **DRY by proof.** Search mechanically (`rg`, `grep`) before writing new
  logic. Settle a question once, then re-read — never re-derive.
- **KISS.** Prefer native language features and repo idioms first. Patterns
  earn their weight.

## 95% Confidence Before Touching Code

Ask "why?" until the root goal is clear. Reason from first principles.
Surface trade-offs before proceeding. Proposals are inquiries — wait for
directive before editing `src/`.

## Binary Truth — No Success Claims Without Proof

- No success claim without terminal-verified proof.
- For bug fixes: failing repro first (exit 1) → smallest fix → same repro
  green (exit 0).
- Run build, typecheck, lint before handoff. Failures → stop, inspect stderr,
  backtrack, repair.
- "It compiles" / "returns 200" is not "it works." Confirm the actual rendered
  result.

## Strict-TS Pipeline

- Strict types always. Never bypass the TS compiler.
- Run linter before commit. Fix all type errors.
- No `console.log` in production. No `any` escapes.

## Session Resource Budget — Hard 200k Cap

- Never exceed 200k tokens per session. Hard ceiling, not a target.
- Track burn continuously; checkpoint ~every 50k. Crossing ~150k → stop taking
  new scope: land what compiles, commit, hand off.
- Resumable checkpoint > heroic finish. Green gate + honest task list + WIP
  commit ends a session correctly.
- Delegate wide reads to subagents so the main context stays lean.

## External Services

| Service | Purpose | Key Source |
|---|---|---|
| LongCat | LLM for NLP parsing + AI edit | `LONGCAT_API_KEY` env → `runtimeConfig.longcatApiKey` |
| Tavily | Search enrichment for generated content | Passed at call time |

Both degrade gracefully: LongCat falls back to rule-based parsing; Tavily
enriches but never blocks.

## Git Discipline

- One closed slice, one commit. In-flight churn is never committed.
- Commit messages: `feat:`, `fix:`, `chore:` — what changed, not why the
  universe allowed it.
- Pre-commit hook runs typecheck + lint. Green gate or no commit.

## File Map — Where Each Question Is Answered

| Question | File |
|---|---|
| What is the IR? | `packages/kernel/src/ir.ts` |
| How is intent parsed? | `packages/kernel/src/parser.ts` |
| How is IR folded to runtime? | `packages/kernel/src/runtime.ts` |
| How is IR rendered to DOM? | `packages/kernel/src/render.ts` |
| What demos exist? | `packages/kernel/src/demos.ts` |
| How is the page built? | `apps/web/lib/builder.ts` |
| How are edits applied? | `apps/web/lib/edit.ts` + `apps/web/server/api/edit.post.ts` |
| How is content enriched? | `apps/web/lib/tavily.ts` |
| How are apps stored? | `apps/web/server/api/apps.post.ts` + `packages/storage/` |
| What do the pages look like? | `apps/web/pages/` |
