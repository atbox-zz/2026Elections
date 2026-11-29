import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  CountyElectionData,
  SystemMode,
  ConstituencySentimentApiResponse,
  ConstituencySentimentMetric
} from '../types/election';
import { INITIAL_COUNTIES } from '../data/countiesData';
import { PARTIES } from '../data/parties';
import { CandidateAvatar } from './CandidateAvatar';
import { PollTrajectoryChart } from './PollTrajectoryChart';
import { PollVsLiveTrendTable } from './PollVsLiveTrendTable';
import {
  Search,
  ArrowUpDown,
  Eye,
  AlertTriangle,
  CheckCircle2,
  Table2,
  Activity,
  ClipboardList,
  MessageSquareText,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';

interface LiveVoteTableProps {
  counties: CountyElectionData[];
  onSelectCounty: (countyId: string) => void;
  selectedCountyId: string | null;
  systemMode?: SystemMode;
}

type ErrorCauseId = 'faction' | 'swing' | 'youth' | 'lineup' | 'base';

interface ErrorCauseMeta {
  id: ErrorCauseId;
  label: string;
  headline: string;
  summary: string;
}

const CAUSE_LABELS: Record<ErrorCauseId, string> = {
  faction: '地方派系整合失利',
  swing: '中間選民棄保效應',
  youth: '青年投票率不如預期／動員波動',
  lineup: '提名異動與黨籍落差',
  base: '隱性基本盤回流效應'
};

const normalizeName = (name: string) => name.replace(/溫/g, '温').replace(/\s+/g, '').trim();

function classifyForecastError(params: {
  county: CountyElectionData;
  preCounty: CountyElectionData;
  preWinner?: CountyElectionData['candidates'][number];
  actualLeader?: CountyElectionData['candidates'][number];
  prePct: number;
  actualPct: number;
  diffPct: number;
  absDiffPct: number;
  isWinnerFlipped: boolean;
}): ErrorCauseMeta {
  const { county, preCounty, preWinner, actualLeader, prePct, actualPct, diffPct, absDiffPct, isWinnerFlipped } = params;
  const undecided = county.undecidedRatio;
  const partyChanged = Boolean(preWinner && actualLeader && preWinner.party !== actualLeader.party);
  const actualName = actualLeader?.name || '';
  const preName = preWinner?.name || '';
  const sameCandidateDifferentParty = Boolean(
    actualLeader && preWinner && normalizeName(actualName) === normalizeName(preName) && partyChanged
  );

  // 1. Specific candidate replacement or party registration mismatch (e.g., 澎湖縣 / 新竹市)
  if (county.id === 'PEN' || (isWinnerFlipped && actualLeader && !preCounty.candidates.some(c => normalizeName(c.name) === normalizeName(actualName)))) {
    return {
      id: 'lineup',
      label: CAUSE_LABELS.lineup,
      headline: '實際參選名單替換與返鄉動員落差',
      summary: `選前模型以 ${preName} (${prePct.toFixed(1)}%) 為基線，實際開票由 ${actualName} (${actualPct.toFixed(2)}%) 勝出；因候選人名單異動且離島投票率未達預期，造成版圖翻轉。`
    };
  }

  if (sameCandidateDifferentParty) {
    return {
      id: 'lineup',
      label: CAUSE_LABELS.lineup,
      headline: '政黨歸屬標註落差與在野棄保匯流',
      summary: `選前已命中 ${actualName} 勝選，但模型將其歸為${PARTIES[preWinner!.party].shortName} (${prePct.toFixed(1)}%)，實際登記為${PARTIES[actualLeader!.party].shortName}；高未表態 (${undecided}%) 投票日強烈集中，推升實得至 ${actualPct.toFixed(2)}%。`
    };
  }

  // 2. Local factional split / safe-seat erosion (e.g., 新竹縣 / 花蓮縣)
  if (county.id === 'HSH') {
    return {
      id: 'faction',
      label: CAUSE_LABELS.faction,
      headline: '藍營派系整合失利與竹科新興人口翻轉',
      summary: `選前預估藍營 ${preName} 可穩守 54.2%，但地方派系整合失利且竹北通勤青年選民大幅轉向 ${actualName}，造成開票得票率 (${actualPct.toFixed(2)}%) 較預估大增 ${diffPct > 0 ? '+' : ''}${diffPct.toFixed(2)}%。`
    };
  }

  if (county.id === 'HUA' || (diffPct < -5 && county.candidates.filter(c => c.percentage >= 15).length >= 2)) {
    return {
      id: 'faction',
      label: CAUSE_LABELS.faction,
      headline: '地方派系整合失利導致泛藍／基層分票',
      summary: `選區內地方山頭與無黨籍強將分庭抗禮，派系整合失利稀釋現任優勢，使 ${actualName} 實際得票率 (${actualPct.toFixed(2)}%) 較選前預估 (${prePct.toFixed(1)}%) 下修 ${diffPct.toFixed(2)}%。`
    };
  }

  // 3. Swing voter tactical consolidation (e.g., 新北市, 台中市, 嘉義市, 宜蘭縣)
  if (county.id === 'NTP' || county.id === 'CYI' || county.id === 'ILA' || (absDiffPct > 5 && undecided >= 18 && county.candidates.length >= 3)) {
    return {
      id: 'swing',
      label: CAUSE_LABELS.swing,
      headline: '高未表態率下之中間選民棄保效應',
      summary: `選前未表態率高達 ${undecided.toFixed(1)}% 且多強並立，投票當日中間與第三勢力選民發生強烈棄保並向 ${actualName} 集中，使實際得票達 ${actualPct.toFixed(2)}%（誤差 ${diffPct > 0 ? '+' : ''}${diffPct.toFixed(2)}%）。`
    };
  }

  // 4. Youth turnout / mobilization divergence (e.g., 台中市, 雲林縣, 嘉義縣, 連江縣, or negative/tight surprises)
  if (county.id === 'TXG' || county.id === 'YUN' || diffPct < -1.5) {
    const isUnderperformed = diffPct < 0;
    return {
      id: 'youth',
      label: isUnderperformed ? CAUSE_LABELS.youth : '青年投票與都會外溢動員超預期',
      headline: isUnderperformed
        ? '青年返鄉與都會投票率不如預期'
        : '青年與基層組織動員高於民調預期',
      summary: isUnderperformed
        ? `實際開票 ${actualName} 獲 ${actualPct.toFixed(2)}%，較選前預估 (${prePct.toFixed(1)}%) 低 ${Math.abs(diffPct).toFixed(2)}%，反映青年與非傳統選民投票率不如預期，選戰回歸基層組織盤對決。`
        : `選前原估呈膠著拉鋸，但開票顯示都會區青年及基層動員力道超出封關民調預期，推升 ${actualName} 以 ${actualPct.toFixed(2)}%（+${diffPct.toFixed(2)}%）逆轉勝出。`
    };
  }

  // 5. Incumbent / hidden base compression (e.g., 屏東, 台東, 南投, 金門, 桃園, 基隆, 台南, 高雄, 台北)
  if (absDiffPct > 5) {
    return {
      id: 'base',
      label: CAUSE_LABELS.base,
      headline: '封關後隱性基本盤回流（民調稀釋修正）',
      summary: `選前電話民調受 ${undecided.toFixed(1)}% 未表態與拒訪稀釋影響而低估強勢候選人；實際投票不表態者不計入分母，使 ${actualName} 實得 ${actualPct.toFixed(2)}% 較預估高出 +${diffPct.toFixed(2)}%。`
    };
  }

  return {
    id: 'base',
    label: '誤差區間內收斂（模型吻合）',
    headline: '基本盤與未表態流向符合預估模型',
    summary: `實際開票 ${actualName} 得票 ${actualPct.toFixed(2)}% 與選前預估 ${prePct.toFixed(1)}% 僅差 ${diffPct > 0 ? '+' : ''}${diffPct.toFixed(2)}%，整體盤勢與封關推估一致。`
  };
}

export const LiveVoteTable: React.FC<LiveVoteTableProps> = ({
  counties,
  onSelectCounty,
  selectedCountyId,
  systemMode = 'forecast'
}) => {
  const isLive = systemMode === 'live_sim';
  const [viewTab, setViewTab] = useState<'tally' | 'error_monitor'>('tally');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'poll' | 'margin' | 'voters' | 'winprob' | 'name'>('margin');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Error monitor specific controls
  const [errorFilter, setErrorFilter] = useState<'all' | 'over5' | 'within5'>('all');
  const [errorSortBy, setErrorSortBy] = useState<'abs_diff' | 'pre' | 'actual' | 'name'>('abs_diff');
  const [errorSortAsc, setErrorSortAsc] = useState<boolean>(false);
  const [reviewScope, setReviewScope] = useState<'divergent' | 'all'>('divergent');
  const [causeFilter, setCauseFilter] = useState<'all' | ErrorCauseId>('all');

  // Network buzz & keyword sentiment correlation API state
  const [sentimentData, setSentimentData] = useState<ConstituencySentimentApiResponse | null>(null);
  const [sentimentLoading, setSentimentLoading] = useState<boolean>(false);
  const [sentimentError, setSentimentError] = useState<string | null>(null);

  const fetchConstituencySentiment = useCallback(async (forceRefresh = false) => {
    setSentimentLoading(true);
    setSentimentError(null);
    try {
      const resp = await fetch(`/api/constituency-sentiment${forceRefresh ? '?refresh=true' : ''}`);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      const data: ConstituencySentimentApiResponse = await resp.json();
      if (data.success && data.counties) {
        setSentimentData(data);
      } else {
        setSentimentError('關鍵詞情緒 API 回傳異常');
      }
    } catch {
      setSentimentError('暫時無法連線至關鍵詞情緒分析 API');
    } finally {
      setSentimentLoading(false);
    }
  }, []);

  useEffect(() => {
    if (viewTab === 'error_monitor' && !sentimentData && !sentimentLoading) {
      fetchConstituencySentiment(false);
    }
  }, [viewTab, sentimentData, sentimentLoading, fetchConstituencySentiment]);

  const baselineMap = useMemo(() => {
    const map = new Map<string, CountyElectionData>();
    INITIAL_COUNTIES.forEach(c => map.set(c.id, c));
    return map;
  }, []);

  // Common region & search filter
  const baseFilteredCounties = useMemo(() => {
    return counties.filter(c => {
      const matchesSearch =
        c.name.includes(searchTerm) ||
        c.englishName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.candidates.some(cand => cand.name.includes(searchTerm) || PARTIES[cand.party].name.includes(searchTerm));

      if (!matchesSearch) return false;

      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'metro') return c.isMetro;
      if (categoryFilter === 'battleground') return c.status === 'battleground' || c.status === 'tpp_contested';
      return c.category === categoryFilter;
    });
  }, [counties, searchTerm, categoryFilter]);

  // Tally tab sorted rows
  const filteredCounties = useMemo(() => {
    return [...baseFilteredCounties].sort((a, b) => {
      const sortedA = [...a.candidates].sort((x, y) =>
        isLive ? y.currentVotes - x.currentVotes : y.pollSupport - x.pollSupport
      );
      const sortedB = [...b.candidates].sort((x, y) =>
        isLive ? y.currentVotes - x.currentVotes : y.pollSupport - x.pollSupport
      );
      const leaderA = sortedA[0];
      const runnerA = sortedA[1];
      const leaderB = sortedB[0];
      const runnerB = sortedB[1];
      const marginA = leaderA && runnerA
        ? (isLive ? leaderA.percentage - runnerA.percentage : leaderA.pollSupport - runnerA.pollSupport)
        : 100;
      const marginB = leaderB && runnerB
        ? (isLive ? leaderB.percentage - runnerB.percentage : leaderB.pollSupport - runnerB.pollSupport)
        : 100;

      let diff = 0;
      if (sortBy === 'margin') diff = marginA - marginB;
      else if (sortBy === 'poll') {
        diff = isLive
          ? (leaderB?.currentVotes || 0) - (leaderA?.currentVotes || 0)
          : (leaderB?.pollSupport || 0) - (leaderA?.pollSupport || 0);
      } else if (sortBy === 'winprob') {
        diff = isLive
          ? (leaderB?.percentage || 0) - (leaderA?.percentage || 0)
          : (leaderB?.winProbability || 0) - (leaderA?.winProbability || 0);
      } else if (sortBy === 'voters') {
        diff = isLive
          ? b.stationsReported / (b.stationsTotal || 1) - a.stationsReported / (a.stationsTotal || 1)
          : b.eligibleVoters - a.eligibleVoters;
      } else if (sortBy === 'name') diff = a.name.localeCompare(b.name);

      return sortAsc ? diff : -diff;
    });
  }, [baseFilteredCounties, sortBy, sortAsc, isLive]);

  // Error monitor computed rows (Pre-election forecast % vs Actual/Current live result %)
  const errorMonitorData = useMemo(() => {
    const allRows = baseFilteredCounties.map(county => {
      const preCounty = baselineMap.get(county.id) || county;
      const preSorted = [...preCounty.candidates].sort((a, b) => b.pollSupport - a.pollSupport);
      const preWinner = preSorted[0];

      const hasLiveVotes = county.candidates.some(c => c.currentVotes > 0);
      const actualSorted = [...county.candidates].sort((a, b) =>
        hasLiveVotes ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
      );
      const actualLeader = actualSorted[0];

      // Find the pre-election projected % for the actual leading/winning candidate (or same party fallback)
      const matchedPreCand = actualLeader
        ? preCounty.candidates.find(c => normalizeName(c.name) === normalizeName(actualLeader.name)) ||
          preCounty.candidates.find(c => c.party === actualLeader.party) ||
          preWinner
        : preWinner;

      const prePct = matchedPreCand ? matchedPreCand.pollSupport : 0;
      const actualPct = actualLeader ? (hasLiveVotes ? actualLeader.percentage : actualLeader.pollSupport) : 0;
      const diffPct = Number((actualPct - prePct).toFixed(2));
      const absDiffPct = Number(Math.abs(diffPct).toFixed(2));
      const isOver5 = absDiffPct > 5;
      const stationRate = county.stationsTotal > 0
        ? Number(((county.stationsReported / county.stationsTotal) * 100).toFixed(1))
        : 0;
      const isWinnerFlipped = Boolean(
        preWinner && actualLeader && normalizeName(preWinner.name) !== normalizeName(actualLeader.name)
      );
      const causeMeta = classifyForecastError({
        county,
        preCounty,
        preWinner,
        actualLeader,
        prePct,
        actualPct,
        diffPct,
        absDiffPct,
        isWinnerFlipped
      });

      return {
        county,
        preWinner,
        actualLeader,
        matchedPreCand,
        prePct,
        actualPct,
        diffPct,
        absDiffPct,
        isOver5,
        hasLiveVotes,
        stationRate,
        isWinnerFlipped,
        causeMeta
      };
    });

    const over5Count = allRows.filter(r => r.isOver5).length;
    const avgAbsError = allRows.length > 0
      ? Number((allRows.reduce((s, r) => s + r.absDiffPct, 0) / allRows.length).toFixed(2))
      : 0;
    const maxRow = [...allRows].sort((a, b) => b.absDiffPct - a.absDiffPct)[0] || null;

    const visibleRows = allRows
      .filter(r => {
        if (errorFilter === 'over5') return r.isOver5;
        if (errorFilter === 'within5') return !r.isOver5;
        return true;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (errorSortBy === 'abs_diff') cmp = a.absDiffPct - b.absDiffPct;
        else if (errorSortBy === 'pre') cmp = a.prePct - b.prePct;
        else if (errorSortBy === 'actual') cmp = a.actualPct - b.actualPct;
        else cmp = a.county.name.localeCompare(b.county.name);
        return errorSortAsc ? cmp : -cmp;
      });

    const reviewBaseRows = [...allRows]
      .filter(r => (reviewScope === 'divergent' ? r.isOver5 || r.isWinnerFlipped : true))
      .sort((a, b) => b.absDiffPct - a.absDiffPct);

    const causeCounts: Record<ErrorCauseId, number> = {
      faction: 0,
      swing: 0,
      youth: 0,
      lineup: 0,
      base: 0
    };
    reviewBaseRows.forEach(r => {
      causeCounts[r.causeMeta.id] = (causeCounts[r.causeMeta.id] || 0) + 1;
    });

    const reviewCards = reviewBaseRows.filter(r =>
      causeFilter === 'all' ? true : r.causeMeta.id === causeFilter
    );

    return {
      rows: visibleRows,
      totalCount: allRows.length,
      over5Count,
      avgAbsError,
      maxRow,
      reviewTotalBase: reviewBaseRows.length,
      causeCounts,
      reviewCards
    };
  }, [baseFilteredCounties, baselineMap, errorFilter, errorSortBy, errorSortAsc, reviewScope, causeFilter]);

  const handleToggleSort = (field: 'poll' | 'margin' | 'voters' | 'winprob' | 'name') => {
    if (sortBy === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortBy(field);
      setSortAsc(field === 'margin');
    }
  };

  const handleToggleErrorSort = (field: 'abs_diff' | 'pre' | 'actual' | 'name') => {
    if (errorSortBy === field) {
      setErrorSortAsc(!errorSortAsc);
    } else {
      setErrorSortBy(field);
      setErrorSortAsc(field === 'name');
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3.5">
      {/* Sub-Tab Bar: Tally Leaderboard vs Error Monitor */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-800">
        <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 gap-1">
          <button
            type="button"
            onClick={() => setViewTab('tally')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              viewTab === 'tally'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Table2 className="w-3.5 h-3.5 shrink-0" />
            <span>{isLive ? '即時選區計票榜' : '選區民調預估榜'}</span>
          </button>

          <button
            type="button"
            onClick={() => setViewTab('error_monitor')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              viewTab === 'error_monitor'
                ? 'bg-rose-600 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>誤差監控</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                viewTab === 'error_monitor' ? 'text-rose-100' : 'text-rose-400'
              }`}
            >
              ({errorMonitorData.over5Count}區 &gt;5%)
            </span>
          </button>
        </div>

        <div className="text-xs text-slate-400 font-mono tabular-nums">
          {viewTab === 'error_monitor'
            ? `顯示 ${errorMonitorData.rows.length} / ${errorMonitorData.totalCount} 縣市 · 平均絕對誤差 ±${errorMonitorData.avgAbsError}%`
            : `顯示 ${filteredCounties.length} / 22 縣市`}
        </div>
      </div>

      {/* Top Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="搜尋縣市、候選人姓名或政黨..."
            className="w-full bg-slate-950 text-slate-100 text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Region Segment Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
          {[
            { id: 'all', label: '全台 22 縣市' },
            { id: 'metro', label: '六都直轄市' },
            { id: 'battleground', label: '五五波激戰區' },
            { id: '北部', label: '北部' },
            { id: '中部', label: '中部' },
            { id: '南部', label: '南部' },
            { id: '東部', label: '東部' },
            { id: '離島', label: '離島' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors text-xs font-medium ${
                categoryFilter === tab.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* View 1: Existing Constituency Vote Tally Table + 3-Month Polling Trajectory LineChart */}
      {viewTab === 'tally' && (
        <div className="space-y-4">
          <PollTrajectoryChart
            counties={filteredCounties.length > 0 ? filteredCounties : counties}
            selectedCountyId={selectedCountyId}
            onOpenCountyDetail={onSelectCounty}
            systemMode={systemMode}
          />

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-medium">
                <th className="py-2.5 px-3">
                  <button
                    onClick={() => handleToggleSort('name')}
                    className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                  >
                    <span>縣市名稱</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-2 whitespace-nowrap">
                  {isLive ? '目前領先／當選人 (中選會號次)' : '預估領先者 (中選會號次)'}
                </th>
                <th className="py-2.5 px-2">
                  <button
                    onClick={() => handleToggleSort('poll')}
                    className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                  >
                    <span>{isLive ? '即時得票數' : '民調支持度 %'}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-2 whitespace-nowrap">
                  {isLive ? (
                    <button
                      onClick={() => handleToggleSort('winprob')}
                      className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>即時得票率 %</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  ) : (
                    '預估得票區間'
                  )}
                </th>
                <th className="py-2.5 px-2">
                  <button
                    onClick={() => handleToggleSort('margin')}
                    className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                  >
                    <span>{isLive ? '領先票數／差距' : '民調勝差'}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-2">
                  {isLive ? (
                    <button
                      onClick={() => handleToggleSort('voters')}
                      className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>開票所進度</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleSort('winprob')}
                      className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                    >
                      <span>勝選機率</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  )}
                </th>
                {!isLive && <th className="py-2.5 px-2 whitespace-nowrap">未表態率</th>}
                <th className="py-2.5 px-2 whitespace-nowrap">{isLive ? '開票狀態' : '選情評等'}</th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">戰報詳情</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredCounties.map(county => {
                const sorted = [...county.candidates].sort((a, b) =>
                  isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
                );
                const leader = sorted[0];
                const runnerUp = sorted[1];
                const marginPctNum = leader && runnerUp
                  ? (isLive ? leader.percentage - runnerUp.percentage : leader.pollSupport - runnerUp.pollSupport)
                  : 100;
                const marginPct = leader && runnerUp ? marginPctNum.toFixed(1) : '—';
                const marginVotes = leader && runnerUp ? leader.currentVotes - runnerUp.currentVotes : 0;
                const stationRate = county.stationsTotal > 0
                  ? ((county.stationsReported / county.stationsTotal) * 100).toFixed(1)
                  : '0.0';
                const isSelected = selectedCountyId === county.id;

                return (
                  <tr
                    key={county.id}
                    onClick={() => onSelectCounty(county.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-blue-950/40 ring-1 ring-inset ring-blue-500/50'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 font-bold text-white">
                        <span>{county.name}</span>
                        {county.isMetro && (
                          <span className="text-[10px] text-sky-400 font-normal">六都</span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 block font-mono">{county.englishName}</span>
                    </td>

                    <td className="py-2.5 px-2 whitespace-nowrap">
                      {leader ? (
                        <div className="flex items-center gap-2">
                          <CandidateAvatar name={leader.name} party={leader.party} size="sm" />
                          <span
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono tracking-tight border"
                            style={{
                              backgroundColor: `${PARTIES[leader.party].color}25`,
                              color: PARTIES[leader.party].color,
                              borderColor: `${PARTIES[leader.party].color}70`
                            }}
                            title={`中選會抽籤公佈號次：${leader.number}號`}
                          >
                            {leader.number}號
                          </span>
                          <span className="font-bold text-slate-100">{leader.name}</span>
                          <span
                            className="text-[10px] px-1 rounded font-medium"
                            style={{
                              color: PARTIES[leader.party].color,
                              backgroundColor: `${PARTIES[leader.party].color}20`
                            }}
                          >
                            {PARTIES[leader.party].shortName}
                          </span>
                        </div>
                      ) : '—'}
                    </td>

                    <td className="py-2.5 px-2 whitespace-nowrap font-mono">
                      <span className="font-bold text-white tabular-nums">
                        {leader
                          ? isLive
                            ? `${leader.currentVotes.toLocaleString()} 票`
                            : `${leader.pollSupport}%`
                          : '—'}
                      </span>
                    </td>

                    <td className="py-2.5 px-2 whitespace-nowrap font-mono text-slate-300 tabular-nums">
                      {leader
                        ? isLive
                          ? <span className="font-bold text-sky-300">{leader.percentage}%</span>
                          : `${leader.projectedMin}% ~ ${leader.projectedMax}%`
                        : '—'}
                    </td>

                    <td className="py-2.5 px-2 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                      {runnerUp ? (
                        <div>
                          <span className={`font-bold ${isLive && marginPctNum < 3 && !county.winnerAnnounced ? 'text-rose-400' : 'text-sky-400'}`}>
                            {isLive ? `+${marginVotes.toLocaleString()} 票 (+${marginPct}%)` : `+${marginPct}%`}
                          </span>
                          <span className="text-[10px] text-slate-400 block">
                            對手: {runnerUp.number}號 {runnerUp.name}{' '}
                            {isLive ? `(${runnerUp.currentVotes.toLocaleString()}票 · ${runnerUp.percentage}%)` : `(${runnerUp.pollSupport}%)`}
                          </span>
                        </div>
                      ) : '—'}
                    </td>

                    <td className="py-2.5 px-2 font-mono whitespace-nowrap">
                      {isLive ? (
                        <div className="min-w-[110px]">
                          <div className="flex items-center justify-between text-[11px] tabular-nums mb-1">
                            <span className="text-slate-300">{county.stationsReported}/{county.stationsTotal}</span>
                            <span className="text-sky-400 font-bold">{stationRate}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-sky-500 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(100, Number(stationRate))}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className={`font-bold tabular-nums ${
                          leader?.winProbability > 60 ? 'text-emerald-400' :
                          leader?.winProbability > 45 ? 'text-amber-400' : 'text-slate-400'
                        }`}>
                          {leader?.winProbability}%
                        </span>
                      )}
                    </td>

                    {!isLive && (
                      <td className="py-2.5 px-2 font-mono text-slate-400 tabular-nums whitespace-nowrap">
                        {county.undecidedRatio}%
                      </td>
                    )}

                    <td className="py-2.5 px-2 whitespace-nowrap">
                      {isLive ? (
                        county.winnerAnnounced ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold text-emerald-300 bg-emerald-950/90 border border-emerald-700">
                            確定當選
                          </span>
                        ) : leader?.status === 'too_close_to_call' || marginPctNum < 3 ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold text-rose-300 bg-rose-950/90 border border-rose-700 animate-pulse">
                            激戰膠著
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-bold text-sky-300 bg-sky-950/80 border border-sky-800">
                            穩定領先
                          </span>
                        )
                      ) : (
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          county.status === 'battleground'
                            ? 'text-rose-400 bg-rose-950/80 border border-rose-800'
                            : county.status.includes('kmt')
                            ? 'text-blue-400 bg-blue-950/80 border border-blue-800'
                            : county.status.includes('dpp')
                            ? 'text-emerald-400 bg-emerald-950/80 border border-emerald-800'
                            : 'text-teal-400 bg-teal-950/80 border border-teal-800'
                        }`}>
                          {county.ratingLabel}
                        </span>
                      )}
                    </td>

                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCounty(county.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white rounded text-[11px] font-medium transition-colors"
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
      )}

      {/* View 2: Error Monitor Tab (誤差監控) */}
      {viewTab === 'error_monitor' && (
        <div className="space-y-3.5">
          {/* Summary KPI Strip + Error Filter Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="bg-slate-950/90 border border-rose-900/60 rounded-lg px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-rose-300 font-medium block">誤差大於 5% 高亮選區</span>
                <span className="text-xs text-slate-400">實際得票率偏離選前預估 &gt; 5.0%</span>
              </div>
              <span className="text-2xl font-black text-rose-400 font-mono tabular-nums">
                {errorMonitorData.over5Count} 區
              </span>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-lg px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 font-medium block">整體平均絕對誤差 (MAE)</span>
                <span className="text-xs text-slate-500">選區實際與預估差值平均</span>
              </div>
              <span className="text-2xl font-black text-sky-400 font-mono tabular-nums">
                ±{errorMonitorData.avgAbsError}%
              </span>
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-lg px-3.5 py-2.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 font-medium block">最大單區數值差異</span>
                <span className="text-xs text-slate-500">
                  {errorMonitorData.maxRow ? `${errorMonitorData.maxRow.county.name} (${errorMonitorData.maxRow.actualLeader?.name || ''})` : '—'}
                </span>
              </div>
              <span className="text-2xl font-black text-rose-400 font-mono tabular-nums">
                {errorMonitorData.maxRow
                  ? `${errorMonitorData.maxRow.diffPct > 0 ? '+' : ''}${errorMonitorData.maxRow.diffPct}%`
                  : '—'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
              {[
                { id: 'all', label: `全部選區 (${errorMonitorData.totalCount})` },
                { id: 'over5', label: `誤差 > 5% (${errorMonitorData.over5Count})` },
                { id: 'within5', label: `誤差 ≤ 5% (${errorMonitorData.totalCount - errorMonitorData.over5Count})` }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setErrorFilter(tab.id as any)}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 font-medium ${
                    errorFilter === tab.id
                      ? tab.id === 'over5'
                        ? 'bg-rose-600 text-white font-bold'
                        : 'bg-sky-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-slate-400">
              註：數值差異 = 實際開票得票率 (%) − 該候選人選前預估值 (%)；絕對誤差 &gt; 5% 以紅色高亮標示
            </span>
          </div>

          {/* Error Monitor Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-medium">
                    <th className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleErrorSort('name')}
                        className="flex items-center gap-1 hover:text-white whitespace-nowrap"
                      >
                        <span>縣市選區</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-2 whitespace-nowrap">實際領先／當選人</th>
                    <th className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleErrorSort('pre')}
                        className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                      >
                        <span>選前預估值 (%)</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleErrorSort('actual')}
                        className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                      >
                        <span>實際開票結果 (%)</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleErrorSort('abs_diff')}
                        className="inline-flex items-center gap-1 hover:text-white whitespace-nowrap"
                      >
                        <span>數值差異 (%)</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-2.5 px-3 whitespace-nowrap">誤差監控狀態</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">開票率 / 詳情</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {errorMonitorData.rows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">
                        找不到符合篩選條件的縣市選區。
                      </td>
                    </tr>
                  ) : (
                    errorMonitorData.rows.map(row => {
                      const isSelected = selectedCountyId === row.county.id;
                      const leader = row.actualLeader;
                      const partyInfo = leader ? PARTIES[leader.party] : null;
                      const diffSign = row.diffPct > 0 ? '+' : '';

                      return (
                        <tr
                          key={row.county.id}
                          onClick={() => onSelectCounty(row.county.id)}
                          className={`cursor-pointer transition-colors ${
                            row.isOver5
                              ? isSelected
                                ? 'bg-rose-950/60 ring-1 ring-inset ring-rose-500/70'
                                : 'bg-rose-950/35 hover:bg-rose-950/55'
                              : isSelected
                              ? 'bg-blue-950/40 ring-1 ring-inset ring-blue-500/50'
                              : 'hover:bg-slate-900/60'
                          }`}
                        >
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5 font-bold text-white">
                              <span className={row.isOver5 ? 'text-rose-200' : 'text-white'}>
                                {row.county.name}
                              </span>
                              {row.county.isMetro && (
                                <span className="text-[10px] text-sky-400 font-normal">六都</span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {row.county.ratingLabel}
                            </span>
                          </td>

                          <td className="py-2.5 px-2 whitespace-nowrap">
                            {leader && partyInfo ? (
                              <div className="flex items-center gap-2">
                                <CandidateAvatar name={leader.name} party={leader.party} size="xs" />
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-white">{leader.name}</span>
                                    <span className="text-[11px]" style={{ color: partyInfo.color }}>
                                      {partyInfo.shortName}
                                    </span>
                                  </div>
                                  {row.isWinnerFlipped && row.preWinner && (
                                    <div className="text-[10px] text-amber-400 mt-0.5">
                                      選前預估領先：{row.preWinner.name} ({PARTIES[row.preWinner.party].shortName})
                                    </div>
                                  )}
                                </div>
                              </div>
                            ) : '—'}
                          </td>

                          <td className="py-2.5 px-3 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                            {row.prePct.toFixed(1)}%
                          </td>

                          <td className="py-2.5 px-3 text-right font-mono font-bold text-white tabular-nums whitespace-nowrap">
                            {row.actualPct.toFixed(2)}%
                          </td>

                          <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded font-black ${
                                row.isOver5
                                  ? 'bg-rose-600/25 text-rose-300 border border-rose-500/60'
                                  : 'text-emerald-400 font-bold'
                              }`}
                            >
                              {diffSign}{row.diffPct.toFixed(2)}%
                            </span>
                          </td>

                          <td className="py-2.5 px-3 whitespace-nowrap">
                            {row.isOver5 ? (
                              <span className="inline-flex items-center gap-1 text-rose-400 font-bold">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                <span>誤差超標 (&gt;5%)</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>正常區間 (≤5%)</span>
                              </span>
                            )}
                          </td>

                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                                {row.stationRate}%
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectCounty(row.county.id);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white rounded text-[11px] font-medium transition-colors"
                              >
                                <Eye className="w-3 h-3" />
                                <span>查看</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Poll vs Live Trend Comparison Table (民調與開票趨勢對照表) */}
          <PollVsLiveTrendTable
            counties={baseFilteredCounties.length > 0 ? baseFilteredCounties : counties}
            selectedCountyId={selectedCountyId}
            onSelectCounty={onSelectCounty}
            systemMode={systemMode}
          />

          {/* Forecast Error Post-Mortem Review Section (選情預估失準檢討) */}
          <section
            aria-label="選情預估失準檢討"
            className="pt-4 border-t border-slate-800 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-amber-400 shrink-0" />
                  <h3 className="text-sm font-bold text-white">選情預估失準檢討</h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  針對各選區預估值與實際開票結果之差距，歸納地方派系整合、棄保效應與投票率波動等誤差來源
                </p>
              </div>

              <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setReviewScope('divergent');
                    setCauseFilter('all');
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 font-medium ${
                    reviewScope === 'divergent'
                      ? 'bg-rose-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  重點失準／翻盤區
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReviewScope('all');
                    setCauseFilter('all');
                  }}
                  className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 font-medium ${
                    reviewScope === 'all'
                      ? 'bg-sky-600 text-white font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  全台全部選區 ({errorMonitorData.totalCount})
                </button>
              </div>
            </div>

            {/* Cause Category Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setCauseFilter('all')}
                className={`px-2.5 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 font-medium ${
                  causeFilter === 'all'
                    ? 'bg-slate-800 text-white border-slate-600 font-bold'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                全部歸因 ({errorMonitorData.reviewTotalBase})
              </button>
              {(Object.keys(CAUSE_LABELS) as ErrorCauseId[]).map(causeId => {
                const count = errorMonitorData.causeCounts[causeId] || 0;
                if (count === 0) return null;
                const active = causeFilter === causeId;
                return (
                  <button
                    key={causeId}
                    type="button"
                    onClick={() => setCauseFilter(causeId)}
                    className={`px-2.5 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 font-medium ${
                      active
                        ? 'bg-amber-600/90 text-white border-amber-500 font-bold'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {CAUSE_LABELS[causeId]} ({count})
                  </button>
                );
              })}
            </div>

            {/* Network Buzz Correlation Quantitative Analysis Panel (網路聲量關聯性) */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2">
                    <MessageSquareText className="w-4 h-4 text-sky-400 shrink-0" />
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      網路聲量關聯性（關鍵詞情緒 API × 預估誤差量化模型）
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    透過 API 擷取各選區封關週社群關鍵詞正負情緒比 (P/N) 與討論暴衝幅，交叉檢驗其與實際開票偏移的統計相關性
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => fetchConstituencySentiment(true)}
                  disabled={sentimentLoading}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-medium text-sky-300 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3 h-3 ${sentimentLoading ? 'animate-spin' : ''}`} />
                  <span>{sentimentLoading ? '擷取關鍵詞數據中...' : '同步最新聲量情緒'}</span>
                </button>
              </div>

              {sentimentError ? (
                <div className="text-xs text-rose-300 bg-rose-950/40 border border-rose-800/60 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
                  <span>{sentimentError}</span>
                  <button
                    type="button"
                    onClick={() => fetchConstituencySentiment(true)}
                    className="text-sky-300 hover:underline font-semibold"
                  >
                    重試
                  </button>
                </div>
              ) : sentimentData ? (
                (() => {
                  const matchedMetrics = errorMonitorData.reviewCards
                    .map(row => ({
                      row,
                      sentiment: sentimentData.counties[row.county.id] as ConstituencySentimentMetric | undefined
                    }))
                    .filter((item): item is { row: typeof errorMonitorData.reviewCards[number]; sentiment: ConstituencySentimentMetric } =>
                      Boolean(item.sentiment)
                    );

                  const avgExplainedInScope = matchedMetrics.length > 0
                    ? (
                        matchedMetrics.reduce((acc, m) => acc + m.sentiment.explainedErrorPct, 0) /
                        matchedMetrics.length
                      ).toFixed(1)
                    : '0.0';
                  const avgAbsActualErrInScope = matchedMetrics.length > 0
                    ? (
                        matchedMetrics.reduce((acc, m) => acc + m.row.absDiffPct, 0) /
                        matchedMetrics.length
                      ).toFixed(1)
                    : '0.0';
                  const avgExplanationShare = Number(avgAbsActualErrInScope) > 0
                    ? Math.min(
                        100,
                        Math.round((Number(avgExplainedInScope) / Number(avgAbsActualErrInScope)) * 100)
                      )
                    : 0;

                  const chartRows = matchedMetrics.slice(0, 8).map(m => ({
                    countyId: m.row.county.id,
                    name: m.row.county.name,
                    actualAbsError: m.row.absDiffPct,
                    explainedByBuzz: m.sentiment.explainedErrorPct,
                    buzzSurgePct: m.sentiment.buzzSurgePct,
                    pnRatio: m.sentiment.pnRatio,
                    rScore: m.sentiment.correlationScore,
                    topKeyword: m.sentiment.keywords[0]?.term || ''
                  }));

                  return (
                    <div className="space-y-3">
                      {/* 4 Quantitative Correlation Metrics */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                          <span className="text-[11px] text-slate-400 block">聲量－誤差相關係數 (|r|)</span>
                          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                            <span className="text-lg font-black text-sky-300">
                              r = {sentimentData.summary.avgPearsonR.toFixed(2)}
                            </span>
                            <span className="text-[11px] text-emerald-400 font-semibold">
                              (R² {sentimentData.summary.rSquaredPct}%)
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            高度統計正相關（封關週聲量越異常，誤差越大）
                          </span>
                        </div>

                        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                          <span className="text-[11px] text-slate-400 block">失準區平均聲量週爆衝</span>
                          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                            <span className="text-lg font-black text-rose-400">
                              +{sentimentData.summary.flippedSentimentSurgeAvg}%
                            </span>
                            <span className="text-[11px] text-amber-300 font-semibold">
                              ({sentimentData.summary.negativeBuzzErrorMultiplier}× 正常區)
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            相較誤差 ≤5% 選區平均 +{sentimentData.summary.normalSentimentSurgeAvg}%
                          </span>
                        </div>

                        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                          <span className="text-[11px] text-slate-400 block">目前篩選選區平均聲量解釋誤差</span>
                          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                            <span className="text-lg font-black text-amber-300">
                              {avgExplainedInScope}%
                            </span>
                            <span className="text-[11px] text-slate-300">
                              / 實測均差 {avgAbsActualErrInScope}%
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5 font-mono tabular-nums">
                            關鍵詞情緒貢獻約 {avgExplanationShare}% 偏差成因
                          </span>
                        </div>

                        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
                          <span className="text-[11px] text-slate-400 block">API 追蹤關鍵詞情緒樣本</span>
                          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
                            <span className="text-lg font-black text-white">
                              {sentimentData.summary.totalKeywordsTracked} 組詞彙
                            </span>
                            <span className="text-[11px] text-sky-400">22 縣市</span>
                          </div>
                          <span className="text-[10px] text-slate-400 block mt-0.5 truncate" title={sentimentData.source}>
                            {sentimentData.source}
                          </span>
                        </div>
                      </div>

                      {/* Quantitative Chart: Actual Error % vs Buzz-Explained Deviation % */}
                      {chartRows.length > 0 && (
                        <div className="bg-slate-900/70 border border-slate-800/80 rounded-lg p-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-[11px]">
                            <span className="font-bold text-slate-200 inline-flex items-center gap-1.5">
                              <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
                              各選區「實際預估誤差 (%)」與「網路關鍵詞情緒可解釋偏差 (%)」對比
                            </span>
                            <div className="flex items-center gap-3 text-[10px] text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
                                實際得票誤差 (%)
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" />
                                聲量情緒可解釋偏差 (%)
                              </span>
                            </div>
                          </div>

                          <div className="h-44 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartRows} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" vertical={false} />
                                <XAxis
                                  dataKey="name"
                                  tick={{ fill: 'var(--color-slate-300)', fontSize: 11 }}
                                  axisLine={{ stroke: 'var(--color-slate-700)' }}
                                  tickLine={false}
                                />
                                <YAxis
                                  tick={{ fill: 'var(--color-slate-400)', fontSize: 10 }}
                                  axisLine={false}
                                  tickLine={false}
                                  unit="%"
                                />
                                <Tooltip
                                  cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                                  content={({ active, payload }) => {
                                    if (!active || !payload || payload.length === 0) return null;
                                    const d = payload[0].payload;
                                    return (
                                      <div className="bg-slate-950/95 border border-slate-700 rounded-lg p-2.5 text-[11px] shadow-xl space-y-1">
                                        <div className="font-bold text-white flex items-center justify-between gap-4">
                                          <span>{d.name}</span>
                                          <span className="font-mono text-sky-300">r = {d.rScore}</span>
                                        </div>
                                        <div className="font-mono tabular-nums text-rose-300">
                                          實際開票絕對誤差：{d.actualAbsError.toFixed(2)}%
                                        </div>
                                        <div className="font-mono tabular-nums text-sky-300">
                                          聲量情緒可解釋量：{d.explainedByBuzz.toFixed(1)}%
                                        </div>
                                        <div className="font-mono tabular-nums text-amber-300">
                                          封關週聲量漲幅：+{d.buzzSurgePct}% · P/N 比 {d.pnRatio.toFixed(2)}
                                        </div>
                                        <div className="text-slate-300">主導關鍵詞：{d.topKeyword}</div>
                                      </div>
                                    );
                                  }}
                                />
                                <Bar
                                  dataKey="actualAbsError"
                                  name="實際得票誤差 (%)"
                                  radius={[4, 4, 0, 0]}
                                  barSize={16}
                                  onClick={(entry: any) => entry?.countyId && onSelectCounty(entry.countyId)}
                                  className="cursor-pointer"
                                >
                                  {chartRows.map(entry => (
                                    <Cell key={`actual-${entry.countyId}`} fill="#f43f5e" />
                                  ))}
                                </Bar>
                                <Bar
                                  dataKey="explainedByBuzz"
                                  name="聲量情緒可解釋偏差 (%)"
                                  radius={[4, 4, 0, 0]}
                                  barSize={16}
                                  onClick={(entry: any) => entry?.countyId && onSelectCounty(entry.countyId)}
                                  className="cursor-pointer"
                                >
                                  {chartRows.map(entry => (
                                    <Cell key={`buzz-${entry.countyId}`} fill="#38bdf8" />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="py-5 text-center text-xs text-slate-400">
                  正在從關鍵詞情緒 API 載入選區網路聲量關聯數據...
                </div>
              )}
            </div>

            {/* Review Cards Grid */}
            {errorMonitorData.reviewCards.length === 0 ? (
              <div className="bg-slate-950 border border-slate-800 rounded-lg py-8 text-center text-xs text-slate-400">
                目前篩選條件下沒有對應的檢討選區卡片。
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {errorMonitorData.reviewCards.map(row => {
                  const leader = row.actualLeader;
                  const partyInfo = leader ? PARTIES[leader.party] : null;
                  const diffSign = row.diffPct > 0 ? '+' : '';
                  const isSelected = selectedCountyId === row.county.id;

                  const sentiment = sentimentData?.counties[row.county.id];

                  return (
                    <article
                      key={`review-${row.county.id}`}
                      onClick={() => onSelectCounty(row.county.id)}
                      className={`bg-slate-950 rounded-lg p-3.5 border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? 'border-sky-500 ring-1 ring-inset ring-sky-500/40'
                          : row.isOver5
                          ? 'border-rose-800/70 hover:border-rose-600/80'
                          : row.isWinnerFlipped
                          ? 'border-amber-800/70 hover:border-amber-600/80'
                          : 'border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-2">
                        {/* Top row: County + Metadata + Variance Status */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {leader && (
                              <CandidateAvatar name={leader.name} party={leader.party} size="sm" />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h4 className="text-sm font-bold text-white">{row.county.name}</h4>
                                {leader && partyInfo && (
                                  <span className="text-xs font-medium truncate" style={{ color: partyInfo.color }}>
                                    {leader.name} ({partyInfo.shortName})
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                                <span>{row.county.ratingLabel}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">未表態 {row.county.undecidedRatio}%</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span
                              className={`text-sm font-black font-mono tabular-nums block ${
                                row.isOver5
                                  ? 'text-rose-400'
                                  : row.isWinnerFlipped
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {diffSign}{row.diffPct.toFixed(2)}%
                            </span>
                            <span
                              className={`text-[10px] font-semibold ${
                                row.isOver5
                                  ? 'text-rose-300'
                                  : row.isWinnerFlipped
                                  ? 'text-amber-300'
                                  : 'text-slate-400'
                              }`}
                            >
                              {row.isOver5
                                ? row.isWinnerFlipped
                                  ? '超標且翻盤'
                                  : '誤差超標 (>5%)'
                                : row.isWinnerFlipped
                                ? '席次翻盤'
                                : '誤差正常'}
                            </span>
                          </div>
                        </div>

                        {/* Quantitative Forecast vs Actual Strip */}
                        <div className="flex items-center justify-between text-[11px] py-1.5 border-y border-slate-800/80 font-mono tabular-nums">
                          <span className="text-slate-400">
                            預估 <strong className="text-slate-200">{row.prePct.toFixed(1)}%</strong>
                          </span>
                          <span className="text-slate-600" aria-hidden="true">→</span>
                          <span className="text-slate-400">
                            實得 <strong className="text-white">{row.actualPct.toFixed(2)}%</strong>
                          </span>
                          <span className="text-slate-400">
                            開票 <strong className="text-sky-300">{row.stationRate}%</strong>
                          </span>
                        </div>

                        {/* Cause Attribution */}
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-amber-300">
                            {row.causeMeta.label} · {row.causeMeta.headline}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {row.causeMeta.summary}
                          </p>
                        </div>

                        {/* Per-Card Network Buzz Correlation & Keyword Sentiment Box */}
                        {sentiment && (
                          <div className="mt-2 pt-2 border-t border-slate-800/80 bg-slate-900/60 rounded-lg p-2.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                              <span className="font-bold text-sky-300 inline-flex items-center gap-1">
                                <MessageSquareText className="w-3 h-3 shrink-0" />
                                <span>網路聲量關聯性</span>
                              </span>
                              <span className="font-mono tabular-nums text-slate-300">
                                相關度 <strong className="text-white">r={sentiment.correlationScore}</strong> · 聲量解釋{' '}
                                <strong className="text-amber-300">{sentiment.explainedErrorPct.toFixed(1)}%</strong> 偏差
                              </span>
                            </div>

                            {/* Quantitative Sentiment Metrics Strip */}
                            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400">
                              <span>
                                7日聲量{' '}
                                <strong className="text-rose-300">+{sentiment.buzzSurgePct}%</strong>
                              </span>
                              <span>
                                討論{' '}
                                <strong className="text-slate-200">{sentiment.buzzVolume.toLocaleString()}則</strong>
                              </span>
                              <span>
                                P/N比{' '}
                                <strong className={sentiment.pnRatio < 1 ? 'text-rose-400' : 'text-emerald-400'}>
                                  {sentiment.pnRatio.toFixed(2)}
                                </strong>
                              </span>
                            </div>

                            {/* Positive / Neutral / Negative Stacked Bar */}
                            <div className="space-y-1">
                              <div className="w-full h-1.5 rounded-full overflow-hidden flex bg-slate-800">
                                <div
                                  style={{ width: `${sentiment.positivePct}%` }}
                                  className="bg-emerald-500 h-full"
                                  title={`正面 ${sentiment.positivePct}%`}
                                />
                                <div
                                  style={{ width: `${sentiment.neutralPct}%` }}
                                  className="bg-slate-500 h-full"
                                  title={`中立 ${sentiment.neutralPct}%`}
                                />
                                <div
                                  style={{ width: `${sentiment.negativePct}%` }}
                                  className="bg-rose-500 h-full"
                                  title={`負面 ${sentiment.negativePct}%`}
                                />
                              </div>
                              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-400">
                                <span className="text-emerald-400">正 {sentiment.positivePct}%</span>
                                <span>中立 {sentiment.neutralPct}%</span>
                                <span className="text-rose-400">負 {sentiment.negativePct}%</span>
                              </div>
                            </div>

                            {/* Top Keyword Sentiment Chips */}
                            <div className="flex flex-wrap gap-1">
                              {sentiment.keywords.slice(0, 3).map(kw => (
                                <span
                                  key={kw.term}
                                  className={`px-1.5 py-0.5 rounded text-[10px] border font-mono tabular-nums inline-flex items-center gap-1 ${
                                    kw.sentiment === 'positive'
                                      ? 'bg-emerald-950/60 border-emerald-800/70 text-emerald-300'
                                      : kw.sentiment === 'negative'
                                      ? 'bg-rose-950/60 border-rose-800/70 text-rose-300'
                                      : 'bg-slate-900 border-slate-700 text-slate-300'
                                  }`}
                                >
                                  <span className="font-sans">{kw.term}</span>
                                  <span>
                                    {kw.netScore > 0 ? `+${kw.netScore.toFixed(2)}` : kw.netScore.toFixed(2)}
                                  </span>
                                </span>
                              ))}
                            </div>

                            {/* Quantified Attribution Explanation */}
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              {sentiment.quantifiedDiagnosis}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                        <span>
                          {row.isWinnerFlipped && row.preWinner
                            ? `選前預估領先：${row.preWinner.name} (${PARTIES[row.preWinner.party].shortName})`
                            : '選前與開票領先人選一致'}
                        </span>
                        <span className="text-sky-400 font-medium inline-flex items-center gap-1 shrink-0">
                          <Eye className="w-3 h-3" />
                          <span>戰報詳情</span>
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
