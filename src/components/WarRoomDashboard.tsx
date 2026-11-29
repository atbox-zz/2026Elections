import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { CountyElectionData, PartyId } from '../types/election';
import { PARTIES } from '../data/parties';
import { DemographicTrendsChart } from './DemographicTrendsChart';
import { ElectionNewsTicker } from './ElectionNewsTicker';
import { CampaignFocusFeed } from './CampaignFocusFeed';
import { CampaignTimeline } from './CampaignTimeline';
import { SocialSentimentMonitor } from './SocialSentimentMonitor';
import { ForecastVsActualAnalysis } from './ForecastVsActualAnalysis';
import { HistoricalTerritoryComparison } from './HistoricalTerritoryComparison';
import { CandidateAvatar } from './CandidateAvatar';
import { NATIONAL_DEMOGRAPHICS_TREND, NATIONAL_PARTY_VOTE_TREND } from '../data/demographicsData';
import { Flame, TrendingUp, PieChart as PieChartIcon, CheckCircle2, Activity, Vote, Clock } from 'lucide-react';

interface WarRoomDashboardProps {
  counties: CountyElectionData[];
  onSelectCounty: (countyId: string) => void;
  systemMode?: 'forecast' | 'live_sim';
}

export const WarRoomDashboard: React.FC<WarRoomDashboardProps> = ({
  counties,
  onSelectCounty,
  systemMode = 'forecast'
}) => {
  // 1. Six Metros
  const metros = counties.filter(c => c.isMetro);

  const isLive = systemMode === 'live_sim';
  const [radialScope, setRadialScope] = React.useState<'all' | 'metro' | 'battleground'>('all');
  const [trendMode, setTrendMode] = React.useState<'curve' | 'snapshots'>('curve');
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());
  const [liveSnapshots, setLiveSnapshots] = React.useState<
    Array<{
      label: string;
      stationPct: number;
      KMT: number;
      DPP: number;
      TPP: number;
      IND: number;
      totalVotes: number;
    }>
  >([]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. Battlegrounds sorted by narrowest polling / live vote margin
  const battlegrounds = React.useMemo(() => {
    const mapped = counties.map(c => {
      const sorted = [...c.candidates].sort((a, b) =>
        isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
      );
      const leader = sorted[0];
      const runnerUp = sorted[1];
      const marginPct = leader && runnerUp
        ? (isLive ? leader.percentage - runnerUp.percentage : leader.pollSupport - runnerUp.pollSupport)
        : 100;
      const marginVotes = leader && runnerUp ? leader.currentVotes - runnerUp.currentVotes : 0;
      return {
        county: c,
        leader,
        runnerUp,
        marginPct,
        marginVotes
      };
    });

    if (isLive) {
      const tightOngoing = mapped.filter(
        item => !item.county.winnerAnnounced && (item.marginPct < 5 || item.county.status === 'battleground' || item.county.status === 'tpp_contested')
      );
      const pool = tightOngoing.length >= 5 ? tightOngoing : mapped;
      return pool.sort((a, b) => a.marginPct - b.marginPct).slice(0, 5);
    }

    return mapped
      .filter(item => item.county.status === 'battleground' || item.county.status === 'tpp_contested' || item.marginPct < 6)
      .sort((a, b) => a.marginPct - b.marginPct)
      .slice(0, 5);
  }, [counties, isLive]);

  // 3. Dynamic 22-County Seat & Vote Distribution (automatically updates by live vote counts & party colors)
  const seatDistribution = React.useMemo(() => {
    const counts: Record<PartyId, { count: number; counties: CountyElectionData[]; votes: number; flippedCount: number }> = {
      KMT: { count: 0, counties: [], votes: 0, flippedCount: 0 },
      DPP: { count: 0, counties: [], votes: 0, flippedCount: 0 },
      TPP: { count: 0, counties: [], votes: 0, flippedCount: 0 },
      NPP: { count: 0, counties: [], votes: 0, flippedCount: 0 },
      TSP: { count: 0, counties: [], votes: 0, flippedCount: 0 },
      IND: { count: 0, counties: [], votes: 0, flippedCount: 0 }
    };

    let announcedCount = 0;
    let totalAllVotes = 0;
    let totalFlipped = 0;

    counties.forEach(c => {
      if (c.winnerAnnounced) announcedCount++;

      // Sum live or projected votes per party across all candidates in this county
      c.candidates.forEach(cand => {
        const candVotes = systemMode === 'live_sim'
          ? cand.currentVotes
          : Math.round((cand.pollSupport / 100) * c.eligibleVoters * 0.65);
        totalAllVotes += candVotes;
        if (counts[cand.party]) {
          counts[cand.party].votes += candVotes;
        } else {
          counts.IND.votes += candVotes;
        }
      });

      let winningParty: PartyId = c.predictedWinnerParty;

      if (systemMode === 'live_sim') {
        if (c.winnerAnnounced && c.winnerCandidateId) {
          const winner = c.candidates.find(cand => cand.id === c.winnerCandidateId);
          if (winner) winningParty = winner.party;
        } else {
          const sortedByVotes = [...c.candidates].sort((a, b) => b.currentVotes - a.currentVotes);
          if (sortedByVotes[0] && sortedByVotes[0].currentVotes > 0) {
            winningParty = sortedByVotes[0].party;
          }
        }
      } else if (c.winnerAnnounced && c.winnerCandidateId) {
        const winner = c.candidates.find(cand => cand.id === c.winnerCandidateId);
        if (winner) winningParty = winner.party;
      }

      const targetBucket = counts[winningParty] ? winningParty : 'IND';
      counts[targetBucket].count += 1;
      counts[targetBucket].counties.push(c);

      if (c.historical2022?.winnerParty && c.historical2022.winnerParty !== targetBucket) {
        counts[targetBucket].flippedCount += 1;
        totalFlipped += 1;
      }
    });

    const totalSeats = counties.length || 22;
    const partyOrder: PartyId[] = ['KMT', 'DPP', 'TPP', 'NPP', 'TSP', 'IND'];

    const chartData = partyOrder
      .map(partyId => {
        const partyInfo = PARTIES[partyId];
        const entry = counts[partyId];
        return {
          partyId,
          name: partyInfo.name,
          shortName: partyInfo.shortName,
          value: entry.count,
          percentage: totalSeats > 0 ? Number(((entry.count / totalSeats) * 100).toFixed(1)) : 0,
          votes: entry.votes,
          voteSharePct: totalAllVotes > 0 ? Number(((entry.votes / totalAllVotes) * 100).toFixed(1)) : 0,
          flippedCount: entry.flippedCount,
          color: partyInfo.color,
          counties: entry.counties
        };
      })
      .filter(item => item.value > 0 || item.votes > 0);

    const voteLandscape = {
      KMT: counts.KMT.votes,
      DPP: counts.DPP.votes,
      TPP: counts.TPP.votes,
      IND: counts.IND.votes + counts.NPP.votes + counts.TSP.votes,
      totalAllVotes,
      pctKMT: totalAllVotes > 0 ? (counts.KMT.votes / totalAllVotes) * 100 : 0,
      pctDPP: totalAllVotes > 0 ? (counts.DPP.votes / totalAllVotes) * 100 : 0,
      pctTPP: totalAllVotes > 0 ? (counts.TPP.votes / totalAllVotes) * 100 : 0,
      pctIND: totalAllVotes > 0 ? ((counts.IND.votes + counts.NPP.votes + counts.TSP.votes) / totalAllVotes) * 100 : 0
    };

    return {
      chartData,
      totalSeats,
      announcedCount,
      totalAllVotes,
      totalFlipped,
      voteLandscape
    };
  }, [counties, systemMode]);

  // 3.5. Track live CEC / counting snapshots over time & build cumulative vote-share climb curve
  const overallStationProgress = React.useMemo(() => {
    const reported = counties.reduce((acc, c) => acc + c.stationsReported, 0);
    const total = counties.reduce((acc, c) => acc + c.stationsTotal, 0);
    const eligibleTotal = counties.reduce((acc, c) => acc + c.eligibleVoters, 0);
    const pct = total > 0 ? Number(((reported / total) * 100).toFixed(1)) : 0;
    const latestCecTime = counties.find(c => c.cecUpdatedAt)?.cecUpdatedAt || '';
    return { reported, total, eligibleTotal, pct, latestCecTime };
  }, [counties]);

  // 3.6. Election voting-end countdown / live counting status (Taiwan UTC+8, 2026-11-28 16:00 close)
  const electionClockStatus = React.useMemo(() => {
    const votingEndMs = Date.parse('2026-11-28T16:00:00+08:00');
    const diffMs = votingEndMs - nowMs;

    const twTimeFormatter = new Intl.DateTimeFormat('zh-TW', {
      timeZone: 'Asia/Taipei',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const currentTwTime = twTimeFormatter.format(new Date(nowMs));

    if (diffMs > 0) {
      const totalSec = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const pad = (n: number) => n.toString().padStart(2, '0');
      return {
        phase: 'before_close' as const,
        label: '距離 2026 投票結束剩餘',
        primaryDisplay: days > 0 ? `${days}天 ${pad(hours)}:${pad(mins)}:${pad(secs)}` : `${pad(hours)}:${pad(mins)}:${pad(secs)}`,
        subText: `台灣時間 ${currentTwTime} · 11/28 16:00 截止投票`,
        accentClass: 'text-amber-400'
      };
    }

    const elapsedSec = Math.max(0, Math.floor((nowMs - votingEndMs) / 1000));
    const elHours = Math.floor(elapsedSec / 3600);
    const elMins = Math.floor((elapsedSec % 3600) / 60);
    const elSecs = elapsedSec % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');

    const isAllReported = overallStationProgress.total > 0 && overallStationProgress.reported >= overallStationProgress.total;

    if (isAllReported) {
      return {
        phase: 'completed' as const,
        label: '開票計票即時狀態',
        primaryDisplay: '全台開票完成',
        subText: `台灣時間 ${currentTwTime} · 22 縣市投票所全數開票完畢`,
        accentClass: 'text-emerald-400'
      };
    }

    return {
      phase: 'counting' as const,
      label: '開票計票即時狀態',
      primaryDisplay: '即時開票計票中',
      subText: `已持續開票 ${elHours}小時 ${pad(elMins)}分 ${pad(elSecs)}秒 · 台灣時間 ${currentTwTime}`,
      accentClass: 'text-rose-400'
    };
  }, [nowMs, overallStationProgress]);

  React.useEffect(() => {
    const vl = seatDistribution.voteLandscape;
    if (vl.totalAllVotes <= 0) return;

    const cleanTime = overallStationProgress.latestCecTime
      ? overallStationProgress.latestCecTime.replace(/^11\/28\s*/, '')
      : `${overallStationProgress.pct.toFixed(0)}%`;

    const point = {
      label: cleanTime,
      stationPct: overallStationProgress.pct,
      KMT: Number(vl.pctKMT.toFixed(2)),
      DPP: Number(vl.pctDPP.toFixed(2)),
      TPP: Number(vl.pctTPP.toFixed(2)),
      IND: Number(vl.pctIND.toFixed(2)),
      totalVotes: vl.totalAllVotes
    };

    setLiveSnapshots(prev => {
      const last = prev[prev.length - 1];
      if (
        last &&
        last.label === point.label &&
        last.totalVotes === point.totalVotes &&
        last.KMT === point.KMT &&
        last.DPP === point.DPP
      ) {
        return prev;
      }
      const next = [...prev, point];
      return next.slice(-24);
    });
  }, [seatDistribution.voteLandscape, overallStationProgress]);

  const livePartyTrendSeries = React.useMemo(() => {
    const currentStationPct = overallStationProgress.pct;
    const curKmt = seatDistribution.voteLandscape.pctKMT;
    const curDpp = seatDistribution.voteLandscape.pctDPP;
    const curTpp = seatDistribution.voteLandscape.pctTPP;
    const curInd = seatDistribution.voteLandscape.pctIND;
    const hasVotes = seatDistribution.voteLandscape.totalAllVotes > 0;

    if (trendMode === 'snapshots' && liveSnapshots.length >= 2) {
      return liveSnapshots;
    }

    // Reconstruct station-weighted progression checkpoints from 16:30 up to current live reporting rate
    const targetPct = isLive && currentStationPct > 0 ? currentStationPct : 48;
    const checkpoints = [
      { ratio: 0.12, time: '16:30' },
      { ratio: 0.28, time: '17:05' },
      { ratio: 0.46, time: '17:40' },
      { ratio: 0.65, time: '18:15' },
      { ratio: 0.84, time: '18:45' },
      {
        ratio: 1.0,
        time: isLive
          ? (overallStationProgress.latestCecTime
              ? overallStationProgress.latestCecTime.replace(/^11\/28\s*/, '')
              : `開票 ${targetPct.toFixed(0)}%`)
          : '封關推演'
      }
    ];

    // Weight each county at earlier reporting ratios using county reporting speed (smaller counties report earlier)
    const series = checkpoints.map(cp => {
      if (cp.ratio === 1.0 && hasVotes) {
        return {
          label: cp.time,
          stationPct: Number(targetPct.toFixed(1)),
          KMT: Number(curKmt.toFixed(2)),
          DPP: Number(curDpp.toFixed(2)),
          TPP: Number(curTpp.toFixed(2)),
          IND: Number(curInd.toFixed(2)),
          totalVotes: seatDistribution.voteLandscape.totalAllVotes
        };
      }

      const totals = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
      let sumAll = 0;

      counties.forEach((c, idx) => {
        const sizeFactor = Math.max(0, Math.min(1, (2700 - c.stationsTotal) / 2700));
        const speedWeight = 0.75 + sizeFactor * 0.65 + ((idx % 4) - 1.5) * 0.04;
        const localProgress = Math.min(1, Math.max(0.05, cp.ratio * speedWeight));

        c.candidates.forEach(cand => {
          const baseV = isLive && cand.currentVotes > 0
            ? cand.currentVotes
            : Math.round((cand.pollSupport / 100) * c.eligibleVoters * 0.65);
          // Slight early-station urban/rural swing before full convergence
          const partyEarlySkew =
            cand.party === 'KMT' ? 1 + (1 - cp.ratio) * 0.035 :
            cand.party === 'DPP' ? 1 - (1 - cp.ratio) * 0.025 :
            cand.party === 'TPP' ? 1 - (1 - cp.ratio) * 0.05 :
            1 + (1 - cp.ratio) * 0.02;
          const v = baseV * localProgress * partyEarlySkew;
          sumAll += v;
          if (cand.party === 'KMT') totals.KMT += v;
          else if (cand.party === 'DPP') totals.DPP += v;
          else if (cand.party === 'TPP') totals.TPP += v;
          else totals.IND += v;
        });
      });

      const pct = (v: number) => (sumAll > 0 ? Number(((v / sumAll) * 100).toFixed(2)) : 0);
      return {
        label: cp.time,
        stationPct: Number((targetPct * cp.ratio).toFixed(1)),
        KMT: pct(totals.KMT),
        DPP: pct(totals.DPP),
        TPP: pct(totals.TPP),
        IND: pct(totals.IND),
        totalVotes: Math.round(sumAll)
      };
    });

    return series;
  }, [counties, isLive, overallStationProgress, seatDistribution.voteLandscape, trendMode, liveSnapshots]);

  // 4. Demographic distribution
  const populationData = React.useMemo(() => {
    const pop = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    let totalPop = 0;
    counties.forEach(c => {
      totalPop += c.eligibleVoters;
      let party: PartyId = c.predictedWinnerParty;
      if (systemMode === 'live_sim') {
        if (c.winnerAnnounced && c.winnerCandidateId) {
          const winner = c.candidates.find(cand => cand.id === c.winnerCandidateId);
          if (winner) party = winner.party;
        } else {
          const sortedByVotes = [...c.candidates].sort((a, b) => b.currentVotes - a.currentVotes);
          if (sortedByVotes[0] && sortedByVotes[0].currentVotes > 0) {
            party = sortedByVotes[0].party;
          }
        }
      }
      if (party === 'KMT') pop.KMT += c.eligibleVoters;
      else if (party === 'DPP') pop.DPP += c.eligibleVoters;
      else if (party === 'TPP') pop.TPP += c.eligibleVoters;
      else pop.IND += c.eligibleVoters;
    });

    return {
      pop,
      totalPop,
      pctKMT: totalPop > 0 ? (pop.KMT / totalPop) * 100 : 0,
      pctDPP: totalPop > 0 ? (pop.DPP / totalPop) * 100 : 0,
      pctTPP: totalPop > 0 ? (pop.TPP / totalPop) * 100 : 0,
      pctIND: totalPop > 0 ? (pop.IND / totalPop) * 100 : 0
    };
  }, [counties, systemMode]);

  // 5. County Polling Station Reporting Progress (50% / 80% / 100% color tiers for Recharts RadialBar)
  const stationProgressSummary = React.useMemo(() => {
    const getProgressTier = (pct: number) => {
      if (pct >= 100) {
        return {
          fill: '#eab308',
          tier: 'tier100' as const,
          tierLabel: '100% 完成',
          badgeClass: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50'
        };
      }
      if (pct >= 80) {
        return {
          fill: '#10b981',
          tier: 'tier80' as const,
          tierLabel: '已達 80%',
          badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
        };
      }
      if (pct >= 50) {
        return {
          fill: '#38bdf8',
          tier: 'tier50' as const,
          tierLabel: '已達 50%',
          badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/50'
        };
      }
      return {
        fill: '#64748b',
        tier: 'below50' as const,
        tierLabel: '未達 50%',
        badgeClass: 'bg-slate-800 text-slate-300 border-slate-700'
      };
    };

    let totalReported = 0;
    let totalStations = 0;
    let completed100 = 0;
    let reached80 = 0;
    let reached50 = 0;
    let below50 = 0;

    const allItems = counties.map(c => {
      totalReported += c.stationsReported;
      totalStations += c.stationsTotal;
      const pct = c.stationsTotal > 0
        ? Number(((c.stationsReported / c.stationsTotal) * 100).toFixed(1))
        : 0;
      const tierInfo = getProgressTier(pct);

      if (tierInfo.tier === 'tier100') completed100++;
      else if (tierInfo.tier === 'tier80') reached80++;
      else if (tierInfo.tier === 'tier50') reached50++;
      else below50++;

      return {
        id: c.id,
        name: c.name,
        isMetro: c.isMetro,
        isBattleground: c.status === 'battleground' || c.status === 'tpp_contested',
        stationsReported: c.stationsReported,
        stationsTotal: c.stationsTotal,
        progressPct: pct,
        ...tierInfo
      };
    });

    const filtered = allItems.filter(item => {
      if (radialScope === 'metro') return item.isMetro;
      if (radialScope === 'battleground') return item.isBattleground;
      return true;
    });

    // Ascending for RadialBarChart (highest progress on outermost rings), descending for list
    const chartData = [...filtered].sort((a, b) => a.progressPct - b.progressPct);
    const listData = [...filtered].sort((a, b) => b.progressPct - a.progressPct);
    const nationalRate = totalStations > 0 ? Number(((totalReported / totalStations) * 100).toFixed(1)) : 0;

    return {
      chartData,
      listData,
      totalReported,
      totalStations,
      nationalRate,
      completed100,
      reached80,
      reached50,
      below50
    };
  }, [counties, radialScope]);

  const RadialProgressTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-md min-w-[180px]">
          <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-slate-800">
            <span className="flex items-center gap-1.5 font-bold text-white text-sm">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: item.fill }}
              />
              {item.name}
            </span>
            <span className="font-mono font-bold text-white tabular-nums">
              {item.progressPct}%
            </span>
          </div>
          <div className="space-y-1 text-[11px] font-mono tabular-nums text-slate-300">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400 font-sans">已開票所</span>
              <span>{item.stationsReported.toLocaleString()} / {item.stationsTotal.toLocaleString()} 所</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400 font-sans">達成階段</span>
              <span style={{ color: item.fill }} className="font-bold font-sans">{item.tierLabel}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const SeatPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-md max-w-[260px]">
          <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-slate-800">
            <span className="flex items-center gap-1.5 font-bold text-white text-sm">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: item.color }}
              />
              {item.name}
            </span>
            <span className="font-mono font-bold text-white tabular-nums">
              {item.value} 席 ({item.percentage}%)
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-sky-300 mb-1.5 tabular-nums">
            <span className="text-slate-400 font-sans">
              {systemMode === 'live_sim' ? '累積總得票：' : '預估總得票：'}
            </span>
            <span>{item.votes.toLocaleString()} 票 ({item.voteSharePct}%)</span>
          </div>
          <div className="text-[11px] text-slate-300 leading-relaxed">
            <span className="text-slate-400 block mb-0.5">
              {systemMode === 'live_sim' ? '領先／當選縣市：' : '預估勝選縣市：'}
            </span>
            {item.counties.length > 0
              ? item.counties.map((c: CountyElectionData) => c.name).join('、')
              : '暫無領先縣市'}
          </div>
        </div>
      );
    }
    return null;
  };

  const VoteTrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const point = payload[0]?.payload;
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-md min-w-[195px]">
          <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-slate-800">
            <span className="font-bold text-white">{label}</span>
            {point && (
              <span className="font-mono text-[11px] text-sky-400 tabular-nums">
                開票率 {point.stationPct}%
              </span>
            )}
          </div>
          <div className="space-y-1">
            {payload.map((entry: any) => (
              <div key={entry.dataKey} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {Number(entry.value).toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
          {point?.totalVotes > 0 && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-800 text-[10px] font-mono text-slate-400 flex justify-between tabular-nums">
              <span>累積有效票</span>
              <span>{point.totalVotes.toLocaleString()} 票</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* 0. Live Real-time Election News Ticker (Powered by Google Search API) */}
      <ElectionNewsTicker onSelectCounty={onSelectCounty} />

      {/* 0.5. National Total Vote Scoreboard (Hero KPI Display) */}
      <section
        aria-label="全國總票數看板"
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Vote className="w-4 h-4 text-sky-400 shrink-0" />
            <h3 className="font-bold text-sm sm:text-base text-white tracking-tight">
              全國總票數看板
            </h3>
          </div>
          <div className="text-xs text-slate-400 font-mono tabular-nums">
            <span>{isLive ? '即時有效總票統計' : '封關民調總票推估'}</span>
            {overallStationProgress.latestCecTime && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
                <span className="text-emerald-400">中選會更新 {overallStationProgress.latestCecTime}</span>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-800">
          {/* Metric 1: Total Votes Counted */}
          <div className="pb-4 sm:pb-0 sm:pr-4 flex flex-col justify-between min-w-0">
            <span className="text-xs font-medium text-slate-400">
              {isLive ? '目前已開總票數' : '預估全國有效總票'}
            </span>
            <div className="mt-1.5 flex items-baseline gap-1.5 flex-wrap">
              <span className="text-3xl sm:text-[1.75rem] xl:text-[2rem] font-black text-white font-mono tabular-nums tracking-tight leading-none whitespace-nowrap">
                {seatDistribution.totalAllVotes.toLocaleString()}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-400 shrink-0">票</span>
            </div>
            <p className="mt-2 text-[11px] text-slate-400 font-mono tabular-nums">
              總選舉人數 {overallStationProgress.eligibleTotal.toLocaleString()} 人
              {overallStationProgress.eligibleTotal > 0 && isLive && (
                <>
                  <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span>
                  <span>
                    已計 {((seatDistribution.totalAllVotes / overallStationProgress.eligibleTotal) * 100).toFixed(1)}%
                  </span>
                </>
              )}
            </p>
          </div>

          {/* Metric 2: Polling Station Reporting Ratio */}
          <div className="py-4 sm:py-0 sm:px-4 flex flex-col justify-between min-w-0">
            <span className="text-xs font-medium text-slate-400">
              全台已開票所比例
            </span>
            <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
              <span className="text-3xl sm:text-[1.85rem] xl:text-[2.15rem] font-black text-sky-400 font-mono tabular-nums tracking-tight leading-none whitespace-nowrap">
                {overallStationProgress.pct.toFixed(1)}%
              </span>
              <span className="text-[11px] font-mono text-slate-300 tabular-nums whitespace-nowrap">
                {overallStationProgress.reported.toLocaleString()} / {overallStationProgress.total.toLocaleString()} 所
              </span>
            </div>
            <div className="mt-2.5 space-y-1">
              <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, overallStationProgress.pct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Metric 3: Voting End Countdown / Real-time Counting Status */}
          <div className="pt-4 sm:pt-0 sm:pl-4 flex flex-col justify-between min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{electionClockStatus.label}</span>
            </div>
            <div className="mt-1.5">
              <span className={`text-2xl sm:text-[1.45rem] xl:text-[1.65rem] font-black font-mono tabular-nums tracking-tight leading-tight block ${electionClockStatus.accentClass}`}>
                {electionClockStatus.primaryDisplay}
              </span>
            </div>
            <p className="mt-2 text-[11px] text-slate-400 font-mono tabular-nums">
              {electionClockStatus.subText}
            </p>
          </div>
        </div>
      </section>

      {/* 1. National 22-County Projected / Live Seat Distribution Pie Chart (Recharts) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <PieChartIcon className="w-4 h-4 text-sky-400" />
            <span className="font-bold text-sm text-white">
              {systemMode === 'live_sim'
                ? '全台 22 縣市即時得票政黨版圖與席次分布'
                : '全台 22 縣市預估席次分布圖'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {seatDistribution.totalFlipped > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-950/70 text-amber-300 border border-amber-700/70 font-mono">
                翻轉變天 {seatDistribution.totalFlipped} 縣市
              </span>
            )}
            {systemMode === 'live_sim' ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/70 text-rose-300 border border-rose-800/70 font-mono">
                <CheckCircle2 className="w-3 h-3" />
                已確定當選 {seatDistribution.announcedCount} / {seatDistribution.totalSeats} 席
              </span>
            ) : (
              <span className="text-slate-400">
                依各選區最新民調領先與選情評級自動統計
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-3">
          {/* Recharts PieChart Donut */}
          <div className="md:col-span-5 relative h-56 flex items-center justify-center bg-slate-950/70 rounded-xl border border-slate-800/70 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={seatDistribution.chartData.filter(item => item.value > 0)}
                  dataKey="value"
                  nameKey="shortName"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="#0f172a"
                  strokeWidth={2}
                >
                  {seatDistribution.chartData
                    .filter(item => item.value > 0)
                    .map(entry => (
                      <Cell
                        key={`seat-cell-${entry.partyId}`}
                        fill={entry.color}
                      />
                    ))}
                </Pie>
                <Tooltip content={<SeatPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Donut Summary */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] text-slate-400">
                {systemMode === 'live_sim' ? '即時總席次' : '預估總席次'}
              </span>
              <span className="text-2xl font-black text-white font-mono tabular-nums leading-tight">
                {seatDistribution.totalSeats}
              </span>
              <span className="text-[10px] text-slate-500">縣市長席次</span>
            </div>
          </div>

          {/* Dynamic Party Seat Breakdown & Clickable County Chips */}
          <div className="md:col-span-7 space-y-2.5">
            {seatDistribution.chartData.map(item => (
              <div
                key={item.partyId}
                className="bg-slate-950/80 border border-slate-800/80 rounded-lg p-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-bold text-xs sm:text-sm text-white">
                      {item.name}
                    </span>
                    {item.flippedCount > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-700/70 font-semibold">
                        +{item.flippedCount} 翻轉
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 font-mono tabular-nums">
                    <span className="text-[11px] text-sky-300">
                      {item.votes.toLocaleString()} 票 ({item.voteSharePct}%)
                    </span>
                    <span className="text-sm font-black text-white">
                      {item.value} 席
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ({item.percentage}%)
                    </span>
                  </div>
                </div>

                {/* Progress Bar proportional to 22 seats */}
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color
                    }}
                  />
                </div>

                {/* County chips */}
                <div className="flex flex-wrap gap-1">
                  {item.counties.length > 0 ? (
                    item.counties.map(c => {
                      const isFlipped = c.historical2022?.winnerParty && c.historical2022.winnerParty !== item.partyId;
                      return (
                        <button
                          key={c.id}
                          onClick={() => onSelectCounty(c.id)}
                          title={isFlipped ? `2022為${PARTIES[c.historical2022.winnerParty].shortName}執政，目前翻轉` : undefined}
                          className={`text-[10px] px-1.5 py-0.5 rounded transition-colors cursor-pointer inline-flex items-center gap-1 ${
                            isFlipped
                              ? 'bg-amber-950/60 hover:bg-amber-900/70 text-amber-200 border border-amber-600/70 font-semibold'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-600'
                          }`}
                        >
                          {c.name}
                          {isFlipped && <span className="text-[9px] text-amber-400">★翻</span>}
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-[10px] text-slate-500">暫無領先縣市（計入全台累積得票）</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 1.2. National Real-Time Party Vote Share Trend Multi-Line Chart (Recharts) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              <span className="font-bold text-sm text-white">
                全台即時政黨得票率走勢圖
              </span>
            </div>
            <span className="text-[11px] text-slate-400 block mt-0.5">
              {isLive
                ? `依即時開票進度（目前 ${overallStationProgress.pct}%）追蹤各主要政黨全台累積得票率消長`
                : '依各縣市最新民調與規模權重推演開票過程政黨得票率走勢'}
            </span>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            <button
              type="button"
              onClick={() => setTrendMode('curve')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                trendMode === 'curve'
                  ? 'bg-blue-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              開票爬升曲線
            </button>
            <button
              type="button"
              onClick={() => setTrendMode('snapshots')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                trendMode === 'snapshots'
                  ? 'bg-blue-600 text-white font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              即時快照紀錄 ({liveSnapshots.length})
            </button>
          </div>
        </div>

        {/* Live Current Vote Share Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3">
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              國民黨
            </span>
            <span className="font-mono font-bold text-blue-400 tabular-nums">
              {seatDistribution.voteLandscape.pctKMT.toFixed(2)}%
            </span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              民進黨
            </span>
            <span className="font-mono font-bold text-emerald-400 tabular-nums">
              {seatDistribution.voteLandscape.pctDPP.toFixed(2)}%
            </span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
              民眾黨
            </span>
            <span className="font-mono font-bold text-teal-400 tabular-nums">
              {seatDistribution.voteLandscape.pctTPP.toFixed(2)}%
            </span>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              無黨／其他
            </span>
            <span className="font-mono font-bold text-slate-300 tabular-nums">
              {seatDistribution.voteLandscape.pctIND.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Multi-Line Recharts LineChart */}
        <div className="w-full h-60 sm:h-64 pt-3">
          {trendMode === 'snapshots' && liveSnapshots.length < 2 ? (
            <div className="h-full flex flex-col items-center justify-center bg-slate-950/60 rounded-xl border border-slate-800/70 text-center px-4">
              <p className="text-xs font-semibold text-slate-300">
                已記錄目前即時開票快照（{liveSnapshots[0]?.label || '最新'}）
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                系統每 30 秒向中選會校時一次，或可切換至「開票爬升曲線」檢視完整開票走勢。
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={livePartyTrendSeries} margin={{ top: 10, right: 16, left: -12, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.7} />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#334155' }}
                />
                <YAxis
                  unit="%"
                  domain={[0, 60]}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={{ stroke: '#334155' }}
                />
                <Tooltip content={<VoteTrendTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                  iconType="circle"
                />
                <Line
                  type="monotone"
                  dataKey="DPP"
                  name="民進黨 (DPP)"
                  stroke={PARTIES.DPP.color}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: PARTIES.DPP.color, strokeWidth: 1.5, stroke: '#0f172a' }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="KMT"
                  name="國民黨 (KMT)"
                  stroke={PARTIES.KMT.color}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: PARTIES.KMT.color, strokeWidth: 1.5, stroke: '#0f172a' }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="TPP"
                  name="民眾黨 (TPP)"
                  stroke={PARTIES.TPP.color}
                  strokeWidth={2}
                  dot={{ r: 3, fill: PARTIES.TPP.color, strokeWidth: 1.5, stroke: '#0f172a' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="IND"
                  name="無黨／其他"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={{ r: 3, fill: '#94a3b8', strokeWidth: 1.5, stroke: '#0f172a' }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 1.5. County Polling Station Reporting Progress (Recharts RadialBar) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400" />
            <span className="font-bold text-sm text-white">各縣市投開票所回報進度</span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums hidden sm:inline">
              全台 {stationProgressSummary.totalReported.toLocaleString()} / {stationProgressSummary.totalStations.toLocaleString()} 所
            </span>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
            {[
              { id: 'all', label: '全部 22 縣市' },
              { id: 'metro', label: '直轄市六都' },
              { id: 'battleground', label: '五五波激戰區' }
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRadialScope(opt.id as 'all' | 'metro' | 'battleground')}
                className={`px-2 py-1 rounded-md font-medium transition-colors ${
                  radialScope === opt.id
                    ? 'bg-blue-600 text-white font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tier Milestone Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3">
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
              未達 50%
            </span>
            <span className="font-mono font-bold text-white tabular-nums">{stationProgressSummary.below50} 縣市</span>
          </div>
          <div className="bg-slate-950/80 border border-sky-900/50 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-sky-300">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
              已達 50%
            </span>
            <span className="font-mono font-bold text-sky-300 tabular-nums">{stationProgressSummary.reached50} 縣市</span>
          </div>
          <div className="bg-slate-950/80 border border-emerald-900/50 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              已達 80%
            </span>
            <span className="font-mono font-bold text-emerald-300 tabular-nums">{stationProgressSummary.reached80} 縣市</span>
          </div>
          <div className="bg-slate-950/80 border border-yellow-900/50 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-yellow-300">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
              100% 完成
            </span>
            <span className="font-mono font-bold text-yellow-300 tabular-nums">{stationProgressSummary.completed100} 縣市</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center pt-3">
          {/* Recharts RadialBarChart */}
          <div className="md:col-span-6 relative h-72 sm:h-80 flex items-center justify-center bg-slate-950/70 rounded-xl border border-slate-800/70 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius={radialScope === 'all' ? '22%' : '28%'}
                outerRadius="98%"
                barSize={radialScope === 'all' ? 4 : 11}
                data={stationProgressSummary.chartData}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar
                  background={{ fill: '#1e293b' }}
                  dataKey="progressPct"
                  cornerRadius={4}
                  isAnimationActive={false}
                >
                  {stationProgressSummary.chartData.map(entry => (
                    <Cell key={`radial-cell-${entry.id}`} fill={entry.fill} />
                  ))}
                </RadialBar>
                <Tooltip content={<RadialProgressTooltip />} />
              </RadialBarChart>
            </ResponsiveContainer>

            {/* Center Average Reporting Rate */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-slate-400">全台回報</span>
              <span className="text-xl sm:text-2xl font-black text-white font-mono tabular-nums leading-tight">
                {stationProgressSummary.nationalRate}%
              </span>
              <span className="text-[10px] text-sky-400 font-mono tabular-nums">
                {stationProgressSummary.completed100}/22 完成
              </span>
            </div>
          </div>

          {/* Interactive County Progress List */}
          <div className="md:col-span-6 max-h-80 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {stationProgressSummary.listData.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectCounty(item.id)}
                className="text-left p-2 rounded-lg bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1.5 text-xs mb-1">
                  <span className="font-bold text-white truncate">{item.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded border font-mono tabular-nums shrink-0 ${item.badgeClass}`}>
                    {item.progressPct}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-1">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, item.progressPct)}%`,
                      backgroundColor: item.fill
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono tabular-nums">
                  <span>{item.stationsReported}/{item.stationsTotal} 所</span>
                  <span style={{ color: item.fill }} className="font-sans font-semibold">
                    {item.tierLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Color Legend */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-500" />
              <span>&lt; 50% 開票初期</span>
            </span>
            <span className="flex items-center gap-1.5 text-sky-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" />
              <span>50% ~ 79.9% 已達半數</span>
            </span>
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span>80% ~ 99.9% 接近底定</span>
            </span>
            <span className="flex items-center gap-1.5 text-yellow-300">
              <span className="w-2.5 h-2.5 rounded-sm bg-yellow-500" />
              <span>100% 全部開票完成</span>
            </span>
          </div>
          {!isLive && (
            <span className="text-[10px] text-amber-400/90">
              提示：目前為選前預估模式，切換至「即時開票計票」可觀看即時動態推進
            </span>
          )}
        </div>
      </div>

      {/* 1.8. Pre-Election Forecast vs Post-Election Party Territory & Discrepancy Analysis */}
      <ForecastVsActualAnalysis
        counties={counties}
        onSelectCounty={onSelectCounty}
        systemMode={systemMode}
      />

      {/* 1.9. Historical 2022 vs 2026 Party Territory Comparison */}
      <HistoricalTerritoryComparison
        counties={counties}
        onSelectCounty={onSelectCounty}
        systemMode={systemMode}
      />

      {/* 2. Campaign Focus News Auto-Scrolling Feed (Google Search Grounding) */}
      <CampaignFocusFeed counties={counties} onSelectCounty={onSelectCounty} />

      {/* 3. Key Campaign Timeline (Vertical Milestone Nodes) */}
      <CampaignTimeline
        counties={counties}
        onSelectCounty={onSelectCounty}
        systemMode={systemMode}
      />

      {/* 4. Social Sentiment & Air War Engagement Monitor (Recharts Horizontal Bar Chart) */}
      <SocialSentimentMonitor onSelectCounty={onSelectCounty} />

      {/* 2. Six Metros High-Command Grid */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white tracking-wide">
              {isLive ? '直轄市六都即時開票計票戰報' : '直轄市六都最新選情民調與勝率預估'}
            </span>
            <span className="text-xs text-slate-400">
              {isLive ? '· 即時得票與票所進度' : '· 2026/11/28 決戰核心'}
            </span>
          </div>
          <span className="text-xs text-slate-400">點擊卡片深入選區</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {metros.map(county => {
            const sorted = [...county.candidates].sort((a, b) =>
              isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
            );
            const leader = sorted[0];
            const runnerUp = sorted[1];
            const marginPctVal = leader && runnerUp
              ? (isLive ? leader.percentage - runnerUp.percentage : leader.pollSupport - runnerUp.pollSupport)
              : 0;
            const margin = leader && runnerUp ? marginPctVal.toFixed(1) : '—';
            const voteMargin = leader && runnerUp ? leader.currentVotes - runnerUp.currentVotes : 0;
            const stationPct = county.stationsTotal > 0
              ? ((county.stationsReported / county.stationsTotal) * 100).toFixed(1)
              : '0.0';

            return (
              <div
                key={county.id}
                onClick={() => onSelectCounty(county.id)}
                className="bg-slate-900/90 hover:bg-slate-850 p-3 rounded-xl border border-slate-800 hover:border-slate-700 cursor-pointer transition-all shadow-md group"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-white group-hover:text-sky-400 transition-colors">
                      {county.name}
                    </span>
                    {isLive ? (
                      county.winnerAnnounced ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded border text-emerald-300 bg-emerald-950/90 border-emerald-700">
                          確定當選
                        </span>
                      ) : marginPctVal < 3 ? (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded border text-rose-300 bg-rose-950/80 border-rose-700 animate-pulse">
                          激戰膠著
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded border text-sky-300 bg-sky-950/80 border-sky-800">
                          開票領先
                        </span>
                      )
                    ) : (
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                        county.status === 'battleground'
                          ? 'text-rose-400 bg-rose-950/80 border-rose-800'
                          : county.status === 'lean_kmt'
                          ? 'text-blue-400 bg-blue-950/80 border-blue-800'
                          : 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
                      }`}>
                        {county.ratingLabel}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {isLive ? `+${voteMargin.toLocaleString()}票` : `差距 +${margin}%`}
                  </span>
                </div>

                {/* Candidate Polling / Live Vote Bars with CEC Ballot Numbers */}
                <div className="mt-2.5 space-y-2">
                  {sorted.slice(0, 2).map((cand, idx) => {
                    const barVal = isLive ? cand.percentage : cand.pollSupport;
                    const isDeclaredWinner = isLive && cand.status === 'declared_winner';

                    return (
                      <div key={cand.id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="flex items-center gap-1.5 font-medium text-slate-200">
                            <CandidateAvatar name={cand.name} party={cand.party} size="xs" />
                            <span
                              className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono tracking-tight shadow-sm border"
                              style={{
                                backgroundColor: `${PARTIES[cand.party]?.color || '#94a3b8'}25`,
                                color: PARTIES[cand.party]?.color || '#94a3b8',
                                borderColor: `${PARTIES[cand.party]?.color || '#94a3b8'}60`
                              }}
                              title={`中選會抽籤公佈號次：${cand.number}號`}
                            >
                              {cand.number}號
                            </span>

                            <span className="font-bold text-white">{cand.name}</span>
                            <span className="text-[10px] font-normal text-slate-400">
                              ({PARTIES[cand.party]?.shortName})
                            </span>
                            {isDeclaredWinner ? (
                              <span className="text-[10px] text-emerald-400 font-bold ml-0.5">當選</span>
                            ) : idx === 0 ? (
                              <span className="text-[10px] text-amber-400 font-bold ml-0.5">領先</span>
                            ) : null}
                          </span>

                          <div className="text-right font-mono tabular-nums">
                            {isLive ? (
                              <>
                                <span className="font-bold text-white">
                                  {cand.currentVotes.toLocaleString()} 票
                                </span>
                                <span className="text-[11px] text-sky-400 ml-1.5">
                                  {cand.percentage}%
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="font-bold text-white">
                                  民調 {cand.pollSupport}%
                                </span>
                                <span className="text-[10px] text-slate-400 ml-1.5">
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
                              width: `${Math.min(100, barVal * 1.5)}%`,
                              backgroundColor: PARTIES[cand.party]?.color || '#94a3b8'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="truncate max-w-[210px] font-mono tabular-nums">
                    {isLive
                      ? `已開票所：${county.stationsReported}/${county.stationsTotal} (${stationPct}%)`
                      : `未表態選民：${county.undecidedRatio}%`}
                  </span>
                  <span className="text-sky-400 font-medium group-hover:underline">
                    {isLive ? '開票明細 →' : '選情分析 →'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Top 5 Battlegrounds Alert Strip with CEC Ballot Numbers */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-rose-400">
            <Flame className="w-4 h-4 fill-rose-500/20" />
            <span className="font-bold text-sm text-white">
              {isLive ? '全台五大即時開票激戰區（得票差距最小）' : '全台五大五五波激戰區（民調差距 < 3.0%）'}
            </span>
          </div>
          <span className="text-xs text-rose-400 font-mono font-medium">
            {isLive ? '即時票數拉鋸追蹤' : '勝負在誤差範圍內'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {battlegrounds.map(item => {
            const stationPct = item.county.stationsTotal > 0
              ? ((item.county.stationsReported / item.county.stationsTotal) * 100).toFixed(1)
              : '0.0';
            return (
              <div
                key={item.county.id}
                onClick={() => onSelectCounty(item.county.id)}
                className="bg-slate-950 p-2.5 rounded-lg border border-rose-950/80 hover:border-rose-700/60 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-bold text-white mb-1.5">
                  <span>{item.county.name}</span>
                  <span className="text-rose-400 font-mono tabular-nums">
                    {isLive ? `+${item.marginVotes.toLocaleString()}票` : `+${item.marginPct.toFixed(1)}%`}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 flex items-center justify-between mb-1">
                  <span className="flex items-center gap-1.5 min-w-0">
                    {item.leader && (
                      <CandidateAvatar name={item.leader.name} party={item.leader.party} size="xs" />
                    )}
                    <span className="px-1 py-0.2 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 font-mono shrink-0">
                      {item.leader?.number}號
                    </span>
                    <span className="truncate font-medium text-slate-200">{item.leader?.name}</span>
                  </span>
                  <span className="tabular-nums font-bold text-white">
                    {isLive ? `${item.leader?.percentage}%` : `${item.leader?.pollSupport}%`}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 flex items-center justify-between tabular-nums">
                  <span>
                    緊咬: {item.runnerUp?.number}號 {item.runnerUp?.name} (
                    {isLive ? `${item.runnerUp?.percentage}%` : `${item.runnerUp?.pollSupport}%`})
                  </span>
                  <span>
                    {isLive ? `差距 ${item.marginPct.toFixed(1)}%` : `勝率 ${item.leader?.winProbability}%`}
                  </span>
                </div>
                <div className="mt-1.5 pt-1.5 border-t border-slate-800/80 text-[10px] text-slate-400 truncate font-mono tabular-nums">
                  {isLive
                    ? `已開 ${stationPct}% · ${item.leader?.currentVotes.toLocaleString()} vs ${item.runnerUp?.currentVotes.toLocaleString()}`
                    : `未表態: ${item.county.undecidedRatio}% · ${item.county.keyBattlegroundReason || '基層組織拉鋸'}`}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Recharts: National Voter Demographics & Historical Party Vote Trend (2018 vs 2022 vs 2026) */}
      <DemographicTrendsChart
        title="全台選民年齡結構變遷與歷屆政黨得票走勢"
        subtitle="過去兩次九合一大選（2018、2022）實績至2026年預估得票率消長"
        trendsData={NATIONAL_PARTY_VOTE_TREND}
        demographicsData={NATIONAL_DEMOGRAPHICS_TREND}
        insightsText="全國60歲以上選民佔比突破 35.6%，高齡化使得各陣營陸軍樁腳與長者福利訴求比重大增；而20-39歲青年首投與青壯選民在雙北、台中、新竹等新興重劃都會區，則直接決定了藍綠白三腳督的棄保與最終勝負走向。"
      />

      {/* 4. Electoral Power: National Party Vote Share Landscape & Population Governed */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-4">
        {/* 4A. National Party Vote Share Landscape (Strictly Driven by Vote Counts) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              <span className="font-bold text-sm text-white">
                {isLive ? '全台各政黨即時累積得票版圖' : '全台各政黨預估總得票版圖'}
              </span>
            </div>
            <span className="text-xs font-mono text-sky-300 tabular-nums">
              {isLive
                ? `已計有效票 ${seatDistribution.voteLandscape.totalAllVotes.toLocaleString()} 票`
                : `推估總票數 ${seatDistribution.voteLandscape.totalAllVotes.toLocaleString()} 票`}
            </span>
          </div>

          <div className="w-full h-5 bg-slate-950 rounded-lg overflow-hidden flex my-2 border border-slate-800">
            <div
              className="h-full bg-blue-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${seatDistribution.voteLandscape.pctKMT}%` }}
              title={`國民黨: ${seatDistribution.voteLandscape.KMT.toLocaleString()} 票 (${seatDistribution.voteLandscape.pctKMT.toFixed(1)}%)`}
            >
              {seatDistribution.voteLandscape.pctKMT > 10 ? `藍 ${seatDistribution.voteLandscape.pctKMT.toFixed(1)}%` : ''}
            </div>
            <div
              className="h-full bg-emerald-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${seatDistribution.voteLandscape.pctDPP}%` }}
              title={`民進黨: ${seatDistribution.voteLandscape.DPP.toLocaleString()} 票 (${seatDistribution.voteLandscape.pctDPP.toFixed(1)}%)`}
            >
              {seatDistribution.voteLandscape.pctDPP > 10 ? `綠 ${seatDistribution.voteLandscape.pctDPP.toFixed(1)}%` : ''}
            </div>
            <div
              className="h-full bg-teal-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${seatDistribution.voteLandscape.pctTPP}%` }}
              title={`民眾黨: ${seatDistribution.voteLandscape.TPP.toLocaleString()} 票 (${seatDistribution.voteLandscape.pctTPP.toFixed(1)}%)`}
            >
              {seatDistribution.voteLandscape.pctTPP > 5 ? `白 ${seatDistribution.voteLandscape.pctTPP.toFixed(1)}%` : ''}
            </div>
            <div
              className="h-full bg-slate-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${seatDistribution.voteLandscape.pctIND}%` }}
              title={`無黨/其他: ${seatDistribution.voteLandscape.IND.toLocaleString()} 票 (${seatDistribution.voteLandscape.pctIND.toFixed(1)}%)`}
            >
              {seatDistribution.voteLandscape.pctIND > 6 ? `其他 ${seatDistribution.voteLandscape.pctIND.toFixed(1)}%` : ''}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-0.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-blue-600 shrink-0"></span>
              <span className="text-slate-300">藍營總票：</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {seatDistribution.voteLandscape.KMT.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-600 shrink-0"></span>
              <span className="text-slate-300">綠營總票：</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {seatDistribution.voteLandscape.DPP.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-teal-600 shrink-0"></span>
              <span className="text-slate-300">白營總票：</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {seatDistribution.voteLandscape.TPP.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-slate-600 shrink-0"></span>
              <span className="text-slate-300">無黨/其他：</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {seatDistribution.voteLandscape.IND.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* 4B. Governed Voter Population Landscape */}
        <div className="pt-3 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="font-bold text-xs sm:text-sm text-slate-200">
              {isLive ? '各政黨領先／當選縣市選民涵蓋版圖（六都加權）' : '各政黨執政人口涵蓋實力預估（六都加權比重）'}
            </span>
            <span className="text-[11px] text-slate-400">
              {isLive ? '依目前得票領先或當選政黨之合格選民數統計' : '依各縣市預估勝出政黨之合格選民人口推估'}
            </span>
          </div>

          {/* Stacked Percentage Bar */}
          <div className="w-full h-4 bg-slate-950 rounded-lg overflow-hidden flex my-2 border border-slate-800">
            <div
              className="h-full bg-blue-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${populationData.pctKMT}%` }}
              title={`國民黨: ${populationData.pctKMT.toFixed(1)}%`}
            >
              {populationData.pctKMT > 10 ? `藍營領先 ${populationData.pctKMT.toFixed(0)}%` : ''}
            </div>
            <div
              className="h-full bg-emerald-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${populationData.pctDPP}%` }}
              title={`民進黨: ${populationData.pctDPP.toFixed(1)}%`}
            >
              {populationData.pctDPP > 10 ? `綠營領先 ${populationData.pctDPP.toFixed(0)}%` : ''}
            </div>
            <div
              className="h-full bg-teal-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${populationData.pctTPP}%` }}
              title={`民眾黨: ${populationData.pctTPP.toFixed(1)}%`}
            >
              {populationData.pctTPP > 5 ? `白 ${populationData.pctTPP.toFixed(0)}%` : ''}
            </div>
            <div
              className="h-full bg-slate-600 transition-all duration-300 flex items-center justify-center text-[10px] font-bold text-white overflow-hidden"
              style={{ width: `${populationData.pctIND}%` }}
              title={`無黨/其他: ${populationData.pctIND.toFixed(1)}%`}
            >
              {populationData.pctIND > 5 ? `其他` : ''}
            </div>
          </div>

          {/* Stats Legends */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-blue-600 shrink-0"></span>
              <span className="text-slate-300">{isLive ? '國民黨領先/當選：' : '國民黨預估執政：'}</span>
              <span className="font-bold text-white tabular-nums">
                {(populationData.pop.KMT / 10000).toFixed(0)} 萬人 ({populationData.pctKMT.toFixed(1)}%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-emerald-600 shrink-0"></span>
              <span className="text-slate-300">{isLive ? '民進黨領先/當選：' : '民進黨預估執政：'}</span>
              <span className="font-bold text-white tabular-nums">
                {(populationData.pop.DPP / 10000).toFixed(0)} 萬人 ({populationData.pctDPP.toFixed(1)}%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-teal-600 shrink-0"></span>
              <span className="text-slate-300">{isLive ? '民眾黨領先/當選：' : '民眾黨預估執政：'}</span>
              <span className="font-bold text-white tabular-nums">
                {(populationData.pop.TPP / 10000).toFixed(0)} 萬人 ({populationData.pctTPP.toFixed(1)}%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-slate-600 shrink-0"></span>
              <span className="text-slate-300">無黨/其他：</span>
              <span className="font-bold text-white tabular-nums">
                {(populationData.pop.IND / 10000).toFixed(0)} 萬人 ({populationData.pctIND.toFixed(1)}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
