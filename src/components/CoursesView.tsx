import React, { useEffect, useState } from 'react';
import { Bookmark, User2, MapPin, AlignLeft, AlertCircle } from 'lucide-react';
import { Course } from '../types.ts';

interface CoursesViewProps {
  apiToken: string;
}

export default function CoursesView({ apiToken }: CoursesViewProps) {
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/courses', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (!res.ok) throw new Error('Unresolved courses API response.');
      const data = await res.json();
      setCoursesList(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [apiToken]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-950"></div>
        <p className="text-sm font-mono text-slate-500 mt-2">Loading university curriculum catalogs...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Page Title */}
      <div className="border-b border-slate-200/60 pb-5">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Bookmark className="h-6 w-6 text-slate-800" />
          University Courses Catalogue
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Explore registered syllabus details, course coordinators, and term scopes.
        </p>
      </div>

      {error ? (
        <div className="p-5 bg-red-50 text-red-800 rounded-xl border border-red-200/60 font-mono text-xs flex gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span>Error loading courses: {error}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coursesList.map((course) => (
            <div
              key={course.courseId}
              className="bg-white border border-slate-250/70 hover:border-slate-350 rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Course Badge */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] font-bold text-indigo-700 bg-indigo-50/85 px-2.5 py-1 rounded-full border border-indigo-150">
                    ID #{course.courseId}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    {course.semester}
                  </span>
                </div>

                {/* Course Title */}
                <h3 className="font-extrabold text-base text-slate-900 tracking-tight leading-snug">
                  {course.courseName}
                </h3>

                {/* Lecturer */}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <User2 className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>Lecturer: <strong className="text-slate-800 font-extrabold">{course.lecturer}</strong></span>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                  {course.description}
                </p>
              </div>

              {/* Card Footer tags */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400"></span> Core Curriculum
                </span>
                <span className="text-indigo-600 font-bold hover:underline cursor-pointer">View Syllabus</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
