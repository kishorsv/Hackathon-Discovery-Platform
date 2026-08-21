import React, { useState } from 'react';
import { Search, MapPin, Sparkles, ArrowRight, Flame, Layers, Shield, Cpu, Award } from 'lucide-react';
import { CITIES_LIST } from './Navbar';

interface HeroSectionProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  onPerformSearch: (smart?: boolean) => void;
  isAiProcessing?: boolean;
  onOpenAIMatcher: () => void;
}

const FLOATING_TAGS = [
  { text: 'AI/ML & LLMs', pos: 'top-12 left-[8%]', icon: Sparkles, color: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40' },
  { text: 'Web Development', pos: 'top-28 right-[10%]', icon: Layers, color: 'text-blue-400 border-blue-500/30 bg-blue-950/40' },
  { text: 'Cybersecurity', pos: 'bottom-20 left-[12%]', icon: Shield, color: 'text-rose-400 border-rose-500/30 bg-rose-950/40' },
  { text: 'IoT & Robotics', pos: 'bottom-16 right-[14%]', icon: Cpu, color: 'text-amber-400 border-amber-500/30 bg-amber-950/40' },
  { text: 'Government MeitY SIH', pos: 'top-40 left-[18%]', icon: Award, color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40' },
];

const PRESET_SEARCHES = [
  'AI hackathons in Bengaluru',
  'Offline hackathons near Mysuru',
  'College student challenges',
  'MeitY Government SIH',
  'High prize pool ₹10L+',
  'Online Ethereum Web3',
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  searchQuery,
  setSearchQuery,
  selectedCity,
  setSelectedCity,
  onPerformSearch,
  isAiProcessing = false,
  onOpenAIMatcher,
}) => {
  const [cityOpen, setCityOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPerformSearch();
  };

  const handleSelectPreset = (preset: string) => {
    setSearchQuery(preset);
    // If includes city name, update city
    if (preset.toLowerCase().includes('bengaluru')) setSelectedCity('Bengaluru');
    else if (preset.toLowerCase().includes('mysuru')) setSelectedCity('Mysuru');
    else if (preset.toLowerCase().includes('online')) setSelectedCity('Online');
    
    // Auto-trigger search
    setTimeout(() => {
      onPerformSearch(true);
    }, 50);
  };

  return (
    <section className="relative w-full pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden bg-grid-pattern">
      {/* Ambient background glow & radial lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-blue-600/20 via-indigo-600/25 to-cyan-500/20 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-2/3 right-10 w-96 h-80 bg-purple-600/15 blur-[100px] pointer-events-none rounded-full" />

      {/* Floating Category Elements in Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden hidden xl:block">
        {FLOATING_TAGS.map((tag, idx) => {
          const Icon = tag.icon;
          return (
            <div
              key={idx}
              className={`absolute ${tag.pos} px-3 py-1.5 rounded-full border text-xs font-medium backdrop-blur-md shadow-lg flex items-center gap-1.5 animate-float-slow opacity-80 hover:opacity-100 transition-opacity`}
              style={{ animationDelay: `${idx * 1.5}s` }}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tag.text}</span>
            </div>
          );
        })}
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Top pill badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-medium mb-6 shadow-sm shadow-indigo-500/10">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>India & Global Premier Hackathon Discovery Engine</span>
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span className="text-slate-400">Live 2026 Deadlines</span>
        </div>

        {/* Main headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-[1.1] mb-5">
          FIND YOUR NEXT{' '}
          <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
            HACKATHON.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 mb-10 leading-relaxed font-normal">
          Discover upcoming hackathons, coding competitions, college challenges, and government innovation grants near you.
        </p>

        {/* Search Interface */}
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className="p-2 rounded-2xl bg-slate-900/90 border border-white/15 shadow-2xl backdrop-blur-2xl flex flex-col md:flex-row items-stretch gap-2"
          >
            {/* Search Input Field */}
            <div className="flex-1 relative flex items-center min-h-[48px] px-3.5 bg-slate-950/60 rounded-xl border border-white/5">
              <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
              <input
                id="main-hackathon-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search hackathons, AI, Web3, colleges, SIH..."
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-slate-400 hover:text-white px-1.5 py-0.5"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Location dropdown selector inside search box */}
            <div className="relative min-w-[170px]">
              <button
                type="button"
                id="hero-city-select-btn"
                onClick={() => setCityOpen(!cityOpen)}
                className="w-full h-full min-h-[48px] px-3.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-between text-xs text-slate-200 hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate font-medium">{selectedCity === 'All' ? 'All Locations' : selectedCity}</span>
                </div>
                <span className="text-[10px] text-slate-400 ml-1">▼</span>
              </button>

              {cityOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-slate-900 border border-white/15 shadow-2xl p-1 z-50 max-h-56 overflow-y-auto">
                  {CITIES_LIST.map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => {
                        setSelectedCity(city === 'All Locations' ? 'All' : city);
                        setCityOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {city}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Submit Button */}
            <button
              type="submit"
              id="hero-search-submit-btn"
              disabled={isAiProcessing}
              className="px-6 py-3 min-h-[48px] rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold text-xs tracking-wide uppercase transition-all duration-300 shadow-lg shadow-blue-600/30 hover:shadow-cyan-500/40 flex items-center justify-center gap-2 group cursor-pointer"
            >
              {isAiProcessing ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>AI Parsing...</span>
                </>
              ) : (
                <>
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Quick preset chips */}
          <div className="mt-4 flex items-center justify-center flex-wrap gap-2 text-xs text-slate-400">
            <span className="flex items-center gap-1 text-[11px] text-slate-400 mr-1 font-medium">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              Try Natural Search:
            </span>
            {PRESET_SEARCHES.map((preset, i) => (
              <button
                key={i}
                id={`preset-search-${i}`}
                onClick={() => handleSelectPreset(preset)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 hover:text-cyan-300 transition-colors"
              >
                "{preset}"
              </button>
            ))}
          </div>
        </div>

        {/* AI Quick Callout Banner */}
        <div className="mt-8 inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-slate-900/80 border border-indigo-500/20 shadow-md">
          <div className="w-7 h-7 rounded-xl bg-indigo-600/30 flex items-center justify-center text-cyan-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-xs text-slate-300 text-left">
            Not sure where to start? Let our <strong className="text-cyan-300">AI Matcher</strong> analyze your skills & recommend the top 3 high-probability hackathons.
          </p>
          <button
            id="hero-ai-matcher-launch-btn"
            onClick={onOpenAIMatcher}
            className="text-xs font-semibold text-cyan-300 hover:text-white underline underline-offset-2 shrink-0 cursor-pointer"
          >
            Launch AI Matcher &rarr;
          </button>
        </div>

      </div>
    </section>
  );
};
