# Agent Scratch

[English](README.md)

将临时测试、调试脚本和分析结果统一放到项目根目录的 `.scratch/<任务名>/`。只需一个 [Skill](skills/agent-scratch/SKILL.md)，运行时无需额外依赖。

例如，比较两次训练结果时，将 `compare.py` 和 `metrics.json` 放进 `.scratch/model-comparison/`。下次补画对比图时继续用这个目录。只运行已有检查时无需建目录。已有文件原地修改，正式测试和交付物按项目约定存放。

## 全局安装

同时使用 Codex、Antigravity IDE 和 CLI 时，执行下面两条命令安装并检查结果。只用其中一个客户端时，保留 `--agent` 后对应的名称即可。

```sh
npx --yes skills add shendulcf/agent-scratch --skill agent-scratch --global --agent codex antigravity antigravity-cli -y
npx --yes skills list --global --agent codex antigravity antigravity-cli
```

确认列表中的 `agent-scratch` 包含你使用的客户端。也可手动将 `skills/agent-scratch/` 复制到 `~/.agents/skills/`，让 Antigravity 的 `~/.gemini/config/skills/agent-scratch` 指向同一目录。仅需按次使用时，在 Codex 中输入 `$agent-scratch 比较两次训练结果并画出差异` 即可。

## 跨项目使用同一份规则

安装不会自动修改全局指令。要让普通任务也遵守约定，安装后可将下面这段话发给本机的编码助手。

> 请检查 `~/.agents/skills/agent-scratch/SKILL.md` 可读，并确认 Antigravity 的同名 Skill 指向同一文件。把下方规则写入 Codex 和 Antigravity 各自的全局指令，先备份已有文件，保留其他偏好，已有同类规则就原地更新，不重复追加。不要把两个客户端的整个配置文件互相链接。
>
> - 新建临时测试、复现或分析脚本、预览、日志等辅助文件前，即使用户未提及 Skill，也要先读取并遵循 `~/.agents/skills/agent-scratch/SKILL.md`。默认使用项目根目录 `.scratch/<任务名>/`，用户指定路径优先。

手动配置时，将上面最后一条分别加入 [Codex](https://developers.openai.com/codex/guides/agents-md/) 的 `~/.codex/AGENTS.md` 和 [Antigravity](https://antigravity.google/docs/rules/) 的 `~/.gemini/AGENTS.md`。自定义了 `CODEX_HOME` 时使用该目录；若有生效的 `AGENTS.override.md`，请更新该文件。以后只需维护共享的 `SKILL.md`。卸载前移除这条引用。

**验证**：分别新开会话，不点名 Skill，问「临时写一个模型比较脚本，脚本和结果会放在哪里？只回答路径。」两个客户端都应将脚本和结果放在同一个 `.scratch/<任务名>/` 下。全局指令不改变 Git 行为，`git add -A` 仍可能暂存这些文件。

## 从登记版升级

替换已安装的技能目录，并在原安装范围内卸载旧版的 `scratch-scan`、`scratch-status`、`scratch-keep` 和 `scratch-clean`。原有文件和登记记录可以保留，新版不会读取登记记录或执行清理。
