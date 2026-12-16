# Agent Scratch

[简体中文](README.zh-CN.md)

Keep temporary tests, debugging scripts and analysis outputs together under `.scratch/<task>/`. One [skill](skills/agent-scratch/SKILL.md), no runtime dependencies.

For example, a model comparison can leave `compare.py` and `metrics.json` in `.scratch/model-comparison/`. A follow-up plot goes in the same directory. Running existing checks alone creates no scratch directory. Existing files, permanent project tests and requested deliverables keep their intended locations.

## Quick start

Run this line with Node.js and npx on macOS, Linux or PowerShell 7. The first command installs the skill globally. The second adds persistent instructions for detected clients. For on-demand use only, run just the part before `&&`. Normal skill use requires no script.

```sh
npx --yes skills add shendulcf/agent-scratch --skill agent-scratch --global -y && node "$HOME/.agents/skills/agent-scratch/scripts/configure.mjs" install
```

The optional setup tool needs a readable `~/.agents/skills/agent-scratch/SKILL.md`. Project-only or client-specific installs without that shared file can still use the skill on demand. On Windows, rerun `install` to upgrade intact managed rules to an absolute path. Manual rules stay unchanged.

**Prefer to review changes first?** After installing just the skill, run this read-only preview. Replace `preview` with `install` to apply. Run `install` again after opening a newly installed client for the first time.

```sh
node "$HOME/.agents/skills/agent-scratch/scripts/configure.mjs" preview
```

## Client support

The [setup tool](skills/agent-scratch/scripts/configure.mjs) detects existing configuration directories, including any left by uninstalled clients. Each client keeps its own preferences and refers to the same `~/.agents/skills/agent-scratch/SKILL.md`.

| Client | Global instructions |
| --- | --- |
| [Codex](https://developers.openai.com/codex/guides/agents-md/) | `~/.codex/AGENTS.md`, preferring a nonempty `AGENTS.override.md`. Respects `CODEX_HOME` |
| [Claude Code](https://code.claude.com/docs/en/memory) | `~/.claude/CLAUDE.md`. Respects `CLAUDE_CONFIG_DIR` |
| [Antigravity IDE and CLI](https://antigravity.google/docs/rules/) | Shared `~/.gemini/AGENTS.md` |
| [OpenCode](https://opencode.ai/docs/instructions) | `~/.config/opencode/AGENTS.md`. Respects `XDG_CONFIG_HOME` and preserves existing Claude fallback |
| [Cursor](https://cursor.com/docs/context/rules) | **Paste once** in Settings → Rules → User Rules using the sentence printed by setup. The tool leaves Cursor's internal database alone |

Setup saves a unique sibling `.bak` before changing an existing file. Reruns skip existing rules and manual skill references. Linked files, non-UTF-8 text and edited or duplicate markers are reported and skipped. Other clients may already have been configured.

**Verify** in a fresh session. Ask “Where would you put a temporary model comparison script and its results? Reply with paths only.” Both files should share one `.scratch/<task>/` directory. Git can still stage them with `git add -A`.

## Remove persistent instructions

Run this before removing the skill. It removes only intact managed blocks and files created by setup that contain only that block. Other preferences, backups, the skill and project files stay in place. Remove manual rules, including Cursor's, by hand.

```sh
node "$HOME/.agents/skills/agent-scratch/scripts/configure.mjs" uninstall
```

## Upgrade from the registry version

Replace the installed skill folder and uninstall the old sibling skills `scratch-scan`, `scratch-status`, `scratch-keep` and `scratch-clean` from the same installation scope. Existing files and registries can stay in place. The new skill never reads the registry or runs cleanup.
