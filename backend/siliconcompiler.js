import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const worker = fileURLToPath(new URL('./silicon_worker.py', import.meta.url));
const jobs = new Map();
const MAX_JOBS = 2;
const MAX_RTL = 128 * 1024;
const MAX_SDC = 32 * 1024;
const MAX_RUNTIME = 15 * 60 * 1000;
const allowed = /^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/;

function startHardwareJob(body) {
  const { verilog, sdc, top_module, remote = false } = body ?? {};
  if (typeof verilog !== 'string' || !verilog.trim() || Buffer.byteLength(verilog) > MAX_RTL)
    throw Object.assign(new Error('verilog must be a nonempty string of at most 128 KiB.'), { status: 400 });
  if (typeof sdc !== 'string' || !sdc.trim() || Buffer.byteLength(sdc) > MAX_SDC)
    throw Object.assign(new Error('sdc must be a nonempty string of at most 32 KiB.'), { status: 400 });
  if (typeof top_module !== 'string' || !allowed.test(top_module))
    throw Object.assign(new Error('Invalid top_module name.'), { status: 400 });
  if (remote !== false) throw Object.assign(new Error('Remote execution disabled until authenticated remote service is configured.'), { status: 400 });
  const active = [...jobs.values()].filter(j => j.status === 'running').length;
  if (active >= MAX_JOBS) throw Object.assign(new Error('Hardware worker is busy. Try again later.'), { status: 429 });
  const id = crypto.randomUUID();
  jobs.set(id, { id, status: 'running', created_at: new Date().toISOString() });
  void execute(id, { verilog, sdc, top_module });
  return { id, status: 'running' };
}

async function execute(id, data) {
  let dir;
  let child;
  let timer;
  let timedOut = false;
  try {
    dir = await mkdtemp(path.join(os.tmpdir(), 'syntux-sc-'));
    await writeFile(path.join(dir, 'design.v'), data.verilog, { mode: 0o600 });
    await writeFile(path.join(dir, 'constraints.sdc'), data.sdc, { mode: 0o600 });
    await writeFile(path.join(dir, 'input.json'), JSON.stringify({ top_module: data.top_module }), { mode: 0o600 });
    const result = await new Promise((resolve, reject) => {
      child = spawn(process.env.SYNTUX_PYTHON || 'python3', [worker, dir], {
        cwd: dir,
        env: { ...process.env, PYTHONUNBUFFERED: '1' },
        stdio: ['ignore', 'ignore', 'pipe']
      });
      let stderr = '';
      timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, MAX_RUNTIME);
      child.stderr.on('data', b => { stderr = (stderr + b.toString()).slice(-4000); });
      child.on('error', reject);
      child.on('close', code => resolve({ code, stderr }));
    });
    let report;
    try { report = JSON.parse(await readFile(path.join(dir, 'result.json'), 'utf8')); }
    catch { report = { status: 'failed', error: result.stderr || `Worker exited with code ${result.code}` }; }
    if (timedOut) report = { status: 'failed', error: 'SiliconCompiler job exceeded 15-minute limit.' };
    jobs.set(id, { ...jobs.get(id), ...report, finished_at: new Date().toISOString() });
  } catch (e) {
    jobs.set(id, { ...jobs.get(id), status: 'failed', error: e.message, finished_at: new Date().toISOString() });
  } finally {
    clearTimeout(timer);
    if (dir) await rm(dir, { recursive: true, force: true }).catch(() => {});
    setTimeout(() => jobs.delete(id), 60 * 60 * 1000).unref?.();
  }
}

function getHardwareJob(id) { return jobs.get(id) ?? null; }
export { startHardwareJob, getHardwareJob };
