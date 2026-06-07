import React, { useState } from "react";
import { AlertTriangle, Sparkles, CheckCircle2, XCircle, ChevronRight, Copy, FileText, Check, ArrowRight } from "lucide-react";
import { ResumeComparison } from "../types";

interface CommandCenterProps {
  initialResumeText: string;
  initialJobDescription: string;
  onProfileUpdated: (cleanedResume: string) => void;
}

export default function CommandCenter({
  initialResumeText,
  initialJobDescription,
  onProfileUpdated
}: CommandCenterProps) {
  const [resume, setResume] = useState(initialResumeText);
  const [jobDesc, setJobDesc] = useState(initialJobDescription);
  const [isCleaning, setIsCleaning] = useState(false);
  const [isComparing, setIsComparing] = useState(false);
  const [comparison, setComparison] = useState<ResumeComparison | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [justCleaned, setJustCleaned] = useState(false);

  const handleCleanup = async () => {
    setIsCleaning(true);
    setErrorMsg("");
    setJustCleaned(false);
    try {
      const res = await fetch("/api/resume/cleanup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: resume }),
      });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setResume(data.cleanedText);
      onProfileUpdated(data.cleanedText);
      setJustCleaned(true);
      setTimeout(() => setJustCleaned(false), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to clean resume parsed text.");
    } finally {
      setIsCleaning(false);
    }
  };

  const handleCompare = async () => {
    if (!resume.trim()) {
      setErrorMsg("Please upload or paste a master resume first.");
      return;
    }
    if (!jobDesc.trim()) {
      setErrorMsg("Please paste a target Job Description to compare.");
      return;
    }

    setIsComparing(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/resume/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterResume: resume, jobDescription: jobDesc }),
      });
      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setComparison(data);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to compare profile with job description.");
    } finally {
      setIsComparing(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const loadSampleResume = () => {
    setResume(initialResumeText);
    onProfileUpdated(initialResumeText);
  };

  const loadSampleJD = () => {
    setJobDesc(initialJobDescription);
  };

  return (
    <div className="space-y-6" id="command-center-root">
      {/* Overview Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden" id="cc-overview">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              Strict Resume Tailoring & OCR Cleaner
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl mt-1">
              Compare your master QA roadmap with target roles honestly. The tailor engine strictly uses details already present in your experience, ensuring zero compliance risk or unverified claims.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadSampleResume}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-mono transition border border-slate-700"
              title="Loads seed master resume for an SDET Lead"
            >
              Load Sample Resume
            </button>
            <button
              onClick={loadSampleJD}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-lg text-xs font-mono transition border border-slate-700"
              title="Loads seed Principal SDET job description"
            >
              Load Sample JD
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex gap-2.5 items-center">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Grid: Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Hand: Master Resume Editor & Cleaner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="cc-resume-panel">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                Master Resume Profile (Text/Markdown)
              </label>
              {justCleaned && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 animate-fade-in">
                  <Check className="w-3.5 h-3.5" /> Cleaned & re-formatted!
                </span>
              )}
            </div>
            <textarea
              className="w-full h-80 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500/50 resize-y"
              placeholder="Paste your raw copied resume or PDF parsed text here. Messy OCR columns and non-traditional indents will be corrected by clicking 'Clean Text Inputs'."
              value={resume}
              onChange={(e) => {
                setResume(e.target.value);
                onProfileUpdated(e.target.value);
              }}
              id="master-resume-textarea"
            />
          </div>
          <div className="mt-4 flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800/60">
            <button
              onClick={handleCleanup}
              disabled={isCleaning || !resume.trim()}
              className="flex-1 py-2.5 px-4 bg-slate-800 hover:bg-slate-755 text-slate-200 hover:text-slate-100 font-medium rounded-xl text-xs transition border border-slate-700 font-mono disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              id="cleanup-btn"
            >
              {isCleaning ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                  Analyzing & Aligning Layout...
                </>
              ) : (
                <>Clean & Structure PDF Parse</>
              )}
            </button>
            <div className="text-[10px] text-slate-400 flex items-center max-w-xs">
              Runs AI layout restructuring without adding fictional background metrics.
            </div>
          </div>
        </div>

        {/* Right Hand: Job Description Input */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="cc-jd-panel">
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <ArrowRight className="w-4 h-4 text-sky-400" />
                Target Job Description
              </label>
            </div>
            <textarea
              className="w-full h-80 px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-sky-500/50 resize-y"
              placeholder="Paste the target job description here. Include tech stacks (e.g. Playwright, Jenkins, k6, Docker), years of experience, and role responsibilities."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
              id="job-desc-textarea"
            />
          </div>
          <div className="mt-4 flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-800/60">
            <button
              onClick={handleCompare}
              disabled={isComparing || !resume.trim() || !jobDesc.trim()}
              className="flex-1 py-2.5 px-4 bg-sky-600 hover:bg-sky-500 text-slate-100 font-mono font-medium rounded-xl text-xs transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              id="compare-btn"
            >
              {isComparing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-slate-200 border-t-transparent rounded-full animate-spin" />
                  Generating Intelligence Comparison...
                </>
              ) : (
                <>Run Match Comparison</>
              )}
            </button>
            <div className="text-[10px] text-slate-400 flex items-center max-w-xs">
              Compares frameworks, methodologies, and seniority requirements.
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Results Output */}
      {comparison && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6" id="comparison-results">
          {/* Top Score banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800/60">
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center w-24 h-24">
                <svg className="w-20 h-20 transform -rotate-90">
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    stroke="#1e293b"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    stroke={comparison.matchScore >= 75 ? "#10b981" : comparison.matchScore >= 50 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - comparison.matchScore / 100)}`}
                  />
                </svg>
                <div className="absolute text-xl font-mono font-bold text-slate-100">
                  {comparison.matchScore}%
                </div>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-200">
                  Profile Compatibility Score
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-400">Experience Seniority Match:</span>
                  {comparison.experienceMatch ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                      Senior Match Confirmed
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-semibold">
                      Seniority Mismatch
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl max-w-sm w-full">
              <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                <span>Tailor Principle Compliance</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                Matches are extracted strictly using your verified resume. No mock credentials or inflated details added.
              </p>
            </div>
          </div>

          {/* Strengths and missing keywords */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-slate-950/40 border border-slate-800/60 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Verified Alignment / Strengths
              </h4>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {comparison.matchedStrengths.length > 0 ? (
                  comparison.matchedStrengths.map((s, idx) => (
                    <span key={idx} className="px-2 py-1 bg-emerald-500/5 text-emerald-400 text-xs border border-emerald-500/20 rounded-md font-mono">
                      {s}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 italic">No direct strict matches found in the inputs. Use the cleaner to normalize inputs.</span>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-950/40 border border-slate-800/60 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                Identified Tech / Methodological Gaps
              </h4>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {comparison.missingKeywords.length > 0 ? (
                  comparison.missingKeywords.map((tag, idx) => (
                    <span key={idx} className="px-2 py-1 bg-rose-500/5 text-rose-400 text-xs border border-rose-500/20 rounded-md font-mono">
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-500 italic">Zero gaps detected! Perfect matching of keywords.</span>
                )}
              </div>
            </div>
          </div>

          {/* Strict Compliance warning: What NOT to claim */}
          {comparison.inventedExperienceWarning ? (
            <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <AlertTriangle className="w-4 h-4" />
                STRICT TAILORING REPUTATION SAFEGUARD
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {comparison.inventedExperienceWarning}
              </p>
              <p className="text-[10px] text-amber-400/80 italic font-mono">
                * Note: In Senior QA or Architect circles, background checks and deep technical reviews will catch fabricated environment configurations immediately. Always preserve your professional reputation.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-xl text-xs text-slate-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Great news: Your master resume lists all crucial technologies requested by this job, offering zero risk of background check friction or resume bloating.</span>
            </div>
          )}

          {/* Actionable Resume Tuning edits */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Rearrangement & Actionable Edits
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {comparison.resumeActionItems.map((item, idx) => (
                <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-start gap-2.5 text-xs text-slate-300 hover:border-slate-700 transition">
                  <div className="p-1 px-2.5 bg-slate-800 text-slate-400 rounded-md font-mono text-[10px] shrink-0">
                    #{idx + 1}
                  </div>
                  <div className="space-y-1">
                    <p className="leading-relaxed font-mono text-slate-200">{item}</p>
                    <button
                      onClick={() => copyToClipboard(item, idx)}
                      className="text-[10px] text-sky-400 hover:text-sky-300 transition flex items-center gap-1 font-mono pt-1"
                    >
                      {copiedIndex === idx ? (
                        <>
                          <Check className="w-3 h-3" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy Phrasing
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Overall advice */}
          <div className="p-5 bg-slate-950 border border-slate-850 rounded-xl">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              General Tailoring Advice
            </h4>
            <div className="text-xs text-slate-400 leading-relaxed">
              {comparison.tailoringRecommendations}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
