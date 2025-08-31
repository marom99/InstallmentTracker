import { useState, useMemo } from "react";
import { useInstallments } from "@/hooks/use-installments";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InstallmentCard from "./installment-card";
import InstallmentForm from "./installment-form";
import InsightsDashboard from "./insights-dashboard";
import Toolbar from "./toolbar";
import BulkActions from "./bulk-actions";
import { formatIDR, calculateInstallmentMetrics } from "@/lib/installment-utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Wallet, CreditCard, PiggyBank, TrendingUp } from "lucide-react";

export default function InstallmentTracker() {
  const { data: installments, isLoading, error } = useInstallments();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingInstallment, setEditingInstallment] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    bank: "all",
    status: "all",
    hideCompleted: true,
  });
  const [sortBy, setSortBy] = useState("updatedAt");
  const [activeTab, setActiveTab] = useState("dashboard");

  const metrics = useMemo(() => {
    if (!installments) return null;
    return calculateInstallmentMetrics(installments);
  }, [installments]);

  const filteredAndSortedInstallments = useMemo(() => {
    if (!installments) return [];
    
    // First filter the installments
    const filtered = installments.filter((installment) => {
      const enriched = {
        ...installment,
        monthsLeft: Math.max(0, installment.totalMonths - installment.monthsPaid),
        isCompleted: installment.monthsPaid >= installment.totalMonths,
      };

      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const matchesSearch = 
          enriched.transaction.toLowerCase().includes(searchTerm) ||
          enriched.bank.toLowerCase().includes(searchTerm) ||
          (enriched.note || "").toLowerCase().includes(searchTerm);
        if (!matchesSearch) return false;
      }

      // Bank filter
      if (filters.bank && filters.bank !== "all" && enriched.bank !== filters.bank) return false;

      // Status filter
      if (filters.status && filters.status !== "all") {
        switch (filters.status) {
          case "active":
            if (enriched.isCompleted) return false;
            break;
          case "due-soon":
            if (enriched.monthsLeft !== 1) return false;
            break;
          case "completed":
            if (!enriched.isCompleted) return false;
            break;
          case "overdue":
            // Add overdue logic if needed
            break;
        }
      }

      // Hide completed filter
      if (filters.hideCompleted && enriched.isCompleted) return false;

      return true;
    });

    // Then sort the filtered results
    return filtered.sort((a, b) => {
      const aEnriched = {
        ...a,
        monthsLeft: Math.max(0, a.totalMonths - a.monthsPaid),
        isCompleted: a.monthsPaid >= a.totalMonths,
      };
      const bEnriched = {
        ...b,
        monthsLeft: Math.max(0, b.totalMonths - b.monthsPaid),
        isCompleted: b.monthsPaid >= b.totalMonths,
      };

      switch (sortBy) {
        case "monthlyPayment":
          return b.monthlyPayment - a.monthlyPayment;
        case "monthsLeft":
          return aEnriched.monthsLeft - bEnriched.monthsLeft;
        case "totalMonths":
          return b.totalMonths - a.totalMonths;
        case "bank":
          return a.bank.localeCompare(b.bank);
        case "transaction":
          return a.transaction.localeCompare(b.transaction);
        case "updatedAt":
        default:
          const aTime = a.updatedAt instanceof Date ? a.updatedAt.getTime() : new Date(a.updatedAt || 0).getTime();
          const bTime = b.updatedAt instanceof Date ? b.updatedAt.getTime() : new Date(b.updatedAt || 0).getTime();
          return bTime - aTime;
      }
    });
  }, [installments, filters, sortBy]);

  const groupedInstallments = useMemo(() => {
    const groups = new Map();
    filteredAndSortedInstallments.forEach((installment) => {
      if (!groups.has(installment.bank)) {
        groups.set(installment.bank, []);
      }
      groups.get(installment.bank).push(installment);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredAndSortedInstallments]);

  const handleEdit = (installment: any) => {
    setEditingInstallment(installment);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingInstallment(null);
  };

  const handleSelectInstallment = (id: string, selected: boolean) => {
    setSelectedIds(prev => 
      selected 
        ? [...prev, id]
        : prev.filter(selectedId => selectedId !== id)
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedIds(selected ? filteredAndSortedInstallments.map(i => i.id) : []);
  };

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load installments. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">
            Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Quick Stats */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-8 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </CardContent>
                </Card>
              ))
            ) : (
              <>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Monthly</p>
                        <p className="text-2xl font-bold" data-testid="stat-total-monthly">
                          {formatIDR(metrics?.totalMonthly || 0)}
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          <TrendingUp className="inline h-3 w-3 mr-1" />
                          {metrics?.totalMonthly > 0 ? "Active payments" : "No active payments"}
                        </p>
                      </div>
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Wallet className="h-6 w-6 text-primary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Active Plans</p>
                        <p className="text-2xl font-bold" data-testid="stat-active-plans">
                          {metrics?.activeCount || 0}
                        </p>
                        <p className="text-xs text-amber-600 mt-1">
                          <CreditCard className="inline h-3 w-3 mr-1" />
                          {metrics?.dueSoonCount || 0} finishing soon
                        </p>
                      </div>
                      <div className="p-3 bg-secondary/10 rounded-lg">
                        <CreditCard className="h-6 w-6 text-secondary" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Remaining</p>
                        <p className="text-2xl font-bold" data-testid="stat-total-remaining">
                          {formatIDR(metrics?.totalRemaining || 0)}
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          <PiggyBank className="inline h-3 w-3 mr-1" />
                          Avg {metrics?.avgMonthsLeft?.toFixed(1) || 0} months left
                        </p>
                      </div>
                      <div className="p-3 bg-green-100 rounded-lg">
                        <PiggyBank className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Completion Rate</p>
                        <p className="text-2xl font-bold" data-testid="stat-completion-rate">
                          {Math.round(metrics?.completionRate || 0)}%
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          <TrendingUp className="inline h-3 w-3 mr-1" />
                          On track with goals
                        </p>
                      </div>
                      <div className="p-3 bg-amber-100 rounded-lg">
                        <TrendingUp className="h-6 w-6 text-amber-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </section>

          {/* Toolbar */}
          <Toolbar
            filters={filters}
            onFiltersChange={setFilters}
            onAdd={() => setShowForm(true)}
            banks={installments ? Array.from(new Set(installments.map(i => i.bank))) : []}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />

          {/* Bulk Actions */}
          {selectedIds.length > 0 && (
            <BulkActions
              selectedCount={selectedIds.length}
              selectedIds={selectedIds}
              onClearSelection={() => setSelectedIds([])}
            />
          )}

          {/* Installments List */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Your Installments</h2>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Showing {filteredAndSortedInstallments.length} installments</span>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-40 w-full" />
                ))}
              </div>
            ) : groupedInstallments.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-2">No installments found</p>
                  <p>
                    {filters.search || (filters.bank && filters.bank !== "all") || (filters.status && filters.status !== "all")
                      ? "Try adjusting your filters or search terms."
                      : "Get started by adding your first installment."}
                  </p>
                </CardContent>
              </Card>
            ) : (
              groupedInstallments.map(([bank, bankInstallments]) => (
                <div key={bank} className="space-y-3">
                  <div className="flex items-center gap-3 py-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                      <CreditCard className="h-4 w-4 text-primary" />
                    </div>
                    <h3 className="font-medium">{bank}</h3>
                    <span className="text-sm text-muted-foreground">
                      {bankInstallments.length} installments • {formatIDR(
                        bankInstallments
                          .filter(i => i.monthsPaid < i.totalMonths)
                          .reduce((sum, i) => sum + i.monthlyPayment, 0)
                      )}/month
                    </span>
                  </div>

                  <div className="space-y-3">
                    {bankInstallments.map((installment) => (
                      <InstallmentCard
                        key={installment.id}
                        installment={installment}
                        isSelected={selectedIds.includes(installment.id)}
                        onSelect={(selected) => handleSelectInstallment(installment.id, selected)}
                        onEdit={() => handleEdit(installment)}
                      />
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        </TabsContent>

        <TabsContent value="insights">
          <InsightsDashboard installments={installments || []} />
        </TabsContent>
      </Tabs>

      {/* Add/Edit Form */}
      {showForm && (
        <InstallmentForm
          installment={editingInstallment}
          onClose={handleFormClose}
          allInstallments={installments || []}
        />
      )}
    </div>
  );
}
