import React from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Zap, 
  AlertTriangle, 
  Trophy, 
  FileBarChart2, 
  Activity, 
  Leaf, 
  ChevronRight,
  ShieldCheck,
  X
} from 'lucide-react';

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  alertsCount, 
  isOpen, 
  onClose 
}) {
  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'rooms', label: 'Rooms', icon: Building2 },
    { id: 'readings', label: 'Energy Readings', icon: Zap },
    { 
      id: 'alerts', 
      label: 'Alerts', 
      icon: AlertTriangle, 
      badge: alertsCount, 
      badgeColor: 'bg-rose-500/20 text-rose-400 border border-rose-500/40' 
    },
    { id: 'departments', label: 'Departments', icon: Trophy },
    { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-900/95 lg:bg-slate-900/80 
        backdrop-blur-xl border-r border-slate-800 flex flex-col justify-between 
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Top Header / Branding */}
        <div>
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 ring-1 ring-emerald-400/30">
                <Zap className="w-5 h-5 text-slate-950 fill-slate-950 stroke-[2.5]" />
              </div>
              <div>
                <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent flex items-center gap-1.5">
                  PowerShare
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Campus
                  </span>
                </h1>
                <p className="text-xs text-slate-400 font-medium">Energy Waste Analyzer</p>
              </div>
            </div>

            <button 
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="px-4 py-6 space-y-1.5">
            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Campus Management
            </p>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (onClose) onClose();
                  }}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 group
                    ${isActive 
                      ? 'bg-gradient-to-r from-emerald-500/20 to-teal-500/10 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-500/10 font-semibold' 
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    }
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-5 h-5 transition-colors ${
                      isActive ? 'text-emerald-400 stroke-[2.2]' : 'text-slate-400 group-hover:text-slate-200'
                    }`} />
                    <span>{item.label}</span>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <ChevronRight className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Status & Demo Label */}
        <div className="p-4 border-t border-slate-800/80 space-y-3">
          {/* Demo Badge */}
          <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/60">
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Demo Telemetry
              </span>
              <span className="text-[10px] text-slate-400 font-mono">v1.0-milestone</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Synthetic sensor grid simulating 18 college meters & HVAC monitors.
            </p>
          </div>

          {/* Quick Stat pill */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Grid AI: Active
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              <Leaf className="w-3.5 h-3.5 text-teal-400" />
              -19.1% Waste
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
