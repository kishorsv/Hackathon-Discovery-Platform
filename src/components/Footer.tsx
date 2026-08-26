import React from 'react';
import { Radio, ShieldCheck, Heart, Sparkles, MapPin, ExternalLink, Github, Twitter, Linkedin, Zap, Terminal, Layers } from 'lucide-react';

interface FooterProps {
  onSelectCity: (city: string) => void;
  onOpenAIMatcher: () => void;
  onNavigateTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCity,
  onOpenAIMatcher,
  onNavigateTab,
}) => {
  return (
    <footer className="w-full bg-[#030306] border-t border-white/10 text-slate-400 text-xs mt-20 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-cyan-600/10 blur-[120px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25">
                <svg className="w-4 h-4 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8" />
                  <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)" />
                </svg>
              </div>
              <span className="text-lg font-black tracking-tight text-white font-mono">
                HACK<span className="text-cyan-400">SPHERE</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed font-normal">
              Discover. Team Up. Build. Win. The premier intelligence engine for discovering hackathons, collegiate challenges, innovation grants, and forming winning development teams.
            </p>
            <div className="flex items-center gap-2 pt-1 text-emerald-400 text-[11px] font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Verified Official Registration Portals</span>
            </div>
          </div>

          {/* Quick Hub Cities */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-4 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              Popular Hubs
            </h4>
            <ul className="space-y-2.5 text-xs">
              {['Bengaluru', 'Mysuru', 'Mumbai', 'Delhi', 'Hyderabad', 'Online'].map((city) => (
                <li key={city}>
                  <button
                    onClick={() => {
                      onSelectCity(city);
                      onNavigateTab('discover');
                      window.scrollTo({ top: 380, behavior: 'smooth' });
                    }}
                    className="text-slate-400 hover:text-cyan-300 transition-colors flex items-center gap-1.5 group cursor-pointer"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-cyan-400 transition-colors" />
                    <span>Hackathons in {city}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Sections */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-4 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Platform Navigation
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigateTab('discover')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Discover All Events
                </button>
              </li>
              <li>
                <button onClick={onOpenAIMatcher} className="text-cyan-300 hover:text-cyan-200 transition-colors flex items-center gap-1.5 cursor-pointer font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  AI Hackathon Matcher
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('teams')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Team Finder Network
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dashboard')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Deadline Tracker & Bookmarks
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('admin')} className="text-slate-400 hover:text-white transition-colors cursor-pointer">
                  Organizer Verification Hub
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('api-health')} className="text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer flex items-center gap-1.5 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  API & Infrastructure Health Monitor
                </button>
              </li>
            </ul>
          </div>

          {/* Ingestion Partners & Sources */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-4 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              Ingested Direct Sources
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-3">
              Curating official events from Devfolio, Unstop, MLH, SIH (Smart India Hackathon), Kaggle, IIT Bombay, IISc Bengaluru, and Google Cloud Developer communities.
            </p>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] text-slate-300">
              <span className="text-cyan-300 font-semibold">Instant Direct Links:</span> All registration links safely redirect to official host forms with verified endpoints.
            </div>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 HACKFLOW Inc. Built with precision for developers and innovation builders.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-300 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
              System Status: <strong className="text-cyan-300 font-normal">All Ingestion Pipelines Operational</strong>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};

