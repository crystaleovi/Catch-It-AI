import React, { useState } from 'react';
import { 
  Bell, 
  CheckCircle, 
  Check, 
  Trash2, 
  Filter, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  Clock, 
  SlidersHorizontal,
  LayoutDashboard,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { SaaSNotification, SaaSNotificationType } from '../types';

interface NotificationsCenterViewProps {
  notifications: SaaSNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearRead?: () => void;
  onNavigate: (tab: string) => void;
}

export default function NotificationsCenterView({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearRead,
  onNavigate
}: NotificationsCenterViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'Critical' | 'Warning' | 'Information'>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Unread counts
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const criticalUnreadCount = notifications.filter(n => !n.isRead && n.severity === 'Critical').length;
  const warningUnreadCount = notifications.filter(n => !n.isRead && n.severity === 'Warning').length;

  const handleToggleRead = (id: string) => {
    onMarkRead(id);
  };

  // Filter logic
  const filteredNotifications = notifications.filter(n => {
    const matchesSeverity = severityFilter === 'ALL' || n.severity === severityFilter;
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          n.type.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesType = true;
    if (typeFilter !== 'ALL') {
      if (typeFilter === 'Inventory') {
        matchesType = n.type === 'Inventory Mismatch' || n.type === 'Low Stock' || n.type === 'Excessive Waste';
      } else if (typeFilter === 'Recipes') {
        matchesType = n.type === 'Severe Recipe Variance';
      } else if (typeFilter === 'Supplier') {
        matchesType = n.type === 'Supplier Price Increase';
      } else if (typeFilter === 'Finance') {
        matchesType = n.type === 'Food Cost Increase';
      } else if (typeFilter === 'Information') {
        matchesType = n.type === 'Weekly Operational Summary' || n.type === 'Report Generated' || n.type === 'Recommendation Generated';
      }
    }

    return matchesSeverity && matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6" id="notifications-center-view">
      {/* Premium Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-600 mb-1">
            <Bell size={18} className="animate-bounce" />
            <span className="text-xs uppercase font-extrabold tracking-wider">Notifications</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Notifications</h2>
          <p className="text-xs text-slate-500 mt-1">
            Stay updated on inventory issues, supplier changes, recipe consistency checks, food cost alerts, and business recommendations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <CheckCircle size={14} className="text-slate-500" />
              <span>Mark All Read</span>
            </button>
          )}
          {onClearRead && notifications.some(n => n.isRead) && (
            <button
              type="button"
              onClick={onClearRead}
              className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-505 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <Trash2 size={13} className="text-slate-450" />
              <span>Clear Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Indicator Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-4.5 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-teal-400">Total Notifications</span>
            <h3 className="text-2xl font-black mt-1 text-slate-100">{notifications.length}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Recent operational alerts</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-teal-400">
            <Bell size={18} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">Urgent Actions Pending</span>
            <h3 className="text-2xl font-black mt-1 text-slate-800">{unreadCount}</h3>
            <p className="text-[10px] text-teal-600 font-bold mt-0.5">{unreadCount === 0 ? "Everything cleared" : "Requires check"}</p>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${unreadCount > 0 ? 'bg-teal-55/60 text-teal-600 border border-teal-100' : 'bg-slate-50 text-slate-405 border border-slate-150'}`}>
            <CheckCircle size={18} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-rose-500">Critical Alarms</span>
            <h3 className="text-2xl font-black mt-1 text-rose-600">{criticalUnreadCount}</h3>
            <p className="text-[10px] text-slate-450 mt-0.5">Immediate cost leaks</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 border border-rose-100 flex items-center justify-center">
            <AlertOctagon size={18} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-amber-600">Pending Warnings</span>
            <h3 className="text-2xl font-black mt-1 text-amber-600">{warningUnreadCount}</h3>
            <p className="text-[10px] text-slate-450 mt-0.5">Safety margin threshold warnings</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-550 border border-amber-100 flex items-center justify-center text-amber-600">
            <AlertTriangle size={18} />
          </div>
        </div>
      </div>

      {/* Main Grid: Filters & Search Left + Notification Feed Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filtering & Controllers sidebar (Span 4) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <SlidersHorizontal size={14} className="text-slate-500" />
              <h3 className="text-xs uppercase font-extrabold text-slate-705 tracking-wider">Feed Filters</h3>
            </div>

            {/* Keyword Search */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase text-slate-400 block">Search Feed</label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by keyword..."
                className="w-full px-3 py-2 text-xs border border-slate-200 focus:border-teal-500 rounded-xl bg-slate-50 focus:bg-white outline-none transition-all placeholder:text-slate-400 text-slate-800"
              />
            </div>

            {/* Severity filtering */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 block">Severity</label>
              <div className="flex flex-col gap-1">
                {(['ALL', 'Critical', 'Warning', 'Information'] as const).map((sev) => {
                  const count = sev === 'ALL' 
                    ? notifications.length 
                    : notifications.filter(n => n.severity === sev).length;

                  return (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverityFilter(sev)}
                      className={`flex justify-between items-center px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        severityFilter === sev 
                          ? sev === 'Critical' 
                            ? 'bg-rose-600 text-white shadow-2xs'
                            : sev === 'Warning'
                              ? 'bg-amber-500 text-white shadow-2xs'
                              : sev === 'Information'
                                ? 'bg-blue-600 text-white shadow-2xs'
                                : 'bg-slate-800 text-white'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span>
                        {sev === 'ALL' && "All Severities"}
                        {sev === 'Critical' && "🔴 Critical Alarms"}
                        {sev === 'Warning' && "🟡 Warnings"}
                        {sev === 'Information' && "🔵 System Information"}
                      </span>
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                        severityFilter === sev 
                          ? 'bg-white/20 text-white' 
                          : 'bg-slate-200 text-slate-655'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Categories filtering */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 block">Source Domain Filter</label>
              <div className="flex flex-col gap-1">
                {[
                  { id: 'ALL', label: 'All Domains' },
                  { id: 'Inventory', label: '📦 Inventory & Waste' },
                  { id: 'Recipes', label: '🍵 Formula & Recipes' },
                  { id: 'Supplier', label: '🤝 Suppliers Price Shifts' },
                  { id: 'Finance', label: '📈 Food Cost & Margins' },
                  { id: 'Information', label: 'ℹ️ Summaries & Generative AI' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTypeFilter(item.id)}
                    className={`flex justify-between items-center px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      typeFilter === item.id 
                        ? 'bg-teal-50 text-teal-800 border-l-4 border-teal-600' 
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4.5 space-y-3">
            <div className="flex items-center gap-1.5 text-slate-600">
              <ShieldAlert size={14} className="text-teal-600" />
              <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-600">Notification Preferences</h4>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
              Stay updated on inventory issues, supplier changes, recipe consistency checks, food cost alerts, and business recommendations to protect your profit margins.
            </p>
          </div>
        </div>

        {/* Notifications feed list (Span 8) */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
            {/* List Header */}
            <div className="px-5 py-4 bg-slate-50/70 border-b border-slate-100 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase text-slate-500 tracking-wider">Operations Live Feed</span>
                <span className="bg-teal-600/10 text-teal-700 text-[10px] font-black px-2.5 py-0.5 rounded-full">
                  {filteredNotifications.length} Events Listed
                </span>
              </div>
              <span className="text-[10px] font-medium text-slate-450 italic">
                {unreadCount} unread system notifications
              </span>
            </div>

            {/* List Body */}
            <div className="divide-y divide-slate-100">
              {filteredNotifications.map((notif) => {
                const getSeverityStyles = (severity: string) => {
                  switch (severity) {
                    case 'Critical':
                      return {
                        bg: 'bg-rose-50 border-rose-100 text-rose-700',
                        badge: 'bg-rose-550',
                        badgeText: 'bg-rose-50 text-rose-600 border border-rose-100',
                        icon: <AlertOctagon size={16} className="text-rose-600" />
                      };
                    case 'Warning':
                      return {
                        bg: 'bg-amber-50/70 border-amber-100 text-amber-800',
                        badge: 'bg-amber-500',
                        badgeText: 'bg-amber-50 text-amber-700 border border-amber-100',
                        icon: <AlertTriangle size={16} className="text-amber-500" />
                      };
                    default:
                      return {
                        bg: 'bg-blue-50/80 border-blue-100 text-blue-800',
                        badge: 'bg-blue-500',
                        badgeText: 'bg-blue-50 text-blue-700 border border-blue-100',
                        icon: <Info size={16} className="text-blue-600" />
                      };
                  }
                };

                const styles = getSeverityStyles(notif.severity);

                return (
                  <div
                    key={notif.id}
                    className={`p-5 transition-all flex gap-4 items-start ${
                      notif.isRead 
                        ? 'hover:bg-slate-55/40 bg-white' 
                        : 'bg-teal-50/15 hover:bg-teal-50/25 border-l-4 border-teal-600'
                    }`}
                  >
                    {/* Event Status circle / icon indicator */}
                    <div className="flex-shrink-0 mt-0.5 relative">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-150 flex items-center justify-center shadow-3xs">
                        {styles.icon}
                      </div>
                      {!notif.isRead && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-teal-600 rounded-full border border-white animate-ping"></span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] uppercase font-extrabold px-2 py-0.5 rounded ${styles.badgeText}`}>
                            {notif.severity}
                          </span>
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-wide">
                            {notif.type}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10.5px] text-slate-450 font-medium">
                          <Clock size={11} />
                          <span>{notif.timestamp}</span>
                        </div>
                      </div>

                      <div>
                        <h4 className={`text-sm font-bold text-slate-900 leading-snug ${notif.isRead ? '' : 'font-extrabold text-[#0D9488]'}`}>
                          {notif.title}
                        </h4>
                        <p className="text-[11.5px] text-slate-550 leading-relaxed font-medium mt-1">
                          {notif.description}
                        </p>
                      </div>

                      {/* Direct SaaS Action shortcuts to help owner remediate */}
                      <div className="pt-2.5 flex items-center justify-between border-t border-slate-50 flex-wrap gap-2">
                        <div className="flex items-center gap-2 text-[10.5px]">
                          {!notif.isRead ? (
                            <button
                              type="button"
                              onClick={() => handleToggleRead(notif.id)}
                              className="text-teal-600 hover:text-teal-700 font-extrabold flex items-center gap-1 cursor-pointer"
                            >
                              <Check size={12} />
                              <span>Mark Read</span>
                            </button>
                          ) : (
                            <span className="text-slate-450 flex items-center gap-1 font-bold">
                              <CheckCircle size={12} className="text-slate-400" />
                              <span>Read</span>
                            </span>
                          )}
                        </div>

                        {/* Domain-specific Remediation Redirect shortcuts */}
                        <button
                          type="button"
                          onClick={() => {
                            if (notif.type.includes('Recipe') || notif.type.includes('Variance')) {
                              onNavigate('recipes');
                            } else if (notif.type.includes('Supplier')) {
                              onNavigate('suppliers');
                            } else if (notif.type.includes('Inventory') || notif.type.includes('Stock') || notif.type.includes('Waste')) {
                              onNavigate('inventory');
                            } else if (notif.type.includes('Food Cost')) {
                              onNavigate('health-score');
                            } else {
                              onNavigate('alerts'); // Fallback alarms console
                            }
                          }}
                          className="text-[10.5px] font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer bg-slate-50 hover:bg-slate-100 rounded-lg px-2.5 py-1"
                        >
                          <span>Execute Remediation Plan</span>
                          <ArrowRight size={11} className="text-slate-400" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredNotifications.length === 0 && (
                <div className="text-center py-16 px-6 space-y-3.5">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 border border-slate-150 mx-auto">
                    <Bell size={24} />
                  </div>
                  <h3 className="font-bold text-slate-700 text-sm">Clear Workspace Notification Stream</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    No active notifications correspond to your current filter settings. All systems are performing within parameters!
                  </p>
                  <button
                    type="button"
                    onClick={() => { setSeverityFilter('ALL'); setTypeFilter('ALL'); setSearchQuery(''); }}
                    className="text-xs font-bold text-teal-600 hover:text-teal-700 underline cursor-pointer"
                  >
                    Reset all category filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
