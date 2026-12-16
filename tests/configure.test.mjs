import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/agent-scratch/scripts/configure.mjs', import.meta.url));

function fixture(t) {
  const home = fs.mkdtempSync(join(tmpdir(), 'agent scratch 测试-'));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const file = path => join(home, path);
  const env = { ...process.env, HOME: home, USERPROFILE: home, CODEX_HOME: file('codex'),
    CLAUDE_CONFIG_DIR: file('claude'), XDG_CONFIG_HOME: file('config') };
  for (const dir of ['codex', 'claude', '.gemini/antigravity-cli', 'config/opencode', '.cursor', '.agents/skills/agent-scratch'])
    fs.mkdirSync(file(dir), { recursive: true });
  const skill = file('.agents/skills/agent-scratch/SKILL.md');
  fs.writeFileSync(skill, 'test');
  function run(action, status = 0) {
    const result = spawnSync(process.execPath, [script, action], { env, encoding: 'utf8' });
    assert.equal(result.status, status, result.stderr);
    return result.stdout;
  }
  return { file, env, run, skill };
}

test('preview, idempotence, backups, override and exact restoration', t => {
  const { file, run, skill } = fixture(t);
  const override = file('codex/AGENTS.override.md');
  const original = '偏好\r\nno trailing newline';
  fs.writeFileSync(override, original);
  const others = ['claude/CLAUDE.md', '.gemini/AGENTS.md', 'config/opencode/AGENTS.md'].map(file);
  assert.match(run('preview'), /Cursor Settings/);
  assert.ok(others.every(p => !fs.existsSync(p)));
  run('install');
  assert.ok(!fs.existsSync(file('codex/AGENTS.md')));
  assert.ok(others.every(p => fs.readFileSync(p, 'utf8').includes('agent-scratch/SKILL.md')));
  const installed = fs.readFileSync(override, 'utf8');
  assert.ok(installed.startsWith(original));
  run('install');
  assert.equal(fs.readFileSync(override, 'utf8'), installed);
  const backups = fs.readdirSync(file('codex')).filter(p => p.endsWith('.bak'));
  assert.equal(backups.length, 1);
  assert.equal(fs.readFileSync(file('codex/' + backups[0]), 'utf8'), original);
  fs.appendFileSync(others[0], 'later change');
  fs.unlinkSync(skill);
  run('uninstall');
  run('uninstall');
  assert.equal(fs.readFileSync(override, 'utf8'), original);
  assert.equal(fs.readFileSync(others[0], 'utf8'), 'later change');
  assert.ok(others.slice(1).every(p => !fs.existsSync(p)));
});

test('preserves manual references, edited blocks and OpenCode fallback', t => {
  const { file, env, run } = fixture(t);
  env.CLAUDE_CONFIG_DIR = file('.claude');
  fs.mkdirSync(env.CLAUDE_CONFIG_DIR);
  const manual = 'see ~/.agents/skills/agent-scratch/SKILL.md';
  fs.writeFileSync(file('.claude/CLAUDE.md'), manual);
  run('install');
  assert.ok(!fs.existsSync(file('config/opencode/AGENTS.md')));
  const f = file('codex/AGENTS.md');
  const edited = fs.readFileSync(f, 'utf8').replace('Before', 'After');
  fs.writeFileSync(f, edited);
  run('uninstall', 1);
  assert.equal(fs.readFileSync(f, 'utf8'), edited);
  assert.equal(fs.readFileSync(file('.claude/CLAUDE.md'), 'utf8'), manual);
});

test('refuses a missing skill and linked instructions', t => {
  const { file, run, skill } = fixture(t);
  fs.unlinkSync(skill);
  run('install', 1);
  assert.ok(!fs.existsSync(file('codex/AGENTS.md')));
  fs.writeFileSync(skill, 'test');
  fs.linkSync(skill, file('codex/AGENTS.md'));
  run('install', 1);
  assert.equal(fs.readFileSync(file('codex/AGENTS.md'), 'utf8'), 'test');
});

test('keeps text on both sides of a managed block separate', t => {
  const { file, run } = fixture(t);
  const f = file('codex/AGENTS.md');
  fs.writeFileSync(f, 'first');
  run('install');
  fs.appendFileSync(f, 'second');
  run('uninstall');
  assert.equal(fs.readFileSync(f, 'utf8'), 'first\n\nsecond');
});

test('uses a usable skill path and preserves user text across legacy upgrades', t => {
  const { file, run, skill } = fixture(t);
  const f = file('codex/AGENTS.md');
  const legacyPath = '~/.agents/skills/agent-scratch/SKILL.md';
  const expected = process.platform === 'win32' ? '`' + skill.replaceAll('\\', '/') + '`' : legacyPath;
  fs.writeFileSync(f, 'keep me');
  assert.ok(run('install').includes(expected));
  const installed = fs.readFileSync(f, 'utf8');
  assert.ok(installed.includes(expected));
  const legacy = installed.replace(expected, legacyPath);
  fs.writeFileSync(f, legacy);
  run('preview');
  assert.equal(fs.readFileSync(f, 'utf8'), legacy);
  run('install');
  assert.equal(fs.readFileSync(f, 'utf8'), installed);
  fs.writeFileSync(f, legacy);
  run('uninstall');
  assert.equal(fs.readFileSync(f, 'utf8'), 'keep me');
});
