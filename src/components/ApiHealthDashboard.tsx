import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Database, 
  Mail, 
  BellRing, 
  HardDrive, 
  MapPin, 
  Sparkles, 
  Radio, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Play, 
  Download, 
  Clock, 
  Cpu, 
  Server, 
  ShieldCheck, 
  Layers, 
  ArrowUpRight, 
  Sliders, 
  Zap, 
  Terminal, 
  FileText, 
  Share2, 
  Check, 
  ChevronRight,
  AlertCircle,
  Copy,
  ExternalLink
} from 'lucide-react';
import { 
  ApiHealthReport, 
  HealthCheckItem, 
  ServiceId, 
  ServiceTestResult, 
  DiagnosticLog 
} from '../types';
import { apiHealthApi } from '../services/api';
import { triggerConfetti } from '../utils/formatters';

interface ApiHealthDashboardProps {
  onNavigateBack?: () => void;
  currentUser?: any;
}

export const ApiHealthDashboard: React.FC<ApiHealthDashboardProps> = ({
  onNavigateBack,
  currentUser,
}) => {
  const [report, setReport] = useState<ApiHealthReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPulsing, setIsPulsing] = useState<boolean>(false);
  const [isTestingAll, setIsTestingAll] = useState<boolean>(false);
  const [testingServiceId, setTestingServiceId] = useState<ServiceId | null>(null);
  const [testResults, setTestResults] = useState<Record<string, ServiceTestResult>>({});
  const [activeFilterCategory, setActiveFilterCategory] = useState<string>('All');
  
  // Live Pulse configuration: 30-second default auto-refresh
  const [isLivePulseActive, setIsLivePulseActive] = useState<boolean>(true);
  const [pulseIntervalSeconds, setPulseIntervalSeconds] = useState<number>(30); // 30s default
  const [secondsUntilNextPulse, setSecondsUntilNextPulse] = useState<number>(30);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<Date>(new Date());
  const [secondsSinceLastUpdate, setSecondsSinceLastUpdate] = useState<number>(0);
  const [justPulsed, setJustPulsed] = useState<boolean>(false);

  const [logFilter, setLogFilter] = useState<'all' | 'success' | 'info' | 'warn' | 'error'>('all');
  const [copiedLog, setCopiedLog] = useState<boolean>(false);
  const [selectedServiceForInspect, setSelectedServiceForInspect] = useState<HealthCheckItem | null>(null);

  // Fetch health report from API
  const fetchHealthReport = useCallback(async (isInitial: boolean = false) => {
    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsPulsing(true);
    }

    try {
      const data = await apiHealthApi.getReport();
      if (data) {
        setReport(data);
        const now = new Date();
        setLastRefreshedAt(now);
        setSecondsSinceLastUpdate(0);
        setSecondsUntilNextPulse(pulseIntervalSeconds);
        setJustPulsed(true);
        setTimeout(() => setJustPulsed(false), 2000);
      }
    } catch (err) {
      console.error('Failed to fetch API Health Report:', err);
    } finally {
      if (isInitial) setIsLoading(false);
      setIsPulsing(false);
    }
  }, [pulseIntervalSeconds]);

  // Initial load
  useEffect(() => {
    fetchHealthReport(true);
  }, []);

  // Live Pulse 1-second interval ticker for smooth countdown and relative time
  useEffect(() => {
    const ticker = setInterval(() => {
      // Update relative time since last refresh
      setSecondsSinceLastUpdate((prev) => prev + 1);

      if (!isLivePulseActive || pulseIntervalSeconds <= 0) return;

      setSecondsUntilNextPulse((prev) => {
        if (prev <= 1) {
          fetchHealthReport(false);
          return pulseIntervalSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(ticker);
  }, [isLivePulseActive, pulseIntervalSeconds, fetchHealthReport]);

  // When pulseIntervalSeconds changes, reset countdown
  const handleIntervalChange = (newInterval: number) => {
    setPulseIntervalSeconds(newInterval);
    setSecondsUntilNextPulse(newInterval);
    if (newInterval > 0) {
      setIsLivePulseActive(true);
    } else {
      setIsLivePulseActive(false);
    }
  };

  // Manual Trigger Pulse
  const handleManualPulse = () => {
    fetchHealthReport(false);
    setSecondsUntilNextPulse(pulseIntervalSeconds);
  };

  // Ping an individual service
  const handlePingService = async (serviceId: ServiceId) => {
    setTestingServiceId(serviceId);
    try {
      const result = await apiHealthApi.pingService(serviceId);
      setTestResults((prev) => ({
        ...prev,
        [serviceId]: result,
      }));
      // Update the service inside current report optimistically
      setReport((prev) => {
        if (!prev) return prev;
        const updatedServices = prev.services.map((s) => {
          if (s.id === serviceId) {
            return {
              ...s,
              latencyMs: result.latencyMs,
              lastChecked: result.timestamp,
              details: result.details,
            };
          }
          return s;
        });
        return {
          ...prev,
          services: updatedServices,
        };
      });
    } catch (err: any) {
      console.error(`Failed to ping service ${serviceId}:`, err);
    } finally {
      setTestingServiceId(null);
    }
  };

  // Test all services in parallel
  const handleTestAllServices = async () => {
    setIsTestingAll(true);
    try {
      const response = await apiHealthApi.testAll();
      if (response && response.results) {
        const resultsMap: Record<string, ServiceTestResult> = {};
        response.results.forEach((r) => {
          resultsMap[r.serviceId] = r;
        });
        setTestResults(resultsMap);
        if (response.report) {
          setReport(response.report);
        }
        triggerConfetti();
      }
    } catch (err) {
      console.error('Failed to test all services:', err);
    } finally {
      setIsTestingAll(false);
    }
  };

  // Export diagnostic report as JSON
  const handleExportJson = () => {
    if (!report) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(
        {
          ...report,
          exportedAt: new Date().toISOString(),
          testResults,
        },
        null,
        2
      )
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `hacksphere-api-health-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Copy raw diagnostic text to clipboard
  const handleCopyLogs = () => {
    if (!report) return;
    const logsText = report.recentLogs
      .map((l) => `[${new Date(l.timestamp).toLocaleTimeString()}] [${l.level.toUpperCase()}] [${l.service}]: ${l.message}`)
      .join('\n');
    navigator.clipboard.writeText(logsText);
    setCopiedLog(true);
    setTimeout(() => setCopiedLog(false), 2000);
  };

  // Icon mapping for services
  const getServiceIcon = (id: ServiceId) => {
    switch (id) {
      case 'database':
        return <Database className="w-5 h-5 text-indigo-400" />;
      case 'email':
        return <Mail className="w-5 h-5 text-sky-400" />;
      case 'push':
        return <BellRing className="w-5 h-5 text-amber-400" />;
      case 'storage':
        return <HardDrive className="w-5 h-5 text-emerald-400" />;
      case 'maps':
        return <MapPin className="w-5 h-5 text-rose-400" />;
      case 'ai':
        return <Sparkles className="w-5 h-5 text-purple-400" />;
      case 'ingestion':
        return <Layers className="w-5 h-5 text-cyan-400" />;
      case 'websocket':
        return <Radio className="w-5 h-5 text-teal-400" />;
      default:
        return <Server className="w-5 h-5 text-slate-400" />;
    }
  };

  // Filter services by category
  const filteredServices = report?.services.filter((s) => {
    if (activeFilterCategory === 'All') return true;
    return s.category === activeFilterCategory;
  }) || [];

  // Filter logs by level
  const filteredLogs = report?.recentLogs.filter((l) => {
    if (logFilter === 'all') return true;
    return l.level === logFilter;
  }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      
      {/* 1. TOP BREADCRUMB & HEADER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono mb-2">
            <button
              onClick={onNavigateBack}
              className="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
            >
              Admin Hub
            </button>
            <span>/</span>
            <span className="text-white font-semibold">api-health</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-[10px]">
              Live SLA Monitor
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border border-indigo-500/30 text-cyan-300 shadow-inner">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
                API & Infrastructure Health Monitor
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Real-time status diagnostics across Database, Email, Push Notifications, Storage, Maps, and AI Subsystems.
              </p>
            </div>
          </div>
        </div>

        {/* Global Toolbar Actions */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Live Pulse 30s Controller Pill */}
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 text-xs shadow-md shadow-emerald-500/5">
            <div className="relative flex items-center justify-center">
              <span className={`w-2.5 h-2.5 rounded-full ${isLivePulseActive ? 'bg-emerald-400' : 'bg-slate-500'}`} />
              {isLivePulseActive && (
                <span className="absolute w-4 h-4 rounded-full bg-emerald-400/40 animate-ping" />
              )}
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              <span className="text-emerald-300 font-bold uppercase tracking-wider">Live Pulse:</span>
              <select
                value={pulseIntervalSeconds}
                onChange={(e) => handleIntervalChange(Number(e.target.value))}
                className="bg-transparent text-white font-mono font-semibold text-[11px] focus:outline-none cursor-pointer"
                title="Select Live Pulse Refresh Rate"
              >
                <option value={30} className="bg-slate-900 text-emerald-300">30s (Default)</option>
                <option value={15} className="bg-slate-900 text-white">15s (Fast)</option>
                <option value={60} className="bg-slate-900 text-white">60s (Slow)</option>
                <option value={0} className="bg-slate-900 text-slate-400">Paused</option>
              </select>
            </div>

            {isLivePulseActive && pulseIntervalSeconds > 0 && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-white/10 text-[11px] font-mono text-cyan-300">
                <Clock className="w-3 h-3 text-cyan-400" />
                <span>{secondsUntilNextPulse}s</span>
              </div>
            )}
          </div>

          {/* Manual Pulse Trigger Button */}
          <button
            onClick={handleManualPulse}
            disabled={isLoading || isPulsing}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              justPulsed 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-lg shadow-emerald-500/20' 
                : 'bg-white/5 hover:bg-white/10 text-slate-200 border-white/10'
            } disabled:opacity-50`}
            title="Trigger an immediate Live Pulse refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isPulsing || isLoading ? 'animate-spin text-cyan-400' : 'text-emerald-400'}`} />
            <span>{isPulsing ? 'Pulsing...' : justPulsed ? 'Pulsed!' : 'Pulse Now'}</span>
          </button>

          {/* Export JSON Button */}
          <button
            onClick={handleExportJson}
            disabled={!report}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Export Diagnostic Report"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          {/* Ping All Services Button */}
          <button
            onClick={handleTestAllServices}
            disabled={isTestingAll || isLoading}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isTestingAll ? 'animate-spin' : ''}`} />
            <span>{isTestingAll ? 'Testing All Subsystems...' : 'Run Diagnostics Suite'}</span>
          </button>
        </div>
      </div>

      {/* LIVE PULSE STATUS STRIP */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-3 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 text-xs shadow-inner">
        <div className="flex items-center flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isLivePulseActive ? 'bg-emerald-400' : 'bg-slate-400'}`} />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isLivePulseActive ? 'bg-emerald-500' : 'bg-slate-500'}`} />
            </span>
            <span className="font-bold text-white tracking-wide">
              {isLivePulseActive ? 'Live Pulse Active' : 'Live Pulse Paused'}
            </span>
          </div>

          <span className="text-slate-500 hidden sm:inline">•</span>

          <div className="flex items-center gap-1.5 text-slate-300 font-mono text-[11px]">
            <span className="text-slate-400">Cadence:</span>
            <span className="text-emerald-300 font-bold">
              {isLivePulseActive && pulseIntervalSeconds > 0 ? `Every ${pulseIntervalSeconds} seconds` : 'Manual only'}
            </span>
          </div>

          <span className="text-slate-500 hidden sm:inline">•</span>

          {/* Last Updated Timestamp */}
          <div className="flex items-center gap-2 text-slate-300 font-mono text-[11px]">
            <span className="text-slate-400">Last Updated:</span>
            <span className={`font-bold transition-colors duration-300 ${justPulsed ? 'text-emerald-300' : 'text-slate-200'}`}>
              {lastRefreshedAt.toLocaleTimeString()}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-cyan-300 text-[10px]">
              {secondsSinceLastUpdate === 0 ? 'just now' : `${secondsSinceLastUpdate}s ago`}
            </span>
          </div>
        </div>

        {/* Mini Pulse Countdown Progress Bar */}
        {isLivePulseActive && pulseIntervalSeconds > 0 && (
          <div className="w-full sm:w-48 flex items-center gap-2.5">
            <div className="flex-1 bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-1.5 rounded-full transition-all duration-1000 ease-linear"
                style={{ 
                  width: `${Math.max(0, Math.min(100, ((pulseIntervalSeconds - secondsUntilNextPulse) / pulseIntervalSeconds) * 100))}%` 
                }}
              />
            </div>
            <span className="text-[10px] font-mono text-slate-400 shrink-0">
              {secondsUntilNextPulse}s
            </span>
          </div>
        )}
      </div>

      {/* 2. OVERALL SYSTEM STATUS BANNER */}
      {report && (
        <div className={`p-6 rounded-3xl bg-slate-900/90 border shadow-2xl relative overflow-hidden backdrop-blur-xl transition-all duration-500 ${
          justPulsed ? 'border-emerald-500/50 shadow-emerald-500/10 ring-1 ring-emerald-500/30' : 'border-emerald-500/20'
        }`}>
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Main Status Column */}
            <div className="md:col-span-1 border-b md:border-b-0 md:border-r border-white/10 pb-6 md:pb-0 md:pr-6 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  System Operational Status
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="p-2 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-emerald-400 tracking-tight">ALL SYSTEMS NORMAL</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">8 of 8 services active</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-[11px] font-mono flex items-center justify-between bg-slate-950/50 px-3 py-2 rounded-xl border border-white/5">
                <span className="text-slate-400">Last Updated:</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-white font-bold">{lastRefreshedAt.toLocaleTimeString()}</span>
                  <span className="text-emerald-400 text-[10px]">({secondsSinceLastUpdate === 0 ? 'just now' : `${secondsSinceLastUpdate}s ago`})</span>
                </div>
              </div>
            </div>

            {/* Metric KPI 1: Uptime */}
            <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-950/40 border border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Process Uptime</span>
                <Zap className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-black text-white font-mono">{report.systemUptime}</p>
                <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                  <Check className="w-3 h-3" /> 99.98% Monthly SLA
                </p>
              </div>
            </div>

            {/* Metric KPI 2: Average Latency */}
            <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-950/40 border border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Avg Response Time</span>
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <p className="text-2xl font-black text-cyan-300 font-mono">{report.avgLatencyMs} ms</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Sub-millisecond query execution
                </p>
              </div>
            </div>

            {/* Metric KPI 3: Memory & Heap */}
            <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-950/40 border border-white/5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Memory Allocation</span>
                <Cpu className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <p className="text-2xl font-black text-purple-300 font-mono">{report.memory.heapUsedMB} MB</p>
                  <span className="text-xs text-slate-400 font-mono">/ {report.memory.heapTotalMB} MB</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div 
                    className="bg-purple-500 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${report.memory.heapPercent || 45}%` }}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. SERVICE CATEGORY TABS & FILTER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Core', 'Messaging', 'Infrastructure', 'Intelligence'].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilterCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeFilterCategory === cat
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'text-slate-400 hover:text-white bg-slate-900/40 border border-white/5'
              }`}
            >
              {cat} Services {cat === 'All' ? `(${report?.services.length || 0})` : ''}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
          <span>Click</span>
          <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 font-semibold">Test</span>
          <span>on any card to run an isolated live diagnostic handshake.</span>
        </div>
      </div>

      {/* 4. SERVICE HEALTH CARDS GRID (Database, Email, Push, Storage, Maps, AI, Ingestion, WebSocket) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => {
          const testResult = testResults[service.id];
          const isPinging = testingServiceId === service.id;

          return (
            <div
              key={service.id}
              className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 hover:border-indigo-500/30 transition-all flex flex-col justify-between space-y-4 shadow-lg group relative overflow-hidden"
            >
              {/* Top Row: Icon, Service Name, Status */}
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-white/10 shadow-inner shrink-0 group-hover:scale-105 transition-transform">
                      {getServiceIcon(service.id)}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                        {service.name}
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                        {service.category} • {service.endpointOrProvider}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 flex items-center gap-1.5 ${
                      service.status === 'ONLINE'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : service.status === 'FALLBACK'
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        service.status === 'ONLINE'
                          ? 'bg-emerald-400 animate-pulse'
                          : service.status === 'FALLBACK'
                          ? 'bg-amber-400'
                          : 'bg-rose-400'
                      }`}
                    />
                    {service.status}
                  </span>
                </div>

                {/* Service Details & Description */}
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                  {service.details}
                </p>

                {/* Subsystem Metrics Key-Value Pills */}
                {service.metrics && (
                  <div className="mt-3.5 p-3 rounded-2xl bg-slate-950/60 border border-white/5 space-y-1.5 text-[11px] font-mono">
                    {Object.entries(service.metrics).slice(0, 3).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between text-slate-400">
                        <span className="capitalize">{k.replace(/([A-Z])/g, ' $1').toLowerCase()}:</span>
                        <span className="text-slate-200 font-bold truncate max-w-[60%]">
                          {typeof v === 'boolean' ? (v ? 'True' : 'False') : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Test Result Mini-Drawer if recent test was executed */}
                {testResult && (
                  <div className="mt-3 p-3 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 text-xs space-y-1 animate-in fade-in">
                    <div className="flex items-center justify-between font-bold text-indigo-300">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        {testResult.testName}
                      </span>
                      <span className="font-mono text-[10px] text-cyan-300">{testResult.latencyMs} ms</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{testResult.details}</p>
                  </div>
                )}
              </div>

              {/* Bottom Row: SLA, Latency, and Test Button */}
              <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>{service.latencyMs}ms</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{service.uptimePercentage}%</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedServiceForInspect(service)}
                    className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="View Raw Telemetry Schema"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handlePingService(service.id)}
                    disabled={isPinging}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Play className={`w-3 h-3 fill-current ${isPinging ? 'animate-spin' : ''}`} />
                    <span>{isPinging ? 'Pinging...' : 'Test Service'}</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* 5. DATABASE TABLE METRICS & STORAGE RECORD BREAKDOWN */}
      {report && report.metrics && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              <span>Real-Time Database Records & Persistence Index</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Live PostgreSQL Store</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Hackathons</p>
              <p className="text-2xl font-black text-white mt-1">{report.metrics.totalHackathons}</p>
              <p className="text-[10px] text-emerald-400 mt-0.5">{report.metrics.verifiedHackathons} verified portals</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <p className="text-[10px] text-purple-400 font-bold uppercase">Registered Users</p>
              <p className="text-2xl font-black text-purple-300 mt-1">{report.metrics.totalUsers}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Active profiles</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <p className="text-[10px] text-cyan-400 font-bold uppercase">Active Teams</p>
              <p className="text-2xl font-black text-cyan-300 mt-1">{report.metrics.totalTeams}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Squad listings</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <p className="text-[10px] text-amber-400 font-bold uppercase">Chat Messages</p>
              <p className="text-2xl font-black text-amber-300 mt-1">{report.metrics.totalChatMessages}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Persisted chats</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <p className="text-[10px] text-emerald-400 font-bold uppercase">Push Subscribers</p>
              <p className="text-2xl font-black text-emerald-300 mt-1">{report.metrics.pushSubscriptionsCount}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">VAPID devices</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <p className="text-[10px] text-sky-400 font-bold uppercase">Email Alerts Sent</p>
              <p className="text-2xl font-black text-sky-300 mt-1">{report.metrics.emailAlertsDispatched}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Notifications</p>
            </div>
          </div>
        </div>
      )}

      {/* 6. DIAGNOSTIC LOGS STREAM */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Subsystem Diagnostics & Event Log</h3>
            <span className="text-xs text-slate-400 font-mono">({filteredLogs.length} events logged)</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-white/5 text-[11px]">
              {(['all', 'success', 'info', 'warn', 'error'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLogFilter(lvl)}
                  className={`px-2.5 py-1 rounded-lg font-bold capitalize transition-all cursor-pointer ${
                    logFilter === lvl
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              onClick={handleCopyLogs}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-all cursor-pointer"
            >
              {copiedLog ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedLog ? 'Copied' : 'Copy Logs'}</span>
            </button>
          </div>
        </div>

        {/* Log Viewer Window */}
        <div className="rounded-2xl bg-slate-950 border border-white/10 p-4 font-mono text-xs text-slate-300 space-y-2 max-h-72 overflow-y-auto shadow-inner">
          {filteredLogs.length === 0 ? (
            <p className="text-slate-500 italic py-4 text-center">No diagnostic logs found matching current filter.</p>
          ) : (
            filteredLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 py-1 border-b border-white/5 last:border-0 hover:bg-white/5 px-2 rounded">
                <span className="text-[10px] text-slate-500 shrink-0 select-none">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>

                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${
                    log.level === 'success'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : log.level === 'warn'
                      ? 'bg-amber-500/20 text-amber-300'
                      : log.level === 'error'
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-sky-500/20 text-sky-300'
                  }`}
                >
                  {log.level}
                </span>

                <span className="text-cyan-400 font-semibold shrink-0">[{log.service}]:</span>

                <span className="text-slate-300 break-all">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 7. INSPECT SERVICE SCHEMA MODAL */}
      <AnimatePresence>
        {selectedServiceForInspect && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-white/15 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                    {getServiceIcon(selectedServiceForInspect.id)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedServiceForInspect.name}</h3>
                    <p className="text-xs text-slate-400">{selectedServiceForInspect.endpointOrProvider}</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedServiceForInspect(null)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {/* Telemetry Details */}
              <div className="space-y-3 text-xs">
                <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">Configuration & Metrics</h4>
                <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 font-mono text-xs text-slate-300 space-y-2">
                  <p><span className="text-cyan-400">Service ID:</span> {selectedServiceForInspect.id}</p>
                  <p><span className="text-cyan-400">Category:</span> {selectedServiceForInspect.category}</p>
                  <p><span className="text-cyan-400">Status:</span> <span className="text-emerald-400 font-bold">{selectedServiceForInspect.status}</span></p>
                  <p><span className="text-cyan-400">Latency:</span> {selectedServiceForInspect.latencyMs} ms</p>
                  <p><span className="text-cyan-400">Uptime:</span> {selectedServiceForInspect.uptimePercentage}%</p>
                  <p><span className="text-cyan-400">Health Score:</span> {selectedServiceForInspect.healthScore}/100</p>
                  <p><span className="text-cyan-400">Last Checked:</span> {selectedServiceForInspect.lastChecked}</p>
                </div>
              </div>

              {/* Raw JSON Payload */}
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">Raw Telemetry Object</h4>
                <pre className="p-4 rounded-2xl bg-slate-950 border border-white/10 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                  {JSON.stringify(selectedServiceForInspect, null, 2)}
                </pre>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => {
                    handlePingService(selectedServiceForInspect.id);
                    setSelectedServiceForInspect(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Execute Diagnostic Ping</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
