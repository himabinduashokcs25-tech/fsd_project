import React, { useState } from 'react';
import { 
  Trophy, 
  Medal, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Award, 
  CheckCircle, 
  Sparkles, 
  AlertCircle,
  Building
} from 'lucide-react';

export default function DepartmentLeaderboard({ departments }) {
  const [filter, setFilter] = useState('all');

  const filtered = departments.filter(d => {
    if (filter === 'top') return d.rank <= 3;
    if (filter === 'attention') return d.rank > 3;
    return true;
  });

  const getRankBadge = (rank) => {
    switch (rank) {
      case 1:
        return {
          icon: Trophy,
          bg: 'bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-lg shadow-amber-400/10',
          badgeText: '#1 Champion'
        };
      case 2:
        return {
          icon: Medal,
          bg: 'bg-slate-300/20 text-slate-200 border-slate-300/40',
          badgeText: '#2 Silver'
        };
      case 3:
        return {
          icon: Medal,
          bg: 'bg-amber-700/20 text-amber-500 border-amber-600/40',
          badgeText: '#3 Bronze'
        };
      default:
        return {
          icon: Award,
          bg: 'bg-slate-800 text-slate-400 border-slate-700',
          badgeText: `#${rank}`
        };
    }
  };

  const getTierBadge = (tier) => {
    switch (tier) {
      case 'Eco Champion':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'Gold Conserver':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      case 'Silver Saver':
        return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
      case 'Needs Optimization':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'Action Required':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 shadow-xl shadow-black/20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center text-amber-400 border border-amber-400/20">
              <Trophy className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Department Energy-Saving Leaderboard
              </h3>
              <p className="text-xs text-slate-400">
                Monthly efficiency scores incentivizing inter-department waste curtailment
              </p>
            </div>
          </div>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'all' 
                ? 'bg-emerald-500 text-slate-950 font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Departments
          </button>
          <button
            onClick={() => setFilter('top')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'top' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Top Savers
          </button>
          <button
            onClick={() => setFilter('attention')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'attention' 
                ? 'bg-rose-500 text-white font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Needs Action
          </button>
        </div>
      </div>

      {/* Leaderboard Table / Cards */}
      <div className="divide-y divide-slate-800/80 mt-2">
        {filtered.map((dept) => {
          const rankInfo = getRankBadge(dept.rank);
          const RankIcon = rankInfo.icon;

          return (
            <div 
              key={dept.rank}
              className="py-4 hover:bg-slate-800/20 px-2 rounded-xl transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                {/* Left: Rank & Name */}
                <div className="flex items-center space-x-3.5 min-w-[280px]">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border font-bold text-sm ${rankInfo.bg}`}>
                    {dept.rank <= 3 ? (
                      <RankIcon className="w-5 h-5 stroke-[2.2]" />
                    ) : (
                      <span>#{dept.rank}</span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">
                        {dept.department}
                      </h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase border ${getTierBadge(dept.tier)}`}>
                        {dept.tier}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {dept.head} • <span className="text-slate-300 font-mono">{dept.roomsCount} Labs/Rooms</span>
                    </p>
                  </div>
                </div>

                {/* Middle: Energy Saved & Efficiency */}
                <div className="flex items-center gap-6">
                  {/* Energy Saved % */}
                  <div>
                    <span className="text-[11px] text-slate-400 block">Reduction %</span>
                    <span className="text-sm font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      +{dept.energySavedPercent}%
                    </span>
                  </div>

                  {/* Monthly Consumption */}
                  <div>
                    <span className="text-[11px] text-slate-400 block">Month Total</span>
                    <span className="text-sm font-bold text-slate-200 mt-0.5 font-mono">
                      {dept.monthlyConsumptionKwh.toLocaleString()} kWh
                    </span>
                  </div>

                  {/* Efficiency Score */}
                  <div>
                    <span className="text-[11px] text-slate-400 block">Audit Score</span>
                    <span className="text-sm font-extrabold text-cyan-300 mt-0.5 font-mono">
                      {dept.efficiencyScore}
                    </span>
                  </div>
                </div>

                {/* Right: Progress bar & status */}
                <div className="min-w-[180px] max-w-xs">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>Target Compliance</span>
                    <span className="text-slate-200 font-bold">{dept.efficiencyScore}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        dept.rank <= 2 
                          ? 'bg-gradient-to-r from-teal-500 to-emerald-400' 
                          : dept.rank === 3 
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400' 
                          : 'bg-gradient-to-r from-amber-500 to-rose-400'
                      }`}
                      style={{ width: `${parseInt(dept.efficiencyScore)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Best Practice Note */}
              <div className="mt-2.5 ml-14 text-xs text-slate-400 bg-slate-950/40 p-2 rounded-lg border border-slate-800/80 flex items-start gap-2">
                {dept.rank <= 3 ? (
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 mt-0.5 flex-shrink-0" />
                )}
                <span>
                  <strong className="text-slate-300">Initiative / Observation:</strong> {dept.keyAction}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
