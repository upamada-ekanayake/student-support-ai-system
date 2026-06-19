import React, { useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { Assignment } from '../types.ts';

interface AssignmentsViewProps {
  apiToken: string;
}

export default function AssignmentsView({ apiToken }: AssignmentsViewProps) {
  const [tasks, setTasks] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('All');

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/assignments', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (!res.ok) throw new Error('Unresolved assignments query response.');
      const data = await res.json();
      setTasks(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [apiToken]);

  const handleToggleStatus = async (item: Assignment) => {
    // Cycles statuses for interactive client play: Pending -> In Progress -> Submitted -> Graded -> Pending
    let nextStatus = 'Pending';
    if (item.status === 'Pending') nextStatus = 'In Progress';
    else if (item.status === 'In Progress') nextStatus = 'Submitted';
    else if (item.status === 'Submitted') nextStatus = 'Graded';

    try {
      const response = await fetch(`/api/assignments/${item.assignmentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) throw new Error('Failed to update task.');
      const updated = await response.json();

      // Update state
      setTasks((prev) =>
        prev.map((t) => (t.assignmentId === item.assignmentId ? { ...t, status: nextStatus } : t))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update assignment state.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Graded':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Submitted':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Submitted':
      case 'Graded':
        return <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />;
      case 'In Progress':
        return <Clock className="h-5 w-5 text-blue-500 shrink-0 animate-pulse" />;
      default:
        return <Circle className="h-5 w-5 text-slate-300 shrink-0 hover:text-indigo-400" />;
    }
  };

  const filteredTasks = filter === 'All' ? tasks : tasks.filter((t) => t.status === filter);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-950"></div>
        <p className="text-sm font-mono text-slate-500 mt-2">Connecting assignments tables...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200/60 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarCheck2 className="h-6 w-6 text-slate-800" />
            Class Assignments Desk
          </h2>
          <p className="text-sm text-slate-500 mt-1">Review deadlines, complete submissions, and track grading outcomes.</p>
        </div>

        {/* Filter Bar */}
        <div className="flex gap-1.5 overflow-x-auto bg-slate-100 p-1 rounded-xl border border-slate-200/60 shrink-0">
          {['All', 'Pending', 'In Progress', 'Submitted', 'Graded'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition shrink-0 ${
                filter === f ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="p-5 bg-red-50 text-red-800 rounded-[24px] border border-red-200/60 font-mono text-xs flex gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span>Error loading assignments: {error}</span>
        </div>
      ) : (
        <div className="bg-white border border-slate-250/70 rounded-[24px] shadow-sm divide-y divide-slate-100 overflow-hidden">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-800">No Assignments Found</p>
              <p className="text-xs text-slate-400 mt-1">There are no assignments matching status "{filter}".</p>
            </div>
          ) : (
            filteredTasks.map((item) => (
              <div
                key={item.assignmentId}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/40 transition duration-150"
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => handleToggleStatus(item)}
                    title="Toggle Task Status Progress Cycle"
                    id={`toggle-assignment-status-${item.assignmentId}`}
                    className="mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-600/10 rounded-full"
                  >
                    {getStatusIcon(item.status)}
                  </button>
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-slate-900 leading-snug">{item.title}</h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
                      <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded font-medium">
                        {item.courseName || `Course #${item.courseId}`}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        Deadline: {new Date(item.deadline).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${getStatusBadge(item.status)}`}>
                    {item.status}
                  </span>
                  <button
                    onClick={() => handleToggleStatus(item)}
                    id={`cycle-assignment-btn-${item.assignmentId}`}
                    className="text-xs font-mono text-indigo-600 hover:text-indigo-800 hover:underline shrink-0"
                  >
                    Cycle Status
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
