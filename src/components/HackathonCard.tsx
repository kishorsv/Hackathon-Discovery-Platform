import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  MapPin, 
  Clock, 
  Trophy, 
  Users, 
  Calendar, 
  ExternalLink, 
  Heart, 
  ArrowRight, 
  Sparkles, 
  Building2, 
  AlertCircle,
  Share2,
  Check,
  Flame,
  AlertTriangle,
  GraduationCap,
  Award,
  Code2,
  CheckCircle2,
  Zap,
  Info,
  Gift,
  Coins
} from 'lucide-react';
import { Hackathon } from '../types';
import { HackathonImage } from './HackathonImage';
import { 
  formatCurrency, 
  formatDate, 
  formatDateTime,
  getTimeRemaining, 
  getRegistrationProgress, 
  triggerConfetti 
} from '../utils/formatters';
import { hackathonApi } from '../services/api';

interface HackathonCardProps {
  hackathon: Hackathon;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onViewDetails: (hackathon: Hackathon) => void;
  onFilterByTech?: (tech: string) => void;
  index?: number;
}

export const HackathonCard: React.FC<HackathonCardProps> = ({
  hackathon,
  isSaved,
  onToggleSave,
  onViewDetails,
  onFilterByTech,
  index,
}) => {
  const [countdown, setCountdown] = useState(getTimeRemaining(hackathon.registrationDeadline));
  const [progress, setProgress] = useState(
    getRegistrationProgress(hackathon.registrationDeadline, hackathon.registrationStart)
  );
  const [copied, setCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [tooltipTab, setTooltipTab] = useState<'requirements' | 'prizes'>('requirements');
  const [showTooltipManually, setShowTooltipManually] = useState(false);

  useEffect(() => {
    // Initial sync
    setCountdown(getTimeRemaining(hackathon.registrationDeadline));
    setProgress(getRegistrationProgress(hackathon.registrationDeadline, hackathon.registrationStart));

    // Update real-time countdown every second
    const timer = setInterval(() => {
      setCountdown(getTimeRemaining(hackathon.registrationDeadline));
      setProgress(getRegistrationProgress(hackathon.registrationDeadline, hackathon.registrationStart));
    }, 1000);
    return () => clearInterval(timer);
  }, [hackathon.registrationDeadline, hackathon.registrationStart]);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hackathon.registrationUrl || window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSave(hackathon.id);
    if (!isSaved) {
      triggerConfetti();
    }
  };

  const getOrganizerBadgeColor = (type: string) => {
    switch (type) {
      case 'Government':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'Company':
        return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
      case 'University':
      case 'College':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'Community':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
      default:
        return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
    }
  };

  const isUrgent = countdown.isUnder48Hours && !countdown.isExpired;

  // Real-time Days Left label formatter for micro badges
  const getDaysLeftLabel = () => {
    if (countdown.isExpired) return 'Closed';
    if (countdown.days > 1) return `${countdown.days} Days Left`;
    if (countdown.days === 1) return `1 Day ${countdown.hours}h Left`;
    if (countdown.hours > 0) return `${countdown.hours}h ${countdown.minutes}m Left`;
    return `${countdown.minutes}m ${countdown.seconds}s Left`;
  };

  return (
    <motion.div
      id={`hackathon-card-${hackathon.id}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={{ 
        y: -6, 
        scale: 1.02,
        transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] }
      }}
      viewport={{ once: true }}
      transition={{
        duration: 0.45,
        delay: index !== undefined ? Math.min((index % 6) * 0.08, 0.35) : 0,
        ease: [0.21, 0.47, 0.32, 0.98],
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onViewDetails(hackathon)}
      className={`group relative flex flex-col justify-between rounded-2xl bg-slate-900/80 border ${
        isUrgent
          ? 'border-amber-500/40 hover:border-amber-400 shadow-lg shadow-amber-950/20 hover:shadow-2xl hover:shadow-amber-500/20'
          : 'border-white/10 hover:border-indigo-500/50 shadow-lg hover:shadow-2xl hover:shadow-indigo-500/20'
      } p-5 backdrop-blur-xl transition-all duration-300 ease-out cursor-pointer overflow-hidden transform-gpu will-change-transform`}
    >
      {/* Top gradient accent glow */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${
          isUrgent
            ? 'from-amber-400 via-rose-500 to-amber-400 animate-pulse'
            : hackathon.featured
            ? 'from-cyan-400 via-indigo-500 to-blue-500'
            : 'from-slate-700 via-slate-600 to-slate-700 group-hover:from-indigo-500 group-hover:to-cyan-400'
        } transition-all duration-500`}
      />

      <div>
        {/* Top Meta Row: Organizer, Urgent Pill, Verified Badge, Quick Peek Trigger, Save & Share */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getOrganizerBadgeColor(
                hackathon.organizerType
              )} flex items-center gap-1`}
            >
              <Building2 className="w-3 h-3" />
              {hackathon.organizerType}
            </span>

            {/* Quick Snapshot Peek pill */}
            <button
              type="button"
              id={`quick-peek-trigger-${hackathon.id}`}
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltipManually((prev) => !prev);
              }}
              title="Click or hover to reveal quick snapshot: requirements & prize breakdown"
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 transition-all ${
                isHovered || showTooltipManually
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-sm shadow-cyan-500/30'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-white/10 hover:text-cyan-300 hover:border-cyan-500/30'
              }`}
            >
              <Zap className="w-3 h-3 text-cyan-400 fill-cyan-400/30" />
              <span>Snapshot</span>
            </button>

            {/* Real-time Days Left Countdown Pill */}
            {!countdown.isExpired ? (
              <span
                id={`days-left-badge-${hackathon.id}`}
                title={`Registration deadline: ${formatDateTime(hackathon.registrationDeadline)}`}
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold font-mono border flex items-center gap-1 shadow-sm transition-all ${
                  isUrgent
                    ? 'bg-gradient-to-r from-amber-500/25 via-rose-500/20 to-amber-500/25 text-amber-300 border-amber-500/50 shadow-amber-500/20 animate-pulse'
                    : 'bg-indigo-500/15 text-indigo-200 border-indigo-500/30 shadow-indigo-500/10'
                }`}
              >
                {isUrgent ? (
                  <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-bounce" />
                ) : (
                  <Clock className="w-3 h-3 text-cyan-400" />
                )}
                <span>{getDaysLeftLabel()}</span>
              </span>
            ) : (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800/80 text-slate-400 border border-slate-700/50"
              >
                Closed
              </span>
            )}

            {hackathon.verified === 'Verified' && (
              <span
                title="Verified directly from official organizer portal"
                className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1"
              >
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Verified
              </span>
            )}

            {hackathon.trending && !isUrgent && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-rose-400" />
                Trending
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              id={`share-btn-${hackathon.id}`}
              onClick={handleShare}
              title="Share event link"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
            </button>

            <button
              id={`save-btn-${hackathon.id}`}
              onClick={handleSaveClick}
              title={isSaved ? 'Remove from saved' : 'Save to bookmarks'}
              className={`p-1.5 rounded-lg transition-all ${
                isSaved
                  ? 'text-rose-400 bg-rose-500/15 border border-rose-500/30 scale-105'
                  : 'text-slate-400 hover:text-rose-400 hover:bg-white/10'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Title & Organizer Info */}
        <div className="flex items-start gap-3.5 mb-3">
          <HackathonImage
            src={hackathon.posterUrl || hackathon.logo}
            alt={hackathon.title}
            className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0 group-hover:scale-105 transition-transform duration-300 shadow-md bg-slate-800"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1 leading-snug">
              {hackathon.title}
            </h3>
            <p className="text-xs text-slate-400 truncate mt-0.5 font-medium">{hackathon.organizer}</p>
          </div>
        </div>

        {/* Tagline */}
        <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-4 font-normal">
          {hackathon.tagline || hackathon.description}
        </p>

        {/* Key Attributes Grid (Location, Date, Prize, Team) */}
        <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-950/60 border border-white/5 text-xs mb-4">
          
          {/* Location & Distance */}
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <div className="truncate">
              <span className="truncate block font-medium">
                {hackathon.mode === 'Online' ? 'Online / Virtual' : hackathon.city}
              </span>
              {hackathon.distanceKm !== undefined && hackathon.distanceKm > 0 && (
                <span className="text-[10px] text-cyan-400 font-semibold">{hackathon.distanceKm} km away</span>
              )}
            </div>
          </div>

          {/* Prize Pool */}
          <div className="flex items-center gap-2 text-amber-300 truncate font-semibold">
            <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{formatCurrency(hackathon.prizePool, hackathon.currency)} Prize</span>
          </div>

          {/* Event Start Date */}
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="truncate">{formatDate(hackathon.startDate)}</span>
          </div>

          {/* Team Size */}
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">
              {hackathon.teamMin === hackathon.teamMax
                ? `${hackathon.teamMin} Members`
                : `${hackathon.teamMin}-${hackathon.teamMax} Members`}
            </span>
          </div>
        </div>

        {/* Real-time Countdown Timer Section */}
        {countdown.isExpired ? (
          <div
            id={`expired-countdown-${hackathon.id}`}
            className="p-3 rounded-xl border bg-slate-950/70 border-slate-800 text-slate-400 mb-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-semibold">Registration Closed</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Deadline: {formatDate(hackathon.registrationDeadline)}
              </span>
            </div>
          </div>
        ) : isUrgent ? (
          <div
            id={`urgent-countdown-${hackathon.id}`}
            className="p-3 rounded-xl border bg-gradient-to-br from-amber-950/80 via-stone-950/90 to-rose-950/80 border-amber-500/50 text-amber-200 shadow-md shadow-amber-950/40 mb-4"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-amber-300">
                <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30 animate-pulse" />
                <span className="text-[10px] font-extrabold tracking-wider uppercase">
                  {countdown.isCritical ? '⚡ Final Hours to Register' : '🚨 Registration Closes Soon'}
                </span>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase animate-pulse">
                &lt; 48h Left
              </span>
            </div>

            {/* Real-time Countdown Unit Tiles: Days, Hours, Minutes, Seconds */}
            <div className="grid grid-cols-4 gap-1.5 text-center mb-2.5">
              <div className="p-1.5 rounded-lg bg-black/60 border border-amber-500/25">
                <span className="block font-mono text-sm font-black text-white">
                  {countdown.days.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-amber-400/80 uppercase">Days</span>
              </div>
              <div className="p-1.5 rounded-lg bg-black/60 border border-amber-500/25">
                <span className="block font-mono text-sm font-black text-amber-200">
                  {countdown.hours.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-amber-400/80 uppercase">Hours</span>
              </div>
              <div className="p-1.5 rounded-lg bg-black/60 border border-amber-500/25">
                <span className="block font-mono text-sm font-black text-amber-200">
                  {countdown.minutes.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-amber-400/80 uppercase">Mins</span>
              </div>
              <div className="p-1.5 rounded-lg bg-black/60 border border-amber-500/40 ring-1 ring-amber-500/30">
                <span className="block font-mono text-sm font-black text-amber-300 animate-pulse">
                  {countdown.seconds.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-amber-400/90 uppercase">Secs</span>
              </div>
            </div>

            {/* Urgency Progress Meter */}
            <div className="pt-2 border-t border-amber-500/20">
              <div className="flex items-center justify-between text-[10px] mb-1 font-medium">
                <span className="text-amber-300/90 flex items-center gap-1.5">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                  </span>
                  <span>Deadline: {formatDate(hackathon.registrationDeadline)}</span>
                </span>
                <span className="font-mono text-[10px] font-bold text-amber-200">
                  {progress.urgentProgress}%
                </span>
              </div>

              <div className="relative w-full h-2 rounded-full bg-black/70 border border-amber-500/30 overflow-hidden shadow-inner">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.urgentProgress}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 relative"
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-full"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                  />
                </motion.div>
              </div>
            </div>
          </div>
        ) : (
          <div
            id={`countdown-${hackathon.id}`}
            className="p-3 rounded-xl border bg-slate-950/80 border-indigo-500/20 text-slate-200 shadow-sm mb-4"
          >
            {/* Header: Deadline Status & Live Indicator */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs text-indigo-300">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-semibold text-[11px]">Registration Deadline</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {formatDate(hackathon.registrationDeadline)}
                </span>
              </div>
            </div>

            {/* Countdown Unit Display: Days, Hours, Minutes, Seconds */}
            <div className="grid grid-cols-4 gap-1.5 text-center mb-2.5">
              <div className="p-1.5 rounded-lg bg-slate-900/90 border border-white/10">
                <span className="block font-mono text-sm font-black text-white">
                  {countdown.days.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-slate-400 uppercase">Days</span>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-900/90 border border-white/10">
                <span className="block font-mono text-sm font-black text-cyan-300">
                  {countdown.hours.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-slate-400 uppercase">Hours</span>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-900/90 border border-white/10">
                <span className="block font-mono text-sm font-black text-cyan-300">
                  {countdown.minutes.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-slate-400 uppercase">Mins</span>
              </div>
              <div className="p-1.5 rounded-lg bg-slate-900/90 border border-indigo-500/30">
                <span className="block font-mono text-sm font-black text-indigo-300">
                  {countdown.seconds.toString().padStart(2, '0')}
                </span>
                <span className="block text-[8px] font-bold text-slate-400 uppercase">Secs</span>
              </div>
            </div>

            {/* Registration Progress Bar */}
            <div className="pt-1.5 border-t border-white/5">
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                  Registration Window
                </span>
                <span className="font-mono text-[10px] text-cyan-300 font-medium">
                  {progress.percentElapsed}% Elapsed
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-900 border border-white/5 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress.percentElapsed}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 relative"
                />
              </div>
            </div>
          </div>
        )}

        {/* Technology tags */}
        <div className="flex items-center flex-wrap gap-1.5 mb-3">
          {hackathon.technologies.slice(0, 3).map((tech) => (
            <button
              key={tech}
              onClick={(e) => {
                e.stopPropagation();
                if (onFilterByTech) onFilterByTech(tech);
              }}
              className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-[10px] font-medium text-slate-300 hover:text-cyan-300 border border-white/5 transition-colors"
            >
              {tech}
            </button>
          ))}
          {hackathon.technologies.length > 3 && (
            <span className="text-[10px] text-slate-400">+{hackathon.technologies.length - 3} more</span>
          )}
        </div>

        {/* Live Source & Last Updated Metadata */}
        <div className="flex items-center justify-between text-[10px] text-slate-400 pb-2 mb-1 border-b border-white/5 font-mono">
          <span className="flex items-center gap-1 text-slate-400 truncate max-w-[55%]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="truncate">{hackathon.source || 'Verified Partner Feed'}</span>
          </span>
          <span className="text-slate-400 shrink-0">
            Updated {formatDate(hackathon.updatedAt || hackathon.verificationDate || '2026-08-26T10:42:00Z')}
          </span>
        </div>
      </div>

      {/* Action Buttons: View Details & Register Now */}
      <div className="pt-3 border-t border-white/10 flex items-center gap-2">
        <button
          id={`view-details-btn-${hackathon.id}`}
          onClick={() => onViewDetails(hackathon)}
          className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white border border-white/10 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>

        {hackathon.registrationUrl ? (
          <a
            id={`register-now-btn-${hackathon.id}`}
            href={hackathon.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              hackathonApi.recordClick(hackathon.id);
            }}
            className={`py-2 px-3.5 rounded-xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md ${
              isUrgent
                ? 'bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 shadow-amber-600/30 animate-pulse'
                : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-blue-600/20 hover:shadow-cyan-500/30'
            }`}
          >
            <span>{isUrgent ? 'Apply Now' : 'Register'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <button
            disabled
            className="py-2 px-3.5 rounded-xl bg-slate-800/80 text-slate-500 border border-slate-700/50 text-xs font-medium cursor-not-allowed"
            title="Registration link unavailable"
          >
            Link Unavailable
          </button>
        )}
      </div>

      {/* Interactive Hover Mini-Tooltip (Top 3 Requirements & Primary Prize Breakdown) */}
      <AnimatePresence>
        {(isHovered || showTooltipManually) && (
          <motion.div
            id={`hackathon-tooltip-${hackathon.id}`}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-2.5 bottom-2.5 top-[56px] z-30 flex flex-col justify-between rounded-xl bg-slate-950/95 border border-cyan-500/40 p-3.5 backdrop-blur-2xl shadow-2xl shadow-cyan-950/80 text-xs overflow-hidden"
          >
            {/* Tooltip Header: Tab Switcher & Close Button */}
            <div>
              <div className="flex items-center justify-between gap-1 pb-2.5 mb-2.5 border-b border-white/10">
                {/* Tab buttons */}
                <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-white/5">
                  <button
                    type="button"
                    id={`tooltip-tab-reqs-${hackathon.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setTooltipTab('requirements');
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition-all ${
                      tooltipTab === 'requirements'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm shadow-cyan-500/20'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                    <span>Top 3 Requirements</span>
                  </button>

                  <button
                    type="button"
                    id={`tooltip-tab-prizes-${hackathon.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setTooltipTab('prizes');
                    }}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 transition-all ${
                      tooltipTab === 'prizes'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm shadow-amber-500/20'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Trophy className="w-3 h-3 text-amber-400" />
                    <span>Prize Breakdown</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {!countdown.isExpired && (
                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${
                      isUrgent 
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse' 
                        : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                    }`}>
                      ⏳ {getDaysLeftLabel()}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsHovered(false);
                      setShowTooltipManually(false);
                    }}
                    title="Close snapshot"
                    className="p-1 rounded-md text-slate-500 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Tab 1: Top 3 Requirements */}
              {tooltipTab === 'requirements' && (
                <motion.div
                  key="reqs"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-2"
                >
                  {/* Req 1: Eligibility */}
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-900/80 border border-white/5">
                    <div className="p-1.5 rounded-md bg-blue-500/15 border border-blue-500/30 text-blue-400 shrink-0">
                      <GraduationCap className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">1. Eligibility</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-300 font-medium">Who Can Join</span>
                      </div>
                      <p className="text-[11px] text-slate-200 font-medium leading-snug mt-0.5 line-clamp-1">
                        {hackathon.eligibility || 'Open to all students, developers and professionals.'}
                      </p>
                    </div>
                  </div>

                  {/* Req 2: Team Size */}
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-900/80 border border-white/5">
                    <div className="p-1.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
                      <Users className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">2. Team Size</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 font-medium">
                          {hackathon.teamMin === 1 ? 'Solo / Team' : 'Team Required'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-200 font-medium leading-snug mt-0.5 line-clamp-1">
                        {hackathon.teamMin === hackathon.teamMax
                          ? `Strictly ${hackathon.teamMin} members per team.`
                          : `${hackathon.teamMin} to ${hackathon.teamMax} members per team allowed.`}
                      </p>
                    </div>
                  </div>

                  {/* Req 3: Technologies / Submission Key Rule */}
                  <div className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-900/80 border border-white/5">
                    <div className="p-1.5 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-400 shrink-0">
                      <Code2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">3. Primary Stack & Guideline</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-300 font-medium">Stack</span>
                      </div>
                      <p className="text-[11px] text-slate-200 font-medium leading-snug mt-0.5 line-clamp-2">
                        {hackathon.technologies && hackathon.technologies.length > 0
                          ? hackathon.technologies.slice(0, 3).join(', ')
                          : 'Open Tech Stack'}
                        {' • '}
                        <span className="text-slate-400">
                          {hackathon.rules && hackathon.rules.length > 0 ? hackathon.rules[0] : 'Freshly built projects only.'}
                        </span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Tab 2: Primary Prize Breakdown */}
              {tooltipTab === 'prizes' && (
                <motion.div
                  key="prizes"
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-1.5"
                >
                  {/* Total Prize Pool Header */}
                  <div className="p-2 rounded-lg bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-500/30 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span className="text-[10px] font-bold uppercase text-amber-300 tracking-wider">Total Prize Pool</span>
                    </div>
                    <span className="text-sm font-extrabold text-amber-300 font-mono">
                      {formatCurrency(hackathon.prizePool, hackathon.currency)}
                    </span>
                  </div>

                  {/* Position Allocations */}
                  <div className="space-y-1.5">
                    {hackathon.prizeBreakdown && hackathon.prizeBreakdown.length > 0 ? (
                      hackathon.prizeBreakdown.slice(0, 3).map((prize, pIdx) => (
                        <div
                          key={pIdx}
                          className="p-1.5 px-2.5 rounded-lg bg-slate-900/80 border border-white/5 flex items-center justify-between text-[11px]"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-xs shrink-0">
                              {pIdx === 0 ? '🥇' : pIdx === 1 ? '🥈' : '🥉'}
                            </span>
                            <span className="text-slate-300 font-medium truncate">
                              {prize.position}
                              {prize.perks && <span className="text-[10px] text-slate-400 ml-1 font-normal">({prize.perks})</span>}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-amber-200 shrink-0 ml-2">
                            {prize.amount}
                          </span>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="p-1.5 px-2.5 rounded-lg bg-slate-900/80 border border-white/5 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-2">
                            <span>🥇</span>
                            <span className="text-slate-300 font-medium">1st Place Winner</span>
                          </div>
                          <span className="font-mono font-bold text-amber-200">
                            {formatCurrency(Math.round(hackathon.prizePool * 0.6), hackathon.currency)}
                          </span>
                        </div>
                        <div className="p-1.5 px-2.5 rounded-lg bg-slate-900/80 border border-white/5 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-2">
                            <span>🥈</span>
                            <span className="text-slate-300 font-medium">Runner Up</span>
                          </div>
                          <span className="font-mono font-bold text-amber-200">
                            {formatCurrency(Math.round(hackathon.prizePool * 0.3), hackathon.currency)}
                          </span>
                        </div>
                        <div className="p-1.5 px-2.5 rounded-lg bg-slate-900/80 border border-white/5 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-2">
                            <span>🥉</span>
                            <span className="text-slate-300 font-medium">Category Tracks</span>
                          </div>
                          <span className="font-mono font-bold text-amber-200">
                            {formatCurrency(Math.round(hackathon.prizePool * 0.1), hackathon.currency)}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </div>

            {/* Tooltip Footer Actions: View Details or Quick Apply */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 mt-2">
              <span className="text-[10px] text-slate-400 truncate">
                Click card for full event details
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetails(hackathon);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-[10px] flex items-center gap-1 transition-all"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3 h-3" />
                </button>

                {hackathon.registrationUrl && (
                  <a
                    href={hackathon.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                      hackathonApi.recordClick(hackathon.id);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-[10px] flex items-center gap-1 shadow-md shadow-blue-600/30 transition-all"
                  >
                    <span>Apply</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

