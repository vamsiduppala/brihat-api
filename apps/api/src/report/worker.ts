// Builds the full report off the main thread. The report is tens of seconds of synchronous
// computation (minutes on a small shared CPU); on the main thread it froze every other request,
// including the host's /health check, which then restarted the server mid-report.
import { parentPort, workerData } from 'node:worker_threads';
import { buildFullReport } from './index.js';

const { birth, opts } = workerData as { birth: never; opts: Record<string, unknown> };
try {
  const html = buildFullReport(birth, {
    ...opts,
    now: typeof opts.now === 'string' ? new Date(opts.now) : undefined,
  } as never);
  parentPort!.postMessage({ ok: true, html });
} catch (e) {
  parentPort!.postMessage({ ok: false, message: e instanceof Error ? e.message : String(e) });
}
