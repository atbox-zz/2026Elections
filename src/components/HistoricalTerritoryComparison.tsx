import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { CountyElectionData, PartyId } from '../types/election';
import { PARTIES } from '../data/parties';
import { ArrowRight, History, RefreshCw, Eye } from 'lucide-react';

interface HistoricalTerritoryComparisonProps {
  counties: CountyElectionData[];
  onSelectCounty: (countyId: string) => void;
  systemMode?: 'forecast' | 'live_sim';
}

type ShiftType = 'kmt_to_dpp' | 'to_kmt' | 'party_switch' | 'retained';

interface HistoricalRow {
  county: CountyElectionData;
  prevParty: PartyId;
  prevWinnerName: string;
  prevMargin: number;
  currParty: PartyId;
  currWinnerName: string;
  currPct: number;
  isChanged: boolean;
  isSamePersonSwitch: boolean;
  shiftType: ShiftType;
  shiftLabel: string;
  shiftBadgeClass: string;
}

const normalizeName = (name: string) => name.replace(/溫/g, '温').replace(/\s+/g, '').trim();

export const HistoricalTerritoryComparison: React.FC<HistoricalTerritoryComparisonProps> = ({
  counties,
  onSelectCounty,
  systemMode = 'live_sim'
}) => {
  const isLive = systemMode === 'live_sim';
  const [filterMode, setFilterMode] = useState<'all' | 'changed' | 'kmt_to_dpp' | 'to_kmt' | 'retained'>('all');

  const summary = useMemo(() => {
    const seats2022: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const seats2026: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const pop2022: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const pop2026: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    let totalVoters = 0;

    const toBucket = (p: PartyId): 'KMT' | 'DPP' | 'TPP' | 'IND' =>
      p === 'KMT' || p === 'DPP' || p === 'TPP' ? p : 'IND';

    const rows: HistoricalRow[] = counties.map(county => {
      const prevParty = county.historical2022.winnerParty;
      const prevWinnerName = county.historical2022.winnerName;
      const prevMargin = county.historical2022.marginPercent;

      const hasLiveVotes = county.candidates.some(c => c.currentVotes > 0);
      const sorted = [...county.candidates].sort((a, b) =>
        isLive && hasLiveVotes ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
      );
      const leader = sorted[0];

      let currParty: PartyId = county.predictedWinnerParty;
      let currWinnerName = county.predictedWinnerName;
      let currPct = leader?.pollSupport ?? 0;

      if (isLive && hasLiveVotes && leader) {
        if (county.winnerAnnounced && county.winnerCandidateId) {
          const w = county.candidates.find(c => c.id === county.winnerCandidateId) || leader;
          currParty = w.party;
          currWinnerName = w.name;
          currPct = w.percentage;
        } else {
          currParty = leader.party;
          currWinnerName = leader.name;
          currPct = leader.percentage;
        }
      } else if (leader) {
        currParty = leader.party;
        currWinnerName = leader.name;
        currPct = leader.pollSupport;
      }

      const b22 = toBucket(prevParty);
      const b26 = toBucket(currParty);
      seats2022[b22] += 1;
      seats2026[b26] += 1;
      pop2022[b22] += county.eligibleVoters;
      pop2026[b26] += county.eligibleVoters;
      totalVoters += county.eligibleVoters;

      const isChanged = b22 !== b26;
      const isSamePersonSwitch =
        isChanged && normalizeName(prevWinnerName) === normalizeName(currWinnerName);

      let shiftType: ShiftType = 'retained';
      let shiftLabel = '政黨維持執政';
      let shiftBadgeClass = 'text-slate-400';

      if (isSamePersonSwitch) {
        shiftType = 'party_switch';
        shiftLabel = `${PARTIES[prevParty].shortName}→${PARTIES[currParty].shortName} (同人切換)`;
        shiftBadgeClass = 'text-teal-300 font-semibold';
      } else if (isChanged) {
        if (b22 === 'KMT' && b26 === 'DPP') {
          shiftType = 'kmt_to_dpp';
          shiftLabel = '藍轉綠輪替';
          shiftBadgeClass = 'text-emerald-400 font-bold';
        } else if (b26 === 'KMT') {
          shiftType = 'to_kmt';
          shiftLabel = `${PARTIES[prevParty].shortName}轉藍輪替`;
          shiftBadgeClass = 'text-sky-400 font-bold';
        } else {
          shiftType = 'party_switch';
          shiftLabel = `${PARTIES[prevParty].shortName}→${PARTIES[currParty].shortName} 輪替`;
          shiftBadgeClass = 'text-amber-400 font-bold';
        }
      }

      return {
        county,
        prevParty,
        prevWinnerName,
        prevMargin,
        currParty,
        currWinnerName,
        currPct,
        isChanged,
        isSamePersonSwitch,
        shiftType,
        shiftLabel,
        shiftBadgeClass
      };
    });

    const partyChartData = (['KMT', 'DPP', 'TPP', 'IND'] as const).map(pid => ({
      partyId: pid,
      name: pid === 'IND' ? '無黨／其他' : PARTIES[pid].shortName,
      color: PARTIES[pid].color,
      seats2022: seats2022[pid],
      seats2026: seats2026[pid],
      seatDelta: seats2026[pid] - seats2022[pid],
      popPct2022: totalVoters > 0 ? Number(((pop2022[pid] / totalVoters) * 100).toFixed(1)) : 0,
      popPct2026: totalVoters > 0 ? Number(((pop2026[pid] / totalVoters) * 100).toFixed(1)) : 0
    }));

    const changedRows = rows.filter(r => r.isChanged);
    const kmtToDppRows = rows.filter(r => r.shiftType === 'kmt_to_dpp');
    const toKmtRows = rows.filter(r => r.shiftType === 'to_kmt');
    const samePersonSwitchRows = rows.filter(r => r.isSamePersonSwitch);
    const retainedRows = rows.filter(r => !r.isChanged);

    return {
      rows,
      seats2022,
      seats2026,
      partyChartData,
      changedRows,
      kmtToDppRows,
      toKmtRows,
      samePersonSwitchRows,
      retainedRows
    };
  }, [counties, isLive]);

  const visibleRows = useMemo(() => {
    const filtered = summary.rows.filter(r => {
      if (filterMode === 'changed') return r.isChanged;
      if (filterMode === 'kmt_to_dpp') return r.shiftType === 'kmt_to_dpp';
      if (filterMode === 'to_kmt') return r.shiftType === 'to_kmt';
      if (filterMode === 'retained') return !r.isChanged;
      return true;
    });
    // Put changed counties first when viewing all
    return [...filtered].sort((a, b) => Number(b.isChanged) - Number(a.isChanged));
  }, [summary.rows, filterMode]);

  const formatDelta = (delta: number) => (delta > 0 ? `+${delta}` : `${delta}`);

  return (
    <section
      aria-label="上屆 2022 與本屆 2026 政黨版圖比較"
      className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-sky-400 shrink-0" />
            <h2 className="font-bold text-base sm:text-lg text-white">
              上屆 (2022) vs 本屆 (2026) 政黨版圖比較
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            對照 2022 年九合一縣市長當選版圖與 2026 年{isLive ? '開票實況' : '預估版圖'}，解析政黨席次消長、執政人口涵蓋變化與縣市輪替脈絡
          </p>
        </div>

        <div className="text-xs font-mono text-slate-300 tabular-nums whitespace-nowrap">
          <span>維持執政 {summary.retainedRows.length} 縣市</span>
          <span aria-hidden="true" className="mx-2 text-slate-600">·</span>
          <span className="text-amber-400 font-bold">版圖變動 {summary.changedRows.length} 縣市</span>
        </div>
      </div>

      {/* 1. 4-Column Party Seat Shift KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {summary.partyChartData.map(item => (
          <div key={item.partyId} className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold" style={{ color: item.color }}>
                {item.name}
              </span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  item.seatDelta > 0
                    ? 'text-emerald-400'
                    : item.seatDelta < 0
                    ? 'text-rose-400'
                    : 'text-slate-400'
                }`}
              >
                {formatDelta(item.seatDelta)} 席
              </span>
            </div>

            <div className="flex items-baseline gap-2 mt-1 font-mono tabular-nums">
              <span className="text-sm text-slate-400">{item.seats2022}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span className="text-2xl font-black text-white">
                {item.seats2026} <span className="text-xs font-normal text-slate-400">席</span>
              </span>
            </div>

            <div className="text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
              執政選民佔比 {item.popPct2022}% → <span className="text-slate-200">{item.popPct2026}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Chart + Territory Flip Flow Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Grouped Bar Chart (2022 vs 2026 Seats) */}
        <div className="lg:col-span-5 bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-bold text-white">
              2022 vs 2026 各政黨執政縣市席次對比
            </h3>
            <span className="text-[11px] text-slate-400 font-mono tabular-nums">共 22 席</span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.partyChartData}
                margin={{ top: 10, right: 12, left: -18, bottom: 2 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" opacity={0.8} />
                <XAxis dataKey="name" stroke="var(--color-slate-500)" tick={{ fill: 'var(--color-slate-300)', fontSize: 11 }} />
                <YAxis domain={[0, 16]} allowDecimals={false} stroke="var(--color-slate-500)" tick={{ fill: 'var(--color-slate-400)', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-slate-900)',
                    borderColor: 'var(--color-slate-700)',
                    color: 'var(--color-slate-100)',
                    borderRadius: '10px',
                    fontSize: '12px'
                  }}
                  formatter={(val: any, name: any) => [`${val} 席`, name]}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="seats2022" name="2022 上屆席次" fill="#475569" radius={[4, 4, 0, 0]} />
                <Bar dataKey="seats2026" name={isLive ? '2026 實際席次' : '2026 預估席次'} fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Territory Transition Buckets */}
        <div className="lg:col-span-7 bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-amber-400" />
              <span>縣市版圖流動與政黨輪替結構</span>
            </h3>
            <span className="text-[11px] text-slate-400">點擊縣市檢視詳情</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {/* Blue -> Green */}
            <div className="bg-slate-900/90 border border-emerald-900/60 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-400">藍營轉綠營（政黨輪替）</span>
                <span className="font-mono font-bold text-white tabular-nums">{summary.kmtToDppRows.length} 席</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {summary.kmtToDppRows.length > 0 ? (
                  summary.kmtToDppRows.map(r => (
                    <button
                      key={`flow-${r.county.id}`}
                      type="button"
                      onClick={() => onSelectCounty(r.county.id)}
                      className="px-2 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 border border-emerald-800/70 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {r.county.name} ({r.currWinnerName})
                    </button>
                  ))
                ) : (
                  <span className="text-slate-500 text-[11px]">無藍轉綠縣市</span>
                )}
              </div>
            </div>

            {/* Green / White -> Blue */}
            <div className="bg-slate-900/90 border border-blue-900/60 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sky-400">綠白轉藍營（藍軍新奪）</span>
                <span className="font-mono font-bold text-white tabular-nums">{summary.toKmtRows.length} 席</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {summary.toKmtRows.length > 0 ? (
                  summary.toKmtRows.map(r => (
                    <button
                      key={`flow-${r.county.id}`}
                      type="button"
                      onClick={() => onSelectCounty(r.county.id)}
                      className="px-2 py-1 rounded bg-blue-950/70 hover:bg-blue-900/80 text-blue-200 border border-blue-800/70 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {r.county.name} ({PARTIES[r.prevParty].shortName}→藍 · {r.currWinnerName})
                    </button>
                  ))
                ) : (
                  <span className="text-slate-500 text-[11px]">無綠白轉藍縣市</span>
                )}
              </div>
            </div>

            {/* Same Person Party Label Switch */}
            <div className="bg-slate-900/90 border border-teal-900/60 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-teal-300">現任連任但黨籍切換</span>
                <span className="font-mono font-bold text-white tabular-nums">{summary.samePersonSwitchRows.length} 席</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {summary.samePersonSwitchRows.length > 0 ? (
                  summary.samePersonSwitchRows.map(r => (
                    <button
                      key={`flow-${r.county.id}`}
                      type="button"
                      onClick={() => onSelectCounty(r.county.id)}
                      className="px-2 py-1 rounded bg-teal-950/70 hover:bg-teal-900/80 text-teal-200 border border-teal-800/70 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      {r.county.name} {r.currWinnerName} ({PARTIES[r.prevParty].shortName}→{PARTIES[r.currParty].shortName})
                    </button>
                  ))
                ) : (
                  <span className="text-slate-500 text-[11px]">無黨籍切換縣市</span>
                )}
              </div>
            </div>

            {/* Retained */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">同政黨維持執政</span>
                <span className="font-mono font-bold text-white tabular-nums">{summary.retainedRows.length} 席</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                藍營守住北北桃基投花東連共 {summary.retainedRows.filter(r => r.currParty === 'KMT').length} 席；綠營守住南高嘉縣屏共 {summary.retainedRows.filter(r => r.currParty === 'DPP').length} 席，形成「南綠北藍、中彰竹翻轉」新格局。
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Full 22-County 2022 vs 2026 Comparison Table */}
      <div className="space-y-2.5 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-bold text-white">
            全台 22 縣市「2022 上屆 vs 2026 本屆」執政政黨對照表
          </h3>

          <div className="flex flex-wrap items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'all', label: `全部 (${summary.rows.length})` },
              { id: 'changed', label: `版圖變動 (${summary.changedRows.length})` },
              { id: 'kmt_to_dpp', label: `藍轉綠 (${summary.kmtToDppRows.length})` },
              { id: 'to_kmt', label: `綠白轉藍 (${summary.toKmtRows.length})` },
              { id: 'retained', label: `維持執政 (${summary.retainedRows.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id as any)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 font-medium ${
                  filterMode === tab.id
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
                  <th className="py-2.5 px-3 whitespace-nowrap">縣市</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">2022 上屆當選人（政黨 · 勝差）</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">2026 本屆結果（政黨 · 得票率）</th>
                  <th className="py-2.5 px-2 whitespace-nowrap">版圖變化</th>
                  <th className="py-2.5 px-3 text-right whitespace-nowrap">戰報詳情</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {visibleRows.map(row => {
                  const prevPartyInfo = PARTIES[row.prevParty];
                  const currPartyInfo = PARTIES[row.currParty];
                  return (
                    <tr
                      key={`hist-row-${row.county.id}`}
                      onClick={() => onSelectCounty(row.county.id)}
                      className={`cursor-pointer transition-colors ${
                        row.isChanged
                          ? 'bg-slate-900/45 hover:bg-slate-800/70'
                          : 'hover:bg-slate-900/60'
                      }`}
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-white">{row.county.name}</span>
                        {row.county.isMetro && (
                          <span className="ml-1.5 text-[10px] text-sky-400">六都</span>
                        )}
                      </td>

                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="font-semibold" style={{ color: prevPartyInfo.color }}>
                          {prevPartyInfo.shortName}
                        </span>
                        <span className="text-slate-200 ml-1.5">{row.prevWinnerName}</span>
                        <span className="text-slate-500 font-mono tabular-nums ml-1.5">
                          (+{row.prevMargin}%)
                        </span>
                      </td>

                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className="font-bold" style={{ color: currPartyInfo.color }}>
                          {currPartyInfo.shortName}
                        </span>
                        <span className="text-white font-semibold ml-1.5">{row.currWinnerName}</span>
                        <span className="text-sky-300 font-mono tabular-nums ml-1.5">
                          ({row.currPct.toFixed(2)}%)
                        </span>
                      </td>

                      <td className={`py-2.5 px-2 whitespace-nowrap ${row.shiftBadgeClass}`}>
                        {row.shiftLabel}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectCounty(row.county.id);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0"
                        >
                          <Eye className="w-3 h-3" />
                          <span>查看</span>
                        </button>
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
