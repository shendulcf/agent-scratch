---
name: agent-scratch
description: Use before writing temporary tests, repros, analysis scripts, benchmarks, screenshots, previews, logs or intermediate results during coding, debugging and data analysis. Keep auxiliary files together in .scratch/ (临时测试、分析脚本、调试产物).
---

1. Honor explicit paths. Edit existing files in place. Put production changes, permanent tests requested for the suite, and final deliverables in their usual project locations. Run existing checks directly when sufficient.
2. For new auxiliary files, use `.scratch/<task>/` at the repository root (workspace root outside Git). Choose a short descriptive name such as `model-comparison`. Reuse the same directory for follow-ups. Create it only when writing a file.
3. Keep scripts and their outputs together. Set output paths explicitly so running a script from the project root also writes there. For example, save both `compare.py` and its `metrics.json` in `.scratch/model-comparison/`.
4. Leave files available for reuse. Do not scan the repository for leftovers, register files, or automatically move or delete them. Leave earlier directories such as `codex_test/` alone unless asked.
5. Keep scratch files out of Git staging and commits unless explicitly requested. Stage project paths selectively and leave `.gitignore` unchanged unless asked. Mention the task directory when the user may want to revisit the files.
