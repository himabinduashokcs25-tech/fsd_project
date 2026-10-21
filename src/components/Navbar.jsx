import React, { useState } from 'react';
import { 
  Menu, 
  PlusCircle, 
  RotateCw, 
  Bell, 
  Building, 
  CheckCircle2, 
  Sparkles,
  Search
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  onOpenSidebar, 
  onOpenAddModal, 
  onRefresh, 
  isRefreshing, 
  alertsCount,
  selectedBuilding,
  setSelectedBuilding,
  backendStatus = 'connected'
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const tabTitles = {
    overview: 'Campus Energy Overview',
    rooms: 'Room Telemetry & Load Monitor',
    readings: 'Real-Time Energy Readings',
    alerts: 'Energy Waste Detection & Alerts',
    departments: 'Department Energy-Saving Leaderboard',
    reports: 'Campus Audit & Sustainability Reports'
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Title */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors"
            aria-label="Open Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {tabTitles[activeTab] || 'Dashboard'}
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <Sparkles className="w-3 h-3" />
                Live Demo
              </span>
              {backendStatus === 'connected' ? (
                <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" title="Connected to Express backend on port 5000">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  API :5000
                </span>
              ) : backendStatus === 'connecting' ? (
                <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Connecting...
                </span>
              ) : (
                <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30" title="Backend server unreachable. Using fallback demo data.">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  API Offline
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 hidden md:block">
              PowerShare Intelligent Energy Waste & Carbon Analytics Platform
            </p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Building Filter Dropdown */}
          <div className="relative hidden md:block">
            <div className="flex items-center bg-slate-800/80 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200">
              <Building className="w-3.5 h-3.5 text-slate-400 mr-2" />
              <select
                value={selectedBuilding}
                onChange={(e) => setSelectedBuilding(e.target.value)}
                className="bg-transparent border-none text-slate-200 text-xs focus:outline-none cursor-pointer pr-2"
              >
                <option value="All" className="bg-slate-900 text-slate-200">Entire Campus (All Wings)</option>
                <option value="CS Block" className="bg-slate-900 text-slate-200">CS & IT Block</option>
                <option value="Engineering Workshop" className="bg-slate-900 text-slate-200">Mechanical Workshop</option>
                <option value="Knowledge Hub" className="bg-slate-900 text-slate-200">Central Library</option>
                <option value="Bio Sciences Wing" className="bg-slate-900 text-slate-200">Bio Sciences Wing</option>
                <option value="Admin Block" className="bg-slate-900 text-slate-200">Administrative Block</option>
              </select>
            </div>
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            title="Simulate IoT Sync"
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/80 text-xs font-medium flex items-center gap-1.5 transition-all"
          >
            <RotateCw className={`w-4 h-4 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync Data</span>
          </button>

          {/* Add Reading CTA */}
          <button
            onClick={onOpenAddModal}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all transform active:scale-95"
          >
            <PlusCircle className="w-4 h-4 text-slate-950 stroke-[2.5]" />
            <span>Add Reading</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/80 relative transition-colors"
              aria-label="Alerts Notification"
            >
              <Bell className="w-4 h-4" />
              {alertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                  {alertsCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">Active Waste Alerts</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold">
                      {alertsCount} New
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">Auto-Refreshed</span>
                </div>

                <div className="py-2 space-y-2.5 max-h-64 overflow-y-auto">
                  <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs">
                    <p className="font-semibold text-rose-300">Lab 302: Overnight Inverter AC Running</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">Vacant room since 8:30 PM with 6.8 kW continuous draw.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs">
                    <p className="font-semibold text-amber-300">Mechanical Workshop: Fume Exhaust Idle</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">3.5 kW motor detected running without scheduled lab session.</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs">
                    <p className="font-semibold text-blue-300">Faculty Lounge: AC set to 18°C with open window</p>
                    <p className="text-slate-400 text-[11px] mt-0.5">Sub-cooling thermal conflict incurring 35% avoidable loss.</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 text-center">
                  <span className="text-xs text-emerald-400 hover:underline cursor-pointer font-medium">
                    View All Anomaly Forensics &rarr;
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
