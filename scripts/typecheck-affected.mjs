import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * 尝试解析可用的 git 引用。
 */
function resolveRef(args) {
  try {
    return execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return undefined;
  }
}

function refExists(ref) {
  return Boolean(
    resolveRef(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]),
  );
}

// 优先用当前分支的上游作为基线（比较“本次推送的提交”）；
// 首次推送的分支没有上游时，退回到主干分支。
const upstream = resolveRef([
  'rev-parse',
  '--abbrev-ref',
  '--symbolic-full-name',
  '@{upstream}',
]);
const base = [upstream, 'origin/master', 'origin/main', 'master', 'main'].find(
  (ref) => ref && refExists(ref),
);

const args = ['run', 'typecheck'];
if (base) {
  args.push(`--filter=[${base}...HEAD]`);
}

const require = createRequire(import.meta.url);
const turboBin = require.resolve('turbo/bin/turbo');

const result = spawnSync(process.execPath, [turboBin, ...args], {
  cwd: root,
  stdio: 'inherit',
});
process.exit(result.status ?? 1);
