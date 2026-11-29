export type PartyId = 'DPP' | 'KMT' | 'TPP' | 'NPP' | 'TSP' | 'IND';

export type SystemMode = 'forecast' | 'live_sim';

export interface PartyInfo {
  id: PartyId;
  name: string;
  shortName: string;
  color: string; // Hex or Tailwind
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export interface Candidate {
  id: string;
  name: string;
  party: PartyId;
  number: number; // 中選會公佈登記號次 (1號、2號、3號...)
  incumbent?: boolean;
  baseVotes: number; // Final target vote baseline under nominal conditions
  turnoutSensitivity: number; // Sensitivity to youth/overall turnout (-1 to 1)
  consolidationSensitivity: number; // Benefit from anti-green / strategic consolidation
  
  // Forecast & Polling metrics (選前民調與選情預估核心指標)
  pollSupport: number; // 最新綜合民調支持度 % (例如 45.2%)
  projectedMin: number; // 預估得票率區間下限 %
  projectedMax: number; // 預估得票率區間上限 %
  winProbability: number; // 勝選機率預估 0 - 100%
  
  // Live simulation / CEC values
  currentVotes: number;
  percentage: number;
  status: 'leading' | 'trailing' | 'declared_winner' | 'conceded' | 'too_close_to_call';
  cecPartyName?: string;
}

export interface TownshipData {
  name: string;
  reportedRate: number; // 0 - 100%
  totalVoters: number;
  leadingParty: PartyId;
  leadCandidate: string;
  marginVotes: number;
  historicalDominance?: string; // 傳統板塊屬性 (例如: 藍軍大本營、綠營票倉、都會游離區)
}

export type ElectoralRating = 'safe_kmt' | 'lean_kmt' | 'battleground' | 'lean_dpp' | 'safe_dpp' | 'tpp_contested';

export interface HistoricalElectionTrend {
  electionYear: string; // '2018年' | '2022年' | '2026年預估'
  label: string;
  KMT: number; // percentage
  DPP: number;
  TPP?: number;
  IND?: number;
}

export interface DemographicAgeStructure {
  year: string; // '2018' | '2022' | '2026'
  label: string;
  age20_29: number; // percentage %
  age30_39: number;
  age40_49: number;
  age50_59: number;
  age60_plus: number;
}

export interface RadarDimensionMetric {
  dimension: string;
  countyValue: number;
  nationalAvg: number;
  fullMark: number;
  unit?: string;
  description?: string;
}

export interface VoterDemographicProfile {
  countyId: string;
  countyName: string;
  
  // 年齡層分佈
  age: {
    age20_29: number;
    age30_39: number;
    age40_49: number;
    age50_59: number;
    age60_plus: number;
    youthTotal: number; // 20-39歲
    middleTotal: number; // 40-59歲
    elderlyTotal: number; // 60歲+
  };

  // 教育程度分佈
  education: {
    graduate: number; // 碩博士以上
    collegeUniversity: number; // 大學及專科
    higherEdTotal: number; // 大專及以上合計
    seniorHigh: number; // 高中職
    juniorHighAndBelow: number; // 國中及以下
  };

  // 政治傾向分佈
  partyLeaning: {
    kmtLean: number; // 泛藍支持 %
    dppLean: number; // 泛綠支持 %
    tppLean: number; // 民眾黨/第三勢力 %
    independentNeutral: number; // 中立/游離觀望 %
  };

  // 各視圖雷達圖數據
  comprehensiveRadar: RadarDimensionMetric[];
  ageRadar: RadarDimensionMetric[];
  educationRadar: RadarDimensionMetric[];
  partyRadar: RadarDimensionMetric[];

  tacticalDemographicSummary: string;
}

export interface CountyElectionData {
  id: string;
  name: string;
  englishName: string;
  category: '直轄市' | '北部' | '中部' | '南部' | '東部' | '離島';
  isMetro: boolean;
  eligibleVoters: number;
  expectedTurnout: number; // e.g. 64.5%
  stationsTotal: number;
  stationsReported: number;
  candidates: Candidate[];
  status: ElectoralRating;
  ratingLabel: string; // '藍營穩定' | '藍營審慎樂觀' | '五五波關鍵激戰' | '綠營審慎樂觀' | '綠營穩定' | '民眾黨爭霸'
  undecidedRatio: number; // 未表態選民比例 %
  predictedWinnerParty: PartyId;
  predictedWinnerName: string;
  pollMargin: number; // 民調領先幅度 %
  winnerAnnounced: boolean;
  winnerCandidateId?: string;
  historical2022: {
    winnerParty: PartyId;
    winnerName: string;
    marginPercent: number;
  };
  keyBattlegroundReason?: string;
  tacticalNotes: string;
  townships: TownshipData[];
  historicalTrends?: HistoricalElectionTrend[];
  demographicsTrend?: DemographicAgeStructure[];
  cecUpdatedAt?: string;
}

export interface CecCandidateSnapshot {
  number: number;
  name: string;
  gender: string;
  votes: number;
  percentage: number;
  partyName: string;
  partyId: PartyId;
  elected: boolean;
}

export interface CecCountySnapshot {
  countyId: string;
  cecCode: string;
  stationsReported: number;
  stationsTotal: number;
  cecUpdatedAt: string;
  candidates: CecCandidateSnapshot[];
}

export interface CecLiveSnapshot {
  success: boolean;
  source: string;
  fetchedAt: string;
  cecUpdatedAt: string;
  succeededCount: number;
  counties: Record<string, CecCountySnapshot>;
}

export interface SimulationParams {
  youthTurnout: number; // 50 to 90 (baseline ~65)
  overallTurnout: number; // 55 to 80 (baseline ~66)
  strategicConsolidation: number; // 0 to 100 (anti-green / blue-white coordination strength)
  undecidedFlowGreen: number; // 0 to 100 (% of undecided swinging to DPP)
  marginOfError: number; // 1.0 to 6.0 (polling margin of error +/- %, baseline ~3.0)
}

export interface OverallStats {
  progressPercent: number; // 0 - 100%
  currentTimeString: string;
  totalEligibleVoters: number;
  totalVotesCounted: number;
  nationalTurnoutEstimated: number;
  totalStations: number;
  reportedStations: number;
  seatsWon: Record<PartyId, number>;
  seatsLeading: Record<PartyId, number>;
  populationGoverned: Record<PartyId, number>;
}

export interface SentimentKeywordMetric {
  term: string;
  sharePct: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  netScore: number; // -1.0 to +1.0
}

export interface ConstituencySentimentMetric {
  countyId: string;
  countyName: string;
  buzzVolume: number;
  buzzSurgePct: number;
  positivePct: number;
  neutralPct: number;
  negativePct: number;
  pnRatio: number;
  sentimentShiftIndex: number; // -100 to +100
  correlationScore: number; // Pearson r magnitude / direction (-1 to +1)
  explainedErrorPct: number; // Percentage points of error explained by online sentiment shift
  dominantChannel: string;
  keywords: SentimentKeywordMetric[];
  quantifiedDiagnosis: string;
}

export interface ConstituencySentimentSummary {
  totalKeywordsTracked: number;
  avgPearsonR: number;
  rSquaredPct: number;
  flippedSentimentSurgeAvg: number;
  normalSentimentSurgeAvg: number;
  negativeBuzzErrorMultiplier: number;
}

export interface ConstituencySentimentApiResponse {
  success: boolean;
  source: string;
  fetchedAt: string;
  cached?: boolean;
  fallback?: boolean;
  summary: ConstituencySentimentSummary;
  counties: Record<string, ConstituencySentimentMetric>;
}

