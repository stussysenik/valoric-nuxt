# Git Protocol

## Commit Discipline

**Commit early, commit often.** Every logical unit of work gets its own commit.

### When to commit
- After every file edit that completes a thought
- After every successful build
- After every bug fix
- After every refactor step
- Before switching tasks
- Before asking for review

### Commit granularity
- **One concern per commit** — if you can't describe it in one line, split it
- **Atomic commits** — each commit leaves the tree in a working state
- **No "mega-commits"** — avoid committing multiple unrelated changes

### Branching
- `main` — stable, deployable
- `feat/<slug>` — features
- `fix/<slug>` — bug fixes
- `chore/<slug>` — maintenance
- `wip/<slug>` — experimental (squash before merge)

### Commit message format (Conventional Commits)
```
<type>(<scope>): <subject>

<body>
```

Types: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `build`, `perf`, `style`
Scopes: `kernel`, `web`, `infra`, `deps`, `config`

### Aliases available
| Alias | Command | Use when |
|-------|---------|----------|
| `git cm` | `commit -m` | quick single-file commit |
| `git acp` | `add -A && commit -m` | staging all + commit |
| `git wip` | `add -A && commit -m "wip: ..."` | end-of-session snapshot |
| `git amend` | `commit --amend --no-edit` | fix last commit |
| `git undo` | `reset --soft HEAD~1` | uncommit, keep changes |
| `git st` | `status -sb` | quick status |
| `git lg` | `log --oneline -15` | recent history |
| `git cob` | `checkout -b` | new branch |

### Quality gate (pre-commit hook)
- Runs `pnpm lint` and `pnpm typecheck` before allowing commit
- Skip with `--no-verify` only for WIP snapshots

### Session protocol
1. Start work → `git pull` / `git st`
2. Make changes → edit files
3. Build/test → verify it works
4. `git acp "type(scope): subject"` → commit
5. Repeat steps 2-4
6. End of session → `git wip` as safety net
