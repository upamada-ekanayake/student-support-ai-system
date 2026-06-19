import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { getOrCreateStudent } from '../db/students.ts';

export interface AuthenticatedRequest extends Request {
  user?: any;
  student?: {
    id: number;
    uid: string;
    name: string;
    email: string;
    degreeProgram: string | null;
    year: number | null;
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    // Provide a developer sandbox bypass token for easy iframe preview testing
    if (token === 'demo-token') {
      const demoUser = {
        uid: 'demo_user_university_998',
        email: 'isiriduekanayake@gmail.com', // Matching metadata user email
        name: 'Isiridue Kanayake',
      };
      const studentRecord = await getOrCreateStudent(demoUser.uid, demoUser.email, demoUser.name);
      req.user = demoUser;
      req.student = studentRecord;
      return next();
    }

    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    // Get or create matching student record in PostgreSQL
    const email = decodedToken.email || '';
    const name = decodedToken.name || decodedToken.email?.split('@')[0] || 'Student';
    const studentRecord = await getOrCreateStudent(decodedToken.uid, email, name);

    req.student = studentRecord;
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
