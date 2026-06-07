import React, { useState } from "react";
import { Terminal, Shield, Play, Settings, AlertTriangle, CheckCircle, RefreshCcw, Import, Database, Info, HelpCircle } from "lucide-react";
import { ScraperConfig, ScraperRunResult, JobLead } from "../types";
import { SCRAPER_PRESETS } from "../utils/seeds";

interface ScraperLabProps {
  onImportJob: (job: Omit<JobLead, "id" | "createdAt">) => void;
}

export default function ScraperLab({ onImportJob }: ScraperLabProps) {
  const [configs] = useState<ScraperConfig[]>(SCRAPER_PRESETS);
  const [selectedConfig, setSelectedConfig] = useState<ScraperConfig>(SCRAPER_PRESETS[0]);

  // Form custom overrides state
  const [keywords, setKeywords] = useState(selectedConfig.keywords);
  const [location, setLocation] = useState(selectedConfig.location);
  const [limit, setLimit] = useState(selectedConfig.limit);
  const [strictCompliance, setStrictCompliance] = useState(selectedConfig.strictCompliance);
  const [delayMs, setDelayMs] = useState(selectedConfig.delayMs);
  const [userAgent, setUserAgent] = useState(selectedConfig.userAgent);

  const [isRunning, setIsRunning] = useState(false);
  const [activeResult, setActiveResult] = useState<ScraperRunResult | null>(null);
  const [importedJobIds, setImportedJobIds] = useState<string[]>([]);
  const [simulationHistory, setSimulationHistory] = useState<ScraperRunResult[]>([]);
  const [discoveredRoles, setDiscoveredRoles] = useState<any[]>([]);

  // Keep state matching config selection updates
  const handleConfigChange = (config: ScraperConfig) => {
    setSelectedConfig(config);
    setKeywords(config.keywords);
    setLocation(config.location);
    setLimit(config.limit);
    setStrictCompliance(config.strictCompliance);
    setDelayMs(config.delayMs);
    setUserAgent(config.userAgent);
  };

  const runSimulation = async () => {
    setIsRunning(true);
    setActiveResult(null);
    setDiscoveredRoles([]);

    try {
      const res = await fetch("/api/scraper/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: selectedConfig.id === "preset-linkedin" ? "LinkedIn" : "Dice",
          keywords,
          location,
          limit,
          strictCompliance,
          userAgent,
          delayMs,
        }),
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setActiveResult(data.scraperResult);
      setDiscoveredRoles(data.discoveredRoles);
      setSimulationHistory(prev => [data.scraperResult, ...prev]);
    } catch (err) {
      console.error("Simulation error:", err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleImportToPipeline = (role: any) => {
    onImportJob({
      title: role.title,
      company: role.company,
      salaryRange: role.salaryRange,
      source: role.source,
      status: "Discovered",
      highValueReasons: [
        "Discovered via Sandbox Scraper",
        ...role.highValueReasons
      ],
      notes: "Extracted from auditable scraper session testing.",
    });

    setImportedJobIds(prev => [...prev, role.id]);
  };

  return (
    <div className="space-y-6" id="scraper-lab-root">
      {/* Overview Block */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden" id="scraper-header">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5 text-sky-400" />
              Auditable Scraper Sandbox Lab
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl mt-1">
              Verify spider agents in a safe local environment. Experiment with rates, delays, user-agents, and automated PII sanitization parameters to ensure full alignment with target site Terms of Service.
            </p>
          </div>
          <button
            onClick={runSimulation}
            disabled={isRunning}
            className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-slate-100 disabled:opacity-50 font-mono text-xs rounded-xl transition flex items-center gap-2 border border-sky-500/20 shadow-lg shadow-sky-500/10 shrink-0"
            id="run-scraper-btn"
          >
            {isRunning ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-slate-200 border-t-transparent rounded-full animate-spin" />
                Auditing & Fetching...
              </>
            ) : (
              <>
                <Play className="fill-current w-3 h-3" />
                Initialize Crawl Test
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left hand parameters */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4" id="scraper-settings-panel">
          <div className="pb-3 border-b border-slate-800/60 flex items-center gap-2">
            <Settings className="w-4 h-4 text-slate-400" />
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest">
              Engine Crawl Parameters
            </h3>
          </div>

          {/* Preset Selectors */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Portal Preset</label>
            <div className="grid grid-cols-2 gap-2">
              {configs.map(cfg => (
                <button
                  type="button"
                  key={cfg.id}
                  onClick={() => handleConfigChange(cfg)}
                  className={`px-3 py-2 text-xs rounded-lg font-mono border transition text-left ${selectedConfig.id === cfg.id ? "bg-sky-500/10 border-sky-500/30 text-sky-400" : "bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200"}`}
                >
                  <p className="font-semibold text-xs leading-none">{cfg.name}</p>
                  <p className="text-[9px] text-slate-500 mt-1 truncate">{cfg.sourceUrl}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Search Keywords</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                id="param-keywords"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Location Scope</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
                value={location}
                onChange={e => setLocation(e.target.value)}
                id="param-location"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Limit Records</label>
              <input
                type="number"
                min="1"
                max="10"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
                value={limit}
                onChange={e => setLimit(Number(e.target.value))}
                id="param-limit"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Crawl Throttling Delay (MS)</label>
              <input
                type="number"
                min="500"
                step="500"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-xs font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
                value={delayMs}
                onChange={e => setDelayMs(Number(e.target.value))}
                id="param-delay"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Custom User-Agent String</label>
            <input
              type="text"
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 text-[11px] font-mono focus:ring-1 focus:ring-sky-500 focus:outline-none"
              value={userAgent}
              onChange={e => setUserAgent(e.target.value)}
              id="param-useragent"
            />
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                Active Compliance Safeguards
              </span>
              <input
                type="checkbox"
                className="w-3.5 h-3.5 rounded border-slate-800 text-sky-500 focus:ring-0 cursor-pointer"
                checked={strictCompliance}
                onChange={e => setStrictCompliance(e.target.checked)}
                id="param-compliance"
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              When enabled, the test execution will automatically parse destination `robots.txt` guidelines, enforce polite timeouts, scrub email telemetry, and mask core credentials to maintain safety.
            </p>
          </div>
        </div>

        {/* Right hand terminal environment & results */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="scraper-console-panel">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/60">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest font-mono">
                  Diagnostics Terminal Trace
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Live Feedback Hub</span>
            </div>

            {/* Terminal screen */}
            <div className="bg-[#050508] border border-slate-850 rounded-xl p-4 font-mono text-[11px] leading-relaxed h-72 overflow-y-auto space-y-1.5 selection:bg-emerald-500/20">
              {isRunning && (
                <div className="text-slate-400 animate-pulse">
                  &gt; Establishing secure simulated network channel...<br />
                  &gt; Scanning local origin route maps...
                </div>
              )}

              {!isRunning && !activeResult && (
                <div className="text-slate-500 italic text-center py-16 space-y-2">
                  <Database className="w-8 h-8 text-slate-850 mx-auto" />
                  <p>&gt; Terminal idle. Run crawl metrics to begin audit output logs.</p>
                </div>
              )}

              {activeResult && (
                <div className="space-y-1">
                  <p className="text-slate-500">&gt; UTC Session Log Event Registry: {activeResult.timestamp}</p>
                  {activeResult.developerLogs.map(log => {
                    let levelColor = "text-sky-400";
                    if (log.level === "warn") levelColor = "text-amber-400";
                    if (log.level === "error") levelColor = "text-rose-400";
                    if (log.level === "compliance") levelColor = "text-emerald-400";

                    return (
                      <p key={log.id} className="text-slate-300">
                        <span className={`font-bold uppercase text-[9px] mr-1.5 ${levelColor}`}>
                          [{log.level}]
                        </span>
                        <span>{log.message}</span>
                      </p>
                    );
                  })}
                  <p className="text-slate-400 pt-2 border-t border-slate-950 mt-2">&gt; Extraction Meta Summary Schema:</p>
                  <pre className="text-[10px] text-zinc-500 bg-black/30 p-2 rounded mt-1 overflow-x-auto whitespace-pre font-sans">
                    {activeResult.rawOutputSample}
                  </pre>
                </div>
              )}
            </div>

            {/* Simulated output matches */}
            {discoveredRoles.length > 0 && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Safe Extracted Prototypes ({discoveredRoles.length})
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {discoveredRoles.map(role => {
                    const isAlreadyImported = importedJobIds.includes(role.id);

                    return (
                      <div key={role.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-2 hover:border-slate-750 transition flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-1">
                            <span className="font-semibold text-xs text-slate-200 block truncate max-w-[150px]">{role.title}</span>
                            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/5 px-1 py-0.5 rounded shrink-0">{role.salaryRange}</span>
                          </div>
                          <span className="text-[10px] text-sky-400 block">{role.company}</span>
                        </div>

                        <div className="pt-1 flex items-center justify-between">
                          <span className="text-[9px] text-slate-500 uppercase font-mono">{role.source} Sandbox</span>
                          {isAlreadyImported ? (
                            <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                              ✓ Imported
                            </span>
                          ) : (
                            <button
                              onClick={() => handleImportToPipeline(role)}
                              className="px-2 py-1 bg-sky-500/10 hover:bg-sky-500 text-sky-400 hover:text-slate-950 transition font-mono text-[9px] font-bold rounded flex items-center gap-1"
                              title="Clone this lead to your active Discovery Board"
                              id={`import-btn-${role.id}`}
                            >
                              <Import className="w-3 h-3" />
                              Save to Board
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-sky-400" />
              Fully compliant decoupled client model sandbox.
            </span>
            {simulationHistory.length > 0 && (
              <span className="font-mono text-[10px]">Historic Tests: {simulationHistory.length}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
