import React, { useState } from 'react';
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
  User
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
}) => {
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        setCityDropdownOpen(false);
        // Default to closest major tech hub (Bengaluru if near Karnataka, etc.)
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

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Left: Brand Logo & Tag */}
        <div className="flex items-center gap-6">
          <button
            id="brand-logo-btn"
            onClick={() => setActiveTab('discover')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 p-[1.5px] shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-all duration-300">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Radio className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                  DevPulse
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 -mt-0.5 hidden sm:block">Hackathon Discovery</p>
            </div>
          </button>

          {/* Quick Location Selector */}
          <div className="relative hidden md:block">
            <button
              id="location-picker-btn"
              onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white transition-all"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>{selectedCity === 'All' ? 'All Locations' : selectedCity}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {cityDropdownOpen && (
              <div className="absolute left-0 mt-2 w-56 rounded-xl bg-slate-900 border border-white/15 shadow-2xl p-1.5 z-50 backdrop-blur-xl">
                <div className="px-3 py-2 border-b border-white/10 mb-1">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Select Location</p>
                </div>
                <button
                  id="gps-detect-btn"
                  onClick={handleUseCurrentLocation}
                  disabled={gpsLoading}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-cyan-300 hover:bg-cyan-500/10 rounded-lg transition-colors text-left font-medium"
                >
                  <MapPin className="w-3.5 h-3.5 animate-pulse" />
                  <span>{gpsLoading ? 'Detecting GPS...' : 'Use Current Location'}</span>
                </button>
                <div className="h-px bg-white/10 my-1" />
                <div className="max-h-48 overflow-y-auto space-y-0.5">
                  {CITIES_LIST.map((city) => {
                    const isSelected = selectedCity === city || (selectedCity === 'All' && city === 'All Locations');
                    return (
                      <button
                        key={city}
                        onClick={() => {
                          setSelectedCity(city === 'All Locations' ? 'All' : city);
                          setCityDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-lg text-left transition-colors ${
                          isSelected
                            ? 'bg-indigo-600/30 text-indigo-300 font-medium'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span>{city}</span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Main Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            id="nav-discover-btn"
            onClick={() => setActiveTab('discover')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'discover'
                ? 'bg-white/10 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-blue-400" />
            <span>Discover</span>
          </button>

          <button
            id="nav-matcher-btn"
            onClick={onOpenAIMatcher}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 transition-all group"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span>AI Matcher</span>
          </button>

          <button
            id="nav-teams-btn"
            onClick={() => setActiveTab('teams')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'teams'
                ? 'bg-white/10 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>Team Finder</span>
          </button>

          <button
            id="nav-dashboard-btn"
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-white/10 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5 text-amber-400" />
            <span>My Events</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                {savedCount}
              </span>
            )}
          </button>

          <button
            id="nav-admin-btn"
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'admin'
                ? 'bg-white/10 text-white shadow-sm border border-white/15'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Admin Hub</span>
          </button>
        </nav>

        {/* Right: Notifications & Quick Actions */}
        <div className="flex items-center gap-2.5">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              id="notifications-toggle-btn"
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
              className="relative p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all focus:outline-none"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 text-slate-300" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-lg shadow-rose-500/50 animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifDropdownOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-white/15 shadow-2xl p-2 z-50 backdrop-blur-xl">
                <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">Live Deadlines & Alerts</span>
                  </div>
                  <button
                    onClick={() => setNotifDropdownOpen(false)}
                    className="p-1 text-slate-400 hover:text-white rounded"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-white/5 p-1">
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
                        className={`p-3 rounded-xl cursor-pointer transition-colors ${
                          notif.read ? 'opacity-70 hover:bg-white/5' : 'bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-500/20'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {notif.type === 'urgent' ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          ) : (
                            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-white truncate">{notif.title}</p>
                              <span className="text-[10px] text-slate-400">{notif.timestamp}</span>
                            </div>
                            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{notif.message}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Chip */}
          <button
            id="user-profile-header-btn"
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition-all text-xs"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-[11px] font-bold text-white">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden sm:inline font-medium">Kishu</span>
          </button>
        </div>
      </div>
    </header>
  );
};
