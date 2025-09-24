import { db } from "./db";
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
  rooms,
  gradeScaleSets,
  gradeScaleItems
} from "@shared/schema";
import { hashPasswordUtil } from "./auth";

async function seed() {
  console.log("Starting database seed...");

  try {
    // Create academic session
    const [academicSession] = await db
      .insert(academicSessions)
      .values({
        name: "2024-2025",
        startDate: "2024-04-01",
        endDate: "2025-03-31",
      })
      .returning();

    // Create classes
    const [class10A] = await db
      .insert(classes)
      .values({
        year: 10,
        section: "A",
        name: "Class 10A",
      })
      .returning();

    const [class10B] = await db
      .insert(classes)
      .values({
        year: 10,
        section: "B", 
        name: "Class 10B",
      })
      .returning();

    // Create subjects
    const [mathSubject] = await db
      .insert(subjects)
      .values({
        subjectCode: "MATH",
        name: "Mathematics",
      })
      .returning();

    const [physicsSubject] = await db
      .insert(subjects)
      .values({
        subjectCode: "PHY",
        name: "Physics",
      })
      .returning();

    // Create teachers
    const [adminTeacher] = await db
      .insert(teachers)
      .values({
        teacherCode: "ADM001",
        fullName: "John Admin",
        email: "admin@school.test",
        passwordHash: await hashPasswordUtil("AdminPass123!"),
        role: "admin",
      })
      .returning();

    const [mathTeacher] = await db
      .insert(teachers)
      .values({
        teacherCode: "TCH001",
        fullName: "John Teacher",
        email: "teacher1@school.test",
        passwordHash: await hashPasswordUtil("TeacherPass123!"),
        role: "teacher",
      })
      .returning();

    const [inchargeTeacher] = await db
      .insert(teachers)
      .values({
        teacherCode: "ICH001",
        fullName: "Sarah Incharge",
        email: "incharge1@school.test",
        passwordHash: await hashPasswordUtil("InchargePass123!"),
        role: "class_incharge",
      })
      .returning();

    // Create class sessions
    const [classSession10A] = await db
      .insert(classSessions)
      .values({
        classId: class10A.id,
        sessionId: academicSession.id,
        classInchargeId: inchargeTeacher.id,
        room: "A101",
      })
      .returning();

    const [classSession10B] = await db
      .insert(classSessions)
      .values({
        classId: class10B.id,
        sessionId: academicSession.id,
        classInchargeId: inchargeTeacher.id,
        room: "B203",
      })
      .returning();

    // Create students
    const [student1] = await db
      .insert(students)
      .values({
        studentNumber: "STU001",
        fullName: "Alice Johnson",
        classSessionId: classSession10A.id,
        passwordHash: await hashPasswordUtil("StudentPass123!"),
        role: "student",
        dob: "2008-05-15",
        gender: "Female",
        admissionYear: 2023,
      })
      .returning();

    const [student2] = await db
      .insert(students)
      .values({
        studentNumber: "STU002",
        fullName: "Bob Smith",
        classSessionId: classSession10A.id,
        passwordHash: await hashPasswordUtil("StudentPass123!"),
        role: "student",
        dob: "2008-08-20",
        gender: "Male",
        admissionYear: 2023,
      })
      .returning();

    const [student3] = await db
      .insert(students)
      .values({
        studentNumber: "STU003",
        fullName: "Carol Davis",
        classSessionId: classSession10A.id,
        passwordHash: await hashPasswordUtil("StudentPass123!"),
        role: "student",
        dob: "2008-12-10",
        gender: "Female",
        admissionYear: 2023,
      })
      .returning();

    const [student4] = await db
      .insert(students)
      .values({
        studentNumber: "STU004",
        fullName: "David Wilson",
        classSessionId: classSession10B.id,
        passwordHash: await hashPasswordUtil("StudentPass123!"),
        role: "student",
        dob: "2008-03-25",
        gender: "Male",
        admissionYear: 2023,
      })
      .returning();

    const [student5] = await db
      .insert(students)
      .values({
        studentNumber: "STU005",
        fullName: "Eva Brown",
        classSessionId: classSession10B.id,
        passwordHash: await hashPasswordUtil("StudentPass123!"),
        role: "student",
        dob: "2008-07-30",
        gender: "Female",
        admissionYear: 2023,
      })
      .returning();

    const [student6] = await db
      .insert(students)
      .values({
        studentNumber: "STU006",
        fullName: "Frank Miller",
        classSessionId: classSession10B.id,
        passwordHash: await hashPasswordUtil("StudentPass123!"),
        role: "student",
        dob: "2008-11-18",
        gender: "Male",
        admissionYear: 2023,
      })
      .returning();

    // Create rooms
    const [roomA101] = await db
      .insert(rooms)
      .values({
        name: "Room A101",
        capacity: 30,
        layout: JSON.stringify({ rows: 5, cols: 6 }),
      })
      .returning();

    // Create exams
    const [mathExam] = await db
      .insert(exams)
      .values({
        classSessionId: classSession10A.id,
        name: "Mid-Term Mathematics",
        examDate: "2024-11-15",
        examType: "Mid-Term",
        maxMarks: "100",
        weight: "0.5",
        controllerId: mathTeacher.id,
      })
      .returning();

    // Create component weights
    await db
      .insert(componentWeights)
      .values([
        {
          classSessionId: classSession10A.id,
          subjectId: mathSubject.id,
          componentCode: "THEORY",
          weight: "0.7",
        },
        {
          classSessionId: classSession10A.id,
          subjectId: mathSubject.id,
          componentCode: "PRACTICAL",
          weight: "0.3",
        },
      ]);

    // Create grade scale
    const [gradeScale] = await db
      .insert(gradeScaleSets)
      .values({
        name: "Standard Grade Scale",
      })
      .returning();

    await db
      .insert(gradeScaleItems)
      .values([
        { gradeScaleSetId: gradeScale.id, grade: "A+", minPercentage: "90", maxPercentage: "100" },
        { gradeScaleSetId: gradeScale.id, grade: "A", minPercentage: "80", maxPercentage: "89" },
        { gradeScaleSetId: gradeScale.id, grade: "B+", minPercentage: "70", maxPercentage: "79" },
        { gradeScaleSetId: gradeScale.id, grade: "B", minPercentage: "60", maxPercentage: "69" },
        { gradeScaleSetId: gradeScale.id, grade: "C+", minPercentage: "50", maxPercentage: "59" },
        { gradeScaleSetId: gradeScale.id, grade: "C", minPercentage: "40", maxPercentage: "49" },
        { gradeScaleSetId: gradeScale.id, grade: "F", minPercentage: "0", maxPercentage: "39" },
      ]);

    // Create draft exam records
    await db
      .insert(examRecords)
      .values([
        {
          examId: mathExam.id,
          studentId: student1.id,
          subjectId: mathSubject.id,
          marks: null,
          maxMarks: "100",
          grade: null,
          remarks: null,
          lockedByTeacher: false,
          lockedByClass: false,
        },
        {
          examId: mathExam.id,
          studentId: student2.id,
          subjectId: mathSubject.id,
          marks: null,
          maxMarks: "100",
          grade: null,
          remarks: null,
          lockedByTeacher: false,
          lockedByClass: false,
        },
        {
          examId: mathExam.id,
          studentId: student3.id,
          subjectId: mathSubject.id,
          marks: null,
          maxMarks: "100",
          grade: null,
          remarks: null,
          lockedByTeacher: false,
          lockedByClass: false,
        },
      ]);

    console.log("Database seeded successfully!");
    console.log("\nTest Credentials:");
    console.log("Admin: admin@school.test / AdminPass123!");
    console.log("Teacher: teacher1@school.test / TeacherPass123!");
    console.log("Class Incharge: incharge1@school.test / InchargePass123!");
    console.log("Student: Use student number STU001 / StudentPass123!");

  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

// Run seed if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seed()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { seed };
