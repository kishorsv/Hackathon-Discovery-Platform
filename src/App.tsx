import React, { useState, useEffect, useCallback } from 'react';
import { 
  Navbar 
} from './components/Navbar';
import { 
  HeroSection 
} from './components/HeroSection';
import { 
  FilterBar 
} from './components/FilterBar';
import { 
  HackathonCard 
} from './components/HackathonCard';
import { 
  EventDetailModal 
} from './components/EventDetailModal';
import { 
  AIMatcherModal 
} from './components/AIMatcherModal';
import { 
  TeamFinderSection 
} from './components/TeamFinderSection';
import { 
  UserDashboard 
} from './components/UserDashboard';
import { 
  AdminHub 
} from './components/AdminHub';
import { 
  Footer 
} from './components/Footer';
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
  Compass, 
  Flame, 
  MapPin, 
  RefreshCw, 
  SearchX,
  Radio,
  Clock,
  Layers,
  ChevronRight
} from 'lucide-react';
import { triggerConfetti } from './utils/formatters';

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
  id: 'user-1',
  name: 'Kishu',
  email: 'kishu.dev@example.com',
  city: 'Bengaluru',
  college: 'BMS College of Engineering, Bengaluru',
  skills: ['React', 'TypeScript', 'Generative AI', 'Python', 'FastAPI'],
  eligibility: 'College students',
  savedHackathons: ['hack-1', 'hack-3'],
  registeredHackathons: ['hack-2'],
  notificationsEnabled: true,
  emailAlerts: true,
};

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: '🚨 Smart India Hackathon (SIH 2026)',
    message: 'National internal round registration closes in 6 days! Submit team nomination.',
    timestamp: '2 hours ago',
    type: 'urgent',
    hackathonId: 'hack-3',
    read: false,
  },
  {
    id: 'notif-2',
    title: '✨ AI Match Found in Bengaluru',
    message: 'Google Cloud AI & Gemini Global Challenge matches your React & Generative AI skills (98% match).',
    timestamp: '5 hours ago',
    type: 'match',
    hackathonId: 'hack-1',
    read: false,
  },
  {
    id: 'notif-3',
    title: '👥 New Team Opening in Mysuru',
    message: 'NeuralVoyagers posted an opening for an AI/ML Engineer for GreenTech Hackathon 2026.',
    timestamp: '1 day ago',
    type: 'team',
    read: true,
  },
];

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'discover' | 'teams' | 'dashboard' | 'admin'>('discover');
  
  // Data States
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [teams, setTeams] = useState<TeamListing[]>([]);
  const [sources, setSources] = useState<IngestionSource[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [isSyncingSources, setIsSyncingSources] = useState(false);
  
  // Modal & Selection States
  const [selectedEventForDetail, setSelectedEventForDetail] = useState<Hackathon | null>(null);
  const [isAIMatcherOpen, setIsAIMatcherOpen] = useState(false);
  const [preselectedHackathonForTeam, setPreselectedHackathonForTeam] = useState<Hackathon | null>(null);

  // Sync selectedCity with filters.city
  useEffect(() => {
    setFilters((prev) => ({ ...prev, city: selectedCity }));
  }, [selectedCity]);

  // Fetch Hackathons from API with query params
  const fetchHackathons = useCallback(async () => {
    setIsLoadingEvents(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (filters.city && filters.city !== 'All') params.append('city', filters.city);
      if (filters.radiusKm) params.append('radiusKm', String(filters.radiusKm));
      if (filters.modes.length) params.append('modes', filters.modes.join(','));
      if (filters.organizerTypes.length) params.append('organizerTypes', filters.organizerTypes.join(','));
      if (filters.technologies.length) params.append('technologies', filters.technologies.join(','));
      if (filters.eligibility.length) params.append('eligibility', filters.eligibility.join(','));
      if (filters.minPrize > 0) params.append('minPrize', String(filters.minPrize));
      if (filters.verifiedOnly) params.append('verifiedOnly', 'true');
      if (filters.sortBy) params.append('sortBy', filters.sortBy);

      const res = await fetch(`/api/hackathons?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.hackathons) {
        setHackathons(data.hackathons);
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
      const res = await fetch('/api/teams');
      const data = await res.json();
      if (data.success && data.teams) {
        setTeams(data.teams);
      }
    } catch (err) {
      console.error('Failed to fetch teams:', err);
    }
  };

  // Fetch Ingestion Sources
  const fetchSources = async () => {
    try {
      const res = await fetch('/api/sources');
      const data = await res.json();
      if (data.success && data.sources) {
        setSources(data.sources);
      }
    } catch (err) {
      console.error('Failed to fetch sources:', err);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchHackathons();
    fetchTeams();
    fetchSources();
  }, [fetchHackathons]);

  // Natural Language Search Action
  const handlePerformSearch = async (smart: boolean = false) => {
    if (!searchQuery.trim()) {
      fetchHackathons();
      return;
    }

    // If query looks like a natural language prompt, invoke smart-search endpoint
    if (smart || searchQuery.split(' ').length > 2) {
      setIsAiProcessing(true);
      try {
        const res = await fetch('/api/ai/smart-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: searchQuery }),
        });
        const data = await res.json();
        if (data.success && data.filters) {
          const aiFilters = data.filters;
          if (aiFilters.city && aiFilters.city !== 'All') {
            setSelectedCity(aiFilters.city);
          }
          setFilters((prev) => ({
            ...prev,
            city: aiFilters.city || prev.city,
            modes: aiFilters.mode ? [aiFilters.mode] : prev.modes,
            organizerTypes: aiFilters.organizerType ? [aiFilters.organizerType] : prev.organizerTypes,
            technologies: aiFilters.technologies?.length ? aiFilters.technologies : prev.technologies,
            minPrize: aiFilters.minPrize || prev.minPrize,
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

  // Toggle Save / Bookmark
  const handleToggleSave = (hackathonId: string) => {
    setUserProfile((prev) => {
      const exists = prev.savedHackathons.includes(hackathonId);
      const updatedSaved = exists
        ? prev.savedHackathons.filter((id) => id !== hackathonId)
        : [...prev.savedHackathons, hackathonId];
      return { ...prev, savedHackathons: updatedSaved };
    });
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
  const handleCreateTeam = async (newTeam: Partial<TeamListing>) => {
    try {
      const res = await fetch('/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTeam),
      });
      const data = await res.json();
      if (data.success && data.team) {
        setTeams((prev) => [data.team, ...prev]);
        setActiveTab('teams');
      }
    } catch (err) {
      console.error('Error creating team:', err);
    }
  };

  // Join Team handler
  const handleJoinTeam = async (teamId: string, applicant: { name: string; role: string; email: string }) => {
    try {
      const res = await fetch(`/api/teams/${teamId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicant),
      });
      const data = await res.json();
      if (data.success) {
        fetchTeams();
      }
    } catch (err) {
      console.error('Error joining team:', err);
    }
  };

  // Admin: Create Hackathon
  const handleAdminCreateHackathon = async (newHack: Partial<Hackathon>) => {
    try {
      const res = await fetch('/api/hackathons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newHack),
      });
      const data = await res.json();
      if (data.success && data.hackathon) {
        setHackathons((prev) => [data.hackathon, ...prev]);
      }
    } catch (err) {
      console.error('Admin create hackathon error:', err);
    }
  };

  // Admin: Update Hackathon (Verification, etc.)
  const handleAdminUpdateHackathon = async (id: string, updates: Partial<Hackathon>) => {
    try {
      const res = await fetch(`/api/hackathons/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success && data.hackathon) {
        setHackathons((prev) => prev.map((h) => (h.id === id ? data.hackathon : h)));
      }
    } catch (err) {
      console.error('Admin update hackathon error:', err);
    }
  };

  // Admin: Delete Hackathon
  const handleAdminDeleteHackathon = async (id: string) => {
    try {
      const res = await fetch(`/api/hackathons/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setHackathons((prev) => prev.filter((h) => h.id !== id));
      }
    } catch (err) {
      console.error('Admin delete error:', err);
    }
  };

  // Admin: Sync Ingestion Sources
  const handleSyncSources = async () => {
    setIsSyncingSources(true);
    try {
      const res = await fetch('/api/sources/sync', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.sources) {
        setSources(data.sources);
        triggerConfetti();
      }
    } catch (err) {
      console.error('Error syncing sources:', err);
    } finally {
      setIsSyncingSources(false);
    }
  };

  // Mark notification read
  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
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

  const savedHackathonList = hackathons.filter((h) => userProfile.savedHackathons.includes(h.id));

  return (
    <div className="min-h-screen bg-[#030306] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* 1. TOP NAVIGATION BAR */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
        onOpenAIMatcher={() => setIsAIMatcherOpen(true)}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        savedCount={userProfile.savedHackathons.length}
        onSelectEventById={handleSelectEventById}
      />

      {/* 2. MAIN VIEW SWITCHER */}
      <main className="flex-1">
        
        {/* VIEW A: DISCOVER FEED */}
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
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              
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
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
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
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all"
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
                      isSaved={userProfile.savedHackathons.includes(hackathon.id)}
                      onToggleSave={handleToggleSave}
                      onViewDetails={(h) => setSelectedEventForDetail(h)}
                      onFilterByTech={handleFilterByTech}
                    />
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

        {/* VIEW B: TEAM FINDER */}
        {activeTab === 'teams' && (
          <TeamFinderSection
            teams={teams}
            hackathons={hackathons}
            onCreateTeam={handleCreateTeam}
            onJoinTeam={handleJoinTeam}
            preselectedHackathon={preselectedHackathonForTeam}
          />
        )}

        {/* VIEW C: MY DASHBOARD */}
        {activeTab === 'dashboard' && (
          <UserDashboard
            userProfile={userProfile}
            setUserProfile={setUserProfile}
            savedHackathons={savedHackathonList}
            allHackathons={hackathons}
            onToggleSave={handleToggleSave}
            onViewEventDetails={(h) => setSelectedEventForDetail(h)}
          />
        )}

        {/* VIEW D: ADMIN HUB */}
        {activeTab === 'admin' && (
          <AdminHub
            hackathons={hackathons}
            sources={sources}
            onCreateHackathon={handleAdminCreateHackathon}
            onUpdateHackathon={handleAdminUpdateHackathon}
            onDeleteHackathon={handleAdminDeleteHackathon}
            onSyncSources={handleSyncSources}
            isSyncing={isSyncingSources}
          />
        )}

      </main>

      {/* 3. EVENT DETAILS MODAL */}
      <EventDetailModal
        hackathon={selectedEventForDetail}
        isOpen={Boolean(selectedEventForDetail)}
        onClose={() => setSelectedEventForDetail(null)}
        isSaved={selectedEventForDetail ? userProfile.savedHackathons.includes(selectedEventForDetail.id) : false}
        onToggleSave={handleToggleSave}
        onCreateTeamForEvent={(h) => {
          setPreselectedHackathonForTeam(h);
          setActiveTab('teams');
        }}
      />

      {/* 4. AI MATCHER MODAL */}
      <AIMatcherModal
        isOpen={isAIMatcherOpen}
        onClose={() => setIsAIMatcherOpen(false)}
        userProfile={userProfile}
        onViewEventDetails={(h) => setSelectedEventForDetail(h)}
      />

      {/* 5. GLOBAL FOOTER */}
      <Footer
        onSelectCity={setSelectedCity}
        onOpenAIMatcher={() => setIsAIMatcherOpen(true)}
        onNavigateTab={setActiveTab}
      />

    </div>
  );
}
