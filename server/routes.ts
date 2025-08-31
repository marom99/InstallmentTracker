import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertInstallmentSchema, updateInstallmentSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Download CSV template (must be before /:id route)
  app.get("/api/installments/template", async (req, res) => {
    try {
      const headers = [
        "bank",
        "transaction", 
        "monthlyPayment",
        "monthsPaid",
        "totalMonths",
        "note"
      ];
      
      const sampleData = [
        ["Mandiri", "Car Loan", "2500000", "12", "36", "Monthly car payment"],
        ["BRI", "Mortgage Payment", "5000000", "24", "240", "Home mortgage"], 
        ["BCA", "Personal Loan", "1000000", "6", "24", "Emergency fund loan"]
      ];
      
      const csvContent = [
        headers.join(','),
        ...sampleData.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="installments_template.csv"');
      res.send(csvContent);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate template" });
    }
  });

  // Get all installments
  app.get("/api/installments", async (req, res) => {
    try {
      const installments = await storage.getInstallments();
      res.json(installments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch installments" });
    }
  });

  // Get single installment
  app.get("/api/installments/:id", async (req, res) => {
    try {
      const installment = await storage.getInstallment(req.params.id);
      if (!installment) {
        return res.status(404).json({ message: "Installment not found" });
      }
      res.json(installment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch installment" });
    }
  });

  // Create installment
  app.post("/api/installments", async (req, res) => {
    try {
      const validatedData = insertInstallmentSchema.parse(req.body);
      const installment = await storage.createInstallment(validatedData);
      res.status(201).json(installment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create installment" });
    }
  });

  // Update installment
  app.put("/api/installments/:id", async (req, res) => {
    try {
      const validatedData = updateInstallmentSchema.parse({ 
        ...req.body, 
        id: req.params.id 
      });
      const { id, ...updates } = validatedData;
      const installment = await storage.updateInstallment(id, updates);
      if (!installment) {
        return res.status(404).json({ message: "Installment not found" });
      }
      res.json(installment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Validation failed", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update installment" });
    }
  });

  // Delete installment
  app.delete("/api/installments/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteInstallment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Installment not found" });
      }
      res.json({ message: "Installment deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete installment" });
    }
  });

  // Bulk delete installments
  app.delete("/api/installments", async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids)) {
        return res.status(400).json({ message: "IDs must be an array" });
      }
      const deletedCount = await storage.deleteInstallments(ids);
      res.json({ message: `${deletedCount} installments deleted successfully` });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete installments" });
    }
  });

  // Pay one month for installment
  app.post("/api/installments/:id/pay", async (req, res) => {
    try {
      const installment = await storage.payInstallment(req.params.id);
      if (!installment) {
        return res.status(404).json({ message: "Installment not found" });
      }
      res.json(installment);
    } catch (error) {
      res.status(500).json({ message: "Failed to process payment" });
    }
  });

  // Bulk pay installments
  app.post("/api/installments/pay", async (req, res) => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids)) {
        return res.status(400).json({ message: "IDs must be an array" });
      }
      const paidInstallments = await storage.payInstallments(ids);
      res.json({ 
        message: `${paidInstallments.length} installments updated successfully`,
        updated: paidInstallments.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process bulk payments" });
    }
  });

  // Import CSV endpoint
  app.post("/api/installments/import", async (req, res) => {
    try {
      const { csvData } = req.body;
      if (!csvData || typeof csvData !== 'string') {
        return res.status(400).json({ message: "CSV data is required" });
      }

      const lines = csvData.trim().split('\n');
      if (lines.length < 2) {
        return res.status(400).json({ message: "CSV must contain header and at least one data row" });
      }

      const header = lines[0].toLowerCase().split(',').map(h => h.trim());
      const requiredFields = ['bank', 'transaction', 'monthlypayment', 'monthspaid', 'totalmonths'];
      
      for (const field of requiredFields) {
        if (!header.includes(field)) {
          return res.status(400).json({ 
            message: `Missing required field: ${field}. Expected headers: bank, transaction, monthlyPayment, monthsPaid, totalMonths, note` 
          });
        }
      }

      const importedInstallments = [];
      const errors = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
        
        try {
          const installmentData = {
            bank: values[header.indexOf('bank')] || '',
            transaction: values[header.indexOf('transaction')] || '',
            monthlyPayment: parseInt(values[header.indexOf('monthlypayment')] || '0'),
            monthsPaid: parseInt(values[header.indexOf('monthspaid')] || '0'),
            totalMonths: parseInt(values[header.indexOf('totalmonths')] || '1'),
            note: values[header.indexOf('note')] || '',
          };

          const validatedData = insertInstallmentSchema.parse(installmentData);
          const created = await storage.createInstallment(validatedData);
          importedInstallments.push(created);
        } catch (error) {
          errors.push(`Row ${i + 1}: ${error instanceof z.ZodError ? error.errors[0].message : 'Invalid data'}`);
        }
      }

      res.json({
        message: `Successfully imported ${importedInstallments.length} installments`,
        imported: importedInstallments.length,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to import CSV data" });
    }
  });

  // Export CSV endpoint
  app.get("/api/installments/export", async (req, res) => {
    try {
      const installments = await storage.getInstallments();
      
      const headers = [
        "bank",
        "transaction",
        "monthlyPayment",
        "monthsPaid", 
        "totalMonths",
        "monthsLeft",
        "remainingBill",
        "note"
      ];
      
      const csvRows = installments.map(installment => {
        const monthsLeft = Math.max(0, installment.totalMonths - installment.monthsPaid);
        const remainingBill = monthsLeft * installment.monthlyPayment;
        
        return [
          installment.bank,
          `"${installment.transaction.replace(/"/g, '""')}"`,
          installment.monthlyPayment,
          installment.monthsPaid,
          installment.totalMonths,
          monthsLeft,
          remainingBill,
          `"${(installment.note || "").replace(/"/g, '""')}"`
        ].join(',');
      });

      const csvContent = [headers.join(','), ...csvRows].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="installments.csv"');
      res.send(csvContent);
    } catch (error) {
      res.status(500).json({ message: "Failed to export CSV data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
