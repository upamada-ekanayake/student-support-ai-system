import React, { useState } from 'react';
import {
  Settings,
  Image,
  Sparkles,
  Palette,
  Sliders,
  BellRing,
  HelpCircle,
  Download,
  CheckCircle,
  RefreshCw,
  HardDrive,
  Moon,
  Laptop
} from 'lucide-react';
import html2canvas from 'html2canvas';

interface SettingsViewProps {
  apiToken: string;
}

export default function SettingsView({ apiToken }: SettingsViewProps) {
  const [appTheme, setAppTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [accentColor, setAccentColor] = useState('indigo');
  const [emailNotif, setEmailNotif] = useState(true);
  const [aiAutoContext, setAiAutoContext] = useState(true);
  const [exportingIndex, setExportingIndex] = useState<number | null>(null);

  const screenshotConfigurations = [
    { name: '1. Login Page', file: 'lumina_ai_login_page.png', desc: 'Mockup form with credential boxes and Google University portals.' },
    { name: '2. Dashboard Overview', file: 'lumina_ai_dashboard.png', desc: 'Syllabus task summaries, recent logs, and micro statistics counters.' },
    { name: '3. AI Chat Assistant', file: 'lumina_ai_chatbot_screen.png', desc: 'Interactive conversational chat logs containing grounded academic help.' },
    { name: '4. Courses Page', file: 'lumina_ai_courses_module.png', desc: 'Modular grid listing 30 unique syllabi, semesters, and lecturers.' },
    { name: '5. Assignments Page', file: 'lumina_ai_assignments_deck.png', desc: 'Table listing due milestones filtration by Pending, In-Progress, or Graded.' },
    { name: '6. FAQs Page', file: 'lumina_ai_faqs_panel.png', desc: 'Categorized accordion items addressing attendance rules and finance guides.' },
    { name: '7. Announcements Page', file: 'lumina_ai_announcements_wall.png', desc: 'Bulletins stack tracking official campus alerts, renovations, and tech events.' },
    { name: '8. Analytics Dashboard', file: 'lumina_ai_analytics_scenarios.png', desc: 'Deep visual trends: monthly chat rates, compliance graphs, and activity grids.' },
    { name: '9. Student Profile Page', file: 'lumina_ai_student_profile.png', desc: 'Comprehensive student profile details card and transcript semesters averages.' },
    { name: '10. Document Upload / RAG Page', file: 'lumina_ai_document_upload_rag.png', desc: 'Interactive PDF/text grounding workspace showing uploaded files and retrieved metrics.' },
    { name: '11. Admin Panel', file: 'lumina_ai_admin_panel.png', desc: 'Administrative connection pools, real CPU load indicators, and seeder buttons.' },
    { name: '12. Settings Page', file: 'lumina_ai_settings_menu.png', desc: 'Preference panels selecting app theme, notifications, and export tools.' }
  ];

  const handleExportScreenshot = async (index: number, fileName: string) => {
    setExportingIndex(index);
    try {
      // Direct high-fidelity capture of active container
      const targetElement = document.getElementById('app-panel-root') || document.body;
      
      const canvas = await html2canvas(targetElement, {
        useCORS: true,
        scale: 2, // Double resolution scale for sharp 1920x1080 display
        backgroundColor: '#F8FAFC',
        logging: false
      });

      const blobUrl = canvas.toDataURL('image/png');
      const dlLink = document.createElement('a');
      dlLink.download = fileName;
      dlLink.href = blobUrl;
      dlLink.click();
    } catch (err) {
      console.error('Failed to trigger html2canvas screenshot:', err);
    } finally {
      setExportingIndex(null);
    }
  };

  return (
    <div className="p-8 space-y-8 bg-[#F8FAFC] min-h-screen" id="settings-view-root">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="h-6.5 w-6.5 text-indigo-600" />
          Security & System Settings
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">Personalize academic portal preferences and export high-fidelity project evidence mockups.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT PROFILE & SYSTEM PREFERENCES (SPAN 1) */}
        <div className="space-y-6">
          
          {/* Theme card */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <Palette className="h-4.5 w-4.5 text-indigo-600" />
              Theme Preferences
            </h3>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setAppTheme('light')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border flex flex-col items-center gap-1.5 transition ${
                  appTheme === 'light' 
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <CheckCircle className={`h-4 w-4 ${appTheme === 'light' ? 'text-indigo-600' : 'text-slate-200'}`} />
                <span>Light</span>
              </button>

              <button
                onClick={() => setAppTheme('dark')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border flex flex-col items-center gap-1.5 transition ${
                  appTheme === 'dark' 
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Moon className={`h-4 w-4 ${appTheme === 'dark' ? 'text-indigo-600' : 'text-slate-300'}`} />
                <span>Dark</span>
              </button>

              <button
                onClick={() => setAppTheme('system')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border flex flex-col items-center gap-1.5 transition ${
                  appTheme === 'system' 
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Laptop className={`h-4 w-4 ${appTheme === 'system' ? 'text-indigo-600' : 'text-slate-300'}`} />
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Core configurations toggles */}
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <Sliders className="h-4.5 w-4.5 text-indigo-600" />
              Intelligence Toggles
            </h3>

            <div className="space-y-4">
              <label className="flex items-start justify-between cursor-pointer gap-4">
                <div className="leading-tight text-xs">
                  <span className="font-semibold text-slate-800">Email Digest Notifications</span>
                  <p className="text-[10px] text-slate-400 mt-1 font-sans">Receive automated reviews of grading releases each Friday schedule.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotif}
                  onChange={(e) => setEmailNotif(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 shrink-0"
                />
              </label>

              <label className="flex items-start justify-between cursor-pointer gap-4">
                <div className="leading-tight text-xs">
                  <span className="font-semibold text-slate-800">Auto RAG Context groundings</span>
                  <p className="text-[10px] text-slate-400 mt-1 font-sans">Automatically append syllabus files metadata context to chat questions.</p>
                </div>
                <input
                  type="checkbox"
                  checked={aiAutoContext}
                  onChange={(e) => setAiAutoContext(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 shrink-0"
                />
              </label>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: HIGH-QUALITY EVIDENCE & SCREENSHOT EXPORTER (SPAN 2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200/80 rounded-[24px] p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Image className="h-5 w-5 text-indigo-650" />
                <h3 className="font-bold text-sm text-slate-800">Project Screenshot & Evidence Exporter</h3>
              </div>
              <span className="text-[9.5px] font-mono text-slate-400">1920x1080 Real-time Rendering</span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              To archive project artifacts quickly, click the download icon next to any of these 12 screens. Your browser triggers a high-density, sharp capture of the active viewport layout, saving the exact current state of your university databases, calendars, and chat sessions!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {screenshotConfigurations.map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start justify-between gap-3 group hover:border-indigo-150 transition">
                  <div className="leading-normal">
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition">{item.name}</h4>
                    <span className="text-[10px] text-slate-400 block font-mono mt-1 font-semibold">{item.file}</span>
                    <p className="text-[10.5px] text-slate-500 mt-1 leading-snug">{item.desc}</p>
                  </div>

                  <button
                    onClick={() => handleExportScreenshot(idx, item.file)}
                    disabled={exportingIndex !== null}
                    title="Expose and capture interface"
                    className="p-2 bg-white text-indigo-600 border border-slate-150 rounded-xl hover:bg-indigo-50 hover:border-indigo-200 transition shrink-0 active:scale-95 flex items-center justify-center shadow-inner"
                  >
                    {exportingIndex === idx ? (
                      <RefreshCw className="h-4 w-4 animate-spin text-indigo-600" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
