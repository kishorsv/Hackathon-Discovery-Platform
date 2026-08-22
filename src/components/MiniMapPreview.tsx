import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Navigation, 
  ExternalLink, 
  Copy, 
  Check, 
  Compass, 
  ZoomIn, 
  ZoomOut, 
  Globe, 
  Layers, 
  Car, 
  Sparkles,
  RefreshCw,
  LocateFixed,
  AlertCircle
} from 'lucide-react';
import { Hackathon } from '../types';
import { calculateDistanceKm, formatDistance } from '../utils/formatters';

interface MiniMapPreviewProps {
  hackathon: Hackathon;
}

export const MiniMapPreview: React.FC<MiniMapPreviewProps> = ({ hackathon }) => {
  const [zoomLevel, setZoomLevel] = useState<number>(3); // 1 = wide (city), 3 = default (neighborhood), 5 = close (street)
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'locating' | 'granted' | 'denied' | 'unsupported'>('idle');
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [mapStyle, setMapStyle] = useState<'standard' | 'dark' | 'hot'>('dark');

  const isInPerson = hackathon.mode === 'Offline' || hackathon.mode === 'Hybrid';
  const hasCoordinates = typeof hackathon.latitude === 'number' && typeof hackathon.longitude === 'number' && !isNaN(hackathon.latitude) && !isNaN(hackathon.longitude);

  // Request browser geolocation
  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('unsupported');
      return;
    }

    setGeoStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        setUserLocation({ lat: userLat, lng: userLng });
        setGeoStatus('granted');

        if (hasCoordinates) {
          const dist = calculateDistanceKm(userLat, userLng, hackathon.latitude, hackathon.longitude);
          setDistanceKm(dist);
        }
      },
      (error) => {
        console.warn('Browser geolocation error:', error.message);
        setGeoStatus('denied');
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 60000,
      }
    );
  };

  // Attempt initial geolocation check on component mount if in-person
  useEffect(() => {
    if (isInPerson) {
      requestUserLocation();
    }
  }, [hackathon.id, isInPerson]);

  // Recalculate distance if user location is already known and hackathon changes
  useEffect(() => {
    if (userLocation && hasCoordinates) {
      const dist = calculateDistanceKm(userLocation.lat, userLocation.lng, hackathon.latitude, hackathon.longitude);
      setDistanceKm(dist);
    }
  }, [userLocation, hackathon.latitude, hackathon.longitude, hasCoordinates]);

  const handleCopyCoordinates = () => {
    if (!hasCoordinates) return;
    const text = `${hackathon.latitude}, ${hackathon.longitude}`;
    navigator.clipboard.writeText(text);
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  // Compute zoom bounding box for OpenStreetMap embed
  // zoom delta: level 1 = 0.08, level 3 = 0.015, level 5 = 0.003
  const getBBoxDelta = () => {
    switch (zoomLevel) {
      case 1:
        return 0.08;
      case 2:
        return 0.04;
      case 4:
        return 0.008;
      case 5:
        return 0.003;
      case 3:
      default:
        return 0.015;
    }
  };

  const delta = getBBoxDelta();
  const lat = hackathon.latitude || 12.9716;
  const lng = hackathon.longitude || 77.5946;

  const minLon = (lng - delta).toFixed(5);
  const minLat = (lat - delta * 0.7).toFixed(5);
  const maxLon = (lng + delta).toFixed(5);
  const maxLat = (lat + delta * 0.7).toFixed(5);

  const osmLayer = mapStyle === 'hot' ? 'hot' : 'mapnik';
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=${osmLayer}&marker=${lat}%2C${lng}`;

  const googleDirectionsUrl = userLocation
    ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${lat},${lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  const googleSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${hackathon.location}, ${hackathon.city || ''}`
  )}`;

  const appleMapsUrl = `https://maps.apple.com/?daddr=${lat},${lng}&q=${encodeURIComponent(hackathon.title)}`;

  // If this is an online-only event
  if (!isInPerson) {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-teal-950/30 via-slate-950/80 to-blue-950/30 border border-teal-500/20 p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0 mt-0.5">
            <Globe className="w-5 h-5 animate-spin-slow" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-500/40 text-teal-300 text-[10px] font-bold uppercase tracking-wider">
                100% Virtual Hackathon
              </span>
              <span className="text-xs text-slate-400">• Global Remote Access</span>
            </div>
            <h4 className="text-sm font-bold text-white mt-1.5">No Physical Travel Required</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              This hackathon is conducted entirely online. You can participate, collaborate with your team, and submit your project from anywhere worldwide via official Discord and submission portals.
            </p>
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Discord Stage & Remote Mentoring
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 font-medium">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Global Video Keynotes
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Estimated driving time if distance is known (avg 40 km/h in city or 80 km/h highway)
  const getEstimatedDrivingTime = (km: number) => {
    if (km < 2) return '~5 mins';
    if (km < 10) return `~${Math.round((km / 30) * 60)} mins`;
    if (km < 50) return `~${Math.round((km / 45) * 60)} mins`;
    const hours = (km / 70).toFixed(1);
    return `~${hours} hrs driving`;
  };

  return (
    <div className="rounded-2xl bg-slate-950/90 border border-white/15 overflow-hidden shadow-xl">
      {/* Header bar */}
      <div className="p-4 bg-slate-900/90 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">In-Person Venue & Map</h4>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase border border-indigo-500/30">
                {hackathon.mode}
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5 line-clamp-1">{hackathon.location}</p>
          </div>
        </div>

        {/* Geolocation Distance Pill / Locator */}
        <div className="flex items-center gap-2">
          {geoStatus === 'locating' ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Detecting Location...</span>
            </div>
          ) : distanceKm !== null ? (
            <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-bold shadow-sm shadow-cyan-500/10">
              <Navigation className="w-3.5 h-3.5 text-cyan-400 rotate-45" />
              <span>{formatDistance(distanceKm)} away</span>
              <span className="text-slate-400 font-normal">({getEstimatedDrivingTime(distanceKm)})</span>
            </div>
          ) : (
            <button
              onClick={requestUserLocation}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-300 border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
              title="Use your browser location to calculate exact distance and travel route"
            >
              <LocateFixed className="w-3.5 h-3.5 text-cyan-400" />
              <span>Calculate Distance</span>
            </button>
          )}
        </div>
      </div>

      {/* Geolocation status warning if denied */}
      {geoStatus === 'denied' && (
        <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-[11px] text-amber-300">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Location permission was denied. Distance calculation disabled.</span>
          </div>
          <button
            onClick={requestUserLocation}
            className="text-[11px] font-bold text-amber-200 hover:text-white underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Interactive Map Canvas Container */}
      <div className="relative w-full h-[220px] sm:h-[260px] bg-slate-900 overflow-hidden">
        {hasCoordinates ? (
          <>
            {/* OpenStreetMap iframe view with interactive dark filter */}
            <iframe
              id={`mini-map-iframe-${hackathon.id}`}
              title={`Map of ${hackathon.title}`}
              src={embedUrl}
              className={`w-full h-full border-0 transition-opacity duration-300 ${
                mapStyle === 'dark' ? 'invert-[0.92] hue-rotate-180 contrast-[1.1] brightness-[0.88]' : ''
              }`}
              loading="lazy"
            />

            {/* Custom Overlay Pin & Info Pill floating over center */}
            <div className="absolute top-3 left-3 z-10 pointer-events-none">
              <div className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-white/20 text-xs text-white shadow-xl backdrop-blur-md flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500" />
                </span>
                <span className="font-bold text-[11px] text-cyan-300">{hackathon.city || 'Venue'}</span>
                <span className="text-slate-400 text-[10px]">{lat.toFixed(3)}, {lng.toFixed(3)}</span>
              </div>
            </div>

            {/* Map Controls (Zoom & Theme) */}
            <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1.5">
              <div className="flex items-center rounded-xl bg-slate-950/90 border border-white/20 p-0.5 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(5, z + 1))}
                  disabled={zoomLevel >= 5}
                  title="Zoom in"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-3 bg-white/15 mx-0.5" />
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(1, z - 1))}
                  disabled={zoomLevel <= 1}
                  title="Zoom out"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Map Theme Filter Switcher */}
              <button
                type="button"
                onClick={() => setMapStyle((s) => (s === 'dark' ? 'standard' : 'dark'))}
                title="Toggle Dark / Light map styling"
                className="p-2 rounded-xl bg-slate-950/90 border border-white/20 text-slate-300 hover:text-cyan-300 shadow-xl backdrop-blur-md transition-colors cursor-pointer flex items-center justify-center"
              >
                <Layers className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-400">
            <Compass className="w-8 h-8 text-slate-500 mb-2 animate-spin-slow" />
            <p className="text-xs font-semibold text-slate-300">Venue Address Provided</p>
            <p className="text-[11px] text-slate-400 max-w-sm mt-1">{hackathon.location}</p>
          </div>
        )}
      </div>

      {/* Action Footer & External Navigation */}
      <div className="p-3.5 bg-slate-950 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          {hasCoordinates && (
            <button
              onClick={handleCopyCoordinates}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[11px] font-semibold transition-colors cursor-pointer"
              title="Copy GPS coordinates"
            >
              {copiedCoords ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedCoords ? 'Coordinates Copied' : `${lat.toFixed(4)}, ${lng.toFixed(4)}`}</span>
            </button>
          )}

          {distanceKm !== null && (
            <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400">
              <Car className="w-3 h-3 text-cyan-400" />
              <span>Est. {getEstimatedDrivingTime(distanceKm)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={googleDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-[11px] font-bold uppercase tracking-wider transition-all shadow-md shadow-cyan-500/20 cursor-pointer"
          >
            <Navigation className="w-3 h-3" />
            <span>Get Directions</span>
          </a>

          <a
            href={googleSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-[11px] font-semibold transition-colors cursor-pointer"
            title="Open in Google Maps"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>
        </div>
      </div>
    </div>
  );
};
