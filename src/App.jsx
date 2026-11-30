import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import SummaryCards from './components/SummaryCards';
import WeeklyChart from './components/WeeklyChart';
import RoomComparison from './components/RoomComparison';
import WasteAlertsPanel from './components/WasteAlertsPanel';
import DepartmentLeaderboard from './components/DepartmentLeaderboard';

// Dedicated Tab Views
import RoomsView from './components/Views/RoomsView';
import ReadingsView from './components/Views/ReadingsView';
import AlertsView from './components/Views/AlertsView';
import DepartmentsView from './components/Views/DepartmentsView';
import ReportsView from './components/Views/ReportsView';

// API Service
import * as api from './services/api';

// Fallback Mock Data (Preserved as safe default & offline baseline)
import { 
  INITIAL_SUMMARY_METRICS, 
  WEEKLY_CONSUMPTION_DATA, 
  ROOMS_DATA, 
  INITIAL_ALERTS, 
  DEPARTMENT_LEADERBOARD, 
  INITIAL_READINGS_TABLE 
} from './data/mockData';

import { 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Zap, 
  ShieldCheck,
  RotateCw,
  ServerCrash,
  Wifi,
  WifiOff,
  AlertTriangle,
  Loader2
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  
  // Dashboard Telemetry Data States
  const [metrics, setMetrics] = useState(INITIAL_SUMMARY_METRICS);
  const [weeklyData, setWeeklyData] = useState(WEEKLY_CONSUMPTION_DATA);
  const [rooms, setRooms] = useState(ROOMS_DATA);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [departments, setDepartments] = useState(DEPARTMENT_LEADERBOARD);
  const [readings, setReadings] = useState(INITIAL_READINGS_TABLE);
  
  // Loading & Backend Connectivity States
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backendStatus, setBackendStatus] = useState('connecting'); // 'connecting' | 'connected' | 'offline'
  const [backendError, setBackendError] = useState(null);

  // UI Navigation & Modal States
  const [selectedBuilding, setSelectedBuilding] = useState('All');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Trigger brief floating toast notification
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  /**
   * Fetch all telemetry datasets from the PowerShare backend API
   */
  const loadAllData = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setIsRefreshing(true);
    }

    try {
      // Execute parallel queries to backend endpoints
      const [
        dashboardRes,
        roomsRes,
        readingsRes,
        alertsRes,
        departmentsRes
      ] = await Promise.all([
        api.getDashboard(),
        api.getRooms(),
        api.getReadings(),
        api.getAlerts(),
        api.getDepartments()
      ]);

      // Apply retrieved data to states
      if (dashboardRes?.metrics) {
        setMetrics(dashboardRes.metrics);
      }
      if (dashboardRes?.weeklyData) {
        setWeeklyData(dashboardRes.weeklyData);
      }
      if (Array.isArray(roomsRes)) {
        setRooms(roomsRes);
      }
      if (Array.isArray(readingsRes)) {
        setReadings(readingsRes);
      }
      if (Array.isArray(alertsRes)) {
        setAlerts(alertsRes);
      }
      if (Array.isArray(departmentsRes)) {
        setDepartments(departmentsRes);
      }

      setBackendStatus('connected');
      setBackendError(null);

      if (isManualRefresh) {
        showToast('Telemetry refreshed from Express backend API server (:5000).', 'success');
      }
    } catch (err) {
      console.warn('Backend API connection issue:', err);
      setBackendStatus('offline');
      setBackendError(err.message || 'Unable to communicate with PowerShare API server.');

      if (isManualRefresh) {
        showToast(`Cannot reach backend at ${api.API_BASE_URL}. Showing cached demo telemetry.`, 'alert');
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial data hydration on component mount
  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  /**
   * Resolve alert both on backend and update local UI
   */
  const handleResolveAlert = async (alertId) => {
    try {
      await api.resolveAlert(alertId);

      // Update in local state
      setAlerts(prev => prev.map(a => {
        if (a.id.toLowerCase() === alertId.toLowerCase()) {
          return { ...a, status: 'Resolved' };
        }
        return a;
      }));

      // Update summary metrics active count
      setMetrics(prev => ({
        ...prev,
        activeAlertsCount: Math.max(0, prev.activeAlertsCount - 1),
        potentialSavingsCost: Math.max(0, prev.potentialSavingsCost - 120),
      }));

      showToast(`Alert [${alertId}] marked as resolved on backend server.`, 'success');
    } catch (err) {
      console.error('Failed to resolve alert on backend:', err);
      // Fallback local resolution if offline
      setAlerts(prev => prev.map(a => {
        if (a.id.toLowerCase() === alertId.toLowerCase()) {
          return { ...a, status: 'Resolved' };
        }
        return a;
      }));
      showToast(`Alert [${alertId}] marked as resolved locally (offline mode).`, 'success');
    }
  };

  // Dispatch department notice
  const handleNotifyDepartment = async (alert) => {
    try {
      await api.notifyTelegram(alert);
      showToast(`Telegram alert sent to the technician for ${alert.location}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Telegram bot is not configured.', 'alert');
    }
  };

  // Manual refresh triggered from Navbar
  const handleRefresh = () => {
    loadAllData(true);
  };

  // Filter rooms according to navbar building filter
  const displayedRooms = selectedBuilding === 'All' 
    ? rooms 
    : rooms.filter(r => (r.building || '').includes(selectedBuilding));

  const activeAlertsCount = alerts.filter(a => a.status !== 'Resolved').length;

  return (
    <div className="dashboard-theme min-h-screen bg-[#f5f4ef] text-slate-900 flex flex-col font-sans">
      {/* Toast Notification */}
      {toast && (
        <div className={`
          fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm font-semibold border backdrop-blur-xl animate-in slide-in-from-bottom-5 duration-300
          ${toast.type === 'alert' 
            ? 'bg-rose-950/90 text-rose-200 border-rose-500/40' 
            : 'bg-emerald-950/90 text-emerald-200 border-emerald-500/40'
          }
        `}>
          {toast.type === 'alert' ? (
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
          ) : (
            <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        alertsCount={activeAlertsCount}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Layout */}
      <div className="lg:pl-72 flex-1 flex flex-col">
        {/* Top Navbar */}
        <Navbar
          activeTab={activeTab}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          alertsCount={activeAlertsCount}
          selectedBuilding={selectedBuilding}
          setSelectedBuilding={setSelectedBuilding}
          backendStatus={backendStatus}
        />

        {/* Backend Offline Warning Banner (Displayed when API is unavailable) */}
        {backendStatus === 'offline' && (
          <div className="bg-rose-950/80 border-b border-rose-500/30 px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-rose-200">
              <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-rose-300">Backend Server Offline: </span>
                <span className="text-rose-200/90">
                  Cannot connect to {api.API_BASE_URL}. Displaying fallback demo data. Run <code className="bg-rose-900/60 px-1.5 py-0.5 rounded text-rose-100 font-mono text-[11px]">npm run dev</code> inside <code className="bg-rose-900/60 px-1.5 py-0.5 rounded text-rose-100 font-mono text-[11px]">server/</code>.
                </span>
              </div>
            </div>
            <button
              onClick={() => loadAllData(true)}
              className="self-start sm:self-auto px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Retry Connection</span>
            </button>
          </div>
        )}

        {/* Tab View Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-3 text-slate-400">
              <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
              <p className="text-sm font-medium">Connecting to PowerShare API server...</p>
              <p className="text-xs text-slate-400">Retrieving campus energy telemetry from {api.API_BASE_URL}</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* 1. Summary Cards */}
                  <SummaryCards 
                    metrics={metrics} 
                    onAlertCardClick={() => setActiveTab('alerts')}
                  />

                  {/* 2. Weekly Electricity Consumption Chart (Chart.js) */}
                  <WeeklyChart weeklyData={weeklyData} />

                  {/* 3. Room-wise Energy Consumption Comparison */}
                  <RoomComparison rooms={displayedRooms} />

                  {/* 4. Energy Waste Alerts Panel with Explanations */}
                  <WasteAlertsPanel 
                    alerts={alerts} 
                    onResolveAlert={handleResolveAlert}
                    onNotifyDepartment={handleNotifyDepartment}
                  />

                  {/* 5. Department Energy-Saving Leaderboard */}
                  <DepartmentLeaderboard departments={departments} />
                </div>
              )}

              {activeTab === 'rooms' && (
                <RoomsView rooms={displayedRooms} />
              )}

              {activeTab === 'readings' && (
                <ReadingsView 
                  readings={readings} 
                />
              )}

              {activeTab === 'alerts' && (
                <AlertsView 
                  alerts={alerts} 
                  onResolveAlert={handleResolveAlert}
                  onNotifyDepartment={handleNotifyDepartment}
                />
              )}

              {activeTab === 'departments' && (
                <DepartmentsView departments={departments} />
              )}

              {activeTab === 'reports' && (
                <ReportsView metrics={metrics} />
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-400">
          <p>
            PowerShare — Campus Energy Waste Analyzer • Academic Presentation Prototype • Milestone 2: Express Server Integration
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            Disclaimer: Telemetry entries & potential savings are algorithmic projections on simulated campus data for project demonstration.
          </p>
        </footer>
      </div>

    </div>
  );
}
