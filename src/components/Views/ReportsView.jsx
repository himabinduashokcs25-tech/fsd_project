import React, { useState } from 'react';
import { 
  FileBarChart2, 
  Download, 
  Printer, 
  CheckCircle2, 
  Leaf, 
  TrendingDown, 
  Zap, 
  Coins, 
  Calendar,
  Building
} from 'lucide-react';

export default function ReportsView({ metrics }) {
  const [reportPeriod, setReportPeriod] = useState('October 2026 (Week 3)');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const handleSimulateDownload = () => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Reports Header */}
      <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileBarChart2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white tracking-tight">
              Campus Energy & Sustainability Audit Report
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Executive summary formulated for College Green Audit Committee and Administration
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select 
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option>October 2026 (Week 3)</option>
            <option>October 2026 (Week 2)</option>
            <option>September 2026 (Monthly Rollup)</option>
            <option>Academic Term 2026-I</option>
          </select>

          <button
            onClick={handleSimulateDownload}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
          >
            <Download className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            <span>{downloadSuccess ? 'Downloaded!' : 'Export PDF'}</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>Campus Energy Audit Report successfully compiled and queued for download!</span>
        </div>
      )}

      {/* Printable Report Document Card */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 sm:p-8 space-y-6">
        {/* Document Header */}
        <div className="border-b border-slate-800 pb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              Internal College Audit Document
            </span>
            <h2 className="text-xl font-extrabold text-white mt-1">
              PowerShare Executive Energy Sustainability Assessment
            </h2>
            <p className="text-xs text-slate-400">
              Audit Period: {reportPeriod} • Campus North Facility Grid
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-slate-400">DOC-ID: PS-AUD-2026-10</span>
            <p className="text-[11px] text-emerald-400 font-semibold mt-0.5">Status: Certified Draft</p>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
            <p className="text-xs text-slate-400">Net Campus Consumption</p>
            <h4 className="text-xl font-bold text-white mt-1">{metrics?.totalKwh ?? 0} kWh</h4>
            <span className="text-[11px] text-emerald-400 font-medium">{metrics?.kwhTrendPercent ?? 0}% week-on-week</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
            <p className="text-xs text-slate-400">Avoidable Energy Waste</p>
            <h4 className="text-xl font-bold text-rose-400 mt-1">{metrics?.potentialSavingsKwh ?? 0} kWh</h4>
            <span className="text-[11px] text-slate-400">{metrics?.savingsPercentage ?? 0}% of gross draw</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
            <p className="text-xs text-slate-400">Avoidable Fiscal Cost</p>
            <h4 className="text-xl font-bold text-amber-400 mt-1">₹{metrics?.potentialSavingsCost ?? 0}</h4>
            <span className="text-[11px] text-slate-400">@ ₹8.50 per unit</span>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
            <p className="text-xs text-slate-400">Campus Carbon Footprint Saved</p>
            <h4 className="text-xl font-bold text-teal-300 mt-1">{metrics?.campusCarbonSavedKg ?? 0} kg CO₂</h4>
            <span className="text-[11px] text-teal-400 font-medium">Based on recorded readings</span>
          </div>
        </div>

        {/* Waste Breakdown by Appliance Category */}
        <div className="p-5 rounded-xl bg-slate-800/30 border border-slate-800 space-y-4">
          <h4 className="text-sm font-bold text-white">
            Root Cause Waste Distribution by Appliance Class
          </h4>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">HVAC & Split Air Conditioning (Off-Hours Overrides)</span>
                <span className="text-white font-mono font-bold">52% (1,476 kWh / ₹12,546)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: '52%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Overnight Desktop Workstations & AI Server Idle Standby</span>
                <span className="text-white font-mono font-bold">21% (596 kWh / ₹5,066)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '21%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Classroom & Corridor Lighting without Daylight Harvesting</span>
                <span className="text-white font-mono font-bold">18% (511 kWh / ₹4,343)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800">
                <div className="h-full bg-cyan-500 rounded-full" style={{ width: '18%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Workshop Machinery & Pneumatic Compressors in Ready-State</span>
                <span className="text-white font-mono font-bold">9% (255 kWh / ₹2,167)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '9%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Actionable Recommendations for College Estates & Facilities:
          </h4>
          <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside">
            <li>
              <strong>Automated 8:00 PM HVAC Cutoff:</strong> Deploy digital interlocks to isolate classrooms and laboratories if occupancy remains zero past 20:00 hrs.
            </li>
            <li>
              <strong>Classroom and Lab Sleep Policy:</strong> Switch teaching equipment to standby after 20 minutes of inactivity.
            </li>
            <li>
              <strong>Daily Target Monitoring:</strong> Review the 06:00–06:00 meter totals for Rooms 205–208 and Labs 1–4.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
