import React, { useEffect, useState } from 'react';
import { FileQuestion, ChevronRight, ChevronDown, Sparkles, Filter, AlertCircle } from 'lucide-react';
import { FAQ } from '../types.ts';

interface FAQsViewProps {
  apiToken: string;
}

export default function FAQsView({ apiToken }: FAQsViewProps) {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchFaqs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/faqs', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (!res.ok) throw new Error('Unresolved request on FAQs.');
      const data = await res.json();
      setFaqs(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to load FAQ directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [apiToken]);

  const toggleExpand = (id: number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const categories = ['All', 'Academic', 'Facilities', 'IT Support', 'Finance'];

  const filteredFaqs = selectedCategory === 'All'
    ? faqs
    : faqs.filter((f) => f.category.toLowerCase() === selectedCategory.toLowerCase());

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-950"></div>
        <p className="text-sm font-mono text-slate-500 mt-2">Loading interactive FAQ directory...</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200/60 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileQuestion className="h-6 w-6 text-slate-800" />
            FAQs & Directory
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Commonly raised administration, technical, and campus life answers.
          </p>
        </div>

        {/* Categories filters */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 overflow-x-auto shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setExpandedId(null);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition ${
                selectedCategory === cat ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="p-5 bg-red-50 text-red-800 rounded-xl border border-red-200/60 font-mono text-xs flex gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
          <span>Error pulling directory listings: {error}</span>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.faqId;
            return (
              <div
                key={faq.faqId}
                className="bg-white border border-slate-250/70 rounded-[24px] transition duration-155 overflow-hidden shadow-sm hover:border-slate-350 hover:shadow-md"
              >
                <button
                  onClick={() => toggleExpand(faq.faqId)}
                  id={`faq-item-${faq.faqId}`}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left font-bold text-sm text-slate-900 tracking-tight hover:bg-slate-50/20"
                >
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 inline-block text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-indigo-50 border border-indigo-100/50 text-indigo-700">
                      {faq.category}
                    </span>
                    <span className="leading-snug">{faq.question}</span>
                  </span>
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-6 pb-6 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-50 bg-slate-50/20">
                    <p className="whitespace-pre-line pl-0.5">{faq.answer}</p>
                    <div className="mt-4 pt-4 border-t border-dashed border-slate-100 flex items-center gap-1.5 font-mono text-[10px] text-slate-400">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Was this academic grounding help resolve your query?
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
