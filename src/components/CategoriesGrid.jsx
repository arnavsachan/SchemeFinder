import React from 'react';
import { 
  Briefcase, Wheat, PiggyBank, HeartHandshake, GraduationCap, 
  Droplet, Compass, Shield, Laptop, Truck, Landmark, UserCheck, 
  HelpCircle, ChevronRight, LayoutGrid 
} from 'lucide-react';

const CATEGORY_ICONS = {
  'Skills & Employment': Briefcase,
  'Agriculture,Rural & Environment': Wheat,
  'Banking,Financial Services and Insurance': PiggyBank,
  'Women and Child': HeartHandshake,
  'Education & Learning': GraduationCap,
  'Utility & Sanitation': Droplet,
  'Travel & Tourism': Compass,
  'Public Safety,Law & Justice': Shield,
  'Science, IT & Communications': Laptop,
  'Transport & Infrastructure': Truck,
  'Social welfare & Empowerment': Landmark,
  'Business & Entrepreneurship': UserCheck,
  'Health & Wellness': HeartHandshake,
  'Sports & Culture': Compass,
  'Housing & Shelter': Landmark
};

export default function CategoriesGrid({ categories = [], selectedCategory, onSelectCategory }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      
      {/* Section Title */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-outfit text-slate-900 flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-indigo-600" />
            Browse Schemes by Category
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Explore 15 major sectors with comprehensive citizen benefits</p>
        </div>

        {selectedCategory !== 'All' && (
          <button
            onClick={() => onSelectCategory('All')}
            className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Clear Filter (Show All)
          </button>
        )}
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {categories.map((item) => {
          const catName = item.category;
          const count = item.count;
          const IconComp = CATEGORY_ICONS[catName] || HelpCircle;
          const isSelected = selectedCategory === catName;

          return (
            <button
              key={catName}
              onClick={() => onSelectCategory(isSelected ? 'All' : catName)}
              className={`p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between group cursor-pointer ${
                isSelected
                  ? 'bg-indigo-50 border-indigo-500 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className={`p-2 rounded-lg transition-colors ${
                  isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                }`}>
                  <IconComp className="w-4 h-4" />
                </div>
                <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
                  isSelected ? 'text-indigo-600 translate-x-0.5' : 'text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5'
                }`} />
              </div>

              <div>
                <h3 className={`text-xs font-bold leading-snug line-clamp-1 ${
                  isSelected ? 'text-indigo-900 font-semibold' : 'text-slate-800 group-hover:text-indigo-600'
                }`}>
                  {catName}
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  {count} Schemes
                </span>
              </div>
            </button>
          );
        })}
      </div>

    </section>
  );
}
