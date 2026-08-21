import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Plus, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  XCircle, 
  Trash2, 
  Edit3, 
  Database, 
  Radio, 
  ExternalLink, 
  Check, 
  Sparkles, 
  Layers
} from 'lucide-react';
import { Hackathon, IngestionSource, VerificationStatus } from '../types';
import { formatCurrency, formatDate, triggerConfetti } from '../utils/formatters';

interface AdminHubProps {
  hackathons: Hackathon[];
  sources: IngestionSource[];
  onCreateHackathon: (h: Partial<Hackathon>) => void;
  onUpdateHackathon: (id: string, updates: Partial<Hackathon>) => void;
  onDeleteHackathon: (id: string) => void;
  onSyncSources: () => void;
  isSyncing: boolean;
}

export const AdminHub: React.FC<AdminHubProps> = ({
  hackathons,
  sources,
  onCreateHackathon,
  onUpdateHackathon,
  onDeleteHackathon,
  onSyncSources,
  isSyncing,
}) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'create' | 'sources'>('listings');
  const [filterVerification, setFilterVerification] = useState<string>('All');
  
  // New Hackathon Form
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [organizerType, setOrganizerType] = useState('Company');
  const [city, setCity] = useState('Bengaluru');
  const [mode, setMode] = useState('Offline');
  const [prizePool, setPrizePool] = useState(500000);
  const [startDate, setStartDate] = useState('2026-05-15');
  const [deadline, setDeadline] = useState('2026-05-01T23:59:59Z');
  const [techString, setTechString] = useState('AI/ML, Python, React');
  const [registrationUrl, setRegistrationUrl] = useState('https://devfolio.co');
  const [description, setDescription] = useState('');
  const [verifiedStatus, setVerifiedStatus] = useState<VerificationStatus>('Verified');

  const filteredHackathons = hackathons.filter((h) => {
    if (filterVerification === 'All') return true;
    return h.verified === filterVerification;
  });

  const verifiedCount = hackathons.filter((h) => h.verified === 'Verified').length;
  const totalPrizeSum = hackathons.reduce((acc, h) => acc + h.prizePool, 0);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateHackathon({
      title,
      organizer,
      organizerType: organizerType as any,
      city,
      mode: mode as any,
      prizePool: Number(prizePool),
      startDate,
      endDate: startDate,
      registrationDeadline: deadline,
      technologies: techString.split(',').map((s) => s.trim()).filter(Boolean),
      categories: ['Innovation', 'Software'],
      registrationUrl,
      description,
      verified: verifiedStatus,
      verificationDate: new Date().toISOString(),
      source: 'Admin Verified Direct Feed',
      logo: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150&auto=format&fit=crop&q=80',
      location: `${city}, India`,
      latitude: 12.9716,
      longitude: 77.5946,
      teamMin: 2,
      teamMax: 4,
      eligibility: 'College students & Developers',
      prizeBreakdown: [{ position: '1st Place Winner', amount: formatCurrency(Number(prizePool)) }],
      rules: ['All code must be written during the event.', 'Respect code of conduct.'],
      schedule: [{ time: 'Day 1 09:00 AM', title: 'Opening Keynote', description: 'Kickoff', type: 'Opening' }],
    });

    triggerConfetti();
    setActiveTab('listings');
    setTitle('');
    setDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Admin Summary Banner */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Curation & Ingestion Hub</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Event Verification & Feed Operations</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Audit scraped ingestion feeds, verify organizer authenticity, and publish official hackathons.
          </p>
        </div>

        <button
          onClick={onSyncSources}
          disabled={isSyncing}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Ingesting External Feeds...' : 'Sync Ingestion Feeds'}</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
          <p className="text-[11px] text-slate-400 font-bold uppercase">Total Listings</p>
          <p className="text-2xl font-black text-white mt-1">{hackathons.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
          <p className="text-[11px] text-emerald-400 font-bold uppercase">Verified Portals</p>
          <p className="text-2xl font-black text-emerald-300 mt-1">{verifiedCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
          <p className="text-[11px] text-amber-400 font-bold uppercase">Total Prize Pool</p>
          <p className="text-2xl font-black text-amber-300 mt-1">{formatCurrency(totalPrizeSum)}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10">
          <p className="text-[11px] text-cyan-400 font-bold uppercase">Live Ingestion Feeds</p>
          <p className="text-2xl font-black text-cyan-300 mt-1">{sources.length}</p>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'listings'
              ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          All Listings ({hackathons.length})
        </button>

        <button
          onClick={() => setActiveTab('create')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'create'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Publish New Event</span>
        </button>

        <button
          onClick={() => setActiveTab('sources')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'sources'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Scraping Feeds & Connectors</span>
        </button>
      </div>

      {/* TAB 1: LISTINGS & VERIFICATION CONTROLS */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Filter Status:</span>
              {['All', 'Verified', 'Pending', 'Unverified'].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterVerification(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    filterVerification === st
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'bg-slate-900 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/10 rounded-2xl bg-slate-900/80 border border-white/10 overflow-hidden text-xs">
            {filteredHackathons.map((h) => (
              <div key={h.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                <div className="flex items-start gap-3.5">
                  <img src={h.logo} alt={h.title} className="w-10 h-10 rounded-xl object-cover border border-white/10 shrink-0 bg-slate-800" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-white text-sm">{h.title}</h4>
                      <span className="text-[10px] px-2 py-0.2 rounded-full bg-white/10 text-slate-300 font-semibold">
                        {h.mode}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      {h.organizer} • {h.city} • Prize: {formatCurrency(h.prizePool, h.currency)} • Source: {h.source}
                    </p>
                  </div>
                </div>

                {/* Status Switcher & Actions */}
                <div className="flex items-center gap-3 self-end md:self-center">
                  <select
                    value={h.verified}
                    onChange={(e) =>
                      onUpdateHackathon(h.id, {
                        verified: e.target.value as VerificationStatus,
                        verificationDate: new Date().toISOString(),
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg font-semibold text-xs border focus:outline-none cursor-pointer ${
                      h.verified === 'Verified'
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                        : h.verified === 'Pending'
                        ? 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                        : 'bg-rose-950/60 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    <option value="Verified" className="bg-slate-900 text-emerald-300">🟢 Verified</option>
                    <option value="Pending" className="bg-slate-900 text-amber-300">🟡 Pending Review</option>
                    <option value="Unverified" className="bg-slate-900 text-rose-300">🔴 Unverified</option>
                  </select>

                  <button
                    onClick={() => onDeleteHackathon(h.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition-colors"
                    title="Delete event"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CREATE NEW EVENT */}
      {activeTab === 'create' && (
        <form onSubmit={handleCreateSubmit} className="max-w-2xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 rounded-3xl space-y-4 text-xs text-slate-200">
          <h3 className="text-base font-bold text-white mb-2">Publish New Hackathon Listing</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Event Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Smart Bangalore Hackathon 2026"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Organizer Name</label>
              <input
                type="text"
                required
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="e.g. MeitY & Govt of Karnataka"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Organizer Type</label>
              <select
                value={organizerType}
                onChange={(e) => setOrganizerType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              >
                <option value="Government">Government</option>
                <option value="Company">Company</option>
                <option value="University">University</option>
                <option value="College">College</option>
                <option value="Startup">Startup</option>
                <option value="Community">Community</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              >
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Prize Pool (₹ INR)</label>
              <input
                type="number"
                value={prizePool}
                onChange={(e) => setPrizePool(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Registration Deadline (ISO)</label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Official Registration Portal URL</label>
            <input
              type="url"
              required
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Technologies (Comma separated)</label>
            <input
              type="text"
              value={techString}
              onChange={(e) => setTechString(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Description & Problem Tracks</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 cursor-pointer"
          >
            Publish Verified Hackathon
          </button>
        </form>
      )}

      {/* TAB 3: DATA INGESTION FEEDS & SCRAPERS */}
      {activeTab === 'sources' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Aggregator Connectors & Ingestion Pipeline</h3>
              <p className="text-xs text-slate-400 mt-0.5">Automated synchronization with national portals and developer communities.</p>
            </div>
            <button
              onClick={onSyncSources}
              disabled={isSyncing}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Poll All Feeds</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sources.map((src) => (
              <div key={src.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white">{src.name}</h4>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {src.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate">{src.url}</p>
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-300">
                  <span>Synced: {src.itemsSynced} events</span>
                  <span className="text-slate-400">Freq: {src.frequency}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
