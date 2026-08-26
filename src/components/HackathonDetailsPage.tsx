import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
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
  Globe,
  RefreshCw,
  Award,
  Navigation,
  Compass,
  MessageSquare,
  BadgeCheck,
  Flag,
  HelpCircle,
  ChevronRight,
  Bug
} from 'lucide-react';
import { Hackathon, AISummary } from '../types';
import { HackathonImage } from './HackathonImage';
import { MiniMapPreview } from './MiniMapPreview';
import { PrizePoolBreakdown } from './PrizePoolBreakdown';
import { HackathonDebugModal } from './HackathonDebugModal';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getTimeRemaining,
  triggerConfetti,
  exportHackathonToIcs,
  getRegistrationProgress
} from '../utils/formatters';
import { aiApi, hackathonApi } from '../services/api';

interface HackathonDetailsPageProps {
  slugOrId: string;
  initialHackathon?: Hackathon | null;
  onBack: () => void;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onCreateTeamForEvent: (hackathon: Hackathon) => void;
  onFilterByTech?: (tech: string) => void;
}

interface PitchIdea {
  title: string;
  tagline: string;
  problem: string;
  solution: string;
  stack: string[];
  pitchHook: string;
}

const SECTION_NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'event-info', label: 'Event Info' },
  { id: 'venue', label: 'Venue' },
  { id: 'technologies', label: 'Technologies' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'ai-summary', label: 'AI Summary' },
  { id: 'prizes', label: 'Prizes & Perks' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'eligibility', label: 'Eligibility' },
  { id: 'rules', label: 'Rules' },
  { id: 'registration', label: 'Registration' },
  { id: 'organizer', label: 'Organizer' },
  { id: 'updates', label: 'Updates' }
];

export const HackathonDetailsPage: React.FC<HackathonDetailsPageProps> = ({
  slugOrId,
  initialHackathon,
  onBack,
  isSaved,
  onToggleSave,
  onCreateTeamForEvent,
  onFilterByTech
}) => {
  const [hackathon, setHackathon] = useState<Hackathon | null>(initialHackathon || null);
  const [isLoading, setIsLoading] = useState(!initialHackathon);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('overview');

  // Interactive tools state
  const [copied, setCopied] = useState(false);
  const [exportedCalendar, setExportedCalendar] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isDebugModalOpen, setIsDebugModalOpen] = useState(false);

  // AI Pitch Generator state
  const [pitchIdeas, setPitchIdeas] = useState<PitchIdea[]>([]);
  const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
  const [customPitchTheme, setCustomPitchTheme] = useState('');

  // Fetch live hackathon record on mount or when slugOrId changes
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setLoadError(null);

    hackathonApi.getById(slugOrId)
      .then((data) => {
        if (isMounted) {
          if (data) {
            setHackathon(data);
          } else {
            setLoadError('Hackathon not found. Please check the URL.');
          }
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.warn('Error fetching hackathon details:', err);
          if (initialHackathon) {
            setHackathon(initialHackathon);
          } else {
            setLoadError('Unable to load hackathon details. Please check your internet connection.');
          }
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [slugOrId]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [slugOrId]);

  // Countdown & Progress Timer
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

  // Smooth scroll handler for anchor links
  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const navOffset = 120;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Observe active section while scrolling
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 180;
      for (const section of SECTION_NAV_ITEMS) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Primary Outbound Registration Action
  const handleRegisterClick = async () => {
    if (!hackathon) return;
    const targetUrl = hackathon.registrationUrl || hackathon.officialUrl || hackathon.sourceUrl;
    
    if (!targetUrl || targetUrl === '#' || targetUrl === 'javascript:void(0)') {
      alert('Registration link is currently unavailable for this event. Please check back soon.');
      return;
    }

    setIsRegistering(true);
    triggerConfetti();

    try {
      // 1. Record telemetry click in database
      await hackathonApi.recordClick(hackathon.id);
    } catch (err) {
      console.warn('Registration click tracking warning:', err);
    } finally {
      // 2. Open official URL securely in new tab
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => setIsRegistering(false), 1500);
    }
  };

  // Copy shareable link
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // Export to calendar (.ics)
  const handleExportCalendar = () => {
    if (hackathon) {
      exportHackathonToIcs(hackathon);
      setExportedCalendar(true);
      setTimeout(() => setExportedCalendar(false), 2500);
    }
  };

  // AI Pitch Generator
  const handleGeneratePitchIdeas = async () => {
    if (!hackathon) return;
    setIsGeneratingPitch(true);
    try {
      const response = await aiApi.generatePitch({
        hackathonId: hackathon.id,
        userSkills: hackathon.technologies,
        problemTheme: customPitchTheme || hackathon.title,
      });

      if (response && response.ideas) {
        setPitchIdeas(response.ideas);
        triggerConfetti();
      }
    } catch (err) {
      console.warn('AI Pitch generation error (using fallback):', err);
      setPitchIdeas([
        {
          title: 'Agentic Workflow Orchestrator',
          tagline: 'Self-healing autonomous multi-agent pipelines for high-throughput enterprise tasks.',
          problem: 'Developers struggle to manage cascading context windows and tool failures in multi-agent loops.',
          solution: 'A visual control plane that dynamically routes tasks to specialized micro-agents with automatic retry policies.',
          stack: hackathon.technologies.slice(0, 3),
          pitchHook: 'Reduces prompt token expenditure by 45% while guaranteeing zero hallucinated tool calls.'
        },
        {
          title: 'Multimodal Knowledge Graph Weaver',
          tagline: 'Instant semantic bridge between visual diagrams, API schemas, and vector stores.',
          problem: 'Enterprise architecture diagrams are isolated in PDFs without code-level grounding.',
          solution: 'An end-to-end vision pipeline that extracts system topologies into queryable graph databases.',
          stack: ['Python', 'TypeScript', 'Vector DB'],
          pitchHook: 'Enables natural language queries directly over complex cloud architecture diagrams.'
        }
      ]);
    } finally {
      setIsGeneratingPitch(false);
    }
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-lg border-b border-white/10 px-4 sm:px-8 py-3 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Hackathons</span>
          </button>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 w-full animate-pulse space-y-8">
          <div className="h-64 sm:h-96 rounded-3xl bg-slate-900/60 border border-white/5" />
          <div className="space-y-4">
            <div className="h-8 bg-slate-800 rounded-xl w-2/3" />
            <div className="h-4 bg-slate-800/60 rounded-lg w-1/3" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-6">
              <div className="h-48 bg-slate-900/40 rounded-2xl border border-white/5" />
              <div className="h-48 bg-slate-900/40 rounded-2xl border border-white/5" />
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="h-64 bg-slate-900/40 rounded-2xl border border-white/5" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error / Not Found State
  if (loadError || !hackathon) {
    return (
      <div className="w-full min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-lg border-b border-white/10 px-4 sm:px-8 py-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Hackathons</span>
          </button>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full text-center p-8 rounded-3xl bg-slate-900/80 border border-white/10 shadow-2xl space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-white">Hackathon Not Found</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {loadError || 'The requested competition could not be located in the database.'}
            </p>
            <button
              onClick={onBack}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
            >
              Explore All Hackathons
            </button>
          </div>
        </div>
      </div>
    );
  }

  const websiteUrl = hackathon.officialUrl || hackathon.officialWebsite || hackathon.sourceUrl || hackathon.registrationUrl;
  const registrationUrl = hackathon.registrationUrl || websiteUrl;
  const registrationDomain = registrationUrl ? (() => {
    try {
      return new URL(registrationUrl).hostname.replace(/^www\./, '');
    } catch {
      return 'official-portal.com';
    }
  })() : null;

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 pb-32 sm:pb-16 selection:bg-cyan-500 selection:text-white">
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER NAVIGATION */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3 flex items-center justify-between transition-all">
        {/* Left: Back button & Breadcrumb */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-200 hover:text-white text-xs font-semibold transition-all cursor-pointer shrink-0 shadow-sm"
            title="Return to Hackathon Discovery"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Back to Hackathons</span>
            <span className="sm:hidden">Back</span>
          </button>

          {/* Breadcrumbs for desktop */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 truncate">
            <span>HackSphere</span>
            <ChevronRight className="w-3 h-3 text-slate-600" />
            <span>Hackathons</span>
            <ChevronRight className="w-3 h-3 text-slate-600" />
            <span className="text-slate-200 font-medium truncate max-w-xs">{hackathon.title}</span>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Admin Database Inspect Button */}
          <button
            onClick={() => setIsDebugModalOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/25 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Inspect Database Schema & Image URLs"
          >
            <Bug className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Inspect DB</span>
          </button>

          {/* Export to Calendar */}
          <button
            onClick={handleExportCalendar}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer"
            title="Add to Google/Apple Calendar (.ics)"
          >
            {exportedCalendar ? <Check className="w-4 h-4 text-emerald-400" /> : <Calendar className="w-4 h-4" />}
          </button>

          {/* Share Link */}
          <button
            onClick={handleCopyLink}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white text-xs transition-colors cursor-pointer relative"
            title="Copy Shareable Link"
          >
            {copied ? <Check className="w-4 h-4 text-cyan-400" /> : <Share2 className="w-4 h-4" />}
          </button>

          {/* Bookmark / Save */}
          <button
            onClick={() => onToggleSave(hackathon.id)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${
              isSaved
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-400 shadow-md shadow-rose-500/20'
                : 'bg-slate-900 hover:bg-slate-800 border-white/10 text-slate-300 hover:text-white'
            }`}
            title={isSaved ? 'Saved to your dashboard' : 'Save hackathon'}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          {/* Header Primary CTA */}
          <button
            onClick={handleRegisterClick}
            className="hidden sm:flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <span>Register Now</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Copy notification toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-16 right-6 z-50 px-4 py-2 rounded-xl bg-cyan-950 border border-cyan-500/40 text-cyan-200 text-xs font-semibold shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>Event link copied to clipboard!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">

        {/* ========================================================================= */}
        {/* 2. HERO SECTION */}
        {/* ========================================================================= */}
        <section id="overview" className="rounded-3xl bg-slate-900/60 border border-white/10 overflow-hidden shadow-2xl backdrop-blur-md mb-6">
          {/* Banner Media */}
          <div className="relative w-full h-56 sm:h-80 md:h-96 overflow-hidden bg-slate-950">
            <HackathonImage
              src={hackathon.bannerUrl || hackathon.posterUrl || hackathon.logo}
              alt={hackathon.title}
              className="w-full h-full object-cover"
              priority={true}
            />
            {/* Atmospheric gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

            {/* Badges Over Image */}
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 z-10">
              <div className="flex flex-wrap items-center gap-2">
                {/* Verified Badge */}
                {hackathon.verified === 'Verified' ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950/40">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-950" />
                    <span>Verified Event</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-amber-500/90 backdrop-blur-md text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg">
                    <Clock className="w-3.5 h-3.5 text-slate-950" />
                    <span>Under Review</span>
                  </span>
                )}

                {/* Mode badge */}
                <span className="px-3 py-1 rounded-full bg-slate-900/90 backdrop-blur-md border border-white/15 text-white font-semibold text-xs flex items-center gap-1.5 shadow-lg">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{hackathon.mode === 'Offline' ? `In-Person: ${hackathon.city}` : hackathon.mode}</span>
                </span>
              </div>

              {/* Deadline Status */}
              <div className="px-3 py-1 rounded-full bg-slate-950/90 backdrop-blur-md border border-white/20 text-white font-mono text-xs flex items-center gap-1.5 shadow-lg">
                <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>
                  {countdown.isExpired
                    ? 'Registration Closed'
                    : `${countdown.days}d ${countdown.hours}h ${countdown.minutes}m Left`}
                </span>
              </div>
            </div>

            {/* Hero Title & Organizer Overlay */}
            <div className="absolute bottom-4 left-4 right-4 z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/20 bg-slate-800 shrink-0">
                  <HackathonImage
                    src={hackathon.organizerLogo || hackathon.logo}
                    alt={hackathon.organizer}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-200 shadow-sm">
                  {hackathon.organizer}
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-xs text-slate-300 font-medium">
                  {hackathon.organizerType || 'Organization'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight tracking-tight drop-shadow-md">
                {hackathon.title}
              </h1>
            </div>
          </div>

          {/* Hero Metrics & Primary Actions Bar */}
          <div className="p-4 sm:p-6 bg-slate-900/90 border-t border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* 4 Metric Columns */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 flex-1">
              {/* Metric 1: Prize Pool */}
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Total Prize Pool</span>
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-amber-300">
                  {formatCurrency(hackathon.prizePool, hackathon.currency || '₹')}
                </div>
              </div>

              {/* Metric 2: Registration Deadline */}
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Deadline</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white">
                  {formatDate(hackathon.registrationDeadline)}
                </div>
              </div>

              {/* Metric 3: Team Size */}
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Team Size</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white">
                  {hackathon.teamMin === hackathon.teamMax
                    ? `${hackathon.teamMin} Members`
                    : `${hackathon.teamMin} - ${hackathon.teamMax} Members`}
                </div>
              </div>

              {/* Metric 4: Entry Fee */}
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Entry Fee</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-emerald-400">
                  {hackathon.registrationFee && hackathon.registrationFee > 0
                    ? formatCurrency(hackathon.registrationFee, hackathon.currency || '₹')
                    : '100% Free Entry'}
                </div>
              </div>
            </div>

            {/* Hero CTA Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => onCreateTeamForEvent(hackathon)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-white font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Find Teammates</span>
              </button>

              <button
                onClick={handleRegisterClick}
                disabled={isRegistering}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-blue-500/25 transition-all cursor-pointer active:scale-98"
              >
                <span>{isRegistering ? 'Connecting to Portal...' : 'REGISTER NOW'}</span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* 3. STICKY SECTION ANCHORS NAVIGATION BAR */}
        {/* ========================================================================= */}
        <nav className="sticky top-14 z-30 mb-8 py-2 px-3 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/10 shadow-lg flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {SECTION_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* ========================================================================= */}
        {/* 4. MAIN CONTENT & SIDEBAR 2-COLUMN GRID */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ======================================================================= */}
          {/* MAIN CONTENT COLUMN (8 cols on desktop) */}
          {/* ======================================================================= */}
          <main className="lg:col-span-8 space-y-10 min-w-0">

            {/* SECTION A: ABOUT THE EVENT */}
            <section id="about" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-4">
              <div className="flex items-center gap-2.5 text-cyan-400">
                <FileText className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">About the Event</h2>
              </div>

              {hackathon.tagline && (
                <p className="text-sm font-semibold text-cyan-300 italic">
                  "{hackathon.tagline}"
                </p>
              )}

              {/* Full Description with natural paragraph rendering */}
              <div className="text-sm text-slate-300 leading-relaxed space-y-3 whitespace-pre-line">
                {hackathon.description}
              </div>

              {/* Key Features Callout */}
              <div className="pt-3 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Comprehensive mentorship from industry engineering leaders</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Direct fast-track evaluation and incubator grants for winners</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Cloud API credits and developer sandbox environments provided</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>Verified official certificate of participation for all teams</span>
                </div>
              </div>
            </section>

            {/* SECTION B: KEY EVENT INFORMATION */}
            <section id="event-info" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center gap-2.5 text-cyan-400">
                <Calendar className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">Event Information</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Hackathon Period</span>
                  <p className="text-sm font-bold text-white">
                    {formatDateTime(hackathon.startDate)} – {formatDateTime(hackathon.endDate)}
                  </p>
                  <p className="text-xs text-slate-400">Official competition duration</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Registration Window</span>
                  <p className="text-sm font-bold text-white">
                    {hackathon.registrationStart ? formatDate(hackathon.registrationStart) : 'Open Now'} – {formatDate(hackathon.registrationDeadline)}
                  </p>
                  <p className="text-xs text-amber-400 font-medium">Closes {formatDateTime(hackathon.registrationDeadline)}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Format & Location</span>
                  <p className="text-sm font-bold text-white">
                    {hackathon.mode} Mode
                  </p>
                  <p className="text-xs text-slate-400">
                    {hackathon.location || `${hackathon.city}, India`}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Participation Tier</span>
                  <p className="text-sm font-bold text-white">
                    {hackathon.eligibility || 'Open to all developers'}
                  </p>
                  <p className="text-xs text-emerald-400 font-medium">
                    {hackathon.registrationFee === 0 ? 'No Registration Fees' : `Fee: ${formatCurrency(hackathon.registrationFee || 0, hackathon.currency || '₹')}`}
                  </p>
                </div>
              </div>
            </section>

            {/* SECTION C: OFFICIAL VENUE & MAP */}
            <section id="venue" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-cyan-400">
                  <MapPin className="w-5 h-5" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">Official Venue & Location</h2>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-white/10 text-slate-300 font-mono text-xs">
                  {hackathon.city}, {hackathon.state || 'India'}
                </span>
              </div>

              {/* Venue Address Box */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-cyan-500/20 space-y-2">
                <h3 className="text-base font-bold text-white">
                  {hackathon.venue || hackathon.location || `${hackathon.city} Conference Center`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed flex items-start gap-2">
                  <Navigation className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    {hackathon.address || hackathon.location || `${hackathon.city}, Karnataka, India`}
                  </span>
                </p>
                {typeof hackathon.latitude === 'number' && typeof hackathon.longitude === 'number' && (
                  <div className="pt-2 text-[11px] font-mono text-slate-400 flex items-center gap-2">
                    <span>Coordinates: {hackathon.latitude.toFixed(4)}° N, {hackathon.longitude.toFixed(4)}° E</span>
                  </div>
                )}
              </div>

              {/* Interactive MiniMap Component */}
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <MiniMapPreview hackathon={hackathon} />
              </div>
            </section>

            {/* SECTION D: TECHNOLOGIES & TOOLING */}
            <section id="technologies" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-4">
              <div className="flex items-center gap-2.5 text-cyan-400">
                <Code className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">Technologies & Tooling</h2>
              </div>
              <p className="text-xs text-slate-400">
                Explore the technical stacks, SDKs, and platform domains featured in this competition:
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {hackathon.technologies.map((tech) => (
                  <button
                    key={tech}
                    onClick={() => onFilterByTech && onFilterByTech(tech)}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 hover:border-cyan-500/40 text-slate-200 hover:text-cyan-300 font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer group"
                    title={`Filter hackathons by ${tech}`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 group-hover:scale-125 transition-transform" />
                    <span>{tech}</span>
                  </button>
                ))}
              </div>

              {hackathon.categories && hackathon.categories.length > 0 && (
                <div className="pt-4 border-t border-white/5">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                    Industry Categories
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {hackathon.categories.map((cat) => (
                      <span key={cat} className="px-3 py-1 rounded-lg bg-indigo-950/50 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* SECTION E: TRACKS & PROBLEM STATEMENTS */}
            <section id="tracks" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-cyan-400">
                  <Layers className="w-5 h-5" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">
                    Challenge Tracks ({hackathon.tracks?.length || 0})
                  </h2>
                </div>
                <span className="text-xs text-slate-400">Official competition tracks</span>
              </div>

              {hackathon.tracks && hackathon.tracks.length > 0 ? (
                <div className="space-y-4">
                  {hackathon.tracks.map((track, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-slate-950/70 border border-white/10 hover:border-cyan-500/30 transition-all space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold text-xs">
                            {idx + 1}
                          </span>
                          <h3 className="font-bold text-white text-base">
                            {track.name}
                          </h3>
                        </div>
                        {track.prize && (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold text-xs shrink-0">
                            {track.prize}
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {track.description}
                      </p>

                      {track.problemStatement && (
                        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-white/5 space-y-1">
                          <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>Official Problem Statement</span>
                          </span>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            "{track.problemStatement}"
                          </p>
                        </div>
                      )}

                      {track.technologies && track.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {track.technologies.map((t) => (
                            <span key={t} className="px-2 py-0.5 rounded-md bg-white/5 text-slate-300 text-[11px]">
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-950/50 border border-white/5 text-center text-xs text-slate-400">
                  Open Innovation format — participants may propose and build solutions across all supported technology domains.
                </div>
              )}
            </section>

            {/* SECTION F: AI EXECUTIVE SUMMARY */}
            {hackathon.aiSummary && (
              <section id="ai-summary" className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-indigo-950/40 via-slate-900/80 to-slate-900/70 border border-indigo-500/30 shadow-xl backdrop-blur-sm space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-indigo-400">
                    <Sparkles className="w-5 h-5" />
                    <h2 className="text-lg sm:text-xl font-bold text-white">AI Executive Summary</h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold">
                    Gemini 2.5 Analysis
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {hackathon.aiSummary.whatYouBuild && (
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                      <span className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">What You Build</span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{hackathon.aiSummary.whatYouBuild}</p>
                    </div>
                  )}

                  {hackathon.aiSummary.whoCanParticipate && (
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                      <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">Who Should Join</span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{hackathon.aiSummary.whoCanParticipate}</p>
                    </div>
                  )}

                  {hackathon.aiSummary.skillsNeeded && (
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1.5 sm:col-span-2">
                      <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider">Recommended Skills</span>
                      <div className="flex flex-wrap gap-1.5">
                        {Array.isArray(hackathon.aiSummary.skillsNeeded) ? (
                          hackathon.aiSummary.skillsNeeded.map((s) => (
                            <span key={s} className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/25 text-purple-200 text-xs">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-300">{hackathon.aiSummary.skillsNeeded}</span>
                        )}
                      </div>
                    </div>
                  )}

                  {hackathon.aiSummary.highlightPrize && (
                    <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1 sm:col-span-2">
                      <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Prize Highlight & Value</span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{hackathon.aiSummary.highlightPrize}</p>
                    </div>
                  )}
                </div>

                {/* Interactive AI Brainstormer Tool */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Lightbulb className="w-4 h-4 text-amber-400" />
                        <span>AI Pitch & Project Idea Brainstormer</span>
                      </h4>
                      <p className="text-xs text-slate-400">Generate winning hackathon concepts tailored for this competition.</p>
                    </div>

                    <button
                      onClick={handleGeneratePitchIdeas}
                      disabled={isGeneratingPitch}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-all cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isGeneratingPitch ? 'Generating...' : 'Generate Project Ideas'}</span>
                    </button>
                  </div>

                  {/* Rendered Pitch Ideas */}
                  {pitchIdeas.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      {pitchIdeas.map((idea, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-slate-950/80 border border-indigo-500/30 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h5 className="font-bold text-white text-sm">{idea.title}</h5>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/20 text-indigo-300">Idea #{i + 1}</span>
                          </div>
                          <p className="text-xs text-cyan-300 font-medium italic leading-snug">"{idea.tagline}"</p>
                          <p className="text-xs text-slate-300 leading-relaxed">{idea.solution}</p>
                          <div className="p-2.5 rounded-xl bg-slate-900 border border-white/5 text-[11px] text-amber-300 font-medium">
                            <span className="font-bold">Winning Hook:</span> {idea.pitchHook}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* SECTION G: PRIZES & PERKS */}
            <section id="prizes" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-amber-400">
                  <Trophy className="w-5 h-5" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">Prizes & Rewards</h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Total Pool</span>
                  <span className="text-base sm:text-lg font-extrabold text-amber-300">
                    {formatCurrency(hackathon.prizePool, hackathon.currency || '₹')}
                  </span>
                </div>
              </div>

              {/* Complete Prize Pool Component with tier breakdown */}
              <PrizePoolBreakdown hackathon={hackathon} variant="full" />
            </section>

            {/* SECTION H: SCHEDULE & TIMELINE */}
            <section id="schedule" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-cyan-400">
                  <Clock className="w-5 h-5" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">Schedule & Timeline</h2>
                </div>
                <button
                  onClick={handleExportCalendar}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Download .ics</span>
                </button>
              </div>

              {hackathon.schedule && hackathon.schedule.length > 0 ? (
                <div className="relative pl-6 border-l-2 border-cyan-500/30 space-y-6 my-2">
                  {hackathon.schedule.map((item, idx) => (
                    <div key={idx} className="relative group">
                      {/* Timeline Node */}
                      <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-cyan-400 group-hover:scale-125 group-hover:bg-cyan-400 transition-all shadow-md" />
                      
                      <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 group-hover:border-cyan-500/30 transition-all space-y-1">
                        <span className="text-[11px] font-mono font-bold text-cyan-400 block">
                          {item.time}
                        </span>
                        <h4 className="text-sm font-bold text-white">
                          {item.title}
                        </h4>
                        {item.description && (
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-slate-950/50 border border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold text-white">Registration Opens:</span>
                    <span>{hackathon.registrationStart ? formatDate(hackathon.registrationStart) : 'Active'}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold text-amber-300">Registration Deadline:</span>
                    <span className="font-bold text-amber-400">{formatDate(hackathon.registrationDeadline)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold text-white">Hackathon Kickoff:</span>
                    <span>{formatDate(hackathon.startDate)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold text-white">Grand Finale & Results:</span>
                    <span>{formatDate(hackathon.endDate)}</span>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION I: ELIGIBILITY & TEAM RULES */}
            <section id="eligibility" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center gap-2.5 text-cyan-400">
                <Users className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">Eligibility & Team Requirements</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Participant Eligibility</span>
                  <p className="text-sm font-bold text-white">{hackathon.eligibility || 'Open to all developers'}</p>
                  <p className="text-xs text-slate-400">College students, working professionals, and researchers welcome.</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Team Size Parameters</span>
                  <p className="text-sm font-bold text-white">
                    {hackathon.teamMin === hackathon.teamMax ? `${hackathon.teamMin} Person Team` : `${hackathon.teamMin} to ${hackathon.teamMax} Members`}
                  </p>
                  <p className="text-xs text-slate-400">Cross-college and cross-company teams allowed.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-white">Looking for teammates for this event?</h4>
                  <p className="text-xs text-slate-300">Join or post a squad listing on our Team Finder board.</p>
                </div>
                <button
                  onClick={() => onCreateTeamForEvent(hackathon)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Open Squad Finder</span>
                </button>
              </div>
            </section>

            {/* SECTION J: RULES & CODE OF CONDUCT */}
            <section id="rules" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center gap-2.5 text-cyan-400">
                <ShieldCheck className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">Official Rules & Guidelines</h2>
              </div>

              {hackathon.rules && hackathon.rules.length > 0 ? (
                <div className="space-y-2.5">
                  {hackathon.rules.map((rule, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{rule}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5 text-xs text-slate-300">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-start gap-3">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>All code submissions must be developed during the official hackathon duration.</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-start gap-3">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Teams must maintain an accessible public GitHub/GitLab repository with commit history.</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/5 flex items-start gap-3">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Third-party APIs and open source packages are allowed with explicit attribution.</span>
                  </div>
                </div>
              )}
            </section>

            {/* SECTION K: DEDICATED REGISTRATION SECTION */}
            <section id="registration" className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-950/50 via-slate-900/90 to-slate-900 border border-blue-500/30 shadow-2xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-blue-400">
                  <ExternalLink className="w-5 h-5" />
                  <h2 className="text-lg sm:text-xl font-bold text-white">Official Registration Portal</h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-200 text-xs font-semibold">
                  Verified Destination
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-slate-950/80 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-400 block">Official Registration Domain</span>
                    <span className="font-mono text-cyan-300 text-sm font-semibold">{registrationDomain}</span>
                  </div>
                  <div className="sm:text-right">
                    <span className="text-slate-400 block">Registration Deadline</span>
                    <span className="font-bold text-white text-sm">{formatDateTime(hackathon.registrationDeadline)}</span>
                  </div>
                </div>

                <button
                  onClick={handleRegisterClick}
                  disabled={isRegistering}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xl shadow-blue-500/30 transition-all cursor-pointer active:scale-98"
                >
                  <span>{isRegistering ? 'Redirecting to Official Portal...' : 'REGISTER NOW ON OFFICIAL PORTAL'}</span>
                  <ExternalLink className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-slate-400 text-center">
                  You will be securely routed to the official organizer website ({registrationDomain}). HackSphere tracks click counts for participant analytics.
                </p>
              </div>
            </section>

            {/* SECTION L: ORGANIZER & OFFICIAL LINKS */}
            <section id="organizer" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-5">
              <div className="flex items-center gap-2.5 text-cyan-400">
                <Building className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">Organizer & Verified Links</h2>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-950/60 border border-white/5">
                <div className="w-14 h-14 rounded-2xl overflow-hidden border border-white/10 bg-slate-800 shrink-0">
                  <HackathonImage
                    src={hackathon.organizerLogo || hackathon.logo}
                    alt={hackathon.organizer}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-base">{hackathon.organizer}</h4>
                    {hackathon.verified === 'Verified' && (
                      <BadgeCheck className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {hackathon.organizerType || 'Organization'} • {hackathon.city || 'India'}
                  </p>
                </div>
              </div>

              {/* Verified Links Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-slate-950 border border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-cyan-400" />
                      <span>Official Website</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  </a>
                )}

                {hackathon.discordUrl && (
                  <a
                    href={hackathon.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-slate-950 border border-white/10 hover:border-indigo-500/40 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-indigo-400" />
                      <span>Discord Server</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  </a>
                )}

                {registrationUrl && (
                  <a
                    href={registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-slate-950 border border-white/10 hover:border-blue-500/40 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-between transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <ExternalLink className="w-4 h-4 text-blue-400" />
                      <span>Partner Portal</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                  </a>
                )}
              </div>
            </section>

            {/* SECTION M: UPDATES & VERIFICATION AUDIT */}
            <section id="updates" className="p-6 sm:p-8 rounded-3xl bg-slate-900/70 border border-white/10 shadow-xl backdrop-blur-sm space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-400">
                <RefreshCw className="w-5 h-5" />
                <h2 className="text-lg sm:text-xl font-bold text-white">Verification & Updates Log</h2>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-white/5 space-y-2 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Verification Status:</span>
                  <span className="font-bold text-emerald-400">{hackathon.verified}</span>
                </div>
                {hackathon.verificationDate && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Last Verified:</span>
                    <span className="font-mono text-slate-200">{formatDateTime(hackathon.verificationDate)}</span>
                  </div>
                )}
                {hackathon.source && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Source Feed:</span>
                    <span className="text-cyan-300">{hackathon.source}</span>
                  </div>
                )}
                {hackathon.verificationNotes && (
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-slate-400 block mb-1">Audit Notes:</span>
                    <p className="italic text-slate-300">{hackathon.verificationNotes}</p>
                  </div>
                )}
              </div>
            </section>

          </main>

          {/* ======================================================================= */}
          {/* DESKTOP STICKY SIDEBAR (4 cols on desktop) */}
          {/* ======================================================================= */}
          <aside className="lg:col-span-4 space-y-6 sticky top-28">

            {/* Card 1: Live Registration & Countdown Card */}
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl backdrop-blur-md space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>Registration Live</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                  {hackathon.registrationFee === 0 ? 'Free' : formatCurrency(hackathon.registrationFee || 0, hackathon.currency || '₹')}
                </span>
              </div>

              {/* Countdown Numbers Grid */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                  <div className="text-xl font-extrabold text-white">{countdown.days}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-medium">Days</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                  <div className="text-xl font-extrabold text-white">{countdown.hours}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-medium">Hours</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                  <div className="text-xl font-extrabold text-white">{countdown.minutes}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-medium">Mins</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-white/10">
                  <div className="text-xl font-extrabold text-cyan-400">{countdown.seconds}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-medium">Secs</div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Timeline</span>
                  <span>{regProgress.statusLabel}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000"
                    style={{ width: `${Math.min(100, Math.max(0, regProgress.percentElapsed))}%` }}
                  />
                </div>
              </div>

              {/* Big Primary Register Button */}
              <button
                onClick={handleRegisterClick}
                disabled={isRegistering}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl shadow-blue-500/30 transition-all cursor-pointer active:scale-98"
              >
                <span>{isRegistering ? 'Opening Portal...' : 'REGISTER NOW'}</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <button
                onClick={() => onCreateTeamForEvent(hackathon)}
                className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-slate-200 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Find Teammates on HackSphere</span>
              </button>

              <p className="text-[11px] text-slate-400 text-center leading-tight">
                Verified destination: <span className="text-slate-300 font-mono">{registrationDomain}</span>
              </p>
            </div>

            {/* Card 2: Quick Actions & Utilities */}
            <div className="p-5 rounded-3xl bg-slate-900/80 border border-white/10 shadow-xl backdrop-blur-md space-y-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Quick Actions
              </span>

              <button
                onClick={handleExportCalendar}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <span>Add to Calendar (.ics)</span>
                </span>
                {exportedCalendar ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Download className="w-3.5 h-3.5 text-slate-500" />}
              </button>

              <button
                onClick={handleCopyLink}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-purple-400" />
                  <span>Share Event Link</span>
                </span>
                {copied ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
              </button>

              <button
                onClick={() => onToggleSave(hackathon.id)}
                className="w-full p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-slate-200 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Heart className={`w-4 h-4 ${isSaved ? 'text-rose-500 fill-rose-500' : 'text-rose-400'}`} />
                  <span>{isSaved ? 'Saved in My Dashboard' : 'Bookmark Hackathon'}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>

            {/* Card 3: Organizer Snapshot */}
            <div className="p-5 rounded-3xl bg-slate-900/80 border border-white/10 shadow-xl backdrop-blur-md space-y-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Organized By
              </span>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 bg-slate-800 shrink-0">
                  <HackathonImage
                    src={hackathon.organizerLogo || hackathon.logo}
                    alt={hackathon.organizer}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-white text-sm truncate">{hackathon.organizer}</h4>
                  <p className="text-[11px] text-slate-400">{hackathon.organizerType || 'Organization'}</p>
                </div>
              </div>

              {websiteUrl && (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-white/10 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Visit Organizer Site</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

          </aside>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. MOBILE STICKY BOTTOM REGISTRATION CTA BAR */}
      {/* ========================================================================= */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-white/10 backdrop-blur-xl px-4 py-3 shadow-2xl flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-slate-400 truncate">
            {hackathon.registrationFee === 0 ? 'Free Entry' : formatCurrency(hackathon.registrationFee || 0, hackathon.currency || '₹')}
          </div>
          <div className="text-xs font-mono font-bold text-amber-400">
            {countdown.isExpired ? 'Closed' : `${countdown.days}d ${countdown.hours}h left`}
          </div>
        </div>

        <button
          onClick={handleRegisterClick}
          disabled={isRegistering}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-blue-500/30 shrink-0 cursor-pointer active:scale-95"
        >
          <span>{isRegistering ? 'Opening...' : 'REGISTER NOW'}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 6. ADMIN DATABASE & SCHEMA INSPECTOR MODAL */}
      {/* ========================================================================= */}
      <HackathonDebugModal
        hackathonId={hackathon.id}
        isOpen={isDebugModalOpen}
        onClose={() => setIsDebugModalOpen(false)}
      />

    </div>
  );
};
