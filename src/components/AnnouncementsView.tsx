import React, { useEffect, useState } from 'react';
import { Megaphone, Calendar, HelpCircle, FileText, AlertCircle } from 'lucide-react';
import { Announcement } from '../types.ts';

interface AnnouncementsViewProps {
  apiToken: string;
}

export default function AnnouncementsView({ apiToken }: AnnouncementsViewProps) {
  const [announcementsList, setAnnouncementsList] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/announcements', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (!res.ok) throw new Error('Unresolved query on newsletters API.');
      const data = await res.json();
      setAnnouncementsList(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load newsletters stream.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, [apiToken]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-950"></div>
        <p className="text-sm font-mono text-slate-500 mt-2">Connecting official university bulletins...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Title */}
      <div className="border-b border-slate-200/60 pb-5">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Megaphone className="h-6 w-6 text-slate-800" />
          University Support Bulletins
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Stay informed about registration updates, campus circulars, and academic highlights.
        </p>
      </div>

      {error ? (
        <div className="p-5 bg-red-50 text-red-800 rounded-xl border border-red-200/60 font-mono text-xs flex gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span>Error pulling bulletin boards: {error}</span>
        </div>
      ) : (
        <div className="space-y-6">
          {announcementsList.map((item) => (
            <div
              key={item.announcementId}
              className="bg-white border border-slate-250/70 rounded-[24px] p-6 hover:border-slate-350 hover:shadow-md transition duration-150 shadow-sm"
            >
              <div className="space-y-3">
                {/* Meta details */}
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Posted {new Date(item.postedDate).toLocaleDateString([], { dateStyle: 'long' })}</span>
                </div>

                {/* Title */}
                <h3 className="font-bold text-base text-slate-900 tracking-tight leading-snug">
                  {item.title}
                </h3>

                {/* Content */}
                <p className="text-xs text-slate-500 leading-relaxed whitespace-pre-wrap">
                  {item.content}
                </p>
              </div>

              {/* Action */}
              <div className="mt-5 pt-4 border-t border-slate-50 flex items-center justify-between text-[11px] font-mono text-indigo-600 font-semibold cursor-pointer hover:underline">
                <span>View Full Admin circular</span>
                <span>AISTUDIO-V1</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
