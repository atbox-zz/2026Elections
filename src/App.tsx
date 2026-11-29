/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { INITIAL_COUNTIES, calculateCountiesAtProgress, applyCecSnapshotToCounties } from './data/countiesData';
import { CecLiveSnapshot, SimulationParams, SystemMode } from './types/election';
import { TaiwanMap, CampFilterType } from './components/TaiwanMap';
import { LiveCounterControl } from './components/LiveCounterControl';
import { WarRoomDashboard } from './components/WarRoomDashboard';
import { TacticalSimulator } from './components/TacticalSimulator';
import { LiveVoteTable } from './components/LiveVoteTable';
import { CouncilAnalysis } from './components/CouncilAnalysis';
import { CountyDetailModal } from './components/CountyDetailModal';
import { MobileBottomNav, TabType } from './components/MobileBottomNav';
import { BackgroundThemeSelector } from './components/BackgroundThemeSelector';
import { PARTIES } from './data/parties';
import {
  MapPin,
  Compass,
  Radio,
  Layers,
  Calendar,
  Siren
} from 'lucide-react';

export default function App() {
  // Navigation tab state
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  // Pre-election Forecast vs. 11/28 Live Vote Counting Mode
  const [systemMode, setSystemMode] = useState<SystemMode>('live_sim');

  // Counting Progress State for 11/28 simulation fallback (0 to 100; 46.0 = ~18:32)
  const [progress, setProgress] = useState<number>(46.0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(1);

  // Real-time Central Election Commission (中選會) live sync state
  const [useCecLive, setUseCecLive] = useState<boolean>(true);
  const [cecSnapshot, setCecSnapshot] = useState<CecLiveSnapshot | null>(null);
  const [cecSyncing, setCecSyncing] = useState<boolean>(false);
  const [cecError, setCecError] = useState<string | null>(null);

  // Simulation parameters for tactical what-if analysis
  const [simParams, setSimParams] = useState<SimulationParams>({
    youthTurnout: 65,
    overallTurnout: 66,
    strategicConsolidation: 35,
    undecidedFlowGreen: 50,
    marginOfError: 3.0
  });

  // Selected County for drill-down modal/panel
  const [selectedCountyId, setSelectedCountyId] = useState<string | null>(null);

  // Map visualization configuration (forecast oriented)
  const [mapMode, setMapMode] = useState<'party' | 'margin' | 'winprob' | 'undecided'>('party');
  const [mapFilter, setMapFilter] = useState<'all' | 'metro' | 'battleground'>('all');
  const [campFilter, setCampFilter] = useState<CampFilterType>('all');

  const fetchCecLiveVotes = useCallback(async (forceRefresh = false) => {
    setCecSyncing(true);
    setCecError(null);
    try {
      const res = await fetch(`/api/cec-live-votes${forceRefresh ? '?refresh=true' : ''}`);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data: CecLiveSnapshot = await res.json();
      if (data.success && data.counties && Object.keys(data.counties).length > 0) {
        setCecSnapshot(data);
      } else {
        setCecError('中選會資料暫時無法取得，顯示推演基準票數');
      }
    } catch {
      setCecError('中選會連線延遲，暫顯示本地基準票數');
    } finally {
      setCecSyncing(false);
    }
  }, []);

  // Fetch CEC votes on initial load and refresh every 30s while in CEC live mode
  useEffect(() => {
    if (systemMode !== 'live_sim' || !useCecLive) return;
    fetchCecLiveVotes(false);
    const timer = setInterval(() => {
      fetchCecLiveVotes(false);
    }, 30000);
    return () => clearInterval(timer);
  }, [systemMode, useCecLive, fetchCecLiveVotes]);

  // Dynamic calculation of county votes: prioritizes live CEC votes when active
  const computedCounties = useMemo(() => {
    if (systemMode === 'live_sim' && useCecLive && cecSnapshot) {
      return applyCecSnapshotToCounties(INITIAL_COUNTIES, cecSnapshot);
    }
    return calculateCountiesAtProgress(INITIAL_COUNTIES, progress, simParams);
  }, [systemMode, useCecLive, cecSnapshot, progress, simParams]);

  // Selected county object
  const selectedCounty = useMemo(() => {
    return computedCounties.find(c => c.id === selectedCountyId) || null;
  }, [computedCounties, selectedCountyId]);

  // Dynamic party territory & vote share summary driven by live vote counts
  const partyTerritorySummary = useMemo(() => {
    const isLive = systemMode === 'live_sim';
    const summary = {
      KMT: { seats: 0, votes: 0 },
      DPP: { seats: 0, votes: 0 },
      TPP: { seats: 0, votes: 0 },
      IND: { seats: 0, votes: 0 }
    };
    let totalVotes = 0;

    computedCounties.forEach(c => {
      c.candidates.forEach(cand => {
        const v = isLive
          ? cand.currentVotes
          : Math.round((cand.pollSupport / 100) * c.eligibleVoters * 0.65);
        totalVotes += v;
        if (cand.party === 'KMT') summary.KMT.votes += v;
        else if (cand.party === 'DPP') summary.DPP.votes += v;
        else if (cand.party === 'TPP') summary.TPP.votes += v;
        else summary.IND.votes += v;
      });

      const sorted = [...c.candidates].sort((a, b) =>
        isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
      );
      let leadParty = c.predictedWinnerParty;
      if (isLive) {
        if (c.winnerAnnounced && c.winnerCandidateId) {
          const w = c.candidates.find(cand => cand.id === c.winnerCandidateId);
          if (w) leadParty = w.party;
        } else if (sorted[0] && sorted[0].currentVotes > 0) {
          leadParty = sorted[0].party;
        }
      }
      if (leadParty === 'KMT') summary.KMT.seats += 1;
      else if (leadParty === 'DPP') summary.DPP.seats += 1;
      else if (leadParty === 'TPP') summary.TPP.seats += 1;
      else summary.IND.seats += 1;
    });

    const toPct = (v: number) => (totalVotes > 0 ? ((v / totalVotes) * 100).toFixed(1) : '0.0');

    return [
      { id: 'KMT', label: '國民黨', color: PARTIES.KMT.color, seats: summary.KMT.seats, pct: toPct(summary.KMT.votes) },
      { id: 'DPP', label: '民進黨', color: PARTIES.DPP.color, seats: summary.DPP.seats, pct: toPct(summary.DPP.votes) },
      { id: 'TPP', label: '民眾黨', color: PARTIES.TPP.color, seats: summary.TPP.seats, pct: toPct(summary.TPP.votes) },
      { id: 'IND', label: '無黨/其他', color: PARTIES.IND.color, seats: summary.IND.seats, pct: toPct(summary.IND.votes) }
    ];
  }, [computedCounties, systemMode]);

  // Playback timer effect for 11/28 simulation
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          const increment = 0.5 * playSpeed;
          return Math.min(100, Number((prev + increment).toFixed(1)));
        });
      }, 400);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playSpeed]);

  const handleSelectCounty = (countyId: string) => {
    setSelectedCountyId(countyId);
  };

  const handleToggleSystemMode = () => {
    setSystemMode(prev => (prev === 'forecast' ? 'live_sim' : 'forecast'));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Bar Contract (Single-line wordmark, nav links, primary action) */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Zone */}
          <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
            <Radio className={`w-4 h-4 ${systemMode === 'live_sim' ? 'text-rose-400 animate-pulse' : 'text-sky-400'}`} />
            <a href="#" className="text-base sm:text-lg font-black tracking-tight text-white whitespace-nowrap">
              2026 Taiwanese Elections Labs.
            </a>
          </div>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              onClick={() => setActiveTab('overview')}
              className={`hover:text-white transition-colors whitespace-nowrap ${activeTab === 'overview' ? 'text-sky-400 font-bold' : ''}`}
            >
              {systemMode === 'live_sim' ? '即時開票總覽' : '選情預估總覽'}
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`hover:text-white transition-colors whitespace-nowrap ${activeTab === 'map' ? 'text-sky-400 font-bold' : ''}`}
            >
              22縣市地圖統計
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`hover:text-white transition-colors whitespace-nowrap ${activeTab === 'table' ? 'text-sky-400 font-bold' : ''}`}
            >
              {systemMode === 'live_sim' ? '各選區計票榜' : '各選區預估榜'}
            </button>
            <button
              onClick={() => setActiveTab('simulator')}
              className={`hover:text-white transition-colors whitespace-nowrap ${activeTab === 'simulator' ? 'text-sky-400 font-bold' : ''}`}
            >
              戰術兵推沙盤
            </button>
            <button
              onClick={() => setActiveTab('council')}
              className={`hover:text-white transition-colors whitespace-nowrap ${activeTab === 'council' ? 'text-sky-400 font-bold' : ''}`}
            >
              議員・里長名單
            </button>
          </nav>

          {/* Zone 3: Background Theme Selector & Mode Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <BackgroundThemeSelector />
            <button
              onClick={handleToggleSystemMode}
              className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                systemMode === 'forecast'
                  ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border-rose-700'
                  : 'bg-slate-900 hover:bg-slate-800 text-sky-300 border-slate-700'
              }`}
            >
              {systemMode === 'forecast' ? '進入即時開票計票' : '返回選前預估模式'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-5 pb-20 lg:pb-8">
        {/* Real-time Election Date & Forecast Control Bar */}
        <LiveCounterControl
          systemMode={systemMode}
          onToggleSystemMode={handleToggleSystemMode}
          progress={progress}
          isPlaying={isPlaying}
          playSpeed={playSpeed}
          onTogglePlay={() => {
            setUseCecLive(false);
            setIsPlaying(prev => !prev);
          }}
          onSetSpeed={(s) => setPlaySpeed(s)}
          onProgressChange={(p) => {
            setUseCecLive(false);
            setIsPlaying(false);
            setProgress(p);
          }}
          counties={computedCounties}
          useCecLive={useCecLive}
          cecUpdatedAt={cecSnapshot?.cecUpdatedAt}
          cecSyncing={cecSyncing}
          cecError={cecError}
          onRefreshCec={() => {
            setUseCecLive(true);
            setIsPlaying(false);
            fetchCecLiveVotes(true);
          }}
          onEnableCecLive={() => {
            setUseCecLive(true);
            setIsPlaying(false);
            fetchCecLiveVotes(true);
          }}
        />

        {/* Tab 1: War Room Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-5 animate-in fade-in duration-150">
            {/* Top Full-Width Section: National Map & Party Territory Snapshot */}
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 sm:p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-sky-400" />
                  <span className="font-bold text-sm sm:text-base text-white">
                    {systemMode === 'live_sim' ? '全台即時開票／領先政黨版圖' : '全台預估勝選政黨版圖'}
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('map')}
                  className="text-xs text-sky-400 hover:underline font-medium"
                >
                  開啟完整地圖 →
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                {/* Interactive Taiwan SVG Map */}
                <div className="lg:col-span-7 min-h-[380px] flex items-center justify-center">
                  <TaiwanMap
                    counties={computedCounties}
                    selectedCountyId={selectedCountyId}
                    onSelectCounty={handleSelectCounty}
                    mapMode="party"
                    filterMode="all"
                    campFilter={campFilter}
                    onChangeCampFilter={setCampFilter}
                    systemMode={systemMode}
                  />
                </div>

                {/* Party Territory Summary & Quick 22-County Selector */}
                <div className="lg:col-span-5 flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    {partyTerritorySummary.map(item => (
                      <div
                        key={item.id}
                        className="bg-slate-950/90 border border-slate-800/90 rounded-lg px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-xs font-semibold text-slate-200 truncate">{item.label}</span>
                        </div>
                        <div className="text-right font-mono tabular-nums leading-tight shrink-0">
                          <span className="text-sm font-black text-white">{item.seats}席</span>
                          <span className="block text-[10px] text-sky-400">{item.pct}%</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick 22-County Territory Chips */}
                  <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-300">22 縣市即時版圖快選</span>
                      <span>點擊查看候選人明細</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {computedCounties.map(c => {
                        const isLive = systemMode === 'live_sim';
                        const sorted = [...c.candidates].sort((a, b) =>
                          isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
                        );
                        const leader = sorted[0];
                        let activeParty = c.predictedWinnerParty;
                        if (isLive) {
                          if (c.winnerAnnounced && c.winnerCandidateId) {
                            const w = c.candidates.find(cand => cand.id === c.winnerCandidateId);
                            if (w) activeParty = w.party;
                          } else if (leader && leader.currentVotes > 0) {
                            activeParty = leader.party;
                          }
                        }
                        const partyColor = PARTIES[activeParty]?.color || '#64748b';
                        const isSelected = selectedCountyId === c.id;

                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleSelectCounty(c.id)}
                            className={`px-2 py-1 rounded-md border text-[11px] transition-colors flex items-center gap-1.5 cursor-pointer ${
                              isSelected
                                ? 'bg-blue-950/90 border-sky-400 text-white font-bold'
                                : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
                            }`}
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: partyColor }}
                            />
                            <span>{c.name}</span>
                            {leader && (
                              <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                                {isLive ? `${leader.percentage}%` : `${leader.pollSupport}%`}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Full-Width High-Command War Room Strategic Hub Below */}
            <WarRoomDashboard
              counties={computedCounties}
              onSelectCounty={handleSelectCounty}
              systemMode={systemMode}
            />
          </div>
        )}

        {/* Tab 2: Visual Map & County Drilldown */}
        {activeTab === 'map' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Map Mode Toolbar */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              {/* Map Layer Mode */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400">統計圖層：</span>
                <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
                  {[
                    { id: 'party', label: systemMode === 'live_sim' ? '即時領先／當選政黨' : '預估勝選政黨' },
                    { id: 'margin', label: systemMode === 'live_sim' ? '即時得票率差距' : '五五波民調差距' },
                    { id: 'winprob', label: '勝選機率熱圖' },
                    { id: 'undecided', label: '觀望未表態率' }
                  ].map(m => (
                    <button
                      key={m.id}
                      onClick={() => {
                        const nextMode = m.id as 'party' | 'margin' | 'winprob' | 'undecided';
                        setMapMode(nextMode);
                        if (nextMode !== 'party') {
                          setCampFilter('all');
                        }
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                        mapMode === m.id
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Focus Scope */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400">聚焦範圍：</span>
                <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800">
                  {[
                    { id: 'all', label: '全台 22 縣市' },
                    { id: 'metro', label: '直轄市六都' },
                    { id: 'battleground', label: '五五波激戰區' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setMapFilter(f.id as any)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                        mapFilter === f.id
                          ? 'bg-slate-800 text-white font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Touch County Switcher Carousel for Mobile & Desktop */}
            <div className="overflow-x-auto pb-1 scrollbar-none">
              <div className="flex items-center gap-1.5 min-w-max">
                {computedCounties.map(c => {
                  const isLive = systemMode === 'live_sim';
                  const sorted = [...c.candidates].sort((a, b) =>
                    isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
                  );
                  const leader = sorted[0];
                  const partyColor = leader ? PARTIES[leader.party].color : '#64748b';
                  const isSelected = selectedCountyId === c.id;

                  return (
                    <button
                      key={c.id}
                      onClick={() => handleSelectCounty(c.id)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 text-xs ${
                        isSelected
                          ? 'bg-blue-950/80 border-sky-400 text-white font-bold'
                          : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full inline-block"
                        style={{ backgroundColor: partyColor }}
                      />
                      <span>{c.name}</span>
                      {leader && (
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {isLive ? `${leader.percentage}%` : `${leader.pollSupport}%`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Split View: Map on Left, Selected County Inspector on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left: SVG Map Viewport */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col items-center justify-center min-h-[560px]">
                <TaiwanMap
                  counties={computedCounties}
                  selectedCountyId={selectedCountyId}
                  onSelectCounty={handleSelectCounty}
                  mapMode={mapMode}
                  filterMode={mapFilter}
                  campFilter={campFilter}
                  onChangeCampFilter={setCampFilter}
                  systemMode={systemMode}
                />
              </div>

              {/* Right: Selected County Live War Room Card */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4">
                {selectedCounty ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xl font-black text-white">{selectedCounty.name}</h3>
                          <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                            {selectedCounty.category}
                          </span>
                          {systemMode === 'live_sim' ? (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                              selectedCounty.winnerAnnounced
                                ? 'text-emerald-300 bg-emerald-950/80 border-emerald-700'
                                : 'text-rose-300 bg-rose-950/80 border-rose-800'
                            }`}>
                              {selectedCounty.winnerAnnounced ? '確定當選' : '即時開票中'}
                            </span>
                          ) : (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                              selectedCounty.status === 'battleground'
                                ? 'text-rose-400 bg-rose-950/80 border-rose-800'
                                : 'text-sky-400 bg-sky-950/80 border-sky-800'
                            }`}>
                              {selectedCounty.ratingLabel}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 font-mono">{selectedCounty.englishName}</span>
                      </div>
                      <button
                        onClick={() => setSelectedCountyId(selectedCounty.id)}
                        className="text-xs text-sky-400 hover:underline"
                      >
                        深入報告 →
                      </button>
                    </div>

                    {/* Polling / Live Death Cross Alert (< 3% margin) */}
                    {(() => {
                      const isLive = systemMode === 'live_sim';
                      const sorted = selectedCounty.candidates.slice().sort((a, b) =>
                        isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
                      );
                      const leader = sorted[0];
                      const runnerUp = sorted[1];
                      const margin = leader && runnerUp
                        ? (isLive ? leader.percentage - runnerUp.percentage : leader.pollSupport - runnerUp.pollSupport)
                        : 100;
                      const voteMargin = leader && runnerUp ? leader.currentVotes - runnerUp.currentVotes : 0;
                      if (!leader || !runnerUp || margin >= 3 || (isLive && selectedCounty.winnerAnnounced)) return null;
                      return (
                        <div
                          role="alert"
                          className="relative overflow-hidden rounded-xl border-2 border-red-500 bg-red-950/80 p-3 shadow-[0_0_20px_rgba(239,68,68,0.4)]"
                        >
                          <div className="pointer-events-none absolute inset-0 bg-red-500/20 animate-pulse" />
                          <div className="relative flex items-start gap-2.5">
                            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-600/30 border border-red-400/60 text-red-300 animate-pulse">
                              <Siren className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1.5 mb-0.5">
                                <span className="font-black text-xs text-red-200">
                                  {isLive ? '即時開票死亡交叉提醒 · 極度激戰' : '民調死亡交叉提醒 · 極度激戰狀態'}
                                </span>
                                <span className="font-mono text-[11px] font-bold text-red-300 tabular-nums">
                                  {isLive ? `差距 +${voteMargin.toLocaleString()}票` : `差距 +${margin.toFixed(1)}%`}
                                </span>
                              </div>
                              <p className="text-[11px] text-red-100/90 leading-relaxed">
                                {isLive
                                  ? `${leader.name}（${leader.currentVotes.toLocaleString()}票 · ${leader.percentage}%）與 ${runnerUp.name}（${runnerUp.currentVotes.toLocaleString()}票 · ${runnerUp.percentage}%）差距小於 3%。`
                                  : `${leader.name}（${leader.pollSupport}%）與 ${runnerUp.name}（${runnerUp.pollSupport}%）差距小於 3%，選情進入死亡交叉警戒。`}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Candidate Polling / Live Vote Tally */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
                          {systemMode === 'live_sim' ? '即時開票得票統計' : '最新綜合民調支持度'}
                        </span>
                        {systemMode === 'live_sim' && (
                          <span className="text-[11px] font-mono text-sky-400 tabular-nums">
                            已開 {selectedCounty.stationsReported}/{selectedCounty.stationsTotal} 所
                          </span>
                        )}
                      </div>
                      {selectedCounty.candidates
                        .slice()
                        .sort((a, b) =>
                          systemMode === 'live_sim' ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
                        )
                        .map((cand, idx) => {
                          const isLive = systemMode === 'live_sim';
                          const party = PARTIES[cand.party];
                          const isLeader = idx === 0;
                          const val = isLive ? cand.percentage : cand.pollSupport;

                          return (
                            <div
                              key={cand.id}
                              className={`p-2.5 rounded-lg border ${
                                isLeader
                                  ? 'bg-slate-950 border-slate-700'
                                  : 'bg-slate-950/50 border-slate-800/80'
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs mb-1">
                                <div className="flex items-center gap-1.5 font-bold text-white">
                                  <span
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{ backgroundColor: party.color }}
                                  />
                                  <span>{cand.name}</span>
                                  <span className="text-[10px] font-normal text-slate-400">
                                    ({party.shortName})
                                  </span>
                                  {isLive && cand.status === 'declared_winner' ? (
                                    <span className="text-[10px] text-emerald-400 font-bold ml-1">
                                      當選
                                    </span>
                                  ) : isLeader ? (
                                    <span className="text-[10px] text-amber-400 font-bold ml-1">
                                      領先
                                    </span>
                                  ) : null}
                                </div>
                                <div className="font-mono text-right tabular-nums">
                                  {isLive ? (
                                    <>
                                      <span className="font-bold text-white text-sm">
                                        {cand.currentVotes.toLocaleString()} 票
                                      </span>
                                      <span className="text-[11px] text-sky-400 ml-2">
                                        {cand.percentage}%
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <span className="font-bold text-white text-sm">民調 {cand.pollSupport}%</span>
                                      <span className="text-[10px] text-emerald-400 ml-2">
                                        勝率 {cand.winProbability}%
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${Math.min(100, val * 1.5)}%`,
                                    backgroundColor: party.color
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                    </div>

                    {/* Key Townships historical properties */}
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">
                        核心行政區選情屬性
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {selectedCounty.townships.slice(0, 4).map(t => (
                          <div key={t.name} className="p-2 bg-slate-950 rounded border border-slate-800">
                            <div className="font-bold text-white">{t.name}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                              {t.historicalDominance || `${t.leadCandidate} 優勢`}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tactical brief */}
                    <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs space-y-1">
                      <span className="font-bold text-sky-400 block">選情攻防戰術簡評</span>
                      <p className="text-slate-300 leading-relaxed text-[11px]">
                        {selectedCounty.tacticalNotes}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center py-16 text-center text-slate-400 space-y-2">
                    <MapPin className="w-8 h-8 text-slate-600 animate-bounce" />
                    <p className="text-sm font-medium text-slate-300">請在地圖或上方橫列點擊任一縣市</p>
                    <p className="text-xs text-slate-500">即可檢視該縣市首長候選人最新民調、勝選機率、核心選區版圖與深入戰術評析。</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Forecast / Live Vote Table & Search */}
        {activeTab === 'table' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <LiveVoteTable
              counties={computedCounties}
              onSelectCounty={handleSelectCounty}
              selectedCountyId={selectedCountyId}
              systemMode={systemMode}
            />
          </div>
        )}

        {/* Tab 4: Tactical Simulator */}
        {activeTab === 'simulator' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <TacticalSimulator
              params={simParams}
              onChangeParams={setSimParams}
              counties={computedCounties}
              onSelectCounty={handleSelectCounty}
            />
          </div>
        )}

        {/* Tab 5: Council & Legislative Analysis */}
        {activeTab === 'council' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <CouncilAnalysis
              counties={computedCounties}
              systemMode={systemMode}
              selectedCountyId={selectedCountyId}
            />
          </div>
        )}
      </main>

      {/* Deep-Dive County Detail Modal / Drawer */}
      {selectedCounty && (
        <CountyDetailModal
          county={selectedCounty}
          onClose={() => setSelectedCountyId(null)}
          onSelectCounty={handleSelectCounty}
          counties={computedCounties}
          systemMode={systemMode}
        />
      )}

      {/* Mobile Sticky Bottom Navigation (<15% mobile viewport height) */}
      <MobileBottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        systemMode={systemMode}
      />
    </div>
  );
}
