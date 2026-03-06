import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users,
  students,
  Student,
  InsertStudent,
  curriculumUnits,
  CurriculumUnit,
  competencies,
  Competency,
  capabilities,
  Capability,
  evaluationCriteria,
  EvaluationCriterion,
  studentEvaluations,
  StudentEvaluation,
  InsertStudentEvaluation,
  studentProgress,
  StudentProgressRecord,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============= STUDENTS =============

export async function createStudent(data: InsertStudent): Promise<Student> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(students).values(data);
  const id = result[0].insertId as number;
  const student = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return student[0]!;
}

export async function getStudents(): Promise<Student[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(students).orderBy(students.name);
}

export async function getStudentById(id: number): Promise<Student | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(students).where(eq(students.id, id)).limit(1);
  return result[0];
}

export async function updateStudent(id: number, data: Partial<InsertStudent>): Promise<Student | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  await db.update(students).set(data).where(eq(students.id, id));
  return getStudentById(id);
}

export async function deleteStudent(id: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  await db.delete(students).where(eq(students.id, id));
}

// ============= CURRICULUM UNITS =============

export async function getCurriculumUnits(): Promise<CurriculumUnit[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(curriculumUnits).orderBy(curriculumUnits.name);
}

export async function getCurriculumUnitById(id: number): Promise<CurriculumUnit | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(curriculumUnits).where(eq(curriculumUnits.id, id)).limit(1);
  return result[0];
}

// ============= COMPETENCIES =============

export async function getCompetenciesByUnit(unitId: number): Promise<Competency[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(competencies)
    .where(eq(competencies.curriculumUnitId, unitId))
    .orderBy(competencies.order);
}

export async function getCompetencyById(id: number): Promise<Competency | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(competencies).where(eq(competencies.id, id)).limit(1);
  return result[0];
}

// ============= CAPABILITIES =============

export async function getCapabilitiesByCompetency(competencyId: number): Promise<Capability[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(capabilities)
    .where(eq(capabilities.competencyId, competencyId))
    .orderBy(capabilities.order);
}

// ============= EVALUATION CRITERIA =============

export async function getCriteriaByCompetency(competencyId: number): Promise<EvaluationCriterion[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(evaluationCriteria)
    .where(eq(evaluationCriteria.competencyId, competencyId))
    .orderBy(evaluationCriteria.order);
}

// ============= STUDENT EVALUATIONS =============

export async function recordEvaluation(data: InsertStudentEvaluation): Promise<StudentEvaluation> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if evaluation already exists
  const existing = await db.select().from(studentEvaluations)
    .where(and(
      eq(studentEvaluations.studentId, data.studentId),
      eq(studentEvaluations.competencyId, data.competencyId),
      eq(studentEvaluations.curriculumUnitId, data.curriculumUnitId)
    ))
    .limit(1);
  
  if (existing.length > 0) {
    // Update existing
    await db.update(studentEvaluations)
      .set(data)
      .where(eq(studentEvaluations.id, existing[0].id));
    return existing[0];
  }
  
  // Create new
  const result = await db.insert(studentEvaluations).values(data);
  const id = result[0].insertId as number;
  const evaluation = await db.select().from(studentEvaluations).where(eq(studentEvaluations.id, id)).limit(1);
  return evaluation[0]!;
}

export async function getStudentEvaluations(studentId: number, unitId?: number): Promise<StudentEvaluation[]> {
  const db = await getDb();
  if (!db) return [];
  
  if (unitId) {
    return await db.select().from(studentEvaluations)
      .where(and(
        eq(studentEvaluations.studentId, studentId),
        eq(studentEvaluations.curriculumUnitId, unitId)
      ));
  } else {
    return await db.select().from(studentEvaluations)
      .where(eq(studentEvaluations.studentId, studentId));
  }
}

export async function getEvaluationsByCompetency(studentId: number, competencyId: number): Promise<StudentEvaluation[]> {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(studentEvaluations)
    .where(and(
      eq(studentEvaluations.studentId, studentId),
      eq(studentEvaluations.competencyId, competencyId)
    ));
}

// ============= PROGRESS CALCULATION =============

export async function calculateStudentProgress(studentId: number, unitId?: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  
  if (unitId) {
    // Calculate progress for specific unit
    const competenciesInUnit = await db.select().from(competencies)
      .where(eq(competencies.curriculumUnitId, unitId));
    
    const totalCompetencies = competenciesInUnit.length;
    
    if (totalCompetencies === 0) return;
    
    const evaluations = await db.select().from(studentEvaluations)
      .where(and(
        eq(studentEvaluations.studentId, studentId),
        eq(studentEvaluations.curriculumUnitId, unitId)
      ));
    
    const achievedCount = evaluations.filter(e => e.status === 'achieved').length;
    const developingCount = evaluations.filter(e => e.status === 'developing').length;
    
    const progressPercentage = (achievedCount / totalCompetencies) * 100;
    
    // Upsert progress record
    const existing = await db.select().from(studentProgress)
      .where(and(
        eq(studentProgress.studentId, studentId),
        eq(studentProgress.curriculumUnitId, unitId)
      ))
      .limit(1);
    
    if (existing.length > 0) {
      await db.update(studentProgress)
        .set({
          totalCompetencies,
          achievedCompetencies: achievedCount,
          developingCompetencies: developingCount,
          progressPercentage: progressPercentage.toFixed(2),
        })
        .where(eq(studentProgress.id, existing[0].id));
    } else {
      await db.insert(studentProgress).values({
        studentId,
        curriculumUnitId: unitId,
        totalCompetencies,
        achievedCompetencies: achievedCount,
        developingCompetencies: developingCount,
        progressPercentage: progressPercentage.toFixed(2),
      });
    }
  } else {
    // Calculate overall progress
    const allCompetencies = await db.select().from(competencies);
    const totalCompetencies = allCompetencies.length;
    
    if (totalCompetencies === 0) return;
    
    const evaluations = await db.select().from(studentEvaluations)
      .where(eq(studentEvaluations.studentId, studentId));
    
    const achievedCount = evaluations.filter(e => e.status === 'achieved').length;
    const developingCount = evaluations.filter(e => e.status === 'developing').length;
    
    const progressPercentage = (achievedCount / totalCompetencies) * 100;
    
    // Upsert overall progress record
    const existing = await db.select().from(studentProgress)
      .where(and(
        eq(studentProgress.studentId, studentId),
        sql`${studentProgress.curriculumUnitId} IS NULL`
      ))
      .limit(1);
    
    if (existing.length > 0) {
      await db.update(studentProgress)
        .set({
          totalCompetencies,
          achievedCompetencies: achievedCount,
          developingCompetencies: developingCount,
          progressPercentage: progressPercentage.toFixed(2),
        })
        .where(eq(studentProgress.id, existing[0].id));
    } else {
      await db.insert(studentProgress).values({
        studentId,
        totalCompetencies,
        achievedCompetencies: achievedCount,
        developingCompetencies: developingCount,
        progressPercentage: progressPercentage.toFixed(2),
      });
    }
  }
}

export async function getStudentProgress(studentId: number, unitId?: number): Promise<StudentProgressRecord | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  
  if (unitId) {
    const result = await db.select().from(studentProgress)
      .where(and(
        eq(studentProgress.studentId, studentId),
        eq(studentProgress.curriculumUnitId, unitId)
      ))
      .limit(1);
    return result[0];
  } else {
    const result = await db.select().from(studentProgress)
      .where(and(
        eq(studentProgress.studentId, studentId),
        sql`${studentProgress.curriculumUnitId} IS NULL`
      ))
      .limit(1);
    return result[0];
  }
}

export async function getStudentRanking(): Promise<(Student & { progressPercentage: number })[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    id: students.id,
    name: students.name,
    email: students.email,
    registrationNumber: students.registrationNumber,
    status: students.status,
    createdAt: students.createdAt,
    updatedAt: students.updatedAt,
    progressPercentage: studentProgress.progressPercentage,
  })
    .from(students)
    .leftJoin(studentProgress, and(
      eq(students.id, studentProgress.studentId),
      sql`${studentProgress.curriculumUnitId} IS NULL`
    ))
    .orderBy(desc(studentProgress.progressPercentage));
  
  return result.map(r => ({
    ...r,
    progressPercentage: parseFloat(r.progressPercentage?.toString() || '0'),
  }));
}
