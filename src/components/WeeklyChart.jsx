import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { BarChart3, LineChart, Info, Calendar } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function WeeklyChart({ weeklyData }) {
  const [chartType, setChartType] = useState('line'); // 'line' or 'bar'
  const [filterView, setFilterView] = useState('all'); // 'all', 'actual-target', 'waste'

  const labels = weeklyData.labels;

  // Chart datasets configuration with sleek glowing gradients & styling
  const getDatasets = () => {
    const sets = [];

    if (filterView === 'all' || filterView === 'actual-target') {
      sets.push({
        label: 'Actual Consumption (kWh)',
        data: weeklyData.actual,
        borderColor: '#10b981', // emerald-500
        backgroundColor: chartType === 'line' 
          ? 'rgba(16, 185, 129, 0.15)' 
          : 'rgba(16, 185, 129, 0.7)',
        fill: chartType === 'line',
        tension: 0.38,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#0f172a',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5
      });

      sets.push({
        label: 'Target Baseline (kWh)',
        data: weeklyData.baselineTarget,
        borderColor: '#38bdf8', // sky-400
        backgroundColor: chartType === 'line' 
          ? 'rgba(56, 189, 248, 0.05)' 
          : 'rgba(56, 189, 248, 0.4)',
        borderDash: [5, 5],
        fill: false,
        tension: 0.38,
        pointBackgroundColor: '#38bdf8',
        pointBorderColor: '#0f172a',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2
      });
    }

    if (filterView === 'all' || filterView === 'waste') {
      sets.push({
        label: 'Off-Hours Waste (kWh)',
        data: weeklyData.offHoursWaste,
        borderColor: '#f43f5e', // rose-500
        backgroundColor: chartType === 'line' 
          ? 'rgba(244, 63, 94, 0.18)' 
          : 'rgba(244, 63, 94, 0.75)',
        fill: chartType === 'line',
        tension: 0.38,
        pointBackgroundColor: '#f43f5e',
        pointBorderColor: '#0f172a',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2
      });
    }

    return sets;
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#94a3b8',
          font: {
            size: 11,
            family: '"Plus Jakarta Sans", sans-serif',
            weight: '500'
          },
          usePointStyle: true,
          boxWidth: 8,
          boxHeight: 8,
          padding: 18
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 10,
        boxPadding: 4,
        usePointStyle: true,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += context.parsed.y + ' kWh';
              // Approximate cost calculation in tooltip
              const approxCost = (context.parsed.y * 8.5).toFixed(0);
              label += ` (approx ₹${Number(approxCost).toLocaleString()})`;
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(51, 65, 85, 0.35)',
          drawBorder: false,
        },
        ticks: {
          color: '#94a3b8',
          font: {
            size: 11,
            family: '"Plus Jakarta Sans", sans-serif'
          }
        }
      },
      y: {
        grid: {
          color: 'rgba(51, 65, 85, 0.35)',
          drawBorder: false,
        },
        ticks: {
          color: '#94a3b8',
          font: {
            size: 11,
            family: '"Plus Jakarta Sans", sans-serif'
          },
          callback: function(value) {
            return value + ' kWh';
          }
        }
      }
    }
  };

  const totalWeekKwh = weeklyData.actual.reduce((a, b) => a + b, 0);
  const totalWasteKwh = weeklyData.offHoursWaste.reduce((a, b) => a + b, 0);
  const wastePercent = ((totalWasteKwh / totalWeekKwh) * 100).toFixed(1);

  return (
    <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-5 shadow-xl shadow-black/20">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight">
              Weekly Campus Electricity Consumption
            </h3>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
              Chart.js Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            Current 7-Day Cycle: Mon to Sun • Night waste highlight active
          </p>
        </div>

        {/* Controls: Chart Type & Filter */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* View Filter */}
          <div className="bg-slate-800/90 rounded-xl p-1 flex items-center border border-slate-700/80 text-xs">
            <button
              onClick={() => setFilterView('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                filterView === 'all' 
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Series
            </button>
            <button
              onClick={() => setFilterView('actual-target')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                filterView === 'actual-target' 
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Target vs Actual
            </button>
            <button
              onClick={() => setFilterView('waste')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                filterView === 'waste' 
                  ? 'bg-rose-500 text-white font-bold shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Waste Anomaly
            </button>
          </div>

          {/* Line vs Bar Switcher */}
          <div className="bg-slate-800/90 rounded-xl p-1 flex items-center border border-slate-700/80">
            <button
              onClick={() => setChartType('line')}
              title="Line Graph View"
              className={`p-1.5 rounded-lg transition-all ${
                chartType === 'line' 
                  ? 'bg-slate-700 text-emerald-400' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LineChart className="w-4 h-4" />
            </button>
            <button
              onClick={() => setChartType('bar')}
              title="Bar Chart View"
              className={`p-1.5 rounded-lg transition-all ${
                chartType === 'bar' 
                  ? 'bg-slate-700 text-emerald-400' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Highlights Pill */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
        <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
          <p className="text-[11px] text-slate-400">Week Peak Load</p>
          <p className="text-sm font-bold text-white mt-0.5">Wednesday (2,810 kWh)</p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
          <p className="text-[11px] text-slate-400">Lowest Load</p>
          <p className="text-sm font-bold text-emerald-400 mt-0.5">Sunday (750 kWh)</p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
          <p className="text-[11px] text-slate-400">Identified Off-Hours Waste</p>
          <p className="text-sm font-bold text-rose-400 mt-0.5">{totalWasteKwh} kWh ({wastePercent}%)</p>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800">
          <p className="text-[11px] text-slate-400">Potential Weekly Cost Save</p>
          <p className="text-sm font-bold text-amber-400 mt-0.5">₹{(totalWasteKwh * 8.5).toLocaleString()}</p>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 sm:h-80 w-full mt-2">
        {chartType === 'line' ? (
          <Line 
            data={{ labels, datasets: getDatasets() }} 
            options={chartOptions} 
          />
        ) : (
          <Bar 
            data={{ labels, datasets: getDatasets() }} 
            options={chartOptions} 
          />
        )}
      </div>

      {/* Insight Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-sky-400" />
          Off-hours waste spikes between 01:00 AM and 05:00 AM across CS Block and Workshops.
        </span>
        <span className="font-mono text-[11px] text-slate-400 hidden sm:inline">
          Sampling interval: 15 mins
        </span>
      </div>
    </div>
  );
}
