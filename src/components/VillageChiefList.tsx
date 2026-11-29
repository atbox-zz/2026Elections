import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { CountyElectionData, PartyId } from '../types/election';
import { PARTIES } from '../data/parties';
import { INITIAL_COUNTIES } from '../data/countiesData';
import {
  MapPin,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Users
} from 'lucide-react';

interface CecAreaDistrict {
  dCode: string;
  districtName: string;
  villageCount: number;
}

interface CecVillageCandidate {
  number: number;
  name: string;
  gender: string;
  votes: number;
  percentage: number;
  partyName: string;
  partyId: PartyId;
  rank: number;
  isElected: boolean;
}

interface CecVillageChiefResult {
  vCode: string;
  villageName: string;
  dCode: string;
  districtName: string;
  seats: number;
  stationsReported: number;
  stationsTotal: number;
  isCompleted: boolean;
  isTied: boolean;
  isUncontested: boolean;
  cecUpdatedAt: string;
  totalVotes: number;
  winner: CecVillageCandidate | null;
  runnerUp: CecVillageCandidate | null;
  margin: number | null;
  candidates: CecVillageCandidate[];
}

interface CecVillageChiefsResponse {
  success: boolean;
  countyId: string;
  cecCode: string;
  dCode: string;
  districtName: string;
  districts: CecAreaDistrict[];
  source: string;
  fetchedAt: string;
  cecUpdatedAt: string;
  totalVillages: number;
  completedVillages: number;
  uncontestedCount: number;
  totalStationsReported: number;
  totalStationsTotal: number;
  partySeatCounts: Record<PartyId, number>;
  villages: CecVillageChiefResult[];
  error?: string;
}

interface VillageChiefListProps {
  counties?: CountyElectionData[];
  selectedCountyId?: string | null;
}

export const VillageChiefList: React.FC<VillageChiefListProps> = ({
  counties = [],
  selectedCountyId
}) => {
  const countyOptions = useMemo(() => {
    const src = counties.length > 0 ? counties : INITIAL_COUNTIES;
    return src.map(c => ({ id: c.id, name: c.name }));
  }, [counties]);

  const [activeCountyId, setActiveCountyId] = useState<string>(selectedCountyId || 'TPE');
  const [areasMap, setAreasMap] = useState<Record<string, CecAreaDistrict[]>>({});
  const [activeDCode, setActiveDCode] = useState<string>('');
  const [villageData, setVillageData] = useState<CecVillageChiefsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [areasReady, setAreasReady] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [partyFilter, setPartyFilter] = useState<'ALL' | 'KMT' | 'DPP' | 'TPP' | 'OTHER'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'COMPLETED' | 'UNCONTESTED' | 'CLOSE'>('ALL');
  const [expandedCodes, setExpandedCodes] = useState<Set<string>>(new Set());

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef<number>(0);

  useEffect(() => {
    if (selectedCountyId) {
      setActiveCountyId(selectedCountyId);
      const list = areasMap[selectedCountyId];
      setActiveDCode(list && list.length > 0 ? list[0].dCode : '');
    }
  }, [selectedCountyId, areasMap]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/cec-areas')
      .then(r => r.json())
      .then(res => {
        if (!cancelled && res.success && res.counties) {
          setAreasMap(res.counties);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setAreasReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentTownships = useMemo(() => {
    return areasMap[activeCountyId] || (villageData?.countyId === activeCountyId ? villageData.districts : []) || [];
  }, [areasMap, activeCountyId, villageData]);

  useEffect(() => {
    if (currentTownships.length > 0) {
      const exists = currentTownships.some(t => t.dCode === activeDCode);
      if (!activeDCode || !exists) {
        setActiveDCode(currentTownships[0].dCode);
      }
    }
  }, [currentTownships, activeDCode]);

  const fetchVillageChiefs = useCallback(
    async (countyId: string, dCode: string, forceRefresh = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const reqId = ++reqSeqRef.current;

      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ countyId });
        if (dCode) params.set('dCode', dCode);
        if (forceRefresh) params.set('refresh', 'true');

        const res = await fetch(`/api/cec-village-chiefs?${params.toString()}`, {
          signal: controller.signal
        });
        const data: CecVillageChiefsResponse = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        if (reqId !== reqSeqRef.current) return;
        setVillageData(data);
        if (!dCode && data.dCode) {
          setActiveDCode(data.dCode);
        }
      } catch (err: any) {
        if (err?.name === 'AbortError' || reqId !== reqSeqRef.current) return;
        setError(err?.message || '無法連線取得中選會村里長名單');
      } finally {
        if (reqId === reqSeqRef.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (!areasReady) return;
    const knownTownships = areasMap[activeCountyId];
    if (knownTownships && knownTownships.length > 0 && !activeDCode) {
      return;
    }
    setExpandedCodes(new Set());
    fetchVillageChiefs(activeCountyId, activeDCode, false);
  }, [areasReady, activeCountyId, activeDCode, areasMap, fetchVillageChiefs]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleSelectCounty = (countyId: string) => {
    if (countyId === activeCountyId) return;
    setActiveCountyId(countyId);
    const list = areasMap[countyId];
    setActiveDCode(list && list.length > 0 ? list[0].dCode : '');
    setSearchQuery('');
  };

  const toggleExpandVillage = (vCode: string) => {
    setExpandedCodes(prev => {
      const next = new Set(prev);
      if (next.has(vCode)) next.delete(vCode);
      else next.add(vCode);
      return next;
    });
  };

  const activeCountyName = useMemo(() => {
    return countyOptions.find(c => c.id === activeCountyId)?.name || activeCountyId;
  }, [countyOptions, activeCountyId]);

  const filteredVillages = useMemo(() => {
    if (!villageData) return [];
    const q = searchQuery.trim().toLowerCase();

    return villageData.villages.filter(v => {
      if (statusFilter === 'COMPLETED' && !v.isCompleted) return false;
      if (statusFilter === 'UNCONTESTED' && !v.isUncontested) return false;
      if (statusFilter === 'CLOSE') {
        if (!v.winner || !v.runnerUp || v.totalVotes <= 0) return false;
        const marginPct = ((v.winner.votes - v.runnerUp.votes) / v.totalVotes) * 100;
        if (marginPct >= 5) return false;
      }

      if (partyFilter !== 'ALL') {
        const pid = v.winner?.partyId;
        if (!pid) return false;
        if (partyFilter === 'KMT' && pid !== 'KMT') return false;
        if (partyFilter === 'DPP' && pid !== 'DPP') return false;
        if (partyFilter === 'TPP' && pid !== 'TPP') return false;
        if (partyFilter === 'OTHER' && (pid === 'KMT' || pid === 'DPP' || pid === 'TPP')) return false;
      }

      if (q.length > 0) {
        const matchVillage = v.villageName.toLowerCase().includes(q);
        const matchCandidate = v.candidates.some(
          c => c.name.toLowerCase().includes(q) || c.partyName.toLowerCase().includes(q)
        );
        if (!matchVillage && !matchCandidate) return false;
      }

      return true;
    });
  }, [villageData, searchQuery, partyFilter, statusFilter]);

  const isCurrentData = Boolean(
    villageData &&
      villageData.countyId === activeCountyId &&
      (!activeDCode || villageData.dCode === activeDCode)
  );

  const stationPct =
    isCurrentData && villageData && villageData.totalStationsTotal > 0
      ? ((villageData.totalStationsReported / villageData.totalStationsTotal) * 100).toFixed(1)
      : '0.0';

  const otherSeats =
    isCurrentData && villageData
      ? (villageData.partySeatCounts.IND || 0) +
        (villageData.partySeatCounts.NPP || 0) +
        (villageData.partySeatCounts.TSP || 0)
      : 0;

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-400 shrink-0" />
            <h2 className="font-bold text-base sm:text-lg text-white">
              各地區村里長當選人名單（中選會即時開票）
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            涵蓋全台 22 縣市、368 鄉鎮市區及 7,781 個村里長選區，點選任意縣市與行政區即刻查詢當選名單與候選人票數
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {villageData?.cecUpdatedAt && (
            <span className="font-mono text-emerald-400 tabular-nums whitespace-nowrap">
              中選會資料時間 {villageData.cecUpdatedAt}
            </span>
          )}
          <button
            type="button"
            onClick={() => fetchVillageChiefs(activeCountyId, activeDCode, true)}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-sky-300 border border-slate-700 font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? '同步中...' : '更新里長名單'}</span>
          </button>
        </div>
      </div>

      {/* Step 1: 22-County Selector */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold text-slate-400">
          一、選擇縣市（共 22 縣市）
        </div>
        <div className="flex flex-wrap gap-1.5">
          {countyOptions.map(c => {
            const active = c.id === activeCountyId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectCounty(c.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-blue-600 text-white border-blue-500 font-bold'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Township / District Selector */}
      {currentTownships.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-800/70">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-semibold">
              二、選擇{activeCountyName}行政區／鄉鎮市（共 {currentTownships.length} 區）
            </span>
            <span className="font-mono tabular-nums text-slate-500">
              全縣市合計 {currentTownships.reduce((s, t) => s + t.villageCount, 0).toLocaleString()} 村里
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
            {currentTownships.map(t => {
              const active = t.dCode === (villageData?.dCode || activeDCode);
              return (
                <button
                  key={t.dCode}
                  type="button"
                  onClick={() => setActiveDCode(t.dCode)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-sky-600 text-white border-sky-500 font-bold'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <span>{t.districtName}</span>
                  <span className={`ml-1 font-mono text-[10px] tabular-nums ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                    {t.villageCount}里
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* District Summary Bar */}
      {isCurrentData && villageData && (
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="text-sm sm:text-base font-black text-white">
                {activeCountyName} {villageData.districtName}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-mono text-slate-300 tabular-nums">
                應選 {villageData.totalVillages} 村里
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-mono text-sky-400 tabular-nums">
                已開 {villageData.totalStationsReported.toLocaleString()} / {villageData.totalStationsTotal.toLocaleString()} 所 ({stationPct}%)
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <span className="font-mono text-emerald-400 tabular-nums">
                已開完 {villageData.completedVillages} / {villageData.totalVillages} 村里
              </span>
              {villageData.uncontestedCount > 0 && (
                <>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-mono text-amber-400 tabular-nums">
                    同額競選 {villageData.uncontestedCount} 村里
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-blue-400 font-semibold">國民黨</span>
              <span className="font-mono font-black text-base text-white tabular-nums">
                {villageData.partySeatCounts.KMT || 0} 席
              </span>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-emerald-400 font-semibold">民進黨</span>
              <span className="font-mono font-black text-base text-white tabular-nums">
                {villageData.partySeatCounts.DPP || 0} 席
              </span>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-teal-400 font-semibold">民眾黨</span>
              <span className="font-mono font-black text-base text-white tabular-nums">
                {villageData.partySeatCounts.TPP || 0} 席
              </span>
            </div>
            <div className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300 font-semibold">無黨／其他</span>
              <span className="font-mono font-black text-base text-white tabular-nums">
                {otherSeats} 席
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[210px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜尋村里名稱、里長姓名或政黨..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg text-xs text-white placeholder-slate-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Party Filter */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'ALL', label: '全部政黨' },
              { id: 'KMT', label: '國民黨' },
              { id: 'DPP', label: '民進黨' },
              { id: 'TPP', label: '民眾黨' },
              { id: 'OTHER', label: '無黨/其他' }
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPartyFilter(tab.id as any)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  partyFilter === tab.id
                    ? 'bg-slate-800 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'ALL', label: '全部村里' },
              { id: 'COMPLETED', label: '已開完確定' },
              { id: 'UNCONTESTED', label: '同額競選' },
              { id: 'CLOSE', label: '激戰 <5%' }
            ].map(st => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id as any)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === st.id
                    ? 'bg-sky-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-300">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchVillageChiefs(activeCountyId, activeDCode, true)}
            className="px-3 py-1 rounded-md bg-rose-900/60 hover:bg-rose-800 text-white font-semibold whitespace-nowrap shrink-0"
          >
            重試同步
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && !isCurrentData && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="divide-y divide-slate-800/60">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <div key={n} className="h-11 px-4 flex items-center justify-between animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="h-3.5 w-20 bg-slate-800 rounded" />
                  <div className="h-3.5 w-24 bg-slate-800 rounded" />
                  <div className="h-3.5 w-16 bg-slate-800/70 rounded" />
                </div>
                <div className="h-3.5 w-32 bg-slate-800/70 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty Search Result */}
      {!loading && !error && isCurrentData && filteredVillages.length === 0 && (
        <div className="p-8 text-center text-xs text-slate-400 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
          <div>找不到符合篩選條件的村里長當選資料，請調整搜尋字詞或篩選條件。</div>
          {(searchQuery || partyFilter !== 'ALL' || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPartyFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-semibold whitespace-nowrap"
            >
              重設篩選條件
            </button>
          )}
        </div>
      )}

      {/* Village Chiefs Data Table */}
      {isCurrentData && villageData && filteredVillages.length > 0 && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-2.5 px-3">村里名稱</th>
                  <th className="py-2.5 px-3">當選／領先里長</th>
                  <th className="py-2.5 px-2 text-center">號次</th>
                  <th className="py-2.5 px-2">推薦政黨</th>
                  <th className="py-2.5 px-3 text-right">得票數</th>
                  <th className="py-2.5 px-2 text-right">得票率</th>
                  <th className="py-2.5 px-3">次高票／差距</th>
                  <th className="py-2.5 px-3 text-right">狀態（投票所）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredVillages.map(v => {
                  const winner = v.winner;
                  const topCand = winner || v.candidates[0] || null;
                  const partyInfo = topCand ? PARTIES[topCand.partyId] : null;
                  const partyLabel = topCand
                    ? topCand.partyName === '無黨籍及未經政黨推薦'
                      ? '無黨籍'
                      : partyInfo?.shortName || topCand.partyName
                    : '—';
                  const hasMultiple = v.candidates.length > 1;
                  const isExpanded = expandedCodes.has(v.vCode);

                  return (
                    <React.Fragment key={`${v.dCode}-${v.vCode}`}>
                      <tr
                        onClick={() => hasMultiple && toggleExpandVillage(v.vCode)}
                        className={`transition-colors ${
                          hasMultiple ? 'cursor-pointer hover:bg-slate-900/80' : 'hover:bg-slate-900/40'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            {hasMultiple ? (
                              isExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              )
                            ) : (
                              <span className="w-3.5 inline-block shrink-0" />
                            )}
                            <span>{v.villageName}</span>
                            {hasMultiple && (
                              <span className="text-[10px] font-normal text-slate-500 font-mono tabular-nums">
                                ({v.candidates.length}人)
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 font-bold text-white whitespace-nowrap">
                          {topCand ? (
                            <div className="flex items-center gap-1.5">
                              {v.isCompleted && winner && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                              )}
                              <span>{topCand.name}</span>
                              {topCand.gender && (
                                <span className="text-[10px] text-slate-500 font-normal">
                                  ({topCand.gender})
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500 font-normal">尚無資料</span>
                          )}
                        </td>

                        <td className="py-2.5 px-2 text-center font-mono text-slate-300 tabular-nums">
                          {topCand ? `${topCand.number}號` : '—'}
                        </td>

                        <td className="py-2.5 px-2 whitespace-nowrap">
                          {topCand ? (
                            <span className="inline-flex items-center gap-1.5 text-slate-200">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: partyInfo?.color || '#64748b' }}
                              />
                              <span>{partyLabel}</span>
                            </span>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>

                        <td className="py-2.5 px-3 text-right font-mono font-bold text-white tabular-nums">
                          {topCand && topCand.votes > 0 ? topCand.votes.toLocaleString() : '—'}
                        </td>

                        <td className="py-2.5 px-2 text-right font-mono text-slate-300 tabular-nums">
                          {topCand && topCand.votes > 0 ? `${topCand.percentage.toFixed(2)}%` : '—'}
                        </td>

                        <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap font-mono tabular-nums">
                          {v.isUncontested ? (
                            <span className="text-amber-400/90 font-sans">同額競選</span>
                          ) : v.runnerUp && v.margin !== null ? (
                            <span>
                              {v.runnerUp.name} ({v.runnerUp.votes.toLocaleString()}) · 領先 +{v.margin.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-slate-500 font-sans">待開票</span>
                          )}
                        </td>

                        <td className="py-2.5 px-3 text-right whitespace-nowrap font-medium">
                          <span
                            className={
                              v.isTied
                                ? 'text-amber-400'
                                : v.isCompleted && winner
                                ? 'text-emerald-400'
                                : winner
                                ? 'text-sky-400'
                                : 'text-slate-500'
                            }
                          >
                            {v.isTied
                              ? '平手拉鋸'
                              : v.isCompleted && winner
                              ? v.isUncontested
                                ? '確定當選（同額）'
                                : '確定當選'
                              : winner
                              ? '暫列當選'
                              : '尚未開出'}
                          </span>
                          <span className="ml-1.5 text-[10px] font-mono text-slate-500 tabular-nums">
                            {v.stationsReported}/{v.stationsTotal}
                          </span>
                        </td>
                      </tr>

                      {/* Expanded Full Candidate List for this Village */}
                      {isExpanded && hasMultiple && (
                        <tr className="bg-slate-900/50">
                          <td colSpan={8} className="px-6 py-2.5 border-t border-slate-800/50">
                            <div className="text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-sky-400" />
                              <span>
                                {villageData.districtName} {v.villageName} 全體候選人得票明細（總票數 {v.totalVotes.toLocaleString()} 票）
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {v.candidates.map(cand => {
                                const cParty = PARTIES[cand.partyId];
                                const cPartyName =
                                  cand.partyName === '無黨籍及未經政黨推薦'
                                    ? '無黨籍'
                                    : cParty?.shortName || cand.partyName;
                                return (
                                  <div
                                    key={cand.number}
                                    className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${
                                      cand.isElected
                                        ? 'bg-emerald-950/20 border-emerald-800/50'
                                        : 'bg-slate-950 border-slate-800'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="font-mono text-slate-400 tabular-nums shrink-0">
                                        {cand.number}號
                                      </span>
                                      <span className="font-bold text-white truncate">
                                        {cand.name}
                                      </span>
                                      <span className="text-[11px] text-slate-400 shrink-0">
                                        {cPartyName}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 font-mono tabular-nums shrink-0">
                                      <span className="font-bold text-white">
                                        {cand.votes.toLocaleString()}
                                      </span>
                                      <span className="text-slate-400 text-[11px]">
                                        {cand.percentage.toFixed(1)}%
                                      </span>
                                      {cand.isElected && (
                                        <span className="text-emerald-400 text-[11px] font-sans font-semibold">
                                          {v.isCompleted ? '當選' : '領先'}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-3.5 py-2 bg-slate-900/50 border-t border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>
              顯示 {filteredVillages.length} / {villageData.villages.length} 個村里（點擊多候選人村里列可展開全體候選人得票）
            </span>
            <span className="font-mono tabular-nums">
              資料來源：{villageData.source}
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
