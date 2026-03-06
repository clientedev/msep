import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Alunos do curso
 */
export const students = mysqlTable("students", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  registrationNumber: varchar("registrationNumber", { length: 50 }).unique(),
  status: mysqlEnum("status", ["active", "inactive", "graduated"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Student = typeof students.$inferSelect;
export type InsertStudent = typeof students.$inferInsert;

/**
 * Unidades Curriculares
 */
export const curriculumUnits = mysqlTable("curriculumUnits", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).unique().notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  module: mysqlEnum("module", ["basic", "specific_i", "specific_ii"]).notNull(),
  hours: int("hours").notNull(),
  objective: text("objective"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CurriculumUnit = typeof curriculumUnits.$inferSelect;
export type InsertCurriculumUnit = typeof curriculumUnits.$inferInsert;

/**
 * Competências
 */
export const competencies = mysqlTable("competencies", {
  id: int("id").autoincrement().primaryKey(),
  curriculumUnitId: int("curriculumUnitId").notNull(),
  code: varchar("code", { length: 50 }).notNull(),
  description: text("description").notNull(),
  type: mysqlEnum("type", ["technical", "socioemotional", "basic"]).notNull(),
  order: int("order").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Competency = typeof competencies.$inferSelect;
export type InsertCompetency = typeof competencies.$inferInsert;

/**
 * Capacidades (relacionadas a competências)
 */
export const capabilities = mysqlTable("capabilities", {
  id: int("id").autoincrement().primaryKey(),
  competencyId: int("competencyId").notNull(),
  description: text("description").notNull(),
  order: int("order").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Capability = typeof capabilities.$inferSelect;
export type InsertCapability = typeof capabilities.$inferInsert;

/**
 * Critérios de Avaliação e Evidências
 */
export const evaluationCriteria = mysqlTable("evaluationCriteria", {
  id: int("id").autoincrement().primaryKey(),
  competencyId: int("competencyId").notNull(),
  description: text("description").notNull(),
  type: mysqlEnum("type", ["criterion", "evidence"]).notNull(),
  order: int("order").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EvaluationCriterion = typeof evaluationCriteria.$inferSelect;
export type InsertEvaluationCriterion = typeof evaluationCriteria.$inferInsert;

/**
 * Avaliações de Alunos
 */
export const studentEvaluations = mysqlTable("studentEvaluations", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  competencyId: int("competencyId").notNull(),
  curriculumUnitId: int("curriculumUnitId").notNull(),
  status: mysqlEnum("status", ["achieved", "developing", "not_achieved", "not_started"]).default("not_started").notNull(),
  notes: text("notes"),
  evaluationDate: timestamp("evaluationDate").defaultNow().notNull(),
  evaluatedBy: int("evaluatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StudentEvaluation = typeof studentEvaluations.$inferSelect;
export type InsertStudentEvaluation = typeof studentEvaluations.$inferInsert;

/**
 * Progresso dos Alunos (cache para performance)
 */
export const studentProgress = mysqlTable("studentProgress", {
  id: int("id").autoincrement().primaryKey(),
  studentId: int("studentId").notNull(),
  curriculumUnitId: int("curriculumUnitId"),
  totalCompetencies: int("totalCompetencies").notNull().default(0),
  achievedCompetencies: int("achievedCompetencies").notNull().default(0),
  developingCompetencies: int("developingCompetencies").notNull().default(0),
  progressPercentage: decimal("progressPercentage", { precision: 5, scale: 2 }).notNull().default("0.00"),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
});

export type StudentProgressRecord = typeof studentProgress.$inferSelect;
export type InsertStudentProgress = typeof studentProgress.$inferInsert;