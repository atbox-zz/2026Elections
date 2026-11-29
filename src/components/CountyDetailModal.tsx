import React from 'react';
import { CountyElectionData, SystemMode } from '../types/election';
import { PARTIES } from '../data/parties';
import { DemographicTrendsChart } from './DemographicTrendsChart';
import { VoterDemographicRadarChart } from './VoterDemographicRadarChart';
import { getCountyDemographicsAndTrends, getCountyVoterDemographicProfile } from '../data/demographicsData';
import { CandidateAvatar } from './CandidateAvatar';
import { X, CheckCircle, AlertTriangle, ChevronRight, ChevronLeft, Building2, MapPin, Award, Siren } from 'lucide-react';

interface CountyDetailModalProps {
  county: CountyElectionData | null;
  onClose: () => void;
  onSelectCounty: (countyId: string) => void;
  counties: CountyElectionData[];
  systemMode?: SystemMode;
}

export const CountyDetailModal: React.FC<CountyDetailModalProps> = ({
  county,
  onClose,
  onSelectCounty,
  counties,
  systemMode = 'forecast'
}) => {
  const isLive = systemMode === 'live_sim';
  // Compute county-specific demographics and election trends
  const countyTrends = React.useMemo(() => {
    if (!county) return null;
    const kmtCand = county.candidates.find(c => c.party === 'KMT');
    const dppCand = county.candidates.find(c => c.party === 'DPP');
    const tppCand = county.candidates.find(c => c.party === 'TPP');
    return getCountyDemographicsAndTrends(
      county.id,
      kmtCand?.pollSupport || 45,
      dppCand?.pollSupport || 42,
      tppCand?.pollSupport || 0
    );
  }, [county]);

  // Compute county voter demographic radar profile (Age, Education, Party Leaning)
  const voterRadarProfile = React.useMemo(() => {
    if (!county) return null;
    const kmtCand = county.candidates.find(c => c.party === 'KMT');
    const dppCand = county.candidates.find(c => c.party === 'DPP');
    const tppCand = county.candidates.find(c => c.party === 'TPP');
    return getCountyVoterDemographicProfile(
      county.id,
      county.name,
      kmtCand?.pollSupport,
      dppCand?.pollSupport,
      tppCand?.pollSupport,
      county.undecidedRatio
    );
  }, [county]);

  if (!county || !countyTrends || !voterRadarProfile) return null;

  // Sorted candidates by live votes (live_sim) or polling support (forecast)
  const sortedCandidates = [...county.candidates].sort((a, b) =>
    isLive ? b.currentVotes - a.currentVotes : b.pollSupport - a.pollSupport
  );
  const leader = sortedCandidates[0];
  const runnerUp = sortedCandidates[1];
  const marginValue = leader && runnerUp
    ? (isLive ? leader.percentage - runnerUp.percentage : leader.pollSupport - runnerUp.pollSupport)
    : 100;
  const voteMargin = leader && runnerUp ? leader.currentVotes - runnerUp.currentVotes : 0;
  const totalCountedVotes = county.candidates.reduce((sum, c) => sum + c.currentVotes, 0);
  const stationRate = county.stationsTotal > 0
    ? ((county.stationsReported / county.stationsTotal) * 100).toFixed(1)
    : '0.0';
  const pollMargin = leader && runnerUp ? marginValue.toFixed(1) : '100';
  const isDeathCrossAlert = Boolean(
    leader && runnerUp && marginValue < 3 && !(isLive && county.winnerAnnounced)
  );

  // Prev / Next county navigation
  const currentIndex = counties.findIndex(c => c.id === county.id);
  const prevCounty = currentIndex > 0 ? counties[currentIndex - 1] : counties[counties.length - 1];
  const nextCounty = currentIndex < counties.length - 1 ? counties[currentIndex + 1] : counties[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xl font-black text-white tracking-tight">{county.name}</span>
            <span className="text-xs text-slate-400 font-mono">{county.englishName}</span>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
              {county.category}
            </span>
            {isLive ? (
              <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                county.winnerAnnounced
                  ? 'text-emerald-300 bg-emerald-950/80 border-emerald-700'
                  : isDeathCrossAlert
                  ? 'text-rose-300 bg-rose-950/80 border-rose-700 animate-pulse'
                  : 'text-sky-300 bg-sky-950/80 border-sky-800'
              }`}>
                {county.winnerAnnounced ? '開票確定當選' : isDeathCrossAlert ? '即時激戰膠著' : '即時開票領先'}
              </span>
            ) : (
              <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                county.status === 'battleground'
                  ? 'text-rose-400 bg-rose-950/80 border-rose-800'
                  : county.status.includes('kmt')
                  ? 'text-blue-400 bg-blue-950/80 border-blue-800'
                  : county.status.includes('dpp')
                  ? 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
                  : 'text-teal-400 bg-teal-950/80 border-teal-800'
              }`}>
                {county.ratingLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onSelectCounty(prevCounty.id)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title={`上一個：${prevCounty.name}`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => onSelectCounty(nextCounty.id)}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              title={`下一個：${nextCounty.name}`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Declared Winner Banner (Live Mode) */}
          {isLive && county.winnerAnnounced && leader && (
            <div className="rounded-xl border border-emerald-600/80 bg-emerald-950/60 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CandidateAvatar name={leader.name} party={leader.party} size="xl" />
                <div>
                  <div className="text-sm font-black text-emerald-200 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{leader.number}號 {leader.name}（{PARTIES[leader.party].name}）確定當選！</span>
                  </div>
                  <div className="text-xs text-emerald-100/80 font-mono tabular-nums mt-0.5">
                    得票數 {leader.currentVotes.toLocaleString()} 票（{leader.percentage}%）· 領先 {voteMargin.toLocaleString()} 票
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold shrink-0">
                當選確認
              </span>
            </div>
          )}

          {/* Death Cross Alert (< 3% margin) */}
          {isDeathCrossAlert && leader && runnerUp && (
            <div
              role="alert"
              className="relative overflow-hidden rounded-xl border-2 border-red-500 bg-red-950/80 p-3.5 shadow-[0_0_24px_rgba(239,68,68,0.45)]"
            >
              <div className="pointer-events-none absolute inset-0 bg-red-500/20 animate-pulse" />
              <div className="relative flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-600/30 border border-red-400/60 text-red-300 animate-pulse">
                  <Siren className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-black text-sm text-red-200 tracking-wide">
                      {isLive ? '即時開票死亡交叉提醒' : '民調死亡交叉提醒'}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white animate-pulse">
                      <AlertTriangle className="w-3 h-3" />
                      極度激戰狀態
                    </span>
                    <span className="ml-auto font-mono text-xs font-black text-red-300 tabular-nums">
                      {isLive ? `僅差 ${voteMargin.toLocaleString()} 票 (+${pollMargin}%)` : `領先差距僅 +${pollMargin}%`}
                    </span>
                  </div>
                  <p className="text-xs text-red-100/95 leading-relaxed">
                    {isLive ? (
                      <>
                        目前領先者 <span className="font-bold text-white">{leader.number}號 {leader.name}</span>（{leader.currentVotes.toLocaleString()}票 · {leader.percentage}%）與第二名 <span className="font-bold text-white">{runnerUp.number}號 {runnerUp.name}</span>（{runnerUp.currentVotes.toLocaleString()}票 · {runnerUp.percentage}%）得票率差距小於 <span className="font-bold text-amber-300">3%</span>，尚餘 {county.stationsTotal - county.stationsReported} 所投開票所未開出！
                      </>
                    ) : (
                      <>
                        本選區領先者 <span className="font-bold text-white">{leader.number}號 {leader.name}</span>（{leader.pollSupport}%）與第二名 <span className="font-bold text-white">{runnerUp.number}號 {runnerUp.name}</span>（{runnerUp.pollSupport}%）民調差距小於 <span className="font-bold text-amber-300">3%</span>，已進入誤差範圍內的極度激戰與死亡交叉警戒區，未表態選民（{county.undecidedRatio}%）將成關鍵決勝變數！
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Key Indicators */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className={`bg-slate-950 p-2.5 rounded-lg border ${isDeathCrossAlert ? 'border-red-600/80 bg-red-950/20' : 'border-slate-800'}`}>
              <span className="text-[11px] text-slate-400 block">
                {isLive ? '即時領先幅度' : '民調領先幅度'}
              </span>
              <span className={`text-base font-bold tabular-nums ${isDeathCrossAlert ? 'text-red-400' : 'text-sky-400'}`}>
                +{pollMargin}%
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5 truncate font-mono">
                {isLive ? `差距 +${voteMargin.toLocaleString()} 票` : `領先: ${leader.number}號 ${leader.name}`}
              </span>
            </div>

            {isLive ? (
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-400 block">投開票所進度</span>
                <span className="text-base font-bold text-sky-400 tabular-nums">
                  {stationRate}%
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                  已開 {county.stationsReported} / {county.stationsTotal} 所
                </span>
              </div>
            ) : (
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[11px] text-slate-400 block">觀望未表態率</span>
                <span className="text-base font-bold text-amber-400 tabular-nums">
                  {county.undecidedRatio}%
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  關鍵游離決戰族群
                </span>
              </div>
            )}

            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[11px] text-slate-400 block">
                {isLive ? '本區已開總票數' : '合格選舉人數'}
              </span>
              <span className="text-base font-bold text-white tabular-nums">
                {isLive ? `${(totalCountedVotes / 10000).toFixed(1)} 萬` : `${(county.eligibleVoters / 10000).toFixed(1)} 萬`}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5 font-mono">
                {isLive ? `${totalCountedVotes.toLocaleString()} 票` : `${county.eligibleVoters.toLocaleString()} 人`}
              </span>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[11px] text-slate-400 block">
                {isLive ? '預估總投票率' : '預估投票率'}
              </span>
              <span className="text-base font-bold text-white tabular-nums">
                {county.expectedTurnout}%
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {isLive ? `合格選民 ${(county.eligibleVoters / 10000).toFixed(1)} 萬` : '投開票日 2026.11.28'}
              </span>
            </div>
          </div>

          {/* Candidates Vote / Polling List with CEC Ballot Numbers */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-xs text-slate-300 uppercase tracking-wider">
                  {isLive ? '中選會號次與候選人即時開票計票' : '中選會公佈登記號次與參選人支持度推估'}
                </h3>
              </div>
              <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                中選會抽籤公佈號次
              </span>
            </div>

            <div className="space-y-3">
              {sortedCandidates.map((cand, idx) => {
                const party = PARTIES[cand.party];
                const isLeading = idx === 0;
                const barWidth = Math.min(100, (isLive ? cand.percentage : cand.pollSupport) * 1.5);

                return (
                  <div
                    key={cand.id}
                    className={`p-3 rounded-lg border transition-all ${
                      isLeading
                        ? 'bg-slate-900 border-slate-700 shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2.5">
                        <CandidateAvatar name={cand.name} party={cand.party} size="lg" />
                        <div
                          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-black font-mono tracking-tight shadow-sm border"
                          style={{
                            backgroundColor: `${party.color}25`,
                            color: party.color,
                            borderColor: `${party.color}70`
                          }}
                        >
                          <span>中選會</span>
                          <span className="text-sm font-black underline decoration-2">{cand.number}</span>
                          <span>號</span>
                        </div>

                        <span className="font-bold text-sm text-white">{cand.name}</span>
                        <span
                          className="text-[11px] px-2 py-0.5 rounded font-medium"
                          style={{
                            backgroundColor: `${party.color}20`,
                            color: party.color,
                            borderColor: party.color
                          }}
                        >
                          {party.name}
                        </span>
                        {cand.incumbent && (
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                            現任
                          </span>
                        )}
                        {isLive ? (
                          cand.status === 'declared_winner' ? (
                            <span className="text-[11px] font-bold text-emerald-400 ml-1">
                              ★ 確定當選
                            </span>
                          ) : cand.status === 'too_close_to_call' ? (
                            <span className="text-[11px] font-bold text-rose-400 ml-1 animate-pulse">
                              ★ 極度膠著
                            </span>
                          ) : isLeading ? (
                            <span className="text-[11px] font-bold text-amber-400 ml-1">
                              ★ 目前領先
                            </span>
                          ) : null
                        ) : (
                          isLeading && (
                            <span className="text-[11px] font-bold text-amber-400 ml-1">
                              ★ 目前民調領先
                            </span>
                          )
                        )}
                      </div>

                      <div className="text-right flex items-center gap-3 ml-auto">
                        {isLive ? (
                          <>
                            <div>
                              <div className="text-base font-black text-white font-mono tabular-nums">
                                {cand.currentVotes.toLocaleString()} 票
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                                封關民調參考: {cand.pollSupport}%
                              </div>
                            </div>
                            <div className="pl-3 border-l border-slate-800">
                              <span className="text-[10px] text-slate-400 block">即時得票率</span>
                              <span className="text-sm font-bold font-mono text-sky-300 tabular-nums">
                                {cand.percentage}%
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <div className="text-base font-black text-white tabular-nums">
                                民調 {cand.pollSupport}%
                              </div>
                              <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                                預估區間: {cand.projectedMin}% ~ {cand.projectedMax}%
                              </div>
                            </div>

                            <div className="pl-3 border-l border-slate-800">
                              <span className="text-[10px] text-slate-400 block">勝選機率</span>
                              <span className={`text-sm font-bold font-mono tabular-nums ${
                                cand.winProbability > 60 ? 'text-emerald-400' :
                                cand.winProbability > 40 ? 'text-amber-400' : 'text-slate-400'
                              }`}>
                                {cand.winProbability}%
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Percentage Progress Bar */}
                    <div className="w-full h-2 bg-slate-850 rounded-full overflow-hidden mt-2">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: party.color
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recharts Voter Demographic Radar Chart: Age, Education, Party Leaning */}
          <VoterDemographicRadarChart profile={voterRadarProfile} />

          {/* Recharts Visualizer: County Historical Trend & Age Demographics */}
          <DemographicTrendsChart
            title={`${county.name} 歷屆大選得票走勢與選民結構`}
            subtitle="過去兩次大選（2018、2022）實績至2026年最新民調預估趨勢"
            trendsData={countyTrends.trends}
            demographicsData={countyTrends.demographics}
            insightsText={countyTrends.insights}
          />

          {/* Township / District Electoral Anchors */}
          {county.townships && county.townships.length > 0 && (
            <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-400" />
                  <h3 className="font-bold text-xs text-slate-300">
                    核心行政區選民版圖屬性
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400">關鍵決定戰場</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {county.townships.map(t => (
                  <div
                    key={t.name}
                    className="p-2.5 bg-slate-900 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{t.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {t.historicalDominance || '關鍵指標戰場'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] font-semibold text-slate-200">
                        {t.leadCandidate} ({PARTIES[t.leadingParty].shortName})
                      </div>
                      <div className="text-[10px] text-sky-400 font-mono tabular-nums">
                        {isLive ? `已開 ${t.reportedRate}% · 優勢 +${t.marginVotes.toLocaleString()} 票` : `優勢約 +${t.marginVotes.toLocaleString()} 票`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tactical Notes & Campaign War Brief */}
          <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
            <h3 className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              <span>選戰戰略攻防與勝負關鍵評析</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {county.tacticalNotes}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between text-xs text-slate-400">
          <span>數據研判：2026中選會登記資料庫與各選區綜合民調大數據</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors font-medium"
          >
            關閉視窗
          </button>
        </div>
      </div>
    </div>
  );
};
