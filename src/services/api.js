/**
 * PowerShare — Frontend-to-Backend API Service
 * Milestone 2: Express Server Integration
 * 
 * Configurable via Vite environment variable VITE_API_BASE_URL,
 * defaulting to http://localhost:5000 in local development.
 */

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

/**
 * Universal fetch wrapper with detailed error formatting and connection diagnostics
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  };

  try {
    const response = await fetch(url, config);
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = result?.message || `HTTP ${response.status}: ${response.statusText}`;
      const err = new Error(errorMsg);
      err.status = response.status;
      err.errors = result?.errors || [];
      err.data = result;
      throw err;
    }

    return result;
  } catch (error) {
    if (error.name === 'TypeError' && error.message.toLowerCase().includes('fetch')) {
      const connError = new Error(
        `Backend server unreachable at ${API_BASE_URL}. Ensure the Express server is running on port 5000.`
      );
      connError.isConnectionError = true;
      throw connError;
    }
    throw error;
  }
}

/**
 * Check backend health status
 */
export async function getBackendHealth() {
  return await apiRequest('/api/health');
}

/**
 * Fetch campus dashboard summary metrics & weekly consumption chart telemetry
 */
export async function getDashboard() {
  const res = await apiRequest('/api/dashboard');
  const data = res?.data || {};

  // Normalization layer to guarantee seamless compatibility with SummaryCards & WeeklyChart
  const normalizedMetrics = {
    dataSource: data.dataSource || 'Simulated Campus Telemetry',
    isSimulated: data.isSimulated !== false,
    disclaimer: data.disclaimer || 'DEMO DATA: Simulated figures for presentation. Not verified measurements.',
    totalKwh: data.totalKwh ?? 14820,
    kwhTrend: data.kwhTrendPercent ?? data.kwhTrend ?? -4.2,
    kwhTrendPercent: data.kwhTrendPercent ?? data.kwhTrend ?? -4.2,
    costPerKwh: data.costPerKwh ?? 8.50,
    currency: data.currency || 'INR',
    currencySymbol: data.currencySymbol || '₹',
    totalCost: data.totalCost ?? 125970,
    costTrend: data.costTrendPercent ?? data.costTrend ?? -3.8,
    costTrendPercent: data.costTrendPercent ?? data.costTrend ?? -3.8,
    potentialSavingsKwh: data.potentialSavingsKwh ?? 2840,
    potentialSavingsCost: data.potentialSavingsCost ?? 24140,
    savingsPercentage: data.savingsPercentage ?? 19.1,
    activeAlertsCount: data.activeAlertsCount ?? 0,
    criticalAlertsCount: data.criticalAlertsCount ?? 0,
    warningAlertsCount: data.warningAlertsCount ?? 0,
    campusCarbonSavedKg: data.campusCarbonSavedKg ?? 1185,
    lastUpdated: data.lastUpdated
      ? new Date(data.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  const rawWeekly = data.weeklyConsumption || {};
  const normalizedWeekly = {
    labels: rawWeekly.labels || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    actual: rawWeekly.actualKwh || rawWeekly.actual || [2450, 2680, 2810, 2590, 2420, 1120, 750],
    baselineTarget: rawWeekly.baselineTargetKwh || rawWeekly.baselineTarget || [2100, 2150, 2150, 2100, 2050, 950, 600],
    offHoursWaste: rawWeekly.offHoursWasteKwh || rawWeekly.offHoursWaste || [480, 560, 620, 440, 490, 310, 220]
  };

  return {
    metrics: normalizedMetrics,
    weeklyData: normalizedWeekly,
    raw: data
  };
}

/**
 * Fetch room-wise energy consumption and waste risk
 */
export async function getRooms(queryParams = {}) {
  const query = new URLSearchParams(queryParams).toString();
  const endpoint = `/api/rooms${query ? `?${query}` : ''}`;
  const res = await apiRequest(endpoint);
  return res?.data || [];
}

/**
 * Fetch sample energy readings list
 */
export async function getReadings(queryParams = {}) {
  const query = new URLSearchParams(queryParams).toString();
  const endpoint = `/api/readings${query ? `?${query}` : ''}`;
  const res = await apiRequest(endpoint);
  return res?.data || [];
}

/**
 * Post a new energy reading to the server
 */
export async function createReading(readingPayload) {
  return await apiRequest('/api/readings', {
    method: 'POST',
    body: JSON.stringify(readingPayload)
  });
}

/**
 * Fetch active energy-waste alerts
 */
export async function getAlerts(queryParams = {}) {
  const query = new URLSearchParams(queryParams).toString();
  const endpoint = `/api/alerts${query ? `?${query}` : ''}`;
  const res = await apiRequest(endpoint);
  return res?.data || [];
}

/**
 * Resolve a specific energy-waste alert
 */
export async function resolveAlert(alertId) {
  const res = await apiRequest(`/api/alerts/${encodeURIComponent(alertId)}/resolve`, {
    method: 'PATCH'
  });
  return res?.data;
}

/**
 * Fetch department energy conservation leaderboard
 */
export async function getDepartments(queryParams = {}) {
  const query = new URLSearchParams(queryParams).toString();
  const endpoint = `/api/departments${query ? `?${query}` : ''}`;
  const res = await apiRequest(endpoint);
  return res?.data || [];
}
