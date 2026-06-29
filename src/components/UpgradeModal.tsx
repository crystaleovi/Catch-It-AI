import React from 'react';
import { X, Check, Shield, Lock, Sparkles, Building, Bot, Activity, HelpCircle, ArrowRight } from 'lucide-react';
import { PLANS, SubscriptionTier } from '../utils/subscription';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: SubscriptionTier;
  onUpgrade: (plan: SubscriptionTier) => void;
  targetPlan?: SubscriptionTier; // optional pre-selected plan
}

export default function UpgradeModal({
  isOpen,
  onClose,
  currentPlan,
  onUpgrade,
  targetPlan
}: UpgradeModalProps) {
  const [selectedPlanState, setSelectedPlanState] = React.useState<SubscriptionTier | null>(null);

  React.useEffect(() => {
    if (targetPlan) {
      setSelectedPlanState(targetPlan);
    } else {
      // Recommend Pro if Starter, Premium if Pro, otherwise Premium
      if (currentPlan === 'Starter') {
        setSelectedPlanState('Pro');
      } else {
        setSelectedPlanState('Premium');
      }
    }
  }, [targetPlan, currentPlan, isOpen]);

  if (!isOpen) return null;

  const activeSelectedPlan = selectedPlanState || 'Premium';

  const handleSelectPlan = (plan: SubscriptionTier) => {
    setSelectedPlanState(plan);
  };

  const handleConfirmUpgrade = () => {
    onUpgrade(activeSelectedPlan);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#0F172A]/85 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 overflow-y-auto select-none" id="saas-upgrade-modal">
      <div 
        className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col md:flex-row h-auto max-h-[90vh] text-slate-800 animate-in zoom-in-95 duration-150 relative select-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left column: Quick comparison card & details of the selected plan */}
        <div className="w-full md:w-[42%] bg-[#0F172A] text-white p-6 flex flex-col justify-between border-r border-slate-850 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0D9488]/10 via-transparent to-transparent pointer-events-none"></div>
          
          <div className="space-y-5 z-10">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-400">Upgrade Recommendation</span>
              <h3 className="text-2xl font-black tracking-tight mt-1 flex items-center gap-1.5 font-sans">
                {activeSelectedPlan} Plan
                <Sparkles size={18} className="text-amber-400 animate-pulse" />
              </h3>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed font-semibold">
                Perfect option for Matcha-Kita's scaling F&B operations. Unlock advanced operational co-pilot safeguards.
              </p>
            </div>

            {/* Price display */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex justify-between items-center">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Monthly Rate</span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-black text-teal-400">{PLANS[activeSelectedPlan].price}</span>
                  <span className="text-[10px] text-slate-400 font-bold">/ month</span>
                </div>
              </div>
              <span className="text-[10px] font-black uppercase py-1 px-2.5 bg-teal-950/80 border border-teal-800 text-teal-400 rounded-lg">
                Pro-Rated Term
              </span>
            </div>

            {/* Quick overview metrics */}
            <div className="space-y-2 text-xs font-semibold text-slate-300">
              <div className="flex justify-between items-center bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/50">
                <span className="text-slate-450 uppercase text-[9px] tracking-wider">Staff Limit Cap:</span>
                <span className="text-white font-extrabold">{PLANS[activeSelectedPlan].staffLimit}</span>
              </div>
              <div className="flex justify-between items-center bg-slate-900/30 p-2.5 rounded-xl border border-slate-800/50">
                <span className="text-slate-450 uppercase text-[9px] tracking-wider">Coverage Limit:</span>
                <span className="text-white font-extrabold">{PLANS[activeSelectedPlan].branchLimit}</span>
              </div>
            </div>

            {/* Included features review list */}
            <div className="space-y-2 pt-2">
              <span className="text-[9.5px] uppercase font-black text-slate-450 tracking-wider block">Key Capabilities Enabled:</span>
              <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {PLANS[activeSelectedPlan].features.slice(0, 7).map((feat, index) => (
                  <div key={index} className="flex items-start gap-2 text-[11px] leading-tight font-semibold text-slate-300">
                    <Check size={13} className="text-teal-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
                {PLANS[activeSelectedPlan].features.length > 7 && (
                  <div className="text-[10px] text-teal-400 font-extrabold pl-5">
                    + {PLANS[activeSelectedPlan].features.length - 7} more advanced capabilities
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500 z-10">
            <span>Secured By Stripe Premium</span>
            <span className="flex items-center gap-1">
              Visa, Mastercard &bull; RM
            </span>
          </div>
        </div>

        {/* Right column: Comparison grids & selector logic */}
        <div className="flex-1 p-6 flex flex-col justify-between overflow-y-auto">
          {/* Close button */}
          <button 
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-xl transition-all cursor-pointer z-20"
          >
            <X size={15} />
          </button>

          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Shield size={20} className="text-[#0D9488]" /> Change Subscription Plan
              </h2>
              <p className="text-[11.5px] text-slate-500 font-medium mt-0.5 leading-relaxed">
                Choose the best operational toolset for your team. Instantly unlock gated dashboards and AI operations co-pilot triggers.
              </p>
            </div>

            {/* Quick selector cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(Object.keys(PLANS) as SubscriptionTier[]).map((planKey) => {
                const planValue = PLANS[planKey];
                const isCurrent = currentPlan === planKey;
                const isSelected = activeSelectedPlan === planKey;
                
                return (
                  <div
                    key={planKey}
                    onClick={() => handleSelectPlan(planKey)}
                    className={`p-3.5 border-2 rounded-2xl cursor-pointer transition-all flex flex-col justify-between relative ${
                      isSelected 
                        ? 'border-[#0D9488] bg-teal-50/15 shadow-md' 
                        : isCurrent 
                          ? 'border-slate-350 bg-slate-50/50 hover:bg-slate-50' 
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/30'
                    }`}
                  >
                    {isCurrent && (
                      <span className="absolute -top-2.5 right-3 bg-slate-700 text-white border border-slate-600 px-1.5 py-0.5 rounded text-[7.5px] font-black uppercase tracking-wider">
                        Current Plan
                      </span>
                    )}

                    <div>
                      <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 block">Plan Tier</span>
                      <h4 className="font-extrabold text-sm text-slate-950 mt-0.5">{planKey}</h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold leading-snug">
                        {planKey === 'Starter' && 'Small Cafés & startups'}
                        {planKey === 'Pro' && 'Growing F&B outlets'}
                        {planKey === 'Premium' && 'Multi-branch & kitchen chains'}
                      </p>
                    </div>

                    <div className="pt-3 border-t mt-3">
                      <span className="font-mono text-xs font-black text-slate-900">{planValue.price}</span>
                      <span className="text-[9px] text-slate-500 font-semibold block">/ month</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Plan Comparison breakdown */}
            <div className="border border-slate-200 rounded-2xl bg-slate-50 p-4 font-semibold text-xs leading-normal">
              <h4 className="text-[10.5px] uppercase font-black tracking-wider text-slate-450 mb-3 flex items-center gap-1.5">
                <Check className="text-slate-500" size={13} /> Features Comparison breakdown
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                {/* Section of critical features grouped by plan availability */}
                <div className="space-y-2">
                  <span className="text-[9.5px] font-bold text-[#0D9488] block border-b pb-0.5">Starter Features (Included everywhere)</span>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>Dashboard & Inventory CRUD</span>
                    <span className="text-emerald-600 font-extrabold">All Plans</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>Basic Profit/Loss Reporting</span>
                    <span className="text-emerald-600 font-extrabold">All Plans</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>Staff Accounts Allowed</span>
                    <span className="text-slate-500 font-medium">1 (Starter) / Unlimited (Premium)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[9.5px] font-bold text-teal-700 block border-b pb-0.5">Pro Features (RM79)</span>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>Variance & Pricing Auditing</span>
                    <span className={`font-extrabold ${activeSelectedPlan === 'Starter' ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {activeSelectedPlan === 'Starter' ? 'Locked' : 'Unlocked'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>AI Recommendations & Audits</span>
                    <span className={`font-extrabold ${activeSelectedPlan === 'Starter' ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {activeSelectedPlan === 'Starter' ? 'Locked' : 'Unlocked'}
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-700">
                    <span>Operational Leak Alarms</span>
                    <span className={`font-extrabold ${activeSelectedPlan === 'Starter' ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {activeSelectedPlan === 'Starter' ? 'Locked' : 'Unlocked'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 sm:col-span-2 pt-2 border-t">
                  <span className="text-[9.5px] font-bold text-amber-600 block border-b pb-0.5">Premium Features (RM129)</span>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-1 text-[11px] text-slate-700">
                    <div className="flex justify-between">
                      <span>Multi-Branch Management</span>
                      <span className={`font-extrabold ${activeSelectedPlan === 'Premium' ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {activeSelectedPlan === 'Premium' ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Predictive Loss Warnings</span>
                      <span className={`font-extrabold ${activeSelectedPlan === 'Premium' ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {activeSelectedPlan === 'Premium' ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Executive Business Insights</span>
                      <span className={`font-extrabold ${activeSelectedPlan === 'Premium' ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {activeSelectedPlan === 'Premium' ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Advanced Analytics Scoring</span>
                      <span className={`font-extrabold ${activeSelectedPlan === 'Premium' ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {activeSelectedPlan === 'Premium' ? 'Unlocked' : 'Locked'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-200 mt-4 flex items-center justify-between gap-4">
            <span className="text-[10px] text-slate-400 font-semibold max-w-[280px]">
              {activeSelectedPlan === currentPlan 
                ? 'Select a different plan above to proceed with modification.'
                : `You are moving from ${currentPlan} Plan to ${activeSelectedPlan} Plan.`}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-250 bg-white hover:bg-slate-50 transition-colors rounded-xl text-slate-700 font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpgrade}
                disabled={activeSelectedPlan === currentPlan}
                className={`px-5 py-2 rounded-xl font-extrabold text-xs text-white shadow-md flex items-center gap-1.5 cursor-pointer transition-all ${
                  activeSelectedPlan === currentPlan
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-emerald-600 hover:bg-emerald-700 active:scale-98'
                }`}
              >
                <span>
                  {activeSelectedPlan === currentPlan 
                    ? 'Current Plan Selected' 
                    : `Confirm Upgrade to ${activeSelectedPlan}`}
                </span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
