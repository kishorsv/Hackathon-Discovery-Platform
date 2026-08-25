import React, { useState, useEffect } from 'react';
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
  Layers,
  FileSpreadsheet,
  Download,
  Upload,
  BarChart3,
  Users,
  Flag,
  Calendar,
  IndianRupee,
  MapPin,
  Activity,
  Cpu,
  Server
} from 'lucide-react';
import { Hackathon, IngestionSource, VerificationStatus } from '../types';
import { formatCurrency, formatDate, triggerConfetti } from '../utils/formatters';
import { adminApi } from '../services/api';

interface AdminHubProps {
  hackathons: Hackathon[];
  sources: IngestionSource[];
  onCreateHackathon: (h: Partial<Hackathon>) => void;
  onUpdateHackathon: (id: string, updates: Partial<Hackathon>) => void;
  onDeleteHackathon: (id: string) => void;
  onSyncSources: () => void;
  isSyncing: boolean;
  currentUser?: any;
}

export const AdminHub: React.FC<AdminHubProps> = ({
  hackathons,
  sources,
  onCreateHackathon,
  onUpdateHackathon,
  onDeleteHackathon,
  onSyncSources,
  isSyncing,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'analytics' | 'system' | 'create' | 'import' | 'users' | 'reports'>('listings');
  const [filterVerification, setFilterVerification] = useState<string>('All');
  
  // Analytics state
  const [analytics, setAnalytics] = useState<any>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // System diagnostics state
  const [systemDiagnostics, setSystemDiagnostics] = useState<any>(null);
  const [loadingDiagnostics, setLoadingDiagnostics] = useState(false);

  // Users state
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Reports state
  const [reports, setReports] = useState<any[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // CSV Import State
  const [csvText, setCsvText] = useState('');
  const [importStatus, setImportStatus] = useState<any>(null);
  const [isImporting, setIsImporting] = useState(false);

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

  useEffect(() => {
    if (activeTab === 'analytics') {
      fetchAnalytics();
    } else if (activeTab === 'system') {
      fetchSystemDiagnostics();
    } else if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'reports') {
      fetchReports();
    }
  }, [activeTab]);

  const fetchSystemDiagnostics = async () => {
    setLoadingDiagnostics(true);
    try {
      const data = await adminApi.getSystem();
      setSystemDiagnostics(data);
    } catch (err) {
      console.error('Diagnostics fetch error:', err);
    } finally {
      setLoadingDiagnostics(false);
    }
  };

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const data = await adminApi.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Analytics fetch error:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await adminApi.getUsers();
      setAdminUsers(data);
    } catch (err) {
      console.error('Users fetch error:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const data = await adminApi.getReports();
      setReports(data);
    } catch (err) {
      console.error('Reports fetch error:', err);
    } finally {
      setLoadingReports(false);
    }
  };

  const handleCsvImport = async () => {
    if (!csvText.trim()) return;
    setIsImporting(true);
    setImportStatus(null);
    try {
      const res = await adminApi.importCsv(csvText);
      setImportStatus({
        success: true,
        message: res.message,
        details: res.data,
      });
      triggerConfetti();
      onSyncSources();
    } catch (err: any) {
      setImportStatus({
        success: false,
        message: err.message || 'CSV Import failed. Check format.',
      });
    } finally {
      setIsImporting(false);
    }
  };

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

  const filteredHackathons = hackathons.filter((h) => {
    if (filterVerification === 'All') return true;
    return h.verified === filterVerification;
  });

  const verifiedCount = hackathons.filter((h) => h.verified === 'Verified').length;
  const totalPrizeSum = hackathons.reduce((acc, h) => acc + h.prizePool, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Admin Summary Banner */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Curation & Ingestion Hub</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Event Operations & Verification Engine</h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Audit scraped ingestion feeds, verify organizer authenticity, manage database records, and monitor platform health.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <a
            href={adminApi.getExportCsvUrl()}
            download
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-2 transition-all border border-white/10 shadow"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export CSV</span>
          </a>

          <button
            onClick={onSyncSources}
            disabled={isSyncing}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Ingesting External Feeds...' : 'Sync Ingestion Feeds'}</span>
          </button>
        </div>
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
          <p className="text-[11px] text-cyan-400 font-bold uppercase">Active Ingestion Sources</p>
          <p className="text-2xl font-black text-cyan-300 mt-1">{sources.length}</p>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('listings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'listings'
              ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          All Listings ({hackathons.length})
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'analytics'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Real-time Analytics</span>
        </button>

        <button
          id="admin-system-diagnostics-tab-btn"
          onClick={() => setActiveTab('system')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'system'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>System & Health Diagnostics</span>
        </button>

        <button
          onClick={() => setActiveTab('create')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'create'
              ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Publish Event</span>
        </button>

        <button
          onClick={() => setActiveTab('import')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'import'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          <span>Bulk CSV Import</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'users'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Directory</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            activeTab === 'reports'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Moderation & Reports</span>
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
                      {h.organizer} • {h.city} • Prize: {formatCurrency(h.prizePool, h.currency)} • Clicks: {h.clickCount || 0}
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

      {/* TAB 2: REAL-TIME ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          {loadingAnalytics ? (
            <div className="p-12 text-center text-slate-400 animate-pulse">Calculating database metrics...</div>
          ) : analytics ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                  <p className="text-xs text-slate-400 font-bold uppercase">Total Registered Users</p>
                  <p className="text-3xl font-black text-white mt-1">{analytics.totalUsers}</p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                  <p className="text-xs text-emerald-400 font-bold uppercase">Saved Bookmarks</p>
                  <p className="text-3xl font-black text-emerald-300 mt-1">{analytics.savedHackathonsCount}</p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                  <p className="text-xs text-cyan-400 font-bold uppercase">Active Team Listings</p>
                  <p className="text-3xl font-black text-cyan-300 mt-1">{analytics.activeTeamsCount}</p>
                </div>
                <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                  <p className="text-xs text-purple-400 font-bold uppercase">AI Match Invocations</p>
                  <p className="text-3xl font-black text-purple-300 mt-1">{analytics.aiInvocationsCount}</p>
                </div>
              </div>

              {/* City Breakdown Breakdown Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <span>Regional Event Distribution</span>
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(analytics.cityBreakdown || {}).map(([city, count]: any) => (
                      <div key={city} className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{city}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-cyan-500 rounded-full"
                              style={{ width: `${Math.min(100, (count / (analytics.totalHackathons || 1)) * 100)}%` }}
                            />
                          </div>
                          <span className="font-bold text-white w-6 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 space-y-4">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span>Top In-Demand Technology Tracks</span>
                  </h4>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {Object.entries(analytics.technologyBreakdown || {}).map(([tech, count]: any) => (
                      <div key={tech} className="flex items-center justify-between text-xs">
                        <span className="text-slate-300">{tech}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 h-2 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-indigo-500 rounded-full"
                              style={{ width: `${Math.min(100, (count / 10) * 100)}%` }}
                            />
                          </div>
                          <span className="font-bold text-white w-6 text-right">{count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* TAB: SYSTEM & HEALTH DIAGNOSTICS */}
      {activeTab === 'system' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                <span>PostgreSQL & Core Infrastructure Health</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time connection states, memory usage, latency checks, and database record metrics.
              </p>
            </div>

            <button
              onClick={fetchSystemDiagnostics}
              disabled={loadingDiagnostics}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-emerald-600/20"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingDiagnostics ? 'animate-spin' : ''}`} />
              <span>{loadingDiagnostics ? 'Running Check...' : 'Run Diagnostics'}</span>
            </button>
          </div>

          {loadingDiagnostics ? (
            <div className="p-12 text-center text-slate-400 rounded-3xl bg-slate-900/80 border border-white/10">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-emerald-400 mb-2" />
              <p className="text-xs">Probing database query latency and server health...</p>
            </div>
          ) : systemDiagnostics ? (
            <div className="space-y-6">
              {/* Overall Status Box */}
              <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-white">System Status:</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-xs border border-emerald-500/40">
                        {systemDiagnostics.systemStatus || 'HEALTHY & ONLINE'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Server Uptime: <span className="text-slate-200 font-mono font-bold">{systemDiagnostics.uptime || 'Active'}</span> • Probe Timestamp: {new Date(systemDiagnostics.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                {systemDiagnostics.memory && (
                  <div className="flex items-center gap-3 text-xs bg-slate-950/60 p-3 rounded-2xl border border-white/5 font-mono">
                    <div>
                      <span className="text-slate-500 block text-[10px]">HEAP USED</span>
                      <span className="text-emerald-300 font-bold">{systemDiagnostics.memory.heapUsedMB} MB</span>
                    </div>
                    <div className="w-px h-6 bg-white/10" />
                    <div>
                      <span className="text-slate-500 block text-[10px]">TOTAL HEAP</span>
                      <span className="text-slate-300 font-bold">{systemDiagnostics.memory.heapTotalMB} MB</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Subsystem Components Health */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Subsystems & Core Microservices</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(systemDiagnostics.components || []).map((comp: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${comp.status === 'ONLINE' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                          <h5 className="text-xs font-bold text-white">{comp.name}</h5>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{comp.details}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${comp.status === 'ONLINE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                          {comp.status}
                        </span>
                        <p className="text-[10px] text-slate-500 font-mono mt-1">{comp.latencyMs}ms latency</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Database Metrics Grid */}
              {systemDiagnostics.metrics && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Database Record Counts</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
                      <p className="text-[10px] text-slate-400 uppercase font-bold">Hackathons</p>
                      <p className="text-xl font-bold text-white mt-1">{systemDiagnostics.metrics.totalHackathons}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
                      <p className="text-[10px] text-purple-400 uppercase font-bold">Registered Users</p>
                      <p className="text-xl font-bold text-purple-300 mt-1">{systemDiagnostics.metrics.totalUsers}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
                      <p className="text-[10px] text-cyan-400 uppercase font-bold">Active Teams</p>
                      <p className="text-xl font-bold text-cyan-300 mt-1">{systemDiagnostics.metrics.totalTeams}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
                      <p className="text-[10px] text-amber-400 uppercase font-bold">Chat Messages</p>
                      <p className="text-xl font-bold text-amber-300 mt-1">{systemDiagnostics.metrics.totalChatMessages}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 rounded-3xl bg-slate-900/80 border border-white/10">
              Click "Run Diagnostics" to verify all database and API connections.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CREATE NEW EVENT */}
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
                <option value="Company">Company</option>
                <option value="Government">Government</option>
                <option value="College">College</option>
                <option value="University">University</option>
                <option value="Startup">Startup</option>
                <option value="Community">Community</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">City Hub</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Prize Pool (INR)</label>
              <input
                type="number"
                required
                value={prizePool}
                onChange={(e) => setPrizePool(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Event Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Registration Deadline</label>
              <input
                type="datetime-local"
                required
                value={deadline.substring(0, 16)}
                onChange={(e) => setDeadline(new Date(e.target.value).toISOString())}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Registration URL</label>
            <input
              type="url"
              required
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              placeholder="https://official-portal.com/register"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Technologies (comma separated)</label>
            <input
              type="text"
              value={techString}
              onChange={(e) => setTechString(e.target.value)}
              placeholder="AI/ML, Web Development, Cloud, Rust"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Event Description</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed description of hackathon tracks, mentors, prizes, and venue details..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/20 transition-all mt-4"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Publish to HackSphere Global Feed</span>
          </button>
        </form>
      )}

      {/* TAB 4: BULK CSV IMPORT */}
      {activeTab === 'import' && (
        <div className="max-w-3xl bg-slate-900/80 border border-white/10 p-6 sm:p-8 rounded-3xl space-y-6 text-xs text-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>Bulk CSV Hackathon Importer</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Paste RFC 4180 CSV rows to parse, deduplicate, and ingest multiple hackathons in bulk.
              </p>
            </div>
            <button
              onClick={() => {
                setCsvText(`title,organizer,organizerType,city,mode,startDate,endDate,registrationDeadline,prizePool,eligibility,registrationUrl\n"NextGen Autonomous Hackathon","Govt Innovation Lab","Government","Bengaluru","Offline","2026-06-10","2026-06-12","2026-06-01T23:59:59Z",750000,"College students","https://devfolio.co/nextgen"\n"FinTech Cloud Shield 2026","HDFC Bank","Company","Mumbai","Hybrid","2026-07-01","2026-07-03","2026-06-20T23:59:59Z",1200000,"Open to all","https://unstop.com/fintech"`);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] border border-white/10"
            >
              Load Sample CSV Template
            </button>
          </div>

          <div>
            <textarea
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={`title,organizer,organizerType,city,mode,startDate,endDate,registrationDeadline,prizePool,eligibility,registrationUrl\n"My Hackathon","Tech Org","Company","Bengaluru","Offline","2026-06-01","2026-06-02","2026-05-25T23:59:59Z",500000,"Open to all","https://devfolio.co/myhack"`}
              className="w-full p-4 rounded-2xl bg-slate-950 border border-white/10 font-mono text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
            />
          </div>

          {importStatus && (
            <div
              className={`p-4 rounded-2xl text-xs flex items-start gap-3 ${
                importStatus.success
                  ? 'bg-emerald-950/50 border border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/50 border border-rose-500/30 text-rose-300'
              }`}
            >
              {importStatus.success ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
              <div>
                <p className="font-bold">{importStatus.message}</p>
                {importStatus.details && (
                  <p className="text-[11px] mt-1 text-slate-300">
                    Inserted: {importStatus.details.insertedCount} | Skipped Duplicates: {importStatus.details.skippedDuplicates}
                  </p>
                )}
              </div>
            </div>
          )}

          <button
            onClick={handleCsvImport}
            disabled={isImporting || !csvText.trim()}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-emerald-600/20"
          >
            <Upload className="w-4 h-4" />
            <span>{isImporting ? 'Processing & Validating CSV...' : 'Ingest & Verify CSV Rows'}</span>
          </button>
        </div>
      )}

      {/* TAB 5: USER DIRECTORY */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <span>Registered Users & Platform Credentials</span>
            </h3>
            <span className="text-xs text-slate-400">{adminUsers.length} total active profiles</span>
          </div>

          <div className="divide-y divide-white/10 rounded-2xl bg-slate-900/80 border border-white/10 overflow-hidden text-xs">
            {adminUsers.map((u) => (
              <div key={u.id} className="p-4 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white uppercase text-sm">
                    {u.name[0]}
                  </div>
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-2">
                      {u.name}
                      <span className="px-2 py-0.2 rounded-full text-[10px] bg-white/10 text-slate-300 font-semibold">
                        {u.role}
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-400">{u.email} • {u.college || u.city || 'India'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap max-w-xs justify-end">
                  {(u.skills || []).slice(0, 3).map((s: string) => (
                    <span key={s} className="px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-300 text-[10px]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: REPORTS & MODERATION */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Flag className="w-4 h-4 text-rose-400" />
              <span>Community Reports & Moderation Queue</span>
            </h3>
            <span className="text-xs text-slate-400">{reports.length} reports logged</span>
          </div>

          {reports.length === 0 ? (
            <div className="p-12 text-center text-slate-400 rounded-2xl bg-slate-900/80 border border-white/10">
              No pending abuse or safety reports. All listings clear.
            </div>
          ) : (
            <div className="divide-y divide-white/10 rounded-2xl bg-slate-900/80 border border-white/10 overflow-hidden text-xs">
              {reports.map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors">
                  <div>
                    <h4 className="font-bold text-white">{r.reason}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Hackathon ID: {r.hackathonId} • {r.description || 'No additional description'}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-semibold text-xs border border-amber-500/30">
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
