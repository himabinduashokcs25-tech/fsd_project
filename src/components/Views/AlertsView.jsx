import React, { useState } from 'react';
import WasteAlertsPanel from '../WasteAlertsPanel';
import { ShieldAlert, Zap, Coins, CheckCircle2, Flame } from 'lucide-react';

export default function AlertsView({ alerts, onResolveAlert, onNotifyDepartment }) {
  const [severityFilter, setSeverityFilter] = useState('All');

  const filteredAlerts = alerts.filter(a => {
    if (severityFilter === 'All') return true;
    if (severityFilter === 'Resolved') return a.status === 'Resolved';
    return a.severity === severityFilter;
  });

  const totalWastedKwh = alerts
    .filter(a => a.status !== 'Resolved')
    .reduce((sum, a) => sum + a.wastedKwh, 0)
    .toFixed(1);

  return (
    <div className="space-y-6">
      {/* Waste Forensics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-rose-500/20 flex items-center justify-center text-rose-400 font-bold">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-rose-300 font-medium">Unresolved Waste Draw</p>
            <h4 className="text-2xl font-extrabold text-white">{totalWastedKwh} kWh</h4>
            <p className="text-[11px] text-rose-300/80 mt-0.5">Estimated ₹{(totalWastedKwh * 8.5).toFixed(0)} direct loss</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-amber-300 font-medium">Priority 1 (Critical)</p>
            <h4 className="text-2xl font-extrabold text-white">
              {alerts.filter(a => a.severity === 'Critical' && a.status !== 'Resolved').length} Incidents
            </h4>
            <p className="text-[11px] text-amber-300/80 mt-0.5">Overnight HVAC runs</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-emerald-300 font-medium">Resolved This Cycle</p>
            <h4 className="text-2xl font-extrabold text-white">
              {alerts.filter(a => a.status === 'Resolved').length} Mitigated
            </h4>
            <p className="text-[11px] text-emerald-400 mt-0.5">+14.2 kWh recovered</p>
          </div>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="flex items-center gap-2 bg-slate-900/80 p-2 rounded-xl border border-slate-800 text-xs overflow-x-auto">
        <span className="text-slate-400 font-semibold px-2">Filter Severity:</span>
        {['All', 'Critical', 'High', 'Medium', 'Resolved'].map(sev => (
          <button
            key={sev}
            onClick={() => setSeverityFilter(sev)}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              severityFilter === sev 
                ? 'bg-emerald-500 text-slate-950 font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {sev}
          </button>
        ))}
      </div>

      {/* Full Alerts Panel */}
      <WasteAlertsPanel 
        alerts={filteredAlerts} 
        onResolveAlert={onResolveAlert}
        onNotifyDepartment={onNotifyDepartment}
      />
    </div>
  );
}
