import {
  DemographicAgeStructure,
  HistoricalElectionTrend,
  VoterDemographicProfile,
  RadarDimensionMetric
} from '../types/election';

// 全國選民年齡結構變遷 (2018 vs 2022 vs 2026年預估)
export const NATIONAL_DEMOGRAPHICS_TREND: DemographicAgeStructure[] = [
  {
    year: '2018',
    label: '2018大選',
    age20_29: 15.8,
    age30_39: 18.2,
    age40_49: 18.6,
    age50_59: 19.8,
    age60_plus: 27.6
  },
  {
    year: '2022',
    label: '2022大選',
    age20_29: 14.1,
    age30_39: 16.9,
    age40_49: 18.4,
    age50_59: 18.9,
    age60_plus: 31.7
  },
  {
    year: '2026',
    label: '2026預估',
    age20_29: 12.8,
    age30_39: 15.5,
    age40_49: 18.1,
    age50_59: 18.0,
    age60_plus: 35.6
  }
];

// 全國過去兩次大選政黨得票率走勢 (2018 vs 2022 vs 2026預估)
export const NATIONAL_PARTY_VOTE_TREND: HistoricalElectionTrend[] = [
  {
    electionYear: '2018',
    label: '2018年大選',
    KMT: 48.8,
    DPP: 39.2,
    TPP: 0.0,
    IND: 12.0
  },
  {
    electionYear: '2022',
    label: '2022年大選',
    KMT: 50.0,
    DPP: 41.6,
    TPP: 4.0,
    IND: 4.4
  },
  {
    electionYear: '2026',
    label: '2026年預估',
    KMT: 46.8,
    DPP: 43.5,
    TPP: 7.2,
    IND: 2.5
  }
];

// 各縣市客製化歷年大選政黨走勢與選民結構字典
export const COUNTY_HISTORICAL_DATA: Record<string, {
  trends: HistoricalElectionTrend[];
  demographics: DemographicAgeStructure[];
  insights: string;
}> = {
  TPE: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 40.8, DPP: 17.3, TPP: 41.1, IND: 0.8 },
      { electionYear: '2022', label: '2022年', KMT: 42.3, DPP: 31.9, TPP: 25.1, IND: 0.7 },
      { electionYear: '2026', label: '2026預估', KMT: 52.4, DPP: 35.8, TPP: 11.8, IND: 0.0 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 14.8, age30_39: 17.5, age40_49: 18.9, age50_59: 19.5, age60_plus: 29.3 },
      { year: '2022', label: '2022', age20_29: 13.2, age30_39: 15.8, age40_49: 18.5, age50_59: 18.8, age60_plus: 33.7 },
      { year: '2026', label: '2026預估', age20_29: 11.8, age30_39: 14.5, age40_49: 18.0, age50_59: 17.8, age60_plus: 37.9 }
    ],
    insights: '台北市高齡人口突破37%，蔣萬安在長者及文教階層支持度穩固；年輕族群佔比持續因高房價外溢至新北桃園，使得白營基本盤受到壓縮。'
  },
  NTP: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 57.1, DPP: 42.9, TPP: 0.0, IND: 0.0 },
      { electionYear: '2022', label: '2022年', KMT: 62.4, DPP: 37.6, TPP: 0.0, IND: 0.0 },
      { electionYear: '2026', label: '2026預估', KMT: 40.8, DPP: 41.5, TPP: 17.7, IND: 0.0 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 16.2, age30_39: 18.8, age40_49: 19.0, age50_59: 19.8, age60_plus: 26.2 },
      { year: '2022', label: '2022', age20_29: 14.5, age30_39: 17.4, age40_49: 18.8, age50_59: 19.0, age60_plus: 30.3 },
      { year: '2026', label: '2026預估', age20_29: 13.1, age30_39: 16.2, age40_49: 18.6, age50_59: 18.2, age60_plus: 33.9 }
    ],
    insights: '新北侯友宜兩任卸任後，藍營得票由62.4%大幅回落。黃國昌參戰瓜分17.7%非綠及年輕選票，使蘇巧慧與李四川在中生代與青年族群形成五五波極限拉鋸。'
  },
  TXG: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 56.6, DPP: 42.8, TPP: 0.0, IND: 0.6 },
      { electionYear: '2022', label: '2022年', KMT: 59.4, DPP: 38.9, TPP: 0.0, IND: 1.7 },
      { electionYear: '2026', label: '2026預估', KMT: 44.5, DPP: 42.1, TPP: 8.4, IND: 5.0 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 16.5, age30_39: 18.9, age40_49: 18.7, age50_59: 19.5, age60_plus: 26.4 },
      { year: '2022', label: '2022', age20_29: 14.8, age30_39: 17.8, age40_49: 18.6, age50_59: 18.8, age60_plus: 30.0 },
      { year: '2026', label: '2026預估', age20_29: 13.5, age30_39: 16.6, age40_49: 18.5, age50_59: 18.0, age60_plus: 33.4 }
    ],
    insights: '台中為全台第二大都會，西屯北屯重劃區年輕移入人口增加。江啟臣守成盧秀燕光環，何欣純在大里太平鞏固基本盤，海線蔡壁如牽制成為變數。'
  },
  TNN: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 32.4, DPP: 38.0, TPP: 0.0, IND: 29.6 },
      { electionYear: '2022', label: '2022年', KMT: 43.6, DPP: 48.8, TPP: 0.0, IND: 7.6 },
      { electionYear: '2026', label: '2026預估', KMT: 42.5, DPP: 47.8, TPP: 0.0, IND: 9.7 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 15.5, age30_39: 17.9, age40_49: 18.5, age50_59: 19.8, age60_plus: 28.3 },
      { year: '2022', label: '2022', age20_29: 13.8, age30_39: 16.6, age40_49: 18.3, age50_59: 18.9, age60_plus: 32.4 },
      { year: '2026', label: '2026預估', age20_29: 12.5, age30_39: 15.3, age40_49: 18.0, age50_59: 18.1, age60_plus: 36.1 }
    ],
    insights: '台南綠營基本盤深厚，但謝龍介從2018年32.4%一路攀升至2022年43.6%，陳亭妃深耕安南北區鞏固防線，南科年輕工程師票源成為新興搖擺變數。'
  },
  KHH: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 53.9, DPP: 44.8, TPP: 0.0, IND: 1.3 },
      { electionYear: '2022', label: '2022年', KMT: 40.2, DPP: 58.1, TPP: 0.0, IND: 1.7 },
      { electionYear: '2026', label: '2026預估', KMT: 41.6, DPP: 48.2, TPP: 0.0, IND: 10.2 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 15.6, age30_39: 18.1, age40_49: 18.4, age50_59: 19.9, age60_plus: 28.0 },
      { year: '2022', label: '2022', age20_29: 13.9, age30_39: 16.8, age40_49: 18.2, age50_59: 19.0, age60_plus: 32.1 },
      { year: '2026', label: '2026預估', age20_29: 12.6, age30_39: 15.4, age40_49: 17.9, age50_59: 18.2, age60_plus: 35.9 }
    ],
    insights: '陳其邁兩任屆滿交棒，柯志恩在左營楠梓高科技園區及眷村深耕，民進黨賴瑞隆在鳳山三民原高雄市區保持領先優勢。'
  },
  TAO: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 42.1, DPP: 53.5, TPP: 0.0, IND: 4.4 },
      { electionYear: '2022', label: '2022年', KMT: 52.5, DPP: 39.7, TPP: 5.0, IND: 2.8 },
      { electionYear: '2026', label: '2026預估', KMT: 48.6, DPP: 36.2, TPP: 7.2, IND: 8.0 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 17.2, age30_39: 19.8, age40_49: 18.8, age50_59: 19.2, age60_plus: 25.0 },
      { year: '2022', label: '2022', age20_29: 15.6, age30_39: 18.7, age40_49: 18.7, age50_59: 18.5, age60_plus: 28.5 },
      { year: '2026', label: '2026預估', age20_29: 14.3, age30_39: 17.8, age40_49: 18.6, age50_59: 17.8, age60_plus: 31.5 }
    ],
    insights: '桃園為全台六都人口平均年齡最年輕之都市，北桃新移居年輕家庭多，南桃客家庄傳統藍軍基本盤深厚，張善政以連任政績維持領先。'
  },
  HSC: {
    trends: [
      { electionYear: '2018', label: '2018年', KMT: 39.9, DPP: 49.6, TPP: 0.0, IND: 10.5 },
      { electionYear: '2022', label: '2022年', KMT: 32.3, DPP: 29.8, TPP: 37.9, IND: 0.0 },
      { electionYear: '2026', label: '2026預估', KMT: 31.8, DPP: 30.5, TPP: 33.2, IND: 4.5 }
    ],
    demographics: [
      { year: '2018', label: '2018', age20_29: 17.6, age30_39: 20.5, age40_49: 19.2, age50_59: 18.5, age60_plus: 24.2 },
      { year: '2022', label: '2022', age20_29: 16.0, age30_39: 19.4, age40_49: 19.1, age50_59: 18.0, age60_plus: 27.5 },
      { year: '2026', label: '2026預估', age20_29: 14.8, age30_39: 18.5, age40_49: 19.0, age50_59: 17.5, age60_plus: 30.2 }
    ],
    insights: '新竹市高科技青年與首購小家庭比例全台最高。白藍綠三強民調均在30%~33%極度緊繃，竹科關埔重劃區投票率直接主宰勝負。'
  }
};

// 輔助函數：取得特定縣市的歷史數據，如果未特別指定則生成符合該縣市得票特徵的結構
export function getCountyDemographicsAndTrends(countyId: string, currentKmtEst: number, currentDppEst: number, currentTppEst: number = 0) {
  if (COUNTY_HISTORICAL_DATA[countyId]) {
    return COUNTY_HISTORICAL_DATA[countyId];
  }

  // 自動根據當前預估計算合理之歷史走勢
  const trends: HistoricalElectionTrend[] = [
    {
      electionYear: '2018',
      label: '2018年',
      KMT: Math.min(65, Math.max(30, currentKmtEst + 4.5)),
      DPP: Math.min(60, Math.max(25, currentDppEst - 3.8)),
      TPP: 0,
      IND: Math.max(0, 100 - (currentKmtEst + 4.5) - (currentDppEst - 3.8))
    },
    {
      electionYear: '2022',
      label: '2022年',
      KMT: Math.min(65, Math.max(30, currentKmtEst + 2.0)),
      DPP: Math.min(60, Math.max(25, currentDppEst - 1.5)),
      TPP: currentTppEst > 0 ? 3.5 : 0,
      IND: Math.max(0, 100 - (currentKmtEst + 2.0) - (currentDppEst - 1.5) - (currentTppEst > 0 ? 3.5 : 0))
    },
    {
      electionYear: '2026',
      label: '2026預估',
      KMT: currentKmtEst,
      DPP: currentDppEst,
      TPP: currentTppEst,
      IND: Math.max(0, Number((100 - currentKmtEst - currentDppEst - currentTppEst).toFixed(1)))
    }
  ];

  const demographics: DemographicAgeStructure[] = [
    { year: '2018', label: '2018', age20_29: 15.5, age30_39: 18.0, age40_49: 18.5, age50_59: 19.8, age60_plus: 28.2 },
    { year: '2022', label: '2022', age20_29: 13.9, age30_39: 16.8, age40_49: 18.4, age50_59: 18.9, age60_plus: 32.0 },
    { year: '2026', label: '2026預估', age20_29: 12.5, age30_39: 15.2, age40_49: 18.1, age50_59: 18.2, age60_plus: 36.0 }
  ];

  return {
    trends,
    demographics,
    insights: '選民結構呈現超高齡化趨勢，60歲以上長者人口增加，傳統組織固票與基層動員能力將是勝選最核心底層基石。'
  };
}

// 全國選民結構基準（內政部統計與全國歷屆大選均值）
export const NATIONAL_DEMOGRAPHIC_BENCHMARKS = {
  age: {
    age20_29: 12.8,
    age30_39: 15.5,
    age40_49: 18.1,
    age50_59: 18.0,
    age60_plus: 35.6,
    youthTotal: 28.3,
    middleTotal: 36.1,
    elderlyTotal: 35.6
  },
  education: {
    graduate: 9.8,
    collegeUniversity: 43.6,
    higherEdTotal: 53.4,
    seniorHigh: 30.2,
    juniorHighAndBelow: 16.4
  },
  partyLeaning: {
    kmtLean: 42.5,
    dppLean: 41.2,
    tppLean: 10.5,
    independentNeutral: 18.0
  }
};

// 22 縣市專屬選民結構雷達圖基礎特徵字典
interface CountyProfileSeed {
  youthTotal: number;
  elderlyTotal: number;
  graduate: number;
  higherEd: number;
  kmtLean: number;
  dppLean: number;
  tppLean: number;
  undecided: number;
  summary: string;
}

const COUNTY_SEEDS: Record<string, CountyProfileSeed> = {
  TPE: {
    youthTotal: 26.3,
    elderlyTotal: 37.9,
    graduate: 16.5,
    higherEd: 68.0,
    kmtLean: 52.4,
    dppLean: 35.8,
    tppLean: 11.8,
    undecided: 16.5,
    summary: '高學歷與高齡化雙頂峰！大專以上選民達68%，長者突破37.9%，蔣萬安文教長輩盤穩固，青年人口受房價影響外移。'
  },
  NTP: {
    youthTotal: 29.3,
    elderlyTotal: 33.9,
    graduate: 10.5,
    higherEd: 55.0,
    kmtLean: 42.8,
    dppLean: 43.6,
    tppLean: 14.5,
    undecided: 21.4,
    summary: '全台人口最大微縮模型！都會新移民與老社區並存，大專學歷佔55%，藍綠白勢力在青年與中堅年齡層呈三方均衡膠著。'
  },
  TAO: {
    youthTotal: 32.1,
    elderlyTotal: 31.5,
    graduate: 9.8,
    higherEd: 52.2,
    kmtLean: 51.2,
    dppLean: 38.6,
    tppLean: 8.5,
    undecided: 17.5,
    summary: '六都中最年輕都會！青年族群達32.1%，南桃客家宗親陸軍與北桃科技移居青壯形成鮮明雙軌結構。'
  },
  TXG: {
    youthTotal: 30.1,
    elderlyTotal: 33.4,
    graduate: 10.8,
    higherEd: 56.0,
    kmtLean: 46.2,
    dppLean: 43.5,
    tppLean: 9.5,
    undecided: 18.5,
    summary: '台灣搖擺晴雨表！大專以上56%，中生代與青年在重劃區與原縣區呈現五五波，中間未表態族群佔比達18.5%。'
  },
  TNN: {
    youthTotal: 27.8,
    elderlyTotal: 36.1,
    graduate: 9.2,
    higherEd: 51.0,
    kmtLean: 41.5,
    dppLean: 48.6,
    tppLean: 7.2,
    undecided: 17.2,
    summary: '綠營南台灣核心票倉！長者族群突破36%，南科科技新貴移入形成學歷上升點，但傳統基層農漁水利組織仍由綠營主導。'
  },
  KHH: {
    youthTotal: 28.0,
    elderlyTotal: 35.9,
    graduate: 9.5,
    higherEd: 52.0,
    kmtLean: 41.8,
    dppLean: 49.2,
    tppLean: 7.8,
    undecided: 16.0,
    summary: '港都綠營本命盤深厚！大專以上52%，左營楠梓科技半導體園區帶來部分高學歷年輕非綠選票，鳳山三民傳統綠盤穩固。'
  },
  HSC: {
    youthTotal: 33.3,
    elderlyTotal: 30.2,
    graduate: 21.8,
    higherEd: 71.3,
    kmtLean: 32.5,
    dppLean: 31.5,
    tppLean: 34.5,
    undecided: 22.0,
    summary: '全台學歷與青年之冠！碩博士逾21.8%，大專以上逾71%，白色力量與非典型政治選民比例冠絕全島，自主意識極高。'
  },
  HSH: {
    youthTotal: 31.8,
    elderlyTotal: 31.5,
    graduate: 16.5,
    higherEd: 61.7,
    kmtLean: 54.2,
    dppLean: 38.6,
    tppLean: 11.2,
    undecided: 15.5,
    summary: '高所得科技新貴與客家傳統雙核心！竹北高學歷年輕化推升大專比例至61.7%，但傳統鄉鎮泛藍組織基石極度牢固。'
  },
  KEE: {
    youthTotal: 27.2,
    elderlyTotal: 37.2,
    graduate: 8.5,
    higherEd: 49.5,
    kmtLean: 46.8,
    dppLean: 44.5,
    tppLean: 8.5,
    undecided: 17.5,
    summary: '港口山城高齡化顯著！60歲以上達37.2%，通勤北北基族群具有較高教育與政治流動性，藍綠差距極窄。'
  },
  ILA: {
    youthTotal: 26.5,
    elderlyTotal: 38.2,
    graduate: 8.2,
    higherEd: 46.5,
    kmtLean: 43.1,
    dppLean: 44.2,
    tppLean: 9.2,
    undecided: 19.5,
    summary: '民主聖地超高齡化！長者達38.2%，農工基層與外流青年返鄉意向直接主宰勝負，游離選民近兩成。'
  },
  MAL: {
    youthTotal: 26.0,
    elderlyTotal: 39.5,
    graduate: 7.8,
    higherEd: 42.5,
    kmtLean: 57.5,
    dppLean: 34.2,
    tppLean: 7.5,
    undecided: 14.5,
    summary: '客家傳統藍營大堡壘！長者佔比39.5%，高中職與基層勞動人口佔比高，鍾東錦跨黨派地方派系實力穩固。'
  },
  CWH: {
    youthTotal: 27.5,
    elderlyTotal: 37.5,
    graduate: 8.5,
    higherEd: 44.5,
    kmtLean: 43.6,
    dppLean: 44.5,
    tppLean: 7.8,
    undecided: 20.2,
    summary: '農業傳產第一大縣！長者近38%，傳產五金與農村結構使傳統人脈網絡具決定性，游離選民突破20%。'
  },
  NTO: {
    youthTotal: 24.5,
    elderlyTotal: 41.5,
    graduate: 7.2,
    higherEd: 40.5,
    kmtLean: 56.8,
    dppLean: 35.2,
    tppLean: 6.8,
    undecided: 15.5,
    summary: '內陸高齡化指標縣！60歲以上長者高達41.5%，軍公教與農業觀光生計高度依賴泛藍執政網絡，許淑華深根盤固。'
  },
  YUN: {
    youthTotal: 25.0,
    elderlyTotal: 41.8,
    graduate: 6.8,
    higherEd: 39.5,
    kmtLean: 46.2,
    dppLean: 44.8,
    tppLean: 6.5,
    undecided: 18.5,
    summary: '農業大縣長輩比重破41.8%！大專學歷佔39.5%，農漁會系統與宗親組織力壓空戰，青年返鄉投票率成關鍵。'
  },
  CYI: {
    youthTotal: 27.8,
    elderlyTotal: 36.8,
    graduate: 10.2,
    higherEd: 53.5,
    kmtLean: 38.5,
    dppLean: 42.2,
    tppLean: 22.5,
    undecided: 17.5,
    summary: '省轄文教工商樞紐！大專以上53.5%，具備民主聖地自主性，民眾黨張啓楷投入激發青年與中間選民高度關注。'
  },
  CHY: {
    youthTotal: 23.5,
    elderlyTotal: 43.5,
    graduate: 6.5,
    higherEd: 38.0,
    kmtLean: 33.5,
    dppLean: 58.5,
    tppLean: 6.2,
    undecided: 15.8,
    summary: '全島超高齡第一線！60歲以上長者達43.5%，綠營國嘉隊基層紮根深遠，農工大縣轉型獲在地選民高度信任。'
  },
  PIN: {
    youthTotal: 25.5,
    elderlyTotal: 40.5,
    graduate: 7.5,
    higherEd: 42.5,
    kmtLean: 44.5,
    dppLean: 48.2,
    tppLean: 6.5,
    undecided: 17.5,
    summary: '南境半島長青結構！長者佔40.5%，大專以上42.5%，周春米基層長照政績與蘇清泉醫療體系正面肉搏。'
  },
  HUA: {
    youthTotal: 26.0,
    elderlyTotal: 38.5,
    graduate: 8.5,
    higherEd: 43.5,
    kmtLean: 52.5,
    dppLean: 31.5,
    tppLean: 8.5,
    undecided: 15.0,
    summary: '東部後山藍營本陣！長者佔38.5%，花東快速公路等交通議題主導選票，泛藍多組人馬競逐但板塊仍以藍營為主。'
  },
  TTT: {
    youthTotal: 25.5,
    elderlyTotal: 39.5,
    graduate: 8.0,
    higherEd: 41.5,
    kmtLean: 48.6,
    dppLean: 43.2,
    tppLean: 6.5,
    undecided: 16.5,
    summary: '多元族群與原鄉大縣！60歲以上39.5%，原民部落與台東市區藍營支持穩定，民進黨陳瑩具備原鄉個人號召力。'
  },
  PEN: {
    youthTotal: 25.0,
    elderlyTotal: 39.8,
    graduate: 7.8,
    higherEd: 43.0,
    kmtLean: 43.5,
    dppLean: 45.8,
    tppLean: 7.5,
    undecided: 20.5,
    summary: '海島候鳥型選民結構！常住人口中高齡佔比高達39.8%，長者照護與返鄉交通津貼為藍綠角力焦點。'
  },
  KIN: {
    youthTotal: 26.5,
    elderlyTotal: 38.0,
    graduate: 9.0,
    higherEd: 42.5,
    kmtLean: 57.2,
    dppLean: 22.5,
    tppLean: 14.5,
    undecided: 16.0,
    summary: '離島戰略前線！宗親政治為核心，大專以上42.5%，兩岸和平紅利與小三通觀光議題居選戰主軸。'
  },
  LIE: {
    youthTotal: 28.5,
    elderlyTotal: 34.5,
    graduate: 9.8,
    higherEd: 45.5,
    kmtLean: 61.5,
    dppLean: 18.5,
    tppLean: 10.5,
    undecided: 11.5,
    summary: '馬祖軍民深藍核心！公職與在地常住人口為主，大專學歷佔45.5%，泛藍支持度突破六成。'
  }
};

/**
 * 依據縣市特徵計算完整選民結構雷達圖數據（年齡層、教育程度、政黨政治傾向）
 */
export function getCountyVoterDemographicProfile(
  countyId: string,
  countyName: string,
  kmtPoll?: number,
  dppPoll?: number,
  tppPoll?: number,
  undecided?: number
): VoterDemographicProfile {
  const seed = COUNTY_SEEDS[countyId] || {
    youthTotal: 28.0,
    elderlyTotal: 36.0,
    graduate: 9.5,
    higherEd: 52.0,
    kmtLean: kmtPoll || 45.0,
    dppLean: dppPoll || 42.0,
    tppLean: tppPoll || 8.0,
    undecided: undecided || 18.0,
    summary: `${countyName}選民結構呈現台灣典型成熟社會特徵，高齡化趨勢顯著，中間選民動向將左右最終勝負。`
  };

  const finalKmt = kmtPoll ?? seed.kmtLean;
  const finalDpp = dppPoll ?? seed.dppLean;
  const finalTpp = tppPoll ?? seed.tppLean;
  const finalUndecided = undecided ?? seed.undecided;

  // 計算年齡分佈
  const youth = seed.youthTotal;
  const elderly = seed.elderlyTotal;
  const middle = Math.max(25, 100 - youth - elderly);
  const age20_29 = Number((youth * 0.45).toFixed(1));
  const age30_39 = Number((youth * 0.55).toFixed(1));
  const age40_49 = Number((middle * 0.51).toFixed(1));
  const age50_59 = Number((middle * 0.49).toFixed(1));
  const age60_plus = Number(elderly.toFixed(1));

  // 計算教育程度
  const graduate = seed.graduate;
  const higherEd = seed.higherEd;
  const collegeUniversity = Number((higherEd - graduate).toFixed(1));
  const remainingEd = 100 - higherEd;
  const seniorHigh = Number((remainingEd * 0.65).toFixed(1));
  const juniorHighAndBelow = Number((remainingEd * 0.35).toFixed(1));

  // 1. 綜合全方位雷達指標 (8維度)
  const comprehensiveRadar: RadarDimensionMetric[] = [
    {
      dimension: '青年選民(20-39歲)',
      countyValue: youth,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.youthTotal,
      fullMark: 50,
      unit: '%',
      description: '20至39歲年輕選民比例'
    },
    {
      dimension: '銀髮長者(60歲+)',
      countyValue: elderly,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.elderlyTotal,
      fullMark: 50,
      unit: '%',
      description: '60歲以上高齡選民比例'
    },
    {
      dimension: '大專高等教育',
      countyValue: higherEd,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.education.higherEdTotal,
      fullMark: 80,
      unit: '%',
      description: '大專院校及以上學歷佔比'
    },
    {
      dimension: '碩博研究高學歷',
      countyValue: graduate,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.education.graduate,
      fullMark: 25,
      unit: '%',
      description: '碩士及博士學位人口比例'
    },
    {
      dimension: '泛藍政黨傾向',
      countyValue: finalKmt,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.kmtLean,
      fullMark: 70,
      unit: '%',
      description: '泛藍陣營支持意向'
    },
    {
      dimension: '泛綠政黨傾向',
      countyValue: finalDpp,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.dppLean,
      fullMark: 70,
      unit: '%',
      description: '泛綠陣營支持意向'
    },
    {
      dimension: '第三勢力/白營',
      countyValue: finalTpp,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.tppLean,
      fullMark: 40,
      unit: '%',
      description: '民眾黨及新興第三勢力支持度'
    },
    {
      dimension: '中間游離觀望',
      countyValue: finalUndecided,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.independentNeutral,
      fullMark: 30,
      unit: '%',
      description: '未表態及關鍵搖擺選民比例'
    }
  ];

  // 2. 年齡結構雷達 (5級距)
  const ageRadar: RadarDimensionMetric[] = [
    {
      dimension: '20-29歲首投青年',
      countyValue: age20_29,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.age20_29,
      fullMark: 25,
      unit: '%'
    },
    {
      dimension: '30-39歲青壯族群',
      countyValue: age30_39,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.age30_39,
      fullMark: 25,
      unit: '%'
    },
    {
      dimension: '40-49歲中生骨幹',
      countyValue: age40_49,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.age40_49,
      fullMark: 25,
      unit: '%'
    },
    {
      dimension: '50-59歲熟齡世代',
      countyValue: age50_59,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.age50_59,
      fullMark: 25,
      unit: '%'
    },
    {
      dimension: '60歲以上長者',
      countyValue: age60_plus,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.age.age60_plus,
      fullMark: 50,
      unit: '%'
    }
  ];

  // 3. 教育程度雷達 (4級距)
  const educationRadar: RadarDimensionMetric[] = [
    {
      dimension: '碩博士及以上',
      countyValue: graduate,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.education.graduate,
      fullMark: 25,
      unit: '%'
    },
    {
      dimension: '大學及大專',
      countyValue: collegeUniversity,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.education.collegeUniversity,
      fullMark: 60,
      unit: '%'
    },
    {
      dimension: '高中職學歷',
      countyValue: seniorHigh,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.education.seniorHigh,
      fullMark: 45,
      unit: '%'
    },
    {
      dimension: '國中及以下',
      countyValue: juniorHighAndBelow,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.education.juniorHighAndBelow,
      fullMark: 30,
      unit: '%'
    }
  ];

  // 4. 政治傾向雷達 (4指標)
  const partyRadar: RadarDimensionMetric[] = [
    {
      dimension: '泛藍陣營支持',
      countyValue: finalKmt,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.kmtLean,
      fullMark: 70,
      unit: '%'
    },
    {
      dimension: '泛綠陣營支持',
      countyValue: finalDpp,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.dppLean,
      fullMark: 70,
      unit: '%'
    },
    {
      dimension: '第三勢力/白營',
      countyValue: finalTpp,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.tppLean,
      fullMark: 40,
      unit: '%'
    },
    {
      dimension: '中立未表態',
      countyValue: finalUndecided,
      nationalAvg: NATIONAL_DEMOGRAPHIC_BENCHMARKS.partyLeaning.independentNeutral,
      fullMark: 30,
      unit: '%'
    }
  ];

  return {
    countyId,
    countyName,
    age: {
      age20_29,
      age30_39,
      age40_49,
      age50_59,
      age60_plus,
      youthTotal: youth,
      middleTotal: middle,
      elderlyTotal: elderly
    },
    education: {
      graduate,
      collegeUniversity,
      higherEdTotal: higherEd,
      seniorHigh,
      juniorHighAndBelow
    },
    partyLeaning: {
      kmtLean: finalKmt,
      dppLean: finalDpp,
      tppLean: finalTpp,
      independentNeutral: finalUndecided
    },
    comprehensiveRadar,
    ageRadar,
    educationRadar,
    partyRadar,
    tacticalDemographicSummary: seed.summary
  };
}

