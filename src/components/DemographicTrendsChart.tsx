import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { DemographicAgeStructure, HistoricalElectionTrend } from '../types/election';
import { TrendingUp, Users, Info } from 'lucide-react';

interface DemographicTrendsChartProps {
  title?: string;
  subtitle?: string;
  trendsData: HistoricalElectionTrend[];
  demographicsData: DemographicAgeStructure[];
  insightsText?: string;
  defaultView?: 'party' | 'age';
}

export const DemographicTrendsChart: React.FC<DemographicTrendsChartProps> = ({
  title = '選民結構變遷與政黨得票走勢',
  subtitle = '過去兩次大選（2018、2022）至2026預估綜合分析',
  trendsData,
  demographicsData,
  insightsText,
  defaultView = 'party'
}) => {
  const [chartView, setChartView] = useState<'party' | 'age'>(defaultView);

  // Custom Dark Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-2.5 rounded-lg shadow-xl text-xs backdrop-blur-md">
          <p className="font-bold text-white mb-1.5 pb-1 border-b border-slate-800">{label}</p>
          <div className="space-y-1">
            {payload.map((item: any) => (
              <div key={item.name} className="flex items-center justify-between gap-3 text-slate-300">
                <span className="flex items-center gap-1.5 font-medium">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {typeof item.value === 'number' ? `${item.value.toFixed(1)}%` : item.value}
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
    <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3.5 space-y-3">
      {/* Header and Toggle Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
        <div>
          <h4 className="font-bold text-xs sm:text-sm text-white flex items-center gap-1.5">
            {chartView === 'party' ? (
              <TrendingUp className="w-4 h-4 text-sky-400" />
            ) : (
              <Users className="w-4 h-4 text-amber-400" />
            )}
            <span>{title}</span>
          </h4>
          <span className="text-[11px] text-slate-400 block mt-0.5">{subtitle}</span>
        </div>

        {/* View Segmented Toggle */}
        <div className="flex items-center bg-slate-900 p-0.5 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setChartView('party')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              chartView === 'party'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            歷屆政黨得票折線
          </button>
          <button
            onClick={() => setChartView('age')}
            className={`px-2.5 py-1 rounded-md font-medium transition-all ${
              chartView === 'age'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            年齡結構堆疊圖
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-56 sm:h-64 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartView === 'party' ? (
            /* 1. Historical Party Vote Trends Line Chart */
            <LineChart data={trendsData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" opacity={0.8} />
              <XAxis
                dataKey="label"
                stroke="var(--color-slate-500)"
                tick={{ fill: 'var(--color-slate-400)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--color-slate-700)' }}
              />
              <YAxis
                unit="%"
                domain={[0, 70]}
                stroke="var(--color-slate-500)"
                tick={{ fill: 'var(--color-slate-400)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--color-slate-700)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                iconType="circle"
              />
              <Line
                type="monotone"
                dataKey="KMT"
                name="國民黨 (KMT)"
                stroke="#2563eb"
                strokeWidth={2.5}
                activeDot={{ r: 6 }}
                dot={{ r: 4, fill: '#2563eb', strokeWidth: 1.5, stroke: '#ffffff' }}
              />
              <Line
                type="monotone"
                dataKey="DPP"
                name="民進黨 (DPP)"
                stroke="#16a34a"
                strokeWidth={2.5}
                activeDot={{ r: 6 }}
                dot={{ r: 4, fill: '#16a34a', strokeWidth: 1.5, stroke: '#ffffff' }}
              />
              {trendsData.some(d => (d.TPP || 0) > 0) && (
                <Line
                  type="monotone"
                  dataKey="TPP"
                  name="民眾黨 (TPP)"
                  stroke="#0d9488"
                  strokeWidth={2.5}
                  activeDot={{ r: 6 }}
                  dot={{ r: 4, fill: '#0d9488', strokeWidth: 1.5, stroke: '#ffffff' }}
                />
              )}
              {trendsData.some(d => (d.IND || 0) > 0) && (
                <Line
                  type="monotone"
                  dataKey="IND"
                  name="無黨／其他"
                  stroke="#64748b"
                  strokeDasharray="4 4"
                  strokeWidth={1.8}
                  dot={{ r: 3, fill: '#64748b' }}
                />
              )}
            </LineChart>
          ) : (
            /* 2. Demographic Age Structure Stacked Area Chart */
            <AreaChart data={demographicsData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="grad60" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0.2} />
                </linearGradient>
                <linearGradient id="grad50" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.2} />
                </linearGradient>
                <linearGradient id="grad40" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.2} />
                </linearGradient>
                <linearGradient id="grad30" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.2} />
                </linearGradient>
                <linearGradient id="grad20" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.2} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-slate-800)" opacity={0.8} />
              <XAxis
                dataKey="label"
                stroke="var(--color-slate-500)"
                tick={{ fill: 'var(--color-slate-400)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--color-slate-700)' }}
              />
              <YAxis
                unit="%"
                domain={[0, 100]}
                stroke="var(--color-slate-500)"
                tick={{ fill: 'var(--color-slate-400)', fontSize: 11 }}
                axisLine={{ stroke: 'var(--color-slate-700)' }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                iconType="rect"
              />
              <Area
                type="monotone"
                dataKey="age20_29"
                name="20-29歲 (青年首投)"
                stackId="1"
                stroke="#10b981"
                fill="url(#grad20)"
              />
              <Area
                type="monotone"
                dataKey="age30_39"
                name="30-39歲 (青壯族群)"
                stackId="1"
                stroke="#06b6d4"
                fill="url(#grad30)"
              />
              <Area
                type="monotone"
                dataKey="age40_49"
                name="40-49歲 (中生世代)"
                stackId="1"
                stroke="#3b82f6"
                fill="url(#grad40)"
              />
              <Area
                type="monotone"
                dataKey="age50_59"
                name="50-59歲 (熟齡世代)"
                stackId="1"
                stroke="#a855f7"
                fill="url(#grad50)"
              />
              <Area
                type="monotone"
                dataKey="age60_plus"
                name="60歲以上 (銀髮長者)"
                stackId="1"
                stroke="#ec4899"
                fill="url(#grad60)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Strategic Insight Footer */}
      {insightsText && (
        <div className="flex items-start gap-1.5 text-[11px] text-slate-300 bg-slate-900/70 p-2.5 rounded-lg border border-slate-800/80">
          <Info className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{insightsText}</span>
        </div>
      )}
    </div>
  );
};
