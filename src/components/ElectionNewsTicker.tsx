import React, { useState, useEffect, useRef } from 'react';
import {
  Newspaper,
  ExternalLink,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Flame,
  Globe,
  Sparkles,
  Layers,
  List
} from 'lucide-react';
import { PARTIES } from '../data/parties';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url?: string;
  publishedTime: string;
  category: string;
  relatedCounties?: string[];
  relatedParties?: Array<'KMT' | 'DPP' | 'TPP' | 'IND'>;
}

interface ElectionNewsTickerProps {
  onSelectCounty?: (countyId: string) => void;
}

export const ElectionNewsTicker: React.FC<ElectionNewsTickerProps> = ({
  onSelectCounty
}) => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [sources, setSources] = useState<Array<{ title: string; uri: string }>>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'carousel' | 'list'>('carousel');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>('');
  const [isQuotaMode, setIsQuotaMode] = useState<boolean>(false);

  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch news from /api/election-news
  const fetchNews = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const url = `/api/election-news${isManualRefresh ? '?refresh=true' : ''}`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success && Array.isArray(data.news) && data.news.length > 0) {
        setNews(data.news);
        if (data.sources) setSources(data.sources);
        if (data.searchQueries) setSearchQueries(data.searchQueries);
        setIsQuotaMode(!!data.quotaExhausted);
        setLastUpdatedTime(new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      }
    } catch (err) {
      console.warn('Notice loading election headlines:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  // Filtered news items
  const filteredNews = React.useMemo(() => {
    if (categoryFilter === 'all') return news;
    return news.filter(item => item.category === categoryFilter);
  }, [news, categoryFilter]);

  // Handle Carousel Autoplay
  useEffect(() => {
    if (!isPlaying || viewMode !== 'carousel' || filteredNews.length <= 1) {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
      return;
    }

    autoPlayTimerRef.current = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % filteredNews.length);
    }, 6000);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [isPlaying, viewMode, filteredNews.length]);

  const handlePrev = () => {
    setCurrentIndex(prev => (prev - 1 + filteredNews.length) % filteredNews.length);
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev + 1) % filteredNews.length);
  };

  const activeNews = filteredNews[currentIndex] || filteredNews[0];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-lg transition-all">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 bg-slate-950/80 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-950/60 border border-rose-800/80 text-rose-400 text-xs font-bold animate-pulse">
            <Flame className="w-3.5 h-3.5 fill-rose-500" />
            <span>選情即時快訊</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            <Globe className="w-3 h-3 text-sky-400" />
            <span>{isQuotaMode ? '中選會與各大社選情報導' : 'Google Search API 即時聯網'}</span>
            <span className={`w-1.5 h-1.5 rounded-full ${isQuotaMode ? 'bg-sky-400' : 'bg-emerald-500 animate-ping'} ml-1`} />
          </div>

          {lastUpdatedTime && (
            <span className="text-[10px] text-slate-500 hidden md:inline font-mono">
              更新於 {lastUpdatedTime}
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 ml-auto text-xs">
          {/* Mode Switch: Carousel vs List */}
          <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('carousel')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors flex items-center gap-1 ${
                viewMode === 'carousel'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="輪播跑馬模式"
            >
              <Layers className="w-3 h-3" />
              <span>輪播</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors flex items-center gap-1 ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="列表展開模式"
            >
              <List className="w-3 h-3" />
              <span>列表</span>
            </button>
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => fetchNews(true)}
            disabled={refreshing || loading}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition-colors border border-slate-700/80 disabled:opacity-50"
            title="點擊以 Google Search 重新整理最新選情"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="px-4 py-1.5 bg-slate-950/40 border-b border-slate-800/40 flex items-center gap-1 overflow-x-auto scrollbar-none text-[11px]">
        {[
          { id: 'all', label: '全部要聞' },
          { id: '六都直轄市', label: '六都戰況' },
          { id: '激戰焦點', label: '激戰焦點' },
          { id: '民調動態', label: '民調動態' },
          { id: '中選會公告', label: '中選會公告' }
        ].map(cat => (
          <button
            key={cat.id}
            onClick={() => {
              setCategoryFilter(cat.id);
              setCurrentIndex(0);
            }}
            className={`px-2 py-0.5 rounded-md whitespace-nowrap transition-colors font-medium ${
              categoryFilter === cat.id
                ? 'bg-slate-800 text-sky-400 border border-sky-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat.label}
          </button>
        ))}

        {searchQueries && searchQueries.length > 0 && (
          <div className="ml-auto hidden lg:flex items-center gap-1 text-[10px] text-slate-500 truncate max-w-xs">
            <Search className="w-3 h-3 shrink-0" />
            <span className="truncate">檢索詞：{searchQueries.join(' · ')}</span>
          </div>
        )}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="p-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
          <span>正在透過 Google Search API 檢索 2026 台灣地方選舉最新頭條...</span>
        </div>
      ) : viewMode === 'carousel' && activeNews ? (
        /* Carousel / Ticker Mode */
        <div
          className="p-4 relative group"
          onMouseEnter={() => setIsPlaying(false)}
          onMouseLeave={() => setIsPlaying(true)}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-400 border border-sky-800/80">
                {activeNews.category}
              </span>
              <span className="text-xs font-semibold text-slate-300">
                {activeNews.source}
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                · {activeNews.publishedTime}
              </span>

              {/* Related Parties Badges */}
              {activeNews.relatedParties?.map(p => (
                <span
                  key={p}
                  className="px-1.5 py-0.2 rounded text-[10px] font-bold font-mono"
                  style={{
                    backgroundColor: `${PARTIES[p]?.color || '#64748b'}20`,
                    color: PARTIES[p]?.color || '#94a3b8',
                    border: `1px solid ${PARTIES[p]?.color || '#64748b'}50`
                  }}
                >
                  {PARTIES[p]?.shortName || p}
                </span>
              ))}
            </div>

            {/* Carousel Navigation Buttons & Counter */}
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {currentIndex + 1} / {filteredNews.length}
              </span>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                title={isPlaying ? '暫停輪播' : '繼續輪播'}
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
              <button
                onClick={handlePrev}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                title="上一則"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleNext}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                title="下一則"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Headline Title */}
          <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-sky-300 transition-colors leading-snug">
            {activeNews.title}
          </h3>

          {/* Summary Text */}
          <p className="mt-1.5 text-xs text-slate-300 leading-relaxed line-clamp-2">
            {activeNews.summary}
          </p>

          {/* Footer Metadata & Link */}
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
              {activeNews.relatedCounties?.map(countyName => (
                <span
                  key={countyName}
                  className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded cursor-pointer hover:bg-slate-700 transition-colors"
                >
                  #{countyName}
                </span>
              ))}
            </div>

            {activeNews.url && (
              <a
                href={activeNews.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-400 hover:text-sky-300 hover:underline transition-colors"
              >
                <span>閱讀相關新聞源</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      ) : (
        /* List Mode: Multi-item View */
        <div className="p-3 divide-y divide-slate-800/60 max-h-[380px] overflow-y-auto">
          {filteredNews.map((item, idx) => (
            <div
              key={item.id || idx}
              className="py-3 first:pt-1 last:pb-1 hover:bg-slate-850/50 px-2 rounded-lg transition-colors group"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-sky-950 text-sky-400 border border-sky-800/60">
                    {item.category}
                  </span>
                  <span className="font-semibold text-slate-300">{item.source}</span>
                  <span className="text-slate-500 font-mono">{item.publishedTime}</span>
                </div>

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 text-sky-400 hover:text-sky-300 text-[11px] group-hover:underline"
                  >
                    <span>新聞連結</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>

              <h4 className="font-bold text-xs sm:text-sm text-white group-hover:text-sky-300 transition-colors">
                {item.title}
              </h4>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {item.summary}
              </p>

              <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-slate-400">
                {item.relatedCounties?.map(c => (
                  <span key={c} className="bg-slate-800 px-1.5 py-0.2 rounded text-slate-300">
                    #{c}
                  </span>
                ))}
                {item.relatedParties?.map(p => (
                  <span
                    key={p}
                    className="px-1 py-0.2 rounded font-bold font-mono"
                    style={{
                      color: PARTIES[p]?.color || '#94a3b8'
                    }}
                  >
                    {PARTIES[p]?.shortName}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Google Search Grounding Sources Footnote */}
      {sources && sources.length > 0 && (
        <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
          <span className="text-slate-500">即時檢索引據來源：</span>
          {sources.slice(0, 4).map((src, i) => (
            <a
              key={i}
              href={src.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-0.5 text-slate-400 hover:text-sky-400 truncate max-w-[170px]"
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
