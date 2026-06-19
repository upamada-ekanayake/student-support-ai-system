import React, { useState } from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  MessageSquareShare,
  CalendarCheck2,
  Bookmark,
  FileQuestion,
  Megaphone,
  CodeXml,
  LogOut,
  UserRoundPen,
  ExternalLink,
  TrendingUp,
  Cpu,
  User,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { Student } from '../types.ts';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  student: Student;
  onUpdateProfile: (name: string, program: string, year: number) => Promise<void>;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  student,
  onUpdateProfile,
  onLogout,
}: SidebarProps) {
  const [editing, setEditing] = useState(false);
  const [profileName, setProfileName] = useState(student.name);
  const [profileProgram, setProfileProgram] = useState(student.degreeProgram || 'General');
  const [profileYear, setProfileYear] = useState(student.year || 1);
  const [saving, setSaving] = useState(false);

  const coreItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'GPA & Success Engine', icon: TrendingUp },
    { id: 'study-planner', label: 'AI Study Planner', icon: CalendarCheck2 },
    { id: 'chat', label: 'Advisor Counseling AI', icon: MessageSquareShare },
    { id: 'careers', label: 'Resume & Career Coach', icon: UserRoundPen },
    { id: 'rag', label: 'Policy & Custom RAG', icon: Cpu },
  ];

  const resourcesItems = [
    { id: 'assignments', label: 'Assignments Desk', icon: GraduationCap },
    { id: 'courses', label: 'University Courses', icon: Bookmark },
    { id: 'faqs', label: 'FAQs & Directories', icon: FileQuestion },
    { id: 'announcements', label: 'Official Bulletins', icon: Megaphone },
    { id: 'faculty', label: 'Faculty Command Room', icon: ShieldCheck },
    { id: 'settings', label: 'System Settings', icon: Settings },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onUpdateProfile(profileName, profileProgram, profileYear);
    setSaving(false);
    setEditing(false);
  };

  return (
    <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 h-screen overflow-y-auto" id="sidebar-root">
      {/* Brand Logo and Title */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-150">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-base tracking-tight text-slate-900 leading-none">Lumina AI</h1>
            <span className="text-[10px] text-slate-400 font-mono mt-1 block">Support System</span>
          </div>
        </div>
      </div>

      {/* Navigation Space */}
      <div className="flex-1 py-6 px-4 space-y-6">
        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">Academic Space</div>
          <nav className="space-y-1">
            {coreItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  id={`sidebar-tab-${item.id}`}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 text-left ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-[0_2px_8px_rgba(79,70,229,0.08)]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">Resources</div>
          <nav className="space-y-1">
            {resourcesItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  id={`sidebar-tab-${item.id}`}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 text-left ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 shadow-[0_2px_8px_rgba(79,70,229,0.08)]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Student Profile Block inside Bento Sidebar Card */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50 m-4 rounded-2xl border border-slate-150">
        {editing ? (
          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <label className="block text-[9px] font-mono font-bold text-slate-400 uppercase">Change Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[9px] font-mono font-bold text-slate-400 uppercase">Degree Program</label>
              <input
                type="text"
                value={profileProgram}
                onChange={(e) => setProfileProgram(e.target.value)}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
              />
            </div>
            <div>
              <label className="block text-[9px] font-mono font-bold text-slate-400 uppercase">Academic Year</label>
              <select
                value={profileYear}
                onChange={(e) => setProfileYear(parseInt(e.target.value))}
                className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
              >
                <option value={1}>1st Year (Freshman)</option>
                <option value={2}>2nd Year (Sophomore)</option>
                <option value={3}>3rd Year (Junior)</option>
                <option value={4}>4th Year (Senior)</option>
              </select>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] py-1.5 rounded-lg font-semibold transition shadow-sm"
              >
                {saving ? 'Saving...' : 'Confirm'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-[11px] py-1.5 rounded-lg font-semibold transition"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest font-semibold">PostgreSQL Active</span>
              </div>
              <button
                onClick={() => setEditing(true)}
                title="Edit student profile"
                id="edit-profile-btn"
                className="text-slate-400 hover:text-indigo-600 p-1 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 transition"
              >
                <UserRoundPen className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm">
                {student.name.charAt(0)}
              </div>
              <div className="leading-tight overflow-hidden">
                <p className="font-bold text-sm text-slate-900 truncate">{student.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{student.email}</p>
              </div>
            </div>

            <div className="space-y-1.5 pt-2.5 border-t border-slate-200/60 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">Program:</span>
                <span className="text-slate-800 font-bold truncate max-w-[140px]">{student.degreeProgram || 'General Education'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-medium">Class Year:</span>
                <span className="text-slate-800 font-bold">Year {student.year || 1}</span>
              </div>
            </div>

            <button
              onClick={onLogout}
              id="logout-btn"
              className="w-full py-2 bg-white border border-slate-200 hover:border-red-200 hover:text-red-600 rounded-lg text-xs font-semibold shadow-sm transition hover:bg-red-50/50 flex items-center justify-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout system
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

