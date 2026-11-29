import React, { useState } from 'react';
import { CountyElectionData, PartyId, SystemMode } from '../types/election';
import { TAIWAN_COUNTIES_SVG } from '../data/taiwanSvgPaths';
import { PARTIES } from '../data/parties';
import { Palette } from 'lucide-react';

export type CampFilterType = 'all' | 'pan_blue' | 'pan_green' | 'center';

interface TaiwanMapProps {
  counties: CountyElectionData[];
  selectedCountyId: string | null;
  onSelectCounty: (countyId: string) => void;
  mapMode: 'party' | 'margin' | 'winprob' | 'undecided';
  filterMode: 'all' | 'metro' | 'battleground';
  campFilter?: CampFilterType;
  onChangeCampFilter?: (camp: CampFilterType) => void;
  systemMode?: SystemMode;
}

export const TaiwanMap: React.FC<TaiwanMapProps> = ({
  counties,
  selectedCountyId,
  onSelectCounty,
  mapMode,
  filterMode,
  campFilter: controlledCampFilter,
  onChangeCampFilter,
  systemMode = 'forecast'
}) => {
  const isLive = systemMode === 'live_sim';
  const [hoveredCountyId, setHoveredCountyId] = useState<string | null>(null);
  const [internalCampFilter, setInternalCampFilter] = useState<CampFilterType>('all');

  const campFilter = controlledCampFilter ?? internalCampFilter;
  const handleCampChange = (next: CampFilterType) => {
    if (onChangeCampFilter) {
      onChangeCampFilter(next);
    } else {
      setInternalCampFilter(next);
    }
  };

  // Map county ID to data
  const countyMap = React.useMemo(() => {
    const map = new Map<string, CountyElectionData>();
    counties.forEach(c => map.set(c.id, c));
    return map;
  }, [counties]);

  const getCountyMetrics = (county: CountyElectionData) => {
    const sorted = [...county.candidates].sort((a, b) =>
      isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
    );
    const leader = sorted[0];
    const runnerUp = sorted[1];
    const margin = leader && runnerUp
      ? (isLive ? leader.percentage - runnerUp.percentage : leader.pollSupport - runnerUp.pollSupport)
      : 100;
    const voteMargin = leader && runnerUp ? leader.currentVotes - runnerUp.currentVotes : 0;

    let activeParty: PartyId = county.predictedWinnerParty;
    if (isLive) {
      if (county.winnerAnnounced && county.winnerCandidateId) {
        const winner = county.candidates.find(c => c.id === county.winnerCandidateId);
        if (winner) activeParty = winner.party;
      } else if (leader && leader.currentVotes > 0) {
        activeParty = leader.party;
      }
    }

    return { sorted, leader, runnerUp, margin, voteMargin, activeParty };
  };

  const hoveredCounty = hoveredCountyId ? countyMap.get(hoveredCountyId) : null;
  const hoveredMetrics = hoveredCounty ? getCountyMetrics(hoveredCounty) : null;
  const hoveredLeader = hoveredMetrics?.leader;
  const hoveredRunnerUp = hoveredMetrics?.runnerUp;
  const hoveredMargin = hoveredMetrics && hoveredLeader && hoveredRunnerUp ? hoveredMetrics.margin.toFixed(1) : '—';

  // Determine whether a county matches the active camp color filter & compute visual styling
  const getCountyVisualState = (countyId: string): { fill: string; fillOpacity: number; isDimmed: boolean } => {
    const county = countyMap.get(countyId);
    if (!county) return { fill: '#334155', fillOpacity: 1, isDimmed: false };

    const { leader, margin, activeParty: party } = getCountyMetrics(county);
    const getSupport = (cand: typeof leader) => (isLive ? cand.percentage : cand.pollSupport);

    // Check scope filter mode (metro / battleground)
    if (filterMode === 'metro' && !county.isMetro) {
      return { fill: 'var(--color-slate-800)', fillOpacity: 0.55, isDimmed: true };
    }
    if (filterMode === 'battleground' && county.status !== 'battleground' && county.status !== 'tpp_contested' && (!isLive || margin >= 4)) {
      return { fill: 'var(--color-slate-800)', fillOpacity: 0.55, isDimmed: true };
    }

    // Check Camp Color Filter (陣營顏色濾鏡)
    if (campFilter !== 'all') {
      const kmtCand = county.candidates.find(c => c.party === 'KMT');
      const dppCand = county.candidates.find(c => c.party === 'DPP');
      const tppCand = county.candidates.find(c => c.party === 'TPP');

      if (campFilter === 'pan_blue') {
        if (party === 'KMT') {
          const fill = margin > 12 ? '#1d4ed8' : margin > 5 ? '#2563eb' : '#60a5fa';
          return { fill, fillOpacity: 1, isDimmed: false };
        }
        if (kmtCand && (margin < 4 || getSupport(kmtCand) >= 40)) {
          return { fill: '#1e40af', fillOpacity: 0.7, isDimmed: false };
        }
        return { fill: 'var(--color-slate-800)', fillOpacity: 0.45, isDimmed: true };
      }

      if (campFilter === 'pan_green') {
        if (party === 'DPP') {
          const fill = margin > 12 ? '#15803d' : margin > 5 ? '#16a34a' : '#4ade80';
          return { fill, fillOpacity: 1, isDimmed: false };
        }
        if (dppCand && (margin < 4 || getSupport(dppCand) >= 40)) {
          return { fill: '#166534', fillOpacity: 0.7, isDimmed: false };
        }
        return { fill: 'var(--color-slate-800)', fillOpacity: 0.45, isDimmed: true };
      }

      if (campFilter === 'center') {
        if (party === 'TPP' || party === 'IND') {
          return { fill: party === 'TPP' ? '#0d9488' : '#64748b', fillOpacity: 1, isDimmed: false };
        }
        if (tppCand && getSupport(tppCand) >= 10) {
          return { fill: '#14b8a6', fillOpacity: 0.85, isDimmed: false };
        }
        if (county.undecidedRatio >= 18.5 || county.status === 'battleground' || margin < 3.5) {
          return { fill: '#f59e0b', fillOpacity: 0.88, isDimmed: false };
        }
        return { fill: 'var(--color-slate-800)', fillOpacity: 0.45, isDimmed: true };
      }
    }

    // Standard Map Layer Modes
    if (mapMode === 'party') {
      if (party === 'DPP') {
        return { fill: margin > 12 ? '#15803d' : margin > 5 ? '#16a34a' : '#4ade80', fillOpacity: 1, isDimmed: false };
      }
      if (party === 'KMT') {
        return { fill: margin > 12 ? '#1d4ed8' : margin > 5 ? '#2563eb' : '#60a5fa', fillOpacity: 1, isDimmed: false };
      }
      if (party === 'TPP') {
        return { fill: margin > 8 ? '#0f766e' : margin > 3 ? '#0d9488' : '#2dd4bf', fillOpacity: 1, isDimmed: false };
      }
      return { fill: '#64748b', fillOpacity: 1, isDimmed: false };
    }

    if (mapMode === 'margin') {
      if (margin < 2.5) return { fill: '#ef4444', fillOpacity: 1, isDimmed: false };
      if (margin < 5.0) return { fill: '#f97316', fillOpacity: 1, isDimmed: false };
      if (margin < 10.0) return { fill: '#eab308', fillOpacity: 1, isDimmed: false };
      if (margin < 18.0) return { fill: '#3b82f6', fillOpacity: 1, isDimmed: false };
      return { fill: '#6366f1', fillOpacity: 1, isDimmed: false };
    }

    if (mapMode === 'winprob') {
      let prob = leader?.winProbability || 50;
      if (isLive) {
        if (county.winnerAnnounced) {
          prob = 100;
        } else {
          const stationRate = county.stationsTotal > 0 ? county.stationsReported / county.stationsTotal : 0;
          prob = Math.min(99, Math.max(50, Math.round(50 + margin * (1.8 + 2.6 * stationRate))));
        }
      }
      if (prob >= 80) return { fill: '#059669', fillOpacity: 1, isDimmed: false };
      if (prob >= 65) return { fill: '#10b981', fillOpacity: 1, isDimmed: false };
      if (prob >= 55) return { fill: '#0ea5e9', fillOpacity: 1, isDimmed: false };
      if (prob >= 45) return { fill: '#f59e0b', fillOpacity: 1, isDimmed: false };
      return { fill: '#ef4444', fillOpacity: 1, isDimmed: false };
    }

    if (mapMode === 'undecided') {
      const u = county.undecidedRatio;
      if (u >= 21) return { fill: '#9333ea', fillOpacity: 1, isDimmed: false };
      if (u >= 18) return { fill: '#a855f7', fillOpacity: 1, isDimmed: false };
      if (u >= 15) return { fill: '#c084fc', fillOpacity: 1, isDimmed: false };
      return { fill: '#e9d5ff', fillOpacity: 1, isDimmed: false };
    }

    return { fill: '#334155', fillOpacity: 1, isDimmed: false };
  };

  // Count active highlighted counties under current camp filter
  const activeCampCount = React.useMemo(() => {
    if (campFilter === 'all') return counties.length;
    return counties.filter(c => !getCountyVisualState(c.id).isDimmed).length;
  }, [counties, campFilter, filterMode, mapMode, isLive]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-2 select-none overflow-hidden">
      {/* Camp Color Filter Bar (陣營顏色濾鏡) */}
      <div className="w-full max-w-[560px] mb-2 px-2.5 py-1.5 bg-slate-950/80 border border-slate-800/90 rounded-xl flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
          <Palette className="w-3.5 h-3.5 text-sky-400" />
          <span>陣營顏色濾鏡</span>
          {campFilter !== 'all' && (
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-sky-300">
              突顯 {activeCampCount} 縣市
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-[11px]">
          {[
            { id: 'all', label: '全部陣營', dotColor: '#94a3b8', activeClass: 'bg-slate-700 text-white shadow-sm' },
            { id: 'pan_blue', label: '泛藍勢力', dotColor: '#2563eb', activeClass: 'bg-blue-600 text-white shadow-sm' },
            { id: 'pan_green', label: '泛綠勢力', dotColor: '#16a34a', activeClass: 'bg-emerald-600 text-white shadow-sm' },
            { id: 'center', label: '中間／第三勢力', dotColor: '#0d9488', activeClass: 'bg-teal-600 text-white shadow-sm' }
          ].map(opt => {
            const isActive = campFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleCampChange(opt.id as CampFilterType)}
                className={`px-2 py-1 rounded-md font-medium transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                  isActive ? `${opt.activeClass} font-bold` : 'text-slate-400 hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0 transition-transform duration-300"
                  style={{
                    backgroundColor: opt.dotColor,
                    transform: isActive ? 'scale(1.15)' : 'scale(1)'
                  }}
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SVG Interactive Map (Reference: 2022ROCCounty.svg - 659 x 851) */}
      <div className="relative w-full max-w-[560px] aspect-[659/851] max-h-[70vh] flex items-center justify-center">
        {/* Offshore Islands Frame Guide */}
        <div className="absolute top-1 left-2 flex flex-col gap-1 z-10 text-[10px] font-medium text-slate-400 pointer-events-none">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm bg-sky-500/80"></span>
            <span>連江／金門 離島觀測框</span>
          </div>
        </div>

        <svg
          viewBox="0 0 659 851"
          className="w-full h-full filter drop-shadow-2xl overflow-visible"
        >
          {/* Subtle Map Ocean Background Elements */}
          <defs>
            <radialGradient id="oceanGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--color-slate-900)" stopOpacity="0.6" />
              <stop offset="100%" stopColor="var(--color-slate-950)" stopOpacity="0" />
            </radialGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Inset boundary boxes for Matsu & Kinmen from 2022ROCCounty.svg */}
          <g className="pointer-events-none opacity-85">
            {/* Matsu Inset Frame */}
            <rect x="11.1" y="13" width="148" height="56.1" fill="var(--color-slate-950)" stroke="var(--color-slate-700)" strokeWidth="1" strokeDasharray="3 3" rx="4" />
            <text x="18" y="27" fill="var(--color-slate-400)" fontSize="11" fontWeight="700">馬祖連江</text>

            {/* Kinmen Inset Frame */}
            <rect x="11.1" y="69.1" width="148" height="67.9" fill="var(--color-slate-950)" stroke="var(--color-slate-700)" strokeWidth="1" strokeDasharray="3 3" rx="4" />
            <text x="18" y="84" fill="var(--color-slate-400)" fontSize="11" fontWeight="700">金門列島</text>

            {/* Penghu Label Guide */}
            <text x="56" y="380" fill="var(--color-slate-400)" fontSize="11" fontWeight="700">澎湖群島</text>
          </g>

          {/* Tropic of Cancer Line 23.5°N */}
          <path d="M 180 435 L 590 435" stroke="var(--color-slate-700)" strokeWidth="0.8" strokeDasharray="4 6" opacity="0.7" />
          <text x="595" y="439" fill="var(--color-slate-400)" fontSize="10" fontWeight="600">北回歸線 23.5°N</text>

          {/* All County Paths from 2022ROCCounty.svg */}
          {TAIWAN_COUNTIES_SVG.map(item => {
            const county = countyMap.get(item.id);
            const isSelected = selectedCountyId === item.id;
            const isHovered = hoveredCountyId === item.id;
            const visual = getCountyVisualState(item.id);

            const metrics = county ? getCountyMetrics(county) : null;
            const margin = metrics ? metrics.margin : 100;
            const isTightBattle = isLive
              ? Boolean(county && !county.winnerAnnounced && margin < 3.0)
              : Boolean((county?.status === 'battleground' || county?.status === 'tpp_contested') && margin < 3.5);

            return (
              <g
                key={item.id}
                className="cursor-pointer"
                onClick={() => onSelectCounty(item.id)}
                onMouseEnter={() => setHoveredCountyId(item.id)}
                onMouseLeave={() => setHoveredCountyId(null)}
              >
                {/* County Polygon Area with smooth fill, opacity & stroke layer transition */}
                <path
                  d={item.path}
                  fill={visual.fill}
                  fillOpacity={visual.fillOpacity}
                  stroke={isSelected ? '#38bdf8' : isHovered ? '#ffffff' : '#ffffff'}
                  strokeWidth={isSelected ? 3.5 : isHovered ? 2.0 : 0.8}
                  strokeOpacity={isSelected ? 1.0 : isHovered ? 1.0 : visual.isDimmed ? 0.25 : 0.75}
                  strokeLinejoin="round"
                  style={{
                    transition:
                      'fill 500ms cubic-bezier(0.4, 0, 0.2, 1), fill-opacity 500ms cubic-bezier(0.4, 0, 0.2, 1), stroke 350ms ease, stroke-opacity 500ms ease, stroke-width 250ms ease'
                  }}
                  filter={isSelected ? 'url(#glow)' : undefined}
                />

                {/* County Name Label */}
                <text
                  x={item.labelX}
                  y={item.labelY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isSelected ? '#ffffff' : '#f8fafc'}
                  fillOpacity={visual.isDimmed && !isSelected && !isHovered ? 0.35 : 1}
                  fontSize={item.id === 'CYI' || item.id === 'HSC' || item.id === 'KEE' || item.id === 'LIE' ? 10 : 12}
                  fontWeight="800"
                  style={{
                    transition: 'fill-opacity 500ms cubic-bezier(0.4, 0, 0.2, 1), fill 350ms ease'
                  }}
                  className="pointer-events-none select-none drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.95)]"
                >
                  {item.name}
                </text>

                {/* Battleground Indicator Badge */}
                {isTightBattle && !visual.isDimmed && (
                  <circle
                    cx={item.labelX + (item.badgeOffsetX ?? 16)}
                    cy={item.labelY + (item.badgeOffsetY ?? -10)}
                    r="4.5"
                    fill="#ef4444"
                    stroke="#ffffff"
                    strokeWidth="1.2"
                    className="animate-pulse pointer-events-none"
                  />
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Card (Forecast / Live Counting) */}
        {hoveredCounty && (
          <div
            className="absolute bottom-4 right-4 pointer-events-none z-30 w-68 p-3 bg-slate-900/95 backdrop-blur-md rounded-xl border border-slate-700 shadow-2xl transition-all"
          >
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm text-white">{hoveredCounty.name}</span>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded">
                  {hoveredCounty.category}
                </span>
              </div>
              {isLive ? (
                <span className={`text-[11px] font-bold ${
                  hoveredCounty.winnerAnnounced ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {hoveredCounty.winnerAnnounced ? '確定當選' : '開票計票中'}
                </span>
              ) : (
                <span className={`text-[11px] font-bold ${
                  hoveredCounty.status === 'battleground' ? 'text-rose-400' : 'text-sky-400'
                }`}>
                  {hoveredCounty.ratingLabel}
                </span>
              )}
            </div>

            {hoveredLeader && (
              <div className="mt-2 space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="flex items-center gap-1.5 font-medium text-slate-200 truncate">
                    <span
                      className="px-1 py-0.2 rounded text-[10px] font-bold font-mono border shrink-0"
                      style={{
                        backgroundColor: `${PARTIES[hoveredLeader.party]?.color || '#94a3b8'}25`,
                        color: PARTIES[hoveredLeader.party]?.color || '#94a3b8',
                        borderColor: `${PARTIES[hoveredLeader.party]?.color || '#94a3b8'}60`
                      }}
                      title={`中選會${hoveredLeader.number}號`}
                    >
                      {hoveredLeader.number}號
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                      style={{ backgroundColor: PARTIES[hoveredLeader.party]?.color || '#94a3b8' }}
                    />
                    <span className="truncate">{hoveredLeader.name} ({PARTIES[hoveredLeader.party]?.shortName})</span>
                  </span>
                  <span className="font-bold text-white tabular-nums shrink-0">
                    {isLive ? `${hoveredLeader.percentage}%` : `民調 ${hoveredLeader.pollSupport}%`}
                  </span>
                </div>

                {isLive ? (
                  <div className="text-[11px] text-slate-300 flex justify-between font-mono tabular-nums">
                    <span>即時累積得票</span>
                    <span className="text-sky-300 font-bold">{hoveredLeader.currentVotes.toLocaleString()} 票</span>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 flex justify-between tabular-nums">
                    <span>勝選機率預估</span>
                    <span className="text-emerald-400 font-bold">{hoveredLeader.winProbability}%</span>
                  </div>
                )}

                {hoveredRunnerUp && (
                  <div className="text-[11px] text-amber-300/90 pt-1 border-t border-slate-800/80 flex justify-between tabular-nums gap-2">
                    <span className="shrink-0">{isLive ? '領先差距' : '民調領先差距'}</span>
                    <span className="text-right">
                      {isLive
                        ? `+${hoveredMetrics?.voteMargin.toLocaleString()}票 (+${hoveredMargin}%)`
                        : `+${hoveredMargin}% (對手: ${hoveredRunnerUp.number}號 ${hoveredRunnerUp.name} ${hoveredRunnerUp.pollSupport}%)`}
                    </span>
                  </div>
                )}

                <div className="text-[10px] text-slate-400 pt-1 flex justify-between font-mono tabular-nums">
                  <span>{isLive ? '已開票所進度' : '觀望未表態率'}</span>
                  <span className="text-slate-300">
                    {isLive
                      ? `${hoveredCounty.stationsReported}/${hoveredCounty.stationsTotal} (${hoveredCounty.stationsTotal > 0 ? ((hoveredCounty.stationsReported / hoveredCounty.stationsTotal) * 100).toFixed(1) : '0.0'}%)`
                      : `${hoveredCounty.undecidedRatio}%`}
                  </span>
                </div>
              </div>
            )}
            <div className="mt-2 text-[10px] text-sky-400 italic">
              {isLive ? '點擊查看各行政區開票明細' : '點擊查看選區深度民調與戰略報告'}
            </div>
          </div>
        )}
      </div>

      {/* Map Legend */}
      <div className="w-full max-w-[560px] mt-2 px-3 py-2 bg-slate-900/80 backdrop-blur-md rounded-lg border border-slate-800/80 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2 transition-all duration-300">
        {campFilter === 'pan_blue' && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-blue-400 font-semibold">泛藍勢力分布：</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-700"></span>
              <span>藍營強勢</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-400"></span>
              <span>藍營領先</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-800/70"></span>
              <span>高競爭潛力區</span>
            </div>
          </div>
        )}

        {campFilter === 'pan_green' && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-emerald-400 font-semibold">泛綠勢力分布：</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-green-700"></span>
              <span>綠營強勢</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-green-400"></span>
              <span>綠營領先</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-green-800/70"></span>
              <span>高競爭潛力區</span>
            </div>
          </div>
        )}

        {campFilter === 'center' && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-teal-400 font-semibold">中間／第三勢力：</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-teal-600"></span>
              <span>民眾黨執政／強攻區</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-amber-500"></span>
              <span>高未表態搖擺區</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-slate-500"></span>
              <span>無黨籍</span>
            </div>
          </div>
        )}

        {campFilter === 'all' && mapMode === 'party' && (
          <div className="flex items-center gap-3">
            <span className="text-slate-400">{isLive ? '即時領先／當選政黨：' : '預估勝選政黨：'}</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-600"></span>
              <span>國民黨</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-600"></span>
              <span>民進黨</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-teal-600"></span>
              <span>民眾黨</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-slate-600"></span>
              <span>無黨籍</span>
            </div>
          </div>
        )}

        {campFilter === 'all' && mapMode === 'margin' && (
          <div className="flex items-center gap-2">
            <span className="text-slate-400">{isLive ? '得票率差距：' : '民調勝差：'}</span>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-500"></span>
              <span>&lt;2.5% 激戰</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-orange-500"></span>
              <span>2.5~5% 膠著</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500"></span>
              <span>5~18% 領先</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600"></span>
              <span>&gt;18% 穩定</span>
            </div>
          </div>
        )}

        {campFilter === 'all' && mapMode === 'winprob' && (
          <div className="flex items-center gap-2">
            <span className="text-slate-400">勝選機率：</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500"></span>
            <span>45-55% 膠著</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500"></span>
            <span>55-65%</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500"></span>
            <span>65-80%</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-700"></span>
            <span>&gt;80% 高勝算</span>
          </div>
        )}

        {campFilter === 'all' && mapMode === 'undecided' && (
          <div className="flex items-center gap-2">
            <span className="text-slate-400">未表態選民：</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-300"></span>
            <span>&lt;15%</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-500"></span>
            <span>18%</span>
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-800"></span>
            <span>&gt;21% 高游離</span>
          </div>
        )}

        <div className="flex items-center gap-1 text-slate-400 ml-auto">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          <span>紅點：激戰區</span>
        </div>
      </div>
    </div>
  );
};
