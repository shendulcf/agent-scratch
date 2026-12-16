# Agent Scratch

[简体中文](README.zh-CN.md)

Keep temporary tests, debugging scripts and analysis outputs together under `.scratch/<task>/`. One [skill](skills/agent-scratch/SKILL.md), no runtime dependencies.

For example, a model comparison can leave `compare.py` and `metrics.json` in `.scratch/model-comparison/`. A follow-up plot goes in the same directory. Running existing checks alone creates no scratch directory. Existing files, permanent project tests and requested deliverables keep their intended locations.

## Global installation

Install and check the skill for Codex, Antigravity IDE and Antigravity CLI. Keep only the names you use after `--agent`.

```sh
npx --yes skills add shendulcf/agent-scratch --skill agent-scratch --global --agent codex antigravity antigravity-cli -y
npx --yes skills list --global --agent codex antigravity antigravity-cli
```

Check that the listing for `agent-scratch` includes your clients. For manual installation, copy `skills/agent-scratch/` into `~/.agents/skills/` and point `~/.gemini/config/skills/agent-scratch` at that same directory. For occasional use, try `$agent-scratch compare the two runs and plot the differences` in Codex.

## Share the rule across projects

Installation leaves global instructions untouched. To apply the convention to ordinary tasks, send this prompt to your local coding assistant after installation.

> Check that `~/.agents/skills/agent-scratch/SKILL.md` is readable and that Antigravity's copy resolves to the same file. Add the following rule to each client's global instructions for Codex and Antigravity. Back up existing files, preserve unrelated preferences and update any equivalent rule in place. Keep the two instruction files independent.
>
> - Before creating temporary tests, repros, analysis scripts, previews, logs or other auxiliary files, read and follow `~/.agents/skills/agent-scratch/SKILL.md` even when the user doesn't name the skill. Default to `.scratch/<task>/` at the project root. Honor explicit paths.

For manual setup, add the last bullet to [Codex](https://developers.openai.com/codex/guides/agents-md/) at `~/.codex/AGENTS.md` and [Antigravity](https://antigravity.google/docs/rules/) at `~/.gemini/AGENTS.md`. Respect a custom `CODEX_HOME` and use `AGENTS.override.md` if active. Maintain the details in the shared `SKILL.md`. Remove the reference before uninstalling.

**Verify** in a fresh session in each client. Ask “Where would you put a temporary model comparison script and its results? Reply with paths only.” Both files should share one `.scratch/<task>/` directory. Git can still stage them with `git add -A`.

## Upgrade from the registry version

Replace the installed skill folder and uninstall the old sibling skills `scratch-scan`, `scratch-status`, `scratch-keep` and `scratch-clean` from the same installation scope. Existing files and registries can stay in place. The new skill never reads the registry or runs cleanup.
