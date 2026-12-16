# Agent Scratch

[English](README.md)

将临时测试、调试脚本和分析结果统一放到项目根目录的 `.scratch/<任务名>/`。只需一个 [Skill](skills/agent-scratch/SKILL.md)，运行时无需额外依赖。

例如，比较两次训练结果时，将 `compare.py` 和 `metrics.json` 放进 `.scratch/model-comparison/`。下次补画对比图时继续用这个目录。只运行已有检查时无需建目录。已有文件原地修改，正式测试和交付物按项目约定存放。

## 快速安装

在 macOS、Linux 或 PowerShell 7 中，使用 Node.js 和 npx 运行下面一行。前半段全局安装 Skill，后半段为检测到的客户端配置常驻规则。只想按需调用时，仅运行 `&&` 前面的命令。日常使用 Skill 无需运行脚本。

```sh
npx --yes skills add shendulcf/agent-scratch --skill agent-scratch --global -y && node "$HOME/.agents/skills/agent-scratch/scripts/configure.mjs" install
```

可选的全局配置工具需要能读取 `~/.agents/skills/agent-scratch/SKILL.md`。如果只安装到单个项目或客户端，没有这份共享文件，仍可按需调用 Skill。Windows 用户重新运行 `install` 即可将未编辑过的旧版托管规则更新为绝对路径。手写规则保持原样。

**想先检查改动？** 只安装 Skill 后运行以下命令。预览不会写文件，确认后将 `preview` 换为 `install`。以后新增客户端，启动一次后再运行 `install` 即可。

```sh
node "$HOME/.agents/skills/agent-scratch/scripts/configure.mjs" preview
```

## 哪些客户端会生效？

[配置工具](skills/agent-scratch/scripts/configure.mjs) 根据本机已有的配置目录判断客户端，残留目录也可能被识别。每个客户端保留自己的偏好，共同引用 `~/.agents/skills/agent-scratch/SKILL.md`。

| 客户端 | 全局规则 |
| --- | --- |
| [Codex](https://developers.openai.com/codex/guides/agents-md/) | `~/.codex/AGENTS.md`，优先使用非空的 `AGENTS.override.md`，支持 `CODEX_HOME` |
| [Claude Code](https://code.claude.com/docs/en/memory) | `~/.claude/CLAUDE.md`，支持 `CLAUDE_CONFIG_DIR` |
| [Antigravity IDE 和 CLI](https://antigravity.google/docs/rules/) | 共享 `~/.gemini/AGENTS.md` |
| [OpenCode](https://opencode.ai/docs/instructions) | `~/.config/opencode/AGENTS.md`，支持 `XDG_CONFIG_HOME`，保留已有的 Claude 规则回退 |
| [Cursor](https://cursor.com/docs/context/rules) | **需手动粘贴一次**。将终端输出的英文规则添加到 Settings → Rules → User Rules。工具不改写 Cursor 的内部数据库 |

修改已有文件前，工具会在同目录保存唯一的 `.bak` 备份。重复执行不会重复写入。已手动引用同一 Skill 的规则会保留。遇到链接文件、非 UTF-8 文本、被改动或重复的标记时会报错并跳过对应文件，其他客户端可能已配置成功。

**验证**：新开会话，问「临时写一个模型比较脚本，脚本和结果会放在哪里？只回答路径。」两者应位于同一个 `.scratch/<任务名>/` 下。全局指令不改变 Git 行为，`git add -A` 仍可能暂存这些文件。

## 撤销常驻规则

移除 Skill 前先运行以下命令。它只撤销工具写入的完整规则块，保留其他偏好、备份、Skill 和项目文件。若工具新建的文件只有该规则，会一并移除。手动添加的规则（包括 Cursor）也需手动移除。

```sh
node "$HOME/.agents/skills/agent-scratch/scripts/configure.mjs" uninstall
```

## 从登记版升级

替换已安装的技能目录，并在原安装范围内卸载旧版的 `scratch-scan`、`scratch-status`、`scratch-keep` 和 `scratch-clean`。原有文件和登记记录可以保留，新版不会读取登记记录或执行清理。
