import React from 'react';
import { SimulationParams, CountyElectionData, PartyId } from '../types/election';
import { Sliders, Zap, Shield, Target, RotateCcw, Activity, AlertTriangle } from 'lucide-react';
import { PARTIES } from '../data/parties';

interface TacticalSimulatorProps {
  params: SimulationParams;
  onChangeParams: (newParams: SimulationParams) => void;
  counties: CountyElectionData[];
  onSelectCounty: (countyId: string) => void;
}

export const TacticalSimulator: React.FC<TacticalSimulatorProps> = ({
  params,
  onChangeParams,
  counties,
  onSelectCounty
}) => {
  const moe = params.marginOfError ?? 3.0;

  // Preset scenarios
  const applyPreset = (type: 'blue_white_consolidation' | 'youth_surge' | 'low_turnout_ground' | 'reset') => {
    if (type === 'blue_white_consolidation') {
      onChangeParams({
        youthTurnout: 62,
        overallTurnout: 66,
        strategicConsolidation: 85,
        undecidedFlowGreen: 40,
        marginOfError: moe
      });
    } else if (type === 'youth_surge') {
      onChangeParams({
        youthTurnout: 82,
        overallTurnout: 72,
        strategicConsolidation: 20,
        undecidedFlowGreen: 65,
        marginOfError: moe
      });
    } else if (type === 'low_turnout_ground') {
      onChangeParams({
        youthTurnout: 52,
        overallTurnout: 59,
        strategicConsolidation: 50,
        undecidedFlowGreen: 45,
        marginOfError: moe
      });
    } else {
      onChangeParams({
        youthTurnout: 65,
        overallTurnout: 66,
        strategicConsolidation: 35,
        undecidedFlowGreen: 50,
        marginOfError: 3.0
      });
    }
  };

  // Compute flipped or critical counties under current simulation + Margin of Error sensitivity
  const criticalCounties = React.useMemo(() => {
    return counties
      .map(c => {
        const sorted = [...c.candidates].sort((a, b) => b.currentVotes - a.currentVotes);
        const leader = sorted[0];
        const runnerUp = sorted[1];
        const margin = leader && runnerUp ? leader.percentage - runnerUp.percentage : 100;
        const isFlippedFrom2022 = leader && leader.party !== c.historical2022.winnerParty;
        return {
          county: c,
          leader,
          runnerUp,
          margin,
          isFlippedFrom2022
        };
      })
      .filter(item => item.isFlippedFrom2022 || item.margin <= moe);
  }, [counties, moe]);

  // Margin of Error sensitivity classification & seat interval bounds
  const moeSensitivity = React.useMemo(() => {
    const baseSeats: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const lockedSeats: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };
    const maxPotentialSeats: Record<'KMT' | 'DPP' | 'TPP' | 'IND', number> = { KMT: 0, DPP: 0, TPP: 0, IND: 0 };

    const withinSingleMoe: Array<{
      county: CountyElectionData;
      leader: CountyElectionData['candidates'][number];
      runnerUp: CountyElectionData['candidates'][number];
      margin: number;
      worstCaseDiff: number;
    }> = [];

    const withinDoubleMoe: Array<{
      county: CountyElectionData;
      leader: CountyElectionData['candidates'][number];
      runnerUp: CountyElectionData['candidates'][number];
      margin: number;
      worstCaseDiff: number;
    }> = [];

    let safeCount = 0;

    const toMainCamp = (p: PartyId): 'KMT' | 'DPP' | 'TPP' | 'IND' => {
      if (p === 'KMT' || p === 'DPP' || p === 'TPP') return p;
      return 'IND';
    };

    counties.forEach(c => {
      const sorted = [...c.candidates].sort((a, b) => b.currentVotes - a.currentVotes);
      const leader = sorted[0];
      const runnerUp = sorted[1];
      if (!leader) return;

      const leaderCamp = toMainCamp(leader.party);
      baseSeats[leaderCamp]++;

      const margin = runnerUp ? Number((leader.percentage - runnerUp.percentage).toFixed(1)) : 100;

      if (runnerUp && margin <= moe) {
        // Directly inside single-side Margin of Error: either #1 or #2 can take the seat
        withinSingleMoe.push({
          county: c,
          leader,
          runnerUp,
          margin,
          worstCaseDiff: Number((margin - moe * 2).toFixed(1))
        });
        const runnerCamp = toMainCamp(runnerUp.party);
        maxPotentialSeats[leaderCamp]++;
        if (runnerCamp !== leaderCamp) {
          maxPotentialSeats[runnerCamp]++;
        }
      } else {
        lockedSeats[leaderCamp]++;
        maxPotentialSeats[leaderCamp]++;

        if (runnerUp && margin <= moe * 2) {
          withinDoubleMoe.push({
            county: c,
            leader,
            runnerUp,
            margin,
            worstCaseDiff: Number((margin - moe * 2).toFixed(1))
          });
        } else {
          safeCount++;
        }
      }
    });

    withinSingleMoe.sort((a, b) => a.margin - b.margin);
    withinDoubleMoe.sort((a, b) => a.margin - b.margin);

    return {
      baseSeats,
      lockedSeats,
      maxPotentialSeats,
      withinSingleMoe,
      withinDoubleMoe,
      safeCount,
      totalExposedCount: withinSingleMoe.length + withinDoubleMoe.length
    };
  }, [counties, moe]);

  const predictedSeats = moeSensitivity.baseSeats;

  return (
    <div className="space-y-4">
      {/* Header & Concept */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base text-white">2026 選戰戰略兵推沙盤模擬系統</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400">快速套用歷史推演情境：</span>
            <button
              onClick={() => applyPreset('blue_white_consolidation')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded border border-slate-700 transition-colors"
            >
              在野棄保效應極大化
            </button>
            <button
              onClick={() => applyPreset('youth_surge')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded border border-slate-700 transition-colors"
            >
              青年返鄉潮大爆發
            </button>
            <button
              onClick={() => applyPreset('low_turnout_ground')}
              className="text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded border border-slate-700 transition-colors"
            >
              低投票率陸軍派系決戰
            </button>
            <button
              onClick={() => applyPreset('reset')}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
              title="恢復預設基準"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sliders Grid (4 Tactical Controls including Margin of Error) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          {/* 1. Youth Turnout */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-200">青年選民投票率 (20-39歲)</span>
              <span className="font-mono text-sky-400 font-bold tabular-nums text-sm">
                {params.youthTurnout}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="90"
              step="1"
              value={params.youthTurnout}
              onChange={(e) => onChangeParams({ ...params, youthTurnout: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
              <span>50% (冷感)</span>
              <span>65% (常態)</span>
              <span>90% (動員)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              青年投票率每上升5%，民眾黨與都會新興選區綠營支持率同步拉升。
            </p>
          </div>

          {/* 2. Strategic Consolidation */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-200">在野陣營棄保歸隊敏感度</span>
              <span className="font-mono text-indigo-400 font-bold tabular-nums text-sm">
                {params.strategicConsolidation}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={params.strategicConsolidation}
              onChange={(e) => onChangeParams({ ...params, strategicConsolidation: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
              <span>0% (分裂)</span>
              <span>35% (自然棄保)</span>
              <span>100% (整合)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              直接左右新北、新竹市與嘉義市三腳督勝負歸屬，高棄保有利在野突圍。
            </p>
          </div>

          {/* 3. Overall Turnout */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-slate-200">全國整體總投票率</span>
              <span className="font-mono text-emerald-400 font-bold tabular-nums text-sm">
                {params.overallTurnout}%
              </span>
            </div>
            <input
              type="range"
              min="55"
              max="80"
              step="1"
              value={params.overallTurnout}
              onChange={(e) => onChangeParams({ ...params, overallTurnout: parseInt(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
              <span>55% (組織盤)</span>
              <span>66% (常態)</span>
              <span>80% (海嘯)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              低於60%有利派系固著動員；突破70%則游離中間票稀釋傳統基本盤。
            </p>
          </div>

          {/* 4. Margin of Error Slider */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-rose-900/50">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-rose-200">民調誤差範圍 (MOE)</span>
              <span className="font-mono text-rose-400 font-bold tabular-nums text-sm">
                ±{moe.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min="1.0"
              max="6.0"
              step="0.5"
              value={moe}
              onChange={(e) => onChangeParams({ ...params, marginOfError: parseFloat(e.target.value) })}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
              <span>±1.0% (精準)</span>
              <span>±3.0% (標準)</span>
              <span>±6.0% (高波動)</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              調整抽樣誤差幅度，即時檢視各選區是否落入統計誤差區間與政黨過半翻盤敏感度。
            </p>
          </div>
        </div>
      </div>

      {/* Realtime Predicted Seats Outcome with Margin of Error Sensitivity Range */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-sm text-white">兵推席次即時預測（全台 22 席）</h3>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span>誤差設定：<strong className="text-rose-400 font-mono">±{moe.toFixed(1)}%</strong></span>
            <span>過半安全門檻：12 席</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-slate-950 rounded-lg border border-blue-900/40">
            <div className="text-xs text-blue-400 font-medium">國民黨 KMT 預估</div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-black text-white tabular-nums">
                {predictedSeats.KMT} <span className="text-xs font-normal text-slate-400">席</span>
              </span>
              <span className="text-[11px] font-mono text-sky-300/90 tabular-nums">
                [{moeSensitivity.lockedSeats.KMT}~{moeSensitivity.maxPotentialSeats.KMT} 席]
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              {moeSensitivity.lockedSeats.KMT >= 12
                ? '🟢 誤差外穩固過半'
                : predictedSeats.KMT >= 12
                ? `🟡 預估過半（誤差風險 ${predictedSeats.KMT - moeSensitivity.lockedSeats.KMT} 席）`
                : moeSensitivity.maxPotentialSeats.KMT >= 12
                ? `🟠 誤差翻盤可衝過半（上限 ${moeSensitivity.maxPotentialSeats.KMT}）`
                : `🔴 離過半差 ${12 - predictedSeats.KMT} 席`}
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-emerald-900/40">
            <div className="text-xs text-emerald-400 font-medium">民進黨 DPP 預估</div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-black text-white tabular-nums">
                {predictedSeats.DPP} <span className="text-xs font-normal text-slate-400">席</span>
              </span>
              <span className="text-[11px] font-mono text-emerald-300/90 tabular-nums">
                [{moeSensitivity.lockedSeats.DPP}~{moeSensitivity.maxPotentialSeats.DPP} 席]
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              {moeSensitivity.lockedSeats.DPP >= 12
                ? '🟢 誤差外穩固過半'
                : predictedSeats.DPP >= 12
                ? `🟡 預估過半（誤差風險 ${predictedSeats.DPP - moeSensitivity.lockedSeats.DPP} 席）`
                : moeSensitivity.maxPotentialSeats.DPP >= 12
                ? `🟠 誤差翻盤可衝過半（上限 ${moeSensitivity.maxPotentialSeats.DPP}）`
                : `🔴 離過半差 ${12 - predictedSeats.DPP} 席`}
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-teal-900/40">
            <div className="text-xs text-teal-400 font-medium">民眾黨 TPP 預估</div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-black text-white tabular-nums">
                {predictedSeats.TPP} <span className="text-xs font-normal text-slate-400">席</span>
              </span>
              <span className="text-[11px] font-mono text-teal-300/90 tabular-nums">
                [{moeSensitivity.lockedSeats.TPP}~{moeSensitivity.maxPotentialSeats.TPP} 席]
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              {moeSensitivity.lockedSeats.TPP > 0 ? '🟢 核心縣市穩固' : '關鍵灘頭堡誤差攻防'}
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
            <div className="text-xs text-slate-400 font-medium">無黨籍 / 派系預估</div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-2xl font-black text-white tabular-nums">
                {predictedSeats.IND} <span className="text-xs font-normal text-slate-400">席</span>
              </span>
              <span className="text-[11px] font-mono text-slate-300/90 tabular-nums">
                [{moeSensitivity.lockedSeats.IND}~{moeSensitivity.maxPotentialSeats.IND} 席]
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              地方實力人物浮動區間
            </div>
          </div>
        </div>

        {/* Margin of Error Sensitivity Impact Panel */}
        <div className="mt-4 pt-3 border-t border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-rose-400" />
              <span>民調誤差範圍敏感度與勝敗影響分析（±{moe.toFixed(1)}% 基準）</span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-rose-950/80 text-rose-300 border border-rose-800/80 font-mono">
                單邊誤差內（≤ {moe.toFixed(1)}%）：{moeSensitivity.withinSingleMoe.length} 席
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/80 font-mono">
                雙邊區間交疊（≤ {(moe * 2).toFixed(1)}%）：{moeSensitivity.withinDoubleMoe.length} 席
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950/70 text-emerald-300 border border-emerald-800/70 font-mono">
                穩固勝選區：{moeSensitivity.safeCount} 席
              </span>
            </div>
          </div>

          {/* Visual Proportion Bar of Safe vs Overlap vs Single-MOE Flip Risk */}
          <div className="w-full h-3 bg-slate-950 rounded-lg overflow-hidden flex border border-slate-800">
            <div
              className="h-full bg-rose-600 transition-all duration-300"
              style={{ width: `${(moeSensitivity.withinSingleMoe.length / (counties.length || 22)) * 100}%` }}
              title={`誤差直接覆蓋翻盤區：${moeSensitivity.withinSingleMoe.length} 席`}
            />
            <div
              className="h-full bg-amber-500 transition-all duration-300"
              style={{ width: `${(moeSensitivity.withinDoubleMoe.length / (counties.length || 22)) * 100}%` }}
              title={`雙邊信心區間交疊警戒區：${moeSensitivity.withinDoubleMoe.length} 席`}
            />
            <div
              className="h-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${(moeSensitivity.safeCount / (counties.length || 22)) * 100}%` }}
              title={`穩固領先超出誤差：${moeSensitivity.safeCount} 席`}
            />
          </div>

          {/* Impacted Races List */}
          {moeSensitivity.totalExposedCount > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {moeSensitivity.withinSingleMoe.map(item => (
                <div
                  key={item.county.id}
                  onClick={() => onSelectCounty(item.county.id)}
                  className="bg-rose-950/25 hover:bg-rose-950/40 p-2.5 rounded-lg border border-rose-800/70 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>{item.county.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-900/80 text-rose-200 border border-rose-700/60">
                        誤差內翻盤高風險
                      </span>
                    </div>
                    <span className="font-mono text-rose-300 font-bold tabular-nums">
                      +{item.margin.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex items-center justify-between">
                    <span>
                      {item.leader.name} ({PARTIES[item.leader.party].shortName}) vs {item.runnerUp.name} ({PARTIES[item.runnerUp.party].shortName})
                    </span>
                  </div>
                  <div className="text-[10px] text-rose-300/90 mt-1 font-mono">
                    極限雙邊擺盪淨差：{item.worstCaseDiff}%（隨時可能政黨翻轉）
                  </div>
                </div>
              ))}

              {moeSensitivity.withinDoubleMoe.map(item => (
                <div
                  key={item.county.id}
                  onClick={() => onSelectCounty(item.county.id)}
                  className="bg-amber-950/20 hover:bg-amber-950/35 p-2.5 rounded-lg border border-amber-800/60 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      <span>{item.county.name}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-900/70 text-amber-200 border border-amber-700/60">
                        信心區間交疊
                      </span>
                    </div>
                    <span className="font-mono text-amber-300 font-bold tabular-nums">
                      +{item.margin.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 flex items-center justify-between">
                    <span>
                      {item.leader.name} ({PARTIES[item.leader.party].shortName}) vs {item.runnerUp.name} ({PARTIES[item.runnerUp.party].shortName})
                    </span>
                  </div>
                  <div className="text-[10px] text-amber-300/80 mt-1 font-mono">
                    雙邊擺盪淨差：{item.worstCaseDiff}%（具逆轉敏感度）
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-800/40 text-xs text-emerald-300">
              在 ±{moe.toFixed(1)}% 誤差範圍下，目前所有縣市領先差距均超出雙邊誤差交疊門檻，勝敗結果高度穩固。
            </div>
          )}
        </div>

        {/* Flipped / Sensitive Counties List */}
        <div className="mt-4 pt-3 border-t border-slate-800">
          <div className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>當前兵推情境與誤差門檻下最敏感或翻盤縣市（{criticalCounties.length} 處）</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {criticalCounties.map(item => (
              <div
                key={item.county.id}
                onClick={() => onSelectCounty(item.county.id)}
                className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <span>{item.county.name}</span>
                    {item.isFlippedFrom2022 && (
                      <span className="text-[10px] text-amber-400 bg-amber-950/60 px-1 rounded border border-amber-800">
                        政黨輪替預警
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    領先: {item.leader?.name} ({PARTIES[item.leader?.party || 'IND'].shortName})
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sky-400 font-bold tabular-nums">
                    +{item.margin.toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-slate-400">
                    2022: {item.county.historical2022.winnerName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strategic Playbook: 3 Parties Campaign Directives */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-sky-400" />
          <span>三大陣營戰略攻防指導原則（戰情研判專報）</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {/* DPP Tactical Playbook */}
          <div className="p-3 bg-slate-950 rounded-lg border border-emerald-950/80 space-y-1.5">
            <div className="font-bold text-emerald-400 text-sm flex items-center gap-1">
              <span>民進黨 DPP</span>
              <span className="text-[10px] font-normal text-slate-400">· 綠營戰略路徑</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-emerald-300">防守底線：</strong>守住南台灣高雄、台南、屏東、嘉義縣本命區，防範謝龍介、柯志恩、蘇清泉突襲。
            </p>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-emerald-300">攻堅核心：</strong>新北市利用三腳督在野分票優勢全力突圍；宜蘭縣、彰化縣收復傳統民主執政版圖；力挺青年返鄉投票突破派系高牆。
            </p>
          </div>

          {/* KMT Tactical Playbook */}
          <div className="p-3 bg-slate-950 rounded-lg border border-blue-950/80 space-y-1.5">
            <div className="font-bold text-blue-400 text-sm flex items-center gap-1">
              <span>國民黨 KMT</span>
              <span className="text-[10px] font-normal text-slate-400">· 藍營戰略路徑</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-blue-300">防守底線：</strong>蔣萬安台北市連任、張善政桃園市連任；江啟臣接棒台中市延續盧秀燕八年政績光環。
            </p>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-blue-300">攻堅核心：</strong>全力促成新北市藍白選民棄保歸隊，防堵蘇巧慧得利；南投、花蓮、台東、新竹縣穩住藍營基本盤，全台力拼維持12席以上過半執政。
            </p>
          </div>

          {/* TPP Tactical Playbook */}
          <div className="p-3 bg-slate-950 rounded-lg border border-teal-950/80 space-y-1.5">
            <div className="font-bold text-teal-400 text-sm flex items-center gap-1">
              <span>民眾黨 TPP</span>
              <span className="text-[10px] font-normal text-slate-400">· 白營戰略路徑</span>
            </div>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-teal-300">防守底線：</strong>邱臣遠力守新竹市全台唯一執政灘頭堡，抵禦藍綠兩面夾擊。
            </p>
            <p className="text-slate-300 leading-relaxed">
              <strong className="text-teal-300">攻堅核心：</strong>黃國昌在新北、蔡壁如在台中海線建立強大空戰聲量，即使不當選亦能發揮最大牽制力量，擴大縣市議員提名版圖成為各地議會關鍵少數。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
