import React from 'react';
import { Landmark, MapPin, Zap, ExternalLink, Tag, Globe, Sparkles, Heart } from 'lucide-react';
import useLocalStorage from '../hooks/useLocalStorage';
import { Link } from 'react-router-dom';

export default function SchemeCard({ scheme, matchScore }) {
  const [likedSchemes, setLikedSchemes] = useLocalStorage('likedSchemes', []);
  const isLiked = likedSchemes.includes(scheme.slug);
  const toggleLike = () => {
    if (isLiked) {
      setLikedSchemes(likedSchemes.filter(s => s !== scheme.slug));
    } else {
      setLikedSchemes([...likedSchemes, scheme.slug]);
    }
  };
  if (!scheme) return null;

  const isCentral = scheme.level === 'Central';
  const categories = scheme.categories || [];
  const briefDesc = scheme.brief_description || 'Detailed scheme guidelines and financial assistance managed by nodal department.';

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full group relative">
      {matchScore && (
        <div className="absolute top-3 right-3 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold px-2 py-0.5 rounded-md">
          {matchScore}% Match
        </div>
      )}

      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {/* Level & State Badge */}
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border flex items-center gap-1 ${
            isCentral
              ? 'bg-purple-50 text-purple-700 border-purple-200'
              : 'bg-indigo-50 text-indigo-700 border-indigo-200'
          }`}>
            {isCentral ? (
              <>
                <Landmark className="w-3 h-3 text-purple-600" />
                Central Scheme
              </>
            ) : (
              <>
                <MapPin className="w-3 h-3 text-indigo-600" />
                {scheme.state || 'State/UT'}
              </>
            )}
          </span>

          {/* DBT Badge */}
          {scheme.dbt_scheme && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-600" />
              DBT
            </span>
          )}

          {/* Application Mode */}
          {scheme.application_mode && (
            <span className="text-[11px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200 font-medium">
              {scheme.application_mode}
            </span>
          )}
        </div>

        {/* Scheme Title */}
        <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors font-outfit mb-2 leading-snug">
          <Link to={`/scheme/${scheme.slug}`} className="hover:underline">
            {scheme.title}
          </Link>
        </h3>

        {/* Nodal Ministry / Agency */}
        {(scheme.nodal_ministry || scheme.implementing_agency) && (
          <p className="text-xs text-slate-500 mb-2.5 font-medium flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{scheme.nodal_ministry || scheme.implementing_agency}</span>
          </p>
        )}

        {/* Brief Description */}
        <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed font-normal">
          {briefDesc}
        </p>

        {/* Categories Tags */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {categories.slice(0, 3).map((cat, idx) => (
              <span key={idx} className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 border border-slate-200">
                {cat}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
        <button
          onClick={toggleLike}
          className={`heart-btn ${isLiked ? 'liked' : ''} cursor-pointer`}
          aria-label={isLiked ? 'Unlike' : 'Like'}
        >
          <Heart className="w-4 h-4" />
        </button>
        <Link
          to={`/scheme/${scheme.slug}`}
          className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg hover:bg-indigo-600 hover:text-white transition-colors flex items-center gap-1.5 shadow-2xs"
        >
          View Details
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
