import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ activeTab = "home", onTabChange }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left: Brand */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-slate-500 hover:text-slate-800 bg-slate-100 px-2 py-1 rounded text-xs font-medium cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="w-4 h-4 mr-0.5" />
            <span>Back</span>
          </button>

          <Link to="/" className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight text-slate-900">
              Scheme Finder
            </span>
            <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium border border-slate-200">
              India
            </span>
          </Link>
        </div>

        {/* Center count */}
        <p className="hidden md:block text-xs text-slate-500 font-medium">
          4,764 Government Schemes
        </p>

        {/* Right: Navigation Links */}
        <nav className="flex items-center space-x-1 text-xs sm:text-sm font-medium">
          <button
            onClick={() => onTabChange && onTabChange('home')}
            className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
              activeTab === 'home'
                ? 'bg-slate-900 text-white font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Search
          </button>

          <Link
            to="/find-schemes"
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'find-schemes'
                ? 'bg-slate-900 text-white font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Find Schemes
          </Link>

          <Link
            to="/profile"
            className={`px-3 py-1.5 rounded-md transition ${
              activeTab === 'profile'
                ? 'bg-slate-900 text-white font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Saved & Profile
          </Link>
        </nav>
      </div>
    </header>
  );
}
