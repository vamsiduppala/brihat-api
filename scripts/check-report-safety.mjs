// Report-path safety checks against a running server.
// Usage: node scripts/check-report-safety.mjs <baseUrl> [expect]
//   expect = "ok"  (default) a report succeeds, a concurrent one gets 429, server stays up
//   expect = "oom" the server runs with a tiny REPORT_WORKER_HEAP_MB: the report must fail
//                  cleanly (5xx JSON) and the server must stay up
const BASE = process.argv[2] ?? 'http://localhost:8787';
const expect = process.argv[3] ?? 'ok';
const birth = { date: '1997-04-11', time: '20:55', unknownTime: false, place: 'V', lat: 17.6868, lng: 83.2185, tzOffsetMinutes: 330 };
const url = `${BASE}/report/full?body=${encodeURIComponent(JSON.stringify({ birth, backYears: 1, forwardYears: 1, electionDays: 7 }))}`;
const problems = [];

const before = await (await fetch(`${BASE}/diag`)).json();
console.log('diag before:', JSON.stringify({ build: before.build, uptimeSec: before.uptimeSec, processMB: before.processMB, cgroup: { max: before.cgroup.memoryMaxMB, cur: before.cgroup.memoryCurrentMB, peak: before.cgroup.memoryPeakMB, cpu: before.cgroup.cpuMax } }));

let healthOk = 0, healthFail = 0, slowest = 0, peakRss = 0, peakCg = 0;
let running = true;
const poller = (async () => {
  while (running) {
    const t = Date.now();
    try {
      const d = await (await fetch(`${BASE}/diag`, { signal: AbortSignal.timeout(10000) })).json();
      healthOk++;
      peakRss = Math.max(peakRss, d.processMB.rss);
      if (typeof d.cgroup.memoryCurrentMB === 'number') peakCg = Math.max(peakCg, d.cgroup.memoryCurrentMB);
    } catch { healthFail++; }
    slowest = Math.max(slowest, Date.now() - t);
    await new Promise((r) => setTimeout(r, 1000));
  }
})();

const t0 = Date.now();
const first = fetch(url, { signal: AbortSignal.timeout(900000) });
await new Promise((r) => setTimeout(r, 1500));
const second = await fetch(url, { signal: AbortSignal.timeout(900000) });
const secondBody = await second.text();
const r = await first;
const body = await r.text();
running = false; await poller;
const secs = Math.round((Date.now() - t0) / 1000);

console.log(`report: ${r.status} ${body.length} bytes in ${secs}s, disposition=${r.headers.get('content-disposition')}`);
console.log(`concurrent report: ${second.status} ${secondBody.slice(0, 90)}`);
console.log(`/diag during report: ${healthOk} ok, ${healthFail} failed, slowest ${slowest} ms, peak rss ${peakRss} MB, peak cgroup ${peakCg || 'n/a'} MB`);

if (expect === 'ok') {
  if (r.status !== 200 || body.length < 10000 || !body.includes('Full chart reading')) problems.push(`report status ${r.status}, ${body.length} bytes`);
} else if (r.status < 500 || !body.startsWith('{')) problems.push(`expected a clean 5xx JSON failure, got ${r.status}`);
if (second.status !== 429) problems.push(`concurrent report should be 429, got ${second.status}`);
if (healthFail > 0) problems.push(`${healthFail} health polls failed during the report`);

const after = await (await fetch(`${BASE}/diag`)).json();
if (after.uptimeSec < before.uptimeSec) problems.push(`server restarted (uptime ${before.uptimeSec}s -> ${after.uptimeSec}s)`);
if (after.reportsRunning !== 0) problems.push(`reportsRunning stuck at ${after.reportsRunning}`);
console.log('diag after:', JSON.stringify({ uptimeSec: after.uptimeSec, reportsRunning: after.reportsRunning, processMB: after.processMB, cgroupPeak: after.cgroup.memoryPeakMB, events: after.cgroup.memoryEvents }));

console.log(problems.length ? `\nPROBLEMS:\n  ${problems.join('\n  ')}` : '\nall report safety checks passed');
process.exit(problems.length ? 1 : 0);
