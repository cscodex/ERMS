import {
  teachers,
  students,
  classes,
  classSessions,
  academicSessions,
  subjects,
  exams,
  examRecords,
  componentWeights,
  finalScores,
  rooms,
  seatingPlans,
  seatAssignments,
  errorLogs,
  auditLogs,
  type Teacher,
  type Student,
  type User,
  type InsertTeacher,
  type InsertStudent,
  type Exam,
  type ExamRecord,
  type Subject,
  type Class,
  type ClassSession,
  type ErrorLog,
  type InsertErrorLog,
  type AuditLog,
  type InsertAuditLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: any): Promise<User>;
  
  // Teacher operations
  getTeachers(): Promise<Teacher[]>;
  getTeacherById(id: string): Promise<Teacher | undefined>;
  
  // Student operations
  getStudents(): Promise<Student[]>;
  getStudentsByClassSession(classSessionId: string): Promise<Student[]>;
  
  // Class operations
  getClasses(): Promise<Class[]>;
  getClassSessions(): Promise<ClassSession[]>;
  
  // Subject operations
  getSubjects(): Promise<Subject[]>;
  
  // Exam operations
  getExams(): Promise<Exam[]>;
  getExamById(id: string): Promise<Exam | undefined>;
  createExam(exam: any): Promise<Exam>;
  getExamsByTeacher(teacherId: string): Promise<Exam[]>;
  getExamsByClassSession(classSessionId: string): Promise<Exam[]>;
  
  // Exam record operations
  getExamRecords(examId: string): Promise<ExamRecord[]>;
  saveExamRecord(record: any): Promise<ExamRecord>;
  lockTeacherSubject(examId: string, subjectId: string, teacherId: string): Promise<void>;
  lockClassExam(examId: string, inchargeId: string): Promise<void>;
  
  // Finalization operations
  finalizeResults(adminId: string): Promise<void>;
  
  // Seating operations
  createSeatingPlan(plan: any): Promise<any>;
  assignSeat(assignment: any): Promise<any>;
  
  // Logging operations
  logError(errorData: InsertErrorLog): Promise<ErrorLog>;
  logAudit(auditData: InsertAuditLog): Promise<AuditLog>;
  getErrorLogs(limit?: number): Promise<ErrorLog[]>;
  getAuditLogs(limit?: number, userId?: string): Promise<AuditLog[]>;
}

export class DatabaseStorage implements IStorage {
  async getUserById(id: string): Promise<User | undefined> {
    // Try teachers first
    const [teacher] = await db.select().from(teachers).where(eq(teachers.id, id));
    if (teacher) return teacher;
    
    // Then try students
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    // Try teachers first
    const [teacher] = await db.select().from(teachers).where(eq(teachers.email, email));
    if (teacher) return teacher;
    
    // Students don't have email, so check if this is a student number instead
    const [student] = await db.select().from(students).where(eq(students.studentNumber, email));
    return student;
  }

  async createUser(userData: any): Promise<User> {
    if (userData.role === 'student') {
      const [student] = await db
        .insert(students)
        .values(userData)
        .returning();
      return student;
    } else {
      const [teacher] = await db
        .insert(teachers)
        .values(userData)
        .returning();
      return teacher;
    }
  }

  async getTeachers(): Promise<Teacher[]> {
    return await db.select().from(teachers);
  }

  async getTeacherById(id: string): Promise<Teacher | undefined> {
    const [teacher] = await db.select().from(teachers).where(eq(teachers.id, id));
    return teacher;
  }

  async getStudents(): Promise<Student[]> {
    return await db.select().from(students);
  }

  async getStudentsByClassSession(classSessionId: string): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.classSessionId, classSessionId));
  }

  async getClasses(): Promise<Class[]> {
    return await db.select().from(classes);
  }

  async getClassSessions(): Promise<ClassSession[]> {
    return await db.select().from(classSessions);
  }

  async getSubjects(): Promise<Subject[]> {
    return await db.select().from(subjects);
  }

  async getExams(): Promise<Exam[]> {
    return await db.select().from(exams);
  }

  async getExamById(id: string): Promise<Exam | undefined> {
    const [exam] = await db.select().from(exams).where(eq(exams.id, id));
    return exam;
  }

  async createExam(examData: any): Promise<Exam> {
    const [exam] = await db
      .insert(exams)
      .values(examData)
      .returning();
    return exam;
  }

  async getExamsByTeacher(teacherId: string): Promise<Exam[]> {
    return await db.select().from(exams).where(eq(exams.controllerId, teacherId));
  }

  async getExamsByClassSession(classSessionId: string): Promise<Exam[]> {
    return await db.select().from(exams).where(eq(exams.classSessionId, classSessionId));
  }

  async getExamRecords(examId: string): Promise<ExamRecord[]> {
    return await db.select().from(examRecords).where(eq(examRecords.examId, examId));
  }

  async saveExamRecord(recordData: any): Promise<ExamRecord> {
    const [record] = await db
      .insert(examRecords)
      .values(recordData)
      .onConflictDoUpdate({
        target: [examRecords.examId, examRecords.studentId, examRecords.subjectId],
        set: {
          marks: recordData.marks,
          grade: recordData.grade,
          remarks: recordData.remarks,
          updatedAt: new Date(),
        },
      })
      .returning();
    return record;
  }

  async lockTeacherSubject(examId: string, subjectId: string, teacherId: string): Promise<void> {
    await db
      .update(examRecords)
      .set({ lockedByTeacher: true })
      .where(
        and(
          eq(examRecords.examId, examId),
          eq(examRecords.subjectId, subjectId)
        )
      );
  }

  async lockClassExam(examId: string, inchargeId: string): Promise<void> {
    await db
      .update(examRecords)
      .set({ lockedByClass: true })
      .where(eq(examRecords.examId, examId));
  }

  async finalizeResults(adminId: string): Promise<void> {
    // This would implement the complex finalization logic
    // For now, a basic implementation
    const records = await db.select().from(examRecords).where(eq(examRecords.lockedByClass, true));
    
    for (const record of records) {
      // Calculate final scores based on component weights
      // This is a simplified version - real implementation would be more complex
      // Get the exam to find the classSessionId
      const exam = await db.select().from(exams).where(eq(exams.id, record.examId));
      if (exam.length > 0) {
        await db
          .insert(finalScores)
          .values({
            classSessionId: exam[0].classSessionId,
            studentId: record.studentId,
            subjectId: record.subjectId,
            totalMarks: record.marks,
            totalMaxMarks: record.maxMarks,
            percentage: record.marks && record.maxMarks ? 
              ((Number(record.marks) / Number(record.maxMarks)) * 100).toString() : null,
            grade: record.grade,
            computedBy: adminId,
          })
          .onConflictDoNothing();
      }
    }
  }

  async createSeatingPlan(planData: any): Promise<any> {
    const [plan] = await db
      .insert(seatingPlans)
      .values(planData)
      .returning();
    return plan;
  }

  async assignSeat(assignmentData: any): Promise<any> {
    const [assignment] = await db
      .insert(seatAssignments)
      .values(assignmentData)
      .returning();
    return assignment;
  }

  async logError(errorData: InsertErrorLog): Promise<ErrorLog> {
    const [errorLog] = await db
      .insert(errorLogs)
      .values(errorData)
      .returning();
    return errorLog;
  }

  async logAudit(auditData: InsertAuditLog): Promise<AuditLog> {
    const [auditLog] = await db
      .insert(auditLogs)
      .values(auditData)
      .returning();
    return auditLog;
  }

  async getErrorLogs(limit: number = 100): Promise<ErrorLog[]> {
    return await db
      .select()
      .from(errorLogs)
      .orderBy(desc(errorLogs.timestamp))
      .limit(limit);
  }

  async getAuditLogs(limit: number = 100, userId?: string): Promise<AuditLog[]> {
    if (userId) {
      return await db
        .select()
        .from(auditLogs)
        .where(eq(auditLogs.userId, userId))
        .orderBy(desc(auditLogs.timestamp))
        .limit(limit);
    }
    
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
