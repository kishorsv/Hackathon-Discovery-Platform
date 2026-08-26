import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ShieldCheck, 
  MapPin, 
  Calendar, 
  Clock, 
  Trophy, 
  Users, 
  ExternalLink, 
  Heart, 
  Sparkles, 
  Share2, 
  Download, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Lightbulb, 
  Code, 
  Layers, 
  Send,
  Building,
  Check,
  Flame,
  BookOpen,
  Globe,
  RefreshCw,
  Award,
  Navigation
} from 'lucide-react';
import { Hackathon, AISummary } from '../types';
import { MiniMapPreview } from './MiniMapPreview';
import { PrizePoolBreakdown } from './PrizePoolBreakdown';
import { QuickActionsMenu } from './QuickActionsMenu';
import { HackathonImage } from './HackathonImage';
import { 
  formatCurrency, 
  formatDate, 
  formatDateTime, 
  getTimeRemaining, 
  triggerConfetti, 
  exportHackathonToIcs,
  calculateReadingTime,
  getRegistrationProgress
} from '../utils/formatters';
import { aiApi, hackathonApi } from '../services/api';

interface EventDetailModalProps {
  hackathon: Hackathon | null;
  isOpen: boolean;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onCreateTeamForEvent: (hackathon: Hackathon) => void;
}

interface PitchIdea {
  title: string;
  tagline: string;
  problem: string;
  solution: string;
  stack: string[];
  pitchHook: string;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  hackathon: initialHackathon,
  isOpen,
  onClose,
  isSaved,
  onToggleSave,
  onCreateTeamForEvent,
}) => {
  const [hackathon, setHackathon] = useState<Hackathon | null>(initialHackathon);
  const [isLoadingLive, setIsLoadingLive] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tracks' | 'aiSummary' | 'prizes' | 'schedule' | 'rules' | 'pitchHelper'>('overview');
  const [copied, setCopied] = useState(false);
  const [exportedCalendar, setExportedCalendar] = useState(false);
  const [pitchIdeas, setPitchIdeas] = useState<PitchIdea[]>([]);
  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
  const [customPitchTheme, setCustomPitchTheme] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Sync initialHackathon prop to state
  useEffect(() => {
    if (initialHackathon) {
      setHackathon(initialHackathon);
    }
  }, [initialHackathon]);

  // Fetch live fresh record from GET /api/hackathons/[slug || id] on mount or open
  useEffect(() => {
    let isMounted = true;
    if (isOpen && initialHackathon) {
      const targetIdentifier = initialHackathon.slug || initialHackathon.id;
      setIsLoadingLive(true);
      hackathonApi.getById(targetIdentifier)
        .then((fresh) => {
          if (isMounted && fresh) {
            setHackathon(fresh);
          }
        })
        .catch((err) => {
          console.warn('Live hackathon refresh warning (using cached prop):', err);
        })
        .finally(() => {
          if (isMounted) {
            setIsLoadingLive(false);
          }
        });
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen, initialHackathon?.id, initialHackathon?.slug]);

  const [countdown, setCountdown] = useState(() =>
    hackathon ? getTimeRemaining(hackathon.registrationDeadline) : { days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0, isExpired: false, isUnder48Hours: false }
  );
  const [regProgress, setRegProgress] = useState(() =>
    hackathon
      ? getRegistrationProgress(hackathon.registrationDeadline, hackathon.registrationStart)
      : { percentElapsed: 0, percentRemaining: 100, isUnder48Hours: false, urgentProgress: 0, isExpired: false, startDateFormatted: '', deadlineDateFormatted: '', statusLabel: '', daysRemaining: 0 }
  );

  useEffect(() => {
    if (!hackathon) return;
    setCountdown(getTimeRemaining(hackathon.registrationDeadline));
    setRegProgress(getRegistrationProgress(hackathon.registrationDeadline, hackathon.registrationStart));
    const timer = setInterval(() => {
      setCountdown(getTimeRemaining(hackathon.registrationDeadline));
      setRegProgress(getRegistrationProgress(hackathon.registrationDeadline, hackathon.registrationStart));
    }, 1000);
    return () => clearInterval(timer);
  }, [hackathon?.registrationDeadline, hackathon?.registrationStart]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!hackathon) return null;

  const isUrgent = countdown.isUnder48Hours && !countdown.isExpired;
  const readingStats = calculateReadingTime(hackathon?.description, 200);

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/hackathon/${hackathon.slug || hackathon.id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportToCalendar = () => {
    const success = exportHackathonToIcs(hackathon);
    if (success) {
      setExportedCalendar(true);
      setTimeout(() => setExportedCalendar(false), 2500);
    }
  };

  const handleRegisterClick = async (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!hackathon.registrationUrl) return;

    setIsRegistering(true);
    try {
      // 1. Record outbound registration click telemetry in backend
      await hackathonApi.recordClick(hackathon.id);
      // 2. Open verified official portal in a new tab securely
      window.open(hackathon.registrationUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      console.warn('Registration click handler notice:', err);
      window.open(hackathon.registrationUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleGeneratePitchIdeas = async () => {
    setIsGeneratingPitch(true);
    try {
      const data = await aiApi.generatePitch({
        hackathonId: hackathon.id,
        userSkills: hackathon.technologies,
        problemTheme: customPitchTheme || 'High prize winning prototype',
      });
      if (data && data.ideas) {
        setPitchIdeas(data.ideas);
        triggerConfetti();
      }
    } catch (err) {
      console.error('Error generating pitch ideas:', err);
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  const posterImageSrc = hackathon.posterUrl || hackathon.bannerUrl || hackathon.logo;

  return (
    <AnimatePresence>
      {isOpen && hackathon && (
        <motion.div
          id="event-detail-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto"
        >
          {/* Modal Container */}
          <motion.div
            id="event-detail-modal-container"
            initial={{ opacity: 0, scale: 0.93, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{
              duration: 0.28,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-slate-900 border border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Top Banner & Header */}
            <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border-b border-white/10 overflow-hidden">
              
              {/* Optional Visual Banner Hero Background */}
              {hackathon.bannerUrl && (
                <div className="absolute inset-0 opacity-15 pointer-events-none overflow-hidden">
                  <HackathonImage
                    src={hackathon.bannerUrl}
                    alt={hackathon.title}
                    className="w-full h-full object-cover blur-sm"
                  />
                </div>
              )}

              {/* Close Button */}
              <button
                id="close-event-modal-btn"
                onClick={onClose}
                className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-slate-950/70 hover:bg-slate-800 text-slate-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                title="Close modal (Esc)"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative z-10 p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                  {/* Square Logo / Thumbnail with Fallback */}
                  <div className="relative shrink-0">
                    <HackathonImage
                      src={posterImageSrc}
                      alt={hackathon.title}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-white/15 shadow-2xl bg-slate-800"
                    />
                    {hackathon.verified === 'Verified' && (
                      <div className="absolute -bottom-2 -right-2 p-1 rounded-full bg-emerald-500 text-slate-950 shadow-md" title="Verified official source">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    )}
                  </div>

                  {/* Title & Metadata */}
                  <div className="min-w-0 flex-1 sm:pr-8">
                    {/* Badges */}
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {hackathon.organizerType}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {hackathon.mode}
                      </span>
                      {hackathon.verified === 'Verified' && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          Verified Source
                        </span>
                      )}
                      <span 
                        id="modal-header-reading-time"
                        className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1"
                        title={`Estimated reading time: ${readingStats.displayText}`}
                      >
                        <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{readingStats.displayText}</span>
                      </span>
                      {isLoadingLive && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-slate-800/80 border border-white/5 flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" />
                          <span>Live synced</span>
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight">
                      {hackathon.title}
                    </h2>

                    {/* Tagline / Organizer */}
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium flex items-center gap-2 flex-wrap">
                      <span className="flex items-center gap-1 text-cyan-300">
                        <Building className="w-4 h-4 text-cyan-400" />
                        {hackathon.organizerName || hackathon.organizer}
                      </span>
                      {hackathon.organizerWebsite && (
                        <a 
                          href={hackathon.organizerWebsite} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-indigo-300 hover:text-indigo-200 hover:underline flex items-center gap-1"
                        >
                          <Globe className="w-3 h-3" />
                          <span>Official Portal</span>
                        </a>
                      )}
                    </p>
                  </div>
                </div>

                {/* Quick Action Buttons Row */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                  
                  {/* Countdown Badge */}
                  <div
                    className={`flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-xl border ${
                      countdown.isExpired
                        ? 'bg-slate-900 text-slate-500 border-white/5'
                        : isUrgent
                        ? 'bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/10 animate-pulse'
                        : 'bg-slate-950/80 border-white/10 text-cyan-300'
                    }`}
                  >
                    {isUrgent ? (
                      <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-bounce" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    )}
                    <span className="font-bold">
                      {countdown.isExpired
                        ? 'Registration Closed'
                        : isUrgent
                        ? `⚡ CLOSES IN: ${countdown.days > 0 ? `${countdown.days}d ` : ''}${countdown.hours
                            .toString()
                            .padStart(2, '0')}h : ${countdown.minutes.toString().padStart(2, '0')}m : ${countdown.seconds
                            .toString()
                            .padStart(2, '0')}s`
                        : `Deadline: ${countdown.days}d ${countdown.hours}h ${countdown.minutes}m`}
                    </span>
                  </div>

                  {/* Action Bar */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <motion.button
                      id="modal-save-btn"
                      whileHover={{ scale: 1.05, filter: 'brightness(1.15)' }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      onClick={() => {
                        onToggleSave(hackathon.id);
                        if (!isSaved) triggerConfetti();
                      }}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors border cursor-pointer ${
                        isSaved
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-sm shadow-rose-500/20'
                          : 'bg-white/5 text-slate-300 hover:text-white border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-400 text-rose-400' : ''}`} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </motion.button>

                    <motion.button
                      id="modal-export-calendar-btn"
                      whileHover={{ scale: 1.05, filter: 'brightness(1.15)' }}
                      whileTap={{ scale: 0.96 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      onClick={handleExportToCalendar}
                      title="Export .ics file for Google Calendar, Apple Calendar, or Outlook"
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors border cursor-pointer ${
                        exportedCalendar
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10'
                      }`}
                    >
                      {exportedCalendar ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Exported .ics</span>
                        </>
                      ) : (
                        <>
                          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Export to Calendar</span>
                        </>
                      )}
                    </motion.button>

                    <button
                      id="modal-share-btn"
                      onClick={handleShare}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Link Copied!' : 'Share'}</span>
                    </button>

                    <button
                      id="modal-create-team-btn"
                      onClick={() => {
                        onClose();
                        onCreateTeamForEvent(hackathon);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Find/Create Team</span>
                    </button>

                    {hackathon.registrationUrl ? (
                      <button
                        id="modal-register-external-btn"
                        onClick={handleRegisterClick}
                        disabled={isRegistering}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-blue-600/30 hover:shadow-cyan-500/40 cursor-pointer disabled:opacity-50"
                      >
                        <span>{isRegistering ? 'Opening Portal...' : 'Register on Official Portal'}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        disabled
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider cursor-not-allowed border border-slate-700/50"
                      >
                        <span>Registration Link Unavailable</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Registration Timeline Progress Bar */}
                <div 
                  id="modal-header-registration-timeline" 
                  className="mt-4 p-3.5 rounded-2xl bg-slate-950/70 border border-white/10 backdrop-blur-sm space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-300">
                      <Clock className={`w-3.5 h-3.5 ${regProgress.isExpired ? 'text-slate-500' : isUrgent ? 'text-amber-400 animate-pulse' : 'text-cyan-400'}`} />
                      <span>Registration Timeline</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400 text-[11px]">
                        {regProgress.isExpired ? 'Period ended' : `${regProgress.percentRemaining}% remaining`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span 
                        id="registration-timeline-badge"
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                          regProgress.isExpired
                            ? 'bg-slate-800 text-slate-400 border-white/10'
                            : isUrgent
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                            : regProgress.percentElapsed >= 50
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {regProgress.statusLabel}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar Track */}
                  <div className="relative w-full h-2.5 rounded-full bg-slate-900/90 border border-white/10 p-0.5 overflow-hidden shadow-inner">
                    <motion.div
                      id="registration-timeline-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${regProgress.percentElapsed}%` }}
                      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        regProgress.isExpired
                          ? 'bg-slate-600'
                          : isUrgent
                          ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-red-500 shadow-sm shadow-rose-500/30'
                          : regProgress.percentElapsed >= 50
                          ? 'bg-gradient-to-r from-cyan-400 via-blue-500 to-amber-400 shadow-sm shadow-cyan-500/30'
                          : 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 shadow-sm shadow-emerald-500/30'
                      }`}
                    />
                  </div>

                  {/* Timeline Labels */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-0.5">
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">Opened:</span>
                      <span className="text-slate-300 font-semibold">{regProgress.startDateFormatted}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-slate-500">Deadline:</span>
                      <span className="text-slate-300 font-semibold">{regProgress.deadlineDateFormatted}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex items-center gap-1 px-6 pt-3 border-b border-white/10 bg-slate-950/60 overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: FileText },
                { id: 'tracks', label: `Tracks (${hackathon.tracks?.length || 0})`, icon: Layers, badge: hackathon.tracks?.length },
                { id: 'aiSummary', label: 'AI Executive Summary', icon: Sparkles, highlight: true },
                { id: 'prizes', label: 'Prizes & Perks', icon: Trophy },
                { id: 'schedule', label: 'Schedule & Timeline', icon: Calendar },
                { id: 'rules', label: 'Rules & Eligibility', icon: CheckCircle2 },
                { id: 'pitchHelper', label: 'AI Idea & Pitch Helper', icon: Lightbulb, highlight: true },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 border-b-2 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? tab.highlight
                          ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
                          : 'border-indigo-400 text-indigo-300 bg-indigo-500/10'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${tab.highlight ? 'text-cyan-400' : ''}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Body Content */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1 text-slate-200 text-sm">
              
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  
                  {/* Key Stats Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
                      <p className="text-[11px] text-slate-400 font-medium">Prize Pool</p>
                      <p className="text-base font-bold text-amber-300 mt-0.5">
                        {formatCurrency(hackathon.prizePool, hackathon.currency)}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
                      <p className="text-[11px] text-slate-400 font-medium">Location & Mode</p>
                      <p className="text-base font-bold text-white mt-0.5 truncate">{hackathon.mode === 'Online' ? 'Online / Virtual' : hackathon.city}</p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
                      <p className="text-[11px] text-slate-400 font-medium">Team Size</p>
                      <p className="text-base font-bold text-white mt-0.5">
                        {hackathon.teamMin}-{hackathon.teamMax} Members
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/5">
                      <p className="text-[11px] text-slate-400 font-medium">Eligibility</p>
                      <p className="text-base font-bold text-white mt-0.5 truncate">{hackathon.eligibility}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">About The Event</h3>
                      <div 
                        id="event-description-reading-time"
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-white/10 text-slate-300 text-xs font-medium"
                        title={`Calculated using word count (${readingStats.wordCount} words) ÷ 200 words/min`}
                      >
                        <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{readingStats.displayText}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400 text-[11px]">{readingStats.wordCount} words</span>
                      </div>
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                      {hackathon.description}
                    </p>
                  </div>

                  {/* Venue & Physical Address Details */}
                  {(hackathon.venue || hackathon.address) && (
                    <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 shrink-0 mt-0.5">
                        <MapPin className="w-5 h-5 text-indigo-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-white text-xs uppercase tracking-wider">Official Venue & Address</h4>
                        {hackathon.venue && (
                          <p className="text-sm font-semibold text-cyan-300 mt-0.5">{hackathon.venue}</p>
                        )}
                        {hackathon.address && (
                          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{hackathon.address}</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Technologies & Categories */}
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Technologies & Focus Domains</h3>
                    <div className="flex items-center flex-wrap gap-2">
                      {hackathon.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-3 py-1 rounded-xl bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 text-xs font-semibold"
                        >
                          {tech}
                        </span>
                      ))}
                      {hackathon.categories.map((cat) => (
                        <span
                          key={cat}
                          className="px-3 py-1 rounded-xl bg-purple-500/15 text-purple-200 border border-purple-500/30 text-xs font-semibold"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Mini Preview of Tracks */}
                  {hackathon.tracks && hackathon.tracks.length > 0 && (
                    <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-purple-400" />
                          <span>Competition Tracks ({hackathon.tracks.length})</span>
                        </h3>
                        <button
                          onClick={() => setActiveTab('tracks')}
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold hover:underline cursor-pointer"
                        >
                          View All Tracks &rarr;
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {hackathon.tracks.slice(0, 4).map((tr, i) => (
                          <div key={i} className="p-3 rounded-xl bg-slate-900 border border-white/5 space-y-1">
                            <h4 className="font-bold text-purple-300 text-xs">{tr.name}</h4>
                            <p className="text-slate-300 text-xs line-clamp-2">{tr.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prize Pool Breakdown Preview */}
                  {(hackathon.prizePool > 0 || (hackathon.prizeBreakdown && hackathon.prizeBreakdown.length > 0)) && (
                    <PrizePoolBreakdown 
                      hackathon={hackathon} 
                      variant="compact" 
                      onViewAllPrizes={() => setActiveTab('prizes')} 
                    />
                  )}

                  {/* Location & Mini Map Preview */}
                  <MiniMapPreview hackathon={hackathon} />

                  {/* Verification & Source Integrity */}
                  <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <h4 className="font-bold text-emerald-300 uppercase tracking-wider">Official Verification Notice</h4>
                      <p className="text-slate-300 mt-0.5">
                        {hackathon.verificationNotes || 'Verified through official API feed and validated host credentials.'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Source: <span className="text-slate-200 font-semibold">{hackathon.source}</span> • Last verified: {formatDateTime(hackathon.lastVerifiedAt || hackathon.verificationDate)}
                      </p>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: TRACKS & PROBLEM STATEMENTS */}
              {activeTab === 'tracks' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/40 to-slate-950 border border-purple-500/30 flex items-start gap-3">
                    <Layers className="w-6 h-6 text-purple-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-bold text-white">Event Challenge Tracks & Rubrics</h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Explore the dedicated problem statements, technical requirements, and target impact criteria for each category.
                      </p>
                    </div>
                  </div>

                  {hackathon.tracks && hackathon.tracks.length > 0 ? (
                    <div className="space-y-4">
                      {hackathon.tracks.map((track, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-slate-950/90 border border-white/10 space-y-2.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <h4 className="text-base font-bold text-purple-300 flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center text-xs font-bold border border-purple-500/30">
                                {idx + 1}
                              </span>
                              <span>{track.name}</span>
                            </h4>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                              Track #{idx + 1}
                            </span>
                          </div>

                          <p className="text-slate-300 text-xs leading-relaxed">
                            {track.description}
                          </p>

                          {track.problemStatement && (
                            <div className="p-3.5 rounded-xl bg-slate-900 border border-white/10 space-y-1">
                              <h5 className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                                Official Problem Statement:
                              </h5>
                              <p className="text-xs text-slate-200 italic leading-relaxed">
                                "{track.problemStatement}"
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-white/10 rounded-2xl">
                      Open track format: Participants are encouraged to innovate across all supported technologies.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: AI EXECUTIVE SUMMARY */}
              {activeTab === 'aiSummary' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-indigo-950/40 to-slate-950 border border-cyan-500/30 flex items-start gap-3">
                    <Sparkles className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <h3 className="text-sm font-bold text-white">AI Gemini Fast-Digest</h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Synthesized from official event guidelines, judging criteria, and problem rubrics.
                      </p>
                    </div>
                  </div>

                  {hackathon.aiSummary ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                        <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-1">What You Build</h4>
                        <p className="text-xs text-slate-200 leading-relaxed">{hackathon.aiSummary.whatYouBuild}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                        <h4 className="text-xs font-bold text-blue-300 uppercase tracking-wider mb-1">Who Can Participate</h4>
                        <p className="text-xs text-slate-200 leading-relaxed">{hackathon.aiSummary.whoCanParticipate}</p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                        <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-1">Top Skills Needed</h4>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {hackathon.aiSummary.skillsNeeded.map((skill, i) => (
                            <span key={i} className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-300 text-[11px] border border-emerald-500/20 font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                        <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">Highlight Prize & Perks</h4>
                        <p className="text-xs text-slate-200 leading-relaxed">{hackathon.aiSummary.highlightPrize}</p>
                      </div>

                      <div className="md:col-span-2 p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/25">
                        <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider mb-1">Mentor Pro-Tip</h4>
                        <p className="text-xs text-slate-200 leading-relaxed">{hackathon.aiSummary.quickTips}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 text-center text-slate-400 text-xs">
                      AI summary will automatically generate upon request.
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: PRIZES & PERKS */}
              {activeTab === 'prizes' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <PrizePoolBreakdown hackathon={hackathon} variant="full" />
                </div>
              )}

              {/* TAB 5: SCHEDULE & TIMELINE */}
              {activeTab === 'schedule' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  
                  {/* Event Dates & Quick Calendar Export Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/40 via-indigo-950/30 to-slate-950 border border-blue-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Event Timeline</h4>
                        <p className="text-sm font-semibold text-cyan-300 mt-0.5">
                          {formatDate(hackathon.startDate)} &mdash; {formatDate(hackathon.endDate)}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Registration closes on {formatDate(hackathon.registrationDeadline)}
                        </p>
                      </div>
                    </div>

                    <button
                      id="schedule-tab-export-calendar-btn"
                      onClick={handleExportToCalendar}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0 shadow-sm"
                    >
                      {exportedCalendar ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Exported .ics</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Export to Calendar (.ics)</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Event Schedule & Milestones</h3>
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-indigo-500/30">
                    {hackathon.schedule.map((item, idx) => (
                      <div key={idx} className="relative">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-slate-900 border-2 border-cyan-400" />
                        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-white/10">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span className="font-bold text-cyan-300">{item.time}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 uppercase font-semibold">
                              {item.type}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-white">{item.title}</h4>
                          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 6: RULES & ELIGIBILITY */}
              {activeTab === 'rules' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">Eligibility Criteria</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Open for <strong className="text-cyan-300">{hackathon.eligibility}</strong>. Teams must consist of minimum {hackathon.teamMin} and maximum {hackathon.teamMax} members.
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Competition Rules</h4>
                    <div className="space-y-2.5">
                      {hackathon.rules.map((rule, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950/60 border border-white/5 text-xs text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 7: AI IDEA & PITCH HELPER */}
              {activeTab === 'pitchHelper' && (
                <div className="space-y-5 animate-in fade-in duration-150">
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-950 border border-indigo-500/30">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-cyan-400" />
                          AI Project Brainstormer & Pitch Coach
                        </h3>
                        <p className="text-xs text-slate-300 mt-1">
                          Gemini analyzes this hackathon's exact problem themes, judging criteria, and tech stack to architect winning project ideas.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row items-stretch gap-2">
                      <input
                        type="text"
                        value={customPitchTheme}
                        onChange={(e) => setCustomPitchTheme(e.target.value)}
                        placeholder="Specific theme (e.g., 'Autonomous Multimodal Agents', 'Offline Health')"
                        className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                      />
                      <button
                        id="generate-pitch-ideas-btn"
                        onClick={handleGeneratePitchIdeas}
                        disabled={isGeneratingPitch}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                      >
                        {isGeneratingPitch ? (
                          <>
                            <Sparkles className="w-4 h-4 animate-spin text-white" />
                            <span>Architecting Concepts...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-white" />
                            <span>Brainstorm Ideas</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Render Pitch Ideas */}
                  {pitchIdeas.length > 0 ? (
                    <div className="space-y-4">
                      {pitchIdeas.map((idea, idx) => (
                        <div key={idx} className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-bold text-cyan-300">{idea.title}</h4>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 font-semibold">
                              High Scoring Idea #{idx + 1}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 italic">"{idea.tagline}"</p>
                          <div className="text-xs text-slate-300 space-y-1">
                            <p><strong className="text-rose-300">Problem:</strong> {idea.problem}</p>
                            <p><strong className="text-emerald-300">Solution:</strong> {idea.solution}</p>
                            <p><strong className="text-amber-300">Elevator Pitch Hook:</strong> "{idea.pitchHook}"</p>
                          </div>
                          <div className="pt-2 flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] text-slate-400">Suggested Stack:</span>
                            {idea.stack.map((s, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-slate-300 border border-white/5">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-400 text-xs border border-dashed border-white/10 rounded-2xl">
                      Click <strong>"Brainstorm Ideas"</strong> above to generate 3 tailor-made, winning hackathon concepts!
                    </div>
                  )}
                </div>
              )}

              {/* Floating Quick Actions Menu */}
              <QuickActionsMenu hackathon={hackathon} />

            </div>

            {/* Modal Sticky Bottom Registration Bar */}
            <div className="p-4 sm:px-8 bg-slate-950 border-t border-white/10 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-400 hidden sm:block">
                {hackathon.registrationUrl ? (
                  <>Verified External URL: <span className="text-slate-200 font-mono">{hackathon.registrationUrl}</span></>
                ) : (
                  <span className="text-amber-400 font-medium">Registration link unavailable for this listing.</span>
                )}
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
                {hackathon.registrationUrl ? (
                  <button
                    id="sticky-footer-register-btn"
                    onClick={handleRegisterClick}
                    disabled={isRegistering}
                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-600/30 cursor-pointer transition-all hover:scale-105 disabled:opacity-50"
                  >
                    <span>{isRegistering ? 'Registering...' : 'Register Now'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex items-center gap-2 px-6 py-2 rounded-xl bg-slate-800 text-slate-500 text-xs font-semibold uppercase tracking-wider cursor-not-allowed border border-slate-700/50"
                    title="Registration link unavailable"
                  >
                    <span>Registration Unavailable</span>
                  </button>
                )}
              </div>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
