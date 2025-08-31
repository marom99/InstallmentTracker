import { type Installment, type InsertInstallment } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Installment operations
  getInstallments(): Promise<Installment[]>;
  getInstallment(id: string): Promise<Installment | undefined>;
  createInstallment(installment: InsertInstallment): Promise<Installment>;
  updateInstallment(id: string, updates: Partial<InsertInstallment>): Promise<Installment | undefined>;
  deleteInstallment(id: string): Promise<boolean>;
  deleteInstallments(ids: string[]): Promise<number>;
  payInstallment(id: string): Promise<Installment | undefined>;
  payInstallments(ids: string[]): Promise<Installment[]>;
}

export class MemStorage implements IStorage {
  private installments: Map<string, Installment>;

  constructor() {
    this.installments = new Map();
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleData: Omit<Installment, 'id' | 'createdAt' | 'updatedAt'>[] = [
      // Mandiri
      { bank: "Mandiri", transaction: "LOTTE GROSIR TEGAL", monthlyPayment: 15487, monthsPaid: 7, totalMonths: 12, note: "Promo ends Dec" },
      { bank: "Mandiri", transaction: "OTTENCOFFEE 1-IPG JAKAR", monthlyPayment: 84291, monthsPaid: 5, totalMonths: 6, note: "Paid via VA" },
      { bank: "Mandiri", transaction: "Bidan Nuriti 62,500 + Bunga 7,500", monthlyPayment: 70000, monthsPaid: 4, totalMonths: 24, note: "Cash advance" },
      { bank: "Mandiri", transaction: "SHOPEE.CO.ID Jakar", monthlyPayment: 10743, monthsPaid: 12, totalMonths: 12, note: "Completed" },
      { bank: "Mandiri", transaction: "PT. GLOBAL DIGITAL NIA", monthlyPayment: 40000, monthsPaid: 3, totalMonths: 12, note: "" },
      { bank: "Mandiri", transaction: "SHOPEE Jakar", monthlyPayment: 21114, monthsPaid: 3, totalMonths: 12, note: "" },
      { bank: "Mandiri", transaction: "Mobee PT CTXG Indonesia 138,888 + Bunga 25,000", monthlyPayment: 163888, monthsPaid: 7, totalMonths: 36, note: "Check admin fee" },
      // BRI
      { bank: "BRI", transaction: "TOKOPEDIA_CYBS_CCL12", monthlyPayment: 211830, monthsPaid: 7, totalMonths: 12, note: "Due every 3rd" },
      { bank: "BRI", transaction: "TOKOPEDIA CYBS CCL12", monthlyPayment: 76492, monthsPaid: 11, totalMonths: 12, note: "Finish next month" },
      { bank: "BRI", transaction: "TOKOPEDIA_CYBS_CCL12", monthlyPayment: 232917, monthsPaid: 5, totalMonths: 12, note: "" },
    ];

    sampleData.forEach(data => {
      const id = randomUUID();
      const now = new Date();
      this.installments.set(id, {
        id,
        ...data,
        createdAt: now,
        updatedAt: now,
      });
    });
  }

  async getInstallments(): Promise<Installment[]> {
    return Array.from(this.installments.values()).sort((a, b) => 
      (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    );
  }

  async getInstallment(id: string): Promise<Installment | undefined> {
    return this.installments.get(id);
  }

  async createInstallment(installment: InsertInstallment): Promise<Installment> {
    const id = randomUUID();
    const now = new Date();
    const newInstallment: Installment = {
      id,
      ...installment,
      note: installment.note || null,
      createdAt: now,
      updatedAt: now,
    };
    this.installments.set(id, newInstallment);
    return newInstallment;
  }

  async updateInstallment(id: string, updates: Partial<InsertInstallment>): Promise<Installment | undefined> {
    const existing = this.installments.get(id);
    if (!existing) return undefined;

    const updated: Installment = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.installments.set(id, updated);
    return updated;
  }

  async deleteInstallment(id: string): Promise<boolean> {
    return this.installments.delete(id);
  }

  async deleteInstallments(ids: string[]): Promise<number> {
    let deletedCount = 0;
    for (const id of ids) {
      if (this.installments.delete(id)) {
        deletedCount++;
      }
    }
    return deletedCount;
  }

  async payInstallment(id: string): Promise<Installment | undefined> {
    const existing = this.installments.get(id);
    if (!existing) return undefined;

    const newMonthsPaid = Math.min(existing.totalMonths, existing.monthsPaid + 1);
    return this.updateInstallment(id, { monthsPaid: newMonthsPaid });
  }

  async payInstallments(ids: string[]): Promise<Installment[]> {
    const results: Installment[] = [];
    for (const id of ids) {
      const paid = await this.payInstallment(id);
      if (paid) {
        results.push(paid);
      }
    }
    return results;
  }
}

export const storage = new MemStorage();
