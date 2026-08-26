import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Bug, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  RefreshCw, 
  Database, 
  Image as ImageIcon, 
  Layers, 
  ShieldCheck, 
  Clock, 
  Flame, 
  Copy, 
  Check, 
  MousePointerClick,
  MapPin,
  Trophy,
  Calendar
} from 'lucide-react';
import { Hackathon } from '../types';
import { HackathonImage } from './HackathonImage';
import { hackathonApi } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/formatters';

interface HackathonDebugModalProps {
  hackathonId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const HackathonDebugModal: React.FC<HackathonDebugModalProps> = ({
  hackathonId,
  isOpen,
  onClose,
}) => {
  const [data, setData] = useState<Hackathon | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clickCount, setClickCount] = useState<number>(0);
  const [simulatingClick, setSimulatingClick] = useState(false);
  const [copiedRaw, setCopiedRaw] = useState(false);
  const [activeTab, setActiveTab] = useState<'diagnostics' | 'raw_db' | 'links_images'>('diagnostics');

  const fetchDebugData = async () => {
    if (!hackathonId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await hackathonApi.getById(hackathonId);
      if (result) {
        setData(result);
        setClickCount(result.clickCount || 0);
      } else {
        setError(`Hackathon with ID or Slug "${hackathonId}" not found in database.`);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch debug data from /api/hackathons/[id]');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && hackathonId) {
      fetchDebugData();
    }
  }, [isOpen, hackathonId]);

  const handleSimulateClick = async () => {
    if (!data) return;
    setSimulatingClick(true);
    try {
      const res = await hackathonApi.recordClick(data.id);
      if (res && res.success) {
        setClickCount(res.clickCount);
        setData((prev) => (prev ? { ...prev, clickCount: res.clickCount } : null));
      }
    } catch (e) {
      console.error('Click simulation failed:', e);
    } finally {
      setSimulatingClick(false);
    }
  };

  const handleCopyRawJson = () => {
    if (!data) return;
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2000);
  };

  if (!isOpen) return null;

  const isUrlValid = (url?: string) => {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        id="admin-hackathon-debug-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          id="admin-hackathon-debug-container"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-slate-900 border border-cyan-500/30 shadow-2xl overflow-hidden font-sans"
        >
          {/* Header */}
          <div className="p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/50 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                <Bug className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Hackathon Inspector & Database Diagnostic</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    ID: {hackathonId}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  End-to-end data integrity verification: Schema, Image Fallbacks, Tracks & Registration URL
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchDebugData}
                disabled={loading}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Reload from API"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 px-5 pt-3 bg-slate-950/80 border-b border-white/10">
            {[
              { id: 'diagnostics', label: 'Integrity Diagnostics', icon: ShieldCheck },
              { id: 'links_images', label: 'Media & URLs Health', icon: ImageIcon },
              { id: 'raw_db', label: 'Raw PostgreSQL JSON', icon: Database },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 border-b-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          <div className="p-5 overflow-y-auto space-y-4 flex-1 text-slate-200 text-xs">
            {loading ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-cyan-400" />
                <p>Querying backend `/api/hackathons/${hackathonId}`...</p>
              </div>
            ) : error ? (
              <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>Diagnostic Error</span>
                </p>
                <p>{error}</p>
              </div>
            ) : data ? (
              <>
                {/* TAB 1: INTEGRITY DIAGNOSTICS */}
                {activeTab === 'diagnostics' && (
                  <div className="space-y-4">
                    {/* Status & Verification Overview */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-xl bg-slate-950 border border-white/5 space-y-1">
                        <span className="text-[10px] uppercase text-slate-400 font-semibold">Title</span>
                        <p className="font-bold text-white truncate">{data.title}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950 border border-white/5 space-y-1">
                        <span className="text-[10px] uppercase text-slate-400 font-semibold">Slug Identifier</span>
                        <p className="font-mono text-cyan-300 font-bold truncate">{data.slug || 'N/A'}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950 border border-white/5 space-y-1">
                        <span className="text-[10px] uppercase text-slate-400 font-semibold">Verification</span>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="font-bold text-emerald-300">{data.verified}</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950 border border-white/5 space-y-1">
                        <span className="text-[10px] uppercase text-slate-400 font-semibold">Lifecycle Status</span>
                        <p className="font-bold text-indigo-300 uppercase">{data.status || 'upcoming'}</p>
                      </div>
                    </div>

                    {/* Registration URL & Live Click Testing */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <MousePointerClick className="w-4 h-4 text-cyan-400" />
                          <span>Registration Link & Telemetry Counter</span>
                        </h4>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                          {clickCount} Verified Outbound Clicks
                        </span>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900 border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-slate-400 text-[10px]">Stored registrationUrl:</p>
                          <a
                            href={data.registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-cyan-300 hover:underline break-all flex items-center gap-1 mt-0.5"
                          >
                            <span>{data.registrationUrl || 'None'}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={handleSimulateClick}
                            disabled={simulatingClick || !data.registrationUrl}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                          >
                            <MousePointerClick className={`w-3.5 h-3.5 ${simulatingClick ? 'animate-spin' : ''}`} />
                            <span>Test Click API</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                        <div className="flex items-center gap-2 p-2 rounded bg-slate-900 border border-white/5">
                          <span className="text-slate-400">URL Format Valid:</span>
                          <span className={isUrlValid(data.registrationUrl) ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {isUrlValid(data.registrationUrl) ? 'YES (Valid URI Schema)' : 'NO (Malformed)'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 p-2 rounded bg-slate-900 border border-white/5">
                          <span className="text-slate-400">Last Verified:</span>
                          <span className="text-slate-200">{formatDateTime(data.lastVerifiedAt || data.verificationDate)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tracks & Problem Statements Integrity */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-purple-400" />
                          <span>Tracks & Problem Statements ({data.tracks?.length || 0} Registered)</span>
                        </h4>
                      </div>

                      {data.tracks && data.tracks.length > 0 ? (
                        <div className="space-y-2">
                          {data.tracks.map((tr, idx) => (
                            <div key={idx} className="p-3 rounded-lg bg-slate-900/90 border border-white/5 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-purple-300 text-xs">Track #{idx + 1}: {tr.name}</span>
                              </div>
                              <p className="text-slate-300 text-xs">{tr.description}</p>
                              {tr.problemStatement && (
                                <p className="text-slate-400 text-[11px] italic bg-slate-950/60 p-2 rounded border border-white/5">
                                  <strong className="text-indigo-300 not-italic">Problem Statement:</strong> {tr.problemStatement}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-500 italic p-3 text-center">No explicit tracks array configured for this hackathon.</p>
                      )}
                    </div>

                    {/* Venue & Coordinates */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                      <h4 className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-cyan-400" />
                        <span>Venue & Geolocation Mapping</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                        <div className="p-2.5 rounded bg-slate-900 border border-white/5">
                          <span className="text-[10px] text-slate-400 block">Venue</span>
                          <span className="font-semibold text-white">{data.venue || data.location}</span>
                        </div>
                        <div className="p-2.5 rounded bg-slate-900 border border-white/5">
                          <span className="text-[10px] text-slate-400 block">Address</span>
                          <span className="font-semibold text-slate-200">{data.address || data.location}</span>
                        </div>
                        <div className="p-2.5 rounded bg-slate-900 border border-white/5">
                          <span className="text-[10px] text-slate-400 block">Coordinates</span>
                          <span className="font-mono text-cyan-300">{data.latitude}, {data.longitude}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: MEDIA & URLS HEALTH */}
                {activeTab === 'links_images' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Logo Inspector */}
                      <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                        <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Square Logo / Thumbnail</h4>
                        <div className="flex items-center gap-3">
                          <HackathonImage
                            src={data.logo}
                            alt={data.title}
                            className="w-16 h-16 rounded-xl object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="text-[10px] text-slate-400 block font-mono">Source URL:</span>
                            <p className="font-mono text-[11px] text-cyan-300 truncate" title={data.logo}>
                              {data.logo || 'Empty'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Poster / Banner Inspector */}
                      <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-2">
                        <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Poster / Banner Asset</h4>
                        <div className="space-y-2">
                          <HackathonImage
                            src={data.posterUrl || data.bannerUrl || data.logo}
                            alt={data.title}
                            className="w-full h-24 rounded-xl object-cover border border-white/15"
                          />
                          <p className="font-mono text-[10px] text-slate-400 truncate">
                            Poster URL: <span className="text-cyan-300">{data.posterUrl || data.bannerUrl || 'Fallback to Logo'}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Organizer & Official Links */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-white/10 space-y-3">
                      <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">External Portals & Social</h4>
                      <div className="space-y-2 text-xs">
                        <div className="p-2.5 rounded bg-slate-900 flex items-center justify-between">
                          <span className="text-slate-400">Official Website:</span>
                          <a href={data.officialWebsite || data.officialUrl} target="_blank" rel="noreferrer" className="text-cyan-300 hover:underline font-mono truncate max-w-md">
                            {data.officialWebsite || data.officialUrl || 'N/A'}
                          </a>
                        </div>
                        <div className="p-2.5 rounded bg-slate-900 flex items-center justify-between">
                          <span className="text-slate-400">Organizer Portal:</span>
                          <a href={data.organizerWebsite} target="_blank" rel="noreferrer" className="text-cyan-300 hover:underline font-mono truncate max-w-md">
                            {data.organizerWebsite || 'N/A'}
                          </a>
                        </div>
                        <div className="p-2.5 rounded bg-slate-900 flex items-center justify-between">
                          <span className="text-slate-400">Discord / Community:</span>
                          <a href={data.discordUrl} target="_blank" rel="noreferrer" className="text-cyan-300 hover:underline font-mono truncate max-w-md">
                            {data.discordUrl || 'N/A'}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: RAW POSTGRESQL JSON */}
                {activeTab === 'raw_db' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-xs">Live Database Record (Synchronized with Backend API)</span>
                      <button
                        onClick={handleCopyRawJson}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedRaw ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedRaw ? 'Copied' : 'Copy JSON'}</span>
                      </button>
                    </div>
                    <pre className="p-4 rounded-xl bg-slate-950 border border-white/10 text-cyan-300 font-mono text-[11px] overflow-x-auto max-h-[50vh] leading-relaxed">
                      {JSON.stringify(data, null, 2)}
                    </pre>
                  </div>
                )}
              </>
            ) : null}
          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-950 border-t border-white/10 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              Admin Debugger • HackSphere Verified Pipeline
            </span>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Close Inspector
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
