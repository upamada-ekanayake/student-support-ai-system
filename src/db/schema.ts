import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, boolean } from 'drizzle-orm/pg-core';

export const students = pgTable('students', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase UID
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  degreeProgram: text('degree_program'),
  year: integer('year'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const courses = pgTable('courses', {
  courseId: serial('course_id').primaryKey(),
  courseName: text('course_name').notNull(),
  lecturer: text('lecturer').notNull(),
  semester: text('semester').notNull(),
  description: text('description').notNull(),
});

export const assignments = pgTable('assignments', {
  assignmentId: serial('assignment_id').primaryKey(),
  courseId: integer('course_id')
    .references(() => courses.courseId)
    .notNull(),
  title: text('title').notNull(),
  deadline: timestamp('deadline').notNull(),
  status: text('status').default('Pending').notNull(), // 'Pending', 'In Progress', 'Submitted', 'Graded'
  submissionDate: timestamp('submission_date'),
  grade: text('grade'),
});

export const faqs = pgTable('faqs', {
  faqId: serial('faq_id').primaryKey(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  category: text('category').notNull(),
});

export const chatHistory = pgTable('chat_history', {
  chatId: serial('chat_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  query: text('query').notNull(),
  response: text('response').notNull(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

export const announcements = pgTable('announcements', {
  announcementId: serial('announcement_id').primaryKey(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  postedDate: timestamp('posted_date').defaultNow().notNull(),
});

export const userActivityLogs = pgTable('user_activity_logs', {
  logId: serial('log_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  action: text('action').notNull(),
  details: text('details'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

// UPGRADED MODULE TABLES FOR SUCCESS PLATFORM

export const attendance = pgTable('attendance', {
  attendanceId: serial('attendance_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  courseId: integer('course_id')
    .references(() => courses.courseId)
    .notNull(),
  date: timestamp('date').notNull(),
  status: text('status').notNull(), // 'Present', 'Absent', 'Excused', 'Late'
});

export const grades = pgTable('grades', {
  gradeId: serial('grade_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  courseId: integer('course_id')
    .references(() => courses.courseId)
    .notNull(),
  gradeValue: text('grade_value').notNull(), // e.g. 'A+', 'B', 'C-'
  percentage: integer('percentage').notNull(), // e.g. 92
  assessmentType: text('assessment_type').notNull(), // 'Exam', 'Practical', 'Homework', 'Midterm', 'Final'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const studyPlans = pgTable('study_plans', {
  planId: serial('plan_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  courseName: text('course_name').notNull(),
  weeklyHours: integer('weekly_hours').notNull(),
  scheduleJSON: text('schedule_json').notNull(), // text serialized JSON config
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const riskScores = pgTable('risk_scores', {
  riskId: serial('risk_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  riskScore: integer('risk_score').notNull(), // 0-100
  attendanceRisk: text('attendance_risk').notNull(), // 'Low', 'Medium', 'High'
  gradesRisk: text('grades_risk').notNull(), // 'Low', 'Medium', 'High'
  activityRisk: text('activity_risk').notNull(), // 'Low', 'Medium', 'High'
  calculatedAt: timestamp('calculated_at').defaultNow().notNull(),
});

export const recommendations = pgTable('recommendations', {
  recommendationId: serial('recommendation_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  courseName: text('course_name').notNull(),
  category: text('category').notNull(), // 'Elective', 'Specialization'
  reason: text('reason').notNull(),
  confidence: integer('confidence').notNull(), // 0-100
});

export const resumes = pgTable('resumes', {
  resumeId: serial('resume_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  fileName: text('file_name').notNull(),
  atsScore: integer('ats_score').notNull(), // 0-100
  skillGaps: text('skill_gaps').notNull(), // Comma separated or details
  recommendations: text('recommendations').notNull(),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
});

export const internships = pgTable('internships', {
  internshipId: serial('internship_id').primaryKey(),
  company: text('company').notNull(),
  title: text('title').notNull(),
  requirements: text('requirements').notNull(),
  matchScore: integer('match_score').notNull(), // 0-100
});

export const notifications = pgTable('notifications', {
  notificationId: serial('notification_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  type: text('type').notNull(), // 'Warning', 'Alert', 'Notification', 'EWS_Deadline', 'EWS_Attendance', 'EWS_GPA'
  message: text('message').notNull(),
  read: boolean('read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const advisorSessions = pgTable('advisor_sessions', {
  sessionId: serial('session_id').primaryKey(),
  studentId: integer('student_id')
    .references(() => students.id)
    .notNull(),
  advisorName: text('advisor_name').notNull(),
  notes: text('notes').notNull(),
  pathwaySuggestions: text('pathway_suggestions').notNull(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});


// Relationships
export const studentsRelations = relations(students, ({ many }) => ({
  chats: many(chatHistory),
  logs: many(userActivityLogs),
  attendances: many(attendance),
  grades: many(grades),
  studyPlans: many(studyPlans),
  riskScores: many(riskScores),
  recommendations: many(recommendations),
  resumes: many(resumes),
  notifications: many(notifications),
  advisorSessions: many(advisorSessions),
}));

export const coursesRelations = relations(courses, ({ many }) => ({
  assignments: many(assignments),
  attendances: many(attendance),
  grades: many(grades),
}));

export const assignmentsRelations = relations(assignments, ({ one }) => ({
  course: one(courses, {
    fields: [assignments.courseId],
    references: [courses.courseId],
  }),
}));

export const chatHistoryRelations = relations(chatHistory, ({ one }) => ({
  student: one(students, {
    fields: [chatHistory.studentId],
    references: [students.id],
  }),
}));

export const userActivityLogsRelations = relations(userActivityLogs, ({ one }) => ({
  student: one(userActivityLogs),
  studentDetail: one(students, {
    fields: [userActivityLogs.studentId],
    references: [students.id],
  }),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  student: one(students, {
    fields: [attendance.studentId],
    references: [students.id],
  }),
  course: one(courses, {
    fields: [attendance.courseId],
    references: [courses.courseId],
  }),
}));

export const gradesRelations = relations(grades, ({ one }) => ({
  student: one(students, {
    fields: [grades.studentId],
    references: [students.id],
  }),
  course: one(courses, {
    fields: [grades.courseId],
    references: [courses.courseId],
  }),
}));

export const studyPlansRelations = relations(studyPlans, ({ one }) => ({
  student: one(students, {
    fields: [studyPlans.studentId],
    references: [students.id],
  }),
}));

export const riskScoresRelations = relations(riskScores, ({ one }) => ({
  student: one(students, {
    fields: [riskScores.studentId],
    references: [students.id],
  }),
}));

export const recommendationsRelations = relations(recommendations, ({ one }) => ({
  student: one(students, {
    fields: [recommendations.studentId],
    references: [students.id],
  }),
}));

export const resumesRelations = relations(resumes, ({ one }) => ({
  student: one(students, {
    fields: [resumes.studentId],
    references: [students.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  student: one(students, {
    fields: [notifications.studentId],
    references: [students.id],
  }),
}));

export const advisorSessionsRelations = relations(advisorSessions, ({ one }) => ({
  student: one(students, {
    fields: [advisorSessions.studentId],
    references: [students.id],
  }),
}));
