import React, { useEffect, useState } from 'react';
import {
  User,
  GraduationCap,
  CalendarCheck2,
  Mail,
  ShieldAlert,
  Clock,
  BookOpen,
  Award,
  ChevronRight,
  TrendingUp,
  FileCheck2,
  Database
} from 'lucide-react';
import { Student } from '../types.ts';

interface ProfileViewProps {
  apiToken: string;
}

export default function ProfileView({ apiToken }: ProfileViewProps) {
  const [student, setStudent] = useState<Student | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        // Fetch primary sync record
        const pResponse = await fetch('/api/student', {
          headers: { Authorization: `Bearer ${apiToken}` },
        });
        if (pResponse.ok) {
          const profile = await pResponse.json();
          setStudent(profile);
        }

        // Fetch logs
        const lResponse = await fetch('/api/analytics', {
          headers: { Authorization: `Bearer ${apiToken}` },
        });
        if (lResponse.ok) {
          const stats = await lResponse.json();
          setLogs(stats.recentActivity || []);
        }
      } catch (err) {
        console.error('Failed to sync student dossier:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [apiToken]);

  if (loading || !student) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen bg-[#F8FAFC]">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="text-xs font-mono text-slate-500 font-bold">Syncing profile credentials...</p>
        </div>
      </div>
    );
  }

  const simulatedAcademicRecord = {
    cumulativeGpa: '3.86',
    creditsCompleted: 48,
    creditsInFlight: 12,
    advisorName: 'Dr. Alan Turing',
    advisorEmail: 'alan.turing@university.edu',
    enrolledDate: 'January 10, 2026',
    transcripts: [
      { code: 'CS 101', name: 'Intro to Computation', sem: 'Spring 2026', grade: 'A' },
      { code: 'MATH 201', name: 'Linear Algebra', sem: 'Spring 2026', grade: 'A+' },
      { code: 'CS 201', name: 'Data Structures', sem: 'Fall 2026', grade: 'A-' },
      { code: 'CYBER 201', name: 'Fundamentals of Cryptology', sem: 'Fall 2026', grade: 'B+' }
    ]
  };

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="profile-view-root">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <User className="h-6.5 w-6.5 text-indigo-600" />
          Student Dossier & Credentials
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">Verify registered academic program metadata, supervisor details, and historic transaction activities.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT CARD COLUMN: PRIMARY CARD & ADVISOR (SPAN 1) */}
        <div className="space-y-6">
          
          {/* Primary Profile Widget Card */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-6 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 via-pink-500 to-rose-500" />
            
            <div className="pt-4 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-indigo-100 flex items-center justify-center font-bold text-slate-700 text-3xl shadow-sm">
                {student.name.charAt(0)}
              </div>
              <h3 className="font-sans font-bold text-lg text-slate-800 mt-4 leading-none">{student.name}</h3>
              <p className="text-xs text-slate-400 font-mono mt-2 flex items-center gap-1.5 justify-center">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {student.email}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-left">
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Degree Track</p>
                <p className="text-xs font-semibold text-slate-800 truncate mt-1">{student.degreeProgram || 'General Education'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Graduation Target</p>
                <p className="text-xs font-semibold text-slate-800 mt-1">Class of 2029</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Registration Date</p>
                <p className="text-xs font-semibold text-slate-800 mt-1">{simulatedAcademicRecord.enrolledDate}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider">Academic Year</p>
                <p className="text-xs font-semibold text-slate-800 mt-1">Year {student.year || 1} (Sophomore)</p>
              </div>
            </div>
          </div>

          {/* Academic Supervisor advisor bento card */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              <h4 className="font-bold text-sm text-slate-800">Faculty Advisor</h4>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center font-bold text-indigo-600">
                  T
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">{simulatedAcademicRecord.advisorName}</p>
                  <p className="text-[10px] font-mono text-slate-400">Senior Research Fellow</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed pl-1">
                Reach out to your assigned faculty supervisor for credit overloads, term withdrawing requests, or degree roadmap assessments.
              </p>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100/60 flex justify-between items-center text-[10px] font-mono text-slate-600">
                <span>{simulatedAcademicRecord.advisorEmail}</span>
                <span className="text-indigo-600 font-bold hover:underline cursor-pointer">Email</span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT TRANSCRIPT & LOGS COLUMN: ACADEMIC PROGRESS + LOGS (SPAN 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Transcript GPAs Summary Card */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-800">Transcript Semester Breakdown</h3>
              </div>
              <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-mono text-[10px] font-bold">
                <TrendingUp className="h-3.5 w-3.5" /> GPA: {simulatedAcademicRecord.cumulativeGpa}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {simulatedAcademicRecord.transcripts.map((t, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded uppercase">
                      {t.code}
                    </span>
                    <p className="text-xs font-bold text-slate-800 mt-1 truncate max-w-[180px]">{t.name}</p>
                    <p className="text-[9.5px] text-slate-400 mt-0.5">{t.sem}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-indigo-800 font-mono bg-white p-2 border border-slate-150 rounded-xl shadow-inner">
                      {t.grade}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Security Log audit trail */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Clock className="h-5 w-5 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-800">Security Audit Logs & Logs</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    <th className="pb-2 font-semibold">User Activity</th>
                    <th className="pb-2 font-semibold">Metadata details</th>
                    <th className="pb-2 font-semibold text-right">Server Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.length > 0 ? (
                    logs.slice(0, 4).map((log: any, idx: number) => (
                      <tr key={log.id || idx} className="hover:bg-slate-50/50 transition">
                        <td className="py-2.5 font-semibold text-slate-800 flex items-center gap-1.5">
                          <Database className="h-3.5 w-3.5 text-indigo-400" />
                          {log.action}
                        </td>
                        <td className="py-2.5 text-slate-500 font-mono text-[10px]">{log.details}</td>
                        <td className="py-2.5 text-slate-400 font-mono text-right text-[10.5px]">
                          {new Date(log.timestamp).toLocaleString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-slate-400 font-mono text-[10px]">
                        No past activities retrieved on your user key.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
