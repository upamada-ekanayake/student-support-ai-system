import React, { useState, useEffect } from 'react';
import { Student } from './types.ts';
import LoginView from './components/LoginView.tsx';
import Sidebar from './components/Sidebar.tsx';
import DashboardOverview from './components/DashboardOverview.tsx';
import ChatAssistantView from './components/ChatAssistantView.tsx';
import AssignmentsView from './components/AssignmentsView.tsx';
import CoursesView from './components/CoursesView.tsx';
import FAQsView from './components/FAQsView.tsx';
import AnnouncementsView from './components/AnnouncementsView.tsx';
import DevDocsView from './components/DevDocsView.tsx';
import AnalyticsView from './components/AnalyticsView.tsx';
import RAGWorkspaceView from './components/RAGWorkspaceView.tsx';
import ProfileView from './components/ProfileView.tsx';
import AdminPanelView from './components/AdminPanelView.tsx';
import SettingsView from './components/SettingsView.tsx';
import AIStudyPlannerView from './components/AIStudyPlannerView.tsx';
import ResumeCareerCoachView from './components/ResumeCareerCoachView.tsx';
import FacultyCommandRoomView from './components/FacultyCommandRoomView.tsx';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('academic_svc_token'));
  const [student, setStudent] = useState<Student | null>(null);
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState(false);

  const handleLoginSuccess = async (authToken: string, name: string, email: string) => {
    setToken(authToken);
    localStorage.setItem('academic_svc_token', authToken);
    setLoading(true);

    try {
      // Fetch or sync the structural student record on successful Login
      const response = await fetch('/api/student', {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!response.ok) throw new Error('Unresolved student configuration sync.');
      const record = await response.json();
      setStudent(record);

      // Log login event in PostgreSQL activity logs
      await fetch('/api/logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          action: 'Student Logged In',
          details: `Logged in as email: ${email}`,
        }),
      });
    } catch (error) {
      console.error('Error syncing student record:', error);
      // Construct fallback state for instant playground rendering
      setStudent({
        id: 1,
        uid: 'demo_uid',
        name: name,
        email: email,
        degreeProgram: 'Computer Science',
        year: 1,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('academic_svc_token');
    setToken(null);
    setStudent(null);
    setCurrentTab('dashboard');
  };

  const handleUpdateProfile = async (name: string, program: string, year: number) => {
    if (!token) return;
    try {
      const response = await fetch('/api/student', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          degreeProgram: program,
          year,
        }),
      });
      if (response.ok) {
        const updated = await response.json();
        setStudent(updated);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  // Autoload session on reload
  useEffect(() => {
    if (token) {
      handleLoginSuccess(token, 'Isiridue Kanayake', 'isiriduekanayake@gmail.com');
    }
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen bg-slate-900 flex flex-col items-center justify-center text-white" id="app-loading-spinner">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-400"></div>
        <p className="mt-4 text-xs font-mono text-slate-400">Restoring PostgreSQL student session...</p>
      </div>
    );
  }

  if (!token || !student) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <DashboardOverview apiToken={token} />;
      case 'analytics':
        return <AnalyticsView apiToken={token} />;
      case 'study-planner':
        return <AIStudyPlannerView apiToken={token} />;
      case 'chat':
        return <ChatAssistantView apiToken={token} />;
      case 'careers':
        return <ResumeCareerCoachView apiToken={token} />;
      case 'faculty':
        return <FacultyCommandRoomView apiToken={token} />;
      case 'rag':
        return <RAGWorkspaceView />;
      case 'assignments':
        return <AssignmentsView apiToken={token} />;
      case 'courses':
        return <CoursesView apiToken={token} />;
      case 'faqs':
        return <FAQsView apiToken={token} />;
      case 'announcements':
        return <AnnouncementsView apiToken={token} />;
      case 'profile':
        return <ProfileView apiToken={token} />;
      case 'admin':
        return <AdminPanelView apiToken={token} />;
      case 'settings':
        return <SettingsView apiToken={token} />;
      case 'devdocs':
        return <DevDocsView />;
      default:
        return <DashboardOverview apiToken={token} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] relative" id="app-panel-root">
      {/* Sidebar Layout */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        student={student}
        onUpdateProfile={handleUpdateProfile}
        onLogout={handleLogout}
      />

      {/* Main Panel */}
      <main className="flex-1 overflow-y-auto h-full" id="main-content-scroller">
        {renderTabContent()}
      </main>
    </div>
  );
}
