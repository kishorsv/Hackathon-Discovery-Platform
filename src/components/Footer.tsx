import React from 'react';
import { Radio, ShieldCheck, Heart, Sparkles, MapPin, ExternalLink, Github, Twitter, Linkedin } from 'lucide-react';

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
    <footer className="w-full bg-slate-950 border-t border-white/10 text-slate-400 text-xs mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center text-white">
                <Radio className="w-4 h-4" />
              </div>
              <span className="text-base font-bold text-white tracking-tight">DevPulse</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              India and global premier verified hackathon discovery platform. Track real-time registration deadlines, prizes, problem tracks, and find team collaborators.
            </p>
            <div className="flex items-center gap-2 pt-1 text-emerald-400 text-[11px] font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Verified Official Registration Portals</span>
            </div>
          </div>

          {/* Quick Hub Cities */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-3">Popular Hubs</h4>
            <ul className="space-y-2 text-xs">
              {['Bengaluru', 'Mysuru', 'Mumbai', 'Delhi', 'Hyderabad', 'Online'].map((city) => (
                <li key={city}>
                  <button
                    onClick={() => {
                      onSelectCity(city);
                      onNavigateTab('discover');
                      window.scrollTo({ top: 400, behavior: 'smooth' });
                    }}
                    className="hover:text-cyan-300 transition-colors flex items-center gap-1.5"
                  >
                    <MapPin className="w-3 h-3 text-cyan-500" />
                    <span>Hackathons in {city}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Sections */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-3">Platform Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigateTab('discover')} className="hover:text-white transition-colors">
                  Discover All Events
                </button>
              </li>
              <li>
                <button onClick={onOpenAIMatcher} className="text-cyan-300 hover:text-cyan-200 transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  AI Hackathon Matcher
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('teams')} className="hover:text-white transition-colors">
                  Team Finder Network
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('dashboard')} className="hover:text-white transition-colors">
                  Deadline Tracker & Bookmarks
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('admin')} className="hover:text-white transition-colors">
                  Organizer Verification Hub
                </button>
              </li>
            </ul>
          </div>

          {/* Ingestion Partners & Disclaimer */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] mb-3">Ingested Direct Sources</h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              Curating official events from Devfolio, Unstop, MLH, SIH, Kaggle, IIT Bombay, IISc Bengaluru, and Google Cloud Developer communities.
            </p>
            <p className="text-[11px] text-slate-500 mt-3">
              Registration links safely redirect to official host forms with authenticated endpoints.
            </p>
          </div>

        </div>

        {/* Bottom copyright */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 DevPulse. Built with precision for developers and innovation builders.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              Powered by <strong className="text-cyan-300">Gemini 3.7 Flash</strong>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
