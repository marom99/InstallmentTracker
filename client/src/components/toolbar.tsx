import { Search, Filter, Download, Upload, Plus, SortAsc, SortDesc } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useImportCSV, useExportCSV, useDownloadTemplate } from "@/hooks/use-installments";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ToolbarProps {
  filters: {
    search: string;
    bank: string;
    status: string;
    hideCompleted: boolean;
  };
  onFiltersChange: (filters: any) => void;
  onAdd: () => void;
  banks: string[];
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export default function Toolbar({
  filters,
  onFiltersChange,
  onAdd,
  banks,
  sortBy,
  onSortChange,
}: ToolbarProps) {
  const importMutation = useImportCSV();
  const exportMutation = useExportCSV();
  const templateMutation = useDownloadTemplate();

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "text/csv") {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const csvData = e.target?.result as string;
          const result = await importMutation.mutateAsync(csvData);
          toast({
            title: "Import successful",
            description: result.message,
          });
          if (result.errors) {
            console.warn("Import warnings:", result.errors);
          }
        } catch (error) {
          toast({
            title: "Import failed",
            description: "Failed to import CSV file. Please check the format.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    }
    // Reset file input
    event.target.value = '';
  };

  const handleExport = async () => {
    try {
      const blob = await exportMutation.mutateAsync();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `installments-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({
        title: "Export successful",
        description: "Your installments have been exported to CSV.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export installments. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const blob = await templateMutation.mutateAsync();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'installments_template.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({
        title: "Template downloaded",
        description: "CSV template has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Failed to download template. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions, banks, or notes..."
                value={filters.search}
                onChange={(e) =>
                  onFiltersChange({ ...filters, search: e.target.value })
                }
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            
            <div className="flex gap-2">
              <Select
                value={filters.bank}
                onValueChange={(value) =>
                  onFiltersChange({ ...filters, bank: value })
                }
              >
                <SelectTrigger className="w-[150px]" data-testid="select-bank-filter">
                  <SelectValue placeholder="All Banks" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Banks</SelectItem>
                  {banks.map((bank) => (
                    <SelectItem key={bank} value={bank}>
                      {bank}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select
                value={filters.status}
                onValueChange={(value) =>
                  onFiltersChange({ ...filters, status: value })
                }
              >
                <SelectTrigger className="w-[150px]" data-testid="select-status-filter">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="due-soon">Due Soon</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              
              <Select
                value={sortBy}
                onValueChange={onSortChange}
              >
                <SelectTrigger className="w-[150px]" data-testid="select-sort">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="updatedAt">Recently Updated</SelectItem>
                  <SelectItem value="monthlyPayment">Monthly Payment</SelectItem>
                  <SelectItem value="monthsLeft">Months Left</SelectItem>
                  <SelectItem value="totalMonths">Duration</SelectItem>
                  <SelectItem value="bank">Bank</SelectItem>
                  <SelectItem value="transaction">Transaction</SelectItem>
                </SelectContent>
              </Select>
              
              <Button variant="outline" size="sm" data-testid="button-advanced-filters">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="hideCompleted"
                checked={filters.hideCompleted}
                onCheckedChange={(checked) =>
                  onFiltersChange({ ...filters, hideCompleted: !!checked })
                }
                data-testid="checkbox-hide-completed"
              />
              <label
                htmlFor="hideCompleted"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Hide completed
              </label>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleDownloadTemplate}
              disabled={templateMutation.isPending}
              data-testid="button-download-template"
            >
              <Download className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Template</span>
            </Button>
            
            <label className="cursor-pointer">
              <Button variant="secondary" size="sm" asChild>
                <span data-testid="button-import">
                  <Download className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Import</span>
                </span>
              </Button>
              <input
                type="file"
                accept=".csv"
                onChange={handleImport}
                className="hidden"
              />
            </label>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleExport}
              data-testid="button-export"
            >
              <Upload className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            
            <Button onClick={onAdd} data-testid="button-add-installment">
              <Plus className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Add Installment</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
