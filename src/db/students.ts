import { db } from './index.ts';
import { students } from './schema.ts';

export async function getOrCreateStudent(uid: string, email: string, name: string) {
  try {
    const result = await db.insert(students)
      .values({
        uid,
        email,
        name,
        degreeProgram: 'Undecided',
        year: 1,
      })
      .onConflictDoUpdate({
        target: students.uid,
        set: {
          email,
          name,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Error in getOrCreateStudent:', error);
    throw new Error('Database student registration failed.', { cause: error });
  }
}
