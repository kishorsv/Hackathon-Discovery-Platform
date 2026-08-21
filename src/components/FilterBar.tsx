import React, { useState } from 'react';
import { 
  Filter, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  Sparkles, 
  SlidersHorizontal,
  MapPin,
  Laptop,
  Building,
  Code2,
  GraduationCap,
  Trophy,
  Calendar,
  Check
} from 'lucide-react';
import { SearchFilters, EventMode, OrganizerType, EligibilityType } from '../types';

interface FilterBarProps {
  filters: SearchFilters;
  setFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  totalResultsCount: number;
  onResetFilters: () => void;
}

const MODES: { label: string; value: EventMode }[] = [
  { label: 'Offline / In-Person', value: 'Offline' },
  { label: 'Online / Virtual', value: 'Online' },
  { label: 'Hybrid', value: 'Hybrid' },
];

const ORGANIZERS: { label: string; value: OrganizerType }[] = [
  { label: 'Government / MeitY', value: 'Government' },
  { label: 'Tech Companies', value: 'Company' },
  { label: 'Universities (IIT/NIT)', value: 'University' },
  { label: 'Engineering Colleges', value: 'College' },
  { label: 'Startups & Incubators', value: 'Startup' },
  { label: 'Developer Communities', value: 'Community' },
];

const TECHNOLOGIES = [
  'AI/ML',
  'Generative AI',
  'Web Development',
  'Mobile Apps',
  'Cybersecurity',
  'Blockchain',
  'IoT',
  'Robotics',
  'Cloud',
  'Data Science',
];

const ELIGIBILITIES: { label: string; value: EligibilityType }[] = [
  { label: 'College Students', value: 'College students' },
  { label: 'All Students', value: 'Students' },
  { label: 'Professional Developers', value: 'Developers' },
  { label: 'Beginners / Freshers', value: 'Beginners' },
  { label: 'Open To All', value: 'Open to all' },
];

const PRIZE_OPTIONS = [
  { label: 'Any Prize', value: 0 },
  { label: '₹1 Lakh +', value: 100000 },
  { label: '₹5 Lakh +', value: 500000 },
  { label: '₹10 Lakh +', value: 1000000 },
  { label: '₹20 Lakh +', value: 2000000 },
];

const RADIUS_OPTIONS = [
  { label: 'All Distances', value: null },
  { label: 'Within 10 km', value: 10 },
  { label: 'Within 25 km', value: 25 },
  { label: 'Within 50 km', value: 50 },
  { label: 'Within 100 km', value: 100 },
];

const SORT_OPTIONS = [
  { label: '✨ Recommended & Featured', value: 'recommended' },
  { label: '⏰ Deadline (Closing Soonest)', value: 'deadline_asc' },
  { label: '🏆 Highest Prize Pool', value: 'prize_desc' },
  { label: '📅 Event Start Date', value: 'date_asc' },
  { label: '🔥 Trending & Popular', value: 'trending' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  setFilters,
  totalResultsCount,
  onResetFilters,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Toggle helper for arrays
  const toggleArrayItem = <T,>(arr: T[], item: T): T[] => {
    if (arr.includes(item)) {
      return arr.filter((i) => i !== item);
    } else {
      return [...arr, item];
    }
  };

  // Calculate active filter count
  const activeCount =
    (filters.city !== 'All' ? 1 : 0) +
    (filters.radiusKm !== null ? 1 : 0) +
    filters.modes.length +
    filters.organizerTypes.length +
    filters.technologies.length +
    filters.eligibility.length +
    (filters.minPrize > 0 ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.dateRange !== 'all' ? 1 : 0);

  return (
    <div className="w-full bg-slate-900/60 border-y border-white/10 backdrop-blur-lg sticky top-16 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        
        {/* Top Control Bar: Active filters, Quick pills & Sort dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Left: Filter Toggle & Active Count */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              id="toggle-filter-panel-btn"
              onClick={() => setIsExpanded(!isExpanded)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isExpanded || activeCount > 0
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm shadow-indigo-500/10'
                  : 'bg-white/5 text-slate-300 hover:text-white border border-white/10 hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
              <span>Filters</span>
              {activeCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-bold text-[10px] flex items-center justify-center">
                  {activeCount}
                </span>
              )}
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5 ml-0.5" /> : <ChevronDown className="w-3.5 h-3.5 ml-0.5" />}
            </button>

            {/* Quick Toggle: Verified Only */}
            <button
              id="filter-verified-toggle"
              onClick={() => setFilters((prev) => ({ ...prev, verifiedOnly: !prev.verifiedOnly }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                filters.verifiedOnly
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${filters.verifiedOnly ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>Verified Only</span>
            </button>

            {/* Quick Toggle: Offline / In-Person */}
            <button
              id="filter-quick-offline-toggle"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  modes: toggleArrayItem(prev.modes, 'Offline'),
                }))
              }
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                filters.modes.includes('Offline')
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              <MapPin className="w-3 h-3 text-blue-400" />
              <span>Offline</span>
            </button>

            {/* Quick Toggle: Online */}
            <button
              id="filter-quick-online-toggle"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  modes: toggleArrayItem(prev.modes, 'Online'),
                }))
              }
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                filters.modes.includes('Online')
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                  : 'bg-white/5 text-slate-400 border-white/10 hover:text-slate-200'
              }`}
            >
              <Laptop className="w-3 h-3 text-purple-400" />
              <span>Online</span>
            </button>

            {/* Results Count display */}
            <div className="text-xs text-slate-400 pl-1">
              Showing <span className="font-semibold text-white">{totalResultsCount}</span> events
            </div>

            {/* Reset Filters button */}
            {activeCount > 0 && (
              <button
                id="reset-all-filters-btn"
                onClick={onResetFilters}
                className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 px-2 py-1 rounded-md hover:bg-rose-500/10 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right: Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 hidden sm:inline">Sort:</span>
            <select
              id="hackathons-sort-select"
              value={filters.sortBy}
              onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as any }))}
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-xs font-medium text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-200">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Expandable Advanced Filter Panel */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs animate-in fade-in slide-in-from-top-2 duration-200">
            
            {/* Column 1: Mode & Distance Radius */}
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Laptop className="w-3.5 h-3.5 text-cyan-400" />
                  Event Mode
                </p>
                <div className="space-y-1.5">
                  {MODES.map((m) => {
                    const isChecked = filters.modes.includes(m.value);
                    return (
                      <button
                        key={m.value}
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            modes: toggleArrayItem(prev.modes, m.value),
                          }))
                        }
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                          isChecked
                            ? 'bg-indigo-600/30 text-indigo-300 font-medium border border-indigo-500/30'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>{m.label}</span>
                        {isChecked && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  Search Radius
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {RADIUS_OPTIONS.map((r) => (
                    <button
                      key={r.label}
                      onClick={() => setFilters((prev) => ({ ...prev, radiusKm: r.value }))}
                      className={`px-2 py-1 rounded text-[11px] text-left transition-colors ${
                        filters.radiusKm === r.value
                          ? 'bg-blue-600/30 text-blue-300 font-semibold border border-blue-500/40'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Organizer Type */}
            <div>
              <p className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-emerald-400" />
                Organizer Type
              </p>
              <div className="space-y-1.5">
                {ORGANIZERS.map((org) => {
                  const isChecked = filters.organizerTypes.includes(org.value);
                  return (
                    <button
                      key={org.value}
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          organizerTypes: toggleArrayItem(prev.organizerTypes, org.value),
                        }))
                      }
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                        isChecked
                          ? 'bg-emerald-600/25 text-emerald-300 font-medium border border-emerald-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{org.label}</span>
                      {isChecked && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 3: Technologies */}
            <div>
              <p className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-purple-400" />
                Technology Tracks
              </p>
              <div className="flex flex-wrap gap-1 max-h-48 overflow-y-auto pr-1">
                {TECHNOLOGIES.map((tech) => {
                  const isChecked = filters.technologies.includes(tech);
                  return (
                    <button
                      key={tech}
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          technologies: toggleArrayItem(prev.technologies, tech),
                        }))
                      }
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                        isChecked
                          ? 'bg-purple-600/30 text-purple-200 border-purple-500/40'
                          : 'bg-white/5 text-slate-400 border-white/5 hover:text-white'
                      }`}
                    >
                      {tech}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Column 4: Eligibility & Minimum Prize */}
            <div className="space-y-3">
              <div>
                <p className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                  Eligibility
                </p>
                <div className="space-y-1">
                  {ELIGIBILITIES.map((el) => {
                    const isChecked = filters.eligibility.includes(el.value);
                    return (
                      <button
                        key={el.value}
                        onClick={() =>
                          setFilters((prev) => ({
                            ...prev,
                            eligibility: toggleArrayItem(prev.eligibility, el.value),
                          }))
                        }
                        className={`w-full flex items-center justify-between px-2 py-1 rounded text-[11px] text-left transition-colors ${
                          isChecked
                            ? 'bg-amber-600/25 text-amber-300 font-medium border border-amber-500/30'
                            : 'bg-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>{el.label}</span>
                        {isChecked && <Check className="w-3 h-3 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-yellow-400" />
                  Minimum Prize Pool
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {PRIZE_OPTIONS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => setFilters((prev) => ({ ...prev, minPrize: p.value }))}
                      className={`px-2 py-1 rounded text-[11px] text-left transition-colors ${
                        filters.minPrize === p.value
                          ? 'bg-yellow-600/30 text-yellow-300 font-semibold border border-yellow-500/40'
                          : 'bg-white/5 text-slate-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
