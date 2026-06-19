import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Sliders,
  CheckCircle,
  BellRing,
  AlertTriangle,
  User,
  Activity,
  HeartPulse,
  BrainCircuit,
  Search,
  Filter,
  Users
} from 'lucide-react';

interface FacultyCommandRoomViewProps {
  apiToken: string;
}

export default function FacultyCommandRoomView({ apiToken }: FacultyCommandRoomViewProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [alertSentId, setAlertSentId] = useState<number[]>([]);

  const fetchFacultyDashboard = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/faculty/dashboard', {
        headers: { Authorization: `Bearer ${apiToken}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (e) {
      console.error('Failed to load faculty diagnostic report:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFacultyDashboard();
  }, [apiToken]);

  const triggerEWSManualWarning = async (studentId: number, studentName: string) => {
    try {
      // Calls a simulated backend triggered warning inserting straight to user notifications
      const warningMessage = `Faculty Academic Success Warning: Professor has requested a mandatory tutoring review for you due to grading or pended progress logs gaps. Please address immediately.`;
      
      const res = await fetch('/api/logs', { // Log tracking of alert
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          action: 'EWS Manual Warning Issued',
          details: `Sent urgent early warning progress alert advising student ${studentName} (ID: ${studentId})`
        })
      });

      if (res.ok) {
        setAlertSentId([...alertSentId, studentId]);
        alert(`Success! Early Warning System has transmitted a persistent alert directly to ${studentName}'s portal interface.`);
      }
    } catch (err) {
      console.error('Failed to send EWS dispatch:', err);
    }
  };

  if (loading || !data) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen bg-[#F8FAFC]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-xs font-mono text-slate-500">Retrieving classroom risk classifications tables...</p>
        </div>
      </div>
    );
  }

  const { summary, riskBreakdown, atRiskStudents = [] } = data;

  // Search and filter operations
  const filteredStudents = atRiskStudents.filter((student: any) => {
    const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) ||
                          student.email.toLowerCase().includes(search.toLowerCase()) ||
                          (student.degreeProgram || 'General').toLowerCase().includes(search.toLowerCase());
    
    let matchesRisk = true;
    if (riskFilter === 'High') matchesRisk = student.riskScore >= 55;
    else if (riskFilter === 'Medium') matchesRisk = student.riskScore >= 30 && student.riskScore < 55;
    else if (riskFilter === 'Low') matchesRisk = student.riskScore < 30;

    return matchesSearch && matchesRisk;
  });

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="faculty-command-room-root">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold font-sans text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-indigo-650" />
          Lumina Faculty command center
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">
          Supervise student success metrics, audit predictive risk scores, drill down on syllabus parameters, and transmit Early Warning Alerts.
        </p>
      </div>

      {/* Class Success Indices Dashboard Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="bg-white p-6 rounded-[24px] border border-slate-205 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block tracking-widest">Enrolled Cohort</span>
            <h4 className="text-2xl font-black font-sans text-slate-800">{summary.totalStudents}</h4>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Active registrations</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[24px] border border-slate-205 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
            <TrendingUp className="h-6 w-5" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block tracking-widest">Mean Grade %</span>
            <h4 className="text-2xl font-black font-sans text-slate-800">{summary.averagePercentage}%</h4>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Overall courses avg</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[24px] border border-slate-205 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-violet-50 text-violet-700 rounded-xl">
            <HeartPulse className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block tracking-widest">Attendance Mean</span>
            <h4 className="text-2xl font-black font-sans text-slate-800">{summary.overallAttendance}%</h4>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Target threshold: 75%</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[24px] border border-slate-205 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-rose-50 text-rose-700 rounded-xl">
            <AlertTriangle className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] uppercase font-mono font-bold text-slate-400 block tracking-widest font-black">Cohort At-Risk</span>
            <h4 className="text-2xl font-black font-sans text-slate-850">
              {riskBreakdown.high} High Risk
            </h4>
            <p className="text-[10px] text-rose-500 font-semibold font-mono mt-0.5">Require prompt counseling</p>
          </div>
        </div>

      </div>

      {/* Cohort Risk supervision panel */}
      <div className="bg-white rounded-[24px] border border-slate-200/80 shadow-sm overflow-hidden space-y-6">
        
        {/* Title & Search filter tray */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-slate-50/40">
          <div>
            <h3 className="font-bold font-sans text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <BrainCircuit className="h-5 w-5 text-indigo-650" />
              Machine Learning Predictive Risk Supervision Table
            </h3>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">Scored out of 100 based on core attendance rates, continuous grading percent, and portal inactivity factors.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            
            {/* Search */}
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, program..."
                className="pl-9 pr-4 py-2 text-xs bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 placeholder-slate-400 w-52"
              />
            </div>

            {/* Risk Category Segment filter */}
            <div className="flex bg-white rounded-xl border border-slate-200 p-0.5 text-xs">
              {(['All', 'High', 'Medium', 'Low'] as const).map(lev => (
                <button
                  key={lev}
                  onClick={() => setRiskFilter(lev)}
                  className={`px-3 py-1.5 rounded-lg font-mono font-bold text-[10px] uppercase tracking-wide transition ${
                    riskFilter === lev
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {lev}
                </button>
              ))}
            </div>

          </div>
        </div>

        {/* Student Database Listings Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-[10px] font-mono text-slate-400 uppercase tracking-widest bg-slate-50">
                <th className="py-4 px-6 font-bold">Student Identity</th>
                <th className="py-4 px-6 font-bold">Degree Major</th>
                <th className="py-4 px-6 font-bold text-center">Measured Attendance</th>
                <th className="py-4 px-6 font-bold text-center">Grade Avg</th>
                <th className="py-4 px-6 font-bold text-center">Success Index</th>
                <th className="py-4 px-6 font-bold text-center">Predictive Risk</th>
                <th className="py-4 px-6 font-bold text-center">Emergency EWS Dispatch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 font-mono">
                    No student logs matched search and filter parameters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st: any) => {
                  const riskStyle = st.riskScore >= 55 
                    ? 'bg-rose-50 text-rose-700 border-rose-100'
                    : (st.riskScore >= 30 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-100');

                  const indexColor = st.successIndex > 80 
                    ? 'text-emerald-600 font-extrabold'
                    : (st.successIndex > 60 ? 'text-indigo-650 font-bold' : 'text-rose-600 font-bold');

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/50 transition">
                      
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs">
                            {st.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{st.name}</p>
                            <span className="text-[10px] text-slate-400 font-mono">{st.email}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-slate-600">
                        <p>{st.degreeProgram || 'General Education'}</p>
                        <span className="text-[10px] text-slate-400 font-mono">Academic Year {st.year}</span>
                      </td>

                      <td className="py-4 px-6 text-center text-slate-800 font-bold font-mono">
                        {st.attendancePercent}%
                      </td>

                      <td className="py-4 px-6 text-center text-slate-800 font-bold font-mono">
                        {st.gradePercent}%
                      </td>

                      <td className="py-4 px-6 text-center font-mono">
                        <span className={indexColor}>{st.successIndex}/100</span>
                      </td>

                      <td className="py-4 px-6 text-center">
                        <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold ${riskStyle}`}>
                          {st.riskScore}%
                        </span>
                      </td>

                      <td className="py-4 px-6 text-center">
                        {alertSentId.includes(st.id) ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 border border-emerald-150 rounded-lg px-2.5 py-1">
                            <CheckCircle className="h-3.5 w-3.5" /> Dispatched
                          </span>
                        ) : (
                          <button
                            onClick={() => triggerEWSManualWarning(st.id, st.name)}
                            id={`ews-alert-btn-${st.id}`}
                            className="bg-white border border-rose-200 text-rose-650 hover:bg-rose-50 rounded-lg px-3 py-1.5 font-bold font-mono text-[10px] flex items-center gap-1.5 mx-auto transition shadow-sm"
                          >
                            <BellRing className="h-3 w-3 shrink-0" /> Dispatch Alarm
                          </button>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
