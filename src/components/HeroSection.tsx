import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  Flame, 
  Layers, 
  Shield, 
  Cpu, 
  Award, 
  Building, 
  GraduationCap, 
  Globe, 
  Zap,
  TrendingUp,
  CheckCircle2,
  Users
} from 'lucide-react';
import { CITIES_LIST } from './Navbar';

interface HeroSectionProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  onPerformSearch: (smart?: boolean) => void;
  isAiProcessing?: boolean;
  onOpenAIMatcher: () => void;
  onSelectCategory?: (category: string) => void;
  onCreateHackathon?: () => void;
  onExploreHackathons?: () => void;
}

const POPULAR_SEARCH_CHIPS = [
  'AI/ML',
  'Web Development',
  'Cybersecurity',
  'IoT & Robotics',
  'Cloud & DevOps',
  'Blockchain / Web3',
  'Smart India Hackathon',
];

const DISCOVERY_CATEGORIES = [
  { id: 'trending', label: 'Trending', icon: Flame, color: 'text-rose-400 border-rose-500/20 bg-rose-500/10' },
  { id: 'college', label: 'College / Uni', icon: GraduationCap, color: 'text-amber-400 border-amber-500/20 bg-amber-500/10' },
  { id: 'government', label: 'Government', icon: Award, color: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' },
  { id: 'company', label: 'Companies', icon: Building, color: 'text-blue-400 border-blue-500/20 bg-blue-500/10' },
  { id: 'ai', label: 'AI & Generative', icon: Sparkles, color: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/10' },
  { id: 'web', label: 'Web / Mobile', icon: Layers, color: 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10' },
  { id: 'cyber', label: 'Cybersecurity', icon: Shield, color: 'text-purple-400 border-purple-500/20 bg-purple-500/10' },
  { id: 'online', label: '100% Online', icon: Globe, color: 'text-teal-400 border-teal-500/20 bg-teal-500/10' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  setSearchQuery,
  selectedCity,
  setSelectedCity,
  onPerformSearch,
  isAiProcessing = false,
  onOpenAIMatcher,
  onSelectCategory,
  onCreateHackathon,
  onExploreHackathons,
}) => {
  const [cityOpen, setCityOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPerformSearch();
  };

  const handleSelectChip = (chip: string) => {
    setSearchQuery(chip);
    setTimeout(() => {
      onPerformSearch(true);
    }, 60);
  };

  return (
    <section className="relative w-full pt-10 pb-14 sm:pt-16 sm:pb-20 md:pt-20 md:pb-24 overflow-hidden bg-grid-pattern">
      {/* Background ambient multi-color dynamic glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] bg-gradient-to-tr from-blue-600/20 via-indigo-600/20 to-cyan-500/25 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute top-1/2 right-4 sm:right-20 w-80 h-80 bg-purple-600/15 blur-[110px] pointer-events-none rounded-full" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-cyan-600/15 blur-[100px] pointer-events-none rounded-full" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* 1. Top live pill announcement */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/[0.08] border border-cyan-500/25 text-cyan-300 text-xs font-semibold mb-6 shadow-md shadow-cyan-500/10 backdrop-blur-md"
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="tracking-wide uppercase text-[11px] font-bold">HACKSPHERE DISCOVERY ENGINE</span>
          <span className="text-slate-500">•</span>
          <span className="text-slate-300 text-[11px]">Real-Time Offline & Online Hackathon Tracker</span>
        </motion.div>

        {/* 2. Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.08] mb-5"
        >
          Find Your Next Hackathon.{' '}
          <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent underline decoration-cyan-500/30 decoration-wavy decoration-2">
            Build Something Extraordinary.
          </span>
        </motion.h1>

        {/* 3. Description */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
          className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-slate-300 mb-7 leading-relaxed font-normal"
        >
          Discover verified hackathons near you, find teammates, match with events using AI, and register before the deadline.
        </motion.p>

        {/* 3.5 Master CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.22 }}
          className="flex items-center justify-center flex-wrap gap-3 mb-8"
        >
          <button
            id="hero-explore-cta-btn"
            type="button"
            onClick={() => {
              if (onExploreHackathons) onExploreHackathons();
              else {
                const el = document.getElementById('hackathons-results-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Explore Hackathons</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            id="hero-perfect-match-cta-btn"
            type="button"
            onClick={onOpenAIMatcher}
            className="px-5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-cyan-300 hover:text-white border border-cyan-500/40 hover:border-cyan-400 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-md cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Find My Perfect Hackathon</span>
          </button>

          <button
            id="hero-create-hackathon-cta-btn"
            type="button"
            onClick={() => {
              if (onCreateHackathon) onCreateHackathon();
            }}
            className="px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] text-slate-300 hover:text-white border border-white/10 hover:border-white/20 text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Building className="w-3.5 h-3.5 text-amber-400" />
            <span>Create a Hackathon</span>
          </button>
        </motion.div>

        {/* 4. Search Bar Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="max-w-3xl mx-auto"
        >
          <form
            onSubmit={handleSubmit}
            className="p-2 sm:p-2.5 rounded-2xl bg-[#0b0e1a]/90 border border-white/15 shadow-2xl backdrop-blur-2xl flex flex-col md:flex-row items-stretch gap-2.5"
          >
            {/* Search Input */}
            <div className="flex-1 relative flex items-center min-h-[50px] px-4 bg-[#05060b]/80 rounded-xl border border-white/10 focus-within:border-cyan-500/60 transition-colors">
              <Search className="w-4 h-4 text-cyan-400 shrink-0 mr-3" />
              <input
                id="main-hackathon-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic, tech, college, MeitY, Web3..."
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-white/5"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Location Selector */}
            <div className="relative min-w-[170px]">
              <button
                type="button"
                id="hero-city-select-btn"
                onClick={() => setCityOpen(!cityOpen)}
                className="w-full h-full min-h-[50px] px-3.5 rounded-xl bg-[#05060b]/80 border border-white/10 flex items-center justify-between text-xs text-slate-200 hover:text-white hover:border-cyan-500/40 transition-all"
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate font-semibold">{selectedCity === 'All' ? 'All Locations' : selectedCity}</span>
                </div>
                <span className="text-[10px] text-slate-400 ml-1">▼</span>
              </button>

              <AnimatePresence>
                {cityOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 top-full mt-1.5 rounded-2xl bg-[#0c0e18] border border-white/15 shadow-2xl p-1.5 z-50 max-h-56 overflow-y-auto backdrop-blur-2xl"
                  >
                    {CITIES_LIST.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setSelectedCity(city === 'All Locations' ? 'All' : city);
                          setCityOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors ${
                          selectedCity === city || (selectedCity === 'All' && city === 'All Locations')
                            ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                            : 'text-slate-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {city}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search Submit Button */}
            <button
              type="submit"
              id="hero-search-submit-btn"
              disabled={isAiProcessing}
              className="px-7 py-3 min-h-[50px] rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 flex items-center justify-center gap-2 group cursor-pointer shrink-0"
            >
              {isAiProcessing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>AI Matching...</span>
                </>
              ) : (
                <>
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Popular Tag Chips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="mt-4 flex items-center justify-center flex-wrap gap-2 text-xs text-slate-400"
          >
            <span className="flex items-center gap-1 text-[11px] text-slate-400 mr-1 font-semibold">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              Popular:
            </span>
            {POPULAR_SEARCH_CHIPS.map((chip, i) => (
              <button
                key={i}
                id={`popular-chip-${i}`}
                onClick={() => handleSelectChip(chip)}
                className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-[11px] text-slate-300 hover:text-cyan-300 transition-colors"
              >
                {chip}
              </button>
            ))}
          </motion.div>
        </motion.div>

        {/* 5. Discovery Category Cards Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 sm:mt-12"
        >
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="text-left">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                EXPLORE HACKATHONS
              </h2>
              <p className="text-[11px] text-slate-400">Filter by category or track directly</p>
            </div>
            <button
              onClick={onOpenAIMatcher}
              className="text-[11px] font-bold text-cyan-300 hover:text-white flex items-center gap-1 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Smart AI Matcher &rarr;</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {DISCOVERY_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  id={`cat-card-${cat.id}`}
                  onClick={() => {
                    if (onSelectCategory) onSelectCategory(cat.id);
                    else handleSelectChip(cat.label);
                  }}
                  className={`p-3 rounded-2xl border ${cat.color} backdrop-blur-xl hover:scale-[1.03] transition-all flex flex-col items-center justify-center text-center gap-1.5 shadow-lg group cursor-pointer`}
                >
                  <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="text-[11px] font-bold text-slate-200 tracking-tight">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* 6. Ecosystem Trust & Stats Strip */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-10 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center"
        >
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5">
            <p className="text-lg sm:text-xl font-black text-cyan-400 font-mono">10,000+</p>
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Hackathons Tracked</p>
          </div>
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5">
            <p className="text-lg sm:text-xl font-black text-amber-400 font-mono">₹25Cr+</p>
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Prize Pools & Grants</p>
          </div>
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5">
            <p className="text-lg sm:text-xl font-black text-emerald-400 font-mono">100%</p>
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Verified Direct Portals</p>
          </div>
          <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/5">
            <p className="text-lg sm:text-xl font-black text-purple-400 font-mono">50,000+</p>
            <p className="text-[11px] text-slate-400 uppercase font-semibold">Student & Dev Builders</p>
          </div>
        </motion.div>

      </div>
    </section>
  );
};

