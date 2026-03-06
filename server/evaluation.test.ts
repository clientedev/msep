import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as db from "./db";
import { students, curriculumUnits, competencies } from "../drizzle/schema";
import { drizzle } from "drizzle-orm/mysql2";

const testDb = drizzle(process.env.DATABASE_URL!);

describe("Evaluation System", () => {
  let testStudentId: number;
  let testUnitId: number;
  let testCompetencyId: number;

  beforeAll(async () => {
    // Create test data
    const studentResult = await testDb.insert(students).values({
      name: "Test Student",
      status: "active",
    });
    testStudentId = studentResult[0].insertId as number;

    const unitResult = await testDb.insert(curriculumUnits).values({
      code: "TEST-UC",
      name: "Test Unit",
      module: "basic",
      hours: 50,
    });
    testUnitId = unitResult[0].insertId as number;

    const compResult = await testDb.insert(competencies).values({
      curriculumUnitId: testUnitId,
      code: "TEST-C1",
      description: "Test Competency",
      type: "technical",
      order: 1,
    });
    testCompetencyId = compResult[0].insertId as number;
  });

  it("should record a student evaluation", async () => {
    const evaluation = await db.recordEvaluation({
      studentId: testStudentId,
      competencyId: testCompetencyId,
      curriculumUnitId: testUnitId,
      status: "achieved",
      notes: "Test evaluation",
    });

    expect(evaluation).toBeDefined();
    expect(evaluation.status).toBe("achieved");
    expect(evaluation.studentId).toBe(testStudentId);
  });

  it("should get student evaluations", async () => {
    const evaluations = await db.getStudentEvaluations(testStudentId, testUnitId);
    expect(Array.isArray(evaluations)).toBe(true);
    expect(evaluations.length).toBeGreaterThan(0);
  });

  it("should calculate student progress", async () => {
    await db.calculateStudentProgress(testStudentId, testUnitId);
    const progress = await db.getStudentProgress(testStudentId, testUnitId);
    
    expect(progress).toBeDefined();
    expect(progress?.achievedCompetencies).toBeGreaterThanOrEqual(0);
    expect(progress?.totalCompetencies).toBeGreaterThanOrEqual(0);
  });

  it("should update evaluation status", async () => {
    await db.recordEvaluation({
      studentId: testStudentId,
      competencyId: testCompetencyId,
      curriculumUnitId: testUnitId,
      status: "developing",
      notes: "Updated evaluation",
    });

    const evaluations = await db.getEvaluationsByCompetency(testStudentId, testCompetencyId);
    expect(evaluations[0]?.status).toBe("developing");
  });

  afterAll(async () => {
    // Cleanup would go here
  });
});
