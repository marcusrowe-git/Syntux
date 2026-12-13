# Syntux Portability Update

Two separate workspaces: Software Portability and existing Hardware Architecture.

## Run

Terminal 1:
```bash
cd backend
npm start
```
Set GEMINI_API_KEY in the backend process environment to enable AI reviews. A .env.example is provided as a reference, but this backend does not automatically load .env files.

Terminal 2:
```bash
npm install
cp .env.example .env
npm run dev
```

## What works

`POST /api/portability/analyze` accepts `source_code`, `file_name`, `target_triple` (x86_64-linux-gnu, aarch64-linux-gnu, riscv64-linux-gnu). Language is detected by filename extension. For C/C++, installed Clang attempts to generate a target-specific object file using `-target ... -c`; success does **not** mean a linked executable was generated, nor that the application ran. Cross-target standard headers and libraries may be missing, and compilation can fail. For other languages, compiler status is explicitly `not_supported`, while Gemini may still provide guidance. AI jobs are polled through `GET /api/ai-jobs/:id`.

## Not yet implemented

Automatic AI source rewriting, verified dependencies, executable linking, runtime emulation/testing, universal language conversion, and SiliconCompiler. Do not expose this local-only service to untrusted users; compiler sandboxing, auth, quotas, and persistent jobs are needed for production.
