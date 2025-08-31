import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { usePayInstallment, useUpdateInstallment, useDeleteInstallment } from "@/hooks/use-installments";
import { formatIDR } from "@/lib/installment-utils";
import { toast } from "@/hooks/use-toast";
import { 
  Edit, 
  Trash2, 
  StickyNote, 
  Plus, 
  Check, 
  Wallet, 
  Calendar,
  CheckCircle,
  Clock,
  MoreVertical
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Installment } from "@shared/schema";

interface InstallmentCardProps {
  installment: Installment;
  isSelected: boolean;
  onSelect: (selected: boolean) => void;
  onEdit: () => void;
}

export default function InstallmentCard({ 
  installment, 
  isSelected, 
  onSelect, 
  onEdit 
}: InstallmentCardProps) {
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteValue, setNoteValue] = useState(installment.note || "");
  
  const payMutation = usePayInstallment();
  const updateMutation = useUpdateInstallment();
  const deleteMutation = useDeleteInstallment();

  const monthsLeft = Math.max(0, installment.totalMonths - installment.monthsPaid);
  const isCompleted = installment.monthsPaid >= installment.totalMonths;
  const progress = (installment.monthsPaid / installment.totalMonths) * 100;
  const remainingBill = monthsLeft * installment.monthlyPayment;
  const isDueSoon = monthsLeft === 1;
  
  const currentInstallment = Math.min(installment.totalMonths, installment.monthsPaid + 1);
  
  const estimatedFinish = new Date();
  estimatedFinish.setMonth(estimatedFinish.getMonth() + monthsLeft);

  const handlePayOne = async () => {
    if (isCompleted) return;
    
    try {
      await payMutation.mutateAsync(installment.id);
      toast({
        title: "Payment recorded",
        description: "One month payment has been recorded successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to record payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this installment?")) return;
    
    try {
      await deleteMutation.mutateAsync(installment.id);
      toast({
        title: "Installment deleted",
        description: "The installment has been deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete installment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSaveNote = async () => {
    try {
      await updateMutation.mutateAsync({
        id: installment.id,
        note: noteValue,
      });
      setIsEditingNote(false);
      toast({
        title: "Note saved",
        description: "Your note has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save note. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = () => {
    if (isCompleted) {
      return <Badge variant="default" className="bg-green-100 text-green-700 hover:bg-green-100">Completed</Badge>;
    }
    if (isDueSoon) {
      return <Badge variant="default" className="bg-amber-100 text-amber-700 hover:bg-amber-100">Due this month</Badge>;
    }
    return <Badge variant="secondary">{monthsLeft} months left</Badge>;
  };

  const getCardBorderClass = () => {
    if (isCompleted) return "border-green-200";
    if (isDueSoon) return "border-amber-200";
    return "border-border";
  };

  return (
    <Card className={`hover:shadow-md transition-shadow ${getCardBorderClass()} ${isCompleted ? 'opacity-75' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3 flex-1">
            <Checkbox
              checked={isSelected}
              onCheckedChange={onSelect}
              className="mt-1"
              data-testid={`checkbox-installment-${installment.id}`}
            />
            <div className="flex-1">
              <h4 className={`font-medium text-sm mb-1 ${isCompleted ? 'line-through' : ''}`}>
                {installment.transaction}
              </h4>
              {installment.note && (
                <p className="text-xs text-muted-foreground mb-2">{installment.note}</p>
              )}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Wallet className="h-3 w-3" />
                  {formatIDR(installment.monthlyPayment)}/month
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {installment.monthsPaid} of {installment.totalMonths} paid
                </span>
                <span className={`flex items-center gap-1 ${isCompleted ? 'text-green-600' : isDueSoon ? 'text-amber-600' : 'text-green-600'}`}>
                  {isCompleted ? (
                    <>
                      <CheckCircle className="h-3 w-3" />
                      Completed
                    </>
                  ) : isDueSoon ? (
                    <>
                      <Clock className="h-3 w-3" />
                      Due soon
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-3 w-3" />
                      On track
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge()}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit} data-testid={`button-edit-${installment.id}`}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setIsEditingNote(true)}
                  data-testid={`button-note-${installment.id}`}
                >
                  <StickyNote className="h-4 w-4 mr-2" />
                  Add Note
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleDelete}
                  className="text-destructive"
                  data-testid={`button-delete-${installment.id}`}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">
              {Math.round(progress)}% ({installment.monthsPaid}/{installment.totalMonths})
            </span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">
              {isCompleted ? "Fully paid!" : `Remaining: ${formatIDR(remainingBill)}`}
            </span>
            <span className={`${isDueSoon ? 'text-amber-600 font-medium' : 'text-muted-foreground'}`}>
              {isCompleted 
                ? `Finished: ${installment.updatedAt?.toLocaleDateString() || 'Recently'}`
                : `Est. finish: ${estimatedFinish.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
              }
            </span>
          </div>
          
          {!isCompleted && (
            <div className="mt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                Current month: <span className="font-medium tabular-nums">{currentInstallment}/{installment.totalMonths}</span>
              </span>
            </div>
          )}
        </div>
        
        {isEditingNote && (
          <div className="mt-3 pt-3 border-t border-border space-y-2">
            <Textarea
              value={noteValue}
              onChange={(e) => setNoteValue(e.target.value)}
              placeholder="Add notes for this transaction (due dates, how to pay, reminders, etc.)"
              rows={3}
              data-testid={`textarea-note-${installment.id}`}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSaveNote} data-testid={`button-save-note-${installment.id}`}>
                Save Note
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setIsEditingNote(false);
                  setNoteValue(installment.note || "");
                }}
                data-testid={`button-cancel-note-${installment.id}`}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
        
        <div className="flex gap-2 mt-3 pt-3 border-t border-border">
          <Button
            className="flex-1"
            size="sm"
            onClick={handlePayOne}
            disabled={isCompleted || payMutation.isPending}
            data-testid={`button-pay-${installment.id}`}
          >
            {payMutation.isPending ? (
              "Processing..."
            ) : isCompleted ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Completed
              </>
            ) : isDueSoon ? (
              <>
                <Plus className="h-4 w-4 mr-1" />
                Pay Final
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-1" />
                Pay 1 Month
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
