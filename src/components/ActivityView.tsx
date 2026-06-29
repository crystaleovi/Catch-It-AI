import React from 'react';
import { History, ShieldCheck, Clock, Terminal } from 'lucide-react';
import { ActivityLog } from '../types';

interface ActivityViewProps {
  logs: ActivityLog[];
}

export default function ActivityView({ logs }: ActivityViewProps) {
  return (
    <div className="space-y-6" id="activity-view">
      
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
          Platform Audit Trail & Operations Log
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          Historical record of user transactions, alert triggers, and profile adjustments.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
            <Terminal size={14} className="text-teal-650" /> System Activity Ledger
          </h3>
          <span className="text-2xs text-slate-400 font-bold font-mono">Immutable audit records</span>
        </div>

        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs bg-white">
            <thead className="bg-slate-50 text-slate-400 uppercase font-bold">
              <tr>
                <th className="p-3">Reference ID</th>
                <th className="p-3">Audit Category</th>
                <th className="p-3">Event Narrative</th>
                <th className="p-3 text-right">Activity Timestamp</th>
                <th className="p-3 text-center">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y font-semibold text-slate-700">
              {logs.slice().reverse().map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-400 font-mono">#{log.id}</td>
                  <td className="p-3">
                    <span className="bg-slate-100 border text-slate-550 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                      {log.category}
                    </span>
                  </td>
                  <td className="p-3 text-slate-800 leading-relaxed text-[11px] max-w-sm truncate">{log.description}</td>
                  <td className="p-3 text-right text-slate-450 font-mono">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="p-3 text-center flex items-center justify-center">
                    <span className="bg-emerald-50 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded border border-emerald-150 flex items-center gap-0.5">
                      <ShieldCheck size={10} /> {log.operator}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
