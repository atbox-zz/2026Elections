import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Radio,
  Search,
  RefreshCw,
  Pause,
  Play,
  ExternalLink,
  MapPin,
  AlertTriangle,
  Sparkles,
  ArrowDownCircle
} from 'lucide-react';
import { CountyElectionData, PartyId } from '../types/election';
import { PARTIES } from '../data/parties';

export interface FocusNewsEvent {
  id: string;
  countyName: string;
  title: string;
  summary: string;
  eventType: string;
  impactLevel: 'high' | 'medium';
  source: string;
  publishedTime: string;
  relatedParties?: string[];
  url?: string;
}

interface CampaignFocusFeedProps {
  counties: CountyElectionData[];
  onSelectCounty?: (countyId: string) => void;
}

const PRESET_TOPICS = [
  { id: '全台各選區重大選情與突發焦點', label: '全台重大事件' },
  { id: '六都直轄市長選前攻防與造勢動態', label: '六都選前攻防' },
  { id: '五五波激戰區民調變化與關鍵翻盤變數', label: '激戰區變數' },
  { id: '中選會2026九合一選舉投票公告與注意事項', label: '中選會選務' }
];

export const CampaignFocusFeed: React.FC<CampaignFocusFeedProps> = ({
  counties,
  onSelectCounty
}) => {
  const [events, setEvents] = useState<FocusNewsEvent[]>([]);
  const [sources, setSources] = useState<Array<{ title: string; uri: string }>>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [activeTopic, setActiveTopic] = useState<string>(PRESET_TOPICS[0].id);
  const [customQuery, setCustomQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [isFallbackMode, setIsFallbackMode] = useState<boolean>(false);

  // Auto-scrolling list states
  const [isAutoScrolling, setIsAutoScrolling] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPosRef = useRef<number>(0);

  // Resolve county name (e.g. "台北市", "臺北") to countyId
  const resolveCountyId = useCallback(
    (countyName: string): string | null => {
      if (!countyName) return null;
      const normalized = countyName.replace(/臺/g, '台').trim();
      const matched = counties.find(c => {
        const cNorm = c.name.replace(/臺/g, '台');
        return normalized.includes(cNorm) || cNorm.includes(normalized);
      });
      return matched ? matched.id : null;
    },
    [counties]
  );

  const fetchFocusNews = useCallback(async (topicQuery: string, forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setErrorMsg(null);

    try {
      const params = new URLSearchParams({
        topic: topicQuery,
        ...(forceRefresh ? { refresh: 'true' } : {})
      });
      const res = await fetch(`/api/campaign-focus-news?${params.toString()}`);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || '無法取得 Google Search 即時選戰新聞，請稍後再試。');
        return;
      }

      setEvents(Array.isArray(data.events) ? data.events : []);
      setSources(Array.isArray(data.sources) ? data.sources : []);
      setSearchQueries(Array.isArray(data.searchQueries) ? data.searchQueries : []);
      setIsFallbackMode(Boolean(data.fallback || data.quotaExhausted));
      setLastUpdated(
        new Date(data.lastUpdated || Date.now()).toLocaleTimeString('zh-TW', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      );

      // Reset scroll to top on fresh dataset
      if (listContainerRef.current) {
        listContainerRef.current.scrollTop = 0;
        scrollPosRef.current = 0;
      }
    } catch (err: any) {
      setErrorMsg(err?.message || '連線後端檢索服務失敗，請確認網路狀態後重試。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchFocusNews(activeTopic, false);
  }, [activeTopic, fetchFocusNews]);

  // Smooth continuous vertical auto-scroll loop
  useEffect(() => {
    if (!isAutoScrolling || isHovered || loading || errorMsg || events.length <= 1) {
      return;
    }

    let animationFrameId: number;
    let lastTimestamp = performance.now();

    const step = (timestamp: number) => {
      const delta = timestamp - lastTimestamp;
      lastTimestamp = timestamp;

      const container = listContainerRef.current;
      if (container) {
        const maxScroll = container.scrollHeight - container.clientHeight;
        if (maxScroll > 10) {
          // Scroll smoothly ~26px per second
          scrollPosRef.current += (delta / 1000) * 26;
          if (scrollPosRef.current >= maxScroll) {
            scrollPosRef.current = 0;
          }
          container.scrollTop = scrollPosRef.current;
        }
      }

      animationFrameId = requestAnimationFrame(step);
    };

    if (listContainerRef.current) {
      scrollPosRef.current = listContainerRef.current.scrollTop;
    }
    animationFrameId = requestAnimationFrame(step);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isAutoScrolling, isHovered, loading, errorMsg, events.length]);

  const handleManualScroll = () => {
    if (listContainerRef.current) {
      scrollPosRef.current = listContainerRef.current.scrollTop;
    }
  };

  const handleCustomSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuery.trim();
    if (!trimmed) return;
    setActiveTopic(trimmed);
  };

  const getEventBadgeStyle = (eventType: string, impactLevel: 'high' | 'medium') => {
    if (impactLevel === 'high' || eventType === '激戰交鋒') {
      return 'bg-rose-950/80 text-rose-300 border-rose-700/70';
    }
    if (eventType === '造勢動員') {
      return 'bg-amber-950/80 text-amber-300 border-amber-700/70';
    }
    if (eventType === '選務公告') {
      return 'bg-indigo-950/80 text-indigo-300 border-indigo-700/70';
    }
    if (eventType === '民調變化') {
      return 'bg-emerald-950/80 text-emerald-300 border-emerald-700/70';
    }
    return 'bg-sky-950/80 text-sky-300 border-sky-700/70';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
      {/* Header Bar */}
      <div className="px-4 py-2.5 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>選戰焦點快訊</span>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-sky-300 bg-sky-950/50 px-2 py-0.5 rounded border border-sky-800/60">
            <Sparkles className="w-3 h-3" />
            {isFallbackMode ? '中選會與各大社選區快訊' : 'Google Search 即時新聞列表'}
          </span>

          {lastUpdated && !errorMsg && (
            <span className="text-[10px] text-slate-500 font-mono hidden md:inline">
              檢索於 {lastUpdated}
            </span>
          )}
        </div>

        {/* Auto-scroll & Refresh Controls */}
        <div className="flex items-center gap-1.5 ml-auto text-xs">
          <button
            onClick={() => setIsAutoScrolling(prev => !prev)}
            className={`px-2 py-1 rounded-lg border text-[11px] font-medium flex items-center gap-1 transition-colors ${
              isAutoScrolling
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/60'
                : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
            }`}
            title={isAutoScrolling ? '暫停自動滾動' : '開啟自動滾動'}
          >
            {isAutoScrolling ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isAutoScrolling ? '自動滾動中' : '已暫停滾動'}</span>
          </button>

          <button
            onClick={() => fetchFocusNews(activeTopic, true)}
            disabled={loading || refreshing}
            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium flex items-center gap-1 transition-colors disabled:opacity-50"
            title="使用 Google Search 重新檢索最新新聞"
          >
            <RefreshCw className={`w-3 h-3 ${refreshing ? 'animate-spin text-sky-400' : ''}`} />
            <span className="hidden sm:inline">即時重搜</span>
          </button>
        </div>
      </div>

      {/* Topic Selector & Custom Google Search Input */}
      <div className="px-4 py-2 bg-slate-950/50 border-b border-slate-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px]">
          {PRESET_TOPICS.map(topic => (
            <button
              key={topic.id}
              onClick={() => {
                setCustomQuery('');
                setActiveTopic(topic.id);
              }}
              className={`px-2.5 py-1 rounded-md whitespace-nowrap font-medium transition-colors ${
                activeTopic === topic.id
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-500/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-900/70 border border-slate-800'
              }`}
            >
              {topic.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomSearch} className="flex items-center gap-1.5 shrink-0">
          <div className="relative">
            <Search className="w-3 h-3 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={customQuery}
              onChange={e => setCustomQuery(e.target.value)}
              placeholder="搜尋縣市或候選人新聞..."
              className="pl-7 pr-2.5 py-1 text-[11px] bg-slate-900 border border-slate-800 focus:border-sky-500 rounded-md text-slate-200 placeholder:text-slate-500 outline-none w-44 sm:w-48"
            />
          </div>
          <button
            type="submit"
            disabled={!customQuery.trim() || loading || refreshing}
            className="px-2.5 py-1 text-[11px] font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-md transition-colors disabled:opacity-40"
          >
            搜尋
          </button>
        </form>
      </div>

      {/* Main Feed Area */}
      {loading ? (
        <div className="h-[290px] flex flex-col items-center justify-center gap-2.5 text-xs text-slate-400 p-6">
          <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
          <span>正在透過 Google Search 檢索 2026 台灣地方選舉各選區最新事件...</span>
        </div>
      ) : errorMsg ? (
        <div className="h-[240px] flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>即時搜尋暫時無法取得新聞資料</span>
          </div>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            {errorMsg}
          </p>
          <button
            onClick={() => fetchFocusNews(activeTopic, true)}
            className="px-3.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            重新透過 Google Search 檢索
          </button>
        </div>
      ) : (
        <div className="relative">
          {/* Auto-scrolling Vertical List */}
          <div
            ref={listContainerRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onScroll={handleManualScroll}
            className="h-[310px] overflow-y-auto divide-y divide-slate-800/70 px-3 py-1 scroll-auto"
          >
            {events.map((event, idx) => {
              const countyId = resolveCountyId(event.countyName);
              return (
                <div
                  key={event.id || idx}
                  className="py-3 px-2 hover:bg-slate-850/60 rounded-lg transition-colors group"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Clickable Constituency Tag */}
                      <button
                        type="button"
                        onClick={() => countyId && onSelectCounty?.(countyId)}
                        disabled={!countyId}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border transition-colors ${
                          countyId
                            ? 'bg-slate-800 hover:bg-sky-950 text-white hover:text-sky-300 border-slate-700 hover:border-sky-600 cursor-pointer'
                            : 'bg-slate-900 text-slate-300 border-slate-800 cursor-default'
                        }`}
                        title={countyId ? `點擊查看 ${event.countyName} 詳細選情` : event.countyName}
                      >
                        <MapPin className="w-3 h-3 text-sky-400" />
                        <span>{event.countyName}</span>
                      </button>

                      {/* Event Type Tag */}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getEventBadgeStyle(
                          event.eventType,
                          event.impactLevel
                        )}`}
                      >
                        {event.eventType}
                      </span>

                      {/* Related Party Pills */}
                      {event.relatedParties?.map(p => {
                        const partyInfo = PARTIES[p as PartyId];
                        if (!partyInfo) return null;
                        return (
                          <span
                            key={p}
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono"
                            style={{
                              backgroundColor: `${partyInfo.color}20`,
                              color: partyInfo.color,
                              border: `1px solid ${partyInfo.color}45`
                            }}
                          >
                            {partyInfo.shortName}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400">
                      <span className="font-medium text-slate-300">{event.source}</span>
                      <span className="font-mono text-slate-500">· {event.publishedTime}</span>
                    </div>
                  </div>

                  <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                    {event.title}
                  </h4>

                  {event.summary && (
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                      {event.summary}
                    </p>
                  )}

                  {event.url && (
                    <div className="mt-1.5 flex justify-end">
                      <a
                        href={event.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 hover:underline"
                      >
                        <span>查看報導來源</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Scroll Status Hint */}
          <div className="px-4 py-1.5 bg-slate-950/80 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5">
              <ArrowDownCircle className={`w-3.5 h-3.5 ${isAutoScrolling && !isHovered ? 'text-emerald-400 animate-bounce' : 'text-slate-500'}`} />
              <span>
                {isHovered
                  ? '滑鼠懸停中，已暫停自動滾動（可自由檢視或點擊選區）'
                  : isAutoScrolling
                  ? `自動滾動展示 ${events.length} 則選區重大事件（移入游標可暫停）`
                  : `共 ${events.length} 則選區重大事件`}
              </span>
            </div>

            {searchQueries.length > 0 && (
              <span className="text-[10px] text-slate-500 truncate max-w-xs hidden lg:inline">
                Google Search：{searchQueries[0]}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Grounding Attribution Sources */}
      {sources.length > 0 && !errorMsg && (
        <div className="px-4 py-2 bg-slate-950 border-t border-slate-800/80 text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
          <span className="text-slate-500 shrink-0">Google Search 引據來源：</span>
          {sources.slice(0, 5).map((src, i) => (
            <a
              key={i}
              href={src.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-sky-400 transition-colors max-w-[180px]"
              title={src.title}
            >
              <span className="truncate">{src.title}</span>
              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
