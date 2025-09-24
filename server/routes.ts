import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, requireAuth, requireRole } from "./auth";
import { insertExamSchema, insertExamRecordSchema, loginSchema } from "@shared/schema";
import { AuditLogger, requestLoggingMiddleware } from "./logging";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);
  
  // Add request logging middleware after auth/session setup
  app.use(requestLoggingMiddleware);

  // Authentication routes are handled in setupAuth

  // Public routes
  app.get("/api/classes", async (req, res) => {
    try {
      const classes = await storage.getClasses();
      res.json(classes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch classes" });
    }
  });

  app.get("/api/subjects", async (req, res) => {
    try {
      const subjects = await storage.getSubjects();
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  // Protected routes
  app.get("/api/students", requireAuth, async (req, res) => {
    try {
      const students = await storage.getStudents();
      res.json(students);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.get("/api/teachers", requireAuth, async (req, res) => {
    try {
      const teachers = await storage.getTeachers();
      res.json(teachers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teachers" });
    }
  });

  // Exam routes
  app.get("/api/exams", requireAuth, async (req, res) => {
    try {
      const exams = await storage.getExams();
      res.json(exams);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exams" });
    }
  });

  app.post("/api/exams", requireRole(['admin', 'teacher']), async (req, res) => {
    try {
      const examData = insertExamSchema.parse(req.body);
      const exam = await storage.createExam(examData);
      res.status(201).json(exam);
    } catch (error) {
      res.status(400).json({ message: "Invalid exam data" });
    }
  });

  app.get("/api/exams/:id/records", requireAuth, async (req, res) => {
    try {
      const records = await storage.getExamRecords(req.params.id);
      res.json(records);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exam records" });
    }
  });

  app.post("/api/exams/:id/records", requireRole(['teacher']), async (req, res) => {
    try {
      const recordData = insertExamRecordSchema.parse({
        ...req.body,
        examId: req.params.id,
      });
      const record = await storage.saveExamRecord(recordData);
      res.json(record);
    } catch (error) {
      res.status(400).json({ message: "Invalid record data" });
    }
  });

  app.post("/api/exams/:id/lock", requireRole(['teacher']), async (req, res) => {
    try {
      const { subjectId } = req.body;
      const user = req.user as any;
      await storage.lockTeacherSubject(req.params.id, subjectId, user.id);
      res.json({ message: "Subject locked successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to lock subject" });
    }
  });

  app.post("/api/exams/:id/class-lock", requireRole(['class_incharge']), async (req, res) => {
    try {
      const user = req.user as any;
      await storage.lockClassExam(req.params.id, user.id);
      res.json({ message: "Class exam locked successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to lock class exam" });
    }
  });

  app.post("/api/admin/finalize-results", requireRole(['admin']), async (req, res) => {
    try {
      const user = req.user as any;
      await storage.finalizeResults(user.id);
      res.json({ message: "Results finalized successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to finalize results" });
    }
  });

  // Seating routes
  app.post("/api/seating-plans", requireAuth, async (req, res) => {
    try {
      const plan = await storage.createSeatingPlan(req.body);
      res.status(201).json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to create seating plan" });
    }
  });

  app.post("/api/seat-assignments", requireAuth, async (req, res) => {
    try {
      const assignment = await storage.assignSeat(req.body);
      res.status(201).json(assignment);
    } catch (error) {
      res.status(500).json({ message: "Failed to assign seat" });
    }
  });

  // Report routes
  app.get("/api/reports/class/:id", requireAuth, async (req, res) => {
    try {
      // Implementation for class reports
      res.json({ message: "Class report endpoint" });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate class report" });
    }
  });

  app.get("/api/reports/student/:id", requireAuth, async (req, res) => {
    try {
      // Implementation for student reports
      res.json({ message: "Student report endpoint" });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate student report" });
    }
  });

  // Test routes for logging system
  app.get("/api/test/error", (req, res, next) => {
    // Intentionally throw an error to test error logging
    const error = new Error("Test error for logging system");
    next(error);
  });

  app.get("/api/test/audit", requireAuth, async (req, res) => {
    try {
      const user = req.user as any;
      
      // Test audit logging
      await AuditLogger.logView(
        "test_resource",
        "test-123",
        user.id,
        user.role === 'student' ? 'student' : 'teacher',
        user.email || `student_${user.id}`,
        req
      );
      
      res.json({ message: "Audit log test completed" });
    } catch (error) {
      res.status(500).json({ message: "Failed to test audit logging" });
    }
  });

  // Logging status routes for admin
  app.get("/api/admin/logs/errors", requireRole(['admin']), async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const errorLogs = await storage.getErrorLogs(limit);
      res.json(errorLogs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch error logs" });
    }
  });

  app.get("/api/admin/logs/audit", requireRole(['admin']), async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const userId = req.query.userId as string;
      const auditLogs = await storage.getAuditLogs(limit, userId);
      res.json(auditLogs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
