import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import VoiceSearch from './VoiceSearch';

export default function HeroSearch({ searchQuery = '', onSearchChange, onUserSearch }) {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const isInternalChangeRef = useRef(false);

  useEffect(() => {
    if (!isInternalChangeRef.current) {
      setLocalQuery(searchQuery);
    }
    isInternalChangeRef.current = false;
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localQuery !== searchQuery) {
        isInternalChangeRef.current = true;
        onSearchChange(localQuery, false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localQuery, searchQuery, onSearchChange]);

  const handleChange = (e) => {
    const val = e.target.value;
    setLocalQuery(val);
  };

  const handleVoiceResult = (text) => {
    setLocalQuery(text);
    isInternalChangeRef.current = true;
    if (onUserSearch) onUserSearch(text);
    else onSearchChange(text, true);
  };

  const handleQuickChip = (chip) => {
    setLocalQuery(chip);
    isInternalChangeRef.current = true;
    if (onUserSearch) onUserSearch(chip);
    else onSearchChange(chip, true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    isInternalChangeRef.current = true;
    if (onUserSearch) onUserSearch(localQuery);
    else onSearchChange(localQuery, true);
  };

  const clearSearch = () => {
    setLocalQuery('');
    isInternalChangeRef.current = true;
    onSearchChange('', false);
  };

  return (
    <section className="bg-white border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-2">
          Find Government Schemes
        </h1>
        <p className="text-sm text-slate-600 mb-6 max-w-xl mx-auto">
          Search and verify eligibility across 4,764+ Central and State welfare programs.
        </p>

        {/* Clean Standard Search Bar */}
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
          <div className="flex items-center bg-white rounded-lg border border-slate-300 shadow-2xs focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition">
            <div className="pl-3.5 pr-2 text-slate-400">
              <Search className="w-5 h-5 text-slate-500" />
            </div>

            <input
              type="text"
              value={localQuery}
              onChange={handleChange}
              placeholder="Search by scheme name, ministry, or topic (e.g. loan, scholarship)..."
              className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm px-2 py-3 focus:outline-none"
            />

            {localQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="p-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="pr-1.5">
              <VoiceSearch onResult={handleVoiceResult} />
            </div>

            <div className="pr-1.5">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-md transition cursor-pointer"
              >
                Search
              </button>
            </div>
          </div>
        </form>

        {/* Popular Category Chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs">
          <span className="text-slate-500 font-medium mr-1">Popular:</span>
          {['Scholarships', 'Agriculture', 'Women Welfare', 'Business Loans', 'Health'].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleQuickChip(chip)}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
