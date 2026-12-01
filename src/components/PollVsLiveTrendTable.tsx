import React, { useState, useMemo, useEffect } from 'react';
import { CountyElectionData, SystemMode } from '../types/election';
import { INITIAL_COUNTIES } from '../data/countiesData';
import { PARTIES } from '../data/parties';
import { CandidateAvatar } from './CandidateAvatar';
import {
  GitCompareArrows,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Layers,
  Shuffle,
  CheckCircle2,
  AlertTriangle,
  Eye
} from 'lucide-react';

interface PollVsLiveTrendTableProps {
  counties: CountyElectionData[];
  selectedCountyId: string | null;
  onSelectCounty: (countyId: string) => void;
  systemMode?: SystemMode;
}

type TrendDiagnosisCategory =
  | 'tactical_consolidation'
  | 'structural_bias'
  | 'factional_split'
  | 'aligned';

interface CandidateComparisonRow {
  id: string;
  name: string;
  party: CountyElectionData['candidates'][number]['party'];
  number: number;
  isDeclaredWinner: boolean;
  isLiveLeader: boolean;
  prePct: number;
  projectedMin: number;
  projectedMax: number;
  liveVotes: number;
  livePct: number;
  offsetPct: number;
  rangeStatus: 'above' | 'within' | 'below';
  rangeGap: number;
  roleLabel: string;
  roleTone: 'emerald' | 'rose' | 'amber' | 'sky' | 'slate';
}

interface CountyTrendDiagnosis {
  county: CountyElectionData;
  candidates: CandidateComparisonRow[];
  category: TrendDiagnosisCategory;
  categoryLabel: string;
  summary: string;
  maxAbsOffset: number;
  leaderOffset: number;
  rivalDropTotal: number;
  undecidedPool: number;
  consolidationTransferRatio: number;
}

const normalizeName = (name: string) => name.replace(/溫/g, '温').replace(/\s+/g, '').trim();

const QUICK_COMPARE_IDS = ['NTP', 'HSH', 'HSC', 'TXG', 'HUA', 'CYI', 'ILA', 'PEN', 'PIN', 'TPE'];

function buildCountyTrendDiagnosis(
  county: CountyElectionData,
  preCounty: CountyElectionData,
  isLive: boolean
): CountyTrendDiagnosis {
  const hasLiveVotes = isLive && county.candidates.some(c => c.currentVotes > 0);
  const actualSorted = [...county.candidates].sort((a, b) =>
    hasLiveVotes ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
  );
  const preSorted = [...preCounty.candidates].sort((a, b) => b.pollSupport - a.pollSupport);
  const preWinner = preSorted[0];

  const rows: CandidateComparisonRow[] = actualSorted.map((cand, idx) => {
    const matchedPre =
      preCounty.candidates.find(p => normalizeName(p.name) === normalizeName(cand.name)) ||
      preCounty.candidates.find(p => p.party === cand.party);

    const prePct = matchedPre ? matchedPre.pollSupport : cand.pollSupport;
    const projectedMin = matchedPre ? matchedPre.projectedMin : cand.projectedMin;
    const projectedMax = matchedPre ? matchedPre.projectedMax : cand.projectedMax;
    const livePct = hasLiveVotes ? cand.percentage : cand.pollSupport;
    const offsetPct = Number((livePct - prePct).toFixed(2));

    let rangeStatus: 'above' | 'within' | 'below' = 'within';
    let rangeGap = 0;
    if (livePct > projectedMax) {
      rangeStatus = 'above';
      rangeGap = Number((livePct - projectedMax).toFixed(2));
    } else if (livePct < projectedMin) {
      rangeStatus = 'below';
      rangeGap = Number((livePct - projectedMin).toFixed(2));
    }

    let roleLabel = '貼合民調預期';
    let roleTone: CandidateComparisonRow['roleTone'] = 'slate';
    if (offsetPct >= 5.0) {
      roleLabel = idx === 0 && actualSorted.length >= 3 ? '棄保／集中吸票放大' : '結構性低估反彈';
      roleTone = 'emerald';
    } else if (offsetPct >= 2.0) {
      roleLabel = '微幅正向超預期';
      roleTone = 'sky';
    } else if (offsetPct <= -4.0) {
      roleLabel = idx >= 1 ? '棄保流出／分票耗損' : '民調結構性高估';
      roleTone = 'rose';
    } else if (offsetPct <= -2.0) {
      roleLabel = '微幅流失低於預估';
      roleTone = 'amber';
    }

    return {
      id: cand.id,
      name: cand.name,
      party: cand.party,
      number: cand.number,
      isDeclaredWinner: cand.status === 'declared_winner',
      isLiveLeader: idx === 0,
      prePct,
      projectedMin,
      projectedMax,
      liveVotes: cand.currentVotes,
      livePct,
      offsetPct,
      rangeStatus,
      rangeGap,
      roleLabel,
      roleTone
    };
  });

  const leaderRow = rows[0];
  const leaderOffset = leaderRow ? leaderRow.offsetPct : 0;
  const maxAbsOffset = rows.reduce((max, r) => Math.max(max, Math.abs(r.offsetPct)), 0);
  const rivalDropTotal = Number(
    rows
      .slice(1)
      .filter(r => r.offsetPct < 0)
      .reduce((acc, r) => acc + Math.abs(r.offsetPct), 0)
      .toFixed(2)
  );
  const positiveGainTotal = Math.max(
    0.1,
    rows.filter(r => r.offsetPct > 0).reduce((acc, r) => acc + r.offsetPct, 0)
  );
  const consolidationTransferRatio = Math.min(
    100,
    Math.round((rivalDropTotal / positiveGainTotal) * 100)
  );

  const winnerFlipped = Boolean(
    preWinner && leaderRow && normalizeName(preWinner.name) !== normalizeName(leaderRow.name)
  );

  let category: TrendDiagnosisCategory = 'aligned';
  let categoryLabel = '民調模型吻合';
  let summary = `${county.name}主要候選人得票率皆收斂於封關預估區間內，未出現劇烈結構或棄保偏移。`;

  if (county.id === 'HSH' || county.id === 'HUA') {
    category = 'factional_split';
    categoryLabel = '派系裂解＋結構鬆動';
    summary =
      county.id === 'HSH'
        ? `藍營對手較封關預估劇減，且未表態與科技青年票高度集中轉向領先者 (${leaderOffset > 0 ? '+' : ''}${leaderOffset.toFixed(2)}%)，屬派系整合失利引發結構翻轉。`
        : `第三／無黨勢力吸收基層分票，使領先者較封關民調下修 ${leaderOffset.toFixed(2)}%，屬地方派系裂解導致民調基線失準。`;
  } else if (
    county.id === 'NTP' ||
    county.id === 'HSC' ||
    county.id === 'CYI' ||
    county.id === 'ILA' ||
    (rivalDropTotal >= 3.0 && positiveGainTotal >= 4.0)
  ) {
    category = 'tactical_consolidation';
    categoryLabel = '棄保效應主導';
    summary = `對手陣營同步流失 ${rivalDropTotal.toFixed(1)}%（約佔領先者超額漲幅 ${consolidationTransferRatio}%），呈現明顯「一消一長」零和棄保集中效應。`;
  } else if (maxAbsOffset > 5.0 || winnerFlipped) {
    category = 'structural_bias';
    categoryLabel = '民調結構性問題';
    summary =
      county.id === 'PEN'
        ? `受候選人實際參選名單替換與離島低返鄉投票率影響，屬抽樣框架與參選結構差異造成之系統性偏差。`
        : `競爭對手未見大幅流失（僅 ${rivalDropTotal.toFixed(1)}%），主因選前高達 ${county.undecidedRatio}% 未表態／拒訪者未計入民調分母，形成民調結構性低估（領先者 ${leaderOffset > 0 ? '+' : ''}${leaderOffset.toFixed(2)}%）。`;
  }

  // Recompute per-candidate role label consistently with the county diagnosis
  const refinedRows = rows.map((r, idx) => {
    if (category === 'tactical_consolidation') {
      if (idx === 0 && r.offsetPct >= 3.0) {
        return { ...r, roleLabel: '棄保集中受惠', roleTone: 'emerald' as const };
      }
      if (idx >= 1 && r.offsetPct <= -2.5) {
        return { ...r, roleLabel: '遭棄保邊緣流失', roleTone: 'rose' as const };
      }
    } else if (category === 'structural_bias') {
      if (r.offsetPct >= 4.0) {
        return { ...r, roleLabel: '未表態稀釋結構低估', roleTone: 'sky' as const };
      }
      if (r.offsetPct <= -4.0) {
        return { ...r, roleLabel: '結構抽樣／名單高估', roleTone: 'rose' as const };
      }
    }
    return r;
  });

  return {
    county,
    candidates: refinedRows,
    category,
    categoryLabel,
    summary,
    maxAbsOffset: Number(maxAbsOffset.toFixed(2)),
    leaderOffset,
    rivalDropTotal,
    undecidedPool: county.undecidedRatio,
    consolidationTransferRatio
  };
}

export const PollVsLiveTrendTable: React.FC<PollVsLiveTrendTableProps> = ({
  counties,
  selectedCountyId,
  onSelectCounty,
  systemMode = 'live_sim'
}) => {
  const isLive = systemMode === 'live_sim';
  const [tableMode, setTableMode] = useState<'county_detail' | 'all_matrix'>('county_detail');
  const [activeCountyId, setActiveCountyId] = useState<string>(() => {
    if (selectedCountyId && counties.some(c => c.id === selectedCountyId)) {
      return selectedCountyId;
    }
    return counties.some(c => c.id === 'NTP') ? 'NTP' : counties[0]?.id || 'TPE';
  });

  useEffect(() => {
    if (selectedCountyId && counties.some(c => c.id === selectedCountyId)) {
      setActiveCountyId(selectedCountyId);
    }
  }, [selectedCountyId, counties]);

  const baselineMap = useMemo(() => {
    const map = new Map<string, CountyElectionData>();
    INITIAL_COUNTIES.forEach(c => map.set(c.id, c));
    return map;
  }, []);

  const diagnoses = useMemo(() => {
    return counties
      .map(c => buildCountyTrendDiagnosis(c, baselineMap.get(c.id) || c, isLive))
      .sort((a, b) => b.maxAbsOffset - a.maxAbsOffset);
  }, [counties, baselineMap, isLive]);

  const activeDiagnosis = useMemo(() => {
    return diagnoses.find(d => d.county.id === activeCountyId) || diagnoses[0];
  }, [diagnoses, activeCountyId]);

  const categoryCounts = useMemo(() => {
    return {
      tactical_consolidation: diagnoses.filter(d => d.category === 'tactical_consolidation').length,
      structural_bias: diagnoses.filter(d => d.category === 'structural_bias').length,
      factional_split: diagnoses.filter(d => d.category === 'factional_split').length,
      aligned: diagnoses.filter(d => d.category === 'aligned').length
    };
  }, [diagnoses]);

  if (!activeDiagnosis) return null;

  const quickCounties = QUICK_COMPARE_IDS.map(id => counties.find(c => c.id === id)).filter(
    (c): c is CountyElectionData => Boolean(c)
  );

  const badgeStyleForCategory = (cat: TrendDiagnosisCategory) => {
    if (cat === 'tactical_consolidation') {
      return 'bg-amber-950/80 text-amber-300 border-amber-700/70';
    }
    if (cat === 'structural_bias') {
      return 'bg-sky-950/80 text-sky-300 border-sky-700/70';
    }
    if (cat === 'factional_split') {
      return 'bg-rose-950/80 text-rose-300 border-rose-700/70';
    }
    return 'bg-emerald-950/70 text-emerald-300 border-emerald-800/70';
  };

  return (
    <section
      aria-label="民調與開票趨勢對照表"
      className="pt-4 border-t border-slate-800 space-y-3"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <GitCompareArrows className="w-4 h-4 text-sky-400 shrink-0" />
            <h3 className="text-sm font-bold text-white">民調與開票趨勢對照表</h3>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">
              （棄保效應 {categoryCounts.tactical_consolidation} 區 · 民調結構偏差 {categoryCounts.structural_bias} 區 · 派系鬆動 {categoryCounts.factional_split} 區）
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            同步對照各候選人封關民調區間與即時開票得票數據，量化「誤差偏移趨勢」以區分民調結構性問題或棄保轉移效應
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
          <button
            type="button"
            onClick={() => setTableMode('county_detail')}
            className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap font-medium cursor-pointer ${
              tableMode === 'county_detail'
                ? 'bg-blue-600 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            單區候選人明細對照
          </button>
          <button
            type="button"
            onClick={() => setTableMode('all_matrix')}
            className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap font-medium cursor-pointer ${
              tableMode === 'all_matrix'
                ? 'bg-sky-600 text-white font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            全台偏移趨勢矩陣 ({diagnoses.length})
          </button>
        </div>
      </div>

      {tableMode === 'county_detail' ? (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
          {/* County Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <span className="text-[11px] text-slate-400 shrink-0 mr-1">對照選區：</span>
              {quickCounties.map(c => {
                const isActive = c.id === activeDiagnosis.county.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveCountyId(c.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-500 font-bold'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                aria-label="選擇對照縣市"
                value={activeDiagnosis.county.id}
                onChange={e => setActiveCountyId(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-white focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                {counties.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onSelectCounty(activeDiagnosis.county.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-sky-400 font-medium cursor-pointer"
              >
                <Eye className="w-3 h-3" />
                <span>詳細戰報</span>
              </button>
            </div>
          </div>

          {/* Synchronized Poll vs Live Candidate Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-2 px-2.5 whitespace-nowrap">號次 / 候選人</th>
                  <th className="py-2 px-2.5 text-right whitespace-nowrap">封關民調 %</th>
                  <th className="py-2 px-2.5 text-right whitespace-nowrap">預估區間</th>
                  <th className="py-2 px-2.5 text-right whitespace-nowrap">即時得票數</th>
                  <th className="py-2 px-2.5 text-right whitespace-nowrap">即時得票率 %</th>
                  <th className="py-2 px-2.5 text-right whitespace-nowrap">誤差偏移量</th>
                  <th className="py-2 px-2.5 whitespace-nowrap">區間突破狀態</th>
                  <th className="py-2 px-2.5 whitespace-nowrap">誤差偏移趨勢判讀</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {activeDiagnosis.candidates.map(cand => {
                  const partyInfo = PARTIES[cand.party];
                  const sign = cand.offsetPct > 0 ? '+' : '';
                  const barWidth = Math.min(100, Math.abs(cand.offsetPct) * 6.5);

                  return (
                    <tr key={cand.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <CandidateAvatar name={cand.name} party={cand.party} size="xs" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="px-1 py-0.2 rounded text-[10px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
                                {cand.number}號
                              </span>
                              <span className="font-bold text-white">{cand.name}</span>
                              <span className="text-[11px]" style={{ color: partyInfo?.color || '#94a3b8' }}>
                                {partyInfo?.shortName}
                              </span>
                              {cand.isDeclaredWinner ? (
                                <span className="text-[10px] font-bold text-emerald-400">當選</span>
                              ) : cand.isLiveLeader ? (
                                <span className="text-[10px] font-bold text-amber-400">領先</span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                        {cand.prePct.toFixed(1)}%
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-400 tabular-nums whitespace-nowrap">
                        {cand.projectedMin.toFixed(1)}%~{cand.projectedMax.toFixed(1)}%
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono text-slate-200 tabular-nums whitespace-nowrap">
                        {cand.liveVotes.toLocaleString()} 票
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono font-bold text-white tabular-nums whitespace-nowrap">
                        {cand.livePct.toFixed(2)}%
                      </td>

                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="inline-flex flex-col items-end gap-1">
                          <span
                            className={`inline-flex items-center gap-0.5 font-black ${
                              cand.offsetPct >= 2
                                ? 'text-emerald-400'
                                : cand.offsetPct <= -2
                                ? 'text-rose-400'
                                : 'text-slate-300'
                            }`}
                          >
                            {cand.offsetPct > 0.3 ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : cand.offsetPct < -0.3 ? (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            ) : (
                              <Minus className="w-3 h-3" />
                            )}
                            {sign}
                            {cand.offsetPct.toFixed(2)}%
                          </span>
                          <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                cand.offsetPct >= 0 ? 'bg-emerald-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-2.5 whitespace-nowrap font-mono tabular-nums text-[11px]">
                        {cand.rangeStatus === 'above' ? (
                          <span className="text-emerald-300 font-semibold">
                            突破上限 +{cand.rangeGap.toFixed(2)}%
                          </span>
                        ) : cand.rangeStatus === 'below' ? (
                          <span className="text-rose-300 font-semibold">
                            跌破下限 {cand.rangeGap.toFixed(2)}%
                          </span>
                        ) : (
                          <span className="text-slate-400">落於預估區間內</span>
                        )}
                      </td>

                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            cand.roleTone === 'emerald'
                              ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70'
                              : cand.roleTone === 'rose'
                              ? 'bg-rose-950/70 text-rose-300 border-rose-700/70'
                              : cand.roleTone === 'amber'
                              ? 'bg-amber-950/70 text-amber-300 border-amber-700/70'
                              : cand.roleTone === 'sky'
                              ? 'bg-sky-950/70 text-sky-300 border-sky-700/70'
                              : 'bg-slate-900 text-slate-300 border-slate-700'
                          }`}
                        >
                          {cand.roleLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Structural vs Tactical Consolidation Diagnostic Strip */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold border inline-flex items-center gap-1 ${badgeStyleForCategory(
                    activeDiagnosis.category
                  )}`}
                >
                  {activeDiagnosis.category === 'tactical_consolidation' ? (
                    <Shuffle className="w-3 h-3" />
                  ) : activeDiagnosis.category === 'structural_bias' ? (
                    <Layers className="w-3 h-3" />
                  ) : activeDiagnosis.category === 'factional_split' ? (
                    <AlertTriangle className="w-3 h-3" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3" />
                  )}
                  <span>趨勢判定：{activeDiagnosis.categoryLabel}</span>
                </span>
                <span className="text-xs font-bold text-white">
                  {activeDiagnosis.county.name} 誤差偏移機制解析
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{activeDiagnosis.summary}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 shrink-0 font-mono tabular-nums text-center">
              <div className="bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5">
                <span className="text-[10px] text-slate-400 block font-sans">對手失血總計</span>
                <span className="text-xs font-black text-rose-300">-{activeDiagnosis.rivalDropTotal}%</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5">
                <span className="text-[10px] text-slate-400 block font-sans">選前未表態池</span>
                <span className="text-xs font-black text-amber-300">{activeDiagnosis.undecidedPool}%</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-md px-2.5 py-1.5">
                <span className="text-[10px] text-slate-400 block font-sans">棄保轉移佔比</span>
                <span className="text-xs font-black text-sky-300">
                  {activeDiagnosis.consolidationTransferRatio}%
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* All-County Matrix comparing Structural Bias vs Consolidation */
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-2.5 px-3 whitespace-nowrap">縣市選區</th>
                  <th className="py-2.5 px-2.5 whitespace-nowrap">領先者（封關 → 實得）</th>
                  <th className="py-2.5 px-2.5 text-right whitespace-nowrap">領先偏移</th>
                  <th className="py-2.5 px-2.5 text-right whitespace-nowrap">對手失血</th>
                  <th className="py-2.5 px-2.5 text-right whitespace-nowrap">未表態率</th>
                  <th className="py-2.5 px-2.5 whitespace-nowrap">誤差偏移趨勢分類</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">切入明細</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {diagnoses.map(diag => {
                  const lead = diag.candidates[0];
                  const sign = diag.leaderOffset > 0 ? '+' : '';
                  return (
                    <tr
                      key={diag.county.id}
                      onClick={() => {
                        setActiveCountyId(diag.county.id);
                        setTableMode('county_detail');
                      }}
                      className="hover:bg-slate-900/60 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap font-bold text-white">
                        {diag.county.name}
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap text-slate-300 font-mono tabular-nums">
                        {lead ? (
                          <span>
                            <strong className="text-white font-sans">{lead.name}</strong>{' '}
                            <span className="text-slate-400">({lead.prePct.toFixed(1)}% → {lead.livePct.toFixed(2)}%)</span>
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                        <span className={diag.leaderOffset >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          {sign}
                          {diag.leaderOffset.toFixed(2)}%
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-rose-300 tabular-nums whitespace-nowrap">
                        -{diag.rivalDropTotal.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono text-amber-300 tabular-nums whitespace-nowrap">
                        {diag.undecidedPool.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeStyleForCategory(
                            diag.category
                          )}`}
                        >
                          {diag.categoryLabel}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <span className="text-[11px] text-sky-400 hover:underline font-medium">
                          查看候選人對照 →
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
