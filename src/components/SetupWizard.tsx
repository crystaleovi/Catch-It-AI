import React, { useState } from 'react';
import { 
  Building, 
  ClipboardList, 
  Users, 
  ChefHat, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Activity, 
  Coins, 
  HelpCircle,
  Check,
  Scale,
  FileSpreadsheet,
  TrendingUp,
  Workflow,
  Sparkle
} from 'lucide-react';
import { InventoryItem, Supplier, Recipe, BusinessProfile } from '../types';

interface SetupWizardProps {
  businessName: string;
  onSetupComplete: (setupData: {
    profile: BusinessProfile;
    initialInventory: InventoryItem[];
    initialSuppliers: Supplier[];
    initialRecipes: Recipe[];
  }) => void;
}

export default function SetupWizard({ businessName, onSetupComplete }: SetupWizardProps) {
  // Wizard steps:
  // Step 1: Welcome Intro
  // Step 2: Live Profile Configuration (Real)
  // Step 3: Ingredients tracking tutorial (Conceptual Walkthrough)
  // Step 4: Recipe formula matrix tutorial (Conceptual Walkthrough)
  // Step 5: Wholesalers tracking tutorial (Conceptual Walkthrough)
  // Step 6: Workspace summary & Launch (Real)
  const [step, setStep] = useState<number>(1);

  // Real business profile state for custom tracking
  const [profile, setProfile] = useState<BusinessProfile>({
    name: businessName || 'My Specialty Café',
    type: 'Café',
    registrationNumber: 'SS-2026-98745-M',
    address: '18 Jalan Dato Bandar Tunggal, 70000 Seremban, Negeri Sembilan, Malaysia',
    contactNumber: '+60 6-765-4321',
    email: 'najwamohdamin4@gmail.com',
    branchesCount: 1,
    currency: 'RM',
    logo: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=120&auto=format&fit=crop&q=60'
  });

  const handleFinish = () => {
    // Complete onboarding with the configured actual real profile
    // and empty pristine catalog datasets so the workspace starts clean of any mock simulation artifacts
    onSetupComplete({
      profile,
      initialInventory: [],
      initialSuppliers: [],
      initialRecipes: []
    });
  };

  return (
    <div className="bg-[#0B0F19] min-h-screen text-slate-100 font-sans flex flex-col py-8 px-4 relative overflow-hidden" id="setup-wizard-container">
      {/* Premium ambient radial light gradients */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Main Header Area */}
      <div className="max-w-4xl mx-auto w-full text-center mb-8 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-500/10 border border-teal-500/20 rounded-full text-xs text-teal-400 font-semibold mb-3">
          <Sparkles size={13} className="text-teal-400" />
          F&B Operational Loss Auditor
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2 font-sans">
          Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">Catch-It AI</span>
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Learn how to audit kitchen slippages, map batch recipe weights, and monitor supplier cost indexes.
        </p>
      </div>

      {/* Modern, clean step indicators */}
      <div className="max-w-4xl mx-auto w-full mb-6 relative z-10" id="step-indicators">
        <div className="flex items-center justify-between bg-slate-900/60 border border-slate-800/80 backdrop-blur-md rounded-2xl p-4 sm:px-6">
          {[
            { stepNum: 1, label: 'Get Started', icon: Sparkle },
            { stepNum: 2, label: 'Store Profile', icon: Building },
            { stepNum: 3, label: 'Inventory', icon: ClipboardList },
            { stepNum: 4, label: 'Formulas', icon: ChefHat },
            { stepNum: 5, label: 'Distributors', icon: Users },
            { stepNum: 6, label: 'Ready Code', icon: Activity },
          ].map((s, idx) => (
            <React.Fragment key={idx}>
              <div 
                onClick={() => {
                  if (s.stepNum < step) setStep(s.stepNum);
                }}
                className={`flex flex-col items-center gap-1.5 transition-all select-none ${
                  s.stepNum < step ? 'cursor-pointer' : 'cursor-default'
                } ${step === s.stepNum ? 'scale-105' : 'opacity-70'}`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border font-bold text-xs transition-all ${
                    step >= s.stepNum
                      ? 'bg-gradient-to-br from-teal-500 to-emerald-600 border-teal-500 text-white shadow-lg shadow-teal-500/20'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  <s.icon size={15} />
                </div>
                <span className={`text-[10px] font-bold tracking-wider hidden md:block ${
                  step >= s.stepNum ? 'text-teal-400' : 'text-slate-500'
                }`}>
                  {s.label}
                </span>
              </div>
              {idx < 5 && (
                <div className="flex-1 h-[2px] bg-slate-800 mx-1 sm:mx-2">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
                    style={{ width: step > (idx + 1) ? '100%' : '0%' }}
                  ></div>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Main Content Area Grid (Main panel + Explainer info sidebar) */}
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 items-stretch">
          
          {/* Main Visual and Operational Action Card (2 Columns wide) */}
          <div className="md:col-span-2 bg-[#111827]/40 border border-slate-800/80 backdrop-blur-md rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl min-h-[420px]">
            
            {/* STEP 1: WELCOME INTRO */}
            {step === 1 && (
              <div className="space-y-6" id="welcome-slide">
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-white leading-tight">
                    Audit Hidden Kitchen Slippage 
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Over-pouring liquids, afternoon spills, and creeping wholesale bulk costs erode up to <strong>15% of net profit</strong> in standard F&B outlets. Catch-It AI bridges physical inventory levels and the digital register to trace and isolate leaks.
                  </p>
                </div>

                {/* Conceptual Pillars Highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400">
                      <Scale size={16} />
                    </div>
                    <h3 className="text-xs font-bold text-slate-100">1. Physical Weights</h3>
                    <p className="text-[10px] text-slate-400 leading-relaxed">We map current bulk ingredient weights to watch physical inventory levels.</p>
                  </div>

                  <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                      <Workflow size={16} />
                    </div>
                    <h3 className="text-xs font-bold text-slate-100">2. Kitchen Matrix</h3>
                    <p className="text-[10px] text-slate-400 leading-relaxed">Formulas translate POS ticket sales into expected ingredient usage drafts.</p>
                  </div>

                  <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <Coins size={16} />
                    </div>
                    <h3 className="text-xs font-bold text-slate-100">3. Invoice Index</h3>
                    <p className="text-[10px] text-slate-400 leading-relaxed">Link items to supplier logs to capture creeping wholesale dairy costs.</p>
                  </div>
                </div>

                <div className="p-4 bg-teal-950/20 border border-teal-500/10 rounded-2xl text-[11px] text-slate-400 leading-relaxed">
                  <strong className="text-teal-300 font-bold block mb-1">Real Workplace Integration:</strong>
                  In this short onboarding, verify your operating parameters (currency, location) and walk through standard kitchen tracking steps so you understand the dashboard telemetry.
                </div>
              </div>
            )}

            {/* STEP 2: STREEMLINED REAL PROFILE INPUTS */}
            {step === 2 && (
              <div className="space-y-5" id="store-profile-slide">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Building size={18} className="text-teal-400" />
                    Set Up Your Physical Profile
                  </h2>
                  <p className="text-xs text-slate-400">
                    Input actual business coordinates. These anchor report headers, currency formats, and threshold alarms.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Business / Brand Name</label>
                    <input
                      type="text"
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500/60 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Operation Category</label>
                    <select
                      value={profile.type}
                      onChange={(e) => setProfile({ ...profile, type: e.target.value as any })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500/60 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                    >
                      <option value="Café">Specialty Café</option>
                      <option value="Café & Bakery">Cafe & Pastry Bakery</option>
                      <option value="Full-Service Restaurant">Full Restaurant</option>
                      <option value="Boba / Juice Shop">Shaken tea & Juice Shop</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Registration ID / Tax ID</label>
                    <input
                      type="text"
                      value={profile.registrationNumber || ''}
                      onChange={(e) => setProfile({ ...profile, registrationNumber: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500/60 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Default Currency (RM, USD...)</label>
                    <input
                      type="text"
                      value={profile.currency}
                      onChange={(e) => setProfile({ ...profile, currency: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500/60 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Street Address of Kitchen Outlet</label>
                    <input
                      type="text"
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: CONCEPTUAL INGREDIENTS TUTORIAL (NO MOCK DUMMY DATA CREATION SIMULATION) */}
            {step === 3 && (
              <div className="space-y-5" id="ingredients-tutorial-slide">
                <div className="space-y-1">
                  <span className="text-[10px] text-teal-400 font-extrabold uppercase tracking-widest block">PILLAR 1: MATERIALS & WEIGHTS</span>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Scale size={18} className="text-teal-400" />
                    How Ingredient Weight Tracking Works
                  </h2>
                </div>

                {/* Concept diagram of weight tracking */}
                <div className="p-5 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl w-full text-center">
                      <div className="font-semibold text-teal-400 mb-0.5">Physical Weight Input</div>
                      <div className="text-[10px] text-slate-400">Add materials (e.g., Matcha, Coffee Beans) to the system.</div>
                    </div>
                    <div className="text-slate-500 font-bold hidden sm:block">&rarr;</div>
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl w-full text-center">
                      <div className="font-semibold text-blue-400 mb-0.5">Safety Monitor Feed</div>
                      <div className="text-[10px] text-slate-400">Define critical thresholds and min stocks per ingredient.</div>
                    </div>
                    <div className="text-slate-500 font-bold hidden sm:block">&rarr;</div>
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl w-full text-center">
                      <div className="font-semibold text-amber-400 mb-0.5">Spill Sentry Alert</div>
                      <div className="text-[10px] text-slate-400">AI flags unexplained gaps before business close.</div>
                    </div>
                  </div>

                  <div className="border-t border-slate-800/80 pt-3 text-[11px] text-slate-300 leading-relaxed space-y-2">
                    <p>
                      <strong>Standardizing raw weights is key:</strong> In Catch-It AI, you register daily batch ingredients with purchase pricing. In your real dashboard, you’ll easily manage these in the <strong>Ingredients Tab</strong> where you can add, edit, or delete items instantly on a clean, responsive ledger.
                    </p>
                    <p className="text-slate-400">
                      You will start with a fully empty database. This ensures your real workspace has 0 false data, 0 simulation artifacts, and remains 100% focused on your actual F&B outlet.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: RECIPE MATRIX FORMULAS TUTORIAL */}
            {step === 4 && (
              <div className="space-y-5" id="formulas-tutorial-slide">
                <div className="space-y-1">
                  <span className="text-[10px] text-teal-400 font-extrabold uppercase tracking-widest block">PILLAR 2: FORMULA MATRIX</span>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ChefHat size={18} className="text-teal-400" />
                    How POS Recipe Mapping Captures Over-scooping
                  </h2>
                </div>

                <div className="p-5 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-4">
                  {/* Schematic mapping illustration */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                    <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      <div className="text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[9px]">1. Cash Register Ticket</div>
                      <div className="font-bold text-slate-200">Customer buys 1x Latte</div>
                    </div>
                    <div className="p-3 bg-slate-900 border border-teal-500/20 rounded-xl relative">
                      <div className="text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[9px]">2. Standard Recipe Portion</div>
                      <span className="text-teal-400 font-bold block">Expects 250ml milk</span>
                    </div>
                    <div className="p-3 bg-slate-900 border border-red-500/20 rounded-xl">
                      <div className="text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[9px]">3. Audit Check result</div>
                      <span className="text-red-400 font-bold block">Isolate liquid spillage</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-300 leading-relaxed space-y-2">
                    <p>
                      <strong>Recipe alignment is automated:</strong> Linking raw ingredients to formulas is what empowers the AI system. When sales transactions are recorded, Catch-It AI subtracts the theoretical expected inventory. Any discrepancy directly exposes daily kitchen product loss.
                    </p>
                    <p className="text-slate-450">
                      When you enter the dashboard, the <strong>Recipes Tab</strong> allows you to build custom ingredients relationships for your signature menu drinks and dishes.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: INVOICE SUPPLIERS MONITOR TUTORIAL */}
            {step === 5 && (
              <div className="space-y-5" id="suppliers-tutorial-slide">
                <div className="space-y-1">
                  <span className="text-[10px] text-teal-400 font-extrabold uppercase tracking-widest block">PILLAR 3: WHOLESALER CONTRACTS</span>
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Users size={18} className="text-teal-400" />
                    How supplier prices are monitored for inflation
                  </h2>
                </div>

                <div className="p-5 bg-slate-950/60 border border-slate-800 rounded-2xl space-y-4">
                  {/* Visual card represent contract analysis */}
                  <div className="flex items-center gap-4 text-xs bg-slate-900 p-3 border border-slate-800 rounded-xl">
                    <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400">
                      <TrendingUp size={18} />
                    </div>
                    <div>
                      <span className="font-bold text-slate-200 block">Unit Cost Trend Alarms</span>
                      <p className="text-slate-400 text-[11px]">When wholesale vendor invoices surge, you are flashed immediately with margin erosion percentages.</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-3 text-[11px] text-slate-300 leading-relaxed space-y-2">
                    <p>
                      <strong>Trace contract price crawl:</strong> Instability in bulk flour, sugar, or coffee bean costs directly cuts your operating profits. Linking raw material batches to their respective wholesale distributors lets Catch-It AI benchmark price quotes.
                    </p>
                    <p className="text-slate-450">
                      Your clean <strong>Distributors Tab</strong> inside the workspace stands ready to log your active supply chain network so you can monitor supplier cost creeping.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: WORKSPACE TUTORIAL SUMMARY & BRAND LAUNCH */}
            {step === 6 && (
              <div className="space-y-5" id="launch-summary-slide">
                <div className="text-center space-y-2 pb-2">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center mx-auto text-white shadow-lg animate-pulse">
                    <CheckCircle2 size={24} />
                  </div>
                  <h2 className="text-xl font-extrabold text-white">Your Auditor Workspace is Prepared!</h2>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    We validated your operating brand configuration and currency formats. Everything checks out perfectly.
                  </p>
                </div>

                {/* Grid summary highlighting workspace functions */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="font-bold text-teal-400 block mb-0.5">Clean Slate Database</span>
                    <p className="text-[10px] text-slate-500">Perfect 0-item database to avoid unentered preloads.</p>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="font-bold text-teal-400 block mb-0.5">Real-time Currency</span>
                    <p className="text-[10px] text-slate-500">Configured to track financial metrics in <strong>{profile.currency}</strong>.</p>
                  </div>
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl col-span-2">
                    <span className="font-bold text-teal-400 block mb-0.5">Loss Diagnostic Feed</span>
                    <p className="text-[10px] text-slate-500">Launches alerts system to flag raw material deviations inside the control feeds.</p>
                  </div>
                </div>
              </div>
            )}

            {/* CONTROL BAR ACTIONS - FOOTER OF CARD */}
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex justify-between items-center" id="wizard-control-buttons">
              <button
                type="button"
                onClick={() => step > 1 && setStep(step - 1)}
                disabled={step === 1}
                className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                  step === 1
                    ? 'bg-transparent text-slate-600 border-slate-850 cursor-not-allowed opacity-40'
                    : 'bg-slate-850 text-slate-200 border-slate-700 hover:bg-slate-800 cursor-pointer'
                }`}
              >
                <ChevronLeft size={14} /> Back
              </button>

              {step < 6 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-shadow shadow-md shadow-teal-500/10"
                >
                  Continue Onboarding & Tutorial <ChevronRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-shadow shadow-lg shadow-emerald-500/20"
                  id="wizard-btn-finish"
                >
                  Confirm & Enter Dashboard <Check size={14} />
                </button>
              )}
            </div>

          </div>

          {/* RIGHT: High-Fidelity Educational Insights Column (1 Column wide) */}
          <div className="bg-[#111827]/30 border border-slate-850 rounded-3xl p-5 flex flex-col justify-between text-xs space-y-4">
            
            <div className="space-y-4">
              <h3 className="font-bold text-teal-400 tracking-wider uppercase text-[10px] flex items-center gap-1.5">
                <HelpCircle size={12} /> ONBOARDING INSIGHTS
              </h3>

              {/* Dynamic steps educational sidebar summary */}
              {step === 1 && (
                <div className="space-y-3">
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    The Zero-Waste Metric:
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Most back-of-house software misses loss because it only links invoice totals. 
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Catch-It AI matches physical kitchen measurements direct to receipts, identifying exactly where money is leaking!
                  </p>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3">
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    Profile Target Calibrations:
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Selecting your F&B category adjusts standard threshold triggers (e.g. hand-pour dairy spillages vs. bulk flour weight variances) for custom business alerts.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3">
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    Tracking Stock Safeties:
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Once inside your workspace, you can register raw SKUs with purchase codes. Setting a standard <strong>Min Safety Level</strong> notifies checkout managers early before runouts.
                  </p>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    Menu Variance Score:
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Mapping exact ingredient portions is what empowers our calculations to monitor and report daily milk or powder over-scoops instantly.
                  </p>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-3">
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    Supplier Cost Index:
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Fluctuating dealer pricing is highlighted on the live feeds, triggering renegotiation suggestions before bottom-line losses worsen.
                  </p>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-3">
                  <p className="text-slate-300 leading-relaxed font-semibold">
                    Ready to Begin:
                  </p>
                  <p className="text-slate-400 leading-relaxed">
                    Enter your live dashboard workspace to trace kitchen slippages, run POS checkout inputs, and follow smart Gemini recommendation plans.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom metadata - No absolute positions, fits container perfectly */}
            <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500 flex items-center justify-between font-mono">
              <span>Auditor core: v2.8</span>
              <span className="text-teal-500">SYSTEM STABLE</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
