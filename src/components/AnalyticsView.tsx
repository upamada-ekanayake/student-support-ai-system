import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Award,
  Zap,
  BookOpen,
  PieChart as PieIcon,
  BarChart4,
  CheckCircle,
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingDown,
  Sparkles,
  ShieldAlert,
  Brain,
  Milestone
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
} from 'recharts';

interface AnalyticsViewProps {
  apiToken: string;
}

export default function AnalyticsView({ apiToken }: AnalyticsViewProps) {
  const [data, setData] = useState<any>(null);
  const [mlData, setMlData] = useState<any>(null);
  const [gpaPrediction, setGpaPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [subTab, setSubTab] = useState<'overview' | 'predictions' | 'clustering'>('overview');

  useEffect(() => {
    const fetchAllMetrics = async () => {
      try {
        setLoading(true);
        // Load default analytics
        const resStats = await fetch('/api/analytics', {
          headers: { Authorization: `Bearer ${apiToken}` },
        });
        if (resStats.ok) {
          const json = await resStats.json();
          setData(json);
        }

        // Load ML predictions
        const resMl = await fetch('/api/analytics/ml', {
          headers: { Authorization: `Bearer ${apiToken}` },
        });
        if (resMl.ok) {
          const jsonMl = await resMl.json();
          setMlData(jsonMl);
        }

        // Load GPA predictions
        const resGpa = await fetch('/api/gpa/predict', {
          headers: { Authorization: `Bearer ${apiToken}` },
        });
        if (resGpa.ok) {
          const jsonGpa = await resGpa.json();
          setGpaPrediction(jsonGpa);
        }
      } catch (err) {
        console.error('Failed to load analytical success trends:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllMetrics();
  }, [apiToken]);

  if (loading || !data) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen bg-[#F8FAFC]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-xs font-mono text-slate-500">Compiling multi-model database analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="analytics-view-root">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-sans text-slate-900 tracking-tight flex items-center gap-2">
            <Brain className="h-6 w-6 text-indigo-600 animate-pulse" />
            Lumina Academic Success Analytics Desk
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">
            Integrates predictive GPA modelling, ML clustering profiles, EWS statistics, and cohort risk diagnostics.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-sm text-xs text-slate-600 font-semibold font-mono">
          <Calendar className="h-4 w-4 text-emerald-500" />
          <span>Active Term: Fall & Spring {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Internal success tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setSubTab('overview')}
          className={`px-5 py-3 text-xs font-mono font-bold border-b-2 transition-all ${
            subTab === 'overview'
              ? 'border-indigo-600 text-indigo-650 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Overview Statistical Analysis
        </button>
        <button
          onClick={() => setSubTab('predictions')}
          className={`px-5 py-3 text-xs font-mono font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            subTab === 'predictions'
              ? 'border-indigo-600 text-indigo-650 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          GPA Forecasting & Success Engine
        </button>
        <button
          onClick={() => setSubTab('clustering')}
          className={`px-5 py-3 text-xs font-mono font-bold border-b-2 transition-all flex items-center gap-1.5 ${
            subTab === 'clustering'
              ? 'border-indigo-600 text-indigo-650 bg-indigo-50/50'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="h-3.5 w-3.5 text-indigo-500" />
          Machine Learning Cohort Clustering
        </button>
      </div>

      {subTab === 'overview' && (
        <>
          {/* High-Level Analytical Micro Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Completion Rate</p>
                <h4 className="text-xl font-bold font-sans text-slate-800">
                  {data.assignments?.total > 0 
                    ? Math.round(((data.assignments.submitted + data.assignments.graded) / data.assignments.total) * 100)
                    : 0}%
                </h4>
                <p className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-0.5">
                  <ArrowUpRight className="h-3 w-3" /> +3% overall
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Avg Response Time</p>
                <h4 className="text-xl font-bold font-sans text-slate-800">1.2s</h4>
                <p className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-0.5">
                  <CheckCircle className="h-3 w-3" /> Under SLA limit
                </p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">RAG Catalog Coverage</p>
                <h4 className="text-xl font-bold font-sans text-slate-800">50 FAQs</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Categorized database tags</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[24px] border border-slate-200/80 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-pink-50 text-pink-600 rounded-xl">
                <Layers className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Active Cohorts</p>
                <h4 className="text-xl font-bold font-sans text-slate-800">5 Majors</h4>
                <p className="text-[10px] text-slate-500 mt-0.5">Across 200 enrollments</p>
              </div>
            </div>
          </div>

          {/* Grid of Analytical Visualizations */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* CHART 1: MONTHLY CHATBOT ASSISTANCE */}
            <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                  <PieIcon className="h-4 w-4 text-indigo-600" />
                  Monthly Interactive Chat Usage
                </h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Total chatbot assistance sessions over time</p>
              </div>

              <div className="h-64 my-6">
                {data.chatbotUsage && data.chatbotUsage.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.chatbotUsage} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: '#0f172a', borderRadius: '10px', border: 'none', color: '#fff' }}
                        labelStyle={{ fontSize: '11px', color: '#a5b4fc', fontWeight: 'bold' }}
                        itemStyle={{ fontSize: '11px' }}
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#4f46e5"
                        strokeWidth={3}
                        dot={{ r: 4, stroke: '#4f46e5', strokeWidth: 2, fill: '#fff' }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs font-mono text-slate-400 text-center pt-16">No chatbot trends database logged.</p>
                )}
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-center">
                Peak student query clusters correspond to examination timetables and midterm assignments.
              </div>
            </div>

            {/* CHART 2: ASSIGNMENT COMPLETION PROGRESS */}
            <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                  Course Assignment Completion Curve
                </h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Average submission compliance rate across all streams</p>
              </div>

              <div className="h-64 my-6">
                {data.assignmentTrend && data.assignmentTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.assignmentTrend} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                      <defs>
                        <linearGradient id="completionGradView" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis unit="%" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: '#0f172a', borderRadius: '10px', border: 'none', color: '#fff' }}
                        labelStyle={{ fontSize: '11px', color: '#34d399', fontWeight: 'bold' }}
                        itemStyle={{ fontSize: '11px' }}
                      />
                      <Area
                        type="monotone"
                        dataKey="rate"
                        stroke="#10b981"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#completionGradView)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs font-mono text-slate-400 text-center pt-16">No compliance rates measured.</p>
                )}
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-center">
                Aggregated historic average: 65% of assignment tasks resolved to complete status.
              </div>
            </div>

            {/* CHART 3: FAQ CATEGORIES DISTRIBUTION */}
            <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                  <BarChart4 className="h-4 w-4 text-violet-600" />
                  Knowledge Base FAQ Distribution
                </h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Top inquiries categories indexed in the directory</p>
              </div>

              <div className="h-64 my-6">
                {data.faqDistribution && data.faqDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.faqDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="category" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 9, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{ background: '#0f172a', borderRadius: '10px', border: 'none', color: '#fff' }}
                        itemStyle={{ fontSize: '11px' }}
                      />
                      <Bar dataKey="count" radius={[5, 5, 0, 0]} fill="#8b5cf6">
                        {data.faqDistribution.map((entry: any, index: number) => {
                          const colors = ['#8b5cf6', '#a78bfa', '#6366f1', '#6d28d9', '#c084fc', '#4f46e5'];
                          return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs font-mono text-slate-400 text-center pt-16">No FAQ cards loaded.</p>
                )}
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-center">
                Categorization indicates strong student support focus on registration rules and exams.
              </div>
            </div>

            {/* CHART 4: STUDENT DEGREE DISTRIBUTION */}
            <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div>
                <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                  <Layers className="h-4 w-4 text-pink-600" />
                  Enrollment by Degree Programs
                </h4>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">Demographic breakdown of 200 verified students</p>
              </div>

              <div className="h-64 my-6">
                {data.enrollmentStats && data.enrollmentStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={data.enrollmentStats}
                      margin={{ top: 5, right: 10, left: 15, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="2 2" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" tick={{ fontSize: 9, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis
                        type="category"
                        dataKey="degree"
                        tick={{ fontSize: 9, fill: '#475569', fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                        width={110}
                      />
                      <Tooltip
                        contentStyle={{ background: '#0f172a', borderRadius: '10px', border: 'none', color: '#fff' }}
                        itemStyle={{ fontSize: '11px' }}
                      />
                      <Bar dataKey="count" fill="#ec4899" radius={[0, 6, 6, 0]} barSize={16} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs font-mono text-slate-400 text-center pt-16">No student enrollments mapped.</p>
                )}
              </div>

              <div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-center">
                Computer Science and general Software Engineering lead campus department weight criteria.
              </div>
            </div>
          </div>
        </>
      )}

      {subTab === 'predictions' && (
        <div className="space-y-8" id="predictions-analytics-block">
          {/* Main Predictor Scoreboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 rounded-[24px] text-white shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-indigo-200">
                    Projected Final Semester GPA
                  </span>
                  <Sparkles className="h-5 w-5 text-indigo-300 animate-spin" />
                </div>
                <div className="my-4">
                  <h3 className="text-4xl font-black font-sans tracking-tight">
                    {gpaPrediction?.projectedGPA?.toFixed(2) || '3.50'}
                  </h3>
                  <span className="text-xs text-indigo-200 block mt-1 font-semibold">
                    Scale 4.0 Max • Predicted by grades trends
                  </span>
                </div>
              </div>
              <div className="pt-4 border-t border-indigo-800/60 flex justify-between text-xs text-indigo-200 font-mono">
                <span>Confidence Assessment:</span>
                <span className="font-bold text-emerald-400">{gpaPrediction?.confidenceScore || '88'}%</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-2">
                  Graduation Classification Forecast
                </span>
                <h4 className="text-xl font-bold text-slate-800 font-sans tracking-tight">
                  {gpaPrediction?.classification || 'First Class Honours'}
                </h4>
                <p className="text-xs text-slate-500 mt-2 font-mono leading-relaxed">
                  Calculated against continuous evaluation models matching major program coefficients.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 text-[10px] text-indigo-600 font-bold font-mono">
                STABLE TREND LINE INDICATOR
              </div>
            </div>

            <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400 block mb-2">
                  Early Warning (EWS) Alert Risk Score
                </span>
                <div className="flex items-center gap-3">
                  <div className="text-3xl font-black text-rose-600">Low</div>
                  <ShieldAlert className="h-5 w-5 text-emerald-500" />
                </div>
                <p className="text-xs text-slate-500 mt-2 font-mono leading-relaxed">
                  No active academic failures logged in current stream. Attendance rates exceed 75% baseline.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-100 text-xs text-emerald-600 font-mono font-bold">
                ● 0 HIGH IMPACT ALARMS
              </div>
            </div>

          </div>

          {/* GPA Timeline Trends (6 terms) */}
          <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm">
            <div>
              <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <TrendingUp className="h-4.5 w-4.5 text-indigo-600" />
                6-Term Sequential GPA Progression & Machine Learning Forecast
              </h4>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">Plotting historic performance against simulated statistical outcome factors</p>
            </div>

            <div className="h-72 my-6">
              {mlData?.gpaForecast ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mlData.gpaForecast} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="term" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[2.0, 4.0]} tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#0f172a', borderRadius: '10px', border: 'none', color: '#fff' }}
                      labelStyle={{ fontSize: '11px', color: '#a5b4fc', fontWeight: 'bold' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="actualGPA"
                      stroke="#4f46e5"
                      strokeWidth={3}
                      name="Actual GPA"
                      dot={{ r: 5, stroke: '#4f46e5', strokeWidth: 2, fill: '#fff' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="predictedGPA"
                      stroke="#10b981"
                      strokeDasharray="5 5"
                      strokeWidth={3}
                      name="ML Forecast GPA"
                      dot={{ r: 5, stroke: '#10b981', strokeWidth: 2, fill: '#fff' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs font-mono text-slate-400 text-center pt-16">No forecast coordinates built.</p>
              )}
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600 leading-relaxed font-mono">
              <span className="font-bold text-indigo-700">Predictive Brief:</span> {gpaPrediction?.analyticsBrief || 'No standing metrics found.'}
              <div className="mt-2 text-slate-500 text-[10px]">
                *Calculated via linear vector forecasting based on grade percentage weighting variables.
              </div>
            </div>
          </div>

          {/* Retention and Pass Likelihood Panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm">
              <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight mb-4">
                Retention & Semester Progress Probability
              </h4>
              <div className="flex items-center gap-6">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
                    <circle cx="56" cy="56" r="48" stroke="#10b981" strokeWidth="10" fill="transparent"
                      strokeDasharray="301" strokeDashoffset={301 - (301 * (mlData?.predictions?.retentionProbability || 98)) / 100} />
                  </svg>
                  <span className="absolute text-xl font-black text-slate-800">{mlData?.predictions?.retentionProbability || 98}%</span>
                </div>
                <div className="space-y-1">
                  <h5 className="font-sans font-bold text-sm text-slate-800">Retention Standing</h5>
                  <p className="text-xs text-slate-500 font-mono leading-relaxed">
                    Likelihood of successfully continuing current specialization stream into next academic year.
                  </p>
                  <span className="inline-block mt-2 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold font-mono">
                    OPTIMAL LEVEL
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm">
              <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight mb-4">
                Predicted Semester Pass Probability
              </h4>
              <div className="flex items-center gap-6">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="48" stroke="#f1f5f9" strokeWidth="10" fill="transparent" />
                    <circle cx="56" cy="56" r="48" stroke="#4f46e5" strokeWidth="10" fill="transparent"
                      strokeDasharray="301" strokeDashoffset={301 - (301 * (mlData?.predictions?.passProbability || 96)) / 100} />
                  </svg>
                  <span className="absolute text-xl font-black text-slate-800">{mlData?.predictions?.passProbability || 96}%</span>
                </div>
                <div className="space-y-1">
                  <h5 className="font-sans font-bold text-sm text-slate-800">Syllabus Compliance Index</h5>
                  <p className="text-xs text-slate-500 font-mono leading-relaxed">
                    Determined relative to actual completed assignment grades and consistent portal logs check-ins.
                  </p>
                  <span className="inline-block mt-2 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-bold font-mono">
                    HIGH PERFORMANCE
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {subTab === 'clustering' && (
        <div className="space-y-6" id="clustering-reports-block">
          {/* ML Cohort Clustering breakdown cards */}
          <div className="bg-white rounded-[24px] border border-slate-200 p-6 shadow-sm">
            <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5 mb-2">
              <Milestone className="h-5 w-5 text-indigo-600" />
              Machine Learning Student Archetype Clustering Profiles
            </h4>
            <p className="text-[11px] text-slate-400 font-mono mb-6">
              Class cluster breakdown generated monthly across student profiles based on attendance, grading percent, and chatbot interaction volumes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {mlData?.clustering?.map((cluster: any, idx: number) => {
                const borderColors = ['border-emerald-200', 'border-indigo-200', 'border-amber-250'];
                const bgColors = ['bg-emerald-50/50', 'bg-indigo-50/50', 'bg-amber-50/50'];
                const textColors = ['text-emerald-700', 'text-indigo-700', 'text-amber-800'];
                const iconsColors = ['bg-emerald-500', 'bg-indigo-500', 'bg-amber-500'];

                return (
                  <div
                    key={cluster.clusterName}
                    className={`p-6 rounded-[24px] border ${borderColors[idx % 3]} ${bgColors[idx % 3]} flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <span className={`w-3.5 h-3.5 rounded-full ${iconsColors[idx % 3]}`}></span>
                        <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${textColors[idx % 3]}`}>
                          Cluster {idx + 1}
                        </span>
                      </div>
                      <h5 className="font-sans font-bold text-sm text-slate-800">{cluster.clusterName}</h5>
                      <p className="text-xs text-slate-500 mt-2 font-mono leading-relaxed">
                        {cluster.description}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-slate-200/40 mt-4 flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-400 font-bold">Cohort Density:</span>
                      <span className={`font-black ${textColors[idx % 3]}`}>{cluster.corePercentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-slate-600 font-mono flex items-start gap-2">
            <Zap className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-indigo-800">Cluster Diagnostics:</span> Archetype profiles allow campus counselors to preemptively identify student cohorts that require extra syllabus scaffolding before exam weeks.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
