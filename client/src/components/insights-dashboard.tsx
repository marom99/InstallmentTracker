import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatIDR } from "@/lib/installment-utils";
import { TrendingDown, TrendingUp, DollarSign, Calendar } from "lucide-react";
import type { Installment } from "@shared/schema";

interface InsightsDashboardProps {
  installments: Installment[];
}

export default function InsightsDashboard({ installments }: InsightsDashboardProps) {
  const insights = useMemo(() => {
    const active = installments.filter(i => i.monthsPaid < i.totalMonths);
    const completed = installments.filter(i => i.monthsPaid >= i.totalMonths);
    
    const monthlyBurden = active.reduce((sum, i) => sum + i.monthlyPayment, 0);
    const totalRemaining = active.reduce((sum, i) => 
      sum + (i.totalMonths - i.monthsPaid) * i.monthlyPayment, 0
    );

    // Bank distribution
    const bankDistribution = new Map<string, number>();
    active.forEach(i => {
      const current = bankDistribution.get(i.bank) || 0;
      bankDistribution.set(i.bank, current + i.monthlyPayment);
    });
    
    const bankStats = Array.from(bankDistribution.entries())
      .map(([bank, amount]) => ({
        bank,
        amount,
        percentage: monthlyBurden > 0 ? (amount / monthlyBurden) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    // Merchant distribution
    const getMerchant = (transaction: string): string => {
      const t = transaction.toUpperCase();
      if (t.includes("TOKOPEDIA")) return "Tokopedia";
      if (t.includes("SHOPEE")) return "Shopee";
      if (t.includes("MOBEE")) return "Mobee";
      if (t.includes("OTTENCOFFEE")) return "Ottencoffee";
      if (t.includes("LOTTE")) return "Lotte";
      if (t.includes("GLOBAL DIGITAL NIA")) return "Global Digital NIA";
      return transaction.split(/\s|,/)[0].slice(0, 14) || "Other";
    };

    const merchantDistribution = new Map<string, number>();
    active.forEach(i => {
      const merchant = getMerchant(i.transaction);
      const current = merchantDistribution.get(merchant) || 0;
      merchantDistribution.set(merchant, current + i.monthlyPayment);
    });

    const merchantStats = Array.from(merchantDistribution.entries())
      .map(([merchant, amount]) => ({
        merchant,
        amount,
        percentage: monthlyBurden > 0 ? (amount / monthlyBurden) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    // Cash flow timeline - next 6 months
    const today = new Date();
    const timeline = [];
    let remainingBurden = monthlyBurden;
    
    for (let i = 1; i <= 6; i++) {
      const date = new Date(today);
      date.setMonth(date.getMonth() + i);
      
      // Calculate how much burden is relieved this month
      const relievedThisMonth = active
        .filter(installment => {
          const monthsLeft = installment.totalMonths - installment.monthsPaid;
          return monthsLeft === i;
        })
        .reduce((sum, i) => sum + i.monthlyPayment, 0);
      
      remainingBurden -= relievedThisMonth;
      
      timeline.push({
        month: i,
        date,
        label: date.toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        relief: relievedThisMonth,
        remainingBurden: Math.max(0, remainingBurden),
        isSignificant: relievedThisMonth > 0,
      });
    }

    return {
      monthlyBurden,
      totalRemaining,
      activeCount: active.length,
      completedCount: completed.length,
      bankStats,
      merchantStats: merchantStats.slice(0, 4), // Top 4 merchants
      timeline,
      completionRate: installments.length > 0 ? (completed.length / installments.length) * 100 : 0,
    };
  }, [installments]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Financial Insights</h2>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Burden Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Monthly Payment Burden
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {formatIDR(insights.monthlyBurden)}
                </div>
                <p className="text-sm text-muted-foreground">
                  across {insights.activeCount} active installments
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>Active Plans</span>
                  <span className="font-medium">{insights.activeCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Completed Plans</span>
                  <span className="font-medium text-green-600">{insights.completedCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Completion Rate</span>
                  <span className="font-medium">{Math.round(insights.completionRate)}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Bank Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Distribution by Bank</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.bankStats.map((bank) => (
                <div key={bank.bank}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">{bank.bank}</span>
                    <div className="text-right">
                      <div className="text-sm font-medium">{Math.round(bank.percentage)}%</div>
                      <div className="text-xs text-muted-foreground">
                        {formatIDR(bank.amount)}
                      </div>
                    </div>
                  </div>
                  <Progress value={bank.percentage} className="h-2" />
                </div>
              ))}
              
              {insights.bankStats.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No active installments
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Merchant Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Top Merchants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {insights.merchantStats.map((merchant, index) => (
                <div key={merchant.merchant} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-6 h-6 rounded-full p-0 flex items-center justify-center text-xs">
                      {index + 1}
                    </Badge>
                    <span className="text-sm font-medium">{merchant.merchant}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{formatIDR(merchant.amount)}</div>
                    <div className="text-xs text-muted-foreground">
                      {Math.round(merchant.percentage)}%
                    </div>
                  </div>
                </div>
              ))}
              
              {insights.merchantStats.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No merchant data available
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Cash Flow Relief Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Cash Flow Relief Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {insights.timeline.map((month) => (
                <div
                  key={month.month}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    month.isSignificant ? 'bg-green-50' : 'bg-muted/50'
                  }`}
                >
                  <div>
                    <div className="font-medium text-sm">{month.label}</div>
                    {month.relief > 0 && (
                      <div className="text-xs text-green-600 flex items-center gap-1">
                        <TrendingDown className="h-3 w-3" />
                        -{formatIDR(month.relief)} relief
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-medium">{formatIDR(month.remainingBurden)}</div>
                    <div className="text-xs text-muted-foreground">monthly burden</div>
                  </div>
                </div>
              ))}
              
              {insights.timeline.every(t => !t.isSignificant) && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No significant relief events in the next 6 months
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Summary Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-sm text-blue-600 mb-1">Total Outstanding</div>
              <div className="text-xl font-bold text-blue-700">
                {formatIDR(insights.totalRemaining)}
              </div>
            </div>
            
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-sm text-green-600 mb-1">Average Monthly</div>
              <div className="text-xl font-bold text-green-700">
                {formatIDR(insights.activeCount > 0 ? insights.monthlyBurden / insights.activeCount : 0)}
              </div>
            </div>
            
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <div className="text-sm text-amber-600 mb-1">Next Month Relief</div>
              <div className="text-xl font-bold text-amber-700">
                {formatIDR(insights.timeline[0]?.relief || 0)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
