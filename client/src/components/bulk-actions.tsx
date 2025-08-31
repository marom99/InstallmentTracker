import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useDeleteInstallments, usePayInstallments } from "@/hooks/use-installments";
import { toast } from "@/hooks/use-toast";
import { Check, Edit, Trash2, X } from "lucide-react";

interface BulkActionsProps {
  selectedCount: number;
  selectedIds: string[];
  onClearSelection: () => void;
}

export default function BulkActions({
  selectedCount,
  selectedIds,
  onClearSelection,
}: BulkActionsProps) {
  const deleteMutation = useDeleteInstallments();
  const payMutation = usePayInstallments();

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedCount} installments?`)) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(selectedIds);
      toast({
        title: "Installments deleted",
        description: `${selectedCount} installments have been deleted successfully.`,
      });
      onClearSelection();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete installments. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBulkMarkPaid = async () => {
    if (!confirm(`Are you sure you want to mark 1 month as paid for ${selectedCount} installments?`)) {
      return;
    }

    try {
      const result = await payMutation.mutateAsync(selectedIds);
      toast({
        title: "Payments recorded",
        description: `${result.updated} installments have been updated successfully.`,
      });
      onClearSelection();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process bulk payments. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleBulkEdit = () => {
    // TODO: Implement bulk edit functionality
    toast({
      title: "Feature coming soon",
      description: "Bulk edit functionality will be available soon.",
    });
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between border-l-4 border-l-primary pl-3">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" data-testid="badge-selected-count">
              {selectedCount} selected
            </Badge>
            <span className="text-sm text-muted-foreground">
              installments selected
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleBulkMarkPaid}
              disabled={payMutation.isPending}
              className="text-green-700 border-green-200 hover:bg-green-50"
              data-testid="button-bulk-mark-paid"
            >
              <Check className="h-4 w-4 mr-1" />
              {payMutation.isPending ? "Processing..." : "Mark Paid"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleBulkEdit}
              className="text-amber-700 border-amber-200 hover:bg-amber-50"
              data-testid="button-bulk-edit"
            >
              <Edit className="h-4 w-4 mr-1" />
              Bulk Edit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleBulkDelete}
              disabled={deleteMutation.isPending}
              className="text-red-700 border-red-200 hover:bg-red-50"
              data-testid="button-bulk-delete"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onClearSelection}
              data-testid="button-clear-selection"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
