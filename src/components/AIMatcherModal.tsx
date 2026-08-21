import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Trophy, 
  Brain, 
  Lightbulb, 
  ShieldCheck, 
  ExternalLink,
  Target
} from 'lucide-react';
import { UserProfile, MatchResult, Hackathon } from '../types';
import { formatCurrency, triggerConfetti } from '../utils/formatters';

interface AIMatcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onViewEventDetails: (hackathon: Hackathon) => void;
}

const PRESET_GOALS = [
  "I'm an AI/ML student from Bengaluru looking for in-person high prize hackathons.",
  "Web3 & Blockchain developer wanting global virtual hackathons with grants.",
  "Beginner college student looking for supportive mentors in Karnataka.",
  "Cybersecurity researcher seeking defensive challenges & government prizes.",
  "Hardware & IoT builder interested in smart city and green tech projects.",
];

export const AIMatcherModal: React.FC<AIMatcherModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onViewEventDetails,
}) => {
  if (!isOpen) return null;

  const [naturalGoal, setNaturalGoal] = useState("I'm an AI/ML student from Bengaluru and I want offline hackathons with strong prizes and mentorship.");
  const [skillsInput, setSkillsInput] = useState(userProfile.skills.join(', '));
  const [cityInput, setCityInput] = useState(userProfile.city);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleRunMatcher = async () => {
    setIsLoading(true);
    setHasSearched(true);

    try {
      const skillsArray = skillsInput.split(',').map((s) => s.trim()).filter(Boolean);
      const res = await fetch('/api/ai/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: {
            ...userProfile,
            skills: skillsArray,
            city: cityInput,
          },
          naturalGoal,
        }),
      });
      const data = await res.json();
      if (data.success && data.matches) {
        setMatches(data.matches);
        triggerConfetti();
      }
    } catch (err) {
      console.error('Error running AI matcher:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      
      {/* Modal Container */}
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-6 sm:p-7 bg-gradient-to-r from-slate-950 via-cyan-950/30 to-indigo-950/40 border-b border-white/10 relative">
          <button
            id="close-ai-matcher-btn"
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/30">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>AI Hackathon Matcher</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  GEMINI 3.7
                </span>
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Tell us your background, skills, and aspirations to get ranked recommendations with bespoke project ideas.
              </p>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-6 flex-1 text-slate-200 text-xs">
          
          {/* Input Form */}
          <div className="space-y-4 p-4 rounded-2xl bg-slate-950/80 border border-white/10">
            
            {/* Natural Goal Prompt */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                Describe What You Are Looking For:
              </label>
              <textarea
                id="ai-matcher-goal-input"
                rows={2}
                value={naturalGoal}
                onChange={(e) => setNaturalGoal(e.target.value)}
                placeholder="e.g. I am an AI/ML student from Bengaluru wanting offline hackathons with big cash prizes..."
                className="w-full p-3 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 leading-relaxed resize-none"
              />
            </div>

            {/* Presets */}
            <div className="flex items-center flex-wrap gap-1.5">
              <span className="text-[11px] text-slate-400 font-medium">Quick Prompts:</span>
              {PRESET_GOALS.map((preset, i) => (
                <button
                  key={i}
                  id={`matcher-preset-${i}`}
                  onClick={() => setNaturalGoal(preset)}
                  className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 hover:text-cyan-300 border border-white/5 transition-colors"
                >
                  "{preset.slice(0, 32)}..."
                </button>
              ))}
            </div>

            {/* Profile fields: Skills & City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Key Tech Skills</label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  placeholder="Python, React, Generative AI, IoT, etc."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Your Current Location</label>
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  placeholder="Bengaluru, Mysuru, Mumbai, Delhi, etc."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Submit Matcher Button */}
            <button
              id="submit-ai-matcher-btn"
              onClick={handleRunMatcher}
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-white" />
                  <span>Analyzing Match Matrices...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                  <span>Find My Best Hackathon Matches</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Render Matched Results */}
          {hasSearched && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  Top Matched Hackathons For You
                </h3>
                <span className="text-[11px] text-slate-400">Ranked by Gemini AI compatibility</span>
              </div>

              {matches.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs rounded-2xl bg-slate-950/60 border border-white/10">
                  No direct matches found. Try broadening your skill keywords or location.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {matches.map((res, idx) => (
                    <div
                      key={res.hackathon.id}
                      className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-white/10 hover:border-cyan-500/40 transition-all duration-200"
                    >
                      {/* Top Row: Title, Match Score Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-300 border border-emerald-500/30">
                              {res.matchScore}% AI Match
                            </span>
                            <span className="text-[11px] text-slate-400">• {res.hackathon.mode}</span>
                            <span className="text-[11px] text-slate-400">• {res.hackathon.city}</span>
                          </div>
                          <h4 className="text-sm font-bold text-white leading-snug">{res.hackathon.title}</h4>
                          <p className="text-[11px] text-slate-400 mt-0.5">{res.hackathon.organizer}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-xs font-bold text-amber-300">
                            {formatCurrency(res.hackathon.prizePool, res.hackathon.currency)}
                          </p>
                          <p className="text-[10px] text-slate-400">Prize Pool</p>
                        </div>
                      </div>

                      {/* Reasons bullet points */}
                      <div className="mt-3 p-3 rounded-xl bg-slate-900 border border-white/5 space-y-1.5">
                        <p className="text-[11px] font-bold text-cyan-300">Why It's A Match:</p>
                        {res.reasons.map((r, i) => (
                          <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>

                      {/* Suggested Project Idea */}
                      {res.suggestedProjectIdea && (
                        <div className="mt-2.5 flex items-start gap-2 text-[11px] text-slate-300 p-2.5 rounded-xl bg-indigo-950/30 border border-indigo-500/20">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-indigo-300">Winning Concept Suggestion:</strong> {res.suggestedProjectIdea}
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-3.5 flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            onClose();
                            onViewEventDetails(res.hackathon);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-semibold transition-colors"
                        >
                          View Details
                        </button>
                        <a
                          href={res.hackathon.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold flex items-center gap-1 transition-all"
                        >
                          <span>Register</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
