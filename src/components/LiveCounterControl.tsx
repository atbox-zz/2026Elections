import React from 'react';
import { Play, Pause, RotateCcw, Clock, Calendar, AlertCircle, Compass, Layers, RefreshCw, Radio } from 'lucide-react';
import { CountyElectionData, SystemMode } from '../types/election';

interface LiveCounterControlProps {
  systemMode: SystemMode;
  onToggleSystemMode: () => void;
  progress: number;
  isPlaying: boolean;
  playSpeed: number;
  onTogglePlay: () => void;
  onSetSpeed: (speed: number) => void;
  onProgressChange: (newProgress: number) => void;
  counties: CountyElectionData[];
  useCecLive?: boolean;
  cecUpdatedAt?: string;
  cecSyncing?: boolean;
  cecError?: string | null;
  onRefreshCec?: () => void;
  onEnableCecLive?: () => void;
}

export const LiveCounterControl: React.FC<LiveCounterControlProps> = ({
  systemMode,
  onToggleSystemMode,
  progress,
  isPlaying,
  playSpeed,
  onTogglePlay,
  onSetSpeed,
  onProgressChange,
  counties,
  useCecLive = false,
  cecUpdatedAt,
  cecSyncing = false,
  cecError = null,
  onRefreshCec,
  onEnableCecLive
}) => {
  // Calculate countdown to Nov 28, 2026
  const electionDate = new Date(2026, 10, 28, 8, 0, 0); // Month is 0-indexed, so 10 = November
  const now = new Date();
  const diffTime = electionDate.getTime() - now.getTime();
  const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  // Convert progress (0-100) to election night time (16:00 to 21:30)
  const getTimeString = (prog: number) => {
    const totalMinutes = Math.round((prog / 100) * 330);
    const startHour = 16;
    const hour = Math.floor((startHour * 60 + totalMinutes) / 60);
    const minute = (startHour * 60 + totalMinutes) % 60;
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  // Pre-election seat predictions summary based on polling & ratings
  const forecastSummary = React.useMemo(() => {
    let kmtSafe = 0;
    let kmtLean = 0;
    let dppSafe = 0;
    let dppLean = 0;
    let tppContested = 0;
    let tossups = 0;

    counties.forEach(c => {
      if (c.status === 'safe_kmt') kmtSafe++;
      else if (c.status === 'lean_kmt') kmtLean++;
      else if (c.status === 'safe_dpp') dppSafe++;
      else if (c.status === 'lean_dpp') dppLean++;
      else if (c.status === 'tpp_contested') tppContested++;
      else if (c.status === 'battleground') tossups++;
    });

    const kmtTotal = kmtSafe + kmtLean;
    const dppTotal = dppSafe + dppLean;

    return {
      kmtSafe,
      kmtLean,
      kmtTotal,
      dppSafe,
      dppLean,
      dppTotal,
      tppContested,
      tossups
    };
  }, [counties]);

  // Live tally for counting mode (total votes, station progress, and party seat/vote breakdown)
  const liveSummary = React.useMemo(() => {
    const partyStats: Record<'KMT' | 'DPP' | 'TPP' | 'IND', { won: number; leading: number; total: number; votes: number }> = {
      KMT: { won: 0, leading: 0, total: 0, votes: 0 },
      DPP: { won: 0, leading: 0, total: 0, votes: 0 },
      TPP: { won: 0, leading: 0, total: 0, votes: 0 },
      IND: { won: 0, leading: 0, total: 0, votes: 0 }
    };

    let totalVotes = 0;
    let stationsReported = 0;
    let stationsTotal = 0;
    let announcedSeats = 0;

    counties.forEach(c => {
      stationsReported += c.stationsReported;
      stationsTotal += c.stationsTotal;
      if (c.winnerAnnounced) announcedSeats++;

      c.candidates.forEach(cand => {
        totalVotes += cand.currentVotes;
        if (cand.party === 'KMT') partyStats.KMT.votes += cand.currentVotes;
        else if (cand.party === 'DPP') partyStats.DPP.votes += cand.currentVotes;
        else if (cand.party === 'TPP') partyStats.TPP.votes += cand.currentVotes;
        else partyStats.IND.votes += cand.currentVotes;
      });

      const sorted = [...c.candidates].sort((a, b) => b.currentVotes - a.currentVotes);
      const leader = sorted[0];
      if (leader && leader.currentVotes > 0) {
        const key: 'KMT' | 'DPP' | 'TPP' | 'IND' =
          leader.party === 'KMT' || leader.party === 'DPP' || leader.party === 'TPP'
            ? leader.party
            : 'IND';
        partyStats[key].total++;
        if (c.winnerAnnounced) {
          partyStats[key].won++;
        } else {
          partyStats[key].leading++;
        }
      }
    });

    const stationRate = stationsTotal > 0 ? ((stationsReported / stationsTotal) * 100).toFixed(1) : '0.0';

    return {
      partyStats,
      totalVotes,
      stationsReported,
      stationsTotal,
      stationRate,
      announcedSeats
    };
  }, [counties]);

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-4 shadow-xl">
      {/* Top Banner: Election Date Notice & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          {/* Calendar Badge */}
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
            <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-xs">
              <span className="text-slate-400">投開票日：</span>
              <span className="font-bold text-white">2026年11月28日（六）</span>
            </div>
            <span className="text-slate-600">|</span>
            <div className="text-xs font-mono">
              {systemMode === 'live_sim' ? (
                <span className="font-bold text-rose-400">開票計票進行中</span>
              ) : (
                <>
                  <span className="text-slate-400">倒數 </span>
                  <span className="font-bold text-amber-400 text-sm tabular-nums">{diffDays}</span>
                  <span className="text-slate-400"> 天</span>
                </>
              )}
            </div>
          </div>

          {/* Mode Pill Indicator */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">當前階段：</span>
            {systemMode === 'forecast' ? (
              <span className="flex items-center gap-1 text-sky-400 font-bold bg-sky-950/80 px-2.5 py-1 rounded-md border border-sky-800/60">
                <Compass className="w-3.5 h-3.5" /> 各選區選情與民調預估
              </span>
            ) : (
              <span className="flex items-center gap-1 text-rose-400 font-bold bg-rose-950/80 px-2.5 py-1 rounded-md border border-rose-800/60 animate-pulse">
                <Clock className="w-3.5 h-3.5" /> 11/28 即時開票計票中
              </span>
            )}
          </div>
        </div>

        {/* Mode Toggle Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleSystemMode}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all flex items-center gap-1.5 ${
              systemMode === 'forecast'
                ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-500 shadow-md'
                : 'bg-slate-800 hover:bg-slate-700 text-sky-300 border-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{systemMode === 'forecast' ? '切換：11/28 即時開票計票' : '切換：選前選情預估模式'}</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Pre-Election Polling & Forecast View */}
      {systemMode === 'forecast' ? (
        <div className="pt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-300 font-medium">
              <AlertCircle className="w-4 h-4 text-sky-400 shrink-0" />
              <span>依據全台各縣市最新封關前加權民調、歷史得票基線與派系整合深度推估</span>
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              全台 22 縣市首長過半門檻：12 席
            </span>
          </div>

          {/* Forecast Seats Scoreboard Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* KMT */}
            <div className="bg-slate-950/70 p-3 rounded-lg border border-blue-900/40">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-400 font-bold">國民黨 KMT 預估</span>
                <span className="text-[10px] text-slate-400">穩定 {forecastSummary.kmtSafe} · 領先 {forecastSummary.kmtLean}</span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-1">
                {forecastSummary.kmtTotal} <span className="text-xs text-slate-400 font-normal">席</span>
                <span className="text-xs font-mono font-medium text-blue-400 ml-2">
                  (區間 11~13)
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                北中東部基本盤穩健，新北台中全力防守
              </div>
            </div>

            {/* DPP */}
            <div className="bg-slate-950/70 p-3 rounded-lg border border-emerald-900/40">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-bold">民進黨 DPP 預估</span>
                <span className="text-[10px] text-slate-400">穩定 {forecastSummary.dppSafe} · 領先 {forecastSummary.dppLean}</span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-1">
                {forecastSummary.dppTotal} <span className="text-xs text-slate-400 font-normal">席</span>
                <span className="text-xs font-mono font-medium text-emerald-400 ml-2">
                  (區間 7~9)
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                南台本命區防守，力攻宜蘭、新北突圍
              </div>
            </div>

            {/* TPP */}
            <div className="bg-slate-950/70 p-3 rounded-lg border border-teal-900/40">
              <div className="flex items-center justify-between text-xs">
                <span className="text-teal-400 font-bold">民眾黨 TPP 預估</span>
                <span className="text-[10px] text-slate-400">關鍵灘頭堡</span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-1">
                1 <span className="text-xs text-slate-400 font-normal">席</span>
                <span className="text-xs font-mono font-medium text-teal-400 ml-2">
                  (新竹市拉鋸)
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                邱臣遠力守竹科防線，三強頂立
              </div>
            </div>

            {/* Battlegrounds Toss-ups */}
            <div className="bg-slate-950/70 p-3 rounded-lg border border-rose-900/40">
              <div className="flex items-center justify-between text-xs">
                <span className="text-rose-400 font-bold">五五波關鍵激戰區</span>
                <span className="text-[10px] text-rose-300/80">誤差範圍內</span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-1">
                {forecastSummary.tossups} <span className="text-xs text-slate-400 font-normal">縣市</span>
                <span className="text-xs font-mono font-medium text-rose-400 ml-2">
                  (勝負差 &lt; 3%)
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                新北、台中、台南、基隆、宜蘭、彰化
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Nov 28 Live Vote Counting & Tallying Dashboard */
        <div className="pt-3 space-y-3">
          {/* Official CEC Sync Status Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-950/35 px-3 py-2 rounded-lg border border-emerald-800/50 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-900/70 text-emerald-300 border border-emerald-700/60 font-bold">
                <Radio className={`w-3.5 h-3.5 ${useCecLive ? 'animate-pulse text-emerald-400' : 'text-slate-400'}`} />
                {useCecLive ? '中選會即時票數同步中' : '開票時間軸推演模式'}
              </span>
              {cecUpdatedAt && (
                <span className="font-mono text-slate-300 tabular-nums">
                  中選會資料時間：<strong className="text-white">{cecUpdatedAt}</strong>
                </span>
              )}
              <span className="text-[11px] text-slate-400 hidden md:inline">
                （來源：中央選舉委員會 vote.cec.gov.tw，每 30 秒自動校時）
              </span>
              {cecError && (
                <span className="text-[11px] text-amber-400">
                  {cecError}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!useCecLive && onEnableCecLive && (
                <button
                  onClick={onEnableCecLive}
                  className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors flex items-center gap-1"
                >
                  <Radio className="w-3 h-3" />
                  <span>切回中選會即時票數</span>
                </button>
              )}
              {onRefreshCec && (
                <button
                  onClick={onRefreshCec}
                  disabled={cecSyncing}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-sky-300 border border-slate-700 font-semibold text-xs transition-colors flex items-center gap-1.5"
                >
                  <RefreshCw className={`w-3 h-3 ${cecSyncing ? 'animate-spin' : ''}`} />
                  <span>{cecSyncing ? '同步中...' : '立即更新中選會票數'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Live National Vote & Reporting Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-800 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="text-slate-400">全台累積總開票數：</span>
                <span className="font-mono font-black text-white text-sm tabular-nums">
                  {liveSummary.totalVotes.toLocaleString()}
                </span>
                <span className="text-slate-400 ml-1">票</span>
              </div>
              <span className="text-slate-700 hidden sm:inline">|</span>
              <div>
                <span className="text-slate-400">投開票所回報：</span>
                <span className="font-mono font-bold text-sky-400 tabular-nums">
                  {liveSummary.stationsReported.toLocaleString()} / {liveSummary.stationsTotal.toLocaleString()} 所
                </span>
                <span className="ml-1.5 px-1.5 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800/60 font-mono font-bold tabular-nums">
                  {liveSummary.stationRate}%
                </span>
              </div>
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              已確定當選 <span className="text-emerald-400 font-bold">{liveSummary.announcedSeats}</span> / 22 席（過半門檻 12 席）
            </div>
          </div>

          {/* Live Camp Seat & Cumulative Vote Tally Scoreboard */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* KMT Live */}
            <div className="bg-slate-950/75 p-3 rounded-lg border border-blue-900/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-blue-400 font-bold">國民黨 KMT 計票</span>
                <span className="text-[10px] text-slate-400">
                  當選 {liveSummary.partyStats.KMT.won} · 領先 {liveSummary.partyStats.KMT.leading}
                </span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-0.5">
                {liveSummary.partyStats.KMT.total} <span className="text-xs text-slate-400 font-normal">席</span>
              </div>
              <div className="text-[11px] font-mono text-blue-300/90 tabular-nums">
                累積 {liveSummary.partyStats.KMT.votes.toLocaleString()} 票
              </div>
            </div>

            {/* DPP Live */}
            <div className="bg-slate-950/75 p-3 rounded-lg border border-emerald-900/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-bold">民進黨 DPP 計票</span>
                <span className="text-[10px] text-slate-400">
                  當選 {liveSummary.partyStats.DPP.won} · 領先 {liveSummary.partyStats.DPP.leading}
                </span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-0.5">
                {liveSummary.partyStats.DPP.total} <span className="text-xs text-slate-400 font-normal">席</span>
              </div>
              <div className="text-[11px] font-mono text-emerald-300/90 tabular-nums">
                累積 {liveSummary.partyStats.DPP.votes.toLocaleString()} 票
              </div>
            </div>

            {/* TPP Live */}
            <div className="bg-slate-950/75 p-3 rounded-lg border border-teal-900/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-teal-400 font-bold">民眾黨 TPP 計票</span>
                <span className="text-[10px] text-slate-400">
                  當選 {liveSummary.partyStats.TPP.won} · 領先 {liveSummary.partyStats.TPP.leading}
                </span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-0.5">
                {liveSummary.partyStats.TPP.total} <span className="text-xs text-slate-400 font-normal">席</span>
              </div>
              <div className="text-[11px] font-mono text-teal-300/90 tabular-nums">
                累積 {liveSummary.partyStats.TPP.votes.toLocaleString()} 票
              </div>
            </div>

            {/* IND Live */}
            <div className="bg-slate-950/75 p-3 rounded-lg border border-slate-700/60">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-bold">無黨籍／其他</span>
                <span className="text-[10px] text-slate-400">
                  當選 {liveSummary.partyStats.IND.won} · 領先 {liveSummary.partyStats.IND.leading}
                </span>
              </div>
              <div className="text-2xl font-black text-white tabular-nums my-0.5">
                {liveSummary.partyStats.IND.total} <span className="text-xs text-slate-400 font-normal">席</span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                累積 {liveSummary.partyStats.IND.votes.toLocaleString()} 票
              </div>
            </div>
          </div>

          {/* Live Playback Controls (Simulation Timeline Override) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-300 font-bold">
                {useCecLive ? '模擬開票時間軸（拖曳可切換推演）：' : '11/28 開票計票時間軸：'}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-sky-400 font-mono bg-sky-950/60 px-2.5 py-1 rounded border border-sky-800/50">
                <Clock className="w-3.5 h-3.5" />
                <span className="tabular-nums font-bold text-sm">
                  {useCecLive ? (cecUpdatedAt ? cecUpdatedAt.replace('11/28 ', '') : '即時') : getTimeString(progress)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onTogglePlay}
                className={`min-h-[36px] px-3 py-1 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all ${
                  isPlaying
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isPlaying ? '暫停計票' : '繼續計票'}</span>
              </button>

              <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                {[1, 2, 5].map(spd => (
                  <button
                    key={spd}
                    onClick={() => onSetSpeed(spd)}
                    className={`min-h-[32px] min-w-[32px] px-2 py-0.5 text-xs font-mono font-medium rounded transition-colors ${
                      playSpeed === spd ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <button
                onClick={() => onProgressChange(0)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors border border-slate-800"
                title="重置開票進度"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            step="0.5"
            value={progress}
            onChange={(e) => onProgressChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
          />

          <div className="flex items-center justify-between gap-1 text-[11px] text-slate-400">
            {[
              { label: '16:00 投票截止起跑', val: 0 },
              { label: '17:30 初盤拉鋸', val: 28 },
              { label: '18:30 即時計票', val: 46 },
              { label: '19:45 勝選出線', val: 75 },
              { label: '21:30 全台底定', val: 100 }
            ].map(m => (
              <button
                key={m.val}
                onClick={() => onProgressChange(m.val)}
                className="hover:text-white transition-colors"
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
