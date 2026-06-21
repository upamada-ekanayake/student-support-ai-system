import { db } from './index.ts';
import {
  students,
  courses,
  assignments,
  faqs,
  chatHistory,
  announcements,
  userActivityLogs,
  attendance,
  grades,
  studyPlans,
  riskScores,
  recommendations,
  resumes,
  internships,
  notifications,
  advisorSessions
} from './schema.ts';
import { sql } from 'drizzle-orm';

// Helper to generate a random date in a range
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Helper to pick a random item from array
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export async function seedDatabase() {
  console.log('Verifying PostgreSQL data counts for initialization...');

  try {
    // Check if database has already been seeded to prevent wiping out data on server restarts
    const existingStudents = await db.select().from(students).limit(1);
    if (existingStudents.length > 0) {
      console.log('Database already initialized with data. Skipping automatic seeding.');
      return;
    }

    // We will enforce re-seeding if requested or if tables are unpopulated
    console.log('Initiating automatic database seeds for 12-month historical academic success portal simulation...');

    // Clear tables to avoid conflicts
    await db.delete(userActivityLogs);
    await db.delete(chatHistory);
    await db.delete(attendance);
    await db.delete(grades);
    await db.delete(studyPlans);
    await db.delete(riskScores);
    await db.delete(recommendations);
    await db.delete(resumes);
    await db.delete(notifications);
    await db.delete(advisorSessions);
    await db.delete(assignments);
    await db.delete(courses);
    await db.delete(students);
    await db.delete(faqs);
    await db.delete(announcements);
    await db.delete(internships);

    // 12-Month Period: June 18, 2025 to June 18, 2026
    const startDate = new Date('2025-06-18T00:00:00Z');
    const endDate = new Date('2026-06-18T00:00:00Z');

    const firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
      'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
      'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
      'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
      'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
      'Kenneth', 'Carol', 'Kevin', 'Amanda', 'Brian', 'Dorothy', 'George', 'Melissa',
      'Timothy', 'Deborah', 'Ronald', 'Stephanie', 'Edward', 'Rebecca', 'Jason', 'Sharon',
      'Jeffrey', 'Laura', 'Ryan', 'Cynthia', 'Jacob', 'Kathleen', 'Gary', 'Amy',
      'Nicholas', 'Shirley', 'Eric', 'Angela', 'Jonathan', 'Helen', 'Stephen', 'Anna',
      'Larry', 'Brenda', 'Justin', 'Pamela', 'Scott', 'Nicole', 'Brandon', 'Emma'
    ];

    const lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
      'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
      'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
      'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
      'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
      'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
      'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
      'Cook', 'Rogers', 'Gutiérrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey'
    ];

    const degreePrograms = [
      'Computer Science',
      'Software Engineering',
      'Data Science',
      'Cyber Security',
      'Information Technology'
    ];

    // 1. Seed Students (approx 150 students for safety/memory scaling)
    console.log('Generating student profiles...');
    const studentsData: any[] = [];
    const usedEmails = new Set<string>();

    for (let i = 1; i <= 120; i++) {
      const fName = pickRandom(firstNames);
      const lName = pickRandom(lastNames);
      const name = `${fName} ${lName}`;
      let email = `${fName.toLowerCase()}.${lName.toLowerCase()}${Math.floor(Math.random() * 900) + 100}@university.edu`;
      
      while (usedEmails.has(email)) {
        email = `${fName.toLowerCase()}.${lName.toLowerCase()}${Math.floor(Math.random() * 9000) + 1000}@university.edu`;
      }
      usedEmails.add(email);

      const degreeProgram = pickRandom(degreePrograms);
      const year = Math.floor(Math.random() * 4) + 1; 
      const regDate = randomDate(startDate, new Date('2025-09-01T00:00:00Z')); // Registered before fall semester

      studentsData.push({
        uid: i === 1 ? 'firebase-auth-simulated-test-uid' : `firebase-auth-simulated-uid-${100000 + i}`,
        name: i === 1 ? 'Alex Johnson (Demo Student)' : name,
        email: i === 1 ? 'alex.johnson@university.edu' : email,
        degreeProgram,
        year,
        createdAt: regDate,
      });
    }

    const insertedStudents = await db.insert(students).values(studentsData).returning();
    console.log(`Seeded ${insertedStudents.length} students.`);

    // 2. Seed Courses
    console.log('Generating courses...');
    const lecturersList = [
      'Dr. Alan Turing', 'Prof. Grace Hopper', 'Dr. Yann LeCun', 'Prof. Richard Feynman',
      'Dr. Barbara Liskov', 'Prof. Tim Berners-Lee', 'Dr. Donald Knuth', 'Prof. Ada Lovelace',
      'Dr. Andrew Ng', 'Prof. Claude Shannon'
    ];

    const coursesPool = [
      { code: 'CS 101', name: 'Intro to Computation & Logic', desc: 'Fundamentals of computing, algorithm logic, and basic constructs.' },
      { code: 'CS 201', name: 'Advanced Data Structures & Algorithms', desc: 'Stacks, queues, heap allocations, graphs, and search indices.' },
      { code: 'CS 301', name: 'Relational Databases & Indexing Internals', desc: 'Deep dive into indexes, execution planners, locking, B-Trees.' },
      { code: 'CS 401', name: 'Retrieval-Augmented Generation & Large Language Models', desc: 'Building smart platforms using vector databases and LLM APIs.' },
      { code: 'SE 224', name: 'Full-Stack Software Architecture', desc: 'Building multi-tier systems with React, Node.js, and client protocols.' },
      { code: 'DS 210', name: 'Statistical Modelling & Machine Learning Basics', desc: 'Linear models, predictions, statistical clustering, classification engines.' },
      { code: 'CYBER 301', name: 'Perimeter Cybersecurity & Zero-Trust', desc: 'Threat modeling, perimeter firewall structures, cryptography.' },
      { code: 'MATH 201', name: 'Linear Algebra & Dimensional Transformations', desc: 'Matrices, eigenspaces, linear routing calculations.' }
    ];

    const coursesData = coursesPool.map((cp, idx) => {
      // Semester split
      const sems = ['Fall 2025', 'Spring 2026', 'Summer 2026'];
      return {
        courseName: `${cp.code} - ${cp.name}`,
        lecturer: pickRandom(lecturersList),
        semester: sems[idx % sems.length],
        description: cp.desc,
      };
    });

    const insertedCourses = await db.insert(courses).values(coursesData).returning();
    console.log(`Seeded ${insertedCourses.length} courses.`);

    // 3. Seed Internships
    console.log('Generating Internship database...');
    const internshipsData = [
      { company: 'Google Cloud Labs', title: 'Generative AI Developer Intern', requirements: 'React, TypeScript, experience with LLMs and Vector Search.', matchScore: 92 },
      { company: 'Stripe API Core', title: 'Backend Software Engineering Intern', requirements: 'Node.js, PostgreSQL databases, high-availability microservices.', matchScore: 85 },
      { company: 'OpenAI Robotics', title: 'Machine Learning Research Intern', requirements: 'PyTorch, Linear Algebra, Machine Learning models.', matchScore: 78 },
      { company: 'Antigravity Systems', title: 'Fullstack Platform Engineer Intern', requirements: 'Modern engineering frameworks, cloud computing, Tailwind CSS.', matchScore: 88 },
      { company: 'Microsoft Security', title: 'Cyber Threat Analysis Intern', requirements: 'Zero-trust networks, log monitoring, routing systems.', matchScore: 75 },
    ];
    const insertedInternships = await db.insert(internships).values(internshipsData).returning();

    // 4. Seed Attendance records (Simulating 12 months checkins)
    console.log('Generating 12-month historical Attendance logs...');
    const attendanceData: any[] = [];
    const statuses = ['Present', 'Present', 'Present', 'Present', 'Absent', 'Late', 'Excused'];

    // For every student, create weekly checkins for 3 of their courses to fit context limits but stay realistic
    for (const student of insertedStudents) {
      const selectedCourses = insertedCourses.slice(0, 3);
      for (const course of selectedCourses) {
        // Create 8 weekly logs spanning active historical dates
        for (let week = 1; week <= 8; week++) {
          const date = new Date(startDate.getTime() + (week * 7 * 24 * 3600 * 1000) + Math.random() * 86400000);
          attendanceData.push({
            studentId: student.id,
            courseId: course.courseId,
            date,
            status: pickRandom(statuses)
          });
        }
      }
    }

    // Chunk insert attendance
    const chunkSize = 200;
    for (let index = 0; index < attendanceData.length; index += chunkSize) {
      const chunk = attendanceData.slice(index, index + chunkSize);
      await db.insert(attendance).values(chunk);
    }
    console.log(`Seeded ${attendanceData.length} attendance rows.`);

    // 5. Seed Course Grades
    console.log('Generating multi-type Course Grades...');
    const gradePool = [
      { v: 'A+', p: 97 }, { v: 'A', p: 93 }, { v: 'A-', p: 91 },
      { v: 'B+', p: 87 }, { v: 'B', p: 83 }, { v: 'B-', p: 80 },
      { v: 'C+', p: 76 }, { v: 'C', p: 71 }, { v: 'D', p: 63 }, { v: 'F', p: 48 }
    ];
    const assessmentTypes = ['Exam', 'Practical', 'Homework', 'Midterm', 'Final'];

    const gradesData: any[] = [];
    for (const student of insertedStudents) {
      for (const course of insertedCourses) {
        const selectedGrade = pickRandom(gradePool);
        const type = pickRandom(assessmentTypes);
        const gradeDate = randomDate(startDate, endDate);
        gradesData.push({
          studentId: student.id,
          courseId: course.courseId,
          gradeValue: selectedGrade.v,
          percentage: selectedGrade.p,
          assessmentType: type,
          createdAt: gradeDate
        });
      }
    }

    for (let index = 0; index < gradesData.length; index += chunkSize) {
      const chunk = gradesData.slice(index, index + chunkSize);
      await db.insert(grades).values(chunk);
    }
    console.log(`Seeded ${gradesData.length} grades rows.`);

    // 6. Seed Risk Scores (Attendance, grades, activity correlation)
    console.log('Calculating machine learning Risk Scores...');
    const riskScoresData: any[] = [];
    for (const student of insertedStudents) {
      // Calculate a deterministic but unique rating
      const randomSeed = Math.random();
      let riskVal = Math.floor(randomSeed * 60) + 10; // 10 - 70
      if (student.year === 1) riskVal += 15; // Freshman carry higher risk levels
      if (student.name.includes('Demo')) riskVal = 18; // Clean demo student score

      const attRisk = riskVal > 60 ? 'High' : (riskVal > 35 ? 'Medium' : 'Low');
      const gradRisk = riskVal > 55 ? 'High' : (riskVal > 30 ? 'Medium' : 'Low');
      const actRisk = riskVal > 50 ? 'High' : (riskVal > 25 ? 'Medium' : 'Low');

      riskScoresData.push({
        studentId: student.id,
        riskScore: riskVal,
        attendanceRisk: attRisk,
        gradesRisk: gradRisk,
        activityRisk: actRisk,
        calculatedAt: new Date(),
      });
    }
    await db.insert(riskScores).values(riskScoresData);

    // 7. Seed Smart Course Recommendations
    console.log('Generating AI course Recommendations...');
    const recsData: any[] = [];
    const electivePool = [
      { name: 'CS 401 - Retrieval-Augmented Generation & LLMs', cat: 'Specialization', reason: 'Recommended based on high scores in Advanced Data Structures (CS 201) and student affinity with backend scripting.', conf: 95 },
      { name: 'SE 224 - Full-Stack Software Architecture', cat: 'Elective', reason: 'Fits your Career path trajectory of becoming a cloud engineer.', conf: 88 },
      { name: 'DS 210 - Statistical Modelling', cat: 'Elective', reason: 'Solidifies computational foundations ahead of your fourth-year capstone project.', conf: 76 },
      { name: 'CYBER 301 - Perimeter Cybersecurity', cat: 'Specialization', reason: 'High cybersecurity trend alignment corresponding with recent credential updates.', conf: 84 },
    ];

    for (const student of insertedStudents) {
      const choice = pickRandom(electivePool);
      recsData.push({
        studentId: student.id,
        courseName: choice.name,
        category: choice.cat,
        reason: choice.reason,
        confidence: choice.conf,
      });
    }
    await db.insert(recommendations).values(recsData);

    // 8. Seed Study Plans
    console.log('Formulating Study Plans...');
    const plansData: any[] = [];
    for (const student of insertedStudents.slice(0, 50)) { // Seed study plan for a subset of students
      plansData.push({
        studentId: student.id,
        courseName: 'CS 201 - Advanced Data Structures',
        weeklyHours: 12,
        scheduleJSON: JSON.stringify([
          { day: 'Monday', session: '09:00 - 11:00 AM', task: 'Lectures and algorithm parsing.' },
          { day: 'Wednesday', session: '02:00 - 04:00 PM', task: 'Practical coding exercises in graph traversal.' },
          { day: 'Saturday', session: '10:00 AM - 01:00 PM', task: 'Review mock exams and debugging.' }
        ]),
        createdAt: new Date(),
      });
    }
    await db.insert(studyPlans).values(plansData);

    // 9. Seed Resumes & CV evaluations
    console.log('Seeding simulated student CV evaluations...');
    const resumesData: any[] = [];
    for (const student of insertedStudents.slice(0, 40)) {
      resumesData.push({
        studentId: student.id,
        fileName: `${student.name.replace(/\s+/g, '_')}_Academic_CV.pdf`,
        atsScore: Math.floor(Math.random() * 30) + 60, // 60 - 90
        skillGaps: 'Needs Docker containerization experience, Redis Caching, and cloud metrics visualization.',
        recommendations: 'Add active deployment links, refine summary paragraph description, utilize action verbs.',
        uploadedAt: randomDate(startDate, endDate)
      });
    }
    await db.insert(resumes).values(resumesData);

    // 10. Seed Advisor Sessions
    console.log('Seeding Advisor Session Logs...');
    const sessionsData: any[] = [];
    const notesPool = [
      'Reviewed degree trajectory. Student wishes to target top-tier data-science jobs upon graduation.',
      'Addressed concern on Spring workload. Recommended spacing out assignments early in the timeline.',
      'Met to outline graduation pathway. Validated minimum math prerequisites completion.',
    ];
    for (const student of insertedStudents.slice(0, 30)) {
      sessionsData.push({
        studentId: student.id,
        advisorName: pickRandom(lecturersList),
        notes: pickRandom(notesPool),
        pathwaySuggestions: 'Take DS 210 and complete AWS Certifications.',
        timestamp: randomDate(startDate, endDate)
      });
    }
    await db.insert(advisorSessions).values(sessionsData);

    // 11. Seed Early Warning Notifications
    console.log('Simulating campus Early Warning System alerts...');
    const alertsData: any[] = [];
    for (const student of insertedStudents) {
      alertsData.push({
        studentId: student.id,
        type: 'EWS_Deadline',
        message: 'Upcoming assignment CS 201 Term Project Prototype is due in less than 48 hours!',
        read: false,
        createdAt: new Date()
      });
      if (Math.random() > 0.7) {
        alertsData.push({
          studentId: student.id,
          type: 'EWS_Attendance',
          message: 'Alert: Your current attendance for CS 301 is 71%, which is below the 75% threshold!',
          read: false,
          createdAt: new Date()
        });
      }
    }
    // Bulk insert alerts
    for (let index = 0; index < alertsData.length; index += chunkSize) {
      const chunk = alertsData.slice(index, index + chunkSize);
      await db.insert(notifications).values(chunk);
    }

    // 12. Seed FAQs
    console.log('Adding support FAQs...');
    const faqDataRaw = [
      { category: 'Academic', question: 'How do I submit study plans for review?', answer: 'Navigate to the AI Study Planner, generate a plan, and click Save. Advisors review saved timetables.' },
      { category: 'EWS', question: 'What triggers early warning warnings?', answer: 'The EWS monitors GPA below 2.0, course absences below 75%, and pending assignment backlog logs.' },
      { category: 'Career', question: 'How is the Resume ATS rating calculated?', answer: 'The engine parses keyword matches against standard technology profiles and recommends skill enhancements.' }
    ];
    await db.insert(faqs).values(faqDataRaw);

    // 13. Seed Announcements
    console.log('Adding portal Announcements...');
    const annData = [
      { title: 'Academic Success Platform Unveiled', content: 'Lumina Success Portal upgraded with GPA predicted analytics and early warnings diagnostics.', postedDate: new Date() },
      { title: 'Summer Internships Open Enrollment', content: 'Active students can now match CV layouts directly with top cloud partners inside the jobs deck.', postedDate: new Date() }
    ];
    await db.insert(announcements).values(annData);

    // 14. Seed Assignments
    console.log('Adding course Assignment configurations...');
    const assignmentsIn: any[] = [];
    for (const course of insertedCourses) {
      assignmentsIn.push({
        courseId: course.courseId,
        title: 'Midterm Research Synthesis Paper',
        deadline: new Date('2026-06-30T00:00:00Z'),
        status: 'Pending',
      });
      assignmentsIn.push({
        courseId: course.courseId,
        title: 'Weekly Homework Exercise Plan',
        deadline: new Date('2026-06-25T00:00:00Z'),
        status: 'In Progress',
      });
    }
    await db.insert(assignments).values(assignmentsIn);

    console.log('12-Month Academic Success Platform Seeder accomplished perfectly!');
  } catch (err) {
    console.error('CRITICAL: Database seeding failed:', err);
    throw err;
  }
}
