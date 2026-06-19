import React, { useState } from 'react';
import { CodeXml, Terminal, Shield, ArrowUpRight, Copy, Check } from 'lucide-react';

export default function DevDocsView() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'fastapi' | 'sql' | 'pytest' | 'cicd' | 'guide'>('fastapi');

  const executeCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const fastapiCode = `from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
import os

# Initialize FastAPI App
app = FastAPI(
    title="University Student Support AI system",
    description="Python FastAPI REST API for Academic Support system",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Schemas
class StudentBase(BaseModel):
    name: str
    email: EmailStr
    degree_program: Optional[str] = "General"
    year: Optional[int] = 1

class StudentCreate(StudentBase):
    uid: str

class StudentOut(StudentBase):
    student_id: int
    created_at: datetime
    class Config:
        orm_mode = True

class CourseOut(BaseModel):
    course_id: int
    course_name: str
    lecturer: str
    semester: str
    description: str
    class Config:
        orm_mode = True

class AssignmentOut(BaseModel):
    assignment_id: int
    course_id: int
    title: str
    deadline: datetime
    status: str
    class Config:
        orm_mode = True

# Secure Route Stub (JWT Verification depends)
async def verify_firebase_jwt(token: str):
    """
    Simulated OAuth / Firebase Token verification dependency.
    In production, use firebase_admin.auth.verify_id_token(token).
    """
    if not token or not token.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid signature or expired OAuth Token"
        )
    return {"uid": "sample-uid", "email": "isiriduekanayake@gmail.com"}

# CRUD Endpoints
@app.get("/api/student", response_model=StudentOut)
async def get_student_profile(user: dict = Depends(verify_firebase_jwt)):
    # Query database for student where students.uid == user['uid']
    return {
        "student_id": 1,
        "name": "Isiridue Kanayake",
        "email": user["email"],
        "degree_program": "Computer Science",
        "year": 3,
        "created_at": datetime.now()
    }

@app.get("/api/courses", response_model=List[CourseOut])
async def get_university_courses(user: dict = Depends(verify_firebase_jwt)):
    return [
        {
            "course_id": 1,
            "course_name": "CS 101 - Introduction to Computer Science",
            "lecturer": "Dr. Alan Turing",
            "semester": "Fall 2026",
            "description": "General overview of computer science standards."
        }
    ]

@app.get("/api/assignments", response_model=List[AssignmentOut])
async def get_assignments(user: dict = Depends(verify_firebase_jwt)):
    return [
        {
            "assignment_id": 1,
            "course_id": 1,
            "title": "Python Basics Project",
            "deadline": datetime.now(),
            "status": "Pending"
        }
    ]
`;

  const sqlSchema = `-- ============================================================================
-- POSTGRESQL PRODUCTION DDL SCHEMA
-- ============================================================================

CREATE TABLE students (
    student_id SERIAL PRIMARY KEY,
    uid VARCHAR(255) NOT NULL UNIQUE, -- Firebase UID Mapping
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    degree_program VARCHAR(255),
    year INT DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
    course_id SERIAL PRIMARY KEY,
    course_name VARCHAR(255) NOT NULL,
    lecturer VARCHAR(255) NOT NULL,
    semester VARCHAR(50) NOT NULL,
    description TEXT NOT NULL
);

CREATE TABLE assignments (
    assignment_id SERIAL PRIMARY KEY,
    course_id INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    deadline TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending' NOT NULL -- 'Pending', 'In Progress', 'Submitted', 'Graded'
);

CREATE TABLE faqs (
    faq_id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category VARCHAR(100) NOT NULL
);

CREATE TABLE chat_history (
    chat_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(student_id) ON DELETE CASCADE,
    query TEXT NOT NULL,
    response TEXT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE announcements (
    announcement_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    posted_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_students_uid ON students(uid);
CREATE INDEX idx_assignments_course ON assignments(course_id);
CREATE INDEX idx_chat_history_student ON chat_history(student_id);
`;

  const pythonTest = `import pytest
from fastapi.testclient import TestClient
from main import app, verify_firebase_jwt

client = TestClient(app)

# Override verify dependencies for test suites
async def mock_verify_jwt():
    return {"uid": "test-uid-555", "email": "test.student@univ.edu"}

app.dependency_overrides[verify_firebase_jwt] = mock_verify_jwt

def test_get_student_profile():
    """
    Test suite for checking student profile CRUD validations
    """
    response = client.get("/api/student", headers={"Authorization": "Bearer fake-test-token"})
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test.student@univ.edu"
    assert data["degree_program"] == "Computer Science"

def test_unauthenticated_api_response():
    """
    Test security JWT token check failures
    """
    app.dependency_overrides = {} # resets mock overrides to test security
    response = client.get("/api/student")
    assert response.status_code == 401
`;

  const cicdYaml = `# GitHub Actions CI/CD Release Automation Pipeline
name: Deploy Student Support AI System

on:
  push:
    branches: [ "main" ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    - name: Install dependencies
      run: |
        pip install fastapi uvicorn pytest httpx
    - name: Run Pytest suites
      run: |
        pytest tests/

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Authenticate GCP SDK
      uses: 'google-github-actions/auth@v1'
      with:
        credentials_json: '\${{ secrets.GCP_CREDENTIALS }}'

    - name: Configure Gcloud CLI
      uses: 'google-github-actions/setup-gcloud@v1'

    - name: Build and Push Docker image
      run: |
        gcloud builds submit --tag gcr.io/\${{ secrets.GCP_PROJECT }}/student-ai-app:latest .

    - name: Deploy to Cloud Run Cloud Service
      run: |
        gcloud run deploy student-ai-svc \\
          --image gcr.io/\${{ secrets.GCP_PROJECT }}/student-ai-app:latest \\
          --region us-west1 \\
          --platform managed \\
          --allow-unauthenticated
`;

  const guideText = `=== UNIVERSITY STUDENT SUPPORT AI SYSTEM ===
PRODUCTION PREPARATION & DEPLOYMENT INSTRUCTION

1. PREPARATION IN GCP CONSOLE
   - Enable Cloud SQL API and Cloud Run API on Google Cloud Platform.
   - Provision a PostgreSQL Instance in Cloud SQL inside us-west1.
   - Provision an Authentication server using Firebase Auth Console.
   
2. SECRETS DEFINITIONS (.env)
   Configure the following secrets either in GitHub Secrets or cloud run variables:
   - GEMINI_API_KEY: Your Google Gen AI authorization key
   - SQL_HOST: Socket paths
   - SQL_USER: DB app connection credentials
   - SQL_PASSWORD: Password
   - SQL_DB_NAME: Target database name

3. BACKEND COMPILE & START
   - Run: npm install
   - Run production build: npm run build
   - Deploy script: npm run start
`;

  const getCodeText = () => {
    switch (activeTab) {
      case 'fastapi':
        return fastapiCode;
      case 'sql':
        return sqlSchema;
      case 'pytest':
        return pythonTest;
      case 'cicd':
        return cicdYaml;
      default:
        return guideText;
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-fade-in" id="devdocs-ui-root">
      {/* Title Header */}
      <div className="border-b border-slate-200/60 pb-5">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <CodeXml className="h-6 w-6 text-indigo-600" />
          Enterprise System Source Docs
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Production migration artifacts: Python FastAPI scripts, PostgreSQL DDL schemas, pytest, and CI/CD parameters.
        </p>
      </div>

      {/* Tabs list selectors */}
      <div className="flex gap-2.5 overflow-x-auto border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('fastapi')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition ${
            activeTab === 'fastapi' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 bg-slate-50'
          }`}
        >
          <Shield className="h-4 w-4" /> Python FastAPI code
        </button>
        <button
          onClick={() => setActiveTab('sql')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition ${
            activeTab === 'sql' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 bg-slate-50'
          }`}
        >
          <Terminal className="h-4 w-4" /> PostgreSQL Schema DDL
        </button>
        <button
          onClick={() => setActiveTab('pytest')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition ${
            activeTab === 'pytest' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 bg-slate-50'
          }`}
        >
          <CodeXml className="h-4 w-4" /> Pytest Suite
        </button>
        <button
          onClick={() => setActiveTab('cicd')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition ${
            activeTab === 'cicd' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 bg-slate-50'
          }`}
        >
          <ArrowUpRight className="h-4 w-4" /> CI/CD pipeline YAML
        </button>
        <button
          onClick={() => setActiveTab('guide')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition ${
            activeTab === 'guide' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800 bg-slate-50'
          }`}
        >
          <CodeXml className="h-4 w-4" /> Deployment Guide
        </button>
      </div>

      {/* Code Viewer Panel */}
      <div className="bg-slate-950 text-slate-100 rounded-2xl overflow-hidden shadow-xl border border-slate-900">
        <div className="px-5 py-3 border-b border-slate-900 bg-slate-900/60 flex items-center justify-between">
          <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400"></span> Source editor: {activeTab === 'fastapi' ? 'main.py' : activeTab === 'sql' ? 'schema.sql' : activeTab === 'pytest' ? 'test_main.py' : activeTab === 'cicd' ? 'deploy.yml' : 'GUIDE.txt'}
          </span>
          <button
            onClick={() => executeCopy(activeTab, getCodeText())}
            id="copy-docs-btn"
            className="text-[11px] font-mono text-slate-400 hover:text-white flex items-center gap-1.5 px-3 py-1 bg-slate-900 rounded-lg hover:bg-slate-850 border border-slate-800/80 transition"
          >
            {copiedId === activeTab ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> Copy Code
              </>
            )}
          </button>
        </div>
        <pre className="p-6 overflow-x-auto text-[11px] font-mono leading-relaxed whitespace-pre" style={{ tabSize: 4 }}>
          <code>{getCodeText()}</code>
        </pre>
      </div>
    </div>
  );
}
