import React, { useState, useMemo } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Flame,
  Flag,
  MapPin,
  Milestone,
  Vote
} from 'lucide-react';
import { CountyElectionData } from '../types/election';

export interface TimelineEventNode {
  id: string;
  dateLabel: string;
  countdownTag: string;
  title: string;
  description: string;
  category: 'politics' | 'cec' | 'election_day';
  status: 'completed' | 'active' | 'upcoming';
  targetTimestamp: number;
  relatedCountyNames?: string[];
  impactTag?: string;
}

interface CampaignTimelineProps {
  counties: CountyElectionData[];
  onSelectCounty: (countyId: string) => void;
  systemMode?: 'forecast' | 'live_sim';
}

export const CampaignTimeline: React.FC<CampaignTimelineProps> = ({
  counties,
  onSelectCounty,
  systemMode = 'forecast'
}) => {
  const [filterType, setFilterType] = useState<'all' | 'politics' | 'cec'>('all');

  const resolveCountyId = (countyName: string): string | null => {
    const normalized = countyName.replace(/臺/g, '台').trim();
    const found = counties.find(c => c.name.replace(/臺/g, '台') === normalized);
    return found ? found.id : null;
  };

  // Compute dynamic status relative to election day (2026-11-28 08:00 Taipei Time, UTC+8)
  const timelineNodes = useMemo<TimelineEventNode[]>(() => {
    const nowMs = Date.now();
    const rawEvents: Omit<TimelineEventNode, 'status'>[] = [
      {
        id: 'nomination',
        dateLabel: '2026年06月－07月',
        countdownTag: '選前 140 天',
        title: '藍綠白三大政黨提名底定，六都接班與連任陣型成形',
        description:
          '國民黨完成蔣萬安、張善政連任提名及盧秀燕交棒江啟臣布局；在野於新北市共推李四川；民進黨提名蘇巧慧、沈伯洋與何欣純迎戰北中樞紐。',
        category: 'politics',
        targetTimestamp: Date.parse('2026-07-15T12:00:00+08:00'),
        relatedCountyNames: ['台北市', '新北市', '台中市'],
        impactTag: '戰略格局定型'
      },
      {
        id: 'cec-registration',
        dateLabel: '2026年09月04日',
        countdownTag: '選前 85 天',
        title: '中選會地方公職人員候選人登記截止，22 縣市名單出爐',
        description:
          '全台直轄市長及縣市長參選人完成登記審查，新竹市、彰化縣、嘉義市出現多強並起或無黨籍變數，正式進入多極競爭局面。',
        category: 'cec',
        targetTimestamp: Date.parse('2026-09-04T17:30:00+08:00'),
        relatedCountyNames: ['新竹市', '彰化縣', '嘉義市'],
        impactTag: '法定登記完成'
      },
      {
        id: 'ballot-draw',
        dateLabel: '2026年10月19日',
        countdownTag: '選前 40 天',
        title: '中選會公開抽籤決定候選人號次，陸空文宣全面點火',
        description:
          '各縣市候選人抽籤號次正式公告，全台灣選舉公報印製作業展開，各陣營號次手勢與搶攻游離票文宣全面上線。',
        category: 'cec',
        targetTimestamp: Date.parse('2026-10-19T12:00:00+08:00'),
        impactTag: '號次定案'
      },
      {
        id: 'tv-debates',
        dateLabel: '2026年11月14日',
        countdownTag: '選前 14 天',
        title: '六都與關鍵激戰區政見辯論登場，民調進入死亡交叉拉鋸',
        description:
          '新北市、台中市、彰化縣等五五波核心戰場因青年居住與捷運財政攻防白熱化，雙邊差距收斂至 3% 誤差警戒範圍內。',
        category: 'politics',
        targetTimestamp: Date.parse('2026-11-14T20:00:00+08:00'),
        relatedCountyNames: ['新北市', '台中市', '彰化縣'],
        impactTag: '激戰區收斂'
      },
      {
        id: 'poll-blackout',
        dateLabel: '2026年11月18日 00:00',
        countdownTag: '選前 10 天',
        title: '選罷法民調封關法定基準線生效，轉入地下組織動員',
        description:
          '依公職人員選舉罷免法規定禁止發布任何民調數據，各政黨戰情室改由封閉內參追蹤未表態選民流向與返鄉投票率。',
        category: 'cec',
        targetTimestamp: Date.parse('2026-11-18T00:00:00+08:00'),
        impactTag: '民調封關'
      },
      {
        id: 'election-eve',
        dateLabel: '2026年11月27日 晚間',
        countdownTag: '選前之夜',
        title: '全台選前之夜黃金造勢總動員，極限催出游離與基本盤',
        description:
          '北中南指標造勢場同步湧入支持群眾，鎖定雙北、台中與新竹市最後尚未表態的中間選民，並完成投開票所監票人員編組。',
        category: 'politics',
        targetTimestamp: Date.parse('2026-11-27T22:00:00+08:00'),
        relatedCountyNames: ['台北市', '新北市', '新竹市'],
        impactTag: '最終催票關卡'
      },
      {
        id: 'voting-day',
        dateLabel: '2026年11月28日 08:00－16:00',
        countdownTag: '投票日當天',
        title: '2026 九合一地方公職人員選舉正式投票，考驗全台投票率',
        description:
          '全台超過 17,000 處投開票所開放投票，天候、青年返鄉人潮與銀髮族上午投票動能將直接改寫五五波選區勝負。',
        category: 'election_day',
        targetTimestamp: Date.parse('2026-11-28T16:00:00+08:00'),
        impactTag: '決戰投開票'
      },
      {
        id: 'counting-night',
        dateLabel: '2026年11月28日 16:00 起',
        countdownTag: '開票計票',
        title: '即時開票計票展開，22 縣市長與議會版圖結果揭曉',
        description:
          '各投開票所封箱計票並回傳中選會數據中心，本系統於 16:00 起依選區即時得票率更新當選推估與政黨版圖。',
        category: 'election_day',
        targetTimestamp: Date.parse('2026-11-28T21:30:00+08:00'),
        impactTag: '席次底定'
      }
    ];

    let assignedActive = false;
    return rawEvents.map((ev, idx) => {
      if (systemMode === 'live_sim' && ev.id === 'counting-night') {
        assignedActive = true;
        return { ...ev, status: 'active' };
      }

      if (nowMs >= ev.targetTimestamp) {
        // Keep last finished node right before upcoming as active if none active yet
        const nextEv = rawEvents[idx + 1];
        if (!assignedActive && nextEv && nowMs < nextEv.targetTimestamp && ev.id === 'election-eve') {
          assignedActive = true;
          return { ...ev, status: 'active' };
        }
        return { ...ev, status: 'completed' };
      }

      if (!assignedActive) {
        assignedActive = true;
        return { ...ev, status: 'active' };
      }
      return { ...ev, status: 'upcoming' };
    });
  }, [systemMode]);

  const filteredNodes = useMemo(() => {
    if (filterType === 'all') return timelineNodes;
    if (filterType === 'politics') return timelineNodes.filter(n => n.category === 'politics');
    return timelineNodes.filter(n => n.category === 'cec' || n.category === 'election_day');
  }, [timelineNodes, filterType]);

  // Countdown helper to 2026-11-28 08:00+08:00
  const electionStartMs = Date.parse('2026-11-28T08:00:00+08:00');
  const diffHours = Math.max(0, Math.ceil((electionStartMs - Date.now()) / (1000 * 60 * 60)));
  const countdownSummary =
    systemMode === 'live_sim'
      ? '開票計票演練中'
      : diffHours === 0
      ? '2026 投票日進行中'
      : diffHours < 24
      ? `距離投票開始約 ${diffHours} 小時`
      : `距離 11/28 投票倒數 ${Math.ceil(diffHours / 24)} 天`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-3.5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Milestone className="w-4 h-4 text-amber-400" />
          <span className="font-bold text-sm text-white">關鍵戰役時間軸</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono">
            <CalendarClock className="w-3 h-3" />
            {countdownSummary}
          </span>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[11px]">
          {[
            { id: 'all', label: '全部節點' },
            { id: 'politics', label: '政黨與選戰事件' },
            { id: 'cec', label: '中選會與決戰日' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id as 'all' | 'politics' | 'cec')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                filterType === tab.id
                  ? 'bg-amber-600 text-white shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vertical Node Timeline */}
      <div className="relative pl-5 sm:pl-6 max-h-[380px] overflow-y-auto pr-1 space-y-3">
        {/* Continuous Vertical Track Line */}
        <div className="absolute left-[15px] sm:left-[19px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-emerald-600/70 via-amber-500/80 to-sky-600/60" />

        {filteredNodes.map(node => {
          const isCompleted = node.status === 'completed';
          const isActive = node.status === 'active';

          return (
            <div key={node.id} className="relative flex items-start gap-3">
              {/* Vertical Timeline Node Marker */}
              <div
                className={`relative z-10 -ml-5 sm:-ml-6 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                  isActive
                    ? 'bg-amber-500 border-amber-200 text-slate-950 shadow-[0_0_14px_rgba(245,158,11,0.75)] animate-pulse'
                    : isCompleted
                    ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                    : 'bg-slate-900 border-sky-500/80 text-sky-400'
                }`}
              >
                {isActive ? (
                  <Flame className="w-3.5 h-3.5" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : node.category === 'election_day' ? (
                  <Vote className="w-3.5 h-3.5" />
                ) : (
                  <Flag className="w-3 h-3" />
                )}
              </div>

              {/* Event Content Card */}
              <div
                className={`flex-1 rounded-xl border p-3 transition-colors ${
                  isActive
                    ? 'bg-amber-950/25 border-amber-500/60 shadow-md'
                    : isCompleted
                    ? 'bg-slate-950/75 border-slate-800/80 hover:border-slate-700'
                    : 'bg-slate-950/90 border-sky-900/50 hover:border-sky-700/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                        isActive
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : isCompleted
                          ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/70'
                          : 'bg-sky-950/70 text-sky-300 border-sky-800/70'
                      }`}
                    >
                      {node.countdownTag}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {node.dateLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {node.impactTag && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-900 text-slate-300 border border-slate-700/80">
                        {node.impactTag}
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-bold ${
                        isActive
                          ? 'text-amber-300'
                          : isCompleted
                          ? 'text-emerald-400'
                          : 'text-sky-400'
                      }`}
                    >
                      {isActive ? '● 當前關鍵節點' : isCompleted ? '已發生' : '即將登場'}
                    </span>
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-bold text-white leading-snug">
                  {node.title}
                </h4>

                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  {node.description}
                </p>

                {/* Related County Shortcut Chips */}
                {node.relatedCountyNames && node.relatedCountyNames.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-slate-800/70 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-slate-500">焦點影響選區：</span>
                    {node.relatedCountyNames.map(cName => {
                      const countyId = resolveCountyId(cName);
                      return (
                        <button
                          key={cName}
                          type="button"
                          onClick={() => countyId && onSelectCounty(countyId)}
                          disabled={!countyId}
                          className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-800 hover:border-sky-600 transition-colors cursor-pointer"
                        >
                          <MapPin className="w-2.5 h-2.5" />
                          <span>{cName}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
