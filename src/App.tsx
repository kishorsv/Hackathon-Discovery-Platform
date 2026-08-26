import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FilterBar } from './components/FilterBar';
import { HackathonCard } from './components/HackathonCard';
import { HackathonDetailsPage } from './components/HackathonDetailsPage';
import { AIMatcherModal } from './components/AIMatcherModal';
import { TeamFinderSection } from './components/TeamFinderSection';
import { UserDashboard } from './components/UserDashboard';
import { AdminHub } from './components/AdminHub';
import { ApiHealthDashboard } from './components/ApiHealthDashboard';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { 
  Hackathon, 
  TeamListing, 
  IngestionSource, 
  SearchFilters, 
  UserProfile, 
  NotificationItem 
} from './types';
import { 
  Sparkles, 
  SearchX,
  ShieldCheck
} from 'lucide-react';
import { triggerConfetti } from './utils/formatters';
import { 
  authApi, 
  hackathonApi, 
  savedApi, 
  teamApi, 
  notificationApi, 
  aiApi 
} from './services/api';

const DEFAULT_FILTERS: SearchFilters = {
  city: 'All',
  radiusKm: null,
  modes: [],
  organizerTypes: [],
  technologies: [],
  eligibility: [],
  minPrize: 0,
  verifiedOnly: false,
  dateRange: 'all',
  sortBy: 'recommended',
};

const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'usr-dev-01',
  name: 'Aarav Sharma',
  email: 'aarav.dev@gmail.com',
  city: 'Bengaluru',
  college: 'RV College of Engineering',
  skills: ['Python', 'React', 'TypeScript', 'PyTorch', 'Next.js', 'FastAPI'],
  eligibility: 'College students',
  savedHackathons: ['hack-1', 'hack-3'],
  registeredHackathons: ['hack-2'],
  notificationsEnabled: true,
  emailAlerts: true,
};

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'discover' | 'teams' | 'dashboard' | 'admin' | 'api-health'>('discover');
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Data States
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [teams, setTeams] = useState<TeamListing[]>([]);
  const [sources, setSources] = useState<IngestionSource[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isSyncingSources, setIsSyncingSources] = useState(false);
  
  // Selection & Details Page States
  const [selectedEventForDetail, setSelectedEventForDetail] = useState<Hackathon | null>(null);
  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [isAIMatcherOpen, setIsAIMatcherOpen] = useState(false);
  const [preselectedHackathonForTeam, setPreselectedHackathonForTeam] = useState<Hackathon | null>(null);

  // URL route sync on load and popstate
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const syncRouteFromUrl = () => {
        const path = window.location.pathname;
        if (path === '/admin/api-health' || path === '/api-health') {
          setActiveTab('api-health');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (path.startsWith('/admin')) {
          setActiveTab('admin');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (path === '/teams') {
          setActiveTab('teams');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (path === '/dashboard') {
          setActiveTab('dashboard');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (path.startsWith('/hackathon/') || path.startsWith('/hackathons/')) {
          const parts = path.split('/').filter(Boolean);
          const slugOrId = parts[1];
          if (slugOrId) {
            setDetailSlug(slugOrId);
            hackathonApi.getById(slugOrId)
              .then((data) => {
                if (data) setSelectedEventForDetail(data);
              })
              .catch((err) => console.warn('Could not resolve hackathon from route:', err));
          }
        } else {
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        }
      };

      syncRouteFromUrl();

      const handlePopState = () => {
        const p = window.location.pathname;
        if (p === '/admin/api-health' || p === '/api-health') {
          setActiveTab('api-health');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (p.startsWith('/admin')) {
          setActiveTab('admin');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (p === '/teams') {
          setActiveTab('teams');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (p === '/dashboard') {
          setActiveTab('dashboard');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        } else if (p.startsWith('/hackathon/') || p.startsWith('/hackathons/')) {
          const parts = p.split('/').filter(Boolean);
          const slugOrId = parts[1];
          if (slugOrId) {
            setDetailSlug(slugOrId);
            hackathonApi.getById(slugOrId)
              .then((data) => {
                if (data) setSelectedEventForDetail(data);
              })
              .catch(console.warn);
          }
        } else {
          setActiveTab('discover');
          setDetailSlug(null);
          setSelectedEventForDetail(null);
        }
      };

      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
  }, []);

  const handleOpenEventDetail = (h: Hackathon) => {
    setSelectedEventForDetail(h);
    const targetSlug = h.slug || h.id;
    setDetailSlug(targetSlug);
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `/hackathons/${targetSlug}`);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCloseEventDetail = () => {
    setSelectedEventForDetail(null);
    setDetailSlug(null);
    if (typeof window !== 'undefined') {
      if (activeTab === 'admin') window.history.pushState({}, '', '/admin');
      else if (activeTab === 'teams') window.history.pushState({}, '', '/teams');
      else if (activeTab === 'dashboard') window.history.pushState({}, '', '/dashboard');
      else window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (tab: 'discover' | 'teams' | 'dashboard' | 'admin' | 'api-health') => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      if (tab === 'api-health') {
        window.history.pushState({}, '', '/admin/api-health');
      } else if (tab === 'admin') {
        window.history.pushState({}, '', '/admin');
      } else if (tab === 'teams') {
        window.history.pushState({}, '', '/teams');
      } else if (tab === 'dashboard') {
        window.history.pushState({}, '', '/dashboard');
      } else {
        window.history.pushState({}, '', '/');
      }
    }
  };

  // Sync selectedCity with filters.city
  useEffect(() => {
    setFilters((prev) => ({ ...prev, city: selectedCity }));
  }, [selectedCity]);

  // Load Session & User Data
  const loadUserSession = useCallback(async () => {
    try {
      const session = await authApi.getSession();
      if (session.authenticated && session.user) {
        setCurrentUser(session.user);
        setUserProfile((prev) => ({
          ...prev,
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
          city: session.user.city || prev.city,
          college: session.user.college || prev.college,
          skills: session.user.skills || prev.skills,
          savedHackathons: session.user.savedHackathonIds || prev.savedHackathons,
        }));
        if (session.user.savedHackathonIds) {
          setSavedIds(session.user.savedHackathonIds);
        }
      } else {
        setCurrentUser(null);
      }
    } catch (err) {
      console.warn('Session verification notice:', err);
    }
  }, []);

  // Fetch Hackathons from API with query params
  const fetchHackathons = useCallback(async () => {
    setIsLoadingEvents(true);
    try {
      const data = await hackathonApi.getAll({
        query: searchQuery,
        city: filters.city,
        radiusKm: filters.radiusKm || undefined,
        modes: filters.modes,
        organizerTypes: filters.organizerTypes,
        technologies: filters.technologies,
        eligibility: filters.eligibility,
        minPrize: filters.minPrize,
        verifiedOnly: filters.verifiedOnly,
        sortBy: filters.sortBy,
      });
      if (data) {
        setHackathons(data);
      }
    } catch (err) {
      console.error('Failed to fetch hackathons:', err);
    } finally {
      setIsLoadingEvents(false);
    }
  }, [searchQuery, filters]);

  // Fetch Teams
  const fetchTeams = async () => {
    try {
      const data = await teamApi.getAll();
      if (data) {
        setTeams(data);
      }
    } catch (err) {
      console.error('Failed to fetch teams:', err);
    }
  };

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const res = await notificationApi.getAll();
      if (res.data) {
        setNotifications(
          res.data.map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            type: n.type === 'deadline' ? 'urgent' : n.type === 'invitation' ? 'team' : 'match',
            hackathonId: n.actionUrl ? n.actionUrl.split('/').pop() : undefined,
            read: n.read,
          }))
        );
      }
    } catch (err) {
      // Unauthenticated notifications handled gracefully
    }
  };

  // Fetch Saved Events
  const fetchSaved = async () => {
    try {
      const res = await savedApi.getSaved();
      if (res && res.savedIds) {
        setSavedIds(res.savedIds);
        setUserProfile((prev) => ({ ...prev, savedHackathons: res.savedIds }));
      }
    } catch (err) {
      // Handled silently for unauthenticated state
    }
  };

  // Initial Load
  useEffect(() => {
    loadUserSession();
    fetchHackathons();
    fetchTeams();
    fetchNotifications();
    fetchSaved();
  }, [fetchHackathons, loadUserSession]);

  // Natural Language Search Action
  const handlePerformSearch = async (smart: boolean = false) => {
    if (!searchQuery.trim()) {
      fetchHackathons();
      return;
    }

    if (smart || searchQuery.split(' ').length > 2) {
      setIsAiProcessing(true);
      try {
        const parsed = await aiApi.smartSearch(searchQuery);
        if (parsed) {
          if (parsed.city && parsed.city !== 'All') {
            setSelectedCity(parsed.city);
          }
          setFilters((prev) => ({
            ...prev,
            city: parsed.city || prev.city,
            modes: parsed.mode && parsed.mode !== 'All' ? [parsed.mode] : prev.modes,
            organizerTypes: parsed.organizerType && parsed.organizerType !== 'All' ? [parsed.organizerType] : prev.organizerTypes,
            technologies: parsed.technologies?.length ? parsed.technologies : prev.technologies,
            minPrize: parsed.minPrize || prev.minPrize,
          }));
        }
      } catch (err) {
        console.error('AI smart search error:', err);
      } finally {
        setIsAiProcessing(false);
      }
    } else {
      fetchHackathons();
    }
  };

  // Toggle Save / Bookmark with Backend Persistence
  const handleToggleSave = async (hackathonId: string) => {
    const isCurrentlySaved = savedIds.includes(hackathonId);
    // Optimistic UI update
    const updated = isCurrentlySaved ? savedIds.filter((id) => id !== hackathonId) : [...savedIds, hackathonId];
    setSavedIds(updated);
    setUserProfile((prev) => ({ ...prev, savedHackathons: updated }));

    try {
      if (isCurrentlySaved) {
        await savedApi.unsave(hackathonId);
      } else {
        await savedApi.save(hackathonId);
      }
    } catch (err) {
      console.warn('Save bookmark persistence note:', err);
    }
  };

  // Filter Reset
  const handleResetFilters = () => {
    setSelectedCity('All');
    setSearchQuery('');
    setFilters(DEFAULT_FILTERS);
  };

  // Quick filter by tech tag click
  const handleFilterByTech = (tech: string) => {
    setFilters((prev) => {
      const exists = prev.technologies.includes(tech);
      return {
        ...prev,
        technologies: exists ? prev.technologies : [...prev.technologies, tech],
      };
    });
  };

  // Create Team handler
  const handleCreateTeam = async (newTeam: any) => {
    try {
      const created = await teamApi.create({
        hackathonId: newTeam.hackathonId,
        teamName: newTeam.teamName || newTeam.name,
        description: newTeam.description,
        maxMembers: newTeam.maxMembers || 4,
        skillsRequired: newTeam.skillsRequired || newTeam.requiredSkills,
        lookingForRoles: newTeam.lookingForRoles || newTeam.lookingFor,
        contactEmail: newTeam.contactEmail,
      });
      if (created) {
        setTeams((prev) => [created, ...prev]);
        setActiveTab('teams');
        triggerConfetti();
      }
    } catch (err) {
      console.error('Error creating team:', err);
    }
  };

  // Join Team handler
  const handleJoinTeam = async (teamId: string, applicant: { name: string; role: string; email: string }) => {
    try {
      await teamApi.join(teamId, {
        name: applicant.name,
        role: applicant.role,
      });
      fetchTeams();
      triggerConfetti();
    } catch (err) {
      console.error('Error joining team:', err);
    }
  };

  // Admin: Create Hackathon
  const handleAdminCreateHackathon = async (newHack: Partial<Hackathon>) => {
    try {
      const created = await hackathonApi.create(newHack);
      if (created) {
        setHackathons((prev) => [created, ...prev]);
        triggerConfetti();
      }
    } catch (err: any) {
      console.error('Admin create hackathon error:', err);
      alert(err.message || 'Failed to create hackathon.');
    }
  };

  // Admin: Update Hackathon
  const handleAdminUpdateHackathon = async (id: string, updates: Partial<Hackathon>) => {
    try {
      const updated = await hackathonApi.update(id, updates);
      if (updated) {
        setHackathons((prev) => prev.map((h) => (h.id === id ? updated : h)));
      }
    } catch (err) {
      console.error('Admin update hackathon error:', err);
    }
  };

  // Admin: Delete Hackathon
  const handleAdminDeleteHackathon = async (id: string) => {
    try {
      await hackathonApi.delete(id);
      setHackathons((prev) => prev.filter((h) => h.id !== id));
    } catch (err) {
      console.error('Admin delete error:', err);
    }
  };

  // Admin: Sync Ingestion Sources
  const handleSyncSources = async () => {
    setIsSyncingSources(true);
    try {
      await fetchHackathons();
      triggerConfetti();
    } catch (err) {
      console.error('Error syncing sources:', err);
    } finally {
      setIsSyncingSources(false);
    }
  };

  // Mark notification read
  const handleMarkNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await notificationApi.markRead(id);
    } catch (err) {
      // Silent in offline
    }
  };

  // Select event from notification or bookmark
  const handleSelectEventById = (id: string) => {
    const found = hackathons.find((h) => h.id === id);
    if (found) {
      setSelectedEventForDetail(found);
    }
  };

  // Handle direct category chip selection
  const handleSelectCategory = (categoryId: string) => {
    if (categoryId === 'trending') {
      setFilters((prev) => ({ ...prev, sortBy: 'trending' }));
    } else if (categoryId === 'college') {
      setFilters((prev) => ({ ...prev, organizerTypes: ['College', 'University'] }));
    } else if (categoryId === 'government') {
      setFilters((prev) => ({ ...prev, organizerTypes: ['Government'] }));
    } else if (categoryId === 'company') {
      setFilters((prev) => ({ ...prev, organizerTypes: ['Company'] }));
    } else if (categoryId === 'ai') {
      setFilters((prev) => ({ ...prev, technologies: ['AI/ML', 'Generative AI'] }));
    } else if (categoryId === 'web') {
      setFilters((prev) => ({ ...prev, technologies: ['Web Development', 'Mobile Apps'] }));
    } else if (categoryId === 'cyber') {
      setFilters((prev) => ({ ...prev, technologies: ['Cybersecurity'] }));
    } else if (categoryId === 'online') {
      setFilters((prev) => ({ ...prev, modes: ['Online'] }));
    }
  };

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    setUserProfile((prev) => ({
      ...prev,
      id: user.id,
      name: user.name,
      email: user.email,
      city: user.city || prev.city,
      college: user.college || prev.college,
      skills: user.skills || prev.skills,
    }));
    fetchNotifications();
    fetchSaved();
  };

  const handleLogout = async () => {
    await authApi.logout();
    setCurrentUser(null);
  };

  const savedHackathonList = hackathons.filter((h) => savedIds.includes(h.id));

  return (
    <div className="min-h-screen bg-[#030306] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* 1. TOP NAVIGATION BAR */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(t) => {
          handleCloseEventDetail();
          handleTabChange(t as any);
        }}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        onOpenAIMatcher={() => setIsAIMatcherOpen(true)}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        savedCount={savedIds.length}
        onSelectEventById={handleSelectEventById}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* 2. MAIN VIEW SWITCHER */}
      <main className="flex-1">
        
        {/* VIEW A: DEDICATED FULL-PAGE HACKATHON DETAILS ROUTE (/hackathons/[slug]) */}
        {(detailSlug || selectedEventForDetail) ? (
          <HackathonDetailsPage
            slugOrId={detailSlug || selectedEventForDetail?.slug || selectedEventForDetail?.id || ''}
            initialHackathon={selectedEventForDetail}
            onBack={handleCloseEventDetail}
            isSaved={
              selectedEventForDetail
                ? savedIds.includes(selectedEventForDetail.id)
                : (detailSlug ? savedIds.some(id => id === detailSlug || hackathons.find(h => (h.slug === detailSlug || h.id === detailSlug) && savedIds.includes(h.id))) : false)
            }
            onToggleSave={handleToggleSave}
            onCreateTeamForEvent={(h) => {
              setPreselectedHackathonForTeam(h);
              handleCloseEventDetail();
              handleTabChange('teams');
            }}
            onFilterByTech={handleFilterByTech}
          />
        ) : (
          <>
            {/* VIEW B: DISCOVER FEED */}
            {activeTab === 'discover' && (
              <div className="space-y-0">
                {/* Hero with interactive lighting & search */}
                <HeroSection
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  selectedCity={selectedCity}
                  setSelectedCity={setSelectedCity}
                  onPerformSearch={handlePerformSearch}
                  isAiProcessing={isAiProcessing}
                  onOpenAIMatcher={() => setIsAIMatcherOpen(true)}
                  onSelectCategory={handleSelectCategory}
                  onCreateHackathon={() => setActiveTab('admin')}
                  onExploreHackathons={() => {
                    const el = document.getElementById('hackathons-results-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                />

                {/* Sticky Filter Bar */}
                <FilterBar
                  filters={filters}
                  setFilters={setFilters}
                  totalResultsCount={hackathons.length}
                  onResetFilters={handleResetFilters}
                />

                {/* Hackathons Grid Section */}
                <div id="hackathons-results-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                  
                  {/* Header with Featured Highlights */}
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                          {selectedCity === 'All' ? 'Upcoming Verified Hackathons' : `Hackathons in ${selectedCity}`}
                        </h2>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Sorted by {filters.sortBy.replace('_', ' ')} • Real-time registration deadlines
                      </p>
                    </div>

                    <div className="hidden sm:flex items-center gap-2">
                      <button
                        onClick={() => setIsAIMatcherOpen(true)}
                        className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Run AI Compatibility Match</span>
                      </button>
                    </div>
                  </div>

                  {/* Grid Loading or Empty State */}
                  {isLoadingEvents ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-12">
                      {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="p-6 rounded-2xl bg-slate-900/40 border border-white/5 animate-pulse space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-slate-800" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-slate-800 rounded w-3/4" />
                              <div className="h-3 bg-slate-800/60 rounded w-1/2" />
                            </div>
                          </div>
                          <div className="h-12 bg-slate-800/40 rounded-xl" />
                          <div className="h-8 bg-slate-800/50 rounded-xl" />
                        </div>
                      ))}
                    </div>
                  ) : hackathons.length === 0 ? (
                    <div className="py-20 text-center rounded-3xl bg-slate-900/40 border border-white/10 space-y-4 max-w-xl mx-auto">
                      <SearchX className="w-12 h-12 text-slate-500 mx-auto" />
                      <h3 className="text-lg font-bold text-white">No Hackathons Found</h3>
                      <p className="text-xs text-slate-400 leading-relaxed px-4">
                        No active competitions matched your exact filters. Try broadening your location radius, removing technology tags, or resetting filters.
                      </p>
                      <button
                        onClick={handleResetFilters}
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {hackathons.map((hackathon, idx) => (
                        <HackathonCard
                          key={hackathon.id}
                          hackathon={hackathon}
                          index={idx}
                          isSaved={savedIds.includes(hackathon.id)}
                          onToggleSave={handleToggleSave}
                          onViewDetails={handleOpenEventDetail}
                          onFilterByTech={handleFilterByTech}
                        />
                      ))}
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* VIEW C: TEAM FINDER & SQUAD CHAT */}
            {activeTab === 'teams' && (
              <TeamFinderSection
                teams={teams}
                hackathons={hackathons}
                onCreateTeam={handleCreateTeam}
                onJoinTeam={handleJoinTeam}
                preselectedHackathon={preselectedHackathonForTeam}
                currentUser={currentUser}
                userProfile={userProfile}
              />
            )}

            {/* VIEW D: MY DASHBOARD */}
            {activeTab === 'dashboard' && (
              <UserDashboard
                userProfile={userProfile}
                setUserProfile={setUserProfile}
                savedHackathons={savedHackathonList}
                allHackathons={hackathons}
                onToggleSave={handleToggleSave}
                onViewEventDetails={handleOpenEventDetail}
              />
            )}

            {/* VIEW E: ADMIN HUB */}
            {activeTab === 'admin' && (
              <AdminHub
                hackathons={hackathons}
                sources={sources}
                onCreateHackathon={handleAdminCreateHackathon}
                onUpdateHackathon={handleAdminUpdateHackathon}
                onDeleteHackathon={handleAdminDeleteHackathon}
                onSyncSources={handleSyncSources}
                isSyncing={isSyncingSources}
                currentUser={currentUser}
                onOpenApiHealthPage={() => handleTabChange('api-health')}
              />
            )}

            {/* VIEW F: API HEALTH & INFRASTRUCTURE MONITOR (/admin/api-health) */}
            {activeTab === 'api-health' && (
              <ApiHealthDashboard
                onNavigateBack={() => handleTabChange('admin')}
                currentUser={currentUser}
              />
            )}
          </>
        )}

      </main>

      {/* 3. AI MATCHER MODAL */}
      <AIMatcherModal
        isOpen={isAIMatcherOpen}
        onClose={() => setIsAIMatcherOpen(false)}
        userProfile={userProfile}
        onViewEventDetails={handleOpenEventDetail}
      />

      {/* 5. AUTH MODAL */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
      />

      {/* 6. GLOBAL FOOTER */}
      <Footer
        onSelectCity={setSelectedCity}
        onOpenAIMatcher={() => setIsAIMatcherOpen(true)}
        onNavigateTab={(tab) => handleTabChange(tab as any)}
      />

    </div>
  );
}
