# Agent Scratch

[English](README.md)

将临时测试、调试脚本和分析结果统一放到项目根目录的 `.scratch/<任务名>/`。只需一个 [Skill](skills/agent-scratch/SKILL.md)，运行时无需额外依赖。

例如，比较两次训练结果时，将 `compare.py` 和 `metrics.json` 放进 `.scratch/model-comparison/`。下次补画对比图时继续用这个目录。只运行已有检查时无需建目录。已有文件原地修改，正式测试和交付物按项目约定存放。

## 安装

将 `skills/agent-scratch/` 复制到客户端的技能目录，或使用 Skills CLI 安装。

```sh
npx --yes skills add shendulcf/agent-scratch --skill agent-scratch --global -y
```

在 Codex 中可直接输入 `$agent-scratch 比较两次训练结果并画出差异`。

## 让普通任务也遵守约定

不同客户端选择 Skill 的方式不同，安装不会改写全局指令。使用 Codex 时，把下面这段追加到 `~/.codex/AGENTS.md`（自定义目录时用 `$CODEX_HOME/AGENTS.md`），再开启新会话。其他客户端可写入各自的常驻指令。

```markdown
## 辅助文件管理

- 新建的临时测试、复现脚本、分析脚本、预览、截图、调试日志和中间结果统一放在项目根目录 `.scratch/<任务名>/`，按需创建，同一任务复用目录。脚本输出也写入该目录。
- 用户指定路径优先，已有文件原地修改，正式测试和交付物按项目约定存放。
- 默认保留辅助文件，不主动迁移、删除、暂存或提交，不擅自修改 `.gitignore`。详细规则见 agent-scratch。
```

这条约定只指导 AI 的操作。Git 仍可能显示这些文件，手动执行 `git add -A` 也可能将它们暂存。

## 从登记版升级

替换已安装的技能目录，并在原安装范围内卸载旧版的 `scratch-scan`、`scratch-status`、`scratch-keep` 和 `scratch-clean`。原有文件和登记记录可以保留，新版不会读取登记记录或执行清理。
