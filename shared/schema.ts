import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const installments = pgTable("installments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bank: text("bank").notNull(),
  transaction: text("transaction").notNull(),
  monthlyPayment: integer("monthly_payment").notNull(),
  monthsPaid: integer("months_paid").notNull().default(0),
  totalMonths: integer("total_months").notNull(),
  note: text("note").default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertInstallmentSchema = createInsertSchema(installments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  monthlyPayment: z.number().min(1, "Monthly payment must be greater than 0"),
  totalMonths: z.number().min(1, "Total months must be at least 1"),
  monthsPaid: z.number().min(0, "Months paid cannot be negative"),
  bank: z.string().min(1, "Bank name is required"),
  transaction: z.string().min(1, "Transaction description is required"),
}).refine((data) => data.monthsPaid <= data.totalMonths, {
  message: "Months paid cannot exceed total months",
  path: ["monthsPaid"],
});

export const updateInstallmentSchema = z.object({
  id: z.string(),
  bank: z.string().min(1, "Bank name is required").optional(),
  transaction: z.string().min(1, "Transaction description is required").optional(),
  monthlyPayment: z.number().min(1, "Monthly payment must be greater than 0").optional(),
  totalMonths: z.number().min(1, "Total months must be at least 1").optional(),
  monthsPaid: z.number().min(0, "Months paid cannot be negative").optional(),
  note: z.string().optional(),
}).refine((data) => {
  if (data.monthsPaid !== undefined && data.totalMonths !== undefined) {
    return data.monthsPaid <= data.totalMonths;
  }
  return true;
}, {
  message: "Months paid cannot exceed total months",
  path: ["monthsPaid"],
});

export type InsertInstallment = z.infer<typeof insertInstallmentSchema>;
export type UpdateInstallment = z.infer<typeof updateInstallmentSchema>;
export type Installment = typeof installments.$inferSelect;
