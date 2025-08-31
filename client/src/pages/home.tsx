import { useState } from "react";
import InstallmentTracker from "@/components/installment-tracker";
import MobileMenu from "@/components/mobile-menu";
import { CalendarDays, Settings, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const currentMonth = new Date().toLocaleDateString("en-US", { 
    month: "long", 
    year: "numeric" 
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-card/95">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-primary-foreground"
                >
                  <path
                    fill="currentColor"
                    d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-semibold" data-testid="app-title">
                  Installment Tracker
                </h1>
                <p className="text-sm text-muted-foreground">
                  Manage your payments efficiently
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setIsMobileMenuOpen(true)}
                data-testid="button-mobile-menu"
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div className="hidden lg:flex items-center gap-2">
                <div className="text-sm text-muted-foreground bg-muted px-3 py-1 rounded-full flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Current: <span className="font-medium">{currentMonth}</span>
                </div>
                <Button variant="ghost" size="sm" data-testid="button-settings">
                  <Settings className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu 
        isOpen={isMobileMenuOpen} 
        onClose={() => setIsMobileMenuOpen(false)} 
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <InstallmentTracker />
      </main>
    </div>
  );
}
