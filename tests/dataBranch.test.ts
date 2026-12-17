import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

// Runs scripts/data-branch.sh against a throwaway remote. `npm run build:curated` is a stub that copies the
// curated file, which is enough to see whether a merge rebuilt it.
const SCRIPT = resolve('scripts/data-branch.sh');
const HOUR = 3600;
const CURATED = 'data/curated/disruptions.json';
const BUILT = 'public/data/disruptions.json';
const FLOWS = 'public/data/gas-flows.json';

let root: string;
let env: NodeJS.ProcessEnv;

const now = () => Math.floor(Date.now() / 1000);

function git(dir: string, args: string[], at = now()): string {
  const date = `${at} +0000`;
  return execFileSync('git', args, { cwd: dir, env: { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, encoding: 'utf8', stdio: 'pipe' }).trim();
}

/** Runs the script; `at` sets the commit time, so a test can make waiting commits old. */
function run(dir: string, args: string[], at = now()) {
  const date = `${at} +0000`;
  try {
    const out = execFileSync('bash', [SCRIPT, ...args], { cwd: dir, env: { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, encoding: 'utf8', stdio: 'pipe' });
    return { ok: true, out };
  } catch (error) {
    const e = error as { stdout: string; stderr: string };
    return { ok: false, out: e.stdout + e.stderr };
  }
}

function write(dir: string, path: string, text: string) {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), text);
}

function clone(name: string): string {
  git(root, ['clone', '-q', 'remote.git', name]);
  return join(root, name);
}

/** A person's commit, pushed to main. */
function pushMain(dir: string, files: Record<string, string>, at = now()) {
  git(dir, ['pull', '-q', 'origin', 'main']);
  for (const [path, text] of Object.entries(files)) write(dir, path, text);
  git(dir, ['add', '-A']);
  git(dir, ['commit', '-qm', 'Edit by hand'], at);
  git(dir, ['push', '-q', 'origin', 'HEAD:main']);
}

const onRemote = (branch: string, path: string) => git(root, ['--git-dir', 'remote.git', 'show', `${branch}:${path}`]);
const tip = (branch: string) => git(root, ['--git-dir', 'remote.git', 'rev-parse', branch]);
const list = (...ids: string[]) => `[\n${ids.map((id) => `  "${id}"`).join(',\n')}\n]\n`;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'data-branch-'));
  mkdirSync(join(root, 'bin'));
  writeFileSync(join(root, 'bin/npm'), `#!/bin/sh\ncp ${CURATED} ${BUILT}\n`);
  writeFileSync(join(root, 'bin/sleep'), '#!/bin/sh\n');
  chmodSync(join(root, 'bin/npm'), 0o755);
  chmodSync(join(root, 'bin/sleep'), 0o755);
  env = {
    ...process.env,
    PATH: `${join(root, 'bin')}:${process.env.PATH}`,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null',
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.com',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.com',
  };
  for (const key of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'PUBLISH_AFTER_HOURS']) delete env[key];
  git(root, ['init', '-q', '--bare', '-b', 'main', 'remote.git']);
  git(root, ['init', '-q', '-b', 'main', 'seed']);
  const seed = join(root, 'seed');
  write(seed, CURATED, list('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'));
  write(seed, BUILT, list('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'));
  write(seed, FLOWS, '0');
  write(seed, 'data/reports/dedup.json', '0');
  write(seed, 'data/reports/disruption-drafts.json', '[]');
  write(seed, 'src/app.ts', 'v1');
  git(seed, ['add', '-A']);
  git(seed, ['commit', '-qm', 'Seed'], now() - 100 * HOUR);
  git(seed, ['push', '-q', join(root, 'remote.git'), 'main']);
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('data-branch.sh', () => {
  it('keeps a fresh data commit off main', () => {
    const job = clone('job');
    const before = tip('main');
    expect(run(job, ['start']).ok).toBe(true);
    write(job, FLOWS, '1');
    expect(run(job, ['save', 'Update data', 'public/data']).ok).toBe(true);
    expect(run(job, ['publish']).out).toContain('publishing after 9 hours');
    expect(tip('main')).toBe(before);
    expect(onRemote('data-updates', FLOWS)).toBe('1');
  });

  it('publishes once the oldest waiting commit is old enough, and carries the newer ones', () => {
    const first = clone('first');
    run(first, ['start']);
    write(first, FLOWS, '1');
    run(first, ['save', 'Update data', 'public/data'], now() - 10 * HOUR);
    const second = clone('second');
    run(second, ['start']);
    write(second, FLOWS, '2');
    run(second, ['save', 'Update data', 'public/data']);
    expect(run(second, ['publish']).out).toContain('Published to main');
    expect(onRemote('main', FLOWS)).toBe('2');
    expect(tip('main')).toBe(tip('data-updates'));
    expect(run(second, ['publish']).out).toContain('Nothing waiting');
  });

  it('publishes right away with --now', () => {
    const job = clone('job');
    run(job, ['start']);
    write(job, FLOWS, '1');
    run(job, ['save', 'Update data', 'public/data']);
    expect(run(job, ['publish', '--now']).ok).toBe(true);
    expect(onRemote('main', FLOWS)).toBe('1');
  });

  it('commits nothing when nothing changed', () => {
    const job = clone('job');
    run(job, ['start']);
    expect(run(job, ['save', 'Update data', 'public/data']).out).toContain('Nothing to commit');
  });

  it('keeps another job’s push made during the run, and leaves drafts uncommitted', () => {
    const news = clone('news');
    const portwatch = clone('portwatch');
    run(news, ['start']);
    run(portwatch, ['start']);
    write(portwatch, 'public/data/port-calls.json', 'p');
    run(portwatch, ['save', 'Update PortWatch data', 'public/data']);
    write(news, FLOWS, '1');
    write(news, 'data/reports/disruption-drafts.json', '["draft"]');
    expect(run(news, ['save', 'Scan news', 'public/data']).ok).toBe(true);
    expect(onRemote('data-updates', FLOWS)).toBe('1');
    expect(onRemote('data-updates', 'public/data/port-calls.json')).toBe('p');
    expect(onRemote('data-updates', 'data/reports/disruption-drafts.json')).toBe('[]');
    expect(readFileSync(join(news, 'data/reports/disruption-drafts.json'), 'utf8')).toBe('["draft"]');
  });

  it('takes in code pushed to main while data was waiting', () => {
    const job = clone('job');
    run(job, ['start']);
    write(job, FLOWS, '1');
    run(job, ['save', 'Update data', 'public/data'], now() - 10 * HOUR);
    pushMain(clone('person'), { 'src/app.ts': 'v2' });
    expect(run(job, ['publish']).out).toContain('Published to main');
    expect(onRemote('main', 'src/app.ts')).toBe('v2');
    expect(onRemote('main', FLOWS)).toBe('1');
  });

  it('keeps whichever side wrote a generated file last', () => {
    const job = clone('job');
    run(job, ['start']);
    write(job, FLOWS, 'job');
    run(job, ['save', 'Update data', 'public/data'], now() - 5 * HOUR);
    const person = clone('person');
    pushMain(person, { [FLOWS]: 'older' }, now() - 6 * HOUR);
    expect(run(job, ['start']).ok).toBe(true);
    expect(readFileSync(join(job, FLOWS), 'utf8')).toBe('job');
    pushMain(person, { [FLOWS]: 'newer' }, now() - 4 * HOUR);
    expect(run(job, ['start']).ok).toBe(true);
    expect(readFileSync(join(job, FLOWS), 'utf8')).toBe('newer');
  });

  it('rebuilds the published file when both sides edited the curated one', () => {
    const job = clone('job');
    run(job, ['start']);
    const mine = list('A', 'b', 'c', 'd', 'e', 'f', 'g', 'h');
    write(job, CURATED, mine);
    write(job, BUILT, mine);
    run(job, ['save', 'Scan news', 'data/curated', 'public/data'], now() - 10 * HOUR);
    const theirs = list('a', 'b', 'c', 'd', 'e', 'f', 'g', 'H');
    pushMain(clone('person'), { [CURATED]: theirs, [BUILT]: theirs });
    expect(run(job, ['publish']).ok).toBe(true);
    const both = list('A', 'b', 'c', 'd', 'e', 'f', 'g', 'H').trim();
    expect(onRemote('main', CURATED)).toBe(both);
    expect(onRemote('main', BUILT)).toBe(both);
  });

  it('stops, and changes neither branch, when the same curated lines were edited twice', () => {
    const job = clone('job');
    run(job, ['start']);
    write(job, CURATED, list('job'));
    run(job, ['save', 'Scan news', 'data/curated'], now() - 10 * HOUR);
    pushMain(clone('person'), { [CURATED]: list('person') });
    const before = [tip('main'), tip('data-updates')];
    const result = run(job, ['publish']);
    expect(result.ok).toBe(false);
    expect(result.out).toContain(`${CURATED} was changed on both`);
    expect([tip('main'), tip('data-updates')]).toEqual(before);
    expect(existsSync(join(job, '.git/MERGE_HEAD'))).toBe(false);
  });
});
