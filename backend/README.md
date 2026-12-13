# Syntux SiliconCompiler add-on (Node.js + Python)

This is an **add-on** to your EXISTING Gemini-enabled `backend/server.js`; do not replace it with an older backend snapshot.

## Install

Copy `siliconcompiler.js` and `silicon_worker.py` into `backend/`.

On macOS, from `backend/`:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install siliconcompiler
python -c 'import siliconcompiler; print("SiliconCompiler installed")'
```

Install any additional EDA tools required by the chosen SkyWater demo flow. Python package installation alone may not be sufficient. The flow may take minutes and significant compute resources. Configure `SYNTUX_PYTHON` to the absolute path of `backend/.venv/bin/python` if your Node process does not use that environment.

## Patch the existing server.js

At top level, alongside other imports:

```js
import { startHardwareJob, getHardwareJob } from './siliconcompiler.js';
```

Inside the EXISTING `http.createServer(async (req, res) => { ... })` callback, **before** the final 404 handler, insert:

```js
if (req.method === 'POST' && req.url === '/api/hardware/jobs') {
  if (!(req.headers['content-type'] || '').startsWith('application/json'))
    return json(res, 415, { error: 'Content-Type must be application/json.' });
  try {
    const body = await readJson(req); // reuse your existing JSON reader
    return json(res, 202, startHardwareJob(body));
  } catch (err) {
    return json(res, err.status || 400, { error: err.message });
  }
}
const jobMatch = req.method === 'GET' && /^\/api\/hardware\/jobs\/([a-f0-9-]{36})$/.exec(req.url || '');
if (jobMatch) {
  const job = getHardwareJob(jobMatch[1]);
  return job ? json(res, 200, job) : json(res, 404, { error: 'Unknown or expired job.' });
}
```

This reuses your existing `json()` and `readJson()` functions and leaves Gemini and `/api/analyze` unchanged.

## Test

`POST /api/hardware/jobs` with JSON containing `verilog`, `sdc`, `top_module`, then poll `GET /api/hardware/jobs/{id}`. Example:

```sh
curl -s http://127.0.0.1:3001/api/hardware/jobs -H 'Content-Type: application/json' -d '{"top_module":"heartbeat","verilog":"module heartbeat(input clk, output reg led); always @(posedge clk) led <= ~led; endmodule","sdc":"create_clock -name clk -period 20 [get_ports clk]"}'
```

The endpoint returns `202` and a job ID immediately. A completed job indicates the flow finished, **not** that C++ source was converted to RTL. Current API accepts **Verilog + SDC**, not C/C++. Results currently return success/failure and leave `metrics` null; no fabricated utilization numbers. Full reports are not yet exposed. Local prototype only: before deploying publicly, add authentication, stronger sandbox isolation, persistent job storage, report extraction, and controls against abuse.
