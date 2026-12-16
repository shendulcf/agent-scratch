// Optional, explicit setup only. Normal skill use does not run this file.
import * as fs from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

const action = process.argv[2];
if (process.argv.length !== 3 || !['install', 'uninstall', 'preview'].includes(action)) {
  console.error('Usage: node configure.mjs preview|install|uninstall');
  process.exit(2);
}
const home = homedir();
const codex = process.env.CODEX_HOME || join(home, '.codex');
const claude = process.env.CLAUDE_CONFIG_DIR || join(home, '.claude');
const gemini = join(home, '.gemini');
const opencode = join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'opencode');
const legacyPath = '~/.agents/skills/agent-scratch/SKILL.md';
const skillFile = join(home, legacyPath.slice(2));
const skill = process.platform === 'win32' ? '`' + skillFile.replaceAll('\\', '/') + '`' : legacyPath;
const rule = 'Before writing temporary tests, repros, analysis scripts, previews, logs or other auxiliary files, read and follow ' + skill + ' even if the user did not name the skill. Default to .scratch/<task>/ at the project root. Honor explicit paths.';
const created = '<!-- agent-scratch:new-file -->';
const remove = action === 'uninstall';
if (!remove) {
  try {
    fs.accessSync(skillFile, fs.constants.R_OK);
  } catch {
    console.error('Install agent-scratch globally first. Missing or unreadable: ' + skill);
    process.exit(1);
  }
}

function configure(file) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (stat && (!stat.isFile() || stat.nlink !== 1)) throw Error('Refusing linked or special file');
  const bytes = stat ? fs.readFileSync(file) : Buffer.alloc(0);
  const old = bytes.toString('utf8');
  if (!bytes.equals(Buffer.from(old)) || old.includes('\0')) throw Error('Expected UTF-8 text');
  const nl = old.includes('\r\n') ? '\r\n' : '\n';
  const marker = !stat || old.startsWith(created) ? created : '<!-- agent-scratch:start -->';
  const section = [marker, '- ' + rule, '<!-- agent-scratch:end -->', ''].join(nl);
  const legacy = section.replace(skill, legacyPath);
  const current = old.includes(section) ? section : legacy;
  const pos = old.indexOf(current);
  if (old.includes('<!-- agent-scratch:') &&
      (pos < 0 || (pos && !old.slice(0, pos).endsWith(nl + nl)) ||
       old.replace(current, '').includes('<!-- agent-scratch:'))) {
    throw Error('Edited or duplicate markers; review manually');
  }
  if (remove && pos < 0) return;
  const upgrade = pos >= 0 && current !== section;
  if (!remove && !upgrade && (pos >= 0 || old.includes('agent-scratch/SKILL.md'))) {
    console.log('Already configured or manually referenced:', file);
    return;
  }
  // Keep the separator when later user text follows the managed block.
  const end = pos + current.length;
  const start = pos > 0 && end === old.length ? pos - 2 * nl.length : pos;
  let next;
  if (remove) next = old.slice(0, start) + old.slice(end);
  else if (upgrade) next = old.slice(0, pos) + section + old.slice(end);
  else next = old + (old ? nl + nl : '') + section;
  if (action === 'preview') return console.log('Would configure:', file);
  if (stat) {
    const backup = file + '.agent-scratch-' + randomUUID() + '.bak';
    fs.writeFileSync(backup, bytes, { flag: 'wx', mode: 0o600 });
    console.log('Backup:', backup);
  }
  if (remove && !next && marker === created) {
    if (!bytes.equals(fs.readFileSync(file))) throw Error('File changed during setup');
    fs.unlinkSync(file);
  } else if (!stat) {
    fs.writeFileSync(file, next, { flag: 'wx', mode: 0o600 });
  } else {
    const temp = file + '.' + randomUUID() + '.tmp';
    fs.writeFileSync(temp, next, { flag: 'wx', mode: stat.mode & 0o777 });
    try {
      if (!bytes.equals(fs.readFileSync(file))) throw Error('File changed during setup');
      fs.renameSync(temp, file);
    } finally {
      fs.rmSync(temp, { force: true });
    }
  }
  console.log(remove ? 'Removed rule:' : 'Configured:', file);
}

const override = join(codex, 'AGENTS.override.md');
const standard = join(codex, 'AGENTS.md');
const claudeFile = join(claude, 'CLAUDE.md');
const globalFile = join(opencode, 'AGENTS.md');
const targets = [];
if (fs.existsSync(codex)) {
  if (remove) targets.push(standard, override);
  else {
    const stat = fs.lstatSync(override, { throwIfNoEntry: false });
    const active = stat && (!stat.isFile() || fs.readFileSync(override, 'utf8').trim());
    targets.push(active ? override : standard);
  }
}
if (fs.existsSync(claude)) targets.push(claudeFile);
if ((remove && fs.existsSync(gemini)) || ['antigravity', 'antigravity-cli', 'config/skills/agent-scratch'].some(p => fs.existsSync(join(gemini, p)))) {
  targets.push(join(gemini, 'AGENTS.md'));
}
if (fs.existsSync(opencode)) {
  // Creating AGENTS.md would shadow OpenCode's existing Claude fallback.
  const fallback = join(home, '.claude/CLAUDE.md');
  if (!remove && !fs.existsSync(globalFile) && fs.existsSync(fallback)) {
    if (claudeFile !== fallback && !fs.readFileSync(fallback, 'utf8').includes('agent-scratch/SKILL.md')) {
      console.error('OpenCode: custom Claude directory detected. Review ~/.claude/CLAUDE.md manually.');
      process.exitCode = 1;
    }
    console.log('OpenCode: preserving fallback to ~/.claude/CLAUDE.md');
  } else targets.push(globalFile);
}
for (const file of targets) {
  try { configure(file); }
  catch (error) { console.error(file, error.message); process.exitCode = 1; }
}
if (fs.existsSync(join(home, '.cursor'))) {
  console.log('Cursor Settings → Rules → User Rules: manually ' + (remove ? 'remove' : 'add once') + '\n' + rule);
} else if (!targets.length) console.log('No supported client configuration directories detected.');
