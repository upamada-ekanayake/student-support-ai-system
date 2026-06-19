import React, { useState, useEffect, useRef } from 'react';
import {
  UserRoundPen,
  Upload,
  FileText,
  Trash2,
  Paperclip,
  CheckCircle,
  Briefcase,
  Layers,
  Sparkles,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { ResumeEvaluation, Internship } from '../types.ts';

interface ResumeCareerCoachViewProps {
  apiToken: string;
}

export default function ResumeCareerCoachView({ apiToken }: ResumeCareerCoachViewProps) {
  const [evaluations, setEvaluations] = useState<ResumeEvaluation[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [activeEval, setActiveEval] = useState<ResumeEvaluation | null>(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('My_First_CV.pdf');

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchHistoryAndJobs = async () => {
    try {
      setLoading(true);
      const resEvals = await fetch('/api/resumes', {
        headers: { Authorization: `Bearer ${apiToken}` },
      });
      if (resEvals.ok) {
        const data = await resEvals.json();
        setEvaluations(data);
        if (data.length > 0) {
          setActiveEval(data[0]);
        }
      }

      const resJobs = await fetch('/api/internships', {
        headers: { Authorization: `Bearer ${apiToken}` },
      });
      if (resJobs.ok) {
        const data = await resJobs.json();
        setInternships(data);
      }
    } catch (err) {
      console.error('Failed to load resume database:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistoryAndJobs();
  }, [apiToken]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setFileName(file.name);
      setResumeText(`Pasted from PDF upload: ${file.name}\nSize: ${file.size} bytes`);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setResumeText(`Pasted from PDF upload: ${file.name}\nSize: ${file.size} bytes`);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeText.trim()) return;

    setProcessing(true);
    try {
      const res = await fetch('/api/resumes/parse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          fileName,
          fileContent: resumeText,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.evaluation) {
          setEvaluations([data.evaluation, ...evaluations]);
          setActiveEval(data.evaluation);
          setResumeText('');
        }
      }
    } catch (err) {
      console.error('Failed to analyze CV:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="career-coach-view-root">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold font-sans text-slate-900 tracking-tight flex items-center gap-2">
          <UserRoundPen className="h-6 w-6 text-indigo-650 animate-pulse" />
          Lumina AI Resume Coach & Career Assistant
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">
          Upload or paste your academic CV, discover tech skill gaps, review formatting advice, and match matching internship alignments.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Side: Upload / Paste Section & Historic Evals (5 Cols) */}
        <div className="xl:col-span-5 space-y-6">
          
          <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm space-y-5">
            <h3 className="font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <Upload className="h-4 w-4 text-indigo-600" />
              Upload CV for ATS Grading
            </h3>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border rounded-xl p-6 text-center relative flex flex-col items-center justify-center gap-3 transition min-h-[140px] ${
                dragActive ? 'border-indigo-600 bg-indigo-50/40 border-dashed' : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
              }`}
            >
              <FileText className="h-8 w-8 text-slate-400" />
              <div className="text-xs text-slate-500 font-mono">
                Drag CV pdf/doc, or{' '}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="font-semibold text-indigo-600 hover:text-indigo-800 underline focus:outline-none"
                >
                  browse files
                </button>
              </div>
              <span className="text-[9px] text-slate-450 uppercase font-mono tracking-wider">Simulated parsing</span>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="application/pdf, text/plain"
                className="hidden"
              />
            </div>

            {/* Resume draft text input form */}
            <form onSubmit={handleEvaluate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Or Paste Resume Draft Profile Markdown
                </label>
                <textarea
                  rows={4}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="e.g. Include your core projects list, known languages, databases experience tags, and academic milestones..."
                  required
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 shadow-sm"
                />
              </div>

              <button
                type="submit"
                disabled={processing || !resumeText.trim()}
                id="evaluate-cv-btn"
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98]"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Pacing ATS Coefficients...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analyze Resume Profile
                  </>
                )}
              </button>
            </form>
          </div>

          {/* List of Past Evaluations */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-slate-500" />
              CV Evaluation History
            </h4>

            {loading ? (
              <div className="flex justify-center p-6">
                <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
              </div>
            ) : evaluations.length === 0 ? (
              <p className="text-xs font-mono text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-xl">
                No resume assessments detected.
              </p>
            ) : (
              <div className="space-y-2.5">
                {evaluations.map((ev) => {
                  const isActive = activeEval?.resumeId === ev.resumeId;
                  return (
                    <button
                      key={ev.resumeId}
                      onClick={() => setActiveEval(ev)}
                      className={`w-full p-4 rounded-xl text-left border transition-all ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-50/20 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 font-bold mb-1">
                        <span>ATS Grade: {ev.atsScore}%</span>
                        <span>{new Date(ev.uploadedAt).toLocaleDateString()}</span>
                      </div>
                      <h5 className="font-bold text-slate-800 text-xs truncate max-w-xs font-sans">
                        {ev.fileName}
                      </h5>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Analytical Reports Card & Internship Match lists (7 Cols) */}
        <div className="xl:col-span-7 space-y-6">
          {activeEval ? (
            <>
              {/* ATS Analytical breakdown dashboard */}
              <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                      ATS PARSER REPORT FEED
                    </span>
                    <h3 className="font-bold text-slate-900 text-base font-sans tracking-tight">
                      Evaluation for {activeEval.fileName}
                    </h3>
                  </div>

                  {/* ATS Circle Gauge */}
                  <div className="flex items-center gap-3">
                    <div className="leading-right text-right">
                      <span className="text-[10px] font-mono text-slate-400 block font-bold uppercase">ATS RATING</span>
                      <span className="text-xs font-bold text-slate-500 font-mono">Matched score</span>
                    </div>
                    <div className="w-14 h-14 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center font-black font-mono text-sm text-indigo-700 shadow-inner">
                      {activeEval.atsScore}%
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="p-4 bg-orange-50/40 border border-orange-200/60 rounded-xl space-y-1.5">
                    <h5 className="text-[11px] uppercase font-mono font-bold text-orange-850 flex items-center gap-1">
                      <AlertCircle className="h-4.5 w-4.5 text-orange-500" />
                      Identified Professional Skill Gaps
                    </h5>
                    <p className="text-xs text-slate-700 leading-relaxed font-mono">
                      {activeEval.skillGaps || 'No high priority technology skill gaps matching.'}
                    </p>
                  </div>

                  <div className="p-4 bg-emerald-50/40 border border-emerald-200/60 rounded-xl space-y-1.5">
                    <h5 className="text-[11px] uppercase font-mono font-bold text-emerald-850 flex items-center gap-1">
                      <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
                      Formatting Recommendations
                    </h5>
                    <p className="text-xs text-slate-700 leading-relaxed font-semibold font-sans">
                      {activeEval.recommendations || 'Your file meets standard structural rules perfectly.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Real-time matched internships */}
              <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-1.5">
                  <Briefcase className="h-4.5 w-4.5 text-slate-500" />
                  Smart Internship Career Alignments
                </h3>
                <p className="text-[11px] text-slate-550 font-mono mt-0.5">Matched from university partner database using ATS skill coefficients.</p>

                <div className="space-y-3">
                  {internships.map((job) => {
                    const matchScore = activeEval.atsScore > 80 ? job.matchScore + 4 : job.matchScore - 5;
                    const finalScore = matchScore > 100 ? 100 : (matchScore < 0 ? 10 : matchScore);
                    const levelColors = finalScore > 85 ? 'text-emerald-600 bg-emerald-50' : 'text-indigo-600 bg-indigo-50';

                    return (
                      <div key={job.internshipId} className="flex items-start justify-between p-4.5 border border-slate-150 rounded-xl hover:bg-slate-50 transition-all">
                        <div className="space-y-1">
                          <h4 className="font-sans font-bold text-slate-800 text-xs">{job.title}</h4>
                          <p className="text-[11px] text-slate-500 font-bold font-mono">{job.company}</p>
                          <div className="pt-2 text-[10px] text-slate-450 font-mono leading-relaxed">
                            <span className="font-bold">Requirements Check:</span> {job.requirements}
                          </div>
                        </div>

                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold shrink-0 ${levelColors}`}>
                          {finalScore}% Fit
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full bg-slate-50 border border-dashed border-slate-200 rounded-[24px] flex flex-col items-center justify-center p-12 text-center text-slate-400 space-y-3 min-h-[450px]">
              <Briefcase className="h-12 w-12 text-slate-300" />
              <p className="text-sm font-semibold text-slate-650">No resume analyzed yet.</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Paste or select your CV now. Lumina AI instantly identifies critical curriculum vitae components matching hiring standards.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
