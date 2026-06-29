import React, { useState } from 'react';
import {
  AlertTriangle,
  FileText,
  User,
  Clock,
  Sparkles,
  ChevronRight,
  UserX,
  MessageSquare,
  CheckCircle,
  HelpCircle,
  AlertOctagon,
  X,
  Trash2,
  ListFilter
} from 'lucide-react';
import { Alert, AlertStatus, AlertSeverity } from '../types';

interface AlertsViewProps {
  alerts: Alert[];
  onResolveAlert: (id: string, notes?: string) => void;
  onAddAlertNote: (id: string, note: string) => void;
}

export default function AlertsView({
  alerts,
  onResolveAlert,
  onAddAlertNote
}: AlertsViewProps) {
  const [activeAlertId, setActiveAlertId] = useState<string>(alerts[0]?.id || '');
  const [filterStatus, setFilterStatus] = useState<'All' | 'Open' | 'In Progress' | 'Resolved'>('All');
  
  // Custom note entry field state
  const [noteText, setNoteText] = useState('');

  const activeAlert = alerts.find(a => a.id === activeAlertId);

  // Filter lists
  const filteredAlerts = alerts.filter(a => {
    if (filterStatus === 'All') return true;
    return a.status === filterStatus;
  });

  const handlePostNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText || !activeAlertId) return;
    onAddAlertNote(activeAlertId, noteText);
    setNoteText('');
  };

  const handleResolveAction = () => {
    if (!activeAlertId) return;
    onResolveAlert(activeAlertId, 'Marked resolved by Chef Supervisor via diagnostic portal.');
  };

  return (
    <div className="space-y-6" id="alerts-view">
      
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
          Operational Threat & Cost Creep Console
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          Heuristic checks parsing ingredient inventory records, expected recipe portions, and raw supplier invoice pricing.
        </p>
      </div>

      {/* FILTER BAR ROW */}
      <div className="bg-white p-3.5 border border-slate-200 rounded-xl flex items-center justify-between gap-4 flex-wrap shadow-2xs">
        <div className="flex items-center gap-2">
          <ListFilter size={14} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status:</span>
          <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
            {(['All', 'Open', 'In Progress', 'Resolved'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                  filterStatus === st 
                    ? 'bg-teal-600 text-white shadow-xs' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <span className="text-[10px] bg-slate-100 border text-slate-500 px-2 py-0.5 rounded font-mono font-bold">
          {filteredAlerts.length} total incidents listed
        </span>
      </div>

      {/* TWO COLUMN INCIDENT PANELS */}
      <div className="grid lg:grid-cols-12 gap-5" id="alerts-split-panel">
        
        {/* Left: Incident list (5 columns) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 max-h-[600px] overflow-y-auto divide-y divide-slate-100 shadow-xs custom-scrollbar">
          {filteredAlerts.map((alert) => {
            const isActive = alert.id === activeAlertId;
            return (
              <div
                key={alert.id}
                onClick={() => setActiveAlertId(alert.id)}
                className={`p-4 cursor-pointer align-top flex gap-3 transition-colors ${
                  isActive ? 'bg-teal-50/50 border-l-4 border-teal-500' : 'hover:bg-slate-50/30'
                }`}
              >
                <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                  alert.severity === 'Critical' 
                    ? 'bg-red-50 text-red-650' 
                    : alert.severity === 'Warning'
                    ? 'bg-amber-50 text-amber-650'
                    : 'bg-blue-50 text-blue-650'
                }`}>
                  <AlertOctagon size={18} />
                </div>

                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex justify-between items-center text-2xs font-bold">
                    <span className="text-slate-400 font-mono">ID: #{alert.id}</span>
                    <span className={`px-1.5 py-0.2 rounded font-black uppercase tracking-wider ${
                      alert.status === 'Open'
                        ? 'bg-red-50 text-red-700'
                        : alert.status === 'In Progress'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {alert.status}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 truncate leading-snug">{alert.title}</h3>
                  <p className="text-[10.5px] text-slate-450 line-clamp-2 leading-relaxed">{alert.description}</p>
                </div>
              </div>
            );
          })}
          {filteredAlerts.length === 0 && (
            <div className="p-12 text-center text-slate-450 italic text-xs">
              No reported incidents match this filter. Excellent operation control!
            </div>
          )}
        </div>

        {/* Right: Focused Incident Audit Room (7 columns) */}
        <div className="lg:col-span-7">
          {activeAlert ? (
            <div className="bg-white border text-xs border-slate-200 rounded-xl p-5 space-y-6 shadow-xs leading-normal" id="alert-details-card">
              
              {/* Header */}
              <div className="border-b pb-4 flex justify-between items-start gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border ${
                      activeAlert.severity === 'Critical'
                        ? 'bg-red-50 text-red-750 border-red-200 animate-pulse'
                        : 'bg-amber-50 text-amber-750 border-amber-250'
                    }`}>
                      {activeAlert.severity} Status
                    </span>
                    <span className="text-slate-400 font-mono">Incident Type: {activeAlert.type}</span>
                  </div>
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight">{activeAlert.title}</h2>
                  <div className="flex items-center gap-1 text-[10.5px] text-slate-400 font-mono font-medium">
                    <Clock size={12} /> {new Date(activeAlert.date).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {activeAlert.status !== 'Resolved' ? (
                    <button
                      onClick={handleResolveAction}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3.5 rounded-lg flex items-center gap-1 shadow-xs cursor-pointer animate-pulse"
                      id="btn-resolve-alert-action"
                    >
                      <CheckCircle size={14} /> Resolve Leak
                    </button>
                  ) : (
                    <div className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-250 font-bold rounded-lg flex items-center gap-1">
                      <CheckCircle size={14} /> Resolving Logged
                    </div>
                  )}
                </div>
              </div>

              {/* Heuristic Description */}
              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-widest text-[10px]">Heuristic Finding Details</h3>
                <p className="text-slate-650 leading-relaxed text-xs">{activeAlert.description}</p>
              </div>

              {/* HEURISTIC DIAGNOSTIC ROOT CAUSE & RECOMMENDATION CARDS */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-3.5 bg-rose-50/40 border border-rose-100 rounded-xl space-y-1.5 leading-snug">
                  <h4 className="font-bold text-rose-800 flex items-center gap-1"><X size={14} /> Probable Root Cause</h4>
                  <p className="text-[11px] text-rose-950 font-medium">{activeAlert.rootCause}</p>
                </div>

                <div className="p-3.5 bg-teal-50/40 border border-teal-100 rounded-xl space-y-1.5 leading-snug">
                  <h4 className="font-bold text-teal-800 flex items-center gap-1"><Sparkles size={14} /> AI Remediation Guide</h4>
                  <p className="text-[11px] text-teal-950 font-medium">{activeAlert.recommendation}</p>
                </div>
              </div>

              {/* RESOLUTION ACTIONS / USER NOTE STREAM */}
              <div className="border-t pt-5 space-y-4">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-widest text-[10px] flex items-center gap-1">
                  <MessageSquare size={14} fill="currentColor" fillOpacity="0.1" /> Operator Verification Notes ({activeAlert.notes.length})
                </h3>

                {/* List exist notes */}
                <div className="space-y-2.5">
                  {activeAlert.notes.map((note, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border rounded-xl flex gap-3 text-2xs text-slate-600 items-start leading-normal">
                      <div className="w-5 h-5 rounded-full bg-slate-900 border text-teal-400 font-bold flex items-center justify-center font-mono">
                        OP
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-800">Chef Supervisor</div>
                        <p className="text-slate-700">{note}</p>
                      </div>
                    </div>
                  ))}
                  {activeAlert.notes.length === 0 && (
                    <div className="text-center py-4 bg-slate-50 border border-dashed rounded-xl text-slate-400 italic">
                      No operational logs pinned. Write notes below to document remediation tasks.
                    </div>
                  )}
                </div>

                {/* Send Note Form */}
                <form onSubmit={handlePostNoteSubmit} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Input updates (e.g. checked scales, retrained staff)..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:border-teal-500 font-medium"
                  />
                  <button
                    type="submit"
                    className="bg-slate-900 hover:bg-slate-850 text-white font-bold py-2 px-4 rounded-lg cursor-pointer"
                  >
                    Post Note
                  </button>
                </form>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dashed border-slate-300 p-20 text-center text-slate-400 italic text-xs">
              Select an operational issue on the left to load the resolution room.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
