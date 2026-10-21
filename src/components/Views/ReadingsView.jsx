import React, { useState } from 'react';
import { 
  Zap, 
  Search, 
  PlusCircle, 
  Download, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  Clock,
  Gauge
} from 'lucide-react';

export default function ReadingsView({ readings, onOpenAddModal }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = readings.filter(r => {
    const roomStr = (r.room || '').toLowerCase();
    const idStr = (r.id || '').toLowerCase();
    const deptStr = (r.department || '').toLowerCase();
    const statusStr = (r.status || '').toLowerCase();
    const searchStr = search.toLowerCase();

    const matchesSearch = roomStr.includes(searchStr) ||
                          idStr.includes(searchStr) ||
                          deptStr.includes(searchStr);
    const matchesStatus = statusFilter === 'All' || statusStr.includes(statusFilter.toLowerCase());
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status = '') => {
    const s = String(status);
    if (s.includes('Anomaly') || s.includes('Waste') || s.includes('Warning')) {
      return 'bg-rose-500/15 text-rose-400 border border-rose-500/30';
    }
    if (s.includes('High')) {
      return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
    }
    return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
  };

  const handleExportCSV = () => {
    const headers = ['Meter ID,Timestamp,Room,Department,kWh,Voltage (V),Power Factor,Status,Recorded By'];
    const rows = readings.map(r => 
      `"${r.id}","${r.timestamp}","${r.room}","${r.department}",${r.kwh},${r.voltage},${r.powerFactor},"${r.status}","${r.recordedBy}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `powershare_energy_readings_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              Real-Time Campus Sub-Meter Telemetry Log
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              High-frequency interval telemetry stream from college hardware smart meters
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onOpenAddModal}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <PlusCircle className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span>Add Reading</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by room, department or meter ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-1.5 w-full sm:w-auto bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
            <span className="text-slate-400 px-2 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Status:
            </span>
            {['All', 'Normal', 'Anomaly'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  statusFilter === st 
                    ? 'bg-emerald-500 text-slate-950 font-bold' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Telemetry Table */}
      <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-800/80 border-b border-slate-700 text-slate-300 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Meter ID</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Room / Facility</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4 text-right">Energy (kWh)</th>
                <th className="py-3.5 px-4 text-right">Voltage & PF</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                    {item.id}
                  </td>
                  <td className="py-3 px-4 text-slate-400 whitespace-nowrap font-mono text-[11px]">
                    {item.timestamp}
                  </td>
                  <td className="py-3 px-4 font-semibold text-white">
                    {item.room}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {item.department}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-white text-sm">
                    {item.kwh.toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-slate-400 text-[11px]">
                    {item.voltage}V • {item.powerFactor} PF
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    {item.recordedBy}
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
