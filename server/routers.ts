import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============= STUDENTS =============
  students: router({
    list: publicProcedure.query(async () => {
      return await db.getStudents();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getStudentById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        email: z.string().email().optional(),
        registrationNumber: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createStudent(input);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        status: z.enum(["active", "inactive", "graduated"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateStudent(id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteStudent(input.id);
        return { success: true };
      }),
  }),

  // ============= CURRICULUM UNITS =============
  curriculumUnits: router({
    list: publicProcedure.query(async () => {
      return await db.getCurriculumUnits();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCurriculumUnitById(input.id);
      }),
  }),

  // ============= COMPETENCIES =============
  competencies: router({
    listByUnit: publicProcedure
      .input(z.object({ unitId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCompetenciesByUnit(input.unitId);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCompetencyById(input.id);
      }),

    getDetails: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const competency = await db.getCompetencyById(input.id);
        if (!competency) return null;

        const capabilities = await db.getCapabilitiesByCompetency(input.id);
        const criteria = await db.getCriteriaByCompetency(input.id);

        return {
          ...competency,
          capabilities,
          criteria,
        };
      }),
  }),

  // ============= CAPABILITIES =============
  capabilities: router({
    listByCompetency: publicProcedure
      .input(z.object({ competencyId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCapabilitiesByCompetency(input.competencyId);
      }),
  }),

  // ============= EVALUATION CRITERIA =============
  criteria: router({
    listByCompetency: publicProcedure
      .input(z.object({ competencyId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCriteriaByCompetency(input.competencyId);
      }),
  }),

  // ============= EVALUATIONS =============
  evaluations: router({
    record: protectedProcedure
      .input(z.object({
        studentId: z.number(),
        competencyId: z.number(),
        curriculumUnitId: z.number(),
        status: z.enum(["achieved", "developing", "not_achieved", "not_started"]),
        notes: z.string().optional(),
        evaluatedBy: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const evaluation = await db.recordEvaluation({
          ...input,
          evaluatedBy: ctx.user?.id,
          evaluationDate: new Date(),
        });
        
        // Recalculate progress
        await db.calculateStudentProgress(input.studentId, input.curriculumUnitId);
        await db.calculateStudentProgress(input.studentId); // Overall progress

        return evaluation as any;
      }),

    getByStudent: publicProcedure
      .input(z.object({
        studentId: z.number(),
        unitId: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getStudentEvaluations(input.studentId, input.unitId);
      }),

    getByCompetency: publicProcedure
      .input(z.object({
        studentId: z.number(),
        competencyId: z.number(),
      }))
      .query(async ({ input }) => {
        return await db.getEvaluationsByCompetency(input.studentId, input.competencyId);
      }),
  }),

  // ============= PROGRESS =============
  progress: router({
    getStudentProgress: publicProcedure
      .input(z.object({
        studentId: z.number(),
        unitId: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getStudentProgress(input.studentId, input.unitId);
      }),

    getRanking: publicProcedure.query(async () => {
      return await db.getStudentRanking();
    }),

    recalculate: protectedProcedure
      .input(z.object({ studentId: z.number() }))
      .mutation(async ({ input }) => {
        await db.calculateStudentProgress(input.studentId);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
