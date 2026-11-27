// Deploy this folder to GitHub (which Render auto-deploys), then wait for the new build to be
// live and verify it. Run through deploy.ps1, which supplies the stored token.
//
//   node scripts/deploy.mjs [--dry-run] [--no-wait] [--no-verify]
//
// Env: GITHUB_TOKEN (required unless --dry-run), GITHUB_REPO (default <user>/brihat-api),
//      LIVE_URL (default https://brihat-api.onrender.com)
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(import.meta.dirname, '..');
const args = new Set(process.argv.slice(2));
const DRY = args.has('--dry-run');
const LIVE = process.env.LIVE_URL ?? 'https://brihat-api.onrender.com';
const token = process.env.GITHUB_TOKEN;

// Never shipped: dependencies, local model cache, local databases, secrets, logs.
const SKIP_DIRS = new Set(['node_modules', '.git', '.models']);
const SKIP_PATHS = new Set(['data', 'apps/api/data', 'playground']);
// Same secret patterns as the project's .gitignore; .env.example (a template) is kept.
const skipFile = (name) => name === '.env' || name === '.env.local' || /^\.env\..+\.local$/.test(name) || name.endsWith('.log');

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const abs = join(dir, e.name);
    const rel = relative(ROOT, abs).split(sep).join('/');
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name) && !SKIP_PATHS.has(rel)) out.push(...(await walk(abs)));
    } else if (!skipFile(e.name)) out.push(rel);
  }
  return out;
}
const gitSha = (buf) => createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');

async function gh(method, path, body, ok = [200, 201]) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.github.com${path}`, {
      method,
      headers: {
        authorization: `Bearer ${token}`, accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28', 'user-agent': 'brihat-deploy',
        ...(body ? { 'content-type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (ok.includes(res.status)) return res.json();
    const text = await res.text();
    if ((res.status === 429 || res.status >= 500 || (res.status === 403 && /rate limit/i.test(text))) && attempt < 6) {
      await new Promise((r) => setTimeout(r, (Number(res.headers.get('retry-after')) || 2 * attempt) * 1000));
      continue;
    }
    const err = new Error(`${method} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
    err.status = res.status;
    throw err;
  }
}

// ── 1. Stamp a build id the server reports at /diag ─────────────────────────
const buildId = new Date().toISOString().replace(/[:.]/g, '-');
if (!DRY) await writeFile(join(ROOT, 'apps/api/build-id.txt'), buildId + '\n');

// ── 2. Diff against what GitHub already has ─────────────────────────────────
if (!token) {
  if (!DRY) { console.error('GITHUB_TOKEN missing: run .\\deploy.ps1, not this file directly.'); process.exit(2); }
}
const local = new Map();
for (const rel of await walk(ROOT)) local.set(rel, await readFile(join(ROOT, rel)));
console.log(`local: ${local.size} files`);

if (!token) { console.log('dry run without a token: stopping before contacting GitHub'); process.exit(0); }

const me = await gh('GET', '/user');
const repoName = process.env.GITHUB_REPO ?? `${me.login}/brihat-api`;
const repo = await gh('GET', `/repos/${repoName}`);
const branch = repo.default_branch;
const ref = await gh('GET', `/repos/${repoName}/git/ref/heads/${branch}`);
const head = await gh('GET', `/repos/${repoName}/git/commits/${ref.object.sha}`);
const remoteTree = await gh('GET', `/repos/${repoName}/git/trees/${head.tree.sha}?recursive=1`);
if (remoteTree.truncated) throw new Error('remote tree listing truncated; cannot diff safely');
const remote = new Map(remoteTree.tree.filter((t) => t.type === 'blob').map((t) => [t.path, t.sha]));

const changed = [...local].filter(([p, buf]) => remote.get(p) !== gitSha(buf)).map(([p]) => p);
const removed = [...remote.keys()].filter((p) => !local.has(p));
console.log(`github ${repoName}@${branch}: ${changed.length} changed/new, ${removed.length} to delete`);
for (const p of changed.slice(0, 20)) console.log(`  + ${p}`);
if (changed.length > 20) console.log(`  … and ${changed.length - 20} more`);
for (const p of removed.slice(0, 20)) console.log(`  - ${p}`);

const onlyBuildId = changed.length === 1 && changed[0] === 'apps/api/build-id.txt' && removed.length === 0;
if (DRY) { console.log('\ndry run: nothing pushed'); process.exit(0); }
if (onlyBuildId) {
  console.log('\nno code changes since the last deploy: nothing pushed');
  process.exit(0);
}

// ── 3. Push only the difference, ~5 MB per tree request ─────────────────────
let baseTree = head.tree.sha;
let batch = [], bytes = 0;
const flush = async () => {
  if (!batch.length) return;
  baseTree = (await gh('POST', `/repos/${repoName}/git/trees`, { base_tree: baseTree, tree: batch })).sha;
  batch = []; bytes = 0;
};
for (const p of changed) {
  const buf = local.get(p);
  const text = buf.toString('utf8');
  let entry;
  if (Buffer.from(text, 'utf8').equals(buf) && !buf.includes(0)) {
    entry = { path: p, mode: '100644', type: 'blob', content: text };
  } else { // binary: upload as a blob first
    const blob = await gh('POST', `/repos/${repoName}/git/blobs`, { content: buf.toString('base64'), encoding: 'base64' });
    entry = { path: p, mode: '100644', type: 'blob', sha: blob.sha };
  }
  if (bytes + buf.length > 5 * 1024 * 1024) await flush();
  batch.push(entry); bytes += buf.length;
}
for (const p of removed) batch.push({ path: p, mode: '100644', type: 'blob', sha: null });
await flush();
const commit = await gh('POST', `/repos/${repoName}/git/commits`, {
  message: `Deploy ${buildId} (${changed.length} changed, ${removed.length} removed)`,
  tree: baseTree, parents: [ref.object.sha],
});
await gh('PATCH', `/repos/${repoName}/git/refs/heads/${branch}`, { sha: commit.sha });
console.log(`pushed commit ${commit.sha.slice(0, 7)}: https://github.com/${repoName}/commit/${commit.sha}`);

// Render's GitHub auto-deploy does not reliably fire for API-made commits, so trigger the
// deploy explicitly through the service's Deploy Hook (Settings > Deploy Hook) when we have it.
const hook = process.env.RENDER_DEPLOY_HOOK;
if (hook) {
  const res = await fetch(hook, { method: 'POST' });
  console.log(res.ok ? 'Render deploy triggered via deploy hook' : `Render deploy hook failed: ${res.status} ${await res.text()}`);
  if (!res.ok) process.exit(1);
} else {
  console.log('no Render deploy hook stored: if Render does not start a deploy, use Manual Deploy > Deploy latest commit');
}

// ── 4. Wait for Render to serve this build ──────────────────────────────────
if (args.has('--no-wait')) process.exit(0);
console.log(`\nwaiting for ${LIVE} to report build ${buildId} (Render builds take ~5-10 min)…`);
const deadline = Date.now() + 20 * 60 * 1000;
let live = null;
while (Date.now() < deadline) {
  try {
    const d = await (await fetch(`${LIVE}/diag`, { signal: AbortSignal.timeout(15000) })).json();
    if (d.build === buildId) { live = d; break; }
    process.stdout.write(`  live build: ${d.build ?? '(old version)'}\r`);
  } catch { process.stdout.write('  live server not answering (restarting?)\r'); }
  await new Promise((r) => setTimeout(r, 15000));
}
if (!live) { console.error('\nnew build did not go live within 20 minutes: check the Render dashboard Events/Logs'); process.exit(1); }
console.log(`\nlive: build ${live.build}, memory limit ${live.cgroup.memoryMaxMB} MB, cpu.max ${live.cgroup.cpuMax}`);

// ── 5. Verify the live server ────────────────────────────────────────────────
if (args.has('--no-verify')) process.exit(0);
let failed = false;
for (const [script, extra] of [['check-get-parity.mjs', []], ['check-report-safety.mjs', ['ok']]]) {
  console.log(`\n── ${script} ──`);
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', script), LIVE, ...extra], { stdio: 'inherit' });
  if (r.status !== 0) failed = true;
}
console.log(failed ? '\nDEPLOYED, BUT LIVE CHECKS FAILED (see above)' : '\nDEPLOYED AND VERIFIED');
process.exit(failed ? 1 : 0);
