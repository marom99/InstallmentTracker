import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInstallmentSchema, type InsertInstallment, type Installment } from "@shared/schema";
import { useCreateInstallment, useUpdateInstallment } from "@/hooks/use-installments";
import { toast } from "@/hooks/use-toast";
import { formatIDR } from "@/lib/installment-utils";
import { X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface InstallmentFormProps {
  installment?: Installment | null;
  onClose: () => void;
  allInstallments: Installment[];
}

export default function InstallmentForm({ 
  installment, 
  onClose, 
  allInstallments 
}: InstallmentFormProps) {
  const isEditing = !!installment;
  const createMutation = useCreateInstallment();
  const updateMutation = useUpdateInstallment();

  const form = useForm<InsertInstallment>({
    resolver: zodResolver(insertInstallmentSchema),
    defaultValues: {
      bank: installment?.bank || "",
      transaction: installment?.transaction || "",
      monthlyPayment: installment?.monthlyPayment || 0,
      monthsPaid: installment?.monthsPaid || 0,
      totalMonths: installment?.totalMonths || 1,
      note: installment?.note || "",
    },
  });

  const watchedValues = form.watch();
  const monthsLeft = Math.max(0, watchedValues.totalMonths - watchedValues.monthsPaid);
  const remainingBill = monthsLeft * watchedValues.monthlyPayment;

  // Calculate impact on monthly payment
  const currentMonthly = allInstallments
    .filter(i => i.id !== installment?.id && i.monthsPaid < i.totalMonths)
    .reduce((sum, i) => sum + i.monthlyPayment, 0);
  
  const thisInstallmentMonthly = monthsLeft > 0 ? watchedValues.monthlyPayment : 0;
  const newTotalMonthly = currentMonthly + thisInstallmentMonthly;
  const additionalMonthly = thisInstallmentMonthly;

  // Calculate estimated finish date
  const today = new Date();
  const finishDate = new Date(today);
  finishDate.setMonth(finishDate.getMonth() + monthsLeft);
  const finishLabel = monthsLeft > 0 
    ? finishDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Already finished";

  const banks = Array.from(new Set(allInstallments.map(i => i.bank))).sort();

  const onSubmit = async (data: InsertInstallment) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({
          id: installment.id,
          ...data,
        });
        toast({
          title: "Installment updated",
          description: "Your installment has been updated successfully.",
        });
      } else {
        await createMutation.mutateAsync(data);
        toast({
          title: "Installment added",
          description: "Your new installment has been added successfully.",
        });
      }
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? 'update' : 'create'} installment. Please try again.`,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Installment" : "Add New Installment"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="bank"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-bank">
                          <SelectValue placeholder="Select bank..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {banks.map((bank) => (
                          <SelectItem key={bank} value={bank}>
                            {bank}
                          </SelectItem>
                        ))}
                        <SelectItem value="Mandiri">Mandiri</SelectItem>
                        <SelectItem value="BRI">BRI</SelectItem>
                        <SelectItem value="BCA">BCA</SelectItem>
                        <SelectItem value="BNI">BNI</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="monthlyPayment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Payment (IDR)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-monthly-payment"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="transaction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., SHOPEE.CO.ID Jakarta"
                      {...field}
                      data-testid="input-transaction"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="totalMonths"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Months</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        placeholder="12"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        data-testid="input-total-months"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="monthsPaid"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Months Already Paid</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-months-paid"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="Add reminders, due dates, or other notes..."
                      {...field}
                      value={field.value || ""}
                      data-testid="textarea-note"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Current State */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Current Status</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span>Months Left:</span>
                    <span className="font-medium">{monthsLeft}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Remaining Bill:</span>
                    <span className="font-medium">{formatIDR(remainingBill)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Impact Preview */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Impact Preview</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex justify-between">
                    <span>Current Monthly (others):</span>
                    <span className="font-medium">{formatIDR(currentMonthly)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>This installment monthly:</span>
                    <span className="font-medium">{formatIDR(thisInstallmentMonthly)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>New total monthly:</span>
                    <span className="font-semibold">{formatIDR(newTotalMonthly)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Additional per month:</span>
                    <span className={`font-semibold ${additionalMonthly > 0 ? 'text-amber-700' : ''}`}>
                      {formatIDR(additionalMonthly)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 text-sm border-t pt-3">
                  <div className="flex justify-between">
                    <span>Finish month (ETA):</span>
                    <span className="font-medium">{finishLabel}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    ETA assumes this month counts as the next payment; a plan with 1 month left finishes this month.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1" 
                onClick={onClose}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1"
                disabled={createMutation.isPending || updateMutation.isPending}
                data-testid="button-save"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving..."
                  : isEditing
                  ? "Update Installment"
                  : "Add Installment"
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
