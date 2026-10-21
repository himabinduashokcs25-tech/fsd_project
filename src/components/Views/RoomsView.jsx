import React from 'react';
import RoomComparison from '../RoomComparison';
import { Building2, ShieldCheck, ThermometerSnowflake, Power, AlertTriangle } from 'lucide-react';

export default function RoomsView({ rooms }) {
  const totalMonitoredKw = rooms.reduce((sum, r) => sum + r.currentLoadKw, 0).toFixed(1);
  const vacantRoomsWithLoad = rooms.filter(r => r.occupancy.toLowerCase().includes('vacant') && r.currentLoadKw > 2.0);

  return (
    <div className="space-y-6">
      {/* Rooms Overview Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Monitored Facilities</p>
            <h4 className="text-xl font-extrabold text-white">{rooms.length} Active Rooms/Labs</h4>
            <p className="text-[11px] text-emerald-400 font-mono mt-0.5">100% Sub-metered</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
            <Power className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Instantaneous Campus Load</p>
            <h4 className="text-xl font-extrabold text-white">{totalMonitoredKw} kW</h4>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">Peak cap: 45.0 kW</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Vacant Rooms with Load &gt; 2kW</p>
            <h4 className="text-xl font-extrabold text-rose-400">{vacantRoomsWithLoad.length} Facilities</h4>
            <p className="text-[11px] text-rose-300/80 mt-0.5">High potential waste</p>
          </div>
        </div>
      </div>

      {/* Main Room Comparison Component */}
      <RoomComparison rooms={rooms} />
    </div>
  );
}
