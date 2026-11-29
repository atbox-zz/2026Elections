export interface PartySocialBuzz {
  partyId: 'DPP' | 'KMT' | 'TPP' | 'IND';
  partyName: string;
  shortName: string;
  color: string;
  
  // Overall Engagement & Momentum
  totalBuzzIndex: number; // 萬次/週聲量指數 (e.g. 94.2)
  weeklyGrowthRate: number; // 週漲幅百分比 (e.g. +23.6%)
  sentimentRatio: number; // 正負情緒好感度比 P/N 比 (e.g. 1.34)
  positivePct: number; // 正面好感 %
  neutralPct: number; // 中立討論 %
  negativePct: number; // 負面攻防 %
  
  // Platform Breakdown (萬次聲量)
  platforms: {
    facebook: number;
    threads: number;
    youtube: number;
    instagram: number;
    line: number;
  };

  // Air War Focus & Key Viral Topics
  primaryWarRoomStrategy: string;
  topHashtags: string[];
  viralTopic: string;
  targetVoterSegment: string;
}

export interface PlatformAirWarShare {
  platform: string;
  platformKey: 'threads' | 'facebook' | 'youtube' | 'instagram' | 'line';
  icon: string;
  description: string;
  totalVolume: number; // 萬次
  growthRate: number; // %
  DPP: number; // 萬次
  KMT: number; // 萬次
  TPP: number; // 萬次
  IND: number; // 萬次
}

export const PARTY_SOCIAL_BUZZ_DATA: PartySocialBuzz[] = [
  {
    partyId: 'DPP',
    partyName: '民主進步黨',
    shortName: '民進黨 (綠營)',
    color: '#16a34a',
    totalBuzzIndex: 94.2,
    weeklyGrowthRate: 23.6,
    sentimentRatio: 1.34,
    positivePct: 44,
    neutralPct: 23,
    negativePct: 33,
    platforms: {
      threads: 34.6,
      facebook: 28.5,
      youtube: 14.8,
      instagram: 11.2,
      line: 5.1
    },
    primaryWarRoomStrategy: '串聯 Threads 與 IG 青年新論述，主打首都防衛韌性與軌道建設政績，防禦中央執政檢驗。',
    topHashtags: ['#守護台灣', '#首都願景', '#青年返鄉', '#生活圈捷運'],
    viralTopic: '雙北都會生活圈月票再擴大與科技園區創生圖卡',
    targetVoterSegment: '20-39歲都會青年、高學歷中間選民、南台灣基本盤'
  },
  {
    partyId: 'KMT',
    partyName: '中國國民黨',
    shortName: '國民黨 (藍營)',
    color: '#2563eb',
    totalBuzzIndex: 88.5,
    weeklyGrowthRate: 18.4,
    sentimentRatio: 1.28,
    positivePct: 42,
    neutralPct: 25,
    negativePct: 33,
    platforms: {
      threads: 13.5,
      facebook: 36.2,
      youtube: 19.4,
      instagram: 6.8,
      line: 12.6
    },
    primaryWarRoomStrategy: '發揮北北桃中連線執政實績，透過 FB 政策長文與 LINE 社群組織動員，固守四都並力拚跨濁水溪。',
    topHashtags: ['#實幹市長', '#大巨蛋經濟', '#捷運環狀線', '#銀髮福利加碼'],
    viralTopic: '台北大巨蛋國際級演唱會與新北捷運三環六線貫通紀錄片',
    targetVoterSegment: '45歲以上穩定選民、退休公教軍眷、地方基層社團與產業界'
  },
  {
    partyId: 'TPP',
    partyName: '台灣民眾黨',
    shortName: '民眾黨 (白營)',
    color: '#0d9488',
    totalBuzzIndex: 67.8,
    weeklyGrowthRate: 31.2,
    sentimentRatio: 1.15,
    positivePct: 38,
    neutralPct: 29,
    negativePct: 33,
    platforms: {
      threads: 21.4,
      facebook: 12.8,
      youtube: 21.6,
      instagram: 8.5,
      line: 3.5
    },
    primaryWarRoomStrategy: '鎖定 YouTube Shorts 與影音直球對決，緊扣居住正義與科技智慧治理，在新竹與都會區全力發動游擊戰。',
    topHashtags: ['#科技治市', '#居住正義', '#直球對決', '#打破傳統藩籬'],
    viralTopic: '竹科青年居住正義政策法案推動短影音突破280萬次觀看',
    targetVoterSegment: '20-34歲理工科技青年、不滿藍綠之自主中間選民'
  },
  {
    partyId: 'IND',
    partyName: '無黨籍／其他',
    shortName: '無黨籍與其他',
    color: '#64748b',
    totalBuzzIndex: 32.4,
    weeklyGrowthRate: 14.5,
    sentimentRatio: 1.08,
    positivePct: 35,
    neutralPct: 32,
    negativePct: 33,
    platforms: {
      threads: 5.2,
      facebook: 13.4,
      youtube: 4.8,
      instagram: 3.2,
      line: 5.8
    },
    primaryWarRoomStrategy: '紮根在地非典型政治生活圈，透過地方社區 FB 社團與里民 LINE 群發聲，主打無黨超脫政黨色彩。',
    topHashtags: ['#超越藍綠', '#在地發聲', '#市場改建', '#為鄉親做實事'],
    viralTopic: '在地老舊公有市場人本改建與偏鄉巡迴長照醫療車案',
    targetVoterSegment: '傳統地方派系游移選票、非政黨傾向之基層常民'
  }
];

export const PLATFORM_AIRWAR_DATA: PlatformAirWarShare[] = [
  {
    platform: 'Threads 串文論壇',
    platformKey: 'threads',
    icon: 'MessageCircle',
    description: '青年論述激辯主戰場，高互動率、文字短訊快速穿透',
    totalVolume: 74.7,
    growthRate: 38.5,
    DPP: 34.6,
    TPP: 21.4,
    KMT: 13.5,
    IND: 5.2
  },
  {
    platform: 'Facebook 臉書粉專',
    platformKey: 'facebook',
    icon: 'Share2',
    description: '全齡社群政策發表主力，長文論述與官方政策圖卡',
    totalVolume: 90.9,
    growthRate: 12.2,
    KMT: 36.2,
    DPP: 28.5,
    IND: 13.4,
    TPP: 12.8
  },
  {
    platform: 'YouTube / Shorts',
    platformKey: 'youtube',
    icon: 'Radio',
    description: '長影音深度專訪與 Shorts 短片傳播，穿透未表態選民',
    totalVolume: 60.6,
    growthRate: 27.8,
    TPP: 21.6,
    KMT: 19.4,
    DPP: 14.8,
    IND: 4.8
  },
  {
    platform: 'Instagram 視覺圖卡',
    platformKey: 'instagram',
    icon: 'Sparkles',
    description: '年輕女性與視覺審美導向，候選人日常幕後與人設經營',
    totalVolume: 29.7,
    growthRate: 19.4,
    DPP: 11.2,
    TPP: 8.5,
    KMT: 6.8,
    IND: 3.2
  },
  {
    platform: 'LINE 封閉社群',
    platformKey: 'line',
    icon: 'Smartphone',
    description: '熟齡動員與里鄰長催票轉傳，基層組織空陸結合關鍵樞紐',
    totalVolume: 27.0,
    growthRate: 15.6,
    KMT: 12.6,
    IND: 5.8,
    DPP: 5.1,
    TPP: 3.5
  }
];
