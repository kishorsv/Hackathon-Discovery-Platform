import React, { useState } from 'react';
import { 
  Trophy, 
  Medal, 
  Crown, 
  Gift, 
  Sparkles, 
  TrendingUp, 
  Award, 
  Zap, 
  CheckCircle2, 
  ChevronRight,
  HelpCircle,
  Coins
} from 'lucide-react';
import { Hackathon, PrizeItem } from '../types';
import { formatCurrency, parsePrizeAmount } from '../utils/formatters';

interface PrizePoolBreakdownProps {
  hackathon: Hackathon;
  variant?: 'full' | 'compact';
  onViewAllPrizes?: () => void;
}

interface ParsedPrizeItem extends PrizeItem {
  numericAmount: number;
  percentage: number;
  tierType: 'champion' | 'runnerup' | 'third' | 'special' | 'track';
  rankIndex: number;
}

export const PrizePoolBreakdown: React.FC<PrizePoolBreakdownProps> = ({
  hackathon,
  variant = 'full',
  onViewAllPrizes,
}) => {
  const [activePrizeHover, setActivePrizeHover] = useState<number | null>(null);

  const totalPool = hackathon.prizePool || 0;
  const rawPrizes = hackathon.prizeBreakdown || [];

  // Parse prize amounts and calculate percentages
  const parsedPrizes: ParsedPrizeItem[] = rawPrizes.map((p, idx) => {
    const num = parsePrizeAmount(p.amount);
    let tierType: ParsedPrizeItem['tierType'] = 'special';
    const lowerPos = p.position.toLowerCase();

    if (idx === 0 || lowerPos.includes('1st') || lowerPos.includes('champion') || lowerPos.includes('winner') || lowerPos.includes('first')) {
      tierType = 'champion';
    } else if (idx === 1 || lowerPos.includes('2nd') || lowerPos.includes('runner') || lowerPos.includes('second')) {
      tierType = 'runnerup';
    } else if (idx === 2 || lowerPos.includes('3rd') || lowerPos.includes('third')) {
      tierType = 'third';
    } else if (lowerPos.includes('track') || lowerPos.includes('bounty') || lowerPos.includes('special') || lowerPos.includes('best')) {
      tierType = 'track';
    }

    const percentage = totalPool > 0 && num > 0 ? Math.round((num / totalPool) * 100) : 0;

    return {
      ...p,
      numericAmount: num,
      percentage,
      tierType,
      rankIndex: idx + 1,
    };
  });

  // Calculate sum of parsed amounts
  const sumParsed = parsedPrizes.reduce((acc, curr) => acc + curr.numericAmount, 0);
  const topPrize = parsedPrizes[0]?.numericAmount || 0;
  const topPrizePercentage = totalPool > 0 && topPrize > 0 ? Math.round((topPrize / totalPool) * 100) : 0;

  // Segment colors for visual distribution bar
  const getSegmentColor = (idx: number, tierType: ParsedPrizeItem['tierType']) => {
    switch (tierType) {
      case 'champion':
        return 'bg-gradient-to-r from-amber-400 to-yellow-500 shadow-amber-500/30';
      case 'runnerup':
        return 'bg-gradient-to-r from-slate-300 to-slate-400 shadow-slate-400/20';
      case 'third':
        return 'bg-gradient-to-r from-amber-700 to-amber-600 shadow-amber-700/20';
      case 'track':
        return 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-cyan-500/20';
      default:
        const colors = [
          'bg-gradient-to-r from-purple-500 to-indigo-500',
          'bg-gradient-to-r from-emerald-500 to-teal-500',
          'bg-gradient-to-r from-pink-500 to-rose-500',
        ];
        return colors[idx % colors.length];
    }
  };

  // If no prize money and no breakdown
  if (totalPool <= 0 && parsedPrizes.length === 0) {
    return (
      <div className="p-5 rounded-2xl bg-slate-950/70 border border-white/10 text-center">
        <Gift className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-bounce" />
        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Swag, Mentorship & Certificates</h4>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Participation perks include exclusive developer swags, cloud credits, sponsor credits, and official certificate of recognition.
        </p>
      </div>
    );
  }

  // Top 3 Podium prizes
  const podiumItems = parsedPrizes.slice(0, 3);
  const remainingPrizes = parsedPrizes.slice(3);

  // Compact variant for Overview tab
  if (variant === 'compact') {
    return (
      <div className="rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border border-amber-500/25 p-4 sm:p-5 shadow-xl relative overflow-hidden">
        {/* Background glow accent */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Prize Pool Breakdown</h4>
                {topPrizePercentage > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                    {topPrizePercentage}% for 1st Place
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 font-semibold mt-0.5">
                Total Pool: <span className="text-amber-300 font-extrabold">{formatCurrency(totalPool, hackathon.currency)}</span>
              </p>
            </div>
          </div>

          {onViewAllPrizes && (
            <button
              onClick={onViewAllPrizes}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-amber-300 hover:text-amber-200 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>Explore All Tiers ({parsedPrizes.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Visual Distribution Spectrum Bar */}
        {parsedPrizes.length > 0 && totalPool > 0 && (
          <div className="space-y-1.5 mb-4">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>Pool Distribution Spectrum</span>
              <span>{parsedPrizes.length} Awarded Positions</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-800/80 p-0.5 flex overflow-hidden border border-white/10">
              {parsedPrizes.map((prize, idx) => {
                const widthPercent = prize.percentage > 0 ? prize.percentage : Math.max(8, 100 / parsedPrizes.length);
                return (
                  <div
                    key={idx}
                    className={`h-full transition-all duration-300 rounded-sm first:rounded-l-full last:rounded-r-full ${getSegmentColor(
                      idx,
                      prize.tierType
                    )} ${activePrizeHover === idx ? 'brightness-125 scale-y-110 z-10' : 'opacity-90'}`}
                    style={{ width: `${widthPercent}%` }}
                    onMouseEnter={() => setActivePrizeHover(idx)}
                    onMouseLeave={() => setActivePrizeHover(null)}
                    title={`${prize.position}: ${prize.amount} (${prize.percentage || '~'}%)`}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Mini Podium Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {podiumItems.map((prize, idx) => {
            const isFirst = prize.tierType === 'champion';
            const isSecond = prize.tierType === 'runnerup';
            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                  isFirst
                    ? 'bg-amber-950/30 border-amber-500/40 shadow-sm shadow-amber-500/10'
                    : isSecond
                    ? 'bg-slate-900/90 border-slate-400/30'
                    : 'bg-slate-900/60 border-amber-700/30'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                    isFirst
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : isSecond
                      ? 'bg-slate-300/20 text-slate-200 border border-slate-300/40'
                      : 'bg-amber-700/20 text-amber-500 border border-amber-700/40'
                  }`}
                >
                  {isFirst ? <Crown className="w-4 h-4 text-amber-400" /> : `#${prize.rankIndex}`}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold text-white truncate">{prize.position}</p>
                  <p className="text-xs font-extrabold text-amber-300">{prize.amount}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Full Expanded View for "Prizes & Perks" Tab
  return (
    <div className="space-y-6">
      {/* Total Pool Banner & Key Statistics */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/40 via-yellow-950/30 to-slate-950 border border-amber-500/30 relative overflow-hidden shadow-2xl">
        {/* Glow */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10 text-center md:text-left">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shadow-lg shadow-amber-500/20 shrink-0">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider border border-amber-500/30">
                Official Prize Pool
              </span>
              <h3 className="text-3xl sm:text-4xl font-black text-white mt-1 tracking-tight">
                {formatCurrency(totalPool, hackathon.currency)}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Guaranteed cash rewards + incubator pipelines, hardware vouchers & hiring fast-tracks.
              </p>
            </div>
          </div>

          {/* Stat Pillars */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto">
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400">Tiers</p>
              <p className="text-base font-extrabold text-white mt-0.5">{parsedPrizes.length}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400">1st Share</p>
              <p className="text-base font-extrabold text-amber-300 mt-0.5">{topPrizePercentage || '~'}%</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
              <p className="text-[10px] uppercase font-bold text-slate-400">Perks</p>
              <p className="text-base font-extrabold text-cyan-300 mt-0.5">Cloud + AI</p>
            </div>
          </div>
        </div>

        {/* Visual Share of Pool Progress Bar */}
        {parsedPrizes.length > 0 && (
          <div className="mt-6 pt-5 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-slate-300">
              <span className="flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                <span>Visual Prize Allocation Spectrum</span>
              </span>
              <span className="text-[11px] text-slate-400">Hover segment to inspect position</span>
            </div>

            <div className="w-full h-4 rounded-full bg-slate-900/90 p-0.5 flex overflow-hidden border border-white/15 shadow-inner">
              {parsedPrizes.map((prize, idx) => {
                const widthPercent = prize.percentage > 0 ? prize.percentage : Math.max(10, 100 / parsedPrizes.length);
                const isHovered = activePrizeHover === idx;
                return (
                  <div
                    key={idx}
                    className={`h-full transition-all duration-200 cursor-pointer first:rounded-l-full last:rounded-r-full ${getSegmentColor(
                      idx,
                      prize.tierType
                    )} ${isHovered ? 'brightness-125 z-10 scale-y-125' : 'opacity-90 hover:opacity-100'}`}
                    style={{ width: `${widthPercent}%` }}
                    onMouseEnter={() => setActivePrizeHover(idx)}
                    onMouseLeave={() => setActivePrizeHover(null)}
                  />
                );
              })}
            </div>

            {/* Segment Labels Grid */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
              {parsedPrizes.map((prize, idx) => (
                <div
                  key={idx}
                  onMouseEnter={() => setActivePrizeHover(idx)}
                  onMouseLeave={() => setActivePrizeHover(null)}
                  className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                    activePrizeHover === idx ? 'bg-white/10 text-white font-bold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      prize.tierType === 'champion'
                        ? 'bg-amber-400'
                        : prize.tierType === 'runnerup'
                        ? 'bg-slate-300'
                        : prize.tierType === 'third'
                        ? 'bg-amber-700'
                        : 'bg-cyan-400'
                    }`}
                  />
                  <span>{prize.position}</span>
                  <span className="text-slate-500 font-semibold">({prize.amount})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Visual Podium Stands (1st, 2nd, 3rd) */}
      <div>
        <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
          <Crown className="w-4 h-4 text-amber-400" />
          <span>Championship Podium Tiers</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {podiumItems.map((prize, idx) => {
            const isFirst = prize.tierType === 'champion';
            const isSecond = prize.tierType === 'runnerup';
            const isThird = prize.tierType === 'third';

            return (
              <div
                key={idx}
                className={`p-5 rounded-3xl border flex flex-col justify-between transition-all duration-300 relative ${
                  isFirst
                    ? 'bg-gradient-to-b from-amber-950/40 via-slate-900 to-slate-950 border-amber-400/50 shadow-xl shadow-amber-500/10 md:-translate-y-2 order-1 md:order-2'
                    : isSecond
                    ? 'bg-gradient-to-b from-slate-800/40 via-slate-900 to-slate-950 border-slate-300/40 order-2 md:order-1'
                    : 'bg-gradient-to-b from-amber-950/20 via-slate-900 to-slate-950 border-amber-700/40 order-3'
                }`}
              >
                {/* Crown Ribbon for 1st place */}
                {isFirst && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                    Grand Champion
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm shadow-md ${
                        isFirst
                          ? 'bg-amber-400 text-slate-950 shadow-amber-400/30'
                          : isSecond
                          ? 'bg-slate-300 text-slate-950 shadow-slate-300/30'
                          : 'bg-amber-700 text-white shadow-amber-700/30'
                      }`}
                    >
                      {isFirst ? <Crown className="w-5 h-5" /> : isSecond ? <Medal className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                    </div>

                    {prize.percentage > 0 && (
                      <span className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-slate-300">
                        {prize.percentage}% of pool
                      </span>
                    )}
                  </div>

                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-300">{prize.position}</h5>
                  <p className="text-2xl font-black text-white mt-1">{prize.amount}</p>
                </div>

                {prize.perks && (
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <p className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">Included Perks</p>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{prize.perks}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Special Track & Category Bounties */}
      {remainingPrizes.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Special Track Awards & Bounties ({remainingPrizes.length})</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {remainingPrizes.map((prize, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 hover:border-cyan-500/30 transition-all flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-bold text-xs shrink-0 mt-0.5">
                  <Award className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="text-xs font-bold text-white truncate">{prize.position}</h5>
                    <span className="text-xs font-extrabold text-cyan-300 shrink-0">{prize.amount}</span>
                  </div>
                  {prize.perks && (
                    <p className="text-[11px] text-slate-400 mt-1 font-medium leading-relaxed">
                      🎁 {prize.perks}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guaranteed Participation Incentives Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/30 via-slate-950 to-blue-950/30 border border-indigo-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-white uppercase tracking-wider">All Participants Receive</h5>
            <p className="text-xs text-slate-300 mt-0.5">
              Verified certificate of participation, sponsor API credit credits, and mentorship access.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>100% Guaranteed</span>
        </div>
      </div>
    </div>
  );
};
