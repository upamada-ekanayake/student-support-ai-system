import React, { useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Database,
  Search,
  Sparkles,
  Cpu,
  BookmarkCheck,
  Check,
  Trash2,
  ChevronRight,
  RefreshCw,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';

interface GroundedDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  vectors: number;
  status: 'indexed' | 'processing';
  uploadedAt: string;
}

export default function RAGWorkspaceView() {
  const [documents, setDocuments] = useState<GroundedDocument[]>([
    { id: '1', name: 'Campus_WiFi_Security_Policy.pdf', type: 'PDF', size: '1.4 MB', vectors: 250, status: 'indexed', uploadedAt: '12 mins ago' },
    { id: '2', name: 'CS_401_RAG_Syllabus_2026.pdf', type: 'PDF', size: '2.8 MB', vectors: 412, status: 'indexed', uploadedAt: '2 hours ago' },
    { id: '3', name: 'Late_Assessment_Dossier.txt', type: 'TXT', size: '12 KB', vectors: 45, status: 'indexed', uploadedAt: 'Yesterday' }
  ]);
  const [dragActive, setDragActive] = useState(false);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      addNewDoc(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addNewDoc(e.target.files[0]);
    }
  };

  const addNewDoc = (file: File) => {
    const sizeStr = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${(file.size / 1024).toFixed(0)} KB`;
    
    // Create new indexed doc
    const newDoc: GroundedDocument = {
      id: String(Date.now()),
      name: file.name,
      type: file.name.split('.').pop()?.toUpperCase() || 'TXT',
      size: sizeStr,
      vectors: Math.floor(Math.random() * 120) + 15,
      status: 'indexed',
      uploadedAt: 'Just now'
    };
    setDocuments(prev => [newDoc, ...prev]);
  };

  const handleDelete = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    
    setTimeout(() => {
      // Synthesized RAG search results matching typical university queries
      let chunks = [
        { doc: 'CS_401_RAG_Syllabus_2026.pdf', score: 0.94, text: 'Milestone 2 is due on Week 8 (Friday, April 17) covering vector store backends and cosine similarities configurations' },
        { doc: 'Late_Assessment_Dossier.txt', score: 0.81, text: 'Students can request an assessment deadline extension only if submitted via diagnostic medical portal 48 hours in advance' },
        { doc: 'Campus_WiFi_Security_Policy.pdf', score: 0.72, text: 'Lumina-Secure campus wireless operates under zero-trust WPA3 credentials using student active directory accounts' }
      ];
      setResults(chunks);
      setSearching(false);
    }, 1200);
  };

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="rag-workspace-root">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Cpu className="h-6.5 w-6.5 text-indigo-600" />
          Multi-Modal RAG Document Hub
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">Index student notes, course reference guides, and slide decks to ground Gemini response accuracy.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: INTERACTIVE FILE UPLOADER & LIST (SPAN 2) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Drag & Drop Card */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border rounded-3xl p-8 text-center transition cursor-pointer relative flex flex-col items-center justify-center space-y-4 hover:border-indigo-500/80 hover:bg-indigo-50/20 group shadow-sm bg-white border-slate-200/80 ${
              dragActive ? 'border-indigo-600 bg-indigo-50/40 border-dashed' : 'border-slate-200 bg-white'
            }`}
          >
            <div className="p-4 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100 group-hover:scale-105 transition-transform duration-150">
              <Upload className="h-6.5 w-6.5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-800">Drag and Drop Document Files Here</p>
              <p className="text-[10px] text-slate-400 font-mono mt-1">Supports PDF, TXT, DOCX, MD (Maximum 15 MB files)</p>
            </div>
            <button className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[11px] font-semibold tracking-tight shadow-sm hover:bg-slate-800 transition">
              Browse Local Drives/Workspace
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.txt,.docx,.md"
              className="hidden"
            />
          </div>

          {/* Document list */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Database className="h-4.5 w-4.5 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-800">Vectorized Storage Registry</h3>
              </div>
              <span className="font-mono text-[9px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-bold uppercase">
                {documents.length} Files Active
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {documents.map((doc) => (
                <div key={doc.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 bg-slate-50 text-slate-500 rounded-lg shrink-0 border border-slate-100 flex items-center justify-center">
                      <FileText className="h-4.5 w-4.5 text-indigo-600" />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs font-semibold text-slate-800 truncate" title={doc.name}>
                        {doc.name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] font-mono font-bold bg-indigo-50 text-indigo-700 px-1.5 rounded uppercase">
                          {doc.type}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {doc.size}
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          •
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {doc.uploadedAt}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 font-mono">
                    <div className="text-right">
                      <span className="text-xs text-slate-700 font-bold font-mono">
                        {doc.vectors}
                      </span>
                      <p className="text-[8px] text-slate-400 uppercase tracking-widest font-semibold">chunks</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <Check className="h-3 w-3" /> Ready
                      </span>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: RAG GROUNDING QUERY CONSOLE */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                <Search className="h-4.5 w-4.5 text-indigo-600" />
                <h3 className="font-bold text-sm text-slate-800">RAG Semantic Search Test</h3>
              </div>
              <p className="text-xs text-slate-400 leading-normal">
                Execute grounded testing queries to inspect what chunks the vector store retrieves first for prompt reinforcement.
              </p>

              <form onSubmit={handleSearch} className="mt-4 space-y-2.5">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. 'When is CS 401 milestone due?'"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-indigo-600 focus:bg-white text-slate-800 placeholder-slate-400"
                />
                <button
                  type="submit"
                  disabled={searching || !query.trim()}
                  className="w-full bg-slate-900 border border-slate-950 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-slate-800 transition flex items-center justify-center gap-1.5"
                >
                  {searching ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Retrieving indices...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Expose Vector Chunks
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Grounding Results blocks */}
            <div className="mt-6 flex-1 flex flex-col justify-end space-y-3">
              {results ? (
                <div className="space-y-3.5">
                  <div className="text-[10px] uppercase font-mono font-bold text-indigo-600 tracking-wider flex items-center justify-between">
                    <span>Ranked Retrievals</span>
                    <span>Cosine Metric</span>
                  </div>
                  <div className="space-y-2.5 max-h-56 overflow-y-auto">
                    {results.map((res, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-slate-500 font-bold truncate max-w-[130px]">{res.doc}</span>
                          <span className="text-[9px] font-mono text-indigo-700 font-extrabold">{(res.score * 100).toFixed(0)}% Match</span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-normal font-sans italic">
                          "{res.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 text-center border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50 font-mono text-[10px] text-slate-400">
                  <HelpCircle className="h-5 w-5 text-slate-300 mx-auto mb-1.5 animate-bounce" />
                  No test results evaluated. Enter queries above.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
