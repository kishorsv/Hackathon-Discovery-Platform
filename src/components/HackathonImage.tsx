import React, { useState, useEffect } from 'react';
import { Sparkles, Image as ImageIcon } from 'lucide-react';

export const DEFAULT_HACKATHON_PLACEHOLDER = '/images/hackathon-placeholder.svg';

// Built-in inline SVG data URI as fallback if static asset is unavailable
export const INLINE_FALLBACK_DATA_URI = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450"><rect width="800" height="450" fill="%230f172a"/><rect x="40" y="40" width="720" height="370" rx="16" fill="%231e293b" stroke="%23334155" stroke-width="2"/><circle cx="400" cy="180" r="48" fill="%2306b6d4" opacity="0.15"/><path d="M380 180 L365 195 L380 210 M420 180 L435 195 L420 210" stroke="%2338bdf8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text x="400" y="270" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="bold" fill="%23ffffff">HACKSPHERE</text><text x="400" y="300" text-anchor="middle" font-family="sans-serif" font-size="13" fill="%2394a3b8">Verified Hackathon Event</text></svg>`;

interface HackathonImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  priority?: boolean;
  aspectRatio?: string;
  showBadge?: boolean;
  badgeText?: string;
  onImageLoaded?: () => void;
  onImageFailed?: (errorMsg: string) => void;
}

export const HackathonImage: React.FC<HackathonImageProps> = ({
  src,
  alt,
  className = '',
  fallbackSrc = DEFAULT_HACKATHON_PLACEHOLDER,
  priority = false,
  aspectRatio,
  showBadge = false,
  badgeText = 'Verified Event',
  onImageLoaded,
  onImageFailed,
  ...rest
}) => {
  const [currentSrc, setCurrentSrc] = useState<string>(() => {
    if (!src || src.trim() === '') return fallbackSrc;
    return src;
  });
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [attemptedFallback, setAttemptedFallback] = useState(false);

  useEffect(() => {
    if (!src || src.trim() === '') {
      setCurrentSrc(fallbackSrc);
      setStatus('loaded');
      setAttemptedFallback(true);
    } else {
      setCurrentSrc(src);
      setStatus('loading');
      setAttemptedFallback(false);
    }
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (!attemptedFallback) {
      setAttemptedFallback(true);
      setCurrentSrc(fallbackSrc);
      setStatus('loading');
      if (onImageFailed) {
        onImageFailed(`Primary image failed: ${src}. Applied placeholder.`);
      }
    } else if (currentSrc !== INLINE_FALLBACK_DATA_URI) {
      // If even the static file failed, fallback to the hardcoded data URI
      setCurrentSrc(INLINE_FALLBACK_DATA_URI);
      setStatus('loaded');
    } else {
      setStatus('error');
    }
  };

  const handleLoad = () => {
    setStatus('loaded');
    if (onImageLoaded) {
      onImageLoaded();
    }
  };

  return (
    <div className={`relative overflow-hidden bg-slate-950 ${aspectRatio ? aspectRatio : ''} ${className}`}>
      {/* Loading Skeleton */}
      {status === 'loading' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900/90 animate-pulse">
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <ImageIcon className="w-8 h-8 opacity-40 animate-bounce" />
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Loading Media...</span>
          </div>
        </div>
      )}

      {/* Actual Image */}
      <img
        src={currentSrc}
        alt={alt || 'Hackathon Event'}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={handleError}
        onLoad={handleLoad}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
        {...rest}
      />

      {/* Optional Top Badge */}
      {showBadge && (
        <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-500/30 text-cyan-300 text-[11px] font-bold flex items-center gap-1.5 shadow-lg">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>{badgeText}</span>
        </div>
      )}
    </div>
  );
};
