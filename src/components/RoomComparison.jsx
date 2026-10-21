import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  Zap, 
  AlertCircle, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  Flame, 
  Filter,
  ArrowUpDown
} from 'lucide-react';

export default function RoomComparison({ rooms }) {
  const [filter, setFilter] = useState('all'); // 'all', 'high-waste', 'vacant-active'
  const [expandedRoom, setExpandedRoom] = useState('R-101'); // default expanded

  const filteredRooms = rooms.filter(room => {
    if (filter === 'high-waste') return room.wasteRisk === 'High';
    if (filter === 'vacant-active') return room.occupancy.toLowerCase().includes('vacant');
    return true;
  });

  const getRiskBadge = (risk) => {
    switch (risk) {
      case 'High':
        return 'bg-rose-500/15 text-rose-400 border border-rose-500/30';
      case 'Medium':
        return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
      case 'Low':
        return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
      default:
        return 'bg-slate-700 text-slate-300';
    }
  };

  const getOccupancyBadge = (occupancy) => {
    const isVacant = occupancy.toLowerCase().includes('vacant');
    return isVacant 
      ? 'bg-slate-800 text-slate-400 border border-slate-700' 
      : 'bg-teal-500/15 text-teal-300 border border-teal-500/30';
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 shadow-xl shadow-black/20">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight">
              Room-Wise Energy Consumption & Waste Comparison
            </h3>
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
              {filteredRooms.length} Facilities Monitored
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time sub-meter readings correlated with smart room occupancy sensors
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'all' 
                ? 'bg-emerald-500 text-slate-950 font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All Rooms
          </button>
          <button
            onClick={() => setFilter('high-waste')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 ${
              filter === 'high-waste' 
                ? 'bg-rose-500 text-white font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3 h-3" />
            High Waste ({rooms.filter(r => r.wasteRisk === 'High').length})
          </button>
          <button
            onClick={() => setFilter('vacant-active')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'vacant-active' 
                ? 'bg-amber-500 text-slate-950 font-bold shadow' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Vacant Loads
          </button>
        </div>
      </div>

      {/* Room Comparison List */}
      <div className="divide-y divide-slate-800/80 mt-2">
        {filteredRooms.map((room) => {
          const isExpanded = expandedRoom === room.id;
          // Percentage of baseline
          const percentageOfBaseline = Math.round((room.dailyKwh / room.baselineKwh) * 100);
          const isOverconsuming = percentageOfBaseline > 100;
          const wasteKwh = Math.max(0, (room.dailyKwh - room.baselineKwh)).toFixed(1);

          return (
            <div 
              key={room.id}
              className="py-3.5 transition-colors hover:bg-slate-800/30 px-2 rounded-xl"
            >
              <div 
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer"
                onClick={() => setExpandedRoom(isExpanded ? null : room.id)}
              >
                {/* Left: Name and Building */}
                <div className="flex items-start space-x-3 min-w-[240px]">
                  <div className={`p-2.5 rounded-xl mt-0.5 ${
                    room.wasteRisk === 'High' ? 'bg-rose-500/10 text-rose-400' :
                    room.wasteRisk === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-emerald-500/10 text-emerald-400'
                  }`}>
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white hover:text-emerald-300 transition-colors">
                        {room.name}
                      </h4>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getRiskBadge(room.wasteRisk)}`}>
                        {room.wasteRisk} Risk
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {room.building} • <span className="text-slate-300">{room.department}</span>
                    </p>
                  </div>
                </div>

                {/* Middle: Load and Benchmark Progress Bar */}
                <div className="flex-1 max-w-md px-1 md:px-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-400 flex items-center gap-1 font-mono">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      Live: <strong className="text-white">{room.currentLoadKw} kW</strong>
                    </span>
                    <span className="text-slate-300 font-medium">
                      {room.dailyKwh} kWh <span className="text-slate-400">/ {room.baselineKwh} target</span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden relative">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOverconsuming 
                          ? 'bg-gradient-to-r from-amber-500 to-rose-500' 
                          : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, (room.dailyKwh / 110) * 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                    <span>{percentageOfBaseline}% of expected daily quota</span>
                    {isOverconsuming && (
                      <span className="text-rose-400 font-semibold">
                        +{wasteKwh} kWh excess
                      </span>
                    )}
                  </div>
                </div>

                {/* Right: Occupancy & Toggle */}
                <div className="flex items-center justify-between md:justify-end gap-3 min-w-[170px]">
                  <span className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 ${getOccupancyBadge(room.occupancy)}`}>
                    <Users className="w-3 h-3" />
                    {room.occupancy}
                  </span>

                  <button 
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    aria-label="Expand details"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Diagnostic Panel */}
              {isExpanded && (
                <div className="mt-3.5 pt-3 border-t border-slate-800/60 bg-slate-850/50 p-3.5 rounded-xl text-xs space-y-2.5 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                      Root Cause Diagnostic:
                    </span>
                    <span className="text-slate-400 text-[11px] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Last telemetry packet: {room.lastReadingTime}
                    </span>
                  </div>

                  <p className="text-slate-300 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-lg text-xs leading-relaxed">
                    {room.wasteReason}
                  </p>

                  <div>
                    <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider block mb-1">
                      Active High-Draw Appliances:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {room.primaryLoads.map((appliance, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-[11px]"
                        >
                          {appliance}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
