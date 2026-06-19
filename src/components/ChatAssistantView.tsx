import React, { useEffect, useState, useRef } from 'react';
import {
  Sparkles,
  Send,
  Upload,
  FileText,
  Trash2,
  Paperclip,
  Check,
  RefreshCw,
  MessageSquare,
  Bot,
  User,
  GraduationCap,
  Sparkle
} from 'lucide-react';
import { ChatMessage } from '../types.ts';

interface ChatAssistantViewProps {
  apiToken: string;
}

export default function ChatAssistantView({ apiToken }: ChatAssistantViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [chatMode, setChatMode] = useState<'general' | 'advisor'>('general');
  const [advisorSessions, setAdvisorSessions] = useState<any[]>([]);
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchChats = async () => {
    try {
      const response = await fetch('/api/chats', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (response.ok) {
        const history = await response.json();
        setMessages(history);
      }
    } catch (error) {
      console.error('Error fetching chat history:', error);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/advisor/sessions', {
        headers: {
          Authorization: `Bearer ${apiToken}`,
        },
      });
      if (response.ok) {
        const list = await response.json();
        setAdvisorSessions(list);
      }
    } catch (err) {
      console.error('Error fetching advisor sessions:', err);
    }
  };

  useEffect(() => {
    fetchChats();
    fetchSessions();
  }, [apiToken, chatMode]);

  // Autoscroll chats
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const queryText = customText || input;
    if (!queryText.trim() && !selectedFile) return;

    setLoading(true);
    setInput('');

    // Optimistically add user text message
    const tempUserMessage: ChatMessage = {
      chatId: Date.now(),
      query: selectedFile ? `[Document Attached: ${selectedFile.name}] ${queryText}` : queryText,
      response: '',
      timestamp: new Date().toISOString(),
    };
    
    // Add spacer so user sees their text instantly
    setMessages((prev) => [...prev, tempUserMessage]);

    try {
      let response;
      if (chatMode === 'advisor') {
        // Calling Dedicated Professor Advisor AI endpoint
        response = await fetch('/api/advisor/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiToken}`,
          },
          body: JSON.stringify({ query: queryText }),
        });

        if (!response.ok) throw new Error('System failed to process advisor request.');
        const parsed = await response.json();
        
        const finalMessage: ChatMessage = {
          chatId: parsed.session?.sessionId || Date.now() + 2,
          query: queryText,
          response: parsed.reply,
          timestamp: new Date().toISOString(),
        };

        setMessages((prev) => {
          const filtered = prev.filter(m => m.chatId !== tempUserMessage.chatId);
          return [...filtered, finalMessage];
        });
        fetchSessions(); // Refresh historic session table logs

      } else {
        if (selectedFile) {
          // Document Query (RAG call)
          response = await fetch('/api/chats/document', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiToken}`,
            },
            body: JSON.stringify({
              fileName: selectedFile.name,
              fileBase64: selectedFile.base64,
              mimeType: selectedFile.mimeType,
              query: queryText || 'Summarize this document and tell me what it is about.',
            }),
          });
        } else {
          // Simple chat query call
          response = await fetch('/api/chats', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiToken}`,
            },
            body: JSON.stringify({ query: queryText }),
          });
        }

        if (!response.ok) throw new Error('System failed to process AI request.');
        const finalMessage = await response.json();

        setMessages((prev) => {
          const filtered = prev.filter(m => m.chatId !== tempUserMessage.chatId);
          return [...filtered, finalMessage];
        });
      }

      // Reset document state on success
      setSelectedFile(null);
    } catch (err: any) {
      console.error(err);
      setSelectedFile(null);
      setMessages((prev) => {
        const filtered = prev.filter(m => m.chatId !== tempUserMessage.chatId);
        return [
          ...filtered,
          {
            chatId: Date.now() + 1,
            query: queryText,
            response: '⚠️ I apologise, but the AI module encountered an error processing your prompt. Verify that your API keys are active or try again later.',
            timestamp: new Date().toISOString(),
          }
        ];
      });
    } finally {
      setLoading(false);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const processFile = async (file: File) => {
    if (!file) return;
    setUploadLoading(true);
    try {
      const b64 = await fileToBase64(file);
      setSelectedFile({
        name: file.name,
        base64: b64,
        mimeType: file.type || 'text/plain',
      });
    } catch (err) {
      console.error('Failed to parse file:', err);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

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
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const generalSuggestionChips = [
    'Recommend a 5-step stress study technique',
    'How do I request an assignment extension?',
    'What courses are available in fall?',
  ];

  const advisorSuggestionChips = [
    'Help me plan my GPA for graduate programs',
    'What specialization paths do you recommend for computer science?',
    'I want a career in high-paying cloud software engineering',
  ];

  const currentChips = chatMode === 'advisor' ? advisorSuggestionChips : generalSuggestionChips;

  return (
    <div className="flex-1 flex h-screen overflow-hidden bg-[#F8FAFC]">
      
      {/* Sidebar for Advisor Counseling History */}
      {chatMode === 'advisor' && (
        <aside className="w-80 border-r border-slate-200 bg-white h-full overflow-y-auto flex flex-col p-6 shrink-0 hidden lg:flex" id="advisor-session-rail">
          <div className="mb-6">
            <h4 className="font-sans font-bold text-slate-800 text-sm tracking-tight flex items-center gap-1.5">
              <GraduationCap className="h-4.5 w-4.5 text-indigo-600 animate-bounce" />
              Advisor Sessions Ledger
            </h4>
            <p className="text-[10px] text-slate-400 font-mono mt-0.5">Syllabus recommendations cached from active database.</p>
          </div>

          <div className="flex-1 space-y-4">
            {advisorSessions.length === 0 ? (
              <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-slate-400 text-xs font-mono">
                No active advisor session notes generated. Query advisor to seed.
              </div>
            ) : (
              advisorSessions.map((sess, idx) => (
                <div key={sess.sessionId || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 font-bold">
                    <span>{sess.advisorName}</span>
                    <span>{new Date(sess.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="font-semibold text-slate-700 font-sans">"{sess.notes.substring(0, 70)}..."</p>
                  <p className="text-[10px] text-indigo-600 leading-relaxed font-mono">
                    <span className="font-bold">Pathway Suggestion:</span> {sess.pathwaySuggestions?.substring(0, 100)}...
                  </p>
                </div>
              ))
            )}
          </div>
        </aside>
      )}

      {/* Main Chat Body */}
      <div className="flex-grow flex flex-col h-full overflow-hidden">
        {/* Header with toggle */}
        <div className="px-8 py-5 border-b border-slate-200/80 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              {chatMode === 'advisor' ? (
                <>
                  <GraduationCap className="h-5.5 w-5.5 text-indigo-600" />
                  Advisor Counseling Professor AI
                </>
              ) : (
                <>
                  <Bot className="h-5.5 w-5.5 text-slate-800" />
                  Academic Support Chatbot AI
                </>
              )}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono">
              {chatMode === 'advisor'
                ? 'Grounds active grade average & attendance levels for pathway recommendations.'
                : 'Powered by Google Gemini 3.5-flash with general university FAQ context grounding.'}
            </p>
          </div>

          {/* Mode Selector Segment Control */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/50">
            <button
              onClick={() => setChatMode('general')}
              className={`px-3 py-1.5 text-[11px] font-mono font-bold rounded-lg transition-all ${
                chatMode === 'general'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              General AI Assistant
            </button>
            <button
              onClick={() => setChatMode('advisor')}
              className={`px-3 py-1.5 text-[11px] font-mono font-bold rounded-lg transition-all ${
                chatMode === 'advisor'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Advisor Professor
            </button>
          </div>
        </div>

        {/* Messages Window */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-5" style={{ scrollbarWidth: 'thin' }}>
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto text-center space-y-6 pt-12">
              <div className="inline-flex p-3 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100 shadow-inner">
                <Sparkles className="h-8 w-8 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  {chatMode === 'advisor' ? 'Professor Turing’s Advisor Hub' : 'Welcome to Academic Gemini Hub'}
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                  {chatMode === 'advisor'
                    ? 'Get expert guidelines on target GPAs, matching careers, elective courses, and research pathways derived from your grading records.'
                    : 'Ask me academic concepts, query course lecturer names, review campus wifi rules, request study advice, or upload study notes PDF for a swift RAG summary list!'}
                </p>
              </div>

              {/* Quick Suggestions Chips */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                {currentChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(undefined, chip)}
                    className="p-3 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/80 text-left text-xs font-semibold text-slate-700 rounded-xl transition duration-150 shadow-sm leading-normal active:scale-[0.98]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((msg, i) => (
                <div key={msg.chatId || i} className="space-y-4">
                  {/* User Message */}
                  <div className="flex items-start gap-3 justify-end text-right">
                    <div className="bg-slate-900 text-slate-100 rounded-2xl rounded-tr-none py-3 px-4.5 max-w-[85%] text-xs shadow-sm leading-relaxed text-left block">
                      <p className="whitespace-pre-wrap">{msg.query}</p>
                      <span className="block text-[8px] font-mono text-slate-400 mt-1.5 text-right">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-slate-305 border border-slate-400/20 flex items-center justify-center text-slate-700 font-bold text-[10px] uppercase font-mono shrink-0">
                      <User className="h-4 w-4" />
                    </div>
                  </div>

                  {/* Bot Message */}
                  <div className="flex items-start gap-3 text-left">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${chatMode === 'advisor' ? 'bg-amber-100 text-amber-700 border border-amber-250' : 'bg-indigo-50 text-indigo-600 border border-indigo-205'}`}>
                      {chatMode === 'advisor' ? <GraduationCap className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                    </div>
                    <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-none py-3.5 px-4.5 max-w-[85%] text-xs shadow-sm leading-relaxed">
                      {msg.response ? (
                        <div className="prose prose-sm prose-slate max-w-none text-slate-700 space-y-2">
                          {msg.response.split('\n').map((line, lIdx) => {
                            const trimmed = line.trim();
                            if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
                              return <li key={lIdx} className="ml-4 list-disc marker:text-indigo-400">{trimmed.slice(2)}</li>;
                            }
                            if (/^\d+\.\s/.test(trimmed)) {
                              return <li key={lIdx} className="ml-4 list-decimal marker:text-indigo-400 font-semibold">{trimmed.replace(/^\d+\.\s/, '')}</li>;
                            }
                            if (trimmed.startsWith('### ')) {
                              return <h4 key={lIdx} className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold mt-2 pb-0.5 border-b border-dashed border-slate-100">{trimmed.substring(4)}</h4>;
                            }
                            if (trimmed.startsWith('## ')) {
                              return <h3 key={lIdx} className="text-sm font-bold text-slate-900 mt-2">{trimmed.substring(3)}</h3>;
                            }
                            
                            // Convert bold markdown (**text**)
                            const parts = line.split(/(\*\*.*?\*\*)/g);
                            return (
                              <p key={lIdx} className="leading-relaxed whitespace-pre-wrap">
                                {parts.map((part, pIdx) => {
                                  if (part.startsWith('**') && part.endsWith('**')) {
                                    return <strong key={pIdx} className="text-slate-950 font-bold">{part.slice(2, -2)}</strong>;
                                  }
                                  return part;
                                })}
                              </p>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-400 animate-pulse">
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Consulting credentials & database indexes...
                        </span>
                      )}
                      <span className="block text-[8px] font-mono text-slate-400 mt-1.5">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-start gap-3 mt-3 animate-pulse">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${chatMode === 'advisor' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-50 text-indigo-600'}`}>
                    {chatMode === 'advisor' ? <GraduationCap className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  </div>
                  <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-none py-3.5 px-4.5 text-xs text-slate-400 shadow-sm font-mono flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    {chatMode === 'advisor' ? 'Professor Turing is planning pathway suggestions...' : 'Gemini is consulting RAG resources...'}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input tray */}
        <div className="p-6 bg-white border-t border-slate-200/80 shrink-0">
          <div className="max-w-3xl mx-auto space-y-4">
            
            {/* Draggable File Area (Only shown in General RAG support mode) */}
            {chatMode === 'general' && (
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`border rounded-xl px-4 py-3 transition text-center relative flex flex-wrap items-center justify-between gap-3 ${
                  dragActive ? 'border-indigo-600 bg-indigo-50/40 border-dashed' : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                {selectedFile ? (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2.5 text-left">
                      <div className="bg-indigo-100 text-indigo-700 p-2 rounded-lg">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-700 truncate max-w-md">{selectedFile.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono tracking-wide uppercase">Multi-modal knowledge base attached</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedFile(null)}
                      className="p-1 px-2.5 text-[10px] font-mono text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-1 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between w-full text-slate-600">
                    <p className="text-xs text-slate-500 text-left flex items-center gap-2">
                      <Paperclip className="h-4 w-4 text-slate-400" />
                      Drag Study Notes / Syllabus PDF or
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline focus:outline-none"
                      >
                        browse files
                      </button>
                    </p>
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest hidden sm:inline">PDF, TXT support</span>
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="application/pdf, text/plain, text/markdown"
                  className="hidden"
                />
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSend} className="flex gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  chatMode === 'advisor'
                    ? "Ask Professor Turing academic counseling queries (e.g. 'How can I maximize my grades?')"
                    : selectedFile
                    ? "Ask a question about your uploaded document... (e.g. 'summarize milestones')"
                    : "Query academic logic, lecture descriptions, registration processes, wifi rules..."
                }
                disabled={loading}
                className="flex-1 bg-slate-50 text-slate-800 placeholder-slate-400 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-indigo-600/10 focus:border-indigo-600 rounded-xl px-4 py-3.5 text-xs transition focus:outline-none shadow-inner"
              />
              <button
                type="submit"
                disabled={loading || (!input.trim() && !selectedFile)}
                id="send-message-btn"
                className="px-5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white rounded-xl transition flex items-center justify-center shadow-lg active:scale-[0.98]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
