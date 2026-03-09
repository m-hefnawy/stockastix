# Copilot Instructions — Stockastix

## Development Workflow (Speckit)

This repo uses the **Speckit spec-driven workflow**. Features are built through a structured pipeline of AI-assisted prompts. Always follow this order:

1. `/speckit.specify <feature description>` — creates a feature branch (`###-feature-name`) and `specs/###-feature-name/spec.md`
2. `/speckit.clarify` — refines the spec with targeted questions
3. `/speckit.plan` — generates `plan.md` with tech stack and architecture decisions
4. `/speckit.tasks` — generates `tasks.md` with dependency-ordered implementation tasks
5. `/speckit.implement` — executes tasks from `tasks.md` sequentially
6. `/speckit.analyze` — cross-artifact consistency check (spec/plan/tasks)
7. `/speckit.checklist` — generates feature-specific checklists

Use `/speckit.constitution` to update project principles in `.specify/memory/constitution.md`.

## Project Structure

```
specs/
  ###-feature-name/       # One directory per feature (matches branch name)
    spec.md               # User scenarios, requirements, success criteria
    plan.md               # Tech stack, architecture, file structure
    tasks.md              # Ordered implementation tasks
    checklists/           # Optional QA checklists
.specify/
  memory/constitution.md  # Project principles and governance (fill before coding)
  templates/              # Source templates for spec, plan, tasks, checklists
  scripts/bash/           # Workflow automation scripts (auto-approved in VS Code)
.github/
  agents/                 # Agent definitions (.agent.md files for VS Code)
  prompts/                # Prompt files (.prompt.md files for VS Code)
```

## Feature Branches

Branches follow the pattern `###-feature-name` (e.g., `001-user-auth`). The scripts enforce this:
- `SPECIFY_FEATURE` env var overrides branch detection when git is unavailable.
- `check-prerequisites.sh` validates you're on a feature branch before plan/task/implement steps.

## Key Scripts

All scripts live in `.specify/scripts/bash/` and are auto-approved by VS Code terminal:

| Script | Purpose |
|--------|---------|
| `create-new-feature.sh` | Creates git branch + spec directory. Options: `--short-name`, `--number`, `--json` |
| `check-prerequisites.sh` | Validates feature branch, resolves FEATURE_DIR and AVAILABLE_DOCS. Use `--require-tasks` before implement, `--json` for machine-readable output |
| `setup-plan.sh` | Copies plan template into the current feature directory |
| `update-agent-context.sh` | Refreshes agent context for the current feature |

## Constitution

`.specify/memory/constitution.md` defines the project's non-negotiable principles and governs all design decisions. It must be filled in (all `[PLACEHOLDER]` tokens replaced) before starting feature work. Use `/speckit.constitution` to populate or amend it. The constitution version follows semantic versioning (MAJOR.MINOR.PATCH).

## Spec Template Conventions

`spec.md` files MUST include:
- **User Scenarios & Testing** — prioritized user stories (P1, P2…), each independently testable with Given/When/Then acceptance scenarios
- **Requirements** — functional requirements as `FR-###: System MUST …`
- **Success Criteria** — measurable outcomes as `SC-###: …`

Mark unclear requirements inline as `[NEEDS CLARIFICATION: …]` rather than leaving them unaddressed.
