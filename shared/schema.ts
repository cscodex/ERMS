import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  date,
  numeric,
  boolean,
  primaryKey,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// --- TEACHERS ---
export const teachers = pgTable("teachers", {
  id: uuid("id").primaryKey().defaultRandom(),
  teacherCode: text("teacher_code").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull(), // admin | teacher | class_incharge | student
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- SUBJECTS ---
export const subjects = pgTable("subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  subjectCode: text("subject_code").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- CLASSES ---
export const classes = pgTable("classes", {
  id: uuid("id").primaryKey().defaultRandom(),
  year: integer("year").notNull(),
  trade: text("trade"),
  section: text("section"),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- ACADEMIC_SESSIONS ---
export const academicSessions = pgTable("academic_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- CLASS_SESSIONS ---
export const classSessions = pgTable("class_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  classId: uuid("class_id").references(() => classes.id).notNull(),
  sessionId: uuid("session_id").references(() => academicSessions.id).notNull(),
  classInchargeId: uuid("class_incharge_id").references(() => teachers.id),
  activeGradeScaleSetId: uuid("active_grade_scale_set_id"),
  room: text("room"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- STUDENTS ---
export const students = pgTable("students", {
  id: uuid("id").primaryKey().defaultRandom(),
  studentNumber: text("student_number").notNull(),
  fullName: text("full_name").notNull(),
  dob: date("dob"),
  gender: text("gender"),
  classSessionId: uuid("class_session_id").references(() => classSessions.id),
  admissionYear: integer("admission_year"),
  contact: text("contact"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").default("student").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- EXAMS ---
export const exams = pgTable("exams", {
  id: uuid("id").primaryKey().defaultRandom(),
  classSessionId: uuid("class_session_id").references(() => classSessions.id).notNull(),
  name: text("name").notNull(),
  examDate: date("exam_date"),
  examType: text("exam_type"),
  maxMarks: numeric("max_marks"),
  weight: numeric("weight"),
  controllerId: uuid("controller_id").references(() => teachers.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- EXAM_RECORDS ---
export const examRecords = pgTable("exam_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  examId: uuid("exam_id").references(() => exams.id).notNull(),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  subjectId: uuid("subject_id").references(() => subjects.id).notNull(),
  marks: numeric("marks"),
  maxMarks: numeric("max_marks"),
  grade: text("grade"),
  remarks: text("remarks"),
  lockedByTeacher: boolean("locked_by_teacher").default(false),
  lockedByClass: boolean("locked_by_class").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// --- COMPONENT_WEIGHTS ---
export const componentWeights = pgTable("component_weights", {
  id: uuid("id").primaryKey().defaultRandom(),
  classSessionId: uuid("class_session_id").references(() => classSessions.id).notNull(),
  subjectId: uuid("subject_id").references(() => subjects.id).notNull(),
  componentCode: text("component_code").notNull(),
  weight: numeric("weight").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- FINAL_SCORES ---
export const finalScores = pgTable("final_scores", {
  id: uuid("id").primaryKey().defaultRandom(),
  classSessionId: uuid("class_session_id").references(() => classSessions.id).notNull(),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  subjectId: uuid("subject_id").references(() => subjects.id).notNull(),
  totalMarks: numeric("total_marks"),
  totalMaxMarks: numeric("total_max_marks"),
  percentage: numeric("percentage"),
  grade: text("grade"),
  computedAt: timestamp("computed_at").defaultNow().notNull(),
  computedBy: uuid("computed_by").references(() => teachers.id),
});

// --- FINAL_SCORE_HISTORY ---
export const finalScoreHistory = pgTable("final_score_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  finalScoreId: uuid("final_score_id").references(() => finalScores.id).notNull(),
  changedAt: timestamp("changed_at").defaultNow().notNull(),
  changedBy: uuid("changed_by").references(() => teachers.id),
  oldTotal: numeric("old_total"),
  newTotal: numeric("new_total"),
  note: text("note"),
});

// --- SEATING_PLANS ---
export const seatingPlans = pgTable("seating_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  examId: uuid("exam_id").references(() => exams.id).notNull(),
  roomId: uuid("room_id").references(() => rooms.id).notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- SEAT_ASSIGNMENTS ---
export const seatAssignments = pgTable("seat_assignments", {
  id: uuid("id").primaryKey().defaultRandom(),
  seatingPlanId: uuid("seating_plan_id").references(() => seatingPlans.id).notNull(),
  studentId: uuid("student_id").references(() => students.id).notNull(),
  seatCode: text("seat_code").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- ROOMS ---
export const rooms = pgTable("rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  capacity: integer("capacity").notNull(),
  layout: text("layout"), // JSON string for seat layout
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- GRADE_SCALE_SETS ---
export const gradeScaleSets = pgTable("grade_scale_sets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- GRADE_SCALE_ITEMS ---
export const gradeScaleItems = pgTable("grade_scale_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  gradeScaleSetId: uuid("grade_scale_set_id").references(() => gradeScaleSets.id).notNull(),
  grade: text("grade").notNull(),
  minPercentage: numeric("min_percentage").notNull(),
  maxPercentage: numeric("max_percentage").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- ERROR_LOGS ---
export const errorLogs = pgTable("error_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  level: text("level").notNull(), // error, warn, info
  message: text("message").notNull(),
  stack: text("stack"),
  userId: uuid("user_id"), // Can be teacher or student
  userType: text("user_type"), // teacher or student
  requestPath: text("request_path"),
  requestMethod: text("request_method"),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
  sessionId: text("session_id"),
  metadata: text("metadata"), // JSON string for additional context
});

// --- AUDIT_LOGS ---
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  action: text("action").notNull(), // login, logout, create, update, delete, view
  resource: text("resource").notNull(), // table/entity affected
  resourceId: uuid("resource_id"), // ID of affected resource
  userId: uuid("user_id").notNull(), // Can be teacher or student
  userType: text("user_type").notNull(), // teacher or student
  userEmail: text("user_email").notNull(),
  oldValues: text("old_values"), // JSON string of previous values
  newValues: text("new_values"), // JSON string of new values
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  success: boolean("success").default(true).notNull(),
  errorMessage: text("error_message"),
});

// Relations
export const teachersRelations = relations(teachers, ({ many }) => ({
  classSessions: many(classSessions),
  exams: many(exams),
  finalScores: many(finalScores),
  finalScoreHistory: many(finalScoreHistory),
}));

export const classesRelations = relations(classes, ({ many }) => ({
  classSessions: many(classSessions),
}));

export const academicSessionsRelations = relations(academicSessions, ({ many }) => ({
  classSessions: many(classSessions),
}));

export const classSessionsRelations = relations(classSessions, ({ one, many }) => ({
  class: one(classes, {
    fields: [classSessions.classId],
    references: [classes.id],
  }),
  session: one(academicSessions, {
    fields: [classSessions.sessionId],
    references: [academicSessions.id],
  }),
  classIncharge: one(teachers, {
    fields: [classSessions.classInchargeId],
    references: [teachers.id],
  }),
  students: many(students),
  exams: many(exams),
  componentWeights: many(componentWeights),
  finalScores: many(finalScores),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  classSession: one(classSessions, {
    fields: [students.classSessionId],
    references: [classSessions.id],
  }),
  examRecords: many(examRecords),
  finalScores: many(finalScores),
  seatAssignments: many(seatAssignments),
}));

export const examsRelations = relations(exams, ({ one, many }) => ({
  classSession: one(classSessions, {
    fields: [exams.classSessionId],
    references: [classSessions.id],
  }),
  controller: one(teachers, {
    fields: [exams.controllerId],
    references: [teachers.id],
  }),
  examRecords: many(examRecords),
  seatingPlans: many(seatingPlans),
}));

export const examRecordsRelations = relations(examRecords, ({ one }) => ({
  exam: one(exams, {
    fields: [examRecords.examId],
    references: [exams.id],
  }),
  student: one(students, {
    fields: [examRecords.studentId],
    references: [students.id],
  }),
  subject: one(subjects, {
    fields: [examRecords.subjectId],
    references: [subjects.id],
  }),
}));

// Insert schemas
export const insertTeacherSchema = createInsertSchema(teachers).omit({
  id: true,
  createdAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
});

export const insertExamSchema = createInsertSchema(exams).omit({
  id: true,
  createdAt: true,
});

export const insertExamRecordSchema = createInsertSchema(examRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertErrorLogSchema = createInsertSchema(errorLogs).omit({
  id: true,
  timestamp: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Types
export type Teacher = typeof teachers.$inferSelect;
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Exam = typeof exams.$inferSelect;
export type InsertExam = z.infer<typeof insertExamSchema>;
export type ExamRecord = typeof examRecords.$inferSelect;
export type InsertExamRecord = z.infer<typeof insertExamRecordSchema>;
export type Subject = typeof subjects.$inferSelect;
export type Class = typeof classes.$inferSelect;
export type ClassSession = typeof classSessions.$inferSelect;
export type ErrorLog = typeof errorLogs.$inferSelect;
export type InsertErrorLog = z.infer<typeof insertErrorLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type LoginData = z.infer<typeof loginSchema>;

// User type that can be either teacher or student
export type User = Teacher | Student;
