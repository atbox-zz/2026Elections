import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell
} from 'recharts';
import { CountyElectionData, PartyId } from '../types/election';
import { INITIAL_COUNTIES } from '../data/countiesData';
import { PARTIES } from '../data/parties';
import { GitCompare, AlertTriangle, CheckCircle2, ArrowRight, TrendingUp } from 'lucide-react';

interface ForecastVsActualAnalysisProps {
  counties: CountyElectionData[];
  onSelectCounty: (countyId: string) => void;
  systemMode?: 'forecast' | 'live_sim';
}

interface CountyComparisonRow {
  id: string;
  name: string;
  ratingLabel: string;
  undecidedRatio: number;
  preWinnerParty: PartyId;
  preWinnerName: string;
  preWinnerPct: number;
  postWinnerParty: PartyId;
  postWinnerName: string;
  postWinnerPct: number;
  stationsPct: number;
  kmtPre: number | null;
  kmtPost: number | null;
  kmtDiff: number | null;
  dppPre: number | null;
  dppPost: number | null;
  dppDiff: number | null;
  maxAbsPartyError: number;
  isSeatFlipped: boolean;
  isPartyTagMismatchOnly: boolean;
  isSamePerson: boolean;
  discrepancyNote: string;
}

export const ForecastVsActualAnalysis: React.FC<ForecastVsActualAnalysisProps> = ({
  counties,
  onSelectCounty,
  systemMode = 'live_sim'
}) => {
  const [tableFilter, setTableFilter] = useState<'all' | 'flipped' | 'large_error' | 'accurate'>('all');

  const analysis = useMemo(() => {
    const preMap = new Map<string, CountyElectionData>();
    INITIAL_COUNTIES.forEach(c => preMap.set(c.id, c));

    const preSeatCounts: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const postSeatCounts: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const preVoteTotals: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const postVoteTotals: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };

    let totalPreVotes = 0;
    let totalPostVotes = 0;
    const kmtErrors: number[] = [];
    const dppErrors: number[] = [];

    const normalizeName = (name: string) => name.replace(/溫/g, '温').replace(/\s+/g, '').trim();

    const rows: CountyComparisonRow[] = counties.map(post => {
      const pre = preMap.get(post.id) || post;

      // Pre-election seats & projected votes
      const preWinnerParty = pre.predictedWinnerParty;
      const preBucket: 'KMT' | 'DPP' | 'TPP' | 'IND' =
        preWinnerParty === 'KMT' || preWinnerParty === 'DPP' || preWinnerParty === 'TPP' ? preWinnerParty : 'IND';
      preSeatCounts[preBucket] += 1;

      pre.candidates.forEach(cand => {
        const estVotes = Math.round((cand.pollSupport / 100) * pre.eligibleVoters * (pre.expectedTurnout / 100));
        totalPreVotes += estVotes;
        if (cand.party === 'KMT') preVoteTotals.KMT += estVotes;
        else if (cand.party === 'DPP') preVoteTotals.DPP += estVotes;
        else if (cand.party === 'TPP') preVoteTotals.TPP += estVotes;
        else preVoteTotals.IND += estVotes;
      });

      const preSorted = [...pre.candidates].sort((a, b) => b.pollSupport - a.pollSupport);
      const preLead = preSorted[0];

      // Post-election (actual live / final) seats & votes
      const postSorted = [...post.candidates].sort((a, b) =>
        systemMode === 'live_sim' ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
      );
      const postLead = postSorted[0];
      const hasLiveVotes = post.candidates.some(c => c.currentVotes > 0);

      let postWinnerParty: PartyId = pre.predictedWinnerParty;
      let postWinnerName = pre.predictedWinnerName;
      let postWinnerPct = preLead?.pollSupport ?? 0;

      if (systemMode === 'live_sim' && hasLiveVotes && postLead) {
        if (post.winnerAnnounced && post.winnerCandidateId) {
          const w = post.candidates.find(c => c.id === post.winnerCandidateId) || postLead;
          postWinnerParty = w.party;
          postWinnerName = w.name;
          postWinnerPct = w.percentage;
        } else {
          postWinnerParty = postLead.party;
          postWinnerName = postLead.name;
          postWinnerPct = postLead.percentage;
        }
      }

      const postBucket: 'KMT' | 'DPP' | 'TPP' | 'IND' =
        postWinnerParty === 'KMT' || postWinnerParty === 'DPP' || postWinnerParty === 'TPP' ? postWinnerParty : 'IND';
      postSeatCounts[postBucket] += 1;

      post.candidates.forEach(cand => {
        const v =
          systemMode === 'live_sim'
            ? cand.currentVotes
            : Math.round((cand.pollSupport / 100) * post.eligibleVoters * (post.expectedTurnout / 100));
        totalPostVotes += v;
        if (cand.party === 'KMT') postVoteTotals.KMT += v;
        else if (cand.party === 'DPP') postVoteTotals.DPP += v;
        else if (cand.party === 'TPP') postVoteTotals.TPP += v;
        else postVoteTotals.IND += v;
      });

      const kmtPreCand = pre.candidates.find(c => c.party === 'KMT');
      const kmtPostCand = post.candidates.find(c => c.party === 'KMT');
      const dppPreCand = pre.candidates.find(c => c.party === 'DPP');
      const dppPostCand = post.candidates.find(c => c.party === 'DPP');

      const kmtPre = kmtPreCand ? kmtPreCand.pollSupport : null;
      const kmtPost = kmtPostCand ? (systemMode === 'live_sim' && hasLiveVotes ? kmtPostCand.percentage : kmtPostCand.pollSupport) : null;
      const kmtDiff = kmtPre !== null && kmtPost !== null ? Number((kmtPost - kmtPre).toFixed(1)) : null;

      const dppPre = dppPreCand ? dppPreCand.pollSupport : null;
      const dppPost = dppPostCand ? (systemMode === 'live_sim' && hasLiveVotes ? dppPostCand.percentage : dppPostCand.pollSupport) : null;
      const dppDiff = dppPre !== null && dppPost !== null ? Number((dppPost - dppPre).toFixed(1)) : null;

      if (kmtDiff !== null) kmtErrors.push(Math.abs(kmtDiff));
      if (dppDiff !== null) dppErrors.push(Math.abs(dppDiff));

      const isSamePerson = Boolean(
        preLead && postWinnerName && normalizeName(preLead.name) === normalizeName(postWinnerName)
      );
      const isSeatFlipped = preBucket !== postBucket;
      const isPartyTagMismatchOnly = isSeatFlipped && isSamePerson;
      const leaderDiff = Number((postWinnerPct - (preLead?.pollSupport ?? 0)).toFixed(1));
      const maxAbsPartyError = Math.max(
        kmtDiff !== null ? Math.abs(kmtDiff) : 0,
        dppDiff !== null ? Math.abs(dppDiff) : 0,
        Math.abs(leaderDiff)
      );

      let discrepancyNote = '政黨勝負與民調預估方向一致';
      if (isPartyTagMismatchOnly) {
        discrepancyNote = `人選命中(${postWinnerName})，但選前誤列為${PARTIES[preWinnerParty].shortName}且低估得票率 +${leaderDiff.toFixed(1)}%`;
      } else if (isSeatFlipped) {
        if (post.status === 'safe_kmt' || post.status === 'safe_dpp') {
          discrepancyNote = '原列安全優勢區卻出現結構鬆動翻盤';
        } else if (preLead && postWinnerName && normalizeName(preLead.name) !== normalizeName(postWinnerName) && preWinnerParty === postWinnerParty) {
          discrepancyNote = '同黨人選替換與地方組織動員變化';
        } else if (post.undecidedRatio >= 18) {
          discrepancyNote = `高未表態率(${post.undecidedRatio}%)於最後階段向${PARTIES[postWinnerParty].shortName}集中`;
        } else {
          discrepancyNote = '選戰人選變動與五五波交叉翻轉';
        }
      } else if (maxAbsPartyError >= 8) {
        discrepancyNote = `未表態選民與現任基本盤回流，致得票率顯著高／低於封關民調`;
      }

      return {
        id: post.id,
        name: post.name,
        ratingLabel: post.ratingLabel,
        undecidedRatio: post.undecidedRatio,
        preWinnerParty,
        preWinnerName: pre.predictedWinnerName,
        preWinnerPct: preLead?.pollSupport ?? 0,
        postWinnerParty,
        postWinnerName,
        postWinnerPct: Number(postWinnerPct.toFixed(1)),
        stationsPct: post.stationsTotal > 0 ? Number(((post.stationsReported / post.stationsTotal) * 100).toFixed(1)) : 0,
        kmtPre,
        kmtPost: kmtPost !== null ? Number(kmtPost.toFixed(1)) : null,
        kmtDiff,
        dppPre,
        dppPost: dppPost !== null ? Number(dppPost.toFixed(1)) : null,
        dppDiff,
        maxAbsPartyError: Number(maxAbsPartyError.toFixed(1)),
        isSeatFlipped,
        isPartyTagMismatchOnly,
        isSamePerson,
        discrepancyNote
      };
    });

    const partyVoteComparison = (['KMT', 'DPP', 'TPP', 'IND'] as const).map(pid => {
      const prePct = totalPreVotes > 0 ? Number(((preVoteTotals[pid] / totalPreVotes) * 100).toFixed(2)) : 0;
      const postPct = totalPostVotes > 0 ? Number(((postVoteTotals[pid] / totalPostVotes) * 100).toFixed(2)) : 0;
      return {
        partyId: pid,
        name: pid === 'IND' ? '無黨／其他' : PARTIES[pid].shortName,
        color: PARTIES[pid].color,
        preSeats: preSeatCounts[pid],
        postSeats: postSeatCounts[pid],
        seatDelta: postSeatCounts[pid] - preSeatCounts[pid],
        preVotePct: prePct,
        postVotePct: postPct,
        votePctDelta: Number((postPct - prePct).toFixed(2))
      };
    });

    const kmtMae = kmtErrors.length > 0 ? Number((kmtErrors.reduce((a, b) => a + b, 0) / kmtErrors.length).toFixed(1)) : 0;
    const dppMae = dppErrors.length > 0 ? Number((dppErrors.reduce((a, b) => a + b, 0) / dppErrors.length).toFixed(1)) : 0;

    const flippedCount = rows.filter(r => r.isSeatFlipped).length;
    const trueOutcomeFlipped = rows.filter(r => r.isSeatFlipped && !r.isPartyTagMismatchOnly).length;
    const hitRatePct = Number((((rows.length - flippedCount) / (rows.length || 1)) * 100).toFixed(1));

    // Top 10 counties by absolute party/leader vote share discrepancy
    const topDiscrepancyBars = [...rows]
      .sort((a, b) => b.maxAbsPartyError - a.maxAbsPartyError)
      .slice(0, 10)
      .map(r => {
        const primaryShift =
          r.postWinnerParty === 'KMT' && r.kmtDiff !== null
            ? r.kmtDiff
            : r.postWinnerParty === 'DPP' && r.dppDiff !== null
            ? r.dppDiff
            : Number((r.postWinnerPct - r.preWinnerPct).toFixed(1));
        return {
          id: r.id,
          name: r.name,
          shift: primaryShift,
          absError: r.maxAbsPartyError,
          winnerParty: r.postWinnerParty,
          color: PARTIES[r.postWinnerParty]?.color || '#64748b',
          isFlipped: r.isSeatFlipped
        };
      });

    return {
      rows,
      partyVoteComparison,
      topDiscrepancyBars,
      kmtMae,
      dppMae,
      flippedCount,
      trueOutcomeFlipped,
      hitRatePct
    };
  }, [counties, systemMode]);

  const filteredRows = useMemo(() => {
    return analysis.rows.filter(r => {
      if (tableFilter === 'flipped') return r.isSeatFlipped;
      if (tableFilter === 'large_error') return r.maxAbsPartyError >= 5;
      if (tableFilter === 'accurate') return !r.isSeatFlipped;
      return true;
    });
  }, [analysis.rows, tableFilter]);

  const formatSigned = (val: number | null, suffix = '%') => {
    if (val === null) return '—';
    const prefix = val > 0 ? '+' : '';
    return `${prefix}${val.toFixed(1)}${suffix}`;
  };

  return (
    <section
      aria-label="選前預估與開票結果誤差點分析"
      className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-5"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-sky-400 shrink-0" />
            <h2 className="font-bold text-base sm:text-lg text-white">
              選前預估 vs 開票結果：政黨版圖與誤差點分析
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            即時對比 2026 封關民調預估基準與中選會開票實況，拆解席次翻轉、政黨得票率偏離與未表態選民流向誤差
          </p>
        </div>

        <div className="text-xs font-mono text-slate-300 tabular-nums whitespace-nowrap">
          <span>預估命中 {22 - analysis.flippedCount} / 22 縣市</span>
          <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
          <span className="text-amber-400">版圖變動 {analysis.flippedCount} 縣市</span>
        </div>
      </div>

      {/* 1. Headline KPI Comparison Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 font-medium">政黨席次預估命中率</span>
          <div className="text-2xl font-black text-white font-mono tabular-nums mt-1">
            {analysis.hitRatePct}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
            {22 - analysis.flippedCount} 縣市命中 · 實質翻盤 {analysis.trueOutcomeFlipped} 席
          </p>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 font-medium">開票實況政黨席次版圖</span>
          <div className="text-xl sm:text-2xl font-black text-amber-400 font-mono tabular-nums mt-1">
            藍{analysis.partyVoteComparison.find(p => p.partyId === 'KMT')?.postSeats ?? 0} · 綠
            {analysis.partyVoteComparison.find(p => p.partyId === 'DPP')?.postSeats ?? 0} · 白
            {analysis.partyVoteComparison.find(p => p.partyId === 'TPP')?.postSeats ?? 0} · 無
            {analysis.partyVoteComparison.find(p => p.partyId === 'IND')?.postSeats ?? 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {analysis.flippedCount > 0
              ? `共 ${analysis.flippedCount} 縣市出現政黨席次互換或標籤差異`
              : '各縣市席次分布與選前預測完全吻合'}
          </p>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 font-medium">藍綠民調平均誤差 (MAE)</span>
          <div className="text-xl sm:text-2xl font-black text-sky-400 font-mono tabular-nums mt-1">
            ±{analysis.kmtMae}% / ±{analysis.dppMae}%
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            國民黨平均誤差 ±{analysis.kmtMae}% · 民進黨 ±{analysis.dppMae}%
          </p>
        </div>

        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 font-medium">單一縣市最大得票偏離</span>
          <div className="text-xl sm:text-2xl font-black text-rose-400 font-mono tabular-nums mt-1">
            {analysis.topDiscrepancyBars[0]
              ? `${analysis.topDiscrepancyBars[0].shift > 0 ? '+' : ''}${analysis.topDiscrepancyBars[0].shift.toFixed(1)}%`
              : '0.0%'}
            {analysis.topDiscrepancyBars[1]
              ? ` / ${analysis.topDiscrepancyBars[1].shift > 0 ? '+' : ''}${analysis.topDiscrepancyBars[1].shift.toFixed(1)}%`
              : ''}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            {analysis.topDiscrepancyBars[0]?.name || '—'}
            {analysis.topDiscrepancyBars[1] ? `、${analysis.topDiscrepancyBars[1].name}` : ''}
            {' '}開票率偏離封關基準最顯著
          </p>
        </div>
      </div>

      {/* 2. Side-by-side Party Territory Table & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: National Vote Share Pre vs Post BarChart */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              <span>全國政黨得票率：選前預估 vs 實際開票</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">單位：%</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analysis.partyVoteComparison}
                margin={{ top: 8, right: 12, left: -16, bottom: 2 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.7} />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
                <YAxis unit="%" domain={[0, 60]} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px'
                  }}
                  formatter={(val: any, name: any) => [`${Number(val).toFixed(2)}%`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="preVotePct" name="選前預估得票率" fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="postVotePct" name="投票後實際得票率" radius={[4, 4, 0, 0]}>
                  {analysis.partyVoteComparison.map(entry => (
                    <Cell key={`post-bar-${entry.partyId}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Compact Seat & Vote Delta Comparison */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
            {analysis.partyVoteComparison.map(p => (
              <div key={p.partyId} className="space-y-0.5">
                <div className="font-bold flex items-center gap-1" style={{ color: p.color }}>
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                  <span>{p.name}</span>
                </div>
                <div className="font-mono text-slate-200 tabular-nums flex items-center gap-1">
                  <span>{p.preSeats}</span>
                  <ArrowRight className="w-3 h-3 text-slate-500" />
                  <span className="font-bold text-white">{p.postSeats} 席</span>
                </div>
                <div
                  className={`font-mono tabular-nums ${
                    p.votePctDelta > 0 ? 'text-emerald-400' : p.votePctDelta < 0 ? 'text-rose-400' : 'text-slate-400'
                  }`}
                >
                  得票 {p.votePctDelta > 0 ? `+${p.votePctDelta}` : p.votePctDelta}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Top 10 Largest County Discrepancies BarChart */}
        <div className="lg:col-span-6 bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>各縣市領先政黨／勝選者「實際 vs 民調」最大偏離排行</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">百分點 (pp)</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analysis.topDiscrepancyBars}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 6, bottom: 2 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[-20, 22]}
                  unit="%"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={56}
                  stroke="#64748b"
                  tick={{ fill: '#e2e8f0', fontSize: 11 }}
                />
                <ReferenceLine x={0} stroke="#475569" strokeWidth={1.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '10px',
                    fontSize: '12px'
                  }}
                  formatter={(val: any) => [`${Number(val) > 0 ? '+' : ''}${Number(val).toFixed(1)}%`, '實際相對預估偏離']}
                />
                <Bar dataKey="shift" name="領先者得票偏離" radius={[0, 4, 4, 0]}>
                  {analysis.topDiscrepancyBars.map(entry => (
                    <Cell key={`diff-bar-${entry.id}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Five Key Root-Cause Discrepancy Points */}
      <div className="space-y-2.5">
        <h3 className="text-xs sm:text-sm font-bold text-white">
          五大誤差來源診斷（Why Forecasts Diverged）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sky-400">01. 高未表態選民「最後鐘擺效應」</span>
              <span className="font-mono text-slate-400 tabular-nums">新北 · 台中 · 雲林</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              選前未表態達 18.5%–21.4% 的都會激戰區出現方向分化：新北市藍白合與隱性藍票在最後關頭集中李四川（民調 42.8% → 實得 51.21%，+8.4% 翻盤）；台中市則由綠營屯區動員推升何欣純（43.5% → 50.68%，+7.2% 逆轉）；雲林縣劉建國以 49.21% 險勝張嘉郡 49.16%（僅差 0.05%）。
            </p>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-400">02. 傳統安全區基本盤鬆動誤判</span>
              <span className="font-mono text-slate-400 tabular-nums">新竹縣 (最大翻盤)</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              選前將新竹縣列為「藍營穩定」（徐欣瑩 54.2% vs 鄭朝方 38.6%），卻低估藍營內部派系裂痕與竹北新興科技通勤族的外溢效應，開票呈現藍 -13.8%、綠 +18.8% 的強烈交叉翻盤（鄭朝方 57.35% 勝徐欣瑩 40.38%）。
            </p>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-teal-400">03. 政黨歸屬標籤與在野集中誤差</span>
              <span className="font-mono text-slate-400 tabular-nums">新竹市 (+19.2%)</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              選前模型將高虹安歸類於民眾黨（預估 38.2%），實際中選會登記為「無黨籍」使民眾黨帳面席次歸零；且選前高達 22% 未表態選票實質高度集中反綠陣營，推升最終得票達 57.44%。
            </p>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-400">04. 人選替換與地方派系分票偏差</span>
              <span className="font-mono text-slate-400 tabular-nums">澎湖 · 花蓮</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              澎湖縣選前以陳光復（45.8%）為基線，實際民進黨由吳淑瑾（31.34%）出戰致藍營陳振中（42.24%）翻盤；花蓮縣則因泛藍與無黨勢力（張峻 37.45%）分票，導致游淑貞實得 37.66%，比民調少 7.8 個百分點。
            </p>
          </div>

          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 space-y-1.5 md:col-span-2 xl:col-span-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400">05. 封關後「隱性基本盤回流」壓縮誤差（系統性低估領先者）</span>
              <span className="font-mono text-slate-400 tabular-nums">屏東 +13.3% · 台東 +12.8% · 嘉義市 +11.1% · 宜蘭 +9.5%</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              傳統電話民調受「高拒訪與未表態率（約 16%–19%）」影響，常按比例稀釋兩大黨候選人的帳面數字；實際投票時不投票者不計入分母，因此強勢執政黨或高知名度現任者開票得票率普遍較封關民調上修 9% 至 13%。
            </p>
          </div>
        </div>
      </div>

      {/* 4. Full 22-County Pre vs Post Discrepancy Table */}
      <div className="space-y-2.5 pt-2 border-t border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-bold text-white">
            全台 22 縣市「預估 vs 實際開票」逐區誤差對照表（點擊任一列檢視該縣市詳情）
          </h3>

          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'all', label: `全部 (${analysis.rows.length})` },
              { id: 'flipped', label: `版圖翻盤／變動 (${analysis.flippedCount})` },
              { id: 'large_error', label: '偏離 ≥5%' },
              { id: 'accurate', label: '預估命中' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTableFilter(tab.id as any)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  tableFilter === tab.id
                    ? 'bg-sky-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-2.5 px-3">縣市</th>
                  <th className="py-2.5 px-2">選前預估版圖</th>
                  <th className="py-2.5 px-2">開票領先／當選</th>
                  <th className="py-2.5 px-2 text-right text-blue-400">藍營誤差</th>
                  <th className="py-2.5 px-2 text-right text-emerald-400">綠營誤差</th>
                  <th className="py-2.5 px-2 text-right">未表態</th>
                  <th className="py-2.5 px-3">判讀與誤差成因</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRows.map(row => {
                  const preParty = PARTIES[row.preWinnerParty];
                  const postParty = PARTIES[row.postWinnerParty];
                  return (
                    <tr
                      key={row.id}
                      onClick={() => onSelectCounty(row.id)}
                      className="hover:bg-slate-900/75 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-bold text-white">{row.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                          {row.ratingLabel} · 開票 {row.stationsPct}%
                        </div>
                      </td>

                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="font-semibold" style={{ color: preParty.color }}>
                          {preParty.shortName}
                        </span>
                        <span className="text-slate-300 ml-1.5">{row.preWinnerName}</span>
                        <span className="text-slate-500 font-mono tabular-nums ml-1">
                          ({row.preWinnerPct}%)
                        </span>
                      </td>

                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="font-bold" style={{ color: postParty.color }}>
                          {postParty.shortName}
                        </span>
                        <span className="text-white font-semibold ml-1.5">{row.postWinnerName}</span>
                        <span className="text-sky-300 font-mono tabular-nums ml-1">
                          ({row.postWinnerPct}%)
                        </span>
                      </td>

                      <td
                        className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap ${
                          row.kmtDiff === null
                            ? 'text-slate-500'
                            : row.kmtDiff > 0
                            ? 'text-blue-400 font-semibold'
                            : row.kmtDiff < 0
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {formatSigned(row.kmtDiff)}
                      </td>

                      <td
                        className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap ${
                          row.dppDiff === null
                            ? 'text-slate-500'
                            : row.dppDiff > 0
                            ? 'text-emerald-400 font-semibold'
                            : row.dppDiff < 0
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {formatSigned(row.dppDiff)}
                      </td>

                      <td className="py-2.5 px-2 text-right font-mono text-slate-400 tabular-nums whitespace-nowrap">
                        {row.undecidedRatio.toFixed(1)}%
                      </td>

                      <td className="py-2.5 px-3 min-w-[240px]">
                        <div className="flex items-center gap-1.5">
                          {row.isPartyTagMismatchOnly ? (
                            <span className="text-teal-400 font-bold shrink-0">黨籍差異</span>
                          ) : row.isSeatFlipped ? (
                            <span className="text-amber-400 font-bold shrink-0 flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              翻盤誤差
                            </span>
                          ) : (
                            <span className="text-emerald-400 font-semibold shrink-0 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              命中
                            </span>
                          )}
                          <span className="text-slate-300">{row.discrepancyNote}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
