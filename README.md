# Agent Scratch

[简体中文](README.zh-CN.md)

Keep temporary tests, debugging scripts and analysis outputs together under `.scratch/<task>/`. One [skill](skills/agent-scratch/SKILL.md), no runtime dependencies.

For example, a model comparison can leave `compare.py` and `metrics.json` in `.scratch/model-comparison/`. A follow-up plot goes in the same directory. Running existing checks alone creates no scratch directory. Existing files, permanent project tests and requested deliverables keep their intended locations.

## Install

Copy `skills/agent-scratch/` into your client's skills directory, or use the Skills CLI:

```sh
npx --yes skills add shendulcf/agent-scratch --skill agent-scratch --global -y
```

In Codex, try `$agent-scratch compare the two runs and plot the differences`.

## Apply the convention across tasks

Automatic skill selection varies by client. Installation does not edit your instructions. For Codex, append this block to `~/.codex/AGENTS.md` (or `$CODEX_HOME/AGENTS.md`) and start a new session. For other clients, use their persistent instructions.

```markdown
Keep new temporary tests, repros, analysis scripts, previews, logs and intermediate outputs in .scratch/<task>/ at the project root. Create it only when needed and reuse it for follow-ups. Honor explicit paths, edit existing files in place and keep permanent tests and deliverables in their intended locations. Do not automatically move, delete, stage or commit scratch files or edit .gitignore. See agent-scratch for details.
```

This guides the agent. Git can still show or stage untracked files with `git add -A`.

## Upgrade from the registry version

Replace the installed skill folder and uninstall the old sibling skills `scratch-scan`, `scratch-status`, `scratch-keep` and `scratch-clean` from the same installation scope. Existing files and registries can stay in place. The new skill never reads the registry or runs cleanup.
