import React, { useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDown, ArrowRight, ArrowUpRight, Box, BrainCircuit,
  Check, ChevronLeft, ChevronRight, Cpu, FileCode2, Gauge, Layers3,
  MemoryStick, Menu, Microchip, MousePointer2, Network, Plus, RotateCcw,
  ScanSearch, Settings2, ShieldCheck, SlidersHorizontal, Sparkles,
  Upload, Workflow, X, Zap
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3001";

const starterCode = `#include <stdint.h>

void calculate_positions(
    const int32_t input[100],
    int32_t output[100]
) {
    for (int i = 0; i < 100; i++) {
        output[i] = input[i] * 5 + 10;
    }
}`;

const architectures = [
  {
    id: "area",
    name: "Area optimized",
    short: "Compact",
    description: "Reuse a small number of compute units to reduce hardware footprint.",
    units: 1,
    stages: 2,
    memory: "Shared buffers",
    priority: "Lowest estimated area"
  },
  {
    id: "balanced",
    name: "Balanced",
    short: "Balanced",
    description: "Balance compute parallelism, memory movement and implementation cost.",
    units: 2,
    stages: 2,
    memory: "Input + output buffers",
    priority: "Balanced area / throughput"
  },
  {
    id: "performance",
    name: "Performance optimized",
    short: "Throughput",
    description: "Use more parallel compute resources to target higher throughput.",
    units: 4,
    stages: 3,
    memory: "Banked buffers",
    priority: "Highest potential throughput"
  }
];

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark"><Cpu size={19} strokeWidth={2.2} /></div>
      <span>SYNTUX<span className="brand-dot">.</span>IO</span>
    </div>
  );
}

function SectionLabel({ children, right }) {
  return (
    <div className="section-label">
      <span>{children}</span>
      {right && <span className="section-right">{right}</span>}
    </div>
  );
}

function ChipArtwork({ variant = "balanced" }) {
  const count = variant === "performance" ? 16 : variant === "area" ? 8 : 12;
  return (
    <div className={`chip-art chip-${variant}`} aria-label="Illustrative accelerator chip artwork">
      <div className="chip-glow" />
      <div className="chip-board">
        <div className="chip-pins top-pins">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <div className="chip-pins bottom-pins">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        <div className="chip-pins left-pins">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
        <div className="chip-pins right-pins">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
        <div className="chip-core">
          <div className="core-grid">
            {Array.from({ length: count }, (_, i) => <span key={i} />)}
          </div>
          <div className="core-wordmark">SYNTUX</div>
          <div className="core-sub">ACCELERATOR · {variant.toUpperCase()}</div>
        </div>
      </div>
      <div className="chip-caption">ARCHITECTURE PREVIEW / NOT A PHYSICAL CHIP DESIGN</div>
    </div>
  );
}

function ArchitectureDiagram({ units = 2 }) {
  return (
    <div className="diagram">
      <div className="diagram-node host-node">
        <div className="node-icon"><Cpu size={17} /></div>
        <div><b>Host processor</b><small>Existing embedded system</small></div>
      </div>
      <div className="diagram-connector"><span /></div>
      <div className="diagram-node interface-node">
        <Network size={17} />
        <div><b>Host interface</b><small>Control + data transfer</small></div>
      </div>
      <div className="diagram-connector"><span /></div>
      <div className="diagram-split">
        <div className="diagram-node small-node">
          <MemoryStick size={17} />
          <div><b>Input buffer</b><small>Data staging</small></div>
        </div>
        <div className="diagram-node small-node">
          <Settings2 size={17} />
          <div><b>Controller</b><small>Scheduling + control</small></div>
        </div>
      </div>
      <div className="diagram-connector"><span /></div>
      <div className="compute-row">
        {Array.from({ length: units }, (_, i) => (
          <div className="compute-unit" key={i}>
            <Zap size={17} />
            <b>Compute {i + 1}</b>
            <small>Arithmetic unit</small>
          </div>
        ))}
      </div>
      <div className="diagram-connector"><span /></div>
      <div className="diagram-node output-node">
        <Layers3 size={17} />
        <div><b>Output buffer</b><small>Result staging</small></div>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value, detail }) {
  return (
    <div className="metric-card">
      <div className="metric-top"><span className="metric-icon"><Icon size={16} /></span><span>{label}</span></div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

export default function App() {
  const [portCode, setPortCode] = useState('int add(int a, int b) { return a + b; }');
  const [portFile, setPortFile] = useState('example.c');
  const [portTarget, setPortTarget] = useState('aarch64-linux-gnu');
  const [portResult, setPortResult] = useState(null);
  const [portError, setPortError] = useState('');
  const [portBusy, setPortBusy] = useState(false);
  const [code, setCode] = useState(starterCode);
  const [fileName, setFileName] = useState("robot_arm_kernel.cpp");
  const [target, setTarget] = useState("xilinx");
  const [optimization, setOptimization] = useState("balanced");
  const [selectedArch, setSelectedArch] = useState(1);
  const [length, setLength] = useState(20);
  const [width, setWidth] = useState(15);
  const [activeTab, setActiveTab] = useState("overview");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [carouselIndex, setCarouselIndex] = useState(1);
  const [mobileMenu, setMobileMenu] = useState(false);
  const fileRef = useRef(null);
  const pollController = useRef(null);

  const chosen = architectures[selectedArch];
  const hasResult = Boolean(analysis);

  const currentMetrics = useMemo(() => {
    if (analysis?.resources) return analysis.resources;
    const scale = chosen.units;
    return {
      logic: "Awaiting synthesis",
      registers: "Awaiting analysis",
      memory: "Awaiting analysis",
      dsp: "Awaiting mapping"
    };
  }, [analysis, chosen]);

  async function analyzePortability() {
    setPortBusy(true); setPortError(''); setPortResult(null);
    try {
      const response = await fetch(`${API_BASE.replace(/\/$/, '')}/api/portability/analyze`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_code: portCode, file_name: portFile, target_triple: portTarget })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
      setPortResult(data);
      if (data.ai_job_id) {
        for (let i = 0; i < 50; i++) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          const poll = await fetch(`${API_BASE.replace(/\/$/, '')}/api/ai-jobs/${data.ai_job_id}`);
          if (!poll.ok) throw new Error('Could not retrieve Gemini job.');
          const job = await poll.json();
          if (job.status !== 'running') {
            setPortResult(previous => previous?.ai_job_id === data.ai_job_id ? { ...previous, ai_review: job.result } : previous);
            return;
          }
        }
        setPortResult(previous => previous?.ai_job_id === data.ai_job_id ? { ...previous, ai_review: { status: 'timeout', details: 'AI status polling reached its time limit.' } } : previous);
      }
    } catch (err) { setPortError(err.message); }
    finally { setPortBusy(false); }
  }

  function handleFile(file) {
    if (!file) return;
    const allowed = /\.(c|cc|cpp|cxx|h|hpp)$/i.test(file.name);
    if (!allowed) {
      setError("Please upload a C/C++ source or header file (.c, .cpp, .h, .hpp).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCode(String(reader.result || ""));
      setFileName(file.name);
      setError("");
      setAnalysis(null);
    };
    reader.onerror = () => setError("The selected file could not be read.");
    reader.readAsText(file);
  }

  async function runAnalysis() {
    if (!code.trim()) {
      setError("Paste or upload a source-code function before analyzing.");
      return;
    }
    setError("");
    pollController.current?.abort();
    pollController.current = new AbortController();
    setAnalyzing(true);
    setAnalysis(null);

    if (!API_BASE) {
      // The frontend intentionally does not invent hardware estimates.
      // Configure VITE_API_BASE_URL and implement POST /api/analyze in the backend.
      await new Promise(resolve => setTimeout(resolve, 700));
      setAnalysis({
        mode: "preview",
        message: "Frontend preview only. Connect the Syntux analysis API to calculate real estimates.",
        candidate: "Analysis not connected",
        summary: "Your source is ready for the backend analysis pipeline.",
        operations: "Not calculated",
        resources: null
      });
      setActiveTab("overview");
      setAnalyzing(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE.replace(/\/$/, "")}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_code: code,
          file_name: fileName,
          target,
          optimization,
          dimensions_mm: { length, width }
        })
      });
      if (!response.ok) {
        const body = await response.text();
        throw new Error(body || `Analysis request failed (${response.status}).`);
      }
      const result = await response.json();
      setAnalysis({ ...result, mode: "api" });
      setActiveTab("overview");
      // Clang is displayed immediately. Gemini is retrieved separately.
      if (result.ai_job_id) {
        const controller = pollController.current;
        void (async () => {
          for (let i = 0; i < 50 && !controller.signal.aborted; i++) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            if (controller.signal.aborted) return;
            try {
              const poll = await fetch(`${API_BASE.replace(/\/$/, "")}/api/ai-jobs/${result.ai_job_id}`, { signal: controller.signal });
              if (!poll.ok) throw new Error(`AI job status ${poll.status}`);
              const job = await poll.json();
              if (job.status !== "running") {
                setAnalysis(previous => previous?.ai_job_id === result.ai_job_id ? { ...previous, ai_review: job.result } : previous);
                return;
              }
            } catch (err) {
              if (!controller.signal.aborted) setAnalysis(previous => previous?.ai_job_id === result.ai_job_id ? { ...previous, ai_review: { status: "failed", details: err.message } } : previous);
              return;
            }
          }
        })();
      }
    } catch (err) {
      setError(`Could not complete analysis: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  }

  function changeArchitecture(index) {
    setSelectedArch(index);
    setOptimization(architectures[index].id);
    setCarouselIndex(index);
  }

  function cycleCarousel(direction) {
    const next = (carouselIndex + direction + architectures.length) % architectures.length;
    setCarouselIndex(next);
    changeArchitecture(next);
  }

  const resultTitle = analysis?.candidate || "No analysis generated";
  const resultSummary = analysis?.summary || "Upload a supported function and run an analysis to populate this workspace.";

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand-link" href="#home" aria-label="Syntux home"><Logo /></a>
        <nav className={mobileMenu ? "nav-links nav-open" : "nav-links"}>
          <a href="#portability" onClick={() => setMobileMenu(false)}>Portability</a><a href="#workspace" onClick={() => setMobileMenu(false)}>Hardware</a>
          <a href="#architecture" onClick={() => setMobileMenu(false)}>Architecture</a>
          <a href="#applications" onClick={() => setMobileMenu(false)}>Applications</a>
        </nav>
        <div className="top-actions">
          <span className="system-status"><i /> Prototype workspace</span>
          <button className="icon-button mobile-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">
            {mobileMenu ? <X size={19} /> : <Menu size={19} />}
          </button>
          <a className="top-cta" href="#workspace">Open workspace <ArrowUpRight size={15} /></a>
        </div>
      </header>

      <main id="home">
        <section className="hero section-wrap">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> AI-ASSISTED HARDWARE ARCHITECTURE</div>
            <h1>Software in.<br /><span>Hardware intelligence out.</span></h1>
            <p className="hero-text">
              Identify acceleration opportunities in existing code. Explore proposed architectures
              and understand the hardware resources behind them.
            </p>
            <div className="hero-buttons">
              <a href="#portability" className="primary-button">Analyze source code <ArrowRight size={17} /></a>
              <a href="#how-it-works" className="secondary-button">Explore the workflow</a>
            </div>
            <div className="hero-proof">
              <span><Check size={14} /> Resource-aware proposals</span>
              <span><Check size={14} /> Architecture alternatives</span>
              <span><Check size={14} /> Assumption transparency</span>
            </div>
          </div>

        </section>

        <section className="stats-strip section-wrap">
          <div><strong>01</strong><span>Analyze software</span></div>
          <div><strong>02</strong><span>Estimate resources</span></div>
          <div><strong>03</strong><span>Generate architecture</span></div>
          <div><strong>04</strong><span>Compare alternatives</span></div>
        </section>

        <section className="workspace-section section-wrap" id="portability">
          <div className="section-heading"><div>
            <div className="eyebrow"><span className="eyebrow-line" /> SOFTWARE PORTABILITY</div>
            <h2>Adapt code for <span>another CPU.</span></h2>
            <p>Analyze supported source languages, check a destination architecture, and receive Gemini compatibility guidance. Object compilation does not prove that an application runs.</p>
          </div></div>
          <div className="workspace-grid">
            <div className="panel source-panel">
              <div className="panel-title"><FileCode2 size={17} /> Source code and destination</div>
              <div className="input-options" style={{marginTop:16}}>
                <label><span>Source filename and language</span><input value={portFile} onChange={e => setPortFile(e.target.value)} placeholder="example.c" style={{padding:10,background:'#0c131d',color:'#d6e0ed',border:'1px solid #334155',borderRadius:5}} /></label>
                <label><span>Destination CPU and OS</span><select value={portTarget} onChange={e => setPortTarget(e.target.value)}>
                  <option value="aarch64-linux-gnu">ARM64 Linux</option>
                  <option value="x86_64-linux-gnu">x86-64 Linux</option>
                  <option value="riscv64-linux-gnu">RISC-V 64 Linux</option>
                </select></label>
              </div>
              <div className="file-row"><span className="file-pill">C, C++, Rust, Python, Java, JS, TS, Go, C#, Ruby, Swift</span>
                <label className="upload-button">Upload source<input type="file" hidden onChange={async e => { const file=e.target.files?.[0]; if(file){setPortFile(file.name);setPortCode(await file.text());} }} /></label>
              </div>
              <textarea className="code-editor" value={portCode} onChange={e=>setPortCode(e.target.value)} aria-label="Portability source code" spellCheck="false" />
              {portError && <div className="error-message">{portError}</div>}
              <button className="analyze-button" disabled={portBusy} onClick={analyzePortability}>{portBusy ? 'Analyzing portability...' : 'Analyze CPU compatibility'}</button>
              <p className="privacy-note">Local prototype only. Submitted code is sent to the backend and to Gemini if configured. Do not upload secrets.</p>
            </div>
            <div className="panel results-panel">
              <div className="panel-title"><Gauge size={17} /> Portability results</div>
              {portResult ? <div className="resource-content">
                <div className="resource-line"><span>Detected language</span><b>{portResult.language}</b></div>
                <div className="resource-line"><span>CPU target</span><b>{portResult.target_triple}</b></div>
                <div className="resource-line"><span>Object compilation</span><b>{portResult.compile?.status}</b></div>
                <div className="notice-box">{portResult.compile?.details}</div>
                <div className="notice-box">Executable generated: No. Runtime tested: No. Source automatically adapted: No.</div>
                <h3 style={{marginTop:20}}>Gemini compatibility review</h3>
                <div className="api-response"><pre style={{maxHeight:300,whiteSpace:'pre-wrap'}}>{portResult.ai_review?.text || portResult.ai_review?.details || 'AI review is running...'}</pre></div>
              </div> : <div className="result-content"><p>Submit a program to inspect target compilation and compatibility guidance.</p></div>}
            </div>
          </div>
        </section>

        <section className="workspace-section section-wrap" id="workspace">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> THE SYNTUX WORKSPACE</div>
              <h2>Start with your <span>source code.</span></h2>
              <p>Provide a computational kernel and select the target assumptions for architecture exploration.</p>
            </div>
            <div className="workspace-tag"><span className="live-dot" /> Interactive prototype</div>
          </div>

          <div className="workspace-grid">
            <div className="panel source-panel">
              <div className="panel-header">
                <div className="panel-title"><FileCode2 size={17} /><span>Source input</span></div>
                <button className="text-button" onClick={() => { setCode(starterCode); setFileName("robot_arm_kernel.cpp"); setAnalysis(null); setError(""); }}>
                  <RotateCcw size={13} /> Reset example
                </button>
              </div>
              <div className="file-row">
                <div className="file-pill"><FileCode2 size={14} /> {fileName}</div>
                <button className="upload-button" onClick={() => fileRef.current?.click()}><Upload size={14} /> Upload file</button>
                <input ref={fileRef} type="file" accept=".c,.cc,.cpp,.cxx,.h,.hpp" hidden onChange={e => handleFile(e.target.files?.[0])} />
              </div>
              <textarea
                className="code-editor"
                spellCheck="false"
                value={code}
                onChange={e => { setCode(e.target.value); setAnalysis(null); }}
                aria-label="Source code input"
              />
              <div className="editor-footer"><span>Supported input: C / C++ source</span><span>{code.length.toLocaleString()} characters</span></div>
              <div className="input-options">
                <label>
                  <span>Target platform</span>
                  <select value={target} onChange={e => setTarget(e.target.value)}>
                    <option value="xilinx">AMD Xilinx FPGA (device to be selected)</option>
                    <option value="intel">Intel FPGA (device to be selected)</option>
                    <option value="generic">Generic FPGA estimate</option>
                    <option value="asic">ASIC architecture exploration</option>
                  </select>
                </label>
                <label>
                  <span>Optimization objective</span>
                  <select value={optimization} onChange={e => { setOptimization(e.target.value); const idx = architectures.findIndex(a => a.id === e.target.value); if (idx >= 0) setSelectedArch(idx); }}>
                    <option value="area">Minimize area</option>
                    <option value="balanced">Balanced</option>
                    <option value="performance">Maximize throughput</option>
                  </select>
                </label>
              </div>
              {error && <div className="error-message"><X size={15} /> {error}</div>}
              <button className="analyze-button" onClick={runAnalysis} disabled={analyzing}>
                {analyzing ? <><span className="spinner" /> Preparing analysis...</> : <><ScanSearch size={17} /> Analyze source code <ArrowRight size={16} /></>}
              </button>
              <p className="privacy-note"><ShieldCheck size={13} /> When connected, your code is sent to the local Syntux backend for a syntax check. Do not upload sensitive code to an untrusted server.</p>
            </div>

            <div className="panel results-panel">
              <div className="panel-header">
                <div className="panel-title"><Gauge size={17} /><span>Analysis workspace</span></div>
                <span className={`result-state ${hasResult ? "state-ready" : ""}`}><i /> {hasResult ? "Result available" : "Awaiting input"}</span>
              </div>
              <div className="result-tabs">
                {["overview", "resources", "assumptions"].map(tab => (
                  <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>{tab}</button>
                ))}
              </div>
              {activeTab === "overview" && (
                <div className="result-content">
                  <div className="result-empty-icon"><BrainCircuit size={24} /></div>
                  <div className="result-kicker">{hasResult ? (analysis.mode === "api" ? "BACKEND RESPONSE" : "FRONTEND PREVIEW") : "READY FOR ANALYSIS"}</div>
                  <h3>{resultTitle}</h3>
                  <p>{resultSummary}</p>
                  {analysis?.mode === "preview" && <div className="notice-box"><Sparkles size={15} /> {analysis.message}</div>}
                  {analysis?.mode === "api" && (
                    <div className="api-response">
                      <span><Check size={14} /> Connected analysis response received</span>
                      <pre>{JSON.stringify(analysis, null, 2)}</pre>
                    </div>
                  )}
                  <div className="overview-mini-grid">
                    <div><small>Source</small><b>{fileName}</b></div>
                    <div><small>Target</small><b>{target.toUpperCase()}</b></div>
                  </div>
                </div>
              )}
              {activeTab === "resources" && (
                <div className="resource-content">
                  <div className="resource-intro"><b>Hardware resource estimates</b><span>Values require backend analysis and a defined target.</span></div>
                  <div className="resource-line"><span>Logic / LUTs</span><b>{currentMetrics.logic}</b></div>
                  <div className="resource-line"><span>Registers / FFs</span><b>{currentMetrics.registers}</b></div>
                  <div className="resource-line"><span>Memory blocks</span><b>{currentMetrics.memory}</b></div>
                  <div className="resource-line"><span>DSP blocks</span><b>{currentMetrics.dsp}</b></div>
                  <div className="notice-box"><Activity size={15} /> Estimates should be calibrated against synthesis reports before being treated as engineering specifications.</div>
                </div>
              )}
              {activeTab === "assumptions" && (
                <div className="resource-content">
                  <div className="resource-intro"><b>Analysis assumptions</b><span>Make uncertainty visible to developers.</span></div>
                  <div className="assumption-item"><Check size={14} /><span>Only the selected computational kernel is considered for acceleration.</span></div>
                  <div className="assumption-item"><Check size={14} /><span>Host processor, external memory and system integration are outside the accelerator estimate unless specified.</span></div>
                  <div className="assumption-item"><Check size={14} /><span>Clock, device family, interface and data-width constraints affect resource estimates.</span></div>
                  <div className="assumption-item"><Check size={14} /><span>AI recommendations are proposals, not verified hardware implementations.</span></div>
                </div>
              )}
              <div className="results-footer"><span><ShieldCheck size={13} /> No fabricated hardware figures</span><span>SYNTUX ENGINE / 0.1</span></div>
            </div>
          </div>
        </section>

        <section className="architecture-section section-wrap" id="architecture">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> ARCHITECTURE EXPLORER</div>
              <h2>Explore the <span>design space.</span></h2>
              <p>Compare candidate accelerator architectures and adjust the proposed configuration.</p>
            </div>
          </div>
          <div className="architecture-layout">
            <div className="architecture-selector panel">
              <div className="panel-header">
                <div className="panel-title"><Layers3 size={17} /><span>Architecture options</span></div>
                <span className="tiny-counter">0{selectedArch + 1} / 03</span>
              </div>
              <div className="carousel-stage">
                <button className="carousel-arrow left" onClick={() => cycleCarousel(-1)} aria-label="Previous architecture"><ChevronLeft size={18} /></button>
                <div className="carousel-wheel">
                  {architectures.map((item, i) => {
                    const offset = i - carouselIndex;
                    return (
                      <button
                        key={item.id}
                        className={`architecture-card ${i === selectedArch ? "selected" : ""}`}
                        style={{ "--offset": offset, "--distance": Math.abs(offset) }}
                        onClick={() => changeArchitecture(i)}
                        onMouseEnter={() => setCarouselIndex(i)}
                      >
                        <div className="arch-card-art"><ChipArtwork variant={item.id} /></div>
                        <span className="arch-index">ARCH 0{i + 1}</span>
                        <b>{item.name}</b>
                        <small>{item.description}</small>
                        {i === selectedArch && <span className="selected-label"><Check size={12} /> Selected</span>}
                      </button>
                    );
                  })}
                </div>
                <button className="carousel-arrow right" onClick={() => cycleCarousel(1)} aria-label="Next architecture"><ChevronRight size={18} /></button>
              </div>
              <div className="carousel-dots">
                {architectures.map((a, i) => <button key={a.id} className={i === selectedArch ? "active" : ""} onClick={() => changeArchitecture(i)} aria-label={`Select ${a.name}`} />)}
              </div>
            </div>
            <div className="architecture-detail panel">
              <div className="panel-header">
                <div className="panel-title"><Workflow size={17} /><span>Proposed block architecture</span></div>
                <span className="proposal-label">PROPOSAL</span>
              </div>
              <div className="architecture-summary">
                <div><span>Selected strategy</span><h3>{chosen.name}</h3><p>{chosen.description}</p></div>
                <div className="unit-count"><strong>{chosen.units}</strong><small>compute units</small></div>
              </div>
              <ArchitectureDiagram units={chosen.units} />
              <div className="architecture-facts">
                <div><small>Pipeline stages</small><b>{chosen.stages}</b></div>
                <div><small>Memory strategy</small><b>{chosen.memory}</b></div>
                <div><small>Design priority</small><b>{chosen.priority}</b></div>
              </div>
            </div>
          </div>
        </section>

        <section className="customize-section section-wrap">
          <div className="customize-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> CONFIGURATION STUDIO</div>
            <h2>Shape your <span>architecture.</span></h2>
            <p>Explore physical dimensions and architecture parameters. Dimensions shown here are visual inputs only; physical feasibility requires a technology-specific implementation flow.</p>
            <div className="dimension-control">
              <div className="control-heading"><label htmlFor="length">Chip length</label><strong>{length.toFixed(1)} <small>mm</small></strong></div>
              <input id="length" type="range" min="5" max="50" step="0.5" value={length} onChange={e => setLength(Number(e.target.value))} />
              <div className="range-labels"><span>5 mm</span><span>50 mm</span></div>
            </div>
            <div className="dimension-control">
              <div className="control-heading"><label htmlFor="width">Chip width</label><strong>{width.toFixed(1)} <small>mm</small></strong></div>
              <input id="width" type="range" min="5" max="50" step="0.5" value={width} onChange={e => setWidth(Number(e.target.value))} />
              <div className="range-labels"><span>5 mm</span><span>50 mm</span></div>
            </div>
            <button className="secondary-button compact" onClick={() => { setLength(20); setWidth(15); }}><RotateCcw size={14} /> Reset dimensions</button>
          </div>
          <div className="dimension-preview panel">
            <div className="panel-header"><div className="panel-title"><SlidersHorizontal size={17} /><span>Physical preview</span></div><span className="proposal-label">NOT TO SCALE</span></div>
            <div className="dimension-stage">
              <div className="dimension-chip" style={{ width: `${Math.max(42, length * 5.2)}%`, aspectRatio: `${length}/${width}` }}>
                <div className="dimension-chip-inner"><Microchip size={31} /><b>SYNTUX</b><small>ACCELERATOR</small></div>
              </div>
              <div className="dimension-label length-label">{length.toFixed(1)} mm</div>
              <div className="dimension-label width-label">{width.toFixed(1)} mm</div>
            </div>
            <div className="dimension-readout">
              <div><small>Length</small><b>{length.toFixed(1)} mm</b></div>
              <div><small>Width</small><b>{width.toFixed(1)} mm</b></div>
              <div><small>Preview area</small><b>{(length * width).toFixed(1)} mm²</b></div>
            </div>
            <div className="notice-box"><ShieldCheck size={15} /> Changing dimensions does not automatically resize or validate a silicon layout.</div>
          </div>
        </section>

        <section className="how-section section-wrap" id="how-it-works">
          <div className="section-heading centered-heading">
            <div className="eyebrow"><span className="eyebrow-line" /> THE PROCESS</div>
            <h2>From source to <span>architecture.</span></h2>
            <p>A transparent engineering workflow, with AI assisting analysis rather than inventing specifications.</p>
          </div>
          <div className="process-grid">
            <div className="process-card"><div className="process-number">01</div><FileCode2 size={22} /><h3>Analyze</h3><p>Extract operations, data types, loops, dependencies and candidate kernels.</p></div>
            <div className="process-card"><div className="process-number">02</div><BrainCircuit size={22} /><h3>Interpret</h3><p>Use AI to explain opportunities and recommend possible hardware mappings.</p></div>
            <div className="process-card"><div className="process-number">03</div><Gauge size={22} /><h3>Estimate</h3><p>Apply explicit cost models for logic, storage, memory and performance.</p></div>
            <div className="process-card"><div className="process-number">04</div><Workflow size={22} /><h3>Architect</h3><p>Generate component diagrams and compare area/performance tradeoffs.</p></div>
          </div>
        </section>

        <section className="applications-section section-wrap" id="applications">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> APPLICATION AREAS</div>
              <h2>Built for <span>embedded innovation.</span></h2>
              <p>Illustrative application categories where dedicated accelerators may be useful.</p>
            </div>
          </div>
          <div className="application-grid">
            <article className="application-card">
              <div className="application-art art-robot"><div className="art-grid" /><Cpu size={35} /></div>
              <div><span>01 / MOTION CONTROL</span><h3>Robotic systems</h3><p>Explore accelerators for repetitive kinematics, filtering and control computations.</p></div>
            </article>
            <article className="application-card">
              <div className="application-art art-sensor"><div className="art-grid" /><Activity size={35} /></div>
              <div><span>02 / SIGNAL PROCESSING</span><h3>Sensor processing</h3><p>Explore dedicated data filtering, transformation and signal-processing blocks.</p></div>
            </article>
            <article className="application-card">
              <div className="application-art art-vision"><div className="art-grid" /><ScanSearch size={35} /></div>
              <div><span>03 / IMAGE PROCESSING</span><h3>Vision systems</h3><p>Explore parallel image kernels and data movement requirements.</p></div>
            </article>
          </div>
          <p className="application-disclaimer">Application examples are conceptual. Syntux does not certify suitability for any particular platform or operational environment.</p>
        </section>

        <section className="closing-cta section-wrap">
          <div className="closing-orb"><Cpu size={29} /></div>
          <div><div className="eyebrow">SYNTUX / 0.1</div><h2>Make hardware architecture <span>more accessible.</span></h2><p>Start with a function. Explore what dedicated hardware could look like.</p></div>
          <a href="#workspace" className="primary-button">Open workspace <ArrowUpRight size={16} /></a>
        </section>
      </main>

      <footer className="footer section-wrap">
        <Logo />
        <span>AI-assisted hardware architecture exploration.</span>
        <span>© {new Date().getFullYear()} Syntux.io</span>
      </footer>
    </div>
  );
}
