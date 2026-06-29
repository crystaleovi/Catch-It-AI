import React, { useState } from 'react';
import { HelpCircle, FileText, CheckCircle, Ticket, ArrowRight, MessageSquare, Eye } from 'lucide-react';
import { SupportTicket } from '../types';

interface HelpViewProps {
  tickets: SupportTicket[];
  onSubmitTicket: (ticket: Omit<SupportTicket, 'id' | 'date' | 'status'>) => void;
  onStartTour?: () => void;
}

export default function HelpView({ tickets, onSubmitTicket, onStartTour }: HelpViewProps) {
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [sucText, setSucText] = useState(false);

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMsg) return;
    
    onSubmitTicket({
      subject: ticketSubject,
      message: ticketMsg
    });

    setTicketSubject('');
    setTicketMsg('');
    setSucText(true);
    setTimeout(() => setSucText(false), 4000);
  };

  const faqs = [
    {
      q: "How does the system find ingredient losses or over-portioning?",
      a: "Catch-It AI compares actual stock counts with standard recipe portions. If staff are using more than needed, the system calculates the exact cost differences to help you guide your team."
    },
    {
      q: "How do supplier price checks work?",
      a: "When you update supplier price items under Supplier Pricing, the system tracks any increases. If supplier rates rise, a pricing alert warns you so you can review drink prices or negotiate contracts early."
    },
    {
      q: "Is my business data secure?",
      a: "Yes! All your café records and costs are handled securely. Your personal business numbers are private and protected with server-level safety."
    }
  ];

  return (
    <div className="space-y-6" id="help-view">
      
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight" style={{ fontFamily: 'Arial, sans-serif' }}>
          Operator Helpdesk & FAQs
        </h1>
        <p className="text-slate-500 text-xs mt-1">
          Review standard operating procedures or file a support ticket with the Catch-It team.
        </p>
      </div>

      {sucText && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-950 p-4 rounded-xl text-xs flex items-center gap-2.5">
          <CheckCircle className="text-emerald-650" size={16} />
          <span className="font-bold">Ticket Submitted: Support desk will verify within 4 working hours.</span>
        </div>
      )}

      {onStartTour && (
        <div className="bg-[#0F172A] border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-white shadow-xl">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-teal-300 uppercase tracking-widest flex items-center gap-1.5">
              <Eye size={14} className="text-teal-400 animate-pulse" />
              <span>Interactive Operations Walkthrough</span>
            </h3>
            <p className="text-xs text-slate-300 font-semibold leading-relaxed">
              Need a secondary overview? Initiate the interactive spotlight tutorial layout to inspect KPIs, alarms, and POS terminals.
            </p>
          </div>
          <button
            onClick={onStartTour}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-505 active:scale-97 text-[10.5px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer whitespace-nowrap shadow-md hover:shadow-lg"
          >
            Launch Tour &rarr;
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* FAQs list on the left (7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
              <HelpCircle size={14} className="text-teal-605" /> Frequently Asked Questions
            </h3>

            <div className="space-y-4 leading-normal text-xs font-semibold">
              {faqs.map((f, idx) => (
                <div key={idx} className="bg-slate-50 p-3.5 border rounded-xl space-y-1.5">
                  <h4 className="text-slate-900 font-extrabold">{f.q}</h4>
                  <p className="text-slate-600 font-medium">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Ticket Submission on the right (5 columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-4 shadow-sm">
            <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
              <Ticket size={14} className="text-teal-605" /> Submit Technician Ticket
            </h3>

            <form onSubmit={handleTicketSubmit} className="space-y-3 font-semibold text-xs leading-normal">
              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Issue Subject / Incident ID</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weigh scale synchronization failure"
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 uppercase mb-1 font-bold">Comprehensive Issue Narrative</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Input explanation of what support is required, include item names where appropriate..."
                  value={ticketMsg}
                  onChange={(e) => setTicketMsg(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:border-teal-500 outline-none font-medium"
                ></textarea>
              </div>

              <button
                type="submit"
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-1 shadow-sm cursor-pointer"
              >
                Submit Incident Desk <ArrowRight size={13} />
              </button>
            </form>
          </div>

          {/* List historical filed tickets */}
          <div className="bg-white p-5 border border-slate-200 rounded-xl space-y-3 shadow-xs">
            <h4 className="font-black text-2xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <MessageSquare size={12} /> Filed tickets list ({tickets.length})
            </h4>

            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {tickets.map((tk) => (
                <div key={tk.id} className="p-2.5 border rounded-lg text-2xs font-semibold flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h5 className="font-bold text-slate-900">{tk.subject}</h5>
                    <span className="text-[10px] text-slate-400 mt-1 block">Date filed: {tk.date}</span>
                  </div>
                  <span className="bg-amber-50 text-amber-700 font-bold px-1.5 py-0.2 rounded border border-amber-200 uppercase tracking-widest text-[9px]">
                    {tk.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
