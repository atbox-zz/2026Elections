import React, { useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend
} from 'recharts';
import { VoterDemographicProfile, RadarDimensionMetric } from '../types/election';
import { Compass, GraduationCap, Users2, Vote, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';

interface VoterDemographicRadarChartProps {
  profile: VoterDemographicProfile;
}

type RadarTab = 'comprehensive' | 'age' | 'education' | 'party';

export const VoterDemographicRadarChart: React.FC<VoterDemographicRadarChartProps> = ({
  profile
}) => {
  const [activeTab, setActiveTab] = useState<RadarTab>('comprehensive');

  // Select dataset based on activeTab
  const currentData: RadarDimensionMetric[] = React.useMemo(() => {
    switch (activeTab) {
      case 'age':
        return profile.ageRadar;
      case 'education':
        return profile.educationRadar;
      case 'party':
        return profile.partyRadar;
      case 'comprehensive':
      default:
        return profile.comprehensiveRadar;
    }
  }, [activeTab, profile]);

  // Custom Radar Dark Tooltip
  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload as RadarDimensionMetric;
      const countyVal = dataPoint.countyValue;
      const natVal = dataPoint.nationalAvg;
      const diff = countyVal - natVal;
      const unit = dataPoint.unit || '%';

      return (
        <div className="bg-slate-900/95 border border-slate-700/80 p-3 rounded-xl shadow-2xl text-xs backdrop-blur-md min-w-[190px]">
          <div className="font-bold text-white pb-1.5 mb-1.5 border-b border-slate-800 flex items-center justify-between">
            <span>{dataPoint.dimension}</span>
            <span className="text-[10px] text-slate-400 font-normal">單位: {unit}</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
                <span>{profile.countyName}指標</span>
              </span>
              <span className="font-mono font-bold text-sky-400 tabular-nums">
                {countyVal.toFixed(1)}{unit}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                <span>全台平均基準</span>
              </span>
              <span className="font-mono font-bold text-amber-400 tabular-nums">
                {natVal.toFixed(1)}{unit}
              </span>
            </div>

            <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">相對全台落差:</span>
              <span
                className={`font-mono font-bold flex items-center gap-0.5 tabular-nums ${
                  diff > 0 ? 'text-emerald-400' : diff < 0 ? 'text-rose-400' : 'text-slate-400'
                }`}
              >
                {diff > 0 ? (
                  <>
                    <TrendingUp className="w-3 h-3 inline" />
                    <span>+{diff.toFixed(1)}{unit}</span>
                  </>
                ) : diff < 0 ? (
                  <>
                    <TrendingDown className="w-3 h-3 inline" />
                    <span>{diff.toFixed(1)}{unit}</span>
                  </>
                ) : (
                  <span>持平</span>
                )}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-950/80 border border-slate-800/90 rounded-xl p-3.5 space-y-3.5">
      {/* Header and Radar Category Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-sky-400 animate-spin-slow" />
            <h4 className="font-bold text-xs sm:text-sm text-white">
              {profile.countyName} 選民結構雷達圖 (Recharts Radar)
            </h4>
          </div>
          <span className="text-[11px] text-slate-400 block mt-0.5">
            年齡層階層、教育程度與政治政黨傾向三維雷達解析
          </span>
        </div>

        {/* Dimension Tabs */}
        <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('comprehensive')}
            className={`px-2 py-1 rounded-md font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
              activeTab === 'comprehensive'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>綜合全貌</span>
          </button>
          <button
            onClick={() => setActiveTab('age')}
            className={`px-2 py-1 rounded-md font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
              activeTab === 'age'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users2 className="w-3 h-3" />
            <span>年齡階層</span>
          </button>
          <button
            onClick={() => setActiveTab('education')}
            className={`px-2 py-1 rounded-md font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
              activeTab === 'education'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="w-3 h-3" />
            <span>教育程度</span>
          </button>
          <button
            onClick={() => setActiveTab('party')}
            className={`px-2 py-1 rounded-md font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
              activeTab === 'party'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Vote className="w-3 h-3" />
            <span>政黨傾向</span>
          </button>
        </div>
      </div>

      {/* Main Radar Chart Visualization */}
      <div className="w-full h-[270px] sm:h-[300px] flex items-center justify-center relative">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart
            data={currentData}
            cx="50%"
            cy="50%"
            outerRadius="72%"
          >
            <PolarGrid stroke="var(--color-slate-700)" strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="dimension"
              tick={{ fill: 'var(--color-slate-200)', fontSize: 11, fontWeight: 600 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 'auto']}
              tick={{ fill: 'var(--color-slate-400)', fontSize: 10 }}
              stroke="var(--color-slate-700)"
            />
            <Tooltip content={<CustomRadarTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={26}
              iconType="circle"
              formatter={(value) => (
                <span className="text-xs text-slate-300 font-medium px-1">
                  {value}
                </span>
              )}
            />
            {/* National Benchmark Radar Polygon */}
            <Radar
              name="全台平均基準"
              dataKey="nationalAvg"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.16}
              strokeWidth={1.6}
              strokeDasharray="4 3"
            />
            {/* County Radar Polygon */}
            <Radar
              name={`${profile.countyName}指標`}
              dataKey="countyValue"
              stroke="#38bdf8"
              fill="#0284c7"
              fillOpacity={0.45}
              strokeWidth={2.4}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Tri-Pillar Key Demographic Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
        {/* 1. Age Cohort Summary */}
        <div className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1 font-semibold text-slate-300">
              <Users2 className="w-3.5 h-3.5 text-amber-400" />
              <span>青年 vs 高齡佔比</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">2026推估</span>
          </div>
          <div className="flex items-baseline justify-between mt-1">
            <div>
              <span className="text-[10px] text-slate-400 block">青年(20-39歲)</span>
              <span className="text-sm font-bold text-sky-400 tabular-nums">
                {profile.age.youthTotal}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">長者(60歲+)</span>
              <span className="text-sm font-bold text-amber-400 tabular-nums">
                {profile.age.elderlyTotal}%
              </span>
            </div>
          </div>
        </div>

        {/* 2. Education Cohort Summary */}
        <div className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1 font-semibold text-slate-300">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
              <span>教育結構水準</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">高等教育</span>
          </div>
          <div className="flex items-baseline justify-between mt-1">
            <div>
              <span className="text-[10px] text-slate-400 block">大專及以上</span>
              <span className="text-sm font-bold text-indigo-400 tabular-nums">
                {profile.education.higherEdTotal}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">碩博士高學歷</span>
              <span className="text-sm font-bold text-purple-400 tabular-nums">
                {profile.education.graduate}%
              </span>
            </div>
          </div>
        </div>

        {/* 3. Party & Independent Stance */}
        <div className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1 font-semibold text-slate-300">
              <Vote className="w-3.5 h-3.5 text-emerald-400" />
              <span>政治傾向版圖</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono">板塊結構</span>
          </div>
          <div className="flex items-baseline justify-between mt-1">
            <div>
              <span className="text-[10px] text-slate-400 block">藍綠基本盤</span>
              <span className="text-xs font-bold text-slate-200 tabular-nums">
                藍{profile.partyLeaning.kmtLean.toFixed(0)}% / 綠{profile.partyLeaning.dppLean.toFixed(0)}%
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">中立未表態</span>
              <span className="text-sm font-bold text-emerald-400 tabular-nums">
                {profile.partyLeaning.independentNeutral}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Demographic Tactical Summary */}
      <div className="p-2.5 bg-slate-900/70 border border-slate-800/80 rounded-lg flex items-start gap-2 text-xs">
        <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5 text-slate-300 leading-relaxed">
          <span className="font-bold text-white block">選區選民特徵與選戰攻防剖析：</span>
          <p>{profile.tacticalDemographicSummary}</p>
        </div>
      </div>
    </div>
  );
};
