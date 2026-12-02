import React from 'react';
import { Layers, Building2, MapPin, Zap, CheckCircle2 } from 'lucide-react';

export default function StatsSection({ stats, loading }) {
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-200"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const total = stats.totalSchemes || 4764;
  const central = stats.levels?.Central || 713;
  const stateCount = stats.levels?.State || 4051;
  const dbtCount = stats.dbtBreakdown?.dbt || 1240;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        
        {/* KPI Card 1: Total Schemes */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center space-x-3.5 hover:border-slate-300 transition">
          <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-outfit">
              {total.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 font-medium">Total Schemes Indexed</div>
          </div>
        </div>

        {/* KPI Card 2: Central vs State */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center space-x-3.5 hover:border-slate-300 transition">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-outfit">
              {central} <span className="text-xs font-normal text-slate-400">/ {stateCount}</span>
            </div>
            <div className="text-xs text-slate-500 font-medium">Central vs State</div>
          </div>
        </div>

        {/* KPI Card 3: States & UTs */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center space-x-3.5 hover:border-slate-300 transition">
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-outfit">
              36
            </div>
            <div className="text-xs text-slate-500 font-medium">States & UTs Covered</div>
          </div>
        </div>

        {/* KPI Card 4: DBT Enabled */}
        <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex items-center space-x-3.5 hover:border-slate-300 transition">
          <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-outfit">
              {dbtCount.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 font-medium">Direct Benefit Transfer</div>
          </div>
        </div>

      </div>
    </section>
  );
}
