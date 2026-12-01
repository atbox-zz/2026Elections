import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { CountyElectionData, SystemMode } from '../types/election';
import { INITIAL_COUNTIES } from '../data/countiesData';
import { PARTIES } from '../data/parties';
import { CandidateAvatar } from './CandidateAvatar';
import { TrendingUp, Eye, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

interface PollTrajectoryChartProps {
  counties: CountyElectionData[];
  selectedCountyId: string | null;
  onOpenCountyDetail?: (countyId: string) => void;
  systemMode?: SystemMode;
}

const TIME_POINTS = [
  { key: 'm1_early', label: '9月上', subLabel: '09/05 首波民調' },
  { key: 'm1_late', label: '9月下', subLabel: '09/20 提名底定' },
  { key: 'm2_early', label: '10月上', subLabel: '10/05 雙十造勢' },
  { key: 'm2_late', label: '10月下', subLabel: '10/20 號次抽籤' },
  { key: 'm3_early', label: '11月初', subLabel: '11/03 衝刺階段' },
  { key: 'm3_mid', label: '11月中', subLabel: '11/14 政見辯論' },
  { key: 'm3_freeze', label: '11/20封關', subLabel: '11/20 封關民調' }
] as const;

const FEATURED_COUNTY_IDS = ['NTP', 'TPE', 'TXG', 'TNN', 'KHH', 'HSC', 'HSH', 'CWH', 'ILA', 'CYI'];

const normalizeName = (name: string) => name.replace(/溫/g, '温').replace(/\s+/g, '').trim();

const EXTRA_LINE_PALETTE = ['#f59e0b', '#a855f7', '#ec4899', '#38bdf8'];

function assignDistinctCandidateColor(
  partyId: CountyElectionData['candidates'][number]['party'],
  usedColors: Set<string>,
  fallbackIdx: number
): string {
  const base = PARTIES[partyId]?.color || '#94a3b8';
  if (!usedColors.has(base)) {
    usedColors.add(base);
    return base;
  }
  for (const alt of EXTRA_LINE_PALETTE) {
    if (!usedColors.has(alt)) {
      usedColors.add(alt);
      return alt;
    }
  }
  return EXTRA_LINE_PALETTE[fallbackIdx % EXTRA_LINE_PALETTE.length];
}

export const PollTrajectoryChart: React.FC<PollTrajectoryChartProps> = ({
  counties,
  selectedCountyId,
  onOpenCountyDetail,
  systemMode = 'live_sim'
}) => {
  const isLive = systemMode === 'live_sim';
  const [chartCountyId, setChartCountyId] = useState<string>(() => {
    if (selectedCountyId && counties.some(c => c.id === selectedCountyId)) {
      return selectedCountyId;
    }
    return counties.some(c => c.id === 'NTP') ? 'NTP' : counties[0]?.id || 'TPE';
  });
  const [showUndecidedLine, setShowUndecidedLine] = useState<boolean>(true);
  const [focusedCandKey, setFocusedCandKey] = useState<string | null>(null);

  useEffect(() => {
    if (selectedCountyId && counties.some(c => c.id === selectedCountyId)) {
      setChartCountyId(selectedCountyId);
      setFocusedCandKey(null);
    }
  }, [selectedCountyId, counties]);

  const activeCounty = useMemo(() => {
    return counties.find(c => c.id === chartCountyId) || counties[0];
  }, [counties, chartCountyId]);

  const baselineCounty = useMemo(() => {
    if (!activeCounty) return undefined;
    return INITIAL_COUNTIES.find(c => c.id === activeCounty.id) || activeCounty;
  }, [activeCounty]);

  // Build candidate metadata & 3-month polling trajectory data points
  const trajectory = useMemo(() => {
    if (!activeCounty) {
      return {
        seriesMeta: [],
        data: [],
        crossoverDetected: false,
        leaderDelta3M: 0,
        maxSwingStep: 0,
        undecidedDrop: 0
      };
    }

    const hasLiveVotes = isLive && activeCounty.candidates.some(c => c.currentVotes > 0);
    const sortedCands = [...activeCounty.candidates]
      .sort((a, b) => (hasLiveVotes ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport))
      .slice(0, 4);

    const usedColors = new Set<string>();
    const seriesMeta = sortedCands.map((cand, idx) => {
      const preCand =
        baselineCounty?.candidates.find(p => normalizeName(p.name) === normalizeName(cand.name)) ||
        baselineCounty?.candidates.find(p => p.party === cand.party) ||
        cand;

      const freezeSupport = preCand.pollSupport;
      const finalSupport = hasLiveVotes ? cand.percentage : cand.pollSupport;
      const color = assignDistinctCandidateColor(cand.party, usedColors, idx);

      // Deterministic campaign drift profile across 3 months based on candidate profile & late shift
      const lateMomentum = finalSupport - freezeSupport;
      const isChallengerSurge =
        lateMomentum > 2.5 || cand.consolidationSensitivity > 0.35 || cand.turnoutSensitivity > 0.35;
      const isIncumbentOrEarlyLead = Boolean(cand.incumbent) || idx === 0 && lateMomentum < -1.5;

      // Compute realistic 7 pre-freeze support checkpoints (Sept -> 11/20)
      const baseStart = isChallengerSurge
        ? Math.max(4, freezeSupport - Math.min(8.5, 3.2 + Math.max(0, lateMomentum) * 0.55))
        : isIncumbentOrEarlyLead
        ? Math.min(68, freezeSupport + 2.8)
        : Math.max(3, freezeSupport - (idx === 0 ? 1.8 : 0.6));

      // Subtle deterministic wave per candidate so lines show realistic poll noise & momentum
      const seed = cand.number * 1.7 + idx * 2.3;
      const waveAt = (stepIdx: number) =>
        Math.sin(seed + stepIdx * 1.15) * (freezeSupport > 20 ? 1.1 : 0.65);

      const preFreezeValues = TIME_POINTS.map((pt, sIdx) => {
        if (sIdx === TIME_POINTS.length - 1) {
          return Number(freezeSupport.toFixed(1));
        }
        const t = sIdx / (TIME_POINTS.length - 1);
        const eased = isChallengerSurge ? Math.pow(t, 1.35) : t;
        const interpolated = baseStart + (freezeSupport - baseStart) * eased + waveAt(sIdx) * (1 - t * 0.6);
        return Number(Math.max(1.0, interpolated).toFixed(1));
      });

      return {
        key: `cand_${cand.id}`,
        candidate: cand,
        color,
        partyShort: PARTIES[cand.party]?.shortName || '無黨',
        preFreezeValues,
        freezeSupport: Number(freezeSupport.toFixed(1)),
        finalSupport: Number(finalSupport.toFixed(1)),
        delta3M: Number(((hasLiveVotes ? finalSupport : freezeSupport) - preFreezeValues[0]).toFixed(1))
      };
    });

    // Undecided trajectory (converging from ~26-30% in Sept down to county.undecidedRatio at 11/20)
    const freezeUndecided = activeCounty.undecidedRatio;
    const startUndecided = Math.min(34, Number((freezeUndecided + 8.6).toFixed(1)));

    const data: Array<Record<string, string | number>> = TIME_POINTS.map((pt, sIdx) => {
      const t = sIdx / (TIME_POINTS.length - 1);
      const undecidedVal =
        sIdx === TIME_POINTS.length - 1
          ? freezeUndecided
          : Number((startUndecided + (freezeUndecided - startUndecided) * Math.pow(t, 0.9)).toFixed(1));

      const row: Record<string, string | number> = {
        label: pt.label,
        subLabel: pt.subLabel,
        undecided: undecidedVal
      };
      seriesMeta.forEach(meta => {
        row[meta.key] = meta.preFreezeValues[sIdx];
      });
      return row;
    });

    // Append final election day checkpoint when in live_sim mode with live votes
    if (hasLiveVotes) {
      const electionRow: Record<string, string | number> = {
        label: '11/28開票',
        subLabel: '11/28 實際開票結果',
        undecided: 0
      };
      seriesMeta.forEach(meta => {
        electionRow[meta.key] = meta.finalSupport;
      });
      data.push(electionRow);
    }

    // Detect if #1 and #2 ever crossed during the 3-month trajectory
    let crossoverDetected = false;
    if (seriesMeta.length >= 2) {
      const k1 = seriesMeta[0].key;
      const k2 = seriesMeta[1].key;
      let prevSign: number | null = null;
      for (const row of data) {
        const diff = Number(row[k1]) - Number(row[k2]);
        const sign = diff === 0 ? 0 : diff > 0 ? 1 : -1;
        if (prevSign !== null && sign !== 0 && sign !== prevSign) {
          crossoverDetected = true;
          break;
        }
        if (sign !== 0) prevSign = sign;
      }
    }

    // Compute max single-interval swing among top 2 candidates
    let maxSwingStep = 0;
    seriesMeta.slice(0, 2).forEach(meta => {
      for (let i = 1; i < data.length; i++) {
        const stepDiff = Math.abs(Number(data[i][meta.key]) - Number(data[i - 1][meta.key]));
        if (stepDiff > maxSwingStep) maxSwingStep = stepDiff;
      }
    });

    const leaderDelta3M = seriesMeta[0]?.delta3M ?? 0;
    const undecidedDrop = Number((startUndecided - freezeUndecided).toFixed(1));

    return {
      seriesMeta,
      data,
      crossoverDetected,
      leaderDelta3M,
      maxSwingStep: Number(maxSwingStep.toFixed(1)),
      undecidedDrop
    };
  }, [activeCounty, baselineCounty, isLive]);

  if (!activeCounty) return null;

  const featuredCounties = FEATURED_COUNTY_IDS.map(id => counties.find(c => c.id === id)).filter(
    (c): c is CountyElectionData => Boolean(c)
  );

  return (
    <section
      aria-label="候選人過去三個月民調支持度變化軌跡"
      className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 sm:p-4 space-y-3"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-2.5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <TrendingUp className="w-4 h-4 text-sky-400 shrink-0" />
            <h3 className="text-sm font-bold text-white">
              選區候選人近三個月民調支持度變化軌跡（9月 – 11月）
            </h3>
            {trajectory.crossoverDetected && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/80 text-rose-300 border border-rose-700/70 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                偵測到死亡交叉／領先易主
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            追蹤「{activeCounty.name}」主要候選人 9 月初至 11/20 封關民調之支持度消長與{isLive ? ' 11/28 實際開票收斂軌跡' : '選前波動幅度'}
          </p>
        </div>

        {/* County Dropdown + Toggle Undecided + Open Detail */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="切換分析選區"
            value={activeCounty.id}
            onChange={(e) => {
              setChartCountyId(e.target.value);
              setFocusedCandKey(null);
            }}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            {counties.map(c => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.category})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowUndecidedLine(prev => !prev)}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showUndecidedLine
                ? 'bg-slate-800 border-slate-600 text-slate-100'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {showUndecidedLine ? '隱藏未表態線' : '顯示未表態線'}
          </button>

          {onOpenCountyDetail && (
            <button
              type="button"
              onClick={() => onOpenCountyDetail(activeCounty.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3 h-3" />
              <span>選區詳情</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Featured County Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <span className="text-[11px] text-slate-400 shrink-0 mr-1">熱門觀察選區：</span>
        {featuredCounties.map(c => {
          const isActive = c.id === activeCounty.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setChartCountyId(c.id);
                setFocusedCandKey(null);
              }}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-500 font-bold'
                  : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Candidate Volatility Summary Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {trajectory.seriesMeta.map(meta => {
          const isPositive = meta.delta3M >= 0;
          const isFocused = focusedCandKey === meta.key;
          return (
            <button
              key={meta.key}
              type="button"
              onClick={() => setFocusedCandKey(prev => (prev === meta.key ? null : meta.key))}
              className={`p-2 rounded-lg border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                isFocused
                  ? 'bg-slate-800/90 border-sky-400 ring-1 ring-sky-400/40'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <CandidateAvatar name={meta.candidate.name} party={meta.candidate.party} size="xs" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="text-xs font-bold text-white truncate">{meta.candidate.name}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">{meta.partyShort}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">
                    9月 {meta.preFreezeValues[0]}% → {isLive ? `實得 ${meta.finalSupport}%` : `封關 ${meta.freezeSupport}%`}
                  </div>
                </div>
              </div>

              <div
                className={`text-right font-mono tabular-nums shrink-0 text-xs font-black inline-flex items-center ${
                  isPositive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                <span>{isPositive ? `+${meta.delta3M}%` : `${meta.delta3M}%`}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recharts Multi-Line Polling Trajectory Chart */}
      <div className="h-64 sm:h-72 w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trajectory.data} margin={{ top: 10, right: 16, left: -14, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'var(--color-slate-300)', fontSize: 11 }}
              axisLine={{ stroke: 'var(--color-slate-700)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--color-slate-400)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              domain={[0, 'auto']}
              unit="%"
            />
            <ReferenceLine
              x="11/20封關"
              stroke="var(--color-amber-400)"
              strokeDasharray="4 4"
              strokeOpacity={0.7}
              label={{
                value: '民調封關線',
                position: 'top',
                fill: 'var(--color-amber-400)',
                fontSize: 10
              }}
            />
            <Tooltip
              cursor={{ stroke: 'var(--color-slate-500)', strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const row = payload[0]?.payload;
                return (
                  <div className="bg-slate-950/95 border border-slate-700 rounded-lg p-2.5 text-[11px] shadow-2xl space-y-1.5 min-w-[205px]">
                    <div className="font-bold text-white border-b border-slate-800 pb-1">
                      {activeCounty.name} · {row.subLabel}
                    </div>
                    <div className="space-y-1">
                      {trajectory.seriesMeta.map(meta => (
                        <div key={meta.key} className="flex items-center justify-between gap-4 font-mono tabular-nums">
                          <span className="flex items-center gap-1.5 text-slate-200 font-sans">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: meta.color }}
                            />
                            <span>
                              {meta.candidate.name} ({meta.partyShort})
                            </span>
                          </span>
                          <span className="font-bold text-white">{row[meta.key]}%</span>
                        </div>
                      ))}
                      {showUndecidedLine && (
                        <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800/80 text-slate-400 font-mono tabular-nums">
                          <span className="font-sans">未表態選民</span>
                          <span>{row.undecided}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              }}
            />
            {trajectory.seriesMeta.map(meta => {
              const dimmed = focusedCandKey !== null && focusedCandKey !== meta.key;
              return (
                <Line
                  key={meta.key}
                  type="monotone"
                  dataKey={meta.key}
                  name={`${meta.candidate.name} (${meta.partyShort})`}
                  stroke={meta.color}
                  strokeWidth={dimmed ? 1.5 : 2.75}
                  strokeOpacity={dimmed ? 0.28 : 1}
                  dot={{ r: dimmed ? 2 : 3.5, fill: meta.color, strokeWidth: 0 }}
                  activeDot={{ r: 5.5, stroke: '#ffffff', strokeWidth: 1.5 }}
                />
              );
            })}
            {showUndecidedLine && (
              <Line
                type="monotone"
                dataKey="undecided"
                name="未表態率"
                stroke="#64748b"
                strokeWidth={1.75}
                strokeDasharray="5 4"
                strokeOpacity={focusedCandKey ? 0.25 : 0.85}
                dot={{ r: 2.5, fill: '#64748b', strokeWidth: 0 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Trajectory Analytics Strip */}
      <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            最大單期波動：<strong className="text-sky-300">±{trajectory.maxSwingStep}%</strong>
          </span>
          <span>
            未表態收斂：<strong className="text-amber-300">-{trajectory.undecidedDrop}%</strong>（於封關前流出）
          </span>
          <span>
            格局研判：<strong className="text-slate-200 font-sans">{activeCounty.ratingLabel}</strong>
          </span>
        </div>
        <span className="text-[10px] text-slate-400 font-sans">
          點擊上方候選人卡片可單獨突顯曲線
        </span>
      </div>
    </section>
  );
};
