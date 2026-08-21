import React, { useState } from 'react';
import { 
  Bookmark, 
  Clock, 
  Calendar, 
  Sparkles, 
  User, 
  Bell, 
  MapPin, 
  Trash2, 
  ExternalLink, 
  CheckCircle2, 
  Trophy, 
  Download, 
  Save, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { UserProfile, Hackathon } from '../types';
import { formatCurrency, formatDate, getTimeRemaining, triggerConfetti } from '../utils/formatters';

interface UserDashboardProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  savedHackathons: Hackathon[];
  allHackathons: Hackathon[];
  onToggleSave: (id: string) => void;
  onViewEventDetails: (hackathon: Hackathon) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({
  userProfile,
  setUserProfile,
  savedHackathons,
  allHackathons,
  onToggleSave,
  onViewEventDetails,
}) => {
  const [activeTab, setActiveTab] = useState<'saved' | 'deadlines' | 'profile'>('saved');
  const [profileForm, setProfileForm] = useState(userProfile);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Recommendations: match user's skills and city
  const recommendedHackathons = allHackathons.filter((h) => {
    const cityMatch = h.city.toLowerCase() === userProfile.city.toLowerCase() || h.mode === 'Online';
    const techMatch = h.technologies.some((t) =>
      userProfile.skills.some((s) => s.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(s.toLowerCase()))
    );
    return cityMatch || techMatch;
  }).slice(0, 4);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile(profileForm);
    setProfileSavedToast(true);
    triggerConfetti();
    setTimeout(() => setProfileSavedToast(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Profile Summary Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-white/10 backdrop-blur-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 p-[2px] shadow-xl">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-cyan-300 font-black text-xl">
              {userProfile.name.slice(0, 2).toUpperCase()}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-white">{userProfile.name}</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {userProfile.eligibility}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
              <span>{userProfile.college || 'Engineering Institute'}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-cyan-300">
                <MapPin className="w-3 h-3" />
                {userProfile.city}
              </span>
            </p>
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              {userProfile.skills.map((s, i) => (
                <span key={i} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] text-slate-300 border border-white/5">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-3 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-400">Saved Events</p>
            <p className="text-xl font-black text-amber-300 mt-0.5">{savedHackathons.length}</p>
          </div>
          <div className="px-4 py-3 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
            <p className="text-[10px] uppercase font-bold text-slate-400">AI Matches</p>
            <p className="text-xl font-black text-cyan-400 mt-0.5">{recommendedHackathons.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'saved'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Saved Hackathons ({savedHackathons.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('deadlines')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'deadlines'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Deadline Timeline</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'profile'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile & Alert Preferences</span>
        </button>
      </div>

      {/* TAB 1: SAVED HACKATHONS */}
      {activeTab === 'saved' && (
        <div className="space-y-6">
          {savedHackathons.length === 0 ? (
            <div className="p-12 text-center rounded-3xl bg-slate-900/60 border border-white/10 space-y-3">
              <Bookmark className="w-10 h-10 text-slate-500 mx-auto" />
              <h3 className="text-base font-bold text-white">No saved hackathons yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Explore the discover feed and click the bookmark heart icon to track upcoming registration deadlines and prizes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedHackathons.map((h) => {
                const cd = getTimeRemaining(h.registrationDeadline);
                return (
                  <div
                    key={h.id}
                    className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 hover:border-amber-500/40 p-5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                          {h.organizerType}
                        </span>
                        <button
                          onClick={() => onToggleSave(h.id)}
                          className="p-1 rounded text-rose-400 hover:bg-rose-500/10"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h4 className="text-sm font-bold text-white leading-snug">{h.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{h.organizer} • {h.city}</p>

                      <div className="mt-3 p-2.5 rounded-xl bg-slate-950/70 text-xs flex items-center justify-between">
                        <span className="text-amber-300 font-semibold">{formatCurrency(h.prizePool, h.currency)} Prize</span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          {cd.isExpired ? 'Expired' : `${cd.days}d ${cd.hours}h left`}
                        </span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2 mt-4">
                      <button
                        onClick={() => onViewEventDetails(h)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold"
                      >
                        View Details
                      </button>
                      <a
                        href={h.registrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs font-bold flex items-center gap-1 shadow-sm"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* AI Recommended Section */}
          <div className="pt-6 border-t border-white/10 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Recommended Based on Your Profile ({userProfile.city})</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recommendedHackathons.map((h) => (
                <div
                  key={h.id}
                  onClick={() => onViewEventDetails(h)}
                  className="p-4 rounded-xl bg-slate-900/60 border border-white/10 hover:border-cyan-500/40 cursor-pointer transition-all hover:-translate-y-1"
                >
                  <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">{h.city} • {h.mode}</p>
                  <h5 className="text-xs font-bold text-white truncate mt-1">{h.title}</h5>
                  <p className="text-xs text-amber-300 font-semibold mt-1">
                    {formatCurrency(h.prizePool, h.currency)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DEADLINES TIMELINE */}
      {activeTab === 'deadlines' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Critical Registration Deadlines</h3>
              <p className="text-xs text-slate-400 mt-0.5">Chronologically ordered by closing time.</p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
              Live Real-Time Tracker
            </span>
          </div>

          <div className="divide-y divide-white/10 bg-slate-900/60 rounded-2xl border border-white/10 overflow-hidden">
            {allHackathons
              .slice()
              .sort((a, b) => new Date(a.registrationDeadline).getTime() - new Date(b.registrationDeadline).getTime())
              .map((h) => {
                const cd = getTimeRemaining(h.registrationDeadline);
                return (
                  <div key={h.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/5 transition-colors">
                    <div className="flex items-start gap-3">
                      <img src={h.logo} alt={h.title} className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0 bg-slate-800" />
                      <div>
                        <h4 className="text-xs font-bold text-white">{h.title}</h4>
                        <p className="text-[11px] text-slate-400">
                          {h.organizer} • {h.city} • Starts: {formatDate(h.startDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <p className="text-[11px] text-slate-400">Deadline: {formatDate(h.registrationDeadline)}</p>
                        <p className={`text-xs font-mono font-bold ${cd.isUrgent ? 'text-rose-400 animate-pulse' : 'text-cyan-300'}`}>
                          {cd.isExpired ? 'Closed' : `${cd.days}d ${cd.hours}h ${cd.minutes}m left`}
                        </p>
                      </div>
                      <button
                        onClick={() => onViewEventDetails(h)}
                        className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE & PREFERENCES */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="max-w-2xl space-y-5 bg-slate-900/80 border border-white/10 p-6 sm:p-8 rounded-3xl text-xs text-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">Your Developer Profile & Alert Rules</h3>
            {profileSavedToast && (
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Saved!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Current City</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">College / University / Company</label>
            <input
              type="text"
              value={profileForm.college || ''}
              onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Your Skills & Domains (Comma separated)</label>
            <input
              type="text"
              value={profileForm.skills.join(', ')}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="pt-4 border-t border-white/10 space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-cyan-400" />
              Notification Triggers
            </h4>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={profileForm.notificationsEnabled}
                onChange={(e) => setProfileForm({ ...profileForm, notificationsEnabled: e.target.checked })}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-0"
              />
              <span>Enable In-App Realtime Deadline Alerts</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={profileForm.emailAlerts}
                onChange={(e) => setProfileForm({ ...profileForm, emailAlerts: e.target.checked })}
                className="w-4 h-4 rounded text-cyan-500 focus:ring-0"
              />
              <span>Send 24-hour urgent registration countdown reminders</span>
            </label>
          </div>

          <button
            type="submit"
            id="save-user-profile-btn"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            Save Profile & Preferences
          </button>
        </form>
      )}

    </div>
  );
};
