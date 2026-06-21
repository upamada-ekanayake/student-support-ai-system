# Student Support AI System

Developed by **Upamada Ekanayake**  
*AI Engineering Student*  
Sri Lanka  

[![GitHub Profile](https://img.shields.io/badge/GitHub-Profile-181717?logo=github&style=flat-square)](https://github.com/UpamadaE)  
[![LinkedIn Profile](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?logo=linkedin&style=flat-square)](https://www.linkedin.com/in/upamada-ekanayake/)  

🚀 **Live Frontend Demo (Vercel):** [https://student-support-ai-system.vercel.app](https://student-support-ai-system.vercel.app)  
⚙️ **Backend Service (Render):** [https://student-support-ai-system.onrender.com](https://student-support-ai-system.onrender.com)

---

## Overview

The **Student Support AI System** (Lumina AI) is a comprehensive, enterprise-grade academic success and support portal built to assist university students in navigating their academic life, tracking progress, planning studies, and receiving personalized AI counseling. Leveraging Google's advanced **Gemini** generative models, the platform integrates predictive grading engines, automated early warning alert systems, intelligent course and career recommender algorithms, and strict policy Retrieval-Augmented Generation (RAG) engines. 

The application is built using a modern, reactive stack consisting of **React 19**, **Tailwind CSS**, **Express**, **Drizzle ORM**, and **PostgreSQL**, with **Firebase Authentication** providing secure, cloud-based access.

---

## Features

### 💻 Student Portal
- **Dashboard Overview:** Dynamic panel showing upcoming assignment deadlines, current attendance statistics, recent activities, and academic success indicators.
- **GPA & Success Engine:** Detailed GPA tracker featuring term grade tables, dynamic cumulative GPA calculations, and advanced predictive analytics.
- **AI Study Planner:** Automated study block constructor that translates course load goals and preferred days into high-fidelity weekly study timetables.
- **Advisor Counseling AI:** Encouraging academic virtual assistant counselor modeled after Dr. Alan Turing, grounded in student-specific performance data.
- **Resume & Career Coach:** Interactive resume ATS evaluator providing scoring, skill gap diagnostics, and targeted internship matching.
- **Policy & Custom RAG:** Rigid policy query tool grounded purely in uploaded documents, ensuring 100% factual accuracy and source citation mapping.
- **Assignments & Course Desk:** Track and toggle statuses of individual coursework deadlines (Pending, In Progress, Submitted, Graded).
- **FAQs & Announcements:** Direct access to university directory guidelines and bulletins.

### 🛡️ Faculty Command Room
- **Overview Metrics:** Comprehensive stats on student count, average GPA, overall attendance rates, and average course grade percentages.
- **Risk Breakdown:** Categorized early-warning risk profiling (High, Medium, Low risk levels).
- **At-Risk Students Ledger:** Real-time list of students showing their success indices, attendance levels, grade percentages, and specific warning states.

---

## Architecture

```mermaid
flowchart TD
    subgraph Client [Client - React 19 & Tailwind CSS]
        UI[Lumina AI Portal UI]
        AuthClient[Firebase Auth SDK]
    end

    subgraph Backend [Server - Express & Node.js]
        API[Express Routing Engine]
        Middleware[Auth Middleware]
        GeminiSDK[Google Gen AI SDK]
        Drizzle[Drizzle ORM]
    end

    subgraph Databases [Database & Auth Services]
        Firebase[Firebase Authentication]
        PostgreSQL[(PostgreSQL DB)]
    end
    
    subgraph AIServices [AI & Cognitive Services]
        Gemini[Google Gemini 2.5 Flash / 3.5 Flash]
    end

    UI -->|API Requests / JWT Bearer| Middleware
    AuthClient -->|Login Popups| Firebase
    Middleware -->|Verify Token ID| Firebase
    Middleware -->|Retrieve / Sync Profiles| Drizzle
    API -->|Fetch & Seed Datasets| Drizzle
    API -->|Prompt with Grounding Context| GeminiSDK
    GeminiSDK -->|Generate Responses| Gemini
    Drizzle -->|SQL Queries| PostgreSQL
```

---

## Tech Stack

- **Frontend:** React 19, Tailwind CSS, Lucide React, Recharts (data visualizations), Motion (micro-animations), HTML5 Canvas.
- **Backend:** Express, TypeScript (tsx runner), Node.js, dotenv.
- **Database:** PostgreSQL (node-postgres pool), Drizzle ORM (schema migrations & kit seeds).
- **AI Services:** Google Gen AI SDK (`@google/genai`), Gemini 2.5 Flash / 3.5 Flash models.
- **Authentication:** Firebase Client Auth, Firebase Admin SDK (token verification).

---

## Database Design

The database schema is fully managed with **Drizzle ORM** in a PostgreSQL database. Below is the relational structure of the tables:

```mermaid
erDiagram
    students ||--o{ chat_history : "has"
    students ||--o{ user_activity_logs : "creates"
    students ||--o{ attendance : "records"
    students ||--o{ grades : "obtains"
    students ||--o{ study_plans : "schedules"
    students ||--o{ risk_scores : "evaluates"
    students ||--o{ recommendations : "receives"
    students ||--o{ resumes : "uploads"
    students ||--o{ notifications : "receives"
    students ||--o{ advisor_sessions : "attends"
    
    courses ||--o{ assignments : "contains"
    courses ||--o{ attendance : "logs"
    courses ||--o{ grades : "tracks"

    students {
        serial id PK
        text uid UK "Firebase ID"
        text name
        text email UK
        text degree_program
        integer year
        timestamp created_at
    }

    courses {
        serial course_id PK
        text course_name
        text lecturer
        text semester
        text description
    }

    assignments {
        serial assignment_id PK
        integer course_id FK
        text title
        timestamp deadline
        text status "Pending/Submitted/Graded"
        timestamp submission_date
        text grade
    }

    attendance {
        serial attendance_id PK
        integer student_id FK
        integer course_id FK
        timestamp date
        text status "Present/Absent/Late"
    }

    grades {
        serial grade_id PK
        integer student_id FK
        integer course_id FK
        text grade_value "A+/B-"
        integer percentage
        text assessment_type "Exam/Final"
        timestamp created_at
    }

    study_plans {
        serial plan_id PK
        integer student_id FK
        text course_name
        integer weekly_hours
        text schedule_json "Serialized Blocks"
        timestamp created_at
    }

    risk_scores {
        serial risk_id PK
        integer student_id FK
        integer risk_score
        text attendance_risk "Low/Med/High"
        text grades_risk "Low/Med/High"
        text activity_risk "Low/Med/High"
        timestamp calculated_at
    }

    resumes {
        serial resume_id PK
        integer student_id FK
        text file_name
        integer ats_score
        text skill_gaps
        text recommendations
        timestamp uploaded_at
    }
```

---

## AI Components

### ♊ Gemini Integration
Lumina AI communicates directly with Google's latest models using the official `@google/genai` library. Dynamic model targets:
- **`gemini-2.5-flash`:** Used for live chat assistance to handle conversational turns and fast answers.
- **`gemini-3.5-flash`:** Used for structured reasoning calls requiring strict JSON outputs (e.g., GPA forecasting, study planning, resume parsing).

### 💬 NLP Counseling (Dr. Turing AI)
The **Advisor Counseling AI** aggregates historical grades, attendance logs, and study habits, embedding them in the prompt context. It acts as an empathetic professor guiding students through academic distress.

### 🔍 Policy RAG Pipeline
The **Retrieval-Augmented Generation** module allows students to query university handbooks and policies. The system limits the model response strictly to the retrieved context chunk and forces precise document section citations, eliminating AI hallucinations.

### 📊 GPA Prediction & Risk Detection
- **GPA Predictor:** Calculates cumulative grades, formats them, and instructs Gemini to evaluate final term GPA projections and honours classifications.
- **Risk Detection Engine:** Scrapes student metrics (attendance rate < 75%, failing grade percentages, and system engagement level) to flag students in the Faculty Dashboard and generate early warning notifications.

---

## Screenshots

### 1. Login Page
![Login Page](docs/screenshots/login_page.png)

### 2. Main Dashboard
![Main Dashboard](docs/screenshots/main_dashboard.png)

### 3. AI Chat Assistant
![AI Chat Assistant](docs/screenshots/ai_chat_assistant.png)

### 4. Assignments Page
![Assignments Page](docs/screenshots/assignments_page.png)

### 5. Courses Page
![Courses Page](docs/screenshots/courses_page.png)

### 6. FAQ Page
![FAQ Page](docs/screenshots/faq_page.png)

### 7. Announcements Page
![Announcements Page](docs/screenshots/announcements_page.png)

### 8. Analytics Dashboard
![Analytics Dashboard](docs/screenshots/analytics_dashboard.png)

### 9. GPA Prediction Module
![GPA Prediction Module](docs/screenshots/gpa_prediction_module.png)

### 10. Study Planner Module
![Study Planner Module](docs/screenshots/study_planner_module.png)

### 11. Student Success Dashboard
![Student Success Dashboard](docs/screenshots/student_success_dashboard.png)

### 12. Faculty Analytics Dashboard
![Faculty Analytics Dashboard](docs/screenshots/faculty_analytics_dashboard.png)

### 13. Document Upload / RAG Interface
![Document Upload / RAG Interface](docs/screenshots/document_upload_rag_interface.png)

### 14. Mobile Responsive View
![Mobile Responsive View](docs/screenshots/mobile_responsive_view.png)

---

## Installation Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [PostgreSQL](https://www.postgresql.org/) (Running on port 5432)

### Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/UpamadaE/student-support-ai-system.git
   cd student-support-ai-system
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure the Environment:**
   Create a `.env` file in the project root and fill in your credentials (see [Environment Variables](#environment-variables)).

4. **Initialize & Push Schema to PostgreSQL:**
   ```bash
   npx drizzle-kit push --config src/db/drizzle.config.ts
   ```

5. **Run the Application locally:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser. Use the **Fast-Track Sandbox Access** button to bypass Firebase verification and interact with the database immediately.

---

## Environment Variables

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Google Gen AI API key | `AIzaSy...` |
| `APP_URL` | Application base hosting URL | `http://localhost:3000` |
| `SQL_HOST` | Hostname of the PostgreSQL DB | `localhost` |
| `SQL_USER` | Connection username | `postgres` |
| `SQL_PASSWORD` | Connection password | `admin` |
| `SQL_DB_NAME` | Database schema catalog name | `student_support` |
| `SQL_ADMIN_USER` | Drizzle Kit administrator username | `postgres` |
| `SQL_ADMIN_PASSWORD`| Drizzle Kit administrator password | `admin` |

---

## API Documentation

All API endpoints are protected and require a Bearer token in the `Authorization` header (`Authorization: Bearer <token>`).

### Profiles & Courses
- **`GET /api/student`**: Retrieve or register current student profile.
- **`PUT /api/student`**: Update student degree program, year, or name.
- **`GET /api/courses`**: List all available courses.
- **`GET /api/assignments`**: List all assignments of the student.
- **`PUT /api/assignments/:id`**: Update status of an assignment (`Pending`, `In Progress`, `Submitted`, `Graded`).

### AI & Counseling Features
- **`POST /api/chats`**: Execute conversational turns with AI assistant (grounded in system context).
- **`POST /api/chats/document`**: Multi-modal document grounding queries.
- **`POST /api/study-plans/generate`**: Construct structured weekly planner JSON from workload requirements.
- **`GET /api/gpa/predict`**: Trigger GPA forecasting and Honours classification prediction.
- **`POST /api/resumes/parse`**: Submit student resume text for ATS evaluation and career gaps report.
- **`POST /api/advisor/chat`**: Conversational counseling grounded in academic performance.
- **`POST /api/rag/query`**: Strict policy retrieval queries forcing source citations.

### Analytics & System
- **`GET /api/analytics`**: Compile historical metrics, completion rates, and weekly usage heatmap logs.
- **`GET /api/analytics/ml`**: Fetch GPA forecasting trends and clustering insights.
- **`GET /api/notifications`**: Retrieve list of warning and deadline notifications.
- **`PUT /api/notifications/:id/read`**: Toggle notification read state.
- **`POST /api/admin/seed`**: Re-trigger database simulation seed dataset.

---

## Folder Structure

```
student-support-ai-system/
├── assets/                  # Public static assets
├── docs/
│   └── screenshots/         # 14 System screenshots
├── src/
│   ├── components/          # React views (Dashboard, Chat, Analytics, etc.)
│   ├── db/                  # Drizzle ORM schema, index, and seed scripts
│   ├── lib/                 # Firebase and Firebase Admin initializations
│   ├── middleware/          # Express route authentication middleware
│   ├── types.ts             # TypeScript interface models
│   ├── App.tsx              # Main layout and tab routing
│   ├── index.css            # Base CSS styles
│   └── main.tsx             # Client entry point
├── server.ts                # Express server and backend REST endpoints
├── package.json             # NPM dependencies & task run scripts
├── tsconfig.json            # TypeScript configuration
└── vite.config.ts           # Vite Bundling configurations
```

---

## Future Improvements
- **Live PDF Text Extractors:** Integrate client-side PDF parsers to dynamically pull text for multi-modal RAG grounding.
- **Vector Embeddings Database:** Replace simple inline retrieval grounding with pgvector PG storage for long-term handbook indexing.
- **Integrated Video Counseling:** Embed Zoom/Meet links within advisor counseling sessions.

---

## License

This project is licensed under the [MIT License](LICENSE).
