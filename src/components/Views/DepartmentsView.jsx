import React from 'react';
import DepartmentLeaderboard from '../DepartmentLeaderboard';
import { Trophy, Award, Zap, Users, ShieldCheck } from 'lucide-react';

export default function DepartmentsView({ departments }) {
  return (
    <div className="space-y-6">
      {/* College Policy Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 border border-emerald-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Green Campus Initiative 2026-27
          </span>
          <h3 className="text-lg font-bold text-white mt-1.5">
            Inter-Department Energy Waste Reduction Challenge
          </h3>
          <p className="text-xs text-slate-300 max-w-2xl mt-0.5">
            Departments achieving &gt;15% waste reduction qualify for college green lab modernization grants and priority solar rooftop allocation.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-xs flex-shrink-0">
          <div>
            <span className="text-slate-400 block text-[11px]">Leading Dept:</span>
            <span className="font-bold text-amber-300">EEE (+24.5%)</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <span className="text-slate-400 block text-[11px]">Monitored Labs:</span>
            <span className="font-bold text-white">72 Facilities</span>
          </div>
        </div>
      </div>

      {/* Main Leaderboard */}
      <DepartmentLeaderboard departments={departments} />
    </div>
  );
}
