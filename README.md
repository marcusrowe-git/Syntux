# Syntux.io

**AI-assisted software portability and hardware architecture exploration**

> Project status: Active development — local research prototype, not production-ready.

## Overview

Syntux explores two approaches to software and hardware development: adapting existing software to different CPU architectures and investigating specialized hardware accelerators designed around software operations. The project combines a React interface, Node.js backend, Clang compiler checks, Gemini AI compatibility reviews, and an experimental SiliconCompiler hardware workflow.

## Project objectives

Syntux investigates two complementary workflows:

1. Adapt software to existing processor architectures through compatibility analysis and compilation.
2. Explore specialized digital hardware designed around computational workloads.

The long-term goal is to connect software analysis, hardware synthesis and engineering validation in one interface.

## Current capabilities

| Component | Status |
| --- | --- |
| Software Portability | C/C++ object compilation and AI compatibility guidance |
| Hardware Workspace | C/C++ syntax checks and preliminary source analysis |
| Architecture Explorer | Conceptual area, balanced and performance designs |
| Configuration Studio | Interactive physical dimension and area exploration |
| SiliconCompiler | Standalone ASIC demonstration completed using Docker |
| Hardware API and dashboard | Experimental add-on; integration pending verification |
| Automatic source adaptation, HLS and runtime validation | Planned |

## Technology stack

- React and Vite: browser interface.
- Node.js: local HTTP API and job management.
- Clang: syntax checking and target-specific C/C++ object compilation.
- Gemini: AI-assisted compatibility analysis and recommendations.
- Python and SiliconCompiler: experimental hardware design automation.
- Docker: compatible Linux environment for hardware tools.
- Yosys, OpenROAD and KLayout: synthesis, physical implementation and layout processing.

## Prerequisites

Install Node.js 20 or newer (a current supported LTS version is recommended), npm, Git and Clang. On macOS, Clang is available through the Xcode command-line tools (`xcode-select --install`). A Gemini API key is optional for compiler checks but required for AI reviews. Python and Docker Desktop are needed only for the optional hardware demonstration.

Check the tools:

```bash
node --version
npm --version
clang --version
git --version
```

## Local setup

Once the repository has been published, clone it:

```bash
git clone https://github.com/marcusrowe-git/Syntux.git
cd Syntux
```

If you already have the project, open its root directory instead.

### 1. Start the backend

In terminal 1:

```bash
cd backend
npm install
[ -f .env ] || cp .env.example .env
```

If `.env` already exists, do not overwrite it. Edit `backend/.env` locally:

```dotenv
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```

The model shown is the archived project's default; use a model supported by your Gemini account and the backend API. Never commit your actual API key. Obtain a key through [Google AI Studio](https://aistudio.google.com/apikey).

Start the backend with Node's environment-file support:

```bash
node --env-file=.env server.js
```

The archived `npm start` script does not automatically load `.env`. The backend listens at `http://127.0.0.1:3001` by default.

Verify it from another terminal:

```bash
curl http://127.0.0.1:3001/api/health
```

A response with `ok: true` confirms the HTTP service is running. `ai_configured: true` indicates a key is present, not that a Gemini request has succeeded. The archived SiliconCompiler health flag is hardcoded false.

### 2. Start the frontend

In terminal 2, from the project root:

```bash
npm install
[ -f .env ] || cp .env.example .env
npm run dev
```

Do not overwrite an existing `.env`. The frontend environment should contain:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:3001
```

Open http://localhost:5173 in your browser (or the URL printed by Vite). Keep both terminals running. Press Ctrl+C in each terminal to stop the services.

## How to use Syntux

### Software Portability

Open the portability workspace, enter or upload source code with its correct filename extension, choose a destination CPU, and select **Analyze CPU compatibility**.

Try `example.c`:

```c
int add(int a, int b) {
    return a + b;
}
```

Available targets: x86-64 Linux (`x86_64-linux-gnu`), ARM64 Linux (`aarch64-linux-gnu`), and RISC-V Linux (`riscv64-linux-gnu`). Clang attempts to compile supported C/C++ code into a target-specific object file. Gemini provides compatibility recommendations when configured. Other recognized languages receive guidance only, not cross-compilation. Missing target headers or libraries can cause compilation to fail. Object compilation does not establish executable or runtime compatibility.

### Hardware Workspace

Enter or upload C/C++ source code, choose a hardware target (AMD Xilinx FPGA, Intel FPGA, generic FPGA or ASIC), select an area, balanced or performance objective, and run source analysis.

Example computational kernel:

```cpp
#include <stdint.h>
void calculate_positions(const int32_t input[100], int32_t output[100]) {
    for (int i = 0; i < 100; i++) {
        output[i] = input[i] * 5 + 10;
    }
}
```

The workspace checks source syntax and explores potential hardware implementation. It does not currently synthesize C/C++ into a circuit or produce measured resource utilization.

### Architecture Explorer and Configuration Studio

Compare conceptual area, balanced and performance architectures. Compute units perform calculations, buffers store data temporarily, and controllers coordinate execution. Adjust proposed chip length and width to explore geometric area. These visualizations are conceptual; changing the controls does not currently change a synthesized physical layout. FPGA dimensions are fixed by the selected device.

## System architecture

```mermaid
flowchart TD
    A[React frontend] --> B[Node.js API]
    B --> C[Clang compiler]
    B --> D[Gemini AI]
    B -. Planned integration .-> E[Python worker]
    E -.-> F[SiliconCompiler]
    F --> G[Docker hardware tools]
    G --> H[Yosys synthesis]
    G --> I[OpenROAD physical design]
    G --> J[KLayout layout processing]
```

The hardware flow has been demonstrated independently; the dashed connections are not verified website functionality.

## Optional: SiliconCompiler demonstration

This test runs independently of the website. On macOS, install and start [Docker Desktop](https://www.docker.com/products/docker-desktop/). From `backend/`:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install siliconcompiler==0.39.1
python -c "import siliconcompiler; print(siliconcompiler.__version__)"
docker run hello-world
python -m siliconcompiler.demos.asic_demo -scheduler docker
```

The version above was used during development. The demo downloads required tools and technology data and may take several minutes. On Apple Silicon, x86 emulation can cause OpenROAD threading errors; using Apple Virtualization Framework with Rosetta enabled may help where available.

The Heartbeat demonstration produced a physical layout using the SkyWater 130 nm PDK, with reported design area **914.458 µm²** and estimated maximum frequency **228.570 MHz**. These are demonstration-specific results, not results for arbitrary uploaded code or a fabricated chip.

The experimental `siliconcompiler.js` and `silicon_worker.py` add-on is not yet a verified end-to-end website feature. Its original worker runs locally rather than configuring Docker, and metrics/layout delivery still needs implementation.

## Project structure

```text
Syntux/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── backend/
│   ├── server.js
│   ├── server.test.js
│   ├── package.json
│   ├── .env.example
│   ├── siliconcompiler.js  # experimental add-on, if copied
│   └── silicon_worker.py   # experimental add-on, if copied
├── index.html
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Current API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service status |
| POST | `/api/portability/analyze` | CPU compatibility analysis |
| POST | `/api/analyze` | Hardware source review |
| GET | `/api/ai-jobs/:id` | Poll AI review jobs |

## Testing and troubleshooting

Run backend tests with `cd backend && npm test` from the root. Run `npm run build` from the root to check the frontend build. If the UI cannot connect, verify the backend is running and the frontend API URL is correct. If Gemini fails, verify the key and model configuration without sharing the key. If Docker is not found on macOS, check Docker Desktop's CLI installation/PATH settings.

## Roadmap

- Connect the Docker-based SiliconCompiler flow to Node.js and accept custom Verilog designs.
- Extract actual area, timing, utilization and layout artifacts into the frontend.
- Integrate HLS for supported C/C++ kernels and verify generated RTL.
- Implement source adaptation, executable linking and runtime testing for software portability.
- Add authentication, compiler isolation, job limits and persistent storage before public deployment.

## Contributing and repository hygiene

Keep `package.json` and `package-lock.json` in Git so dependencies can be restored with npm. Do not commit `node_modules/`, `.venv/`, private `.env` files or generated hardware builds. Before pushing, inspect `git status` and `git ls-files`. A `.gitignore` does not automatically remove files already tracked by Git.

## Security and licensing

This is a local development prototype. Do not expose the API to untrusted users or upload confidential source code to external AI services without permission. Keep credentials in local environment files. Third-party tools retain their own licenses. No project license is asserted here; the repository owner should select one before granting reuse rights.
