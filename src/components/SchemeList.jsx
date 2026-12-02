import React from 'react';
import { Filter, ChevronLeft, ChevronRight, SearchX, Sparkles } from 'lucide-react';
import SchemeCard from './SchemeCard';

export default function SchemeList({ 
  schemes = [], 
  total = 0, 
  page = 1, 
  totalPages = 1, 
  onPageChange, 
  loading = false,
  filters,
  onFilterChange,
  availableStates = []
}) {
  return (
    <section id="scheme-results-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 scroll-mt-24">
      
      {/* Header & Filter Controls Bar */}
      <div className="bg-white rounded-xl p-4 mb-6 border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Results Summary */}
        <div>
          <h2 className="text-lg sm:text-xl font-bold font-outfit text-slate-900 flex items-center gap-2">
            Available Schemes
            <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold px-2.5 py-0.5 rounded-full">
              {total.toLocaleString()} Found
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Page {page} of {totalPages || 1} • Matching official government databases
          </p>
        </div>

        {/* Filters Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Level Filter */}
          <select
            value={filters.level}
            onChange={(e) => onFilterChange({ ...filters, level: e.target.value, page: 1 }, true)}
            className="bg-slate-50 text-slate-800 text-xs font-medium border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-600 cursor-pointer"
          >
            <option value="All">All Levels (Central & State)</option>
            <option value="Central">Central Schemes Only</option>
            <option value="State">State Schemes Only</option>
          </select>

          {/* State Filter */}
          <select
            value={filters.state}
            onChange={(e) => onFilterChange({ ...filters, state: e.target.value, page: 1 }, true)}
            className="bg-slate-50 text-slate-800 text-xs font-medium border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-600 max-w-[180px] cursor-pointer"
          >
            <option value="All">All States / UTs</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          {/* DBT Filter Toggle */}
          <button
            type="button"
            onClick={() => onFilterChange({ ...filters, dbt: !filters.dbt, page: 1 }, true)}
            className={`text-xs font-semibold px-3 py-2 rounded-lg border transition-all cursor-pointer ${
              filters.dbt
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            ⚡ DBT Eligible Only
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-slate-200"></div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && schemes.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 p-8 shadow-2xs">
          <SearchX className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900 font-outfit mb-1">No Schemes Found</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-6">
            We couldn't find any government schemes matching your active search query or filters.
          </p>
          <button
            onClick={() => onFilterChange({ q: '', level: 'All', state: 'All', category: 'All', dbt: false, page: 1 }, true)}
            className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* Schemes Grid */}
      {!loading && schemes.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {schemes.map((scheme) => (
            <SchemeCard key={scheme.slug} scheme={scheme} />
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-xl px-4 py-3 border border-slate-200 shadow-2xs">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <span className="text-xs font-medium text-slate-600">
            Page <strong className="text-slate-900">{page}</strong> of <strong className="text-slate-900">{totalPages}</strong>
          </span>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </section>
  );
}
