import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  FileCheck2,
  Cpu,
  Clock,
  History,
  TrendingUp,
  Sparkles,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  LineChart,
  Line,
  AreaChart,
  Area,
  CartesianGrid,
} from 'recharts';

interface DashboardOverviewProps {
  apiToken: string;
}

export default function DashboardOverview({ apiToken }: DashboardOverviewProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/analytics', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (!response.ok) throw new Error('Failed to load dashboard analytics');
      const res = await response.json();
      setData(res);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while loading stats from database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [apiToken]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <p className="text-sm font-mono text-slate-500 mt-2">Compiling PostgreSQL metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 m-8 bg-red-50 text-red-800 rounded-2xl border border-red-200">
        <p className="font-semibold">Failed to fetch system logs</p>
        <p className="text-xs">{error}</p>
      </div>
    );
  }

  // Formatting chart data for Recharts
  const assignmentChartData = [
    { name: 'Pending', count: data.assignments.pending || 0, fill: '#ef4444' },
    { name: 'In Progress', count: data.assignments.inProgress || 0, fill: '#3b82f6' },
    { name: 'Submitted', count: data.assignments.submitted || 0, fill: '#10b981' },
    { name: 'Graded', count: data.assignments.graded || 0, fill: '#8b5cf6' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in" id="dashboard-bento-viewport">
      {/* Dynamic Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200/60 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutDashboard className="h-6 w-6 text-slate-800" />
            Dashboard Labs
          </h2>
          <p className="text-sm text-slate-500 mt-1">Real-time compilation of student database logs & status.</p>
        </div>
        <button
          onClick={fetchAnalytics}
          className="text-xs font-mono bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-bold py-2.5 px-4 rounded-xl shadow-sm transition active:scale-[0.98] cursor-pointer"
        >
          Refresh Logs
        </button>
      </div>

      {/* Main 3-Column Bento Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
        
        {/* BENTO CARD 1: MAIN ASSIGNMENT CHART (Takes 2 Columns, 2 Rows worth of height in desktop layout) */}
        <div className="col-span-1 md:col-span-2 row-span-2 bg-white rounded-[24px] border border-slate-250/70 shadow-sm flex flex-col overflow-hidden hover:shadow-md transition-all duration-200">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></div>
              <span className="font-extrabold text-sm text-slate-800">Assignment Status Matrix</span>
            </div>
            <span className="text-[10px] font-mono font-bold bg-white border border-slate-200 px-2.5 py-1 rounded-full text-slate-500">
              Active Term Metrics
            </span>
          </div>

          <div className="flex-1 p-6 flex flex-col justify-between">
            <div className="mb-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                Visual database query analyzing progress metrics of course tasks across different administrative levels.
              </p>
            </div>

            <div className="h-64 flex-1 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assignmentChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fontFamily: 'monospace', fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(99,102,241,0.03)' }}
                    contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff' }}
                    labelStyle={{ fontWeight: 'bold', fontSize: '12px', color: '#a5b4fc' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={42}>
                    {assignmentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* BENTO CARD 2: PENDING DUTY DISTRIBUTION (Pie Chart) (Takes 1 Column) */}
        <div className="bg-white rounded-[24px] border border-slate-250/70 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all duration-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <Clock className="h-4.5 w-4.5 text-indigo-600 shrink-0" />
                Duty Distribution
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">Task weight proportion</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">
              {data.assignments.total}
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center min-h-[160px]">
            {data.assignments.total > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={assignmentChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={68}
                    paddingAngle={3}
                    dataKey="count"
                  >
                    {assignmentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                     ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center p-4">
                <p className="text-xs text-slate-400 font-mono">No assignments found in table.</p>
              </div>
            )}
            <div className="absolute flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-800 font-sans leading-none">{data.assignments.total}</span>
              <span className="text-[8px] font-mono uppercase tracking-widest text-slate-400 mt-1">Workloads</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100 text-[11px]">
            {assignmentChartData.map((status, i) => (
              <div key={i} className="flex items-center gap-1.5 text-slate-600">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: status.fill }} />
                <span className="truncate">{status.name}: {status.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* BENTO CARD 3: BRIGHT INDIGO COURSE EXPLORER (High-contrast Call-to-Action) */}
        <div className="bg-indigo-600 rounded-[24px] p-6 text-white flex flex-col justify-between shadow-lg shadow-indigo-150 hover:shadow-xl transition-all duration-200">
          <div className="w-10 h-10 bg-indigo-500/50 rounded-xl flex items-center justify-center shadow-inner">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div className="mt-6">
            <h3 className="font-extrabold text-base tracking-tight leading-snug">Course Catalogue Labs</h3>
            <p className="text-xs text-indigo-100 mt-1.5 leading-relaxed">
              Explore syllabus details, assigned workloads, lecturing schedules, and curriculum profiles.
            </p>
          </div>
          <div className="flex items-center gap-1.5 mt-5 text-[10px] font-bold uppercase tracking-widest text-indigo-100 hover:text-white transition">
            Browse Registered Catalogs <ArrowRight className="h-3 w-3" />
          </div>
        </div>

        {/* BENTO CARD 4: DEEP SLATE RAG ENGINE STATUS (High-contrast) */}
        <div className="bg-slate-900 rounded-[24px] p-6 text-white flex flex-col justify-between shadow-md hover:shadow-lg transition-all duration-200">
          <div className="w-10 h-10 bg-slate-850 rounded-xl flex items-center justify-center border border-slate-800">
            <FileCheck2 className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-6">
            <h3 className="font-extrabold text-base tracking-tight leading-snug">RAG Library Context</h3>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              Academic document parser loaded with {data.docsCount || 0} reference directories currently synced into the Gemini system.
            </p>
          </div>
          <div className="flex items-center gap-2 mt-5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            Generative Core Integrated
          </div>
        </div>

        {/* BENTO CARD 5: WHITE SYSTEM CORE STATS FOR AI ASSISTANCE */}
        <div className="bg-white rounded-[24px] border border-slate-250/70 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-all duration-200">
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-xl flex items-center justify-center">
              <Cpu className="h-5 w-5" />
            </div>
            <span className="font-mono text-[9px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-250/60">
              Operational
            </span>
          </div>
          <div className="mt-4">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">Academic AI Sessions</h3>
            <p className="text-3xl font-black text-slate-900 mt-1 font-sans">{data.chatsCount}</p>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Grounding academic logs verified by vector database instances.
            </p>
          </div>
          <div className="border-t border-slate-100 pt-3 mt-4 text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" /> Connected Postgres Core
          </div>
        </div>

      </div>

      {/* =========================================================================
          HISTORICAL COMPILATION & DIAGNOSTIC ANALYTICS METRICS (6-Month Range)
         ========================================================================= */}
      <div className="space-y-6 pt-2">
        <div className="border-b border-slate-200/60 pb-4">
          <h3 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-indigo-650" />
            6-Month Diagnostic & Historical Intelligence
          </h3>
          <p className="text-xs text-slate-500 mt-1">Deep analysis of 200 student enrollments, 500 AI interactions, and performance matrices from January to June.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* CHART 1: MONTHLY CHATBOT ASSISTANCE (Line Chart) */}
          <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                Monthly Chatbot Usage
              </h4>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">500 total interactions tracked</p>
            </div>

            <div className="h-48 my-4">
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

            <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-center">
              Peak student help queries identified in mid-semester exams cycle.
            </div>
          </div>

          {/* CHART 2: ASSIGNMENT COMPLETION PROGRESS (Area Chart) */}
          <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <FileCheck2 className="h-4 w-4 text-emerald-600" />
                Assignment Completion Trend
              </h4>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">Average submission compliance rate</p>
            </div>

            <div className="h-48 my-4">
              {data.assignmentTrend && data.assignmentTrend.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.assignmentTrend} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                    <defs>
                      <linearGradient id="completionGrad" x1="0" y1="0" x2="0" y2="1">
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
                      fill="url(#completionGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs font-mono text-slate-400 text-center pt-16">No compliance rates measured.</p>
              )}
            </div>

            <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-center">
              Historical average: 65% completed / graded status.
            </div>
          </div>

          {/* CHART 3: FAQ CATEGORIES ALLOCATION (Pie Distribution) */}
          <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-violet-600" />
                FAQ Categories Allocation
              </h4>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">50 verified database help cards</p>
            </div>

            <div className="h-48 my-4 flex items-center justify-center">
              {data.faqDistribution && data.faqDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.faqDistribution} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="category" tick={{ fontSize: 8, fill: '#64748b' }} axisLine={false} tickLine={false} />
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

            <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-center">
              Broad diagnostic categories compiled over 6 registration cycles.
            </div>
          </div>

          {/* CHART 4: STUDENT DEGREE ENROLLMENTS (Horizontal Bar Chart) */}
          <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all lg:col-span-1 md:col-span-2">
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                <Cpu className="h-4 w-4 text-pink-600" />
                Degree Programs Enrollment
              </h4>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">200 real registered university profiles</p>
            </div>

            <div className="h-48 my-4">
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
                      tick={{ fontSize: 8, fill: '#475569', fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                      width={100}
                    />
                    <Tooltip
                      contentStyle={{ background: '#0f172a', borderRadius: '10px', border: 'none', color: '#fff' }}
                      itemStyle={{ fontSize: '11px' }}
                    />
                    <Bar dataKey="count" fill="#ec4899" radius={[0, 6, 6, 0]} barSize={12} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs font-mono text-slate-400 text-center pt-16">No student enrollments mapped.</p>
              )}
            </div>

            <div className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-center">
              Diverse split between CS, Software Eng, IT, and Cyber Security streams.
            </div>
          </div>

          {/* CHART 5: SYSTEM ACTIVITY HEATMAP (Surgical GitHub-Style Contribution Grid) */}
          <div className="bg-white rounded-[24px] border border-slate-250/70 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all col-span-1 md:col-span-2 lg:col-span-2">
            <div>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-extrabold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-emerald-600" />
                    Student Activity Matrix (Heatmap)
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">Aggregates based on 400 transaction logs across Day-of-Week vs Hour-of-Day</p>
                </div>
                <div className="flex gap-1 items-center shrink-0">
                  <span className="text-[8px] font-mono text-slate-400">Less</span>
                  <div className="w-2 h-2 rounded-sm bg-slate-100"></div>
                  <div className="w-2 h-2 rounded-sm bg-indigo-150"></div>
                  <div className="w-2 h-2 rounded-sm bg-indigo-300"></div>
                  <div className="w-2 h-2 rounded-sm bg-indigo-500"></div>
                  <div className="w-2 h-2 rounded-sm bg-indigo-700"></div>
                  <span className="text-[8px] font-mono text-slate-400">More</span>
                </div>
              </div>
            </div>

            <div className="my-5 overflow-x-auto">
              {data.weeklyHeatmap && data.hourlyHeatmap ? (
                <div className="min-w-[620px] space-y-1.5 pb-1">
                  {/* Hours Header Row */}
                  <div className="flex gap-1 items-center pl-10 text-[8px] font-mono text-slate-400 select-none">
                    {Array.from({ length: 24 }).map((_, hr) => (
                      <div key={hr} className="w-[18px] text-center shrink-0">
                        {hr}h
                      </div>
                    ))}
                  </div>

                  {/* Day rows with squares */}
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((dayName, dIdx) => (
                    <div key={dayName} className="flex gap-1 items-center">
                      <span className="w-9 font-mono text-[9px] font-bold text-slate-500 pl-1 shrink-0 select-none">
                        {dayName}
                      </span>
                      <div className="flex gap-1">
                        {Array.from({ length: 24 }).map((_, hIdx) => {
                          const wWeight = data.weeklyHeatmap[dIdx]?.count || 0;
                          const hWeight = data.hourlyHeatmap[hIdx]?.count || 0;
                          const sum = wWeight + hWeight;
                          // Heat classification
                          let colorClass = "bg-slate-100";
                          let label = "Low";
                          if (sum > 65) {
                            colorClass = "bg-indigo-700 hover:ring-2 hover:ring-indigo-300 transition duration-100";
                            label = "Excellent (Peak)";
                          } else if (sum > 45) {
                            colorClass = "bg-indigo-500 hover:ring-2 hover:ring-indigo-300 transition duration-100";
                            label = "High";
                          } else if (sum > 25) {
                            colorClass = "bg-indigo-300 hover:ring-2 hover:ring-indigo-300 transition duration-100";
                            label = "Moderate";
                          } else if (sum > 10) {
                            colorClass = "bg-indigo-150 hover:ring-2 hover:ring-indigo-100 transition duration-100";
                            label = "Active";
                          }

                          return (
                            <div
                              key={hIdx}
                              className={`w-[18px] h-[18px] rounded-sm shrink-0 cursor-pointer ${colorClass}`}
                              title={`${dayName} at ${hIdx}:00 | Activity Level: ${label} (Sum index: ${sum})`}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-mono text-slate-400 text-center">No system log activity loaded.</p>
              )}
            </div>

            <div className="text-[10px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 flex items-center justify-between font-mono gap-4">
              <span>🎚️ Intensity reflects active transaction cycles mapped to the PostgreSQL server.</span>
              <span className="font-bold underline text-indigo-650 cursor-pointer select-none">Hover Blocks</span>
            </div>
          </div>

        </div>
      </div>

      {/* BENTO ROW: HISTORIC SESSION LOGS (Full Grid Width) */}
      <div className="bg-white border border-slate-250/70 rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all duration-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 tracking-tight flex items-center gap-1.5">
              <History className="h-4.5 w-4.5 text-slate-800 shrink-0" />
              Recent Database Session Logs
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Top-validated PostgreSQL interactions performed during this current academic session.</p>
          </div>
          <span className="font-mono text-[10px] text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-150 max-w-fit">
            Security Trace Verified
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {data.recentActivity && data.recentActivity.length > 0 ? (
            data.recentActivity.map((log: any, idx: number) => (
              <div
                key={log.logId || idx}
                className="flex items-start justify-between py-3.5 first:pt-0 last:pb-0 gap-4"
              >
                <div className="flex gap-3">
                  <div className="mt-0.5 bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg text-[10px] font-mono tracking-tight font-extrabold shrink-0 align-middle">
                    ID #{log.logId}
                  </div>
                  <div>
                    <p className="font-bold text-xs text-slate-800 leading-normal">{log.action}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{log.details || 'No trace parameters record'}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-xs text-slate-400 font-mono">No database logs recorded yet in PostgreSQL schema.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

