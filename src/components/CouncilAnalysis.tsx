import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { CountyElectionData, PartyId, SystemMode } from '../types/election';
import { PARTIES } from '../data/parties';
import { INITIAL_COUNTIES } from '../data/countiesData';
import {
  Landmark,
  Award,
  TrendingUp,
  RefreshCw,
  Search,
  CheckCircle2,
  Users,
  AlertCircle,
  MapPin
} from 'lucide-react';
import { VillageChiefList } from './VillageChiefList';

interface CouncilSummary {
  countyId: string;
  countyName: string;
  totalSeats: number;
  kmt: number;
  dpp: number;
  tpp: number;
  ind: number;
  speakerParty: 'KMT' | 'DPP' | 'IND';
  keyNote: string;
}

const BASE_COUNCIL_DATA: CouncilSummary[] = [
  { countyId: 'TPE', countyName: '台北市議會', totalSeats: 61, kmt: 29, dpp: 21, tpp: 5, ind: 6, speakerParty: 'KMT', keyNote: '民眾黨維持關鍵少數，藍營爭取單獨過半。' },
  { countyId: 'NTP', countyName: '新北市議會', totalSeats: 66, kmt: 31, dpp: 28, tpp: 3, ind: 4, speakerParty: 'KMT', keyNote: '藍綠席次咬極緊，無黨與白營牽制議長選舉。' },
  { countyId: 'TAO', countyName: '桃園市議會', totalSeats: 63, kmt: 30, dpp: 24, tpp: 2, ind: 7, speakerParty: 'KMT', keyNote: '藍營結合無黨籍掌握議事主導權。' },
  { countyId: 'TXG', countyName: '台中市議會', totalSeats: 65, kmt: 33, dpp: 24, tpp: 2, ind: 6, speakerParty: 'KMT', keyNote: '紅黑派系合作，國民黨力拼單獨或實質過半。' },
  { countyId: 'TNN', countyName: '台南市議會', totalSeats: 57, kmt: 15, dpp: 29, tpp: 1, ind: 12, speakerParty: 'DPP', keyNote: '民進黨議長保衛戰，無黨勢力具關鍵牽制力。' },
  { countyId: 'KHH', countyName: '高雄市議會', totalSeats: 65, kmt: 27, dpp: 30, tpp: 1, ind: 7, speakerParty: 'DPP', keyNote: '綠營結合友軍無黨籍議員爭取過半掌控議長席次。' },
  { countyId: 'HSC', countyName: '新竹市議會', totalSeats: 34, kmt: 12, dpp: 9, tpp: 6, ind: 7, speakerParty: 'IND', keyNote: '全台民眾黨議員佔比最高議會，三方折衝激烈。' },
  { countyId: 'CWH', countyName: '彰化縣議會', totalSeats: 54, kmt: 26, dpp: 16, tpp: 2, ind: 10, speakerParty: 'KMT', keyNote: '地方派系實力穩固，牽動議長副議長布局。' }
];

interface CecCouncilorCandidate {
  number: number;
  name: string;
  gender: string;
  votes: number;
  percentage: number;
  partyName: string;
  partyId: PartyId;
  rank: number;
  isElected: boolean;
  isWomenQuotaProtected: boolean;
  isDisplacedByWomenQuota: boolean;
  isRunnerUp: boolean;
}

interface CecCouncilorDistrict {
  yCode: string;
  districtNum: number;
  districtTitle: string;
  areaScope: string;
  cecTitle: string;
  seats: number;
  womenQuota: number;
  stationsReported: number;
  stationsTotal: number;
  isCompleted: boolean;
  cecUpdatedAt: string;
  totalVotes: number;
  lastElectedVotes: number;
  candidates: CecCouncilorCandidate[];
}

interface CecCouncilorsResponse {
  success: boolean;
  countyId: string;
  cecCode: string;
  source: string;
  fetchedAt: string;
  cecUpdatedAt: string;
  totalDistricts: number;
  completedDistricts: number;
  totalSeats: number;
  totalStationsReported: number;
  totalStationsTotal: number;
  partySeatCounts: Record<PartyId, number>;
  districts: CecCouncilorDistrict[];
  error?: string;
}

interface CouncilAnalysisProps {
  counties?: CountyElectionData[];
  systemMode?: SystemMode;
  selectedCountyId?: string | null;
}

export const CouncilAnalysis: React.FC<CouncilAnalysisProps> = ({
  counties = [],
  systemMode = 'live_sim',
  selectedCountyId
}) => {
  const isLive = systemMode === 'live_sim';

  const countyOptions = useMemo(() => {
    const src = counties.length > 0 ? counties : INITIAL_COUNTIES;
    return src.map(c => ({ id: c.id, name: c.name, isMetro: c.isMetro }));
  }, [counties]);

  const [subTab, setSubTab] = useState<'villages' | 'councilors'>('villages');
  const [activeCountyId, setActiveCountyId] = useState<string>(
    selectedCountyId || 'TPE'
  );
  const [councilorData, setCouncilorData] = useState<CecCouncilorsResponse | null>(null);
  const [loadingCouncilors, setLoadingCouncilors] = useState<boolean>(false);
  const [councilorError, setCouncilorError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [partyFilter, setPartyFilter] = useState<'ALL' | 'KMT' | 'DPP' | 'TPP' | 'OTHER'>('ALL');
  const [showMode, setShowMode] = useState<'elected' | 'all'>('elected');

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef<number>(0);

  useEffect(() => {
    if (selectedCountyId) {
      setActiveCountyId(selectedCountyId);
    }
  }, [selectedCountyId]);

  const fetchCouncilors = useCallback(async (countyId: string, forceRefresh = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const reqId = ++reqSeqRef.current;

    setLoadingCouncilors(true);
    setCouncilorError(null);
    try {
      const res = await fetch(
        `/api/cec-councilors?countyId=${encodeURIComponent(countyId)}${forceRefresh ? '&refresh=true' : ''}`,
        { signal: controller.signal }
      );
      const data: CecCouncilorsResponse = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      if (reqId !== reqSeqRef.current) return;
      setCouncilorData(data);
    } catch (err: any) {
      if (err?.name === 'AbortError' || reqId !== reqSeqRef.current) return;
      setCouncilorError(err?.message || '無法連線取得中選會議員名單');
    } finally {
      if (reqId === reqSeqRef.current) {
        setLoadingCouncilors(false);
      }
    }
  }, []);

  useEffect(() => {
    if (subTab !== 'councilors') return;
    fetchCouncilors(activeCountyId, false);
  }, [subTab, activeCountyId, fetchCouncilors]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const activeCountyName = useMemo(() => {
    return countyOptions.find(c => c.id === activeCountyId)?.name || activeCountyId;
  }, [countyOptions, activeCountyId]);

  const filteredDistricts = useMemo(() => {
    if (!councilorData) return [];
    const q = searchQuery.trim().toLowerCase();

    return councilorData.districts
      .map(d => {
        const matchesDistrict =
          q.length > 0 &&
          (d.districtTitle.toLowerCase().includes(q) || d.areaScope.toLowerCase().includes(q));

        const filteredCandidates = d.candidates.filter(cand => {
          if (showMode === 'elected' && !cand.isElected) {
            return false;
          }
          if (partyFilter === 'KMT' && cand.partyId !== 'KMT') return false;
          if (partyFilter === 'DPP' && cand.partyId !== 'DPP') return false;
          if (partyFilter === 'TPP' && cand.partyId !== 'TPP') return false;
          if (partyFilter === 'OTHER' && (cand.partyId === 'KMT' || cand.partyId === 'DPP' || cand.partyId === 'TPP')) {
            return false;
          }
          if (q.length > 0 && !matchesDistrict) {
            return (
              cand.name.toLowerCase().includes(q) ||
              cand.partyName.toLowerCase().includes(q)
            );
          }
          return true;
        });

        return {
          ...d,
          filteredCandidates,
          runnerUp: d.candidates.find(c => c.isRunnerUp) || null
        };
      })
      .filter(d => {
        if (searchQuery.trim().length > 0 || partyFilter !== 'ALL') {
          return d.filteredCandidates.length > 0;
        }
        return true;
      });
  }, [councilorData, searchQuery, partyFilter, showMode]);

  // Compute dynamic national & per-council party seat shifts driven by county vote counts
  const {
    councils,
    nationalCouncilTotal,
    kmtEst,
    dppEst,
    tppEst,
    indEst,
    totalLiveVotes
  } = useMemo(() => {
    const countyMap = new Map<string, CountyElectionData>();
    counties.forEach(c => countyMap.set(c.id, c));

    let totalVotes = 0;
    const nationalPartyVotes = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };

    counties.forEach(c => {
      c.candidates.forEach(cand => {
        totalVotes += cand.currentVotes;
        if (cand.party === 'KMT') nationalPartyVotes.KMT += cand.currentVotes;
        else if (cand.party === 'DPP') nationalPartyVotes.DPP += cand.currentVotes;
        else if (cand.party === 'TPP') nationalPartyVotes.TPP += cand.currentVotes;
        else nationalPartyVotes.IND += cand.currentVotes;
      });
    });

    const hasVoteData = totalVotes > 0;

    const adjustSeatsByVotes = (base: CouncilSummary) => {
      const county = countyMap.get(base.countyId);
      if (!county || !hasVoteData) {
        return {
          ...base,
          kmtDelta: 0,
          dppDelta: 0,
          tppDelta: 0,
          leaderVotePct: null as number | null,
          leaderParty: null as string | null
        };
      }

      const countyVotes = county.candidates.reduce((sum, c) => sum + c.currentVotes, 0);
      if (countyVotes <= 0) {
        return {
          ...base,
          kmtDelta: 0,
          dppDelta: 0,
          tppDelta: 0,
          leaderVotePct: null as number | null,
          leaderParty: null as string | null
        };
      }

      const getPartyLivePct = (party: 'KMT' | 'DPP' | 'TPP') => {
        const cand = county.candidates.find(c => c.party === party);
        return cand ? cand.percentage : 0;
      };
      const getPartyBasePct = (party: 'KMT' | 'DPP' | 'TPP') => {
        const cand = county.candidates.find(c => c.party === party);
        return cand ? cand.pollSupport : 0;
      };

      const kmtSwing = (getPartyLivePct('KMT') - getPartyBasePct('KMT')) * 0.0045;
      const dppSwing = (getPartyLivePct('DPP') - getPartyBasePct('DPP')) * 0.0045;
      const tppSwing = (getPartyLivePct('TPP') - getPartyBasePct('TPP')) * 0.0045;

      const kmtNew = Math.max(1, Math.min(base.totalSeats - 4, Math.round(base.kmt + base.totalSeats * kmtSwing)));
      const dppNew = Math.max(1, Math.min(base.totalSeats - kmtNew - 2, Math.round(base.dpp + base.totalSeats * dppSwing)));
      const tppNew = Math.max(0, Math.min(base.totalSeats - kmtNew - dppNew, Math.round(base.tpp + base.totalSeats * tppSwing)));
      const indNew = Math.max(0, base.totalSeats - kmtNew - dppNew - tppNew);

      let speakerParty: 'KMT' | 'DPP' | 'IND' = base.speakerParty;
      if (kmtNew > base.totalSeats / 2) speakerParty = 'KMT';
      else if (dppNew > base.totalSeats / 2) speakerParty = 'DPP';
      else if (kmtNew >= dppNew + 4) speakerParty = 'KMT';
      else if (dppNew >= kmtNew + 4) speakerParty = 'DPP';
      else if (Math.abs(kmtNew - dppNew) <= 3 && indNew + tppNew >= 8) speakerParty = 'IND';

      const sorted = [...county.candidates].sort((a, b) => b.currentVotes - a.currentVotes);
      const leader = sorted[0];

      return {
        ...base,
        kmt: kmtNew,
        dpp: dppNew,
        tpp: tppNew,
        ind: indNew,
        speakerParty,
        kmtDelta: kmtNew - base.kmt,
        dppDelta: dppNew - base.dpp,
        tppDelta: tppNew - base.tpp,
        leaderVotePct: leader ? leader.percentage : null,
        leaderParty: leader ? leader.party : null
      };
    };

    const updatedCouncils = BASE_COUNCIL_DATA.map(adjustSeatsByVotes);

    const majorSum = updatedCouncils.reduce(
      (acc, c) => ({
        total: acc.total + c.totalSeats,
        kmt: acc.kmt + c.kmt,
        dpp: acc.dpp + c.dpp,
        tpp: acc.tpp + c.tpp,
        ind: acc.ind + c.ind
      }),
      { total: 0, kmt: 0, dpp: 0, tpp: 0, ind: 0 }
    );

    const nationalTotal = 910;
    const remainingSeats = nationalTotal - majorSum.total;

    let kmtTotal = 395;
    let dppTotal = 285;
    let tppTotal = 42;
    let indTotal = 188;

    if (hasVoteData) {
      const majorIds = new Set(BASE_COUNCIL_DATA.map(c => c.countyId));
      const otherVotes = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
      let otherVoteSum = 0;

      counties
        .filter(c => !majorIds.has(c.id))
        .forEach(c => {
          c.candidates.forEach(cand => {
            otherVoteSum += cand.currentVotes;
            if (cand.party === 'KMT') otherVotes.KMT += cand.currentVotes;
            else if (cand.party === 'DPP') otherVotes.DPP += cand.currentVotes;
            else if (cand.party === 'TPP') otherVotes.TPP += cand.currentVotes;
            else otherVotes.IND += cand.currentVotes;
          });
        });

      const baseOtherKmt = 395 - BASE_COUNCIL_DATA.reduce((s, c) => s + c.kmt, 0);
      const baseOtherDpp = 285 - BASE_COUNCIL_DATA.reduce((s, c) => s + c.dpp, 0);
      const baseOtherTpp = 42 - BASE_COUNCIL_DATA.reduce((s, c) => s + c.tpp, 0);

      if (otherVoteSum > 0) {
        const kmtShareShift = otherVotes.KMT / otherVoteSum - 0.44;
        const dppShareShift = otherVotes.DPP / otherVoteSum - 0.34;
        const tppShareShift = otherVotes.TPP / otherVoteSum - 0.06;

        const otherKmt = Math.max(80, Math.round(baseOtherKmt + remainingSeats * kmtShareShift * 0.35));
        const otherDpp = Math.max(60, Math.round(baseOtherDpp + remainingSeats * dppShareShift * 0.35));
        const otherTpp = Math.max(8, Math.round(baseOtherTpp + remainingSeats * tppShareShift * 0.35));
        const otherInd = Math.max(0, remainingSeats - otherKmt - otherDpp - otherTpp);

        kmtTotal = majorSum.kmt + otherKmt;
        dppTotal = majorSum.dpp + otherDpp;
        tppTotal = majorSum.tpp + otherTpp;
        indTotal = majorSum.ind + otherInd;
      }
    }

    return {
      councils: updatedCouncils,
      nationalCouncilTotal: nationalTotal,
      kmtEst: kmtTotal,
      dppEst: dppTotal,
      tppEst: tppTotal,
      indEst: indTotal,
      totalLiveVotes: totalVotes
    };
  }, [counties]);

  const formatDelta = (delta: number) => {
    if (delta === 0) return null;
    return (
      <span className={`ml-1 text-[10px] font-mono ${delta > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
        ({delta > 0 ? `+${delta}` : delta})
      </span>
    );
  };

  const councilStationPct =
    councilorData && councilorData.totalStationsTotal > 0
      ? ((councilorData.totalStationsReported / councilorData.totalStationsTotal) * 100).toFixed(1)
      : '0.0';

  const councilOtherSeats = councilorData
    ? (councilorData.partySeatCounts.IND || 0) +
      (councilorData.partySeatCounts.NPP || 0) +
      (councilorData.partySeatCounts.TSP || 0)
    : 0;

  return (
    <div className="space-y-4">
      {/* Sub-view Switcher: Village Chiefs vs Councilors */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-1.5 inline-flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSubTab('villages')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
            subTab === 'villages'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <MapPin className="w-4 h-4 shrink-0" />
          <span>各地區里長當選人名單（368區）</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('councilors')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
            subTab === 'councilors'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>各縣市議員當選人名單（221選區）</span>
        </button>
      </div>

      {/* 0. Village / Neighborhood Chiefs Elected List */}
      {subTab === 'villages' && (
        <VillageChiefList counties={counties} selectedCountyId={selectedCountyId} />
      )}

      {/* 1. Official CEC 22-County Councilor Elected List */}
      {subTab === 'councilors' && (
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-400 shrink-0" />
              <h2 className="font-bold text-base sm:text-lg text-white">
                各縣市議員當選人名單（中選會即時開票）
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              即時連線中央選舉委員會（vote.cec.gov.tw）各選區議員計票結果，並依公職選罷法計算婦女保障名額
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {councilorData?.cecUpdatedAt && (
              <span className="font-mono text-emerald-400 tabular-nums">
                中選會資料時間 {councilorData.cecUpdatedAt}
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchCouncilors(activeCountyId, true)}
              disabled={loadingCouncilors}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-sky-300 border border-slate-700 font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingCouncilors ? 'animate-spin' : ''}`} />
              <span>{loadingCouncilors ? '更新中...' : '更新議員名單'}</span>
            </button>
          </div>
        </div>

        {/* 22-County Selector */}
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {countyOptions.map(c => {
              const active = c.id === activeCountyId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCountyId(c.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-blue-600 text-white border-blue-500 font-bold shadow-sm'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active County Summary & Party Seats */}
        {councilorData && councilorData.countyId === activeCountyId && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm sm:text-base font-black text-white">
                  {activeCountyName}議會
                </span>
                <span className="text-xs font-mono text-slate-300 tabular-nums">
                  應選 {councilorData.totalSeats} 席
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-xs font-mono text-sky-400 tabular-nums">
                  已開 {councilorData.totalStationsReported.toLocaleString()} / {councilorData.totalStationsTotal.toLocaleString()} 所 ({councilStationPct}%)
                </span>
                <span className="text-slate-600">·</span>
                <span className="text-xs font-mono text-emerald-400 tabular-nums">
                  已開完 {councilorData.completedDistricts} / {councilorData.totalDistricts} 選區
                </span>
              </div>
            </div>

            {/* County Councilor Party Seat Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-blue-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  國民黨
                </span>
                <span className="font-mono font-black text-base text-white tabular-nums">
                  {councilorData.partySeatCounts.KMT || 0} 席
                </span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  民進黨
                </span>
                <span className="font-mono font-black text-base text-white tabular-nums">
                  {councilorData.partySeatCounts.DPP || 0} 席
                </span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-teal-400 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                  民眾黨
                </span>
                <span className="font-mono font-black text-base text-white tabular-nums">
                  {councilorData.partySeatCounts.TPP || 0} 席
                </span>
              </div>
              <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                  無黨／其他
                </span>
                <span className="font-mono font-black text-base text-white tabular-nums">
                  {councilOtherSeats} 席
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜尋議員姓名、政黨或行政區..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg text-xs text-white placeholder-slate-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Party Filter */}
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
              {[
                { id: 'ALL', label: '全部' },
                { id: 'KMT', label: '國民黨' },
                { id: 'DPP', label: '民進黨' },
                { id: 'TPP', label: '民眾黨' },
                { id: 'OTHER', label: '無黨/其他' }
              ].map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPartyFilter(p.id as any)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                    partyFilter === p.id
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Elected Only vs All Candidates */}
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => setShowMode('elected')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showMode === 'elected'
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                當選名單
              </button>
              <button
                type="button"
                onClick={() => setShowMode('all')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showMode === 'all'
                    ? 'bg-slate-700 text-white font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                全部候選人
              </button>
            </div>
          </div>
        </div>

        {/* Loading / Error / District Lists */}
        {loadingCouncilors && (!councilorData || councilorData.countyId !== activeCountyId) ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2 bg-slate-950/60 rounded-xl border border-slate-800">
            <RefreshCw className="w-6 h-6 text-sky-400 animate-spin" />
            <span className="text-xs">正在連線中央選舉委員會載入 {activeCountyName} 各選區議員開票名單...</span>
          </div>
        ) : councilorError && (!councilorData || councilorData.countyId !== activeCountyId) ? (
          <div className="py-10 flex flex-col items-center justify-center text-amber-300 space-y-2 bg-slate-950/60 rounded-xl border border-amber-900/50">
            <AlertCircle className="w-6 h-6" />
            <span className="text-xs">{councilorError}</span>
            <button
              type="button"
              onClick={() => fetchCouncilors(activeCountyId, true)}
              className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold"
            >
              重新連線中選會
            </button>
          </div>
        ) : !councilorData || councilorData.countyId !== activeCountyId ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2 bg-slate-950/60 rounded-xl border border-slate-800">
            <RefreshCw className="w-6 h-6 text-sky-400 animate-spin" />
            <span className="text-xs">正在準備 {activeCountyName} 議員名單...</span>
          </div>
        ) : filteredDistricts.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400 bg-slate-950/60 rounded-xl border border-slate-800">
            找不到符合「{searchQuery || partyFilter}」條件的議員名單，請嘗試清除搜尋或切換政黨篩選。
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
            {filteredDistricts.map(dist => {
              const distPct =
                dist.stationsTotal > 0
                  ? ((dist.stationsReported / dist.stationsTotal) * 100).toFixed(1)
                  : '0.0';

              return (
                <div
                  key={`${activeCountyId}-${dist.yCode}`}
                  className="bg-slate-950/85 border border-slate-800 rounded-xl overflow-hidden flex flex-col"
                >
                  {/* District Header */}
                  <div className="px-3.5 py-2.5 bg-slate-900/70 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">
                          {dist.districtTitle}
                        </span>
                        {dist.areaScope && (
                          <span className="text-xs text-sky-300 truncate">
                            {dist.areaScope}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                        應選 {dist.seats} 席
                        {dist.womenQuota > 0 && ` · 婦女保障 ${dist.womenQuota} 名`}
                        <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
                        <span>
                          已開 {dist.stationsReported}/{dist.stationsTotal} 所 ({distPct}%)
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 text-xs font-semibold">
                      {dist.totalVotes === 0 ? (
                        <span className="text-slate-400">尚未開票</span>
                      ) : dist.isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          確定當選名單
                        </span>
                      ) : (
                        <span className="text-amber-300">
                          開票中 · 暫列當選
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Candidates Table */}
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-slate-800/80 text-slate-400 text-[11px]">
                          <th className="py-1.5 px-2.5 w-10">號次</th>
                          <th className="py-1.5 px-2">姓名</th>
                          <th className="py-1.5 px-2">政黨</th>
                          <th className="py-1.5 px-2 text-right">得票數</th>
                          <th className="py-1.5 px-2 text-right">得票率</th>
                          <th className="py-1.5 px-2.5 text-right">狀態</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {dist.filteredCandidates.map(cand => {
                          const partyColor = PARTIES[cand.partyId]?.color || '#64748b';
                          const shortParty =
                            cand.partyName === '無黨籍及未經政黨推薦'
                              ? '無黨籍'
                              : PARTIES[cand.partyId]?.shortName || cand.partyName;

                          return (
                            <tr
                              key={`${dist.yCode}-${cand.number}`}
                              className={`transition-colors ${
                                cand.isElected
                                  ? 'bg-slate-900/30 hover:bg-slate-900/70'
                                  : 'opacity-75 hover:bg-slate-900/40'
                              }`}
                            >
                              <td className="py-1.5 px-2.5 font-mono text-slate-400 tabular-nums">
                                {cand.number}
                              </td>
                              <td className="py-1.5 px-2 font-bold text-white whitespace-nowrap">
                                <span>{cand.name}</span>
                                <span className="ml-1 text-[10px] font-normal text-slate-500">
                                  ({cand.gender})
                                </span>
                              </td>
                              <td className="py-1.5 px-2 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 text-slate-300">
                                  <span
                                    className="w-2 h-2 rounded-full shrink-0"
                                    style={{ backgroundColor: partyColor }}
                                  />
                                  {shortParty}
                                </span>
                              </td>
                              <td className="py-1.5 px-2 text-right font-mono font-semibold text-white tabular-nums">
                                {cand.votes.toLocaleString()}
                              </td>
                              <td className="py-1.5 px-2 text-right font-mono text-slate-300 tabular-nums">
                                {cand.percentage.toFixed(2)}%
                              </td>
                              <td className="py-1.5 px-2.5 text-right whitespace-nowrap font-semibold text-[11px]">
                                {cand.isElected ? (
                                  cand.isWomenQuotaProtected ? (
                                    <span className="text-amber-300">
                                      {dist.isCompleted ? '婦女保障當選' : '婦保暫列當選'}
                                    </span>
                                  ) : (
                                    <span className={dist.isCompleted ? 'text-emerald-400' : 'text-sky-400'}>
                                      {dist.isCompleted ? '當選' : '暫列當選'}
                                    </span>
                                  )
                                ) : cand.isDisplacedByWomenQuota ? (
                                  <span className="text-rose-400">婦保調降</span>
                                ) : cand.isRunnerUp ? (
                                  <span className="text-slate-400">落選頭</span>
                                ) : (
                                  <span className="text-slate-500">未入選</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Runner-up Margin Footer when viewing elected-only */}
                  {showMode === 'elected' && dist.runnerUp && dist.lastElectedVotes > 0 && (
                    <div className="px-3.5 py-1.5 bg-slate-900/40 border-t border-slate-800/70 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums">
                      <span>
                        落選頭：{dist.runnerUp.number}號 {dist.runnerUp.name} ({dist.runnerUp.partyName === '無黨籍及未經政黨推薦' ? '無黨籍' : PARTIES[dist.runnerUp.partyId]?.shortName || dist.runnerUp.partyName}) · {dist.runnerUp.votes.toLocaleString()} 票
                      </span>
                      <span className="text-slate-300">
                        距末席差 {Math.max(0, dist.lastElectedVotes - dist.runnerUp.votes).toLocaleString()} 票
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
      )}

      {/* 2. National Council Seat Overview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-base text-white">
              {isLive && totalLiveVotes > 0
                ? '2026 全國縣市議員即時政黨版圖（依縣市長開票得票數動態推計）'
                : '2026 全國縣市議員政黨版圖與關鍵少數分析'}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            {isLive && totalLiveVotes > 0 && (
              <span className="inline-flex items-center gap-1 text-sky-300 font-mono tabular-nums">
                <TrendingUp className="w-3.5 h-3.5" />
                連動計票：{totalLiveVotes.toLocaleString()} 票
              </span>
            )}
            <span className="text-slate-400">全國22縣市議會共計 {nationalCouncilTotal} 席次</span>
          </div>
        </div>

        {/* National Stacked Bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-slate-300 mb-1.5">
            <span>
              {isLive && totalLiveVotes > 0 ? '全台縣市議員即時推計政黨版圖佔比' : '全台縣市議員席次預估政黨佔比'}
            </span>
            <span className="font-mono text-slate-400">總計 {nationalCouncilTotal} 席</span>
          </div>
          <div className="w-full h-4 bg-slate-950 rounded-lg overflow-hidden flex border border-slate-800">
            <div
              style={{ width: `${(kmtEst / nationalCouncilTotal) * 100}%` }}
              className="bg-blue-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden whitespace-nowrap"
            >
              國民黨 {kmtEst}席 ({((kmtEst / nationalCouncilTotal) * 100).toFixed(1)}%)
            </div>
            <div
              style={{ width: `${(dppEst / nationalCouncilTotal) * 100}%` }}
              className="bg-emerald-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden whitespace-nowrap"
            >
              民進黨 {dppEst}席 ({((dppEst / nationalCouncilTotal) * 100).toFixed(1)}%)
            </div>
            <div
              style={{ width: `${(tppEst / nationalCouncilTotal) * 100}%` }}
              className="bg-teal-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden whitespace-nowrap"
            >
              {tppEst >= 35 ? `民眾黨 ${tppEst}席` : `${tppEst}`}
            </div>
            <div
              style={{ width: `${(indEst / nationalCouncilTotal) * 100}%` }}
              className="bg-slate-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden whitespace-nowrap"
            >
              無黨籍/其他 {indEst}席
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3.5">
          <div className="p-3 bg-slate-950 rounded-lg border border-blue-900/40">
            <span className="text-xs text-blue-400 font-medium">國民黨議員席次</span>
            <div className="text-2xl font-black text-white tabular-nums my-0.5">
              {kmtEst} 席
              {formatDelta(kmtEst - 395)}
            </div>
            <span className="text-[11px] text-slate-400">
              佔比 {((kmtEst / nationalCouncilTotal) * 100).toFixed(1)}% · 北中東主力
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-emerald-900/40">
            <span className="text-xs text-emerald-400 font-medium">民進黨議員席次</span>
            <div className="text-2xl font-black text-white tabular-nums my-0.5">
              {dppEst} 席
              {formatDelta(dppEst - 285)}
            </div>
            <span className="text-[11px] text-slate-400">
              佔比 {((dppEst / nationalCouncilTotal) * 100).toFixed(1)}% · 南部都會優勢
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-teal-900/40">
            <span className="text-xs text-teal-400 font-medium">民眾黨議員席次</span>
            <div className="text-2xl font-black text-white tabular-nums my-0.5">
              {tppEst} 席
              {formatDelta(tppEst - 42)}
            </div>
            <span className="text-[11px] text-slate-400">
              佔比 {((tppEst / nationalCouncilTotal) * 100).toFixed(1)}% · 都會關鍵少數
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-xs text-slate-400 font-medium">無黨籍與地方派系</span>
            <div className="text-2xl font-black text-white tabular-nums my-0.5">
              {indEst} 席
              {formatDelta(indEst - 188)}
            </div>
            <span className="text-[11px] text-slate-400">
              佔比 {((indEst / nationalCouncilTotal) * 100).toFixed(1)}% · 左右議長勝負
            </span>
          </div>
        </div>
      </div>

      {/* 3. Major City Councils Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-sky-400" />
          <span>八大重點直轄市及核心縣市議會版圖一覽（點擊切換檢視議員當選名單）</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-medium">
                <th className="py-2.5 px-3">議會名稱</th>
                <th className="py-2.5 px-2">總席次</th>
                <th className="py-2.5 px-2 text-blue-400">國民黨</th>
                <th className="py-2.5 px-2 text-emerald-400">民進黨</th>
                <th className="py-2.5 px-2 text-teal-400">民眾黨</th>
                <th className="py-2.5 px-2 text-slate-300">無黨/其他</th>
                <th className="py-2.5 px-2">議長版圖</th>
                <th className="py-2.5 px-3">關鍵戰略觀察</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {councils.map(c => (
                <tr
                  key={c.countyId}
                  onClick={() => {
                    setActiveCountyId(c.countyId);
                    setSubTab('councilors');
                  }}
                  className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span>{c.countyName}</span>
                      {activeCountyId === c.countyId && (
                        <span className="text-[10px] text-sky-400 font-normal">檢視中</span>
                      )}
                    </div>
                    {c.leaderVotePct !== null && (
                      <div className="text-[10px] font-mono font-normal text-sky-400">
                        首長開票領先率 {c.leaderVotePct}%
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-2 font-mono font-bold text-white tabular-nums">{c.totalSeats}</td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-blue-400 tabular-nums">
                    {c.kmt}
                    {formatDelta(c.kmtDelta)}
                  </td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-emerald-400 tabular-nums">
                    {c.dpp}
                    {formatDelta(c.dppDelta)}
                  </td>
                  <td className="py-2.5 px-2 font-mono font-semibold text-teal-400 tabular-nums">
                    {c.tpp}
                    {formatDelta(c.tppDelta)}
                  </td>
                  <td className="py-2.5 px-2 font-mono text-slate-400 tabular-nums">{c.ind}</td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <span className={`text-[11px] font-semibold ${
                      c.speakerParty === 'KMT' ? 'text-blue-400' :
                      c.speakerParty === 'DPP' ? 'text-emerald-400' :
                      'text-slate-300'
                    }`}>
                      {c.speakerParty === 'KMT' ? '藍營掌舵' : c.speakerParty === 'DPP' ? '綠營過半' : '無黨整合'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 min-w-[220px]">{c.keyNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
