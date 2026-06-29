import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  LayoutDashboard,
  ClipboardList,
  ChefHat,
  Users,
  AlertOctagon,
  LineChart,
  FileSpreadsheet,
  Sparkles,
  History,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  Clock,
  Menu,
  X,
  Bot,
  Activity,
  User,
  Mail,
  ArrowLeft,
  Lock,
  ShoppingCart,
  ClipboardCheck
} from 'lucide-react';
import { Alert, SaaSNotification } from '../types';
import { SubscriptionTier, isFeatureUnlocked } from '../utils/subscription';

interface MainLayoutProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  canGoBack?: boolean;
  onGoBack?: () => void;
  businessName: string;
  alerts: Alert[];
  onLogout: () => void;
  children: React.ReactNode;
  saasNotifications: SaaSNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  subscriptionPlan: SubscriptionTier;
  onUpgradeClick?: () => void;
  isTourActive?: boolean;
}

export default function MainLayout({
  currentTab,
  onTabChange,
  canGoBack = false,
  onGoBack,
  businessName,
  alerts,
  onLogout,
  children,
  saasNotifications,
  onMarkRead,
  onMarkAllRead,
  subscriptionPlan,
  onUpgradeClick,
  isTourActive = false
}: MainLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationTrayOpen, setNotificationTrayOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [notifTypeFilter, setNotifTypeFilter] = useState<string>('ALL');

  // Real time UTC clock state
  const [liveTime, setLiveTime] = useState('');
  
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLiveTime(now.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isTourActive) {
      setMobileMenuOpen(true);
    }
  }, [isTourActive]);

  const openAlertsCount = alerts.filter(a => a.status !== 'Resolved').length;
  const unreadNotificationsCount = saasNotifications.filter(n => !n.isRead).length;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'health-score', label: 'Business Health Score', icon: Activity },
    { id: 'inventory', label: 'Inventory & Stock', icon: ClipboardList },
    { id: 'reconciliation', label: 'Stock Audit (Reconcile)', icon: ClipboardCheck },
    { id: 'recipes', label: 'Recipes & Consistency', icon: ChefHat },
    { id: 'menu-pos', label: 'F&B Menu (Smart POS)', icon: ShoppingCart },
    { id: 'suppliers', label: 'Supplier Pricing', icon: Users },
    { id: 'food-cost', label: 'Food Cost Analysis', icon: LineChart },
    { id: 'alerts', label: 'Cost & Portion Alerts', icon: AlertOctagon, count: openAlertsCount },
    { id: 'reports', label: 'Reports & Analytics', icon: FileSpreadsheet },
    { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles },
    { id: 'activity', label: 'Activity Logs', icon: History },
    { id: 'business-profile', label: 'Business Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & FAQs', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen xl:h-screen xl:overflow-hidden bg-[#F0F7FF] flex text-slate-800 font-sans" id="app-layout">
      
      {/* SIDEBAR FOR DESKTOP */}
      <aside className="bg-[#0F172A] text-slate-300 w-64 hidden xl:flex flex-col flex-shrink-0 h-full border-r border-slate-800/40" id="desktop-sidebar">
        {/* Brand logo container */}
        <div 
          onClick={() => onTabChange('dashboard')}
          className="p-6 flex items-center gap-3 border-b border-slate-800/40 cursor-pointer hover:bg-slate-800/20 active:scale-98 transition-all"
          title="Go to Dashboard"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-[#14B8A6]/20 to-[#04152D]/80 border border-[#14B8A6]/30 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-[#14B8A6]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 78H80" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M20 68L42 48L55 56L80 26" stroke="currentColor" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M66 26H80V40" stroke="#5EEAD4" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="20" cy="68" r="6.5" fill="#5EEAD4" />
            </svg>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">Catch-It AI</span>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            const isUnlocked = isFeatureUnlocked(subscriptionPlan, item.id);
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-[#0D9488] text-white shadow-sm font-semibold'
                    : isUnlocked
                      ? 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      : 'text-slate-500 hover:text-slate-405'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <item.icon size={15} className={isActive ? 'text-white' : isUnlocked ? 'text-slate-400 group-hover:text-slate-300' : 'text-slate-600'} />
                  <span className="truncate pr-1">{item.label}</span>
                </div>
                {item.count !== undefined && item.count > 0 ? (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-teal-700' : 'bg-rose-500 text-white animate-pulse'}`}>
                    {item.count}
                  </span>
                ) : !isUnlocked ? (
                  <Lock size={12} className="text-slate-550 group-hover:text-amber-450 shrink-0 text-amber-500" />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Dynamic Plan badge & Sign Out block */}
        <div className="p-4 border-t border-slate-800/60 bg-[#0F172A]">
          <div className="bg-slate-800/40 rounded-xl p-3 flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full bg-teal-600/80 border-2 border-teal-500/50 flex-shrink-0 flex items-center justify-center font-black text-white uppercase text-xs">
              {(businessName || '').substring(0, 2).toUpperCase() || 'BC'}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-semibold text-white truncate" title={businessName}>{businessName}</p>
              <div className="flex items-center justify-between gap-1 mt-0.5">
                <p className="text-[10px] text-teal-400 font-extrabold">{subscriptionPlan} Plan</p>
                {subscriptionPlan !== 'Premium' && onUpgradeClick && (
                  <button 
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpgradeClick();
                    }}
                    className="text-[8.5px] font-black uppercase text-white bg-[#0D9488]/80 hover:bg-[#0D9488] px-1.5 py-0.5 rounded transition-all cursor-pointer select-none shrink-0"
                  >
                    Upgrade
                  </button>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-400 hover:text-white hover:bg-red-900/10 rounded-lg transition-colors cursor-pointer"
            id="sidebar-btn-logout"
          >
            <LogOut size={15} className="text-slate-400" />
            <span>Sign Out Operator</span>
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <div className="xl:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 z-50 flex items-center justify-between px-4 text-white">
        <div className="flex items-center gap-2">
          {/* MOBILE MENU TRIGGER BUTTON */}
          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setNotificationTrayOpen(false);
            }}
            className="p-1.5 hover:bg-slate-800 rounded-lg flex items-center justify-center text-slate-300 mr-1 transition-colors cursor-pointer"
            title="Toggle Menu"
            id="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {currentTab !== 'dashboard' && (
            <button
              onClick={() => onTabChange('dashboard')}
              className="mr-1 p-2 hover:bg-slate-800 text-teal-400 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              title="Back to Dashboard"
              id="mobile-back-button"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div 
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-2 cursor-pointer hover:opacity-90 transition-opacity"
            title="Go to Dashboard"
          >
            <div className="w-7 h-7 bg-gradient-to-br from-[#14B8A6]/20 to-[#04152D]/80 border border-[#14B8A6]/30 rounded-lg flex items-center justify-center">
              <svg className="w-4.5 h-4.5 text-[#14B8A6]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 78H80" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                <path d="M20 68L42 48L55 56L80 26" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M66 26H80V40" stroke="#5EEAD4" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="20" cy="68" r="7" fill="#5EEAD4" />
              </svg>
            </div>
            <span className="font-extrabold text-sm tracking-tight">Catch-It <span className="text-teal-400">AI</span></span>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {/* MOBILE NOTIFICATION BELL TRIGGER */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationTrayOpen(!notificationTrayOpen);
                setMobileMenuOpen(false);
              }}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-300 relative flex items-center justify-center transition-colors"
              title="Notifications"
              id="mobile-notification-bell"
            >
              <Bell size={18} />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 bg-rose-500 text-white font-mono text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-slate-900 leading-none shadow-sm">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* RESPONSIVE MOBILE NOTIFICATION TRAY DROPDOWN */}
            {notificationTrayOpen && (
              <div 
                className="fixed left-4 right-4 mt-3 w-auto bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-2 z-55 text-xs text-slate-100"
                style={{ top: '3.75rem' }}
              >
                <div className="px-3.5 py-2 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
                  <span className="font-extrabold text-slate-200">System Notifications</span>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkAllRead();
                    }}
                    className="text-[9.5px] text-teal-400 hover:text-teal-300 font-extrabold uppercase cursor-pointer"
                  >
                    Mark All Read
                  </button>
                </div>

                {/* Filter tags inside mobile notifications popup */}
                <div className="px-3 py-1.5 border-b border-slate-800 flex gap-1 overflow-x-auto custom-scrollbar">
                  {['ALL', 'Critical', 'Warning', 'Information'].map((filterType) => (
                    <button
                      key={filterType}
                      type="button"
                      onClick={() => setNotifTypeFilter(filterType)}
                      className={`px-2 py-0.5 rounded text-[8.5px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                        notifTypeFilter === filterType 
                          ? 'bg-teal-600 text-white font-black' 
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-755'
                      }`}
                    >
                      {filterType === 'ALL' ? 'All' : filterType}
                    </button>
                  ))}
                </div>

                {/* Short message items scroll viewport */}
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/80 custom-scrollbar">
                  {saasNotifications
                    .filter(n => notifTypeFilter === 'ALL' || n.severity === notifTypeFilter)
                    .slice(0, 5)
                    .map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 cursor-pointer transition-colors ${notif.isRead ? 'hover:bg-slate-850/30 bg-transparent' : 'bg-teal-500/10 hover:bg-teal-500/15 border-l-2 border-teal-500'}`}
                        onClick={() => {
                          onMarkRead(notif.id);
                          onTabChange('notifications');
                          setNotificationTrayOpen(false);
                        }}
                      >
                        <div className="flex justify-between items-start gap-1 font-bold leading-tight">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${notif.isRead ? 'bg-transparent' : 'bg-teal-400'}`}></span>
                            <span className="truncate max-w-[170px] text-slate-100 font-extrabold">{notif.title}</span>
                          </div>
                          <span className={`text-[7.5px] uppercase font-black px-1 rounded flex-shrink-0 ${
                            notif.severity === 'Critical' 
                              ? 'bg-rose-950/60 text-rose-300 border border-rose-900' 
                              : notif.severity === 'Warning'
                                ? 'bg-amber-950/60 text-amber-300 border border-amber-900'
                                : 'bg-blue-955/60 text-blue-300 border border-blue-900'
                          }`}>
                            {notif.severity}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 pl-3 leading-snug font-medium line-clamp-2">{notif.description}</p>
                        
                        <div className="flex justify-between items-center text-[8.5px] text-slate-550 mt-1.5 pl-3">
                          <span className="font-extrabold text-teal-400 uppercase tracking-widest">{notif.type}</span>
                          <span>{notif.timestamp}</span>
                        </div>
                      </div>
                    ))}

                  {saasNotifications.filter(n => notifTypeFilter === 'ALL' || n.severity === notifTypeFilter).length === 0 && (
                    <div className="text-center py-8 text-slate-500 italic">No notifications matching filter.</div>
                  )}
                </div>
                
                <div className="p-2 border-t border-slate-800 bg-slate-950/20 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      onTabChange('notifications');
                      setNotificationTrayOpen(false);
                    }}
                    className="text-teal-400 hover:text-teal-300 font-extrabold block w-full text-[9.5px] uppercase tracking-wide cursor-pointer"
                  >
                    View All Notifications →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-y-0 left-0 w-64 bg-slate-900 z-40 pt-16 flex flex-col border-r border-slate-800 transition-transform">
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = currentTab === item.id;
              const isUnlocked = isFeatureUnlocked(subscriptionPlan, item.id);
              return (
                <button
                  key={item.id}
                  id={`mobile-sidebar-tab-${item.id}`}
                  onClick={() => {
                    onTabChange(item.id);
                    if (!isTourActive) {
                      setMobileMenuOpen(false);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-bold ${
                    isActive
                      ? 'bg-teal-600 text-white border-l-4 border-teal-400'
                      : isUnlocked
                        ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                        : 'text-slate-500 hover:text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon size={16} className={isUnlocked ? 'text-slate-350' : 'text-slate-600'} />
                    <span>{item.label}</span>
                  </div>
                  {item.count !== undefined && item.count > 0 ? (
                    <span className="bg-rose-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold">
                      {item.count}
                    </span>
                  ) : !isUnlocked ? (
                    <Lock size={12} className="text-amber-500" />
                  ) : null}
                </button>
              );
            })}
          </nav>
          <div className="p-3 bg-slate-950 border-t border-slate-800">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-400 hover:text-white"
            >
              <LogOut size={14} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="flex-1 min-w-0 flex flex-col pt-16 xl:pt-0 xl:h-full xl:overflow-hidden">
        
        {/* TOP HUB NAVIGATION BAR FOR DESKTOP */}
        <header className="bg-white border-b border-slate-200 h-16 px-6 hidden xl:flex items-center justify-between z-30 sticky top-0" id="desktop-header">
          {/* Left search & Back button */}
          <div className="flex items-center gap-3">
            {currentTab !== 'dashboard' && (
              <button
                onClick={() => onTabChange('dashboard')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-black text-teal-700 hover:text-white bg-teal-50/80 hover:bg-teal-650 border border-teal-100 rounded-lg transition-all cursor-pointer select-none shadow-2xs"
                title="Back to Dashboard"
                id="header-back-button"
              >
                <ArrowLeft size={13} />
                <span>Back to Dashboard</span>
              </button>
            )}
            <div className="w-80 relative">
              <Search className="absolute left-3 top-3 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search items, recipe specs, distributors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-full px-3 py-1.5 text-xs bg-slate-100 focus:bg-white border border-transparent focus:border-slate-300 rounded-lg outline-none font-medium text-slate-800 transition-all"
              />
            </div>
          </div>

          {/* Right systems info */}
          <div className="flex items-center gap-5">
            {/* Real-time UTC clock */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 font-mono font-medium opacity-90">
              <Clock size={14} />
              <span>{liveTime || '07:49 AM'}</span>
            </div>

            {/* Notification triggers */}
            <div className="relative">
              <button
                onClick={() => setNotificationTrayOpen(!notificationTrayOpen)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 relative"
                id="header-notification-bell"
              >
                <Bell size={18} />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-mono text-[8.5px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white leading-none shadow-sm">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* NOTIFICATION TRAY PANEL WITH INTEGRATED FILTERS */}
              {notificationTrayOpen && (
                <div className="absolute right-0 mt-2.5 w-96 bg-white border border-slate-200 rounded-xl shadow-lg py-2.5 z-50 text-xs">
                  <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center bg-slate-50/55">
                    <span className="font-extrabold text-slate-800">Notification History</span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-[10px] text-teal-600 hover:text-teal-700 font-bold cursor-pointer"
                    >
                      Mark All Read
                    </button>
                  </div>

                  {/* Filter tabs */}
                  <div className="px-4 py-2 border-b border-slate-100 flex gap-1 overflow-x-auto custom-scrollbar">
                    {['ALL', 'Critical', 'Warning', 'Information'].map((filterType) => (
                      <button
                        key={filterType}
                        type="button"
                        onClick={() => setNotifTypeFilter(filterType)}
                        className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                          notifTypeFilter === filterType 
                            ? 'bg-slate-800 text-white' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {filterType === 'ALL' ? 'All' : filterType}
                      </button>
                    ))}
                  </div>

                  {/* Notification List Panel */}
                  <div className="max-h-85 overflow-y-auto divide-y divide-slate-100 font-sans">
                    {saasNotifications
                      .filter(n => notifTypeFilter === 'ALL' || n.severity === notifTypeFilter)
                      .slice(0, 5)
                      .map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-3 cursor-pointer transition-colors ${notif.isRead ? 'hover:bg-slate-55/40 bg-white' : 'bg-teal-50/15 hover:bg-teal-50/25 border-l-2 border-teal-600'}`}
                          onClick={() => {
                            // Mark read
                            onMarkRead(notif.id);
                            // Navigate to matching tab
                            onTabChange('notifications');
                            setNotificationTrayOpen(false);
                          }}
                        >
                          <div className="flex justify-between items-start gap-1 font-bold text-slate-900 leading-tight">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${notif.isRead ? 'bg-transparent' : 'bg-[#0D9488]'}`}></span>
                              <span className="truncate max-w-[200px] text-slate-800 font-bold">{notif.title}</span>
                            </div>
                            <span className={`text-[8px] uppercase font-black px-1 rounded flex-shrink-0 ${
                              notif.severity === 'Critical' 
                                ? 'bg-[#FFEDED] text-rose-600 border border-rose-100' 
                                : notif.severity === 'Warning'
                                  ? 'bg-amber-50 text-amber-750 border border-amber-100'
                                  : 'bg-blue-50 text-blue-700 border border-blue-100'
                            }`}>
                              {notif.severity}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-550 mt-1 pl-3 leading-normal font-medium">{notif.description}</p>
                          
                          <div className="flex justify-between items-center text-[9px] text-slate-400 mt-2 pl-3">
                            <span className="font-extrabold text-[#0D9488]">{notif.type}</span>
                            <span>{notif.timestamp}</span>
                          </div>
                        </div>
                      ))}

                    {saasNotifications.filter(n => notifTypeFilter === 'ALL' || n.severity === notifTypeFilter).length === 0 && (
                      <div className="text-center py-8 text-slate-400 italic">No notifications in this filter tab.</div>
                    )}
                  </div>
                  
                  <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
                    <button
                      type="button"
                      onClick={() => { onTabChange('notifications'); setNotificationTrayOpen(false); }}
                      className="text-teal-600 hover:text-teal-700 font-bold block w-full text-[10px] cursor-pointer"
                    >
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Profile context */}
            <div className="relative">
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="flex items-center gap-2 hover:bg-slate-100 p-1 rounded-lg text-left"
                id="header-profile-menu"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-teal-400 border border-slate-800 font-bold flex items-center justify-center text-xs shadow-sm">
                  DG
                </div>
                <div className="hidden lg:block leading-none">
                  <span className="font-bold text-xs text-slate-800 block">Chef Supervisor</span>
                  <span className="text-[9px] text-slate-400 mt-0.5 font-medium block">{businessName}</span>
                </div>
                <ChevronDown size={12} className="text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50 text-xs font-semibold">
                  <button
                    onClick={() => { onTabChange('business-profile'); setProfileMenuOpen(false); }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 text-slate-700"
                  >
                    Business Profile Settings
                  </button>
                  <button
                    onClick={() => { onTabChange('help'); setProfileMenuOpen(false); }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-50 text-slate-700"
                  >
                    Help & Standard FAQs
                  </button>
                  <div className="border-t border-slate-100 my-1"></div>
                  <button
                    onClick={onLogout}
                    className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 font-bold"
                  >
                    Secure Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE AREA */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-7xl w-full mx-auto custom-scrollbar" id="workspace-viewport">
          {children}
        </main>

      </div>
    </div>
  );
}
