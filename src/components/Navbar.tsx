import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  MapPin, 
  Bell, 
  Users, 
  Bookmark, 
  ShieldCheck, 
  Compass, 
  ChevronDown, 
  Radio, 
  X, 
  CheckCircle2, 
  AlertTriangle,
  User,
  Search,
  Building,
  GraduationCap,
  Award,
  Layers,
  Menu,
  SlidersHorizontal
} from 'lucide-react';
import { NotificationItem } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  onOpenAIMatcher: () => void;
  notifications: NotificationItem[];
  onMarkNotificationRead: (id: string) => void;
  savedCount: number;
  onSelectEventById?: (id: string) => void;
  onQuickFilter?: (filterType: 'organizer' | 'mode', value: string) => void;
  onFocusSearch?: () => void;
  currentUser?: any;
  onOpenAuthModal?: () => void;
  onLogout?: () => void;
}

export const CITIES_LIST = [
  'All Locations',
  'Bengaluru',
  'Mysuru',
  'Mumbai',
  'Delhi',
  'Hyderabad',
  'Chennai',
  'Pune',
  'Kolkata',
  'Ahmedabad',
  'Online',
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedCity,
  setSelectedCity,
  onOpenAIMatcher,
  notifications,
  onMarkNotificationRead,
  savedCount,
  onSelectEventById,
  onQuickFilter,
  onFocusSearch,
  currentUser,
  onOpenAuthModal,
  onLogout,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setGpsLoading(false);
        setCityDropdownOpen(false);
        setSelectedCity('Bengaluru');
      },
      (err) => {
        setGpsLoading(false);
        console.warn('Geolocation error:', err);
        setSelectedCity('Bengaluru');
        setCityDropdownOpen(false);
      }
    );
  };

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const handleCategoryNav = (filterType: 'organizer' | 'mode', value: string) => {
    setActiveTab('discover');
    setMobileMenuOpen(false);
    if (onQuickFilter) {
      onQuickFilter(filterType, value);
    }
    const element = document.getElementById('hackathons-results-section');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? 'bg-[#030306]/85 backdrop-blur-2xl border-b border-white/10 shadow-xl shadow-black/40 py-2.5'
          : 'bg-[#030306]/40 backdrop-blur-md border-b border-white/5 py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-5">
          <button
            id="brand-logo-btn"
            onClick={() => handleNavClick('discover')}
            className="flex items-center gap-3 text-left group focus:outline-none cursor-pointer"
          >
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 p-[1.5px] shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all duration-300">
              <div className="w-full h-full bg-[#070913] rounded-[10px] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-indigo-500/10" />
                {/* Futuristic Sphere / Orbit Graphic */}
                <svg className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="8" className="opacity-90 stroke-cyan-300" />
                  <ellipse cx="12" cy="12" rx="10" ry="4" className="stroke-indigo-400 opacity-75" transform="rotate(-30 12 12)" />
                  <ellipse cx="12" cy="12" rx="10" ry="4" className="stroke-cyan-400 opacity-75" transform="rotate(30 12 12)" />
                  <circle cx="12" cy="12" r="2.5" className="fill-cyan-400" />
                </svg>
              </div>
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping opacity-75" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                  HACK<span className="text-cyan-400">SPHERE</span>
                </span>
                <span className="px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-md">
                  PRO
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide hidden sm:block">
                Discover • Team Up • Build • Win
              </p>
            </div>
          </button>

          {/* Quick Location Selector */}
          <div className="relative hidden md:block">
            <button
              id="location-picker-btn"
              onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-all shadow-inner"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-semibold text-slate-200">{selectedCity === 'All' ? 'All Locations' : selectedCity}</span>
              <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${cityDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {cityDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 mt-2 w-56 rounded-2xl bg-[#0c0e18] border border-white/15 shadow-2xl p-1.5 z-50 backdrop-blur-2xl"
                >
                  <div className="px-3 py-2 border-b border-white/10 mb-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select Hub Location</p>
                  </div>
                  <button
                    id="gps-detect-btn"
                    onClick={handleUseCurrentLocation}
                    disabled={gpsLoading}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-cyan-300 hover:bg-cyan-500/10 rounded-xl transition-colors text-left font-semibold"
                  >
                    <MapPin className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                    <span>{gpsLoading ? 'Detecting GPS Hub...' : 'Use Current Location'}</span>
                  </button>
                  <div className="h-px bg-white/10 my-1" />
                  <div className="max-h-48 overflow-y-auto space-y-0.5 pr-0.5">
                    {CITIES_LIST.map((city) => {
                      const isSelected = selectedCity === city || (selectedCity === 'All' && city === 'All Locations');
                      return (
                        <button
                          key={city}
                          onClick={() => {
                            setSelectedCity(city === 'All Locations' ? 'All' : city);
                            setCityDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-xl text-left transition-colors ${
                            isSelected
                              ? 'bg-gradient-to-r from-blue-600/30 to-indigo-600/30 text-cyan-300 font-semibold border border-cyan-500/30'
                              : 'text-slate-300 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span>{city}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Center: Main Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] p-1 rounded-2xl border border-white/5">
          <button
            id="nav-discover-btn"
            onClick={() => handleNavClick('discover')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'discover'
                ? 'bg-white/10 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Discover</span>
          </button>

          <button
            id="nav-companies-btn"
            onClick={() => handleCategoryNav('organizer', 'Company')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
          >
            <Building className="w-3.5 h-3.5 text-blue-400" />
            <span>Companies</span>
          </button>

          <button
            id="nav-colleges-btn"
            onClick={() => handleCategoryNav('organizer', 'College')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
          >
            <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
            <span>Colleges</span>
          </button>

          <button
            id="nav-government-btn"
            onClick={() => handleCategoryNav('organizer', 'Government')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-all"
          >
            <Award className="w-3.5 h-3.5 text-emerald-400" />
            <span>Government</span>
          </button>

          <button
            id="nav-teams-btn"
            onClick={() => handleNavClick('teams')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'teams'
                ? 'bg-white/10 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-purple-400" />
            <span>Team Finder</span>
          </button>

          <button
            id="nav-matcher-btn"
            onClick={onOpenAIMatcher}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-all group"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span>AI Matcher</span>
          </button>
        </nav>

        {/* Right: Search, Saved, Notifications & Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          
          {/* Quick Search trigger button */}
          <button
            id="nav-search-trigger-btn"
            onClick={() => {
              if (onFocusSearch) onFocusSearch();
              else {
                const el = document.getElementById('main-hackathon-search-input');
                if (el) {
                  el.focus();
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }
            }}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center gap-1.5"
            title="Search Hackathons"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden xl:inline text-slate-400">Search...</span>
          </button>

          {/* Saved Bookmarks Button */}
          <button
            id="nav-saved-btn"
            onClick={() => setActiveTab('dashboard')}
            className="relative p-2 sm:px-3 sm:py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center gap-1.5"
            title="Saved Events"
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                {savedCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              id="notifications-toggle-btn"
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="relative p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-white transition-all focus:outline-none"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-slate-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-lg shadow-rose-500/50 animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notifDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0c0e18] border border-white/15 shadow-2xl p-2 z-50 backdrop-blur-2xl"
                >
                  <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-white">Live Deadlines & Alerts</span>
                    </div>
                    <button
                      onClick={() => setNotifDropdownOpen(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-white/5 p-1 space-y-1">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        No active alerts right now.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            onMarkNotificationRead(notif.id);
                            if (notif.hackathonId && onSelectEventById) {
                              onSelectEventById(notif.hackathonId);
                              setNotifDropdownOpen(false);
                            }
                          }}
                          className={`p-3 rounded-xl cursor-pointer transition-all ${
                            notif.read ? 'opacity-65 hover:bg-white/5' : 'bg-gradient-to-r from-blue-950/40 to-indigo-950/40 hover:from-blue-900/40 hover:to-indigo-900/40 border border-cyan-500/20'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            {notif.type === 'urgent' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            ) : (
                              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <p className="text-xs font-semibold text-white truncate">{notif.title}</p>
                                <span className="text-[10px] text-slate-400 shrink-0 font-mono">{notif.timestamp}</span>
                              </div>
                              <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{notif.message}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Avatar / Sign In Button */}
          {currentUser ? (
            <div className="flex items-center gap-1.5">
              <button
                id="user-profile-header-btn"
                onClick={onOpenAuthModal}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-slate-200 transition-all text-xs font-semibold group"
                title="Manage Account"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 flex items-center justify-center text-[11px] font-bold text-white shadow-md shadow-cyan-500/20 uppercase">
                  {currentUser.name ? currentUser.name[0] : 'U'}
                </div>
                <span className="hidden sm:inline font-bold text-white">{currentUser.name.split(' ')[0]}</span>
                <span className="hidden md:inline px-1.5 py-0.2 text-[9px] font-black uppercase rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {currentUser.role}
                </span>
              </button>
            </div>
          ) : (
            <button
              id="user-signin-btn"
              onClick={onOpenAuthModal}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white transition-all text-xs font-bold shadow-md shadow-indigo-600/30"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}

          {/* Mobile Hamburger Button */}
          <button
            id="mobile-nav-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden px-4 pt-3 pb-5 border-t border-white/10 bg-[#070912]/95 backdrop-blur-2xl space-y-2"
          >
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleNavClick('discover')}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold ${
                  activeTab === 'discover' ? 'bg-indigo-600/30 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-slate-300'
                }`}
              >
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Discover</span>
              </button>

              <button
                onClick={() => handleNavClick('teams')}
                className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold ${
                  activeTab === 'teams' ? 'bg-indigo-600/30 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-slate-300'
                }`}
              >
                <Users className="w-4 h-4 text-purple-400" />
                <span>Team Finder</span>
              </button>

              <button
                onClick={() => handleCategoryNav('organizer', 'Company')}
                className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold bg-white/5 text-slate-300"
              >
                <Building className="w-4 h-4 text-blue-400" />
                <span>Companies</span>
              </button>

              <button
                onClick={() => handleCategoryNav('organizer', 'College')}
                className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold bg-white/5 text-slate-300"
              >
                <GraduationCap className="w-4 h-4 text-amber-400" />
                <span>Colleges</span>
              </button>

              <button
                onClick={() => handleCategoryNav('organizer', 'Government')}
                className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold bg-white/5 text-slate-300"
              >
                <Award className="w-4 h-4 text-emerald-400" />
                <span>Government</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAIMatcher();
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>AI Matcher</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
              <button
                onClick={() => handleNavClick('dashboard')}
                className="flex items-center gap-1.5 text-slate-300 hover:text-white"
              >
                <Bookmark className="w-3.5 h-3.5 text-amber-400" />
                <span>Saved Events ({savedCount})</span>
              </button>

              <button
                onClick={() => handleNavClick('admin')}
                className="flex items-center gap-1.5 text-slate-400 hover:text-indigo-300"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Admin Hub</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

