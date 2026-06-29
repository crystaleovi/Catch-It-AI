import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, Sparkles } from 'lucide-react';

interface DashboardTourProps {
  active: boolean;
  onClose: () => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface TourStep {
  selector: string;
  mobileSelector?: string;
  title: string;
  description: string;
  focusedTab: string;
}

export default function DashboardTour({
  active,
  onClose,
  activeTab,
  onTabChange
}: DashboardTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightRect, setSpotlightRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  const steps: TourStep[] = [
    {
      selector: '#sidebar-tab-dashboard',
      mobileSelector: '#mobile-menu-toggle',
      title: '🎛️ Live Operations Dashboard',
      description: 'Your morning operational workspace. Inspect your business health score, active cost alarms, waste KPIs, and raw material savings suggestions at a single glance.',
      focusedTab: 'dashboard'
    },
    {
      selector: '#sidebar-tab-health',
      mobileSelector: '#mobile-menu-toggle',
      title: '📊 Business Health Score',
      description: 'The real-time heartbeat of your cafe! Computed dynamically by evaluating logged physical receipts, milk-matcha recipe margins, and cash register sales.',
      focusedTab: 'health'
    },
    {
      selector: '#sidebar-tab-inventory',
      mobileSelector: '#mobile-menu-toggle',
      title: '📦 Inventory & Ingredients Stock',
      description: 'Monitor real-time raw material values (milk, matcha powder, espresso bags). The system automatically subtracts levels from kitchen shelves on every POS sale.',
      focusedTab: 'inventory'
    },
    {
      selector: '#sidebar-tab-recipes',
      mobileSelector: '#mobile-menu-toggle',
      title: '🍵 Recipes & Consistency matrices',
      description: 'Program standard preparation levels (e.g., 15oz milk, 1.5g Matcha). Compare with real usage to catch barista over-portion spills and preserve margins.',
      focusedTab: 'recipes'
    },
    {
      selector: '#sidebar-tab-menu-pos',
      mobileSelector: '#mobile-menu-toggle',
      title: '🛒 Smart F&B POS Checkout Terminal',
      description: 'A live cashier checkout simulator! Process order checkouts to dynamically simulate recipe ingredient consumption and live profit calculations.',
      focusedTab: 'menu-pos'
    },
    {
      selector: '#sidebar-tab-suppliers',
      mobileSelector: '#mobile-menu-toggle',
      title: '🤝 Supplier Contract pricing',
      description: 'Log and track raw materials wholesale price catalogs across different suppliers. Identify inflation rate impacts and lock in optimal price terms.',
      focusedTab: 'suppliers'
    },
    {
      selector: '#sidebar-tab-food-cost',
      mobileSelector: '#mobile-menu-toggle',
      title: '📉 Real Food Cost Analysis',
      description: 'Analyze precise cost-of-goods-sold (COGS) charts, pinpoint high-yield margin items vs. budget drains, and optimize purchase orders.',
      focusedTab: 'food-cost'
    },
    {
      selector: '#sidebar-tab-alerts',
      mobileSelector: '#mobile-menu-toggle',
      title: '🚨 Cost & Portion Deviation Alerts',
      description: 'Receive real-time notifications about matcha supply spikes or milk over-pours. Tap "Explain" to receive immediate remedial actions.',
      focusedTab: 'alerts'
    },
    {
      selector: '#sidebar-tab-reports',
      mobileSelector: '#mobile-menu-toggle',
      title: '📋 Tactical Operational Reports',
      description: 'Export structured, data-driven daily reports for your baristas, management personnel, or accounting audits with a single click.',
      focusedTab: 'reports'
    },
    {
      selector: '#sidebar-tab-ai-recs',
      mobileSelector: '#mobile-menu-toggle',
      title: '🤖 Server-side AI Advisor',
      description: 'Harness the power of Gemini. Ask natural language cafe management queries and receive personalized, data-backed operational blueprints.',
      focusedTab: 'ai-recs'
    },
    {
      selector: '#sidebar-tab-activity',
      mobileSelector: '#mobile-menu-toggle',
      title: '🕒 Live Activity Log Register',
      description: 'A chronological timeline tracking logged supplier shipments, recipe formula changes, POS ticket sales, and margin updates.',
      focusedTab: 'activity'
    },
    {
      selector: '#sidebar-tab-profile',
      mobileSelector: '#mobile-menu-toggle',
      title: '🏢 Company Business Profile',
      description: 'Manage details of your cafe branch, daily operating schedules, operations manager profiles, and initial startup configurations.',
      focusedTab: 'profile'
    },
    {
      selector: '#sidebar-tab-settings',
      mobileSelector: '#mobile-menu-toggle',
      title: '⚙️ Workspace Settings',
      description: 'Configure raw JSON payloads, adjust simulation speed constants, or restore system baseline presets instantly.',
      focusedTab: 'settings'
    },
    {
      selector: '#sidebar-tab-help',
      mobileSelector: '#mobile-menu-toggle',
      title: '❓ Help, FAQs & System Tours',
      description: 'Have any questions about standard deviations or cost margins? Submit support tickets and trigger tours anytime from here.',
      focusedTab: 'help'
    }
  ];

  const step = steps[currentStep];

  // Align active tab to match the current step's focusedTab
  useEffect(() => {
    if (!active) return;
    if (activeTab !== step.focusedTab) {
      onTabChange(step.focusedTab);
    }
  }, [currentStep, active]);

  // Recalculate target coordinates when window size, active tab or step shifts
  useEffect(() => {
    if (!active) {
      setSpotlightRect(null);
      return;
    }

    const updateSpotlight = () => {
      // Choose mobile selection if viewport matches mobile size
      const isMobile = window.innerWidth < 1280; // tailwind xl is 1280px
      const selector = isMobile ? `#mobile-sidebar-tab-${step.focusedTab}` : `#sidebar-tab-${step.focusedTab}`;
      const el = document.querySelector(selector);

      if (el) {
        // Scroll the element into view cleanly to prevent clipping during instructions
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Add a slight timeout to get correct bounding rectangle after smooth scrolling finishes
        setTimeout(() => {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            setSpotlightRect({
              top: rect.top + window.scrollY,
              left: rect.left + window.scrollX,
              width: rect.width,
              height: rect.height
            });
          }
        }, 300);
      } else {
        setSpotlightRect(null);
      }
    };

    updateSpotlight();

    // Recheck coordinates on dynamic updates
    window.addEventListener('resize', updateSpotlight);
    window.addEventListener('scroll', updateSpotlight);
    const retryInterval = setInterval(updateSpotlight, 1000); // safety fallback check

    return () => {
      window.removeEventListener('resize', updateSpotlight);
      window.removeEventListener('scroll', updateSpotlight);
      clearInterval(retryInterval);
    };
  }, [currentStep, active, activeTab, step]);

  if (!active) return null;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Completed! Save state and finish
      localStorage.setItem('has_completed_operator_tutorial', 'true');
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('has_completed_operator_tutorial', 'true');
    onClose();
  };

  // Determine dynamic placement for the instructional popover dialog card relative to target coordinate bounds
  const getPopoverStyle = () => {
    if (!spotlightRect) {
      // Default to perfect center layout fallback
      return {
        position: 'fixed' as const,
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '350px',
        zIndex: 10002
      };
    }

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const isMobile = viewportWidth < 1280; // matching xl: hidden sidebar

    if (isMobile) {
      return {
        position: 'fixed' as const,
        bottom: '16px',
        left: '16px',
        right: '16px',
        maxWidth: 'calc(100% - 32px)',
        zIndex: 10002
      };
    }

    // On desktop, the sidebar is on the left. The target button is inside the sidebar.
    // We position the popover cleanly to the right of the highlighted sidebar tab button.
    const padding = 20;
    let popLeft = spotlightRect.left + spotlightRect.width + padding;
    let popTop = spotlightRect.top - window.scrollY;

    // Adjust vertical coordinate to prevent clipping at bottom/top boundaries
    if (popTop + 240 > viewportHeight) {
      popTop = Math.max(20, viewportHeight - 240);
    }

    return {
      position: 'fixed' as const,
      top: `${popTop}px`,
      left: `${popLeft}px`,
      width: '350px',
      zIndex: 10002,
      transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
    };
  };

  return (
    <div className="fixed inset-0 z-[10000] overflow-hidden" id="dashboard-tour-overlay">
      {/* 1. Backdrop overlay with spotlight ring stencil cutout effect */}
      {spotlightRect ? (
        <div
          className="fixed border-[3px] border-teal-400 rounded-2xl shadow-[0_0_60px_rgba(20,184,166,0.65)] z-[10001] transition-all duration-300 pointer-events-none"
          style={{
            top: spotlightRect.top - window.scrollY - 6,
            left: spotlightRect.left - window.scrollX - 6,
            width: spotlightRect.width + 12,
            height: spotlightRect.height + 12
          }}
        >
          {/* Dimmed backdrop via ultra-wide shadow ring */}
          <div className="absolute inset-0 rounded-2xl ring-[9999px] ring-slate-950/80 pointer-events-none transition-all duration-300" />
          
          <div className="absolute -top-3 -left-3 flex h-6 w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-6 w-6 bg-teal-500 text-[10px] font-black font-mono text-slate-900 justify-center items-center">
              {currentStep + 1}
            </span>
          </div>
        </div>
      ) : (
        <div className="fixed inset-0 bg-slate-950/85 z-[10001] transition-opacity duration-300 pointer-events-auto" onClick={handleSkip} />
      )}

      {/* 2. Floating Guidance Informational Card Dialog */}
      <div 
        style={getPopoverStyle()} 
        className="bg-slate-900 border border-slate-700/60 p-5 rounded-2xl shadow-2xl space-y-4 text-white text-left overflow-hidden relative"
        id="dashboard-tour-dialog"
      >
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-20 h-20 bg-teal-500/15 rounded-full blur-lg"></div>
        <div className="absolute bottom-0 left-0 -mb-6 -ml-6 w-24 h-24 bg-teal-600/5 rounded-full blur-xl"></div>

        <div className="relative z-10">
          {/* Header indicator and skip */}
          <div className="flex justify-between items-center text-xs font-bold text-teal-400 tracking-wider">
            <span className="uppercase flex items-center gap-1.5 bg-teal-950/80 border border-teal-500/30 px-2 py-0.5 rounded-full">
              <Sparkles size={11} className="text-teal-400 animate-pulse" />
              <span>Operator Tour • Step {currentStep + 1} of {steps.length}</span>
            </span>
            <button 
              onClick={handleSkip}
              className="text-slate-400 hover:text-white flex items-center gap-1 transition-colors uppercase text-[10px] cursor-pointer"
            >
              <span>Skip</span>
              <X size={13} />
            </button>
          </div>

          {/* Title & Description of tutorial highlight */}
          <div className="mt-3.5 space-y-1.5">
            <h3 className="text-sm font-black font-sans leading-tight text-slate-100 uppercase tracking-wide">
              {step.title}
            </h3>
            <p className="text-[12px] text-slate-300 font-medium leading-relaxed">
              {step.description}
            </p>
          </div>

          {/* Stepper Navigation Buttons and indicators */}
          <div className="pt-4 border-t border-slate-800/80 mt-4.5 flex justify-between items-center">
            {/* Dots */}
            <div className="flex gap-1.5">
              {steps.map((_, idx) => (
                <div 
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentStep ? 'w-4 bg-teal-400' : 'w-1 bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Next / Back Controls */}
            <div className="flex gap-2">
              {currentStep > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white rounded-lg text-[10px] font-extrabold uppercase tracking-widest transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>Back</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1 shadow-md hover:shadow-lg active:scale-97"
              >
                <span>{currentStep === steps.length - 1 ? 'Finish' : 'Next'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
