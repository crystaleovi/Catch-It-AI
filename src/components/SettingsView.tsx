import React, { useState } from 'react';
import {
  Settings,
  Shield,
  Bell,
  CheckCircle,
  Save,
  CreditCard,
  FileText,
  Sparkles,
  ArrowUpRight,
  Building,
  AlertCircle,
  HelpCircle,
  X,
  Plus,
  Lock,
  Check,
  ArrowRight
} from 'lucide-react';
import { BusinessProfile, NotificationSettings } from '../types';
import { SubscriptionTier, PLANS } from '../utils/subscription';
import UpgradeModal from './UpgradeModal';

interface SettingsViewProps {
  profile: BusinessProfile;
  notifications: NotificationSettings;
  onUpdateProfile: (p: BusinessProfile) => void;
  onUpdateNotifications: (n: NotificationSettings) => void;
  subscriptionPlan: SubscriptionTier;
  onUpdatePlan: (plan: SubscriptionTier) => void;
  categories?: string[];
  units?: string[];
  warehouses?: string[];
  onAddCategory?: (name: string) => Promise<{ success: boolean; error?: string }>;
  onAddUnit?: (name: string) => Promise<{ success: boolean; error?: string }>;
  onAddWarehouse?: (name: string) => Promise<{ success: boolean; error?: string }>;
}

export default function SettingsView({
  profile,
  notifications,
  onUpdateProfile,
  onUpdateNotifications,
  subscriptionPlan,
  onUpdatePlan,
  categories = [],
  units = [],
  warehouses = [],
  onAddCategory,
  onAddUnit,
  onAddWarehouse
}: SettingsViewProps) {
  // Settings view sub-tab
  const [settingsSubTab, setSettingsSubTab] = useState<'GENERAL' | 'SUBSCRIPTION' | 'MASTER_DATA'>('GENERAL');

  // Local profile states
  const [bName, setBName] = useState(profile.name);
  const [bType, setBType] = useState(profile.type);
  const [bEmail, setBEmail] = useState(profile.email);
  const [bCurrency, setBCurrency] = useState(profile.currency);

  // Local notification states
  const [emailAlerts, setEmailAlerts] = useState(notifications.emailAlerts);
  const [thresholdRate, setThresholdRate] = useState(notifications.thresholdRate);
  const [digestMode, setDigestMode] = useState(notifications.digestMode);

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Local password change states
  const [currPassword, setCurrPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // Subscription-specific states
  const [planStatus, setPlanStatus] = useState<string>('Active');
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<SubscriptionTier | undefined>(undefined);

  // Generated dynamic monthly logs based on current plan
  const billingLogs = [
    { date: 'June 12, 2026', invoiceId: 'INV-2026-003', description: `Catch-It AI ${subscriptionPlan} Plan - Monthly`, amount: PLANS[subscriptionPlan].price, status: 'Paid' },
    { date: 'May 12, 2026', invoiceId: 'INV-2026-002', description: `Catch-It AI ${subscriptionPlan} Plan - Monthly`, amount: PLANS[subscriptionPlan].price, status: 'Paid' },
    { date: 'April 12, 2026', invoiceId: 'INV-2026-001', description: `Catch-It AI ${subscriptionPlan} Plan - Monthly`, amount: PLANS[subscriptionPlan].price, status: 'Paid' },
  ];

  // Invoice Modal State
  const [activeInvoice, setActiveInvoice] = useState<any | null>(null);
  
  // Payment card modal/update state
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardNumber, setCardNumber] = useState('4111 2221 4421 9541');
  const [cardExpiry, setCardExpiry] = useState('09/30');
  const [cardHolder, setCardHolder] = useState('Najwa Mohd Amin');
  const [cardCvc, setCardCvc] = useState('382');
  const [cardSaveSuccess, setCardSaveSuccess] = useState(false);

  // Master Data inline form states
  const [newCatName, setNewCatName] = useState('');
  const [newCatError, setNewCatError] = useState<string | null>(null);
  const [newCatSuccess, setNewCatSuccess] = useState<string | null>(null);

  const [newUnitName, setNewUnitName] = useState('');
  const [newUnitError, setNewUnitError] = useState<string | null>(null);
  const [newUnitSuccess, setNewUnitSuccess] = useState<string | null>(null);

  const [newWhName, setNewWhName] = useState('');
  const [newWhError, setNewWhError] = useState<string | null>(null);
  const [newWhSuccess, setNewWhSuccess] = useState<string | null>(null);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewCatError(null);
    setNewCatSuccess(null);
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, ' ');

    // Local check
    const localExists = categories.some(cat => cat.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
    if (localExists) {
      setNewCatError(`A category named '${trimmed}' already exists. Please select the existing category or enter a different name.`);
      return;
    }

    if (onAddCategory) {
      const res = await onAddCategory(newCatName);
      if (res.success) {
        setNewCatSuccess(`Category '${trimmed}' added successfully.`);
        setNewCatName('');
      } else {
        setNewCatError(res.error || "Failed to add category.");
      }
    }
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewUnitError(null);
    setNewUnitSuccess(null);
    const trimmed = newUnitName.trim();
    if (!trimmed) return;
    const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, ' ');

    // Local check
    const localExists = units.some(unit => unit.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
    if (localExists) {
      setNewUnitError(`A unit of measurement named '${trimmed}' already exists. Please select the existing unit or enter a different name.`);
      return;
    }

    if (onAddUnit) {
      const res = await onAddUnit(newUnitName);
      if (res.success) {
        setNewUnitSuccess(`Unit '${trimmed}' added successfully.`);
        setNewUnitName('');
      } else {
        setNewUnitError(res.error || "Failed to add unit.");
      }
    }
  };

  const handleCreateWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewWhError(null);
    setNewWhSuccess(null);
    const trimmed = newWhName.trim();
    if (!trimmed) return;
    const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, ' ');

    // Local check
    const localExists = warehouses.some(wh => wh.trim().toLowerCase().replace(/\s+/g, ' ') === normalizedNew);
    if (localExists) {
      setNewWhError(`A warehouse named '${trimmed}' already exists. Please select the existing warehouse or enter a different name.`);
      return;
    }

    if (onAddWarehouse) {
      const res = await onAddWarehouse(newWhName);
      if (res.success) {
        setNewWhSuccess(`Warehouse '${trimmed}' added successfully.`);
        setNewWhName('');
      } else {
        setNewWhError(res.error || "Failed to add warehouse.");
      }
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: bName,
      type: bType,
      email: bEmail,
      currency: bCurrency
    });
    triggerSuccess();
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateNotifications({
      emailAlerts,
      thresholdRate,
      digestMode
    });
    triggerSuccess();
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPassword || !newPassword || !confirmNewPassword) {
      setPasswordError('Please fill in all password fields.');
      setPasswordSuccess(null);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New password and confirmation do not match.');
      setPasswordSuccess(null);
      return;
    }
    setPasswordError(null);
    setPasswordSuccess('Password Changed: Operator login security keys updated successfully.');
    setCurrPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setTimeout(() => {
      setPasswordSuccess(null);
    }, 4000);
  };

  const triggerSuccess = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const triggerUpgrade = (target?: SubscriptionTier) => {
    setSelectedUpgradePlan(target);
    setShowUpgradeModal(true);
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    setCardSaveSuccess(true);
    setTimeout(() => {
      setCardSaveSuccess(false);
      setShowCardModal(false);
    }, 1500);
  };

  return (
    <div className="space-y-6" id="settings-view">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
            System Configurations & Plan Settings
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Adjust margin alarms, configure contract price notifications, and manage system subscription parameters.
          </p>
        </div>

        {/* Settings Tab headers */}
        <div className="bg-slate-100 hover:bg-slate-200/60 p-1 rounded-xl flex border border-slate-200/80 self-start">
          <button
            onClick={() => setSettingsSubTab('GENERAL')}
            className={`px-4 py-2 font-bold text-2xs tracking-wider uppercase transition-all rounded-lg cursor-pointer ${
              settingsSubTab === 'GENERAL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            General Settings
          </button>
          <button
            onClick={() => setSettingsSubTab('SUBSCRIPTION')}
            className={`px-4 py-2 font-bold text-2xs tracking-wider uppercase transition-all rounded-lg cursor-pointer flex items-center gap-1.5 ${
              settingsSubTab === 'SUBSCRIPTION'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
            id="btn-sub-billing-tab"
          >
            <CreditCard size={12} />
            <span>Subscription & Billing</span>
          </button>
          <button
            onClick={() => setSettingsSubTab('MASTER_DATA')}
            className={`px-4 py-2 font-bold text-2xs tracking-wider uppercase transition-all rounded-lg cursor-pointer flex items-center gap-1.5 ${
              settingsSubTab === 'MASTER_DATA'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
            id="btn-master-data-tab"
          >
            <Building size={12} />
            <span>Master Data Manager</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-4 rounded-xl text-xs flex items-center gap-2.5 shadow-sm animate-bounce">
          <CheckCircle className="text-emerald-600" size={16} />
          <span className="font-bold">Settings Locked: Operational variables successfully committed.</span>
        </div>
      )}

      {/* RENDER DYNAMIC SUB-TABS */}
      {settingsSubTab === 'GENERAL' && (
        <div className="space-y-6" id="settings-general-content">
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* Profile Card */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm">
              <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
                <Settings size={14} className="text-[#0D9488]" /> Business Profile Details
              </h3>

              <form onSubmit={handleSaveProfile} className="space-y-4 font-semibold text-xs text-slate-700">
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Business Entity Legal Name</label>
                  <input
                    type="text"
                    required
                    value={bName}
                    onChange={(e) => setBName(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none text-slate-800 font-medium bg-slate-50 focus:bg-white transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Operation Classification</label>
                  <select
                    value={bType}
                    onChange={(e) => setBType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-800 outline-none font-semibold"
                  >
                    <option value="Café">Café</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Cloud Kitchen">Cloud Kitchen</option>
                    <option value="Food Truck">Food Truck</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Operator Desk Email Address</label>
                  <input
                    type="email"
                    required
                    value={bEmail}
                    onChange={(e) => setBEmail(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none text-slate-800 font-medium bg-slate-50 focus:bg-white transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">System Default Currency</label>
                  <input
                    type="text"
                    required
                    value={bCurrency}
                    onChange={(e) => setBCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none text-slate-800 bg-slate-100 font-bold"
                    disabled
                  />
                </div>

                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-2.5 px-4 rounded-lg flex items-center gap-1 shadow-sm cursor-pointer transition-all active:scale-98"
                >
                  <Save size={14} /> Update Profile
                </button>
              </form>
            </div>

            {/* Heuristic Rules Trigger Card */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm">
              <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
                <Bell size={14} className="text-[#0D9488]" /> Alert Tolerance & Trigger Rules
              </h3>

              <form onSubmit={handleSaveNotifications} className="space-y-4 font-semibold text-xs leading-normal text-slate-750">
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Heuristic Price Creep Trigger Threshold (%)</label>
                  <select
                    value={thresholdRate}
                    onChange={(e) => setThresholdRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-800 outline-none font-semibold"
                  >
                    <option value={3}>3% Cost Change warning</option>
                    <option value={5}>5% Cost Change (Standard recommended)</option>
                    <option value={10}>10% Cost Change (Critical alarm focus)</option>
                  </select>
                  <p className="text-[10px] text-slate-450 mt-1.5 font-medium leading-relaxed">
                    If suppliers modify item prices by over this limit, an operational alarm registers instantly in the dashboards.
                  </p>
                </div>

                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Operator Summary Compilation rate</label>
                  <select
                    value={digestMode}
                    onChange={(e) => setDigestMode(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-800 outline-none font-semibold"
                  >
                    <option value="Real-time">Real-time instantly</option>
                    <option value="Daily">Daily operator digest compilation</option>
                    <option value="Weekly">Weekly ledger run format</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-2.5 px-4 rounded-lg flex items-center gap-1 shadow-sm cursor-pointer transition-all active:scale-98"
                >
                  <Save size={14} /> Update Rule Set
                </button>
              </form>
            </div>
          </div>

          {/* Change Operator Password */}
          <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm max-w-2xl">
            <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
              <Shield size={14} className="text-[#0D9488]" /> Change Operator Access Password
            </h3>

            {passwordError && (
              <div className="bg-rose-50 border-l-4 border-rose-500 p-3 text-2xs font-semibold text-rose-700 rounded-lg">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3 text-2xs font-semibold text-emerald-700 rounded-lg">
                {passwordSuccess}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 font-semibold text-xs leading-normal text-slate-700">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currPassword}
                    onChange={(e) => setCurrPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none bg-slate-50 text-slate-800 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">New Secret Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none bg-slate-50 text-slate-800 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Verify new specs"
                    className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none bg-slate-50 text-slate-800 font-semibold"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-lg flex items-center gap-1 shadow-sm cursor-pointer transition-all"
              >
                <Shield size={14} /> Update Operator Key
              </button>
            </form>
          </div>
        </div>
      )}

      {settingsSubTab === 'SUBSCRIPTION' && (
        /* SUBSCRIPTION VIEW - LOCKS CORE SUBSCRIPTION MECHANICS INSIDE SETTINGS */
        <div className="space-y-6" id="subscription-billing-content">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 1. PLAN HIGHLIGHT CARD */}
            <div className="bg-[#0F172A] border border-slate-800 p-5 rounded-xl text-white flex flex-col justify-between shadow-md relative overflow-hidden h-fit">
              <div className="absolute right-0 top-0 -mt-8 -mr-8 w-36 h-36 rounded-full bg-[#0D9488]/10 blur-xl font-sans"></div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-black tracking-widest text-[#0D9488] uppercase block">Current Active Tier</span>
                    <h2 className="text-xl font-black text-white mt-1">Catch-It AI {subscriptionPlan}</h2>
                  </div>
                  <span className="px-2.5 py-0.5 bg-teal-900/60 border border-teal-600/35 text-[9px] font-black uppercase text-teal-300 rounded">
                    {planStatus}
                  </span>
                </div>

                <div className="py-2.5 border-t border-b border-slate-800/80 my-3 text-xs leading-normal space-y-1.5 font-semibold text-slate-300">
                  <div className="flex justify-between">
                    <span>Renewal Period:</span>
                    <span className="text-white">Monthly</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Renewal Date:</span>
                    <span className="text-white font-bold">July 12, 2026</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Base Cost:</span>
                    <span className="text-[#0D9488] font-bold">{PLANS[subscriptionPlan].price} / mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Billing Status:</span>
                    <span className="text-emerald-400 font-bold">Paid via Visa *4221</span>
                  </div>
                </div>

                <div className="space-y-2 text-[11px] leading-relaxed font-semibold text-slate-400">
                  <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-2 rounded-lg">
                    <span>Staff Account Limit:</span>
                    <span className="text-emerald-400 font-extrabold">{PLANS[subscriptionPlan].staffLimit}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900 border border-slate-800 p-2 rounded-lg">
                    <span>Branch / Outlet Limit:</span>
                    <span className="text-emerald-400 font-extrabold">{PLANS[subscriptionPlan].branchLimit}</span>
                  </div>
                </div>

                {/* Features Available list */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <span className="text-[9.5px] uppercase font-black text-[#0D9488] tracking-wider block text-center">Features Included</span>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pr-2 custom-scrollbar-dark scroll-smooth bg-slate-950/40 p-2.5 rounded-xl border border-slate-900">
                    {PLANS[subscriptionPlan].features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-[10.5px] text-slate-300 py-1.5 border-b border-slate-800/40 last:border-0">
                        <Check size={12} className="text-teal-400 shrink-0" />
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Features Locked list */}
                {PLANS[subscriptionPlan].lockedFeatures.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-slate-800/80">
                    <span className="text-[9.5px] uppercase font-black text-rose-400 tracking-wider block text-center">Unsubscribed Features</span>
                    <div className="space-y-1.5 max-h-24 overflow-y-auto pr-2 custom-scrollbar-dark scroll-smooth bg-slate-950/20 p-2.5 rounded-xl border border-slate-900/50">
                      {PLANS[subscriptionPlan].lockedFeatures.map((feat, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-[10.5px] text-slate-450 py-1 border-b border-slate-800/25 last:border-0 opacity-75">
                          <Lock size={11} className="text-slate-600 shrink-0" />
                          <span className="leading-snug">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Active since Apr 2026</span>
                <span className="text-[#0D9488] flex items-center gap-1">
                  Secure Billing &bull; Visa *4221
                </span>
              </div>
            </div>

            {/* 2. DYNAMIC SAAS PLANS COMPARISON PAGE SECTION */}
            <div className="bg-white p-5 border border-slate-205 rounded-xl lg:col-span-2 space-y-4 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center border-b pb-2 flex-wrap gap-2">
                  <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                    <Sparkles size={14} className="text-amber-500" /> Professional Pricing Plans Comparing
                  </h3>
                  <span className="px-2 py-0.5 bg-teal-100 border border-teal-200 text-[#0D9488] font-bold text-[9px] uppercase tracking-wide rounded">
                    SaaS Management Active
                  </span>
                </div>
                <p className="text-[11.5px] text-slate-500 leading-normal font-medium mt-1">
                  Adjust, scale, or modify your F&B organization limits instantly. Uncapped premium subscriptions unlock unlimited conversational AI kitchen assistants.
                </p>

                {/* Three Plans Cards Deck */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-4">
                  
                  {/* Starter Card */}
                  <div className={`p-3.5 border rounded-2xl flex flex-col justify-between relative ${subscriptionPlan === 'Starter' ? 'border-[#0D9488] bg-teal-50/10' : 'border-slate-150'}`}>
                    {subscriptionPlan === 'Starter' && (
                      <span className="absolute -top-2 left-3 bg-[#0D9488] text-white text-[7px] px-1.5 py-0.5 rounded uppercase font-black tracking-widest">
                        Selected Plan
                      </span>
                    )}
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-black text-slate-900 text-xs">Starter Plan</h4>
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wide">Small Cafés / Trucks</span>
                      </div>
                      
                      <div className="py-1">
                        <span className="font-mono text-sm font-black text-[#0D9488]">{PLANS.Starter.price}</span>
                        <span className="text-[8px] text-slate-400 font-bold block">/ month</span>
                      </div>

                      <ul className="text-[10px] text-slate-600 space-y-1 font-semibold leading-snug">
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> 1 Operator Account</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> 1 Outlet coverage</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Manage stocks</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Simple business summaries</li>
                        <li className="flex items-center gap-1 text-slate-400 font-medium"><Lock size={9} /> Track scoop consistency</li>
                        <li className="flex items-center gap-1 text-slate-400 font-medium"><Lock size={9} /> Supplier price tracking</li>
                      </ul>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 mt-4 h-9">
                      {subscriptionPlan !== 'Starter' ? (
                        <button
                          onClick={() => triggerUpgrade('Starter')}
                          className="w-full text-center py-1.5 bg-slate-100 hover:bg-slate-200 transition-colors text-slate-700 font-bold text-[9.5px] rounded-lg cursor-pointer font-sans"
                        >
                          Choose Starter
                        </button>
                      ) : (
                        <span className="block w-full text-center text-teal-600 font-extrabold text-[9px] uppercase tracking-wider bg-teal-50 py-1.5 rounded-lg border border-teal-150">
                          Current Plan
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Pro Card */}
                  <div className={`p-3.5 border rounded-2xl flex flex-col justify-between relative ${subscriptionPlan === 'Pro' ? 'border-[#0D9488] bg-teal-50/10' : 'border-slate-150'}`}>
                    {subscriptionPlan === 'Pro' && (
                      <span className="absolute -top-2 left-3 bg-[#0D9488] text-white text-[7px] px-1.5 py-0.5 rounded uppercase font-black tracking-widest">
                        Selected Plan
                      </span>
                    )}
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-black text-slate-900 text-xs">Professional Plan</h4>
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wide">Growing F&B joints</span>
                      </div>

                      <div className="py-1">
                        <span className="font-mono text-sm font-black text-[#0D9488]">{PLANS.Pro.price}</span>
                        <span className="text-[8px] text-slate-400 font-bold block">/ month</span>
                      </div>

                      <ul className="text-[10px] text-slate-600 space-y-1 font-semibold leading-snug">
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Up to 5 Operators</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> 1 Outlet deployment</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Check recipe consistency</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> AI tips to save costs</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Supplier price logs</li>
                        <li className="flex items-center gap-1 text-slate-400 font-medium"><Lock size={9} /> Multi-Branch</li>
                      </ul>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 mt-4 h-9">
                      {subscriptionPlan !== 'Pro' ? (
                        <button
                          onClick={() => triggerUpgrade('Pro')}
                          className="w-full text-center py-1.5 bg-teal-600 hover:bg-teal-700 text-white transition-colors font-bold text-[9.5px] rounded-lg cursor-pointer icon-button"
                        >
                          Choose Pro
                        </button>
                      ) : (
                        <span className="block w-full text-center text-teal-600 font-extrabold text-[9px] uppercase tracking-wider bg-teal-50 py-1.5 rounded-lg border border-teal-150">
                          Current Plan
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Premium Card */}
                  <div className={`p-3.5 border rounded-2xl flex flex-col justify-between relative ${subscriptionPlan === 'Premium' ? 'border-amber-450 bg-amber-50/5' : 'border-slate-150'}`}>
                    {subscriptionPlan === 'Premium' && (
                      <span className="absolute -top-2 left-3 bg-amber-550 text-white text-[7px] px-1.5 py-0.5 rounded uppercase font-black tracking-widest">
                        Selected Plan
                      </span>
                    )}
                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between">
                          <h4 className="font-black text-slate-900 text-xs">Premium Tier</h4>
                          <Sparkles size={11} className="text-amber-500 animate-pulse" />
                        </div>
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wide">Chains & multi-location</span>
                      </div>

                      <div className="py-1">
                        <span className="font-mono text-sm font-black text-amber-600">{PLANS.Premium.price}</span>
                        <span className="text-[8px] text-slate-400 font-bold block">/ month</span>
                      </div>

                      <ul className="text-[10px] text-slate-600 space-y-1 font-semibold leading-snug">
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Unlimited Operators</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Multi-Branch controls</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Infinite custom audits</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Early price & stock alerts</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Priority VIP support</li>
                        <li className="flex items-center gap-1"><Check size={11} className="text-teal-600" /> Profit health scores</li>
                      </ul>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 mt-4 h-9">
                      {subscriptionPlan !== 'Premium' ? (
                        <button
                          onClick={() => triggerUpgrade('Premium')}
                          className="w-full text-center py-1.5 bg-slate-900 hover:bg-slate-850 text-white font-bold text-[9.5px] rounded-lg cursor-pointer"
                        >
                          Choose Premium
                        </button>
                      ) : (
                        <span className="block w-full text-center text-teal-600 font-extrabold text-[9px] uppercase tracking-wider bg-teal-50 py-1.5 rounded-lg border border-teal-150">
                          Current Plan
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              </div>

              {/* Secure guarantee text */}
              <div className="pt-3 border-t border-slate-150 flex items-center gap-2 text-[10.5px] leading-relaxed text-slate-450 font-medium">
                <AlertCircle className="text-[#0D9488] shrink-0" size={14} />
                <span>All multi-branch platform plans are completely risk-free. Term adjustments are automated instantly via secure Visa/Mastercard processing.</span>
              </div>
            </div>

          </div>

          {/* 3. BILLING HISTORY TABLE */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b pb-2 flex-wrap gap-2">
              <div>
                <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                  <FileText size={14} className="text-[#0D9488]" /> Automated Billing History
                </h3>
                <p className="text-[10px] text-slate-450 mt-0.5">Access and view standard F&B monthly tax invoices generated for Matcha-Kita.</p>
              </div>

              {/* Payment Card Shortcut Trigger */}
              <button
                onClick={() => setShowCardModal(true)}
                className="px-3 py-1.5 border border-slate-300 hover:border-slate-400 bg-slate-50 hover:bg-slate-100/60 font-bold text-2xs text-slate-700 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <CreditCard size={13} />
                <span>Card Info (Visa *4221)</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-extrabold uppercase text-[9.5px] tracking-wider">
                    <th className="p-3">Billing Date</th>
                    <th className="p-3">Invoice Identification</th>
                    <th className="p-3">Itemized Description</th>
                    <th className="p-3">Amount Charged</th>
                    <th className="p-3">Record Status</th>
                    <th className="p-3 text-right">Receipt File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                  {billingLogs.map((log) => (
                    <tr key={log.invoiceId} className="hover:bg-slate-50/50">
                      <td className="p-3">{log.date}</td>
                      <td className="p-3 font-mono font-bold text-slate-900">{log.invoiceId}</td>
                      <td className="p-3">{log.description}</td>
                      <td className="p-3 font-bold text-[#0D9488]">{log.amount}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-[9px]">
                          {log.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => setActiveInvoice(log)}
                          className="text-xs text-[#0D9488] hover:text-[#0F766E] hover:underline font-extrabold cursor-pointer"
                        >
                          View Tax Invoice &rarr;
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* 4. MODAL OVERLAY: FULL ITEMISED MALAYSIAN TAX INVOICE DETAILS */}
      {activeInvoice && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="tax-invoice-modal">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-205 flex flex-col justify-between max-h-[90vh] overflow-hidden">
            
            {/* Invoice Header */}
            <div className="p-5 border-b border-slate-150 flex justify-between items-center bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded bg-[#0D9488] flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-sm font-sans tracking-tight">TAX INVOICE / RESIT RASMI</h3>
                  <p className="text-[9px] font-mono text-slate-400">Matcha-Kita • Seremban</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveInvoice(null)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable invoice report fields */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs font-semibold text-slate-800 leading-relaxed max-h-[60vh] custom-scrollbar">
              
              {/* Vendor & Client Info Grid */}
              <div className="grid grid-cols-2 gap-4 border-b pb-3 border-dashed">
                <div>
                  <span className="text-[8.5px] uppercase text-slate-405 block font-bold">Billing Entity:</span>
                  <p className="font-black text-slate-900 leading-snug">Catch-It AI Solutions Sdn Bhd</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">
                    Suite 18.04, Plaza Mont Kiara<br />
                    Mont Kiara, 50480 Kuala Lumpur<br />
                    Malaysia. SST Reg No: W10-2404-32001
                  </p>
                </div>
                <div>
                  <span className="text-[8.5px] uppercase text-slate-405 block font-bold">Purchaser client:</span>
                  <p className="font-black text-slate-900 leading-snug">Najwa Mohd Amin • Matcha-Kita</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">
                    18 Jalan Dato Bandar Tunggal<br />
                    70000 Seremban, Negeri Sembilan<br />
                    Malaysia. Contact: +60 19-328 1144
                  </p>
                </div>
              </div>

              {/* Meta information tags */}
              <div className="grid grid-cols-3 gap-2 py-2.5 bg-slate-50 border rounded-xl px-3 font-mono text-[10px]">
                <div>
                  <span className="text-[8px] text-slate-400 block uppercase">Invoice ID:</span>
                  <span className="font-black text-slate-900">{activeInvoice.invoiceId}</span>
                </div>
                <div>
                  <span className="text-[8px] text-slate-400 block uppercase">Payment Date:</span>
                  <span className="font-black text-slate-900">{activeInvoice.date}</span>
                </div>
                <div>
                  <span className="text-[8px] text-slate-400 block uppercase">SST Rate (MYS):</span>
                  <span className="font-black text-[#0D9488]">6% SST Included</span>
                </div>
              </div>

              {/* Cart breakdown */}
              <div className="space-y-2 pt-2">
                <span className="text-[9px] uppercase tracking-wide font-black text-slate-400 block">Itemised Computations</span>
                <div className="border border-slate-150 rounded-xl divide-y divide-slate-100 overflow-hidden bg-slate-50/50">
                  <div className="p-3 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-slate-850">{activeInvoice.description}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Subscription ledger coverage: 30 days starting {activeInvoice.date}</p>
                    </div>
                    <span className="font-mono font-black text-slate-900">{activeInvoice.amount}</span>
                  </div>
                </div>
              </div>

              {/* Taxation details */}
              <div className="pt-3 border-t space-y-1 text-slate-650 text-[11px] leading-relaxed">
                <div className="flex justify-between">
                  <span>Net Price details:</span>
                  <span className="font-mono">{(parseFloat(activeInvoice.amount.replace('RM ', '')) / 1.06).toFixed(2)} MYR</span>
                </div>
                <div className="flex justify-between">
                  <span>SST Malaysian Tax (6%):</span>
                  <span className="font-mono">{(parseFloat(activeInvoice.amount.replace('RM ', '')) * 0.06 / 1.06).toFixed(2)} MYR</span>
                </div>
                <div className="flex justify-between font-black text-slate-900 pt-1.5 border-t text-xs">
                  <span>Total Amount Due / Paid (SST Inc.):</span>
                  <span className="font-mono text-[#0D9488]">{activeInvoice.amount} MYR</span>
                </div>
              </div>

              <div className="p-3 bg-teal-50/30 border border-teal-150 rounded-xl flex items-start gap-2 text-[10px] leading-normal text-teal-800">
                <CheckCircle className="shrink-0 text-teal-650 mt-0.5" size={14} />
                <span className="font-semibold">Transaction complete. We processed this receipt via secure, PCI-compliant Stripe tokenization protocols. No physical checks needed.</span>
              </div>

            </div>

            {/* Invoice controls footer */}
            <div className="p-4 border-t border-slate-150 bg-slate-50 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-slate-600 bg-white hover:bg-slate-100 transition-all cursor-pointer"
              >
                Close Receipt
              </button>
              <button
                type="button"
                onClick={() => {
                  alert("Locally printing the PDF standard Tax invoice format record...");
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {settingsSubTab === 'MASTER_DATA' && (
        <div className="space-y-6" id="master-data-content">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Category Manager Card */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
                  <Building size={14} className="text-teal-600" /> Product Categories
                </h3>
                <p className="text-slate-500 text-2xs leading-relaxed">
                  Register product categories to categorize inventory items and food recipes.
                </p>

                {newCatError && (
                  <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-950 p-3 rounded-lg text-2xs font-semibold">
                    {newCatError}
                  </div>
                )}
                {newCatSuccess && (
                  <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-3 rounded-lg text-2xs font-semibold">
                    {newCatSuccess}
                  </div>
                )}

                <form onSubmit={handleCreateCategory} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="New Category (e.g. Matcha)"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border rounded-lg focus:border-teal-500 outline-none text-xs text-slate-800 bg-slate-50 focus:bg-white font-medium"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-xs"
                  >
                    Add
                  </button>
                </form>

                <div className="border border-slate-100 rounded-lg max-h-64 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  {categories.map((cat, i) => (
                    <div key={i} className="px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex justify-between items-center">
                      <span>{cat}</span>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <div className="p-3 text-center text-slate-400 text-2xs">No custom categories registered yet.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Units Manager Card */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
                  <Building size={14} className="text-teal-600" /> Units of Measurement
                </h3>
                <p className="text-slate-500 text-2xs leading-relaxed">
                  Manage measurement units (e.g., kg, litre, piece) used for stock counting.
                </p>

                {newUnitError && (
                  <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-950 p-3 rounded-lg text-2xs font-semibold">
                    {newUnitError}
                  </div>
                )}
                {newUnitSuccess && (
                  <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-3 rounded-lg text-2xs font-semibold">
                    {newUnitSuccess}
                  </div>
                )}

                <form onSubmit={handleCreateUnit} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="New Unit (e.g. litre)"
                    value={newUnitName}
                    onChange={(e) => setNewUnitName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border rounded-lg focus:border-teal-500 outline-none text-xs text-slate-800 bg-slate-50 focus:bg-white font-medium"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-xs"
                  >
                    Add
                  </button>
                </form>

                <div className="border border-slate-100 rounded-lg max-h-64 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  {units.map((unit, i) => (
                    <div key={i} className="px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex justify-between items-center">
                      <span>{unit}</span>
                    </div>
                  ))}
                  {units.length === 0 && (
                    <div className="p-3 text-center text-slate-400 text-2xs">No custom units registered yet.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Warehouse Manager Card */}
            <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="font-extrabold text-xs text-slate-850 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
                  <Building size={14} className="text-teal-600" /> Warehouses / Storage Sites
                </h3>
                <p className="text-slate-500 text-2xs leading-relaxed">
                  Configure storage locations to track stock distribution across outlets.
                </p>

                {newWhError && (
                  <div className="bg-rose-50 border-l-4 border-rose-500 text-rose-950 p-3 rounded-lg text-2xs font-semibold">
                    {newWhError}
                  </div>
                )}
                {newWhSuccess && (
                  <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-3 rounded-lg text-2xs font-semibold">
                    {newWhSuccess}
                  </div>
                )}

                <form onSubmit={handleCreateWarehouse} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="New Warehouse (e.g. Cold Room)"
                    value={newWhName}
                    onChange={(e) => setNewWhName(e.target.value)}
                    className="flex-1 px-3 py-1.5 border rounded-lg focus:border-teal-500 outline-none text-xs text-slate-800 bg-slate-50 focus:bg-white font-medium"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-xs"
                  >
                    Add
                  </button>
                </form>

                <div className="border border-slate-100 rounded-lg max-h-64 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                  {warehouses.map((wh, i) => (
                    <div key={i} className="px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex justify-between items-center">
                      <span>{wh}</span>
                    </div>
                  ))}
                  {warehouses.length === 0 && (
                    <div className="p-3 text-center text-slate-400 text-2xs">No custom warehouses registered yet.</div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. MODAL OVERLAY: EDITING CARD NUMBER */}
      {showCardModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="card-update-modal">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-205 flex flex-col justify-between overflow-hidden">
            
            <div className="p-5 border-b flex justify-between items-center bg-slate-900 text-white">
              <div className="flex items-center gap-2">
                <CreditCard className="text-teal-400" size={20} />
                <h3 className="font-black text-sm tracking-tight">Modify Card Details</h3>
              </div>
              <button 
                onClick={() => setShowCardModal(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCard} className="p-5 space-y-4 font-semibold text-xs leading-normal text-slate-700">
              
              {cardSaveSuccess && (
                <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-3.5 rounded-lg text-2xs flex items-center gap-2">
                  <CheckCircle className="text-emerald-600" size={14} />
                  <span>Card Authenticated: Visa *4221 registered for premium subscription locks.</span>
                </div>
              )}

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Cardholder Name (Legal Entity)</label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none text-slate-800 bg-slate-50 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Credit Card Number</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="4111 2221 4421 9541"
                  className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none text-slate-800 bg-slate-50 focus:bg-white font-mono font-bold text-sm tracking-widest"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">Expiration Date</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none text-slate-800 bg-slate-50 focus:bg-white font-medium text-center"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 uppercase mb-1 font-bold">CVC Secret Code</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    placeholder="•••"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:border-[#0D9488] outline-none text-slate-800 bg-slate-50 focus:bg-white text-center font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowCardModal(false)}
                  className="px-4 py-2 border rounded-xl text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-all font-bold shadow-xs cursor-pointer"
                >
                  Save New Card
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 6. SYSTEM MODAL: INTERACTIVE SAAS UPGRADE & TERM ADJUSTER */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        currentPlan={subscriptionPlan}
        onUpgrade={onUpdatePlan}
        targetPlan={selectedUpgradePlan}
      />

    </div>
  );
}
