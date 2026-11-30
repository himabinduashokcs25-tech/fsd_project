import React from 'react';
import { 
  Zap, 
  IndianRupee, 
  TrendingDown, 
  AlertTriangle, 
  ArrowDownRight, 
  ArrowUpRight,
  Sparkles,
  ShieldAlert,
  Coins
} from 'lucide-react';

export default function SummaryCards({ metrics, onAlertCardClick }) {
  const cards = [
    {
      id: 'consumption',
      title: 'Total Campus Energy',
      value: `${metrics.totalKwh.toLocaleString()} kWh`,
      subtext: 'Campus aggregate across all blocks',
      badge: `${metrics.kwhTrend}%`,
      badgeType: 'positive', // negative trend in consumption is good for energy saving!
      icon: Zap,
      gradient: 'from-emerald-500/10 to-teal-500/5',
      borderColor: 'border-emerald-500/20 hover:border-emerald-500/40',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      detailLabel: 'Benchmark Target',
      detailValue: '12,500 kWh'
    },
    {
      id: 'cost',
      title: 'Estimated Electricity Cost',
      value: `₹${metrics.totalCost.toLocaleString()}`,
      subtext: `Calculated @ ₹${metrics.costPerKwh.toFixed(2)} / kWh tariff`,
      badge: `${metrics.costTrend}%`,
      badgeType: 'positive',
      icon: Coins,
      gradient: 'from-cyan-500/10 to-blue-500/5',
      borderColor: 'border-cyan-500/20 hover:border-cyan-500/40',
      iconBg: 'bg-cyan-500/20 text-cyan-400',
      detailLabel: 'Projected Monthly',
      detailValue: '₹5.42 Lakhs'
    },
    {
      id: 'savings',
      title: 'Identified Potential Savings',
      value: `₹${metrics.potentialSavingsCost.toLocaleString()}`,
      subtext: `${metrics.potentialSavingsKwh.toLocaleString()} kWh avoidable waste (${metrics.savingsPercentage}%)`,
      badge: 'High Impact',
      badgeType: 'highlight',
      icon: Sparkles,
      gradient: 'from-amber-500/10 to-orange-500/5',
      borderColor: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-amber-500/20 text-amber-400',
      detailLabel: 'CO₂ Avoidable',
      detailValue: `${metrics.campusCarbonSavedKg} kg CO₂`
    },
    {
      id: 'alerts',
      title: 'Active Energy Alerts',
      value: `${metrics.activeAlertsCount} Alerts`,
      subtext: `${metrics.criticalAlertsCount} Critical • ${metrics.warningAlertsCount} Warning flags`,
      badge: 'Action Needed',
      badgeType: 'urgent',
      icon: AlertTriangle,
      gradient: 'from-rose-500/10 to-pink-500/5',
      borderColor: 'border-rose-500/20 hover:border-rose-500/40',
      iconBg: 'bg-rose-500/20 text-rose-400',
      detailLabel: 'Highest Waste',
      detailValue: 'Lab 302 (Overnight AC)',
      onClick: onAlertCardClick
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.id}
            onClick={card.onClick}
              className={`summary-card
              relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br ${card.gradient} 
              bg-slate-900/70 backdrop-blur-xl border ${card.borderColor} 
              shadow-lg shadow-black/20 transition-all duration-300 hover:-translate-y-1 group
              ${card.onClick ? 'cursor-pointer' : ''}
            `}
          >
            {/* Top row: Icon and Badge */}
            <div className="flex items-center justify-between mb-3.5">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.iconBg} shadow-inner`}>
                <Icon className="w-5 h-5 stroke-[2.2]" />
              </div>

              {card.badgeType === 'positive' && (
                <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  {card.badge} vs LW
                </span>
              )}

              {card.badgeType === 'highlight' && (
                <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  {card.badge}
                </span>
              )}

              {card.badgeType === 'urgent' && (
                <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  {card.badge}
                </span>
              )}
            </div>

            {/* Middle: Value & Title */}
            <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">
                {card.title}
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-1 group-hover:text-emerald-300 transition-colors">
                {card.value}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-1">
                {card.subtext}
              </p>
            </div>

            {/* Bottom Row / Metric Footer */}
            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">{card.detailLabel}</span>
              <span className="text-slate-300 font-medium font-mono">{card.detailValue}</span>
            </div>

            {/* Glow effect on hover */}
            <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all"></div>
          </div>
        );
      })}
    </div>
  );
}
