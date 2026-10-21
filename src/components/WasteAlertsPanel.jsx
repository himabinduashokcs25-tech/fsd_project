import React from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Send, 
  Clock, 
  Coins, 
  Zap, 
  ArrowRight,
  Info,
  Sparkles
} from 'lucide-react';

export default function WasteAlertsPanel({ alerts, onResolveAlert, onNotifyDepartment }) {
  const getSeverityStyle = (severity) => {
    switch (severity) {
      case 'Critical':
        return {
          badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
          border: 'border-rose-500/30 hover:border-rose-500/50',
          accent: 'text-rose-400',
          bgGlow: 'from-rose-500/10 to-transparent'
        };
      case 'High':
        return {
          badge: 'bg-orange-500/20 text-orange-400 border-orange-500/40',
          border: 'border-orange-500/30 hover:border-orange-500/50',
          accent: 'text-orange-400',
          bgGlow: 'from-orange-500/10 to-transparent'
        };
      case 'Medium':
        return {
          badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          border: 'border-amber-500/30 hover:border-amber-500/50',
          accent: 'text-amber-400',
          bgGlow: 'from-amber-500/10 to-transparent'
        };
      default:
        return {
          badge: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
          border: 'border-blue-500/30 hover:border-blue-500/50',
          accent: 'text-blue-400',
          bgGlow: 'from-blue-500/10 to-transparent'
        };
    }
  };

  const activeAlerts = alerts.filter(a => a.status !== 'Resolved');

  return (
    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 shadow-xl shadow-black/20">
      {/* Panel Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
              <ShieldAlert className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Possible Energy-Waste Alerts & Root Causes
              </h3>
              <p className="text-xs text-slate-400">
                Rule-based & AI Anomaly Detection running across campus sub-meters
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
            {activeAlerts.length} Active Incidents
          </span>
        </div>
      </div>

      {/* Alerts Grid / List */}
      <div className="space-y-3.5 mt-4">
        {alerts.map((alert) => {
          const style = getSeverityStyle(alert.severity);
          const isResolved = alert.status === 'Resolved';

          return (
            <div
              key={alert.id}
              className={`
                relative overflow-hidden rounded-xl border p-4 transition-all duration-200
                ${isResolved 
                  ? 'bg-slate-900/40 border-slate-800 opacity-60' 
                  : `bg-gradient-to-r ${style.bgGlow} bg-slate-900/80 ${style.border}`
                }
              `}
            >
              {/* Header inside card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-md border ${style.badge}`}>
                    {alert.severity} Severity
                  </span>
                  <h4 className={`text-sm font-bold ${isResolved ? 'text-slate-400 line-through' : 'text-white'}`}>
                    {alert.title}
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    [{alert.id}]
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {alert.time}
                  </span>

                  {isResolved ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold text-[11px] flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Resolved
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-medium text-[11px]">
                      {alert.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Location pill */}
              <p className="text-xs text-slate-300 mb-2">
                <strong className="text-slate-400 font-normal">Location:</strong> {alert.location} • <span className="text-emerald-400">{alert.department}</span>
              </p>

              {/* Waste Impact Box */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 my-2.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Wasted Energy:</span>
                  <span className="font-bold text-rose-400 flex items-center gap-1 mt-0.5">
                    <Zap className="w-3 h-3" /> {alert.wastedKwh} kWh
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Avoidable Loss:</span>
                  <span className="font-bold text-amber-400 flex items-center gap-1 mt-0.5">
                    <Coins className="w-3 h-3" /> {alert.estimatedCost}
                  </span>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-slate-400 block text-[11px]">Detection Engine:</span>
                  <span className="text-slate-300 font-medium text-[11px]">
                    Telemetry Baseline Deviation
                  </span>
                </div>
              </div>

              {/* Root Cause Explanation */}
              <div className="mt-2 text-xs">
                <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider block mb-1 flex items-center gap-1">
                  <Info className="w-3 h-3 text-sky-400" />
                  Root Cause Explanation:
                </span>
                <p className="text-slate-300 leading-relaxed bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
                  {alert.rootCause}
                </p>
              </div>

              {/* Suggested Action & Buttons */}
              <div className="mt-3 pt-3 border-t border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-slate-400 text-[11px] leading-tight">
                  <strong className="text-emerald-400">Recommendation:</strong> {alert.suggestedAction}
                </div>

                {!isResolved && (
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                    <button
                      onClick={() => onNotifyDepartment(alert.id, alert.department)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-medium text-xs flex items-center gap-1 transition-colors"
                      title="Dispatch automated alert to Department Head"
                    >
                      <Send className="w-3 h-3 text-sky-400" />
                      Notify Dept
                    </button>

                    <button
                      onClick={() => onResolveAlert(alert.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center gap-1 transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
