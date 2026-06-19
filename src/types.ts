export interface Student {
  id: number;
  uid: string;
  name: string;
  email: string;
  degreeProgram: string | null;
  year: number | null;
  createdAt?: string;
}

export interface Course {
  courseId: number;
  courseName: string;
  lecturer: string;
  semester: string;
  description: string;
}

export interface Assignment {
  assignmentId: number;
  courseId: number;
  title: string;
  deadline: string;
  status: string; // 'Pending', 'In Progress', 'Submitted', 'Graded'
  submissionDate?: string | null;
  grade?: string | null;
  courseName?: string; // Appended for frontend display convenience
}

export interface FAQ {
  faqId: number;
  question: string;
  answer: string;
  category: string;
}

export interface ChatMessage {
  chatId: number;
  query: string;
  response: string;
  timestamp: string;
}

export interface Announcement {
  announcementId: number;
  title: string;
  content: string;
  postedDate: string;
}

export interface ActivityLog {
  logId: number;
  action: string;
  details: string | null;
  timestamp: string;
}

export interface Attendance {
  attendanceId: number;
  studentId: number;
  courseId: number;
  date: string;
  status: 'Present' | 'Absent' | 'Excused' | 'Late';
}

export interface Grade {
  gradeId: number;
  studentId: number;
  courseId: number;
  gradeValue: string;
  percentage: number;
  assessmentType: string;
  createdAt: string;
}

export interface StudyPlan {
  planId: number;
  studentId: number;
  courseName: string;
  weeklyHours: number;
  scheduleJSON: string; // Serialized schedule array
  createdAt: string;
}

export interface RiskScore {
  riskId: number;
  studentId: number;
  riskScore: number;
  attendanceRisk: 'Low' | 'Medium' | 'High';
  gradesRisk: 'Low' | 'Medium' | 'High';
  activityRisk: 'Low' | 'Medium' | 'High';
  calculatedAt: string;
}

export interface Recommendation {
  recommendationId: number;
  studentId: number;
  courseName: string;
  category: string;
  reason: string;
  confidence: number;
}

export interface ResumeEvaluation {
  resumeId: number;
  studentId: number;
  fileName: string;
  atsScore: number;
  skillGaps: string;
  recommendations: string;
  uploadedAt: string;
}

export interface Internship {
  internshipId: number;
  company: string;
  title: string;
  requirements: string;
  matchScore: number;
}

export interface EWSNotification {
  notificationId: number;
  studentId: number;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AdvisorSession {
  sessionId: number;
  studentId: number;
  advisorName: string;
  notes: string;
  pathwaySuggestions: string;
  timestamp: string;
}

