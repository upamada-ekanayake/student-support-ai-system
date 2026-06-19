import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Sparkles,
  BookOpen,
  Plus,
  Trash2,
  CheckCircle,
  HelpCircle,
  Loader2,
  Check
} from 'lucide-react';
import { StudyPlan } from '../types.ts';

interface AIStudyPlannerViewProps {
  apiToken: string;
}

export default function AIStudyPlannerView({ apiToken }: AIStudyPlannerViewProps) {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [weeklyHours, setWeeklyHours] = useState('10');
  const [notes, setNotes] = useState('');
  const [days, setDays] = useState<string[]>(['Monday', 'Wednesday', 'Friday']);

  const [loadingList, setLoadingList] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatedSchedule, setGeneratedSchedule] = useState<any[] | null>(null);
  const [activePlan, setActivePlan] = useState<StudyPlan | null>(null);

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const toggleDay = (day: string) => {
    if (days.includes(day)) {
      setDays(days.filter(d => d !== day));
    } else {
      setDays([...days, day]);
    }
  };

  const fetchPlansAndCourses = async () => {
    try {
      setLoadingList(true);
      const resPlans = await fetch('/api/study-plans', {
        headers: { Authorization: `Bearer ${apiToken}` },
      });
      if (resPlans.ok) {
        const list = await resPlans.json();
        setPlans(list);
        if (list.length > 0) {
          setActivePlan(list[0]);
        }
      }

      const resCourses = await fetch('/api/courses', {
        headers: { Authorization: `Bearer ${apiToken}` },
      });
      if (resCourses.ok) {
        const list = await resCourses.json();
        setCourses(list);
        if (list.length > 0) {
          setSelectedCourse(list[0].courseName);
        }
      }
    } catch (e) {
      console.error('Failed to load scheduler resources:', e);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchPlansAndCourses();
  }, [apiToken]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setGeneratedSchedule(null);
    try {
      const res = await fetch('/api/study-plans/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          courseName: selectedCourse,
          weeklyHours: parseInt(weeklyHours) || 12,
          availableDays: days,
          specificNotes: notes,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.schedule) {
          setGeneratedSchedule(data.schedule);
        }
      }
    } catch (err) {
      console.error('Study schedule gen failed:', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePlan = async () => {
    if (!generatedSchedule) return;
    try {
      const res = await fetch('/api/study-plans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({
          courseName: selectedCourse,
          weeklyHours: parseInt(weeklyHours) || 10,
          scheduleJSON: generatedSchedule,
        }),
      });

      if (res.ok) {
        const saved = await res.json();
        setPlans([saved, ...plans]);
        setActivePlan(saved);
        setGeneratedSchedule(null);
        setNotes('');
        
        // Log custom log action
        await fetch('/api/logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiToken}`,
          },
          body: JSON.stringify({
            action: 'Study Plan Formulated',
            details: `Calculated weekly workload for: ${selectedCourse}`
          })
        });
      }
    } catch (err) {
      console.error('Failed to save study planner:', err);
    }
  };

  const parsedScheduleJSON = (plan: StudyPlan) => {
    try {
      return JSON.parse(plan.scheduleJSON);
    } catch (e) {
      return [];
    }
  };

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="study-planner-root">
      
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold font-sans text-slate-900 tracking-tight flex items-center gap-2">
          <Calendar className="h-6 w-6 text-indigo-600 animate-pulse" />
          Lumina AI Personalised Study Planner
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">
          Formulate intelligent study calendars considering course syllabus difficulty, available target hours, and specific notes.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Planner Inputs (First 5 Cols) */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm space-y-5">
            <h3 className="font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              Configure Schedule Rules
            </h3>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Target Course Stream
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 shadow-sm"
                >
                  {courses.map((c) => (
                    <option key={c.courseId} value={c.courseName}>
                      {c.courseName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Target Study Hours/Week
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="40"
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(e.target.value)}
                    required
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 shadow-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Difficulty Level
                  </label>
                  <select className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 shadow-sm">
                    <option value="balanced">Balanced</option>
                    <option value="intense">Intense Review</option>
                    <option value="foundation">Baseline Intro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Available Study Days
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {weekDays.map(day => {
                    const isSelected = days.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-mono font-bold transition ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-500'
                        }`}
                      >
                        {day.substring(0, 3)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Milestone Targets / Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Include examination preparations, target core algorithms focus areas, or late review days."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100 shadow-sm font-sans"
                />
              </div>

              <button
                type="submit"
                disabled={generating}
                id="generate-plan-btn"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98]"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Calculating Study Vector...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Formulate AI Study Plan
                  </>
                )}
              </button>
            </form>
          </div>

          {/* List of Saved plans */}
          <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-semibold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-slate-500" />
              Saved Study Timetables
            </h4>

            {loadingList ? (
              <div className="flex justify-center p-6">
                <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
              </div>
            ) : plans.length === 0 ? (
              <p className="text-xs font-mono text-slate-400 text-center py-6 border border-dashed border-slate-200 rounded-xl">
                No custom study schedules logged.
              </p>
            ) : (
              <div className="space-y-2.5">
                {plans.map((pl) => {
                  const isActive = activePlan?.planId === pl.planId;
                  return (
                    <button
                      key={pl.planId}
                      onClick={() => {
                        setActivePlan(pl);
                        setGeneratedSchedule(null);
                      }}
                      className={`w-full p-4 rounded-xl text-left border transition-all ${
                        isActive
                          ? 'border-indigo-600 bg-indigo-50/20 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 font-bold mb-1">
                        <span>{pl.weeklyHours} hrs/week</span>
                        <span>{new Date(pl.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h5 className="font-bold text-slate-800 text-xs truncate font-sans">
                        {pl.courseName} Plan
                      </h5>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Schedule Display Page (Last 7 Cols) */}
        <div className="xl:col-span-7">
          {generatedSchedule ? (
            <div className="bg-white p-6 rounded-[24px] border border-indigo-200 shadow-md space-y-6 animate-fade-in">
              <div className="flex items-center justify-between border-b border-indigo-100 pb-4">
                <div>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-indigo-600 block">
                    Syllabus Forecast Synthesis Complete
                  </span>
                  <h3 className="font-bold text-slate-900 text-base font-sans tracking-tight">
                    Temporary AI Generated Timetable
                  </h3>
                </div>
                <button
                  onClick={handleSavePlan}
                  id="save-plan-btn"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-1 shadow-sm transition"
                >
                  <Check className="h-4 w-4" /> Save Schedule
                </button>
              </div>

              {/* Schedule layout display */}
              <div className="space-y-4">
                {generatedSchedule.map((sched: any, idx: number) => (
                  <div key={sched.day || idx} className="p-4 rounded-xl bg-indigo-50/40 border border-indigo-100/60 shadow-sm flex flex-col md:flex-row justify-between gap-4">
                    <div className="md:w-32">
                      <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-[10px] font-bold font-mono">
                        {sched.day}
                      </span>
                      <div className="mt-2 text-[10px] font-mono font-bold text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{sched.session || '10:00 AM - 12:00 PM'}</span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                        {sched.task || 'Review algorithm complexities lists.'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activePlan ? (
            <div className="bg-white p-8 rounded-[24px] border border-slate-200 shadow-sm space-y-6">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                    ACTIVE ACADEMIC TIMETABLE
                  </span>
                  <h3 className="font-bold text-slate-900 text-lg font-sans tracking-tight">
                    {activePlan.courseName} Success Plan
                  </h3>
                </div>
                <div className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-650 font-bold font-mono">
                  {activePlan.weeklyHours} Allocated Hours
                </div>
              </div>

              <div className="space-y-4">
                {parsedScheduleJSON(activePlan).map((sched: any, sIdx: number) => (
                  <div key={sIdx} className="p-4 rounded-xl bg-slate-50 border border-slate-150 shadow-sm flex flex-col md:flex-row justify-between gap-4">
                    <div className="md:w-32 shrink-0">
                      <span className="px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-bold font-mono shadow-sm">
                        {sched.day}
                      </span>
                      <div className="mt-2 text-[10px] font-mono font-bold text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{sched.session}</span>
                      </div>
                    </div>
                    <div className="flex-grow">
                      <p className="text-xs text-slate-700 font-semibold leading-relaxed">
                        {sched.task}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-full bg-slate-50 border border-dashed border-slate-200 rounded-[24px] flex flex-col items-center justify-center p-12 text-center text-slate-400 space-y-3 min-h-[450px]">
              <Calendar className="h-12 w-12 text-slate-300" />
              <p className="text-sm font-semibold text-slate-650">Select a study plan or formulate a new one using AI.</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Generates modular schedules broken down by target week-days, maximizing syllabus retention.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
