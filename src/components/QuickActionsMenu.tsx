import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  ExternalLink, 
  Zap, 
  ChevronUp, 
  ChevronDown, 
  Sparkles,
  Flame,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import { Hackathon } from '../types';
import { hackathonApi } from '../services/api';

interface QuickActionsMenuProps {
  hackathon: Hackathon;
}

// Crisp Discord logo SVG
const DiscordLogo: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
  </svg>
);

export const QuickActionsMenu: React.FC<QuickActionsMenuProps> = ({ hackathon }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const websiteUrl = hackathon.officialUrl || hackathon.sourceUrl || hackathon.registrationUrl;
  const discordUrl = hackathon.discordUrl || 'https://discord.gg/hackathons';
  const registerUrl = hackathon.registrationUrl;

  return (
    <aside 
      id="modal-floating-quick-actions" 
      aria-label="Quick Actions Floating Menu"
      className="sticky bottom-4 right-4 z-30 self-end ml-auto flex flex-col items-end pointer-events-auto select-none mt-2"
    >
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            id="quick-actions-panel"
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mb-2 p-2.5 rounded-2xl bg-slate-950/95 border border-cyan-500/30 backdrop-blur-xl shadow-2xl shadow-cyan-950/50 flex flex-col gap-2 min-w-[260px] sm:min-w-[290px]"
          >
            {/* Header / Caption */}
            <div className="flex items-center justify-between px-2 pt-1 pb-0.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <div className="flex items-center gap-1.5 text-cyan-300">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Quick Actions</span>
              </div>
              <span className="text-[10px] text-slate-500 font-medium">Direct Links</span>
            </div>

            {/* Action 1: Register */}
            <motion.a
              id="quick-action-register-btn"
              href={registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => hackathonApi.recordClick(hackathon.id)}
              whileHover={{ scale: 1.02, x: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="group flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white border border-blue-400/30 shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                  <Flame className="w-4 h-4 text-amber-300" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                    <span>Register</span>
                    <span className="px-1.5 py-0.2 text-[9px] rounded bg-white/25 text-white font-extrabold uppercase">
                      Portal
                    </span>
                  </div>
                  <p className="text-[10px] text-blue-100/90 font-medium leading-tight">
                    Official participant signup
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-white/80 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </motion.a>

            {/* Action 2: View Official Website */}
            <motion.a
              id="quick-action-website-btn"
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, x: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="group flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 text-slate-200 hover:text-white border border-white/10 hover:border-cyan-500/40 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 group-hover:scale-110 transition-transform">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                    <span>View Official Website</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-medium leading-tight">
                    Organizer info & verified rules
                  </p>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
            </motion.a>

            {/* Action 3: Join Discord */}
            <motion.a
              id="quick-action-discord-btn"
              href={discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02, x: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="group flex items-center justify-between p-2.5 rounded-xl bg-[#5865F2]/20 hover:bg-[#5865F2]/30 text-indigo-100 hover:text-white border border-[#5865F2]/40 hover:border-[#5865F2]/70 shadow-sm shadow-[#5865F2]/10 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#5865F2] flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                  <DiscordLogo className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold leading-tight flex items-center gap-1.5">
                    <span>Join Discord</span>
                    <span className="px-1.5 py-0.2 text-[9px] rounded bg-[#5865F2]/40 text-indigo-200 font-semibold">
                      Community
                    </span>
                  </div>
                  <p className="text-[10px] text-indigo-200/80 font-medium leading-tight">
                    Find teammates & get mentorship
                  </p>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-indigo-300 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Pill Button */}
      <motion.button
        id="quick-actions-trigger-btn"
        onClick={() => setIsExpanded(!isExpanded)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title={isExpanded ? 'Collapse Quick Actions' : 'Expand Quick Actions'}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold shadow-lg border transition-all cursor-pointer backdrop-blur-md ${
          isExpanded 
            ? 'bg-slate-900/90 text-cyan-300 border-cyan-500/40 hover:bg-slate-800' 
            : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-white/20 shadow-cyan-500/30'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <Zap className={`w-3.5 h-3.5 ${isExpanded ? 'text-cyan-400' : 'text-amber-300 animate-pulse'}`} />
          <span>Quick Actions</span>
        </div>
        {isExpanded ? (
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        ) : (
          <ChevronUp className="w-3.5 h-3.5 text-white" />
        )}
      </motion.button>
    </aside>
  );
};
