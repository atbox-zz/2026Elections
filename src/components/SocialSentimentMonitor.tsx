import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from 'recharts';
import {
  PARTY_SOCIAL_BUZZ_DATA,
  PLATFORM_AIRWAR_DATA,
  PartySocialBuzz,
  PlatformAirWarShare
} from '../data/socialMediaData';
import {
  Share2,
  TrendingUp,
  MessageCircle,
  Radio,
  Sparkles,
  Smartphone,
  Flame,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  BarChart3,
  ThumbsUp,
  Users
} from 'lucide-react';

interface SocialSentimentMonitorProps {
  onSelectCounty?: (countyId: string) => void;
}

export const SocialSentimentMonitor: React.FC<SocialSentimentMonitorProps> = () => {
  const [metricMode, setMetricMode] = useState<'buzz_index' | 'growth_rate' | 'platform_breakdown'>('buzz_index');
  const [selectedParty, setSelectedParty] = useState<string | null>(null);

  // Data formatted for Party-level Horizontal Bar Chart
  const partyChartData = PARTY_SOCIAL_BUZZ_DATA.map(item => ({
    name: item.shortName,
    partyId: item.partyId,
    totalBuzzIndex: item.totalBuzzIndex, // 萬次/週
    weeklyGrowthRate: item.weeklyGrowthRate, // %
    sentimentRatio: item.sentimentRatio,
    color: item.color,
    viralTopic: item.viralTopic,
    primaryWarRoomStrategy: item.primaryWarRoomStrategy
  }));

  // Data formatted for Platform Breakdown Horizontal Bar Chart
  const platformChartData = PLATFORM_AIRWAR_DATA.map(p => ({
    name: p.platform,
    key: p.platformKey,
    '民進黨 (綠)': p.DPP,
    '國民黨 (藍)': p.KMT,
    '民眾黨 (白)': p.TPP,
    '無黨/其他': p.IND,
    totalVolume: p.totalVolume,
    growthRate: p.growthRate,
    description: p.description
  }));

  // Custom Recharts Tooltip for Party Horizontal Bars
  const PartyCustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-md max-w-xs">
          <div className="flex items-center gap-2 pb-1.5 mb-2 border-b border-slate-800">
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: data.color }}
            />
            <span className="font-bold text-white text-sm">{data.name}</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">社群總聲量指數：</span>
              <span className="font-mono font-bold text-white text-sm">
                {data.totalBuzzIndex} 萬則/週
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">近週聲量漲幅：</span>
              <span className="font-mono font-bold text-emerald-400">
                +{data.weeklyGrowthRate}%
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">好感度 (P/N比)：</span>
              <span className="font-mono font-bold text-amber-300">
                {data.sentimentRatio}
              </span>
            </div>

            <div className="mt-2 pt-2 border-t border-slate-800">
              <span className="text-[11px] text-sky-400 font-semibold block mb-0.5">
                🔥 空戰發燒主打：
              </span>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {data.viralTopic}
              </p>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Recharts Tooltip for Platform Breakdown Bars
  const PlatformCustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const pInfo = PLATFORM_AIRWAR_DATA.find(p => p.platform === label);
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-md max-w-xs">
          <div className="pb-1.5 mb-2 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-sm">{label}</span>
              <span className="text-emerald-400 font-mono text-[11px] font-bold">
                週成長 +{pInfo?.growthRate}%
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">{pInfo?.description}</p>
          </div>

          <div className="space-y-1">
            {payload.map((item: any) => (
              <div key={item.name} className="flex items-center justify-between gap-3 text-slate-300">
                <span className="flex items-center gap-1.5 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-sm inline-block"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.name}</span>
                </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {item.value} 萬則
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-3.5">
      {/* 1. Header with Live Status Indicator and Toggle Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-sky-400 font-bold text-sm">
              <Share2 className="w-4 h-4" />
              <span className="text-white text-sm sm:text-base font-extrabold tracking-wide">
                社群熱度與空戰成效監測
              </span>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              空戰動能大數據監測中
            </span>
          </div>
          <span className="text-xs text-slate-400 block mt-0.5">
            以橫向長條圖透視各陣營在主要社群平台（FB、Threads、YouTube、IG、LINE）的關注度與聲量漲幅
          </span>
        </div>

        {/* View Toggle Buttons */}
        <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs self-start sm:self-auto">
          <button
            onClick={() => setMetricMode('buzz_index')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              metricMode === 'buzz_index'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            總聲量關注度
          </button>
          <button
            onClick={() => setMetricMode('growth_rate')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              metricMode === 'growth_rate'
                ? 'bg-emerald-600 text-white shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            聲量週漲幅 (%)
          </button>
          <button
            onClick={() => setMetricMode('platform_breakdown')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              metricMode === 'platform_breakdown'
                ? 'bg-indigo-600 text-white shadow-sm font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            各社群平台穿透
          </button>
        </div>
      </div>

      {/* 2. Main Recharts Horizontal Bar Chart Container */}
      <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800/80">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 px-1">
          <span className="flex items-center gap-1.5 font-medium text-slate-300">
            <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
            {metricMode === 'buzz_index' && '各陣營全網社群關注度總聲量指數（單位：萬則討論／週）'}
            {metricMode === 'growth_rate' && '各陣營近一週社群聲量爆發漲幅（單位：%）'}
            {metricMode === 'platform_breakdown' && '各社群平台各政黨聲量滲透度（單位：萬則討論／平台）'}
          </span>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            長條越長代表該項目空戰熱度越高
          </span>
        </div>

        <div className="w-full h-56 sm:h-64">
          <ResponsiveContainer width="100%" height="100%">
            {metricMode === 'platform_breakdown' ? (
              <BarChart
                layout="vertical"
                data={platformChartData}
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} vertical={true} opacity={0.3} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  unit="萬"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#64748b"
                  tick={{ fill: '#e2e8f0', fontSize: 11, fontWeight: 600 }}
                  width={110}
                />
                <Tooltip content={<PlatformCustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }}
                  iconSize={10}
                />
                <Bar dataKey="民進黨 (綠)" fill="#16a34a" radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="國民黨 (藍)" fill="#2563eb" radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="民眾黨 (白)" fill="#0d9488" radius={[0, 4, 4, 0]} stackId="a" />
                <Bar dataKey="無黨/其他" fill="#64748b" radius={[0, 4, 4, 0]} stackId="a" />
              </BarChart>
            ) : (
              <BarChart
                layout="vertical"
                data={partyChartData}
                margin={{ top: 8, right: 36, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} vertical={true} opacity={0.3} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  unit={metricMode === 'buzz_index' ? '萬' : '%'}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#64748b"
                  tick={{ fill: '#e2e8f0', fontSize: 12, fontWeight: 600 }}
                  width={100}
                />
                <Tooltip content={<PartyCustomTooltip />} />
                <Bar
                  dataKey={metricMode === 'buzz_index' ? 'totalBuzzIndex' : 'weeklyGrowthRate'}
                  radius={[0, 6, 6, 0]}
                  barSize={24}
                >
                  {partyChartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.partyId}`}
                      fill={entry.color}
                      className="cursor-pointer hover:opacity-85 transition-opacity"
                    />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Camp Tactical Air War Status Cards (各陣營社群戰略卡片) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {PARTY_SOCIAL_BUZZ_DATA.map(party => {
          const isSelected = selectedParty === party.partyId;
          return (
            <div
              key={party.partyId}
              onClick={() => setSelectedParty(isSelected ? null : party.partyId)}
              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-slate-850 border-sky-500 ring-1 ring-sky-500/50 shadow-lg'
                  : 'bg-slate-950/80 hover:bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: party.color }}
                  />
                  <span className="font-bold text-white text-xs sm:text-sm">
                    {party.partyName}
                  </span>
                </div>
                <span className="flex items-center gap-0.5 text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-1.5 py-0.2 rounded">
                  <ArrowUpRight className="w-3 h-3" />
                  +{party.weeklyGrowthRate}%
                </span>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 my-2 text-xs">
                <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">總聲量關注度</span>
                  <span className="text-white font-mono font-bold text-sm">
                    {party.totalBuzzIndex}
                    <span className="text-[10px] font-normal text-slate-400 ml-0.5">萬則</span>
                  </span>
                </div>

                <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800/60">
                  <span className="text-[10px] text-slate-400 block">好感度(P/N比)</span>
                  <span className="text-amber-300 font-mono font-bold text-sm">
                    {party.sentimentRatio}
                    <span className="text-[10px] font-normal text-slate-400 ml-0.5">高</span>
                  </span>
                </div>
              </div>

              {/* Viral Topic */}
              <div className="text-[11px] space-y-1">
                <div className="text-slate-400 truncate">
                  <span className="text-sky-400 font-medium">主打：</span>
                  <span className="text-slate-200">{party.viralTopic}</span>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {party.topHashtags.slice(0, 2).map(tag => (
                    <span
                      key={tag}
                      className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Cross-Platform Tactical Insights Strip */}
      <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3 text-xs space-y-2">
        <div className="flex items-center justify-between text-slate-300 font-bold border-b border-slate-800 pb-1.5">
          <div className="flex items-center gap-1.5 text-sky-400">
            <Zap className="w-3.5 h-3.5" />
            <span>2026 選戰空戰戰術與平台攻防剖析</span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">大數據戰情報告</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1 text-[11px] text-slate-300">
          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
            <span className="text-emerald-400 font-bold block mb-1 flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5" /> 綠營（DPP）空戰策略：
            </span>
            主戰場集中於 Threads 與 Instagram，以政策資訊圖卡與青年生活圈交通月票深化論述，短影音擴散迅速，在青年首投與都會高學歷選民中穿透度領先。
          </div>

          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
            <span className="text-blue-400 font-bold block mb-1 flex items-center gap-1">
              <Share2 className="w-3.5 h-3.5" /> 藍營（KMT）空戰策略：
            </span>
            主攻 Facebook 與封閉型 LINE 社群，強調台北大巨蛋與新北捷運三環六線等執政政績，結合在地百工百業社團，中高齡動員力與投票意願轉化率最強。
          </div>

          <div className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
            <span className="text-teal-400 font-bold block mb-1 flex items-center gap-1">
              <Radio className="w-3.5 h-3.5" /> 白營（TPP）空戰策略：
            </span>
            鎖定 YouTube Shorts 與影音直球對決，聲量週漲幅衝上 +31.2% 全台第一，以居住正義、打破政黨藩籬等議題激發自主中立選民的跨平台轉發效應。
          </div>
        </div>
      </div>
    </div>
  );
};
