import { Candidate, CecLiveSnapshot, CountyElectionData, SimulationParams } from '../types/election';

export const INITIAL_COUNTIES: CountyElectionData[] = [
  // === 六都直轄市 ===
  {
    id: 'TPE',
    name: '台北市',
    englishName: 'Taipei City',
    category: '直轄市',
    isMetro: true,
    eligibleVoters: 2045000,
    expectedTurnout: 67.2,
    stationsTotal: 1756,
    stationsReported: 0,
    status: 'lean_kmt',
    ratingLabel: '藍營審慎樂觀',
    undecidedRatio: 16.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '蔣萬安',
    pollMargin: 17.8,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '蔣萬安',
      marginPercent: 10.3
    },
    keyBattlegroundReason: '首都市長連任保衛戰，士林北投與文山大安基本盤南北抗衡。',
    tacticalNotes: '蔣萬安具現任市政與首都市長形象優勢，最新綜合民調達53.6%，大安、文山、松山防線穩固；民進黨由沈伯洋領軍主攻防衛韌性與首都新政，在士林、大同衝高綠營基本盤；民眾黨在此役未提名，柯系青年票大多轉為觀望或流向蔣萬安。另有多位多元小黨參選人登記角逐。',
    candidates: [
      {
        id: 'tpe_1',
        name: '郭璽',
        party: 'IND',
        number: 1,
        incumbent: false,
        pollSupport: 2.1,
        projectedMin: 1.0,
        projectedMax: 3.2,
        winProbability: 0,
        baseVotes: 28000,
        turnoutSensitivity: 0.1,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tpe_2',
        name: '林志成',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 1.4,
        projectedMin: 0.6,
        projectedMax: 2.2,
        winProbability: 0,
        baseVotes: 18000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tpe_3',
        name: '沈伯洋',
        party: 'DPP',
        number: 3,
        incumbent: false,
        pollSupport: 35.8,
        projectedMin: 34.5,
        projectedMax: 39.5,
        winProbability: 16,
        baseVotes: 495000,
        turnoutSensitivity: 0.25,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tpe_4',
        name: '蕭文乾',
        party: 'IND',
        number: 4,
        incumbent: false,
        pollSupport: 1.1,
        projectedMin: 0.4,
        projectedMax: 1.8,
        winProbability: 0,
        baseVotes: 15000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tpe_5',
        name: '蔣萬安',
        party: 'KMT',
        number: 5,
        incumbent: true,
        pollSupport: 53.6,
        projectedMin: 51.5,
        projectedMax: 56.5,
        winProbability: 84,
        baseVotes: 685000,
        turnoutSensitivity: -0.08,
        consolidationSensitivity: 0.2,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'tpe_6',
        name: '唐新民',
        party: 'IND',
        number: 6,
        incumbent: false,
        pollSupport: 0.8,
        projectedMin: 0.2,
        projectedMax: 1.5,
        winProbability: 0,
        baseVotes: 10000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '大安區', reportedRate: 0, totalVoters: 235000, leadingParty: 'KMT', leadCandidate: '蔣萬安', marginVotes: 18200, historicalDominance: '藍軍傳統鐵票核心' },
      { name: '士林區', reportedRate: 0, totalVoters: 220000, leadingParty: 'DPP', leadCandidate: '沈伯洋', marginVotes: 3800, historicalDominance: '綠營優勢重鎮' },
      { name: '內湖區', reportedRate: 0, totalVoters: 231000, leadingParty: 'KMT', leadCandidate: '蔣萬安', marginVotes: 10500, historicalDominance: '科技中間選民聚集' },
      { name: '文山區', reportedRate: 0, totalVoters: 215000, leadingParty: 'KMT', leadCandidate: '蔣萬安', marginVotes: 24200, historicalDominance: '軍公教深藍基本盤' },
      { name: '北投區', reportedRate: 0, totalVoters: 202000, leadingParty: 'DPP', leadCandidate: '沈伯洋', marginVotes: 2900, historicalDominance: '綠營傳統票倉' },
      { name: '信義區', reportedRate: 0, totalVoters: 178000, leadingParty: 'KMT', leadCandidate: '蔣萬安', marginVotes: 11800, historicalDominance: '藍營優勢區' },
      { name: '中山區', reportedRate: 0, totalVoters: 180000, leadingParty: 'KMT', leadCandidate: '蔣萬安', marginVotes: 5200, historicalDominance: '藍綠搖擺都會區' },
      { name: '大同區', reportedRate: 0, totalVoters: 104000, leadingParty: 'DPP', leadCandidate: '沈伯洋', marginVotes: 9200, historicalDominance: '深綠民主發祥地' }
    ]
  },
  {
    id: 'NTP',
    name: '新北市',
    englishName: 'New Taipei City',
    category: '直轄市',
    isMetro: true,
    eligibleVoters: 3350000,
    expectedTurnout: 65.5,
    stationsTotal: 2680,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 21.4,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '蘇巧慧',
    pollMargin: 0.8,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '侯友宜',
      marginPercent: 23.6
    },
    keyBattlegroundReason: '全台最大票倉！侯友宜任滿交棒，藍白整合共推李四川對決綠營蘇巧慧。',
    tacticalNotes: '新北為2026全台戰情最白熱化樞紐。民進黨蘇巧慧掌握三重新莊板橋等綠營大本營與年輕女性選民支持（民調43.6%）；國民黨李四川獲藍白共同推薦，具備強大工務行政實績與跨黨派肯定（42.8%）；無黨籍蘇輝湟亦投入競逐。雙方在誤差範圍內激烈拉鋸。',
    candidates: [
      {
        id: 'ntp_1',
        name: '蘇巧慧',
        party: 'DPP',
        number: 1,
        incumbent: false,
        pollSupport: 43.6,
        projectedMin: 43.5,
        projectedMax: 48.5,
        winProbability: 51,
        baseVotes: 985000,
        turnoutSensitivity: 0.18,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'ntp_2',
        name: '蘇輝湟',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 2.2,
        projectedMin: 1.2,
        projectedMax: 3.2,
        winProbability: 0,
        baseVotes: 45000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'ntp_3',
        name: '李四川',
        party: 'KMT',
        number: 3,
        incumbent: false,
        pollSupport: 42.8,
        projectedMin: 42.5,
        projectedMax: 47.8,
        winProbability: 49,
        baseVotes: 968000,
        turnoutSensitivity: -0.12,
        consolidationSensitivity: 0.24,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '板橋區', reportedRate: 0, totalVoters: 450000, leadingParty: 'DPP', leadCandidate: '蘇巧慧', marginVotes: 6800, historicalDominance: '全台最大區、藍綠兵家必爭' },
      { name: '中和區', reportedRate: 0, totalVoters: 345000, leadingParty: 'KMT', leadCandidate: '李四川', marginVotes: 15600, historicalDominance: '眷村深藍陸軍重鎮' },
      { name: '新莊區', reportedRate: 0, totalVoters: 340000, leadingParty: 'DPP', leadCandidate: '蘇巧慧', marginVotes: 13200, historicalDominance: '綠營扎根優勢區' },
      { name: '三重區', reportedRate: 0, totalVoters: 320000, leadingParty: 'DPP', leadCandidate: '蘇巧慧', marginVotes: 22800, historicalDominance: '綠營最大民主聖地' },
      { name: '新店區', reportedRate: 0, totalVoters: 260000, leadingParty: 'KMT', leadCandidate: '李四川', marginVotes: 33500, historicalDominance: '深藍大票倉' },
      { name: '土城區', reportedRate: 0, totalVoters: 195000, leadingParty: 'DPP', leadCandidate: '蘇巧慧', marginVotes: 5800, historicalDominance: '綠營立法委員選區' },
      { name: '永和區', reportedRate: 0, totalVoters: 180000, leadingParty: 'KMT', leadCandidate: '李四川', marginVotes: 25200, historicalDominance: '全台人口密度最高深藍區' },
      { name: '樹林區', reportedRate: 0, totalVoters: 150000, leadingParty: 'DPP', leadCandidate: '蘇巧慧', marginVotes: 16500, historicalDominance: '蘇巧慧大本營' }
    ]
  },
  {
    id: 'TAO',
    name: '桃園市',
    englishName: 'Taoyuan City',
    category: '直轄市',
    isMetro: true,
    eligibleVoters: 1820000,
    expectedTurnout: 63.8,
    stationsTotal: 1420,
    stationsReported: 0,
    status: 'lean_kmt',
    ratingLabel: '藍營審慎樂觀',
    undecidedRatio: 17.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '張善政',
    pollMargin: 12.6,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '張善政',
      marginPercent: 12.8
    },
    keyBattlegroundReason: '科技與移居人口激增，南桃客家庄穩健防線 vs 北桃閩南都會交鋒。',
    tacticalNotes: '張善政執政滿意度維持高檔，南桃客家庄（中壢、平鎮、楊梅）組織盤堅固；民進黨由黃世杰迎戰，主攻航空城產專區進度與青埔科技移居新世代，但南桃差距仍由藍營掌握優勢。',
    candidates: [
      {
        id: 'tao_1',
        name: '黃世杰',
        party: 'DPP',
        number: 1,
        incumbent: false,
        pollSupport: 38.6,
        projectedMin: 38.0,
        projectedMax: 43.0,
        winProbability: 22,
        baseVotes: 485000,
        turnoutSensitivity: 0.2,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tao_2',
        name: '張善政',
        party: 'KMT',
        number: 2,
        incumbent: true,
        pollSupport: 51.2,
        projectedMin: 50.0,
        projectedMax: 55.5,
        winProbability: 78,
        baseVotes: 645000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      }
    ],
    townships: [
      { name: '桃園區', reportedRate: 0, totalVoters: 360000, leadingParty: 'KMT', leadCandidate: '張善政', marginVotes: 14500, historicalDominance: '北桃核心都會' },
      { name: '中壢區', reportedRate: 0, totalVoters: 345000, leadingParty: 'KMT', leadCandidate: '張善政', marginVotes: 29000, historicalDominance: '南桃最大藍營堡壘' },
      { name: '平鎮區', reportedRate: 0, totalVoters: 185000, leadingParty: 'KMT', leadCandidate: '張善政', marginVotes: 17200, historicalDominance: '客家藍軍重鎮' },
      { name: '八德區', reportedRate: 0, totalVoters: 170000, leadingParty: 'KMT', leadCandidate: '張善政', marginVotes: 11500, historicalDominance: '眷村密集區' },
      { name: '蘆竹區', reportedRate: 0, totalVoters: 135000, leadingParty: 'DPP', leadCandidate: '黃世杰', marginVotes: 3200, historicalDominance: '綠營優勢區' },
      { name: '楊梅區', reportedRate: 0, totalVoters: 145000, leadingParty: 'KMT', leadCandidate: '張善政', marginVotes: 13500, historicalDominance: '南桃客家鐵票' }
    ]
  },
  {
    id: 'TXG',
    name: '台中市',
    englishName: 'Taichung City',
    category: '直轄市',
    isMetro: true,
    eligibleVoters: 2310000,
    expectedTurnout: 66.8,
    stationsTotal: 1890,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 18.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '江啟臣',
    pollMargin: 2.7,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '盧秀燕',
      marginPercent: 19.8
    },
    keyBattlegroundReason: '盧秀燕任滿交棒，立法院副院長江啟臣對決綠營資深戰將何欣純。',
    tacticalNotes: '台中市為搖擺中樞。盧秀燕市長滿意度高但即將卸任，國民黨由江啟臣掛帥接棒（民調46.2%）；民進黨何欣純在大里太平原縣區實力深厚，獲泛綠全面集結（43.5%）；司法正義黨洪麗華亦登記參選。雙方差距僅2.7%，都會青年族群的投票率將主導勝負。',
    candidates: [
      {
        id: 'txg_1',
        name: '何欣純',
        party: 'DPP',
        number: 1,
        incumbent: false,
        pollSupport: 43.5,
        projectedMin: 43.5,
        projectedMax: 48.5,
        winProbability: 44,
        baseVotes: 720000,
        turnoutSensitivity: 0.18,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'txg_2',
        name: '洪麗華',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 1.8,
        projectedMin: 1.0,
        projectedMax: 2.8,
        winProbability: 0,
        baseVotes: 28000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'txg_3',
        name: '江啟臣',
        party: 'KMT',
        number: 3,
        incumbent: false,
        pollSupport: 46.2,
        projectedMin: 46.0,
        projectedMax: 51.0,
        winProbability: 56,
        baseVotes: 765000,
        turnoutSensitivity: -0.08,
        consolidationSensitivity: 0.22,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      }
    ],
    townships: [
      { name: '北屯區', reportedRate: 0, totalVoters: 250000, leadingParty: 'KMT', leadCandidate: '江啟臣', marginVotes: 12800, historicalDominance: '盧秀燕本命起家區' },
      { name: '西屯區', reportedRate: 0, totalVoters: 190000, leadingParty: 'KMT', leadCandidate: '江啟臣', marginVotes: 9100, historicalDominance: '七期都會藍營優勢' },
      { name: '大里區', reportedRate: 0, totalVoters: 175000, leadingParty: 'DPP', leadCandidate: '何欣純', marginVotes: 16800, historicalDominance: '何欣純深耕無敵票倉' },
      { name: '太平區', reportedRate: 0, totalVoters: 160000, leadingParty: 'DPP', leadCandidate: '何欣純', marginVotes: 10500, historicalDominance: '綠營優勢區' },
      { name: '豐原區', reportedRate: 0, totalVoters: 135000, leadingParty: 'KMT', leadCandidate: '江啟臣', marginVotes: 19200, historicalDominance: '江啟臣立委本營山城樞紐' },
      { name: '沙鹿區', reportedRate: 0, totalVoters: 82000, leadingParty: 'KMT', leadCandidate: '江啟臣', marginVotes: 3500, historicalDominance: '海線黑派大本營' }
    ]
  },
  {
    id: 'TNN',
    name: '台南市',
    englishName: 'Tainan City',
    category: '直轄市',
    isMetro: true,
    eligibleVoters: 1560000,
    expectedTurnout: 64.2,
    stationsTotal: 1540,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 17.2,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '陳亭妃',
    pollMargin: 7.1,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'DPP',
      winnerName: '黃偉哲',
      marginPercent: 5.1
    },
    keyBattlegroundReason: '綠營長期執政本命區！陳亭妃基層組織 vs 謝龍介深耕再戰。',
    tacticalNotes: '台南被視為綠營本命區，民進黨陳亭妃具雄厚在地基層組織盤，在安南、北區與原縣區農漁會體系全面動員（民調48.6%）；謝龍介深耕多年善於議題攻防，獲得原南市眷村與都會深藍力挺（41.5%）；另有葉人文、蕭燐洪登記參選。',
    candidates: [
      {
        id: 'tnn_1',
        name: '葉人文',
        party: 'IND',
        number: 1,
        incumbent: false,
        pollSupport: 1.1,
        projectedMin: 0.5,
        projectedMax: 2.0,
        winProbability: 0,
        baseVotes: 15000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tnn_2',
        name: '謝龍介',
        party: 'KMT',
        number: 2,
        incumbent: false,
        pollSupport: 41.5,
        projectedMin: 41.0,
        projectedMax: 45.5,
        winProbability: 32,
        baseVotes: 465000,
        turnoutSensitivity: -0.05,
        consolidationSensitivity: 0.18,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'tnn_3',
        name: '陳亭妃',
        party: 'DPP',
        number: 3,
        incumbent: false,
        pollSupport: 48.6,
        projectedMin: 49.0,
        projectedMax: 54.0,
        winProbability: 68,
        baseVotes: 535000,
        turnoutSensitivity: 0.12,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'tnn_4',
        name: '蕭燐洪',
        party: 'IND',
        number: 4,
        incumbent: false,
        pollSupport: 0.9,
        projectedMin: 0.4,
        projectedMax: 1.6,
        winProbability: 0,
        baseVotes: 12000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '永康區', reportedRate: 0, totalVoters: 195000, leadingParty: 'DPP', leadCandidate: '陳亭妃', marginVotes: 4800, historicalDominance: '台南第一大行政區、移居都會' },
      { name: '安南區', reportedRate: 0, totalVoters: 165000, leadingParty: 'DPP', leadCandidate: '陳亭妃', marginVotes: 21000, historicalDominance: '陳亭妃立委本命鐵票區' },
      { name: '東區', reportedRate: 0, totalVoters: 150000, leadingParty: 'KMT', leadCandidate: '謝龍介', marginVotes: 10500, historicalDominance: '文教眷村深藍優勢區' },
      { name: '北區', reportedRate: 0, totalVoters: 110000, leadingParty: 'DPP', leadCandidate: '陳亭妃', marginVotes: 9200, historicalDominance: '陳亭妃起家大本營' }
    ]
  },
  {
    id: 'KHH',
    name: '高雄市',
    englishName: 'Kaohsiung City',
    category: '直轄市',
    isMetro: true,
    eligibleVoters: 2300000,
    expectedTurnout: 63.5,
    stationsTotal: 2020,
    stationsReported: 0,
    status: 'lean_dpp',
    ratingLabel: '綠營審慎樂觀',
    undecidedRatio: 16.0,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '賴瑞隆',
    pollMargin: 7.4,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'DPP',
      winnerName: '陳其邁',
      marginPercent: 18.2
    },
    keyBattlegroundReason: '陳其邁八年執政交棒，柯志恩捲土重來對決民進黨立委賴瑞隆。',
    tacticalNotes: '民進黨在三民、鳳山、前鎮小港等原市區及大岡山大旗美擁有深厚綠營基本盤，賴瑞隆以49.2%民調領先；國民黨柯志恩在左營楠梓高科技進駐區展現強烈攻擊態勢（41.8%）；另有張靜、王肇民、洪方隆等多位參選人登記。',
    candidates: [
      {
        id: 'khh_1',
        name: '張靜',
        party: 'IND',
        number: 1,
        incumbent: false,
        pollSupport: 1.4,
        projectedMin: 0.8,
        projectedMax: 2.2,
        winProbability: 0,
        baseVotes: 22000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'khh_2',
        name: '王肇民',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 1.0,
        projectedMin: 0.5,
        projectedMax: 1.8,
        winProbability: 0,
        baseVotes: 16000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'khh_3',
        name: '柯志恩',
        party: 'KMT',
        number: 3,
        incumbent: false,
        pollSupport: 41.8,
        projectedMin: 41.5,
        projectedMax: 46.0,
        winProbability: 32,
        baseVotes: 660000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.18,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'khh_4',
        name: '洪方隆',
        party: 'IND',
        number: 4,
        incumbent: false,
        pollSupport: 0.8,
        projectedMin: 0.3,
        projectedMax: 1.5,
        winProbability: 0,
        baseVotes: 12000,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'khh_5',
        name: '賴瑞隆',
        party: 'DPP',
        number: 5,
        incumbent: false,
        pollSupport: 49.2,
        projectedMin: 49.5,
        projectedMax: 54.5,
        winProbability: 68,
        baseVotes: 805000,
        turnoutSensitivity: 0.15,
        consolidationSensitivity: -0.12,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      }
    ],
    townships: [
      { name: '鳳山區', reportedRate: 0, totalVoters: 300000, leadingParty: 'DPP', leadCandidate: '賴瑞隆', marginVotes: 25000, historicalDominance: '高雄人口最多、綠營勝選發動機' },
      { name: '三民區', reportedRate: 0, totalVoters: 280000, leadingParty: 'DPP', leadCandidate: '賴瑞隆', marginVotes: 27500, historicalDominance: '綠營最大傳統票倉' },
      { name: '左營區', reportedRate: 0, totalVoters: 165000, leadingParty: 'KMT', leadCandidate: '柯志恩', marginVotes: 14200, historicalDominance: '眷村海軍深藍大本營' },
      { name: '前鎮區', reportedRate: 0, totalVoters: 155000, leadingParty: 'DPP', leadCandidate: '賴瑞隆', marginVotes: 20500, historicalDominance: '賴瑞隆立委本陣' },
      { name: '楠梓區', reportedRate: 0, totalVoters: 160000, leadingParty: 'DPP', leadCandidate: '賴瑞隆', marginVotes: 5800, historicalDominance: '台積電新移居科技年輕區' }
    ]
  },

  // === 北部縣市 ===
  {
    id: 'KEE',
    name: '基隆市',
    englishName: 'Keelung City',
    category: '北部',
    isMetro: false,
    eligibleVoters: 310000,
    expectedTurnout: 61.2,
    stationsTotal: 285,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 17.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '謝國樑',
    pollMargin: 2.3,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '謝國樑',
      marginPercent: 12.8
    },
    keyBattlegroundReason: '罷免對決後的政治版圖重整，童子瑋議長對決謝國樑連任。',
    tacticalNotes: '基隆政治版圖重度極化。謝國樑在七堵、暖暖組織動員力保盤（民調46.8%）；民進黨籍議長童子瑋形象清新，在仁愛、安樂具備強大在地認同與突圍實力（44.5%）；魏造文以無黨籍登記。勝負差在2500票之內。',
    candidates: [
      {
        id: 'kee_1',
        name: '謝國樑',
        party: 'KMT',
        number: 1,
        incumbent: true,
        pollSupport: 46.8,
        projectedMin: 47.0,
        projectedMax: 52.0,
        winProbability: 55,
        baseVotes: 96000,
        turnoutSensitivity: -0.12,
        consolidationSensitivity: 0.18,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'kee_2',
        name: '童子瑋',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 44.5,
        projectedMin: 44.5,
        projectedMax: 49.5,
        winProbability: 45,
        baseVotes: 91000,
        turnoutSensitivity: 0.22,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'kee_3',
        name: '魏造文',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 1.5,
        projectedMin: 0.8,
        projectedMax: 2.5,
        winProbability: 0,
        baseVotes: 3200,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '安樂區', reportedRate: 0, totalVoters: 68000, leadingParty: 'KMT', leadCandidate: '謝國樑', marginVotes: 1400, historicalDominance: '基隆最大人口區' },
      { name: '仁愛區', reportedRate: 0, totalVoters: 36000, leadingParty: 'DPP', leadCandidate: '童子瑋', marginVotes: 2600, historicalDominance: '童子瑋議長大本營' }
    ]
  },
  {
    id: 'HSC',
    name: '新竹市',
    englishName: 'Hsinchu City',
    category: '北部',
    isMetro: false,
    eligibleVoters: 355000,
    expectedTurnout: 66.5,
    stationsTotal: 360,
    stationsReported: 0,
    status: 'tpp_contested',
    ratingLabel: '民眾黨爭霸/三強鼎立',
    undecidedRatio: 22.0,
    predictedWinnerParty: 'TPP',
    predictedWinnerName: '高虹安',
    pollMargin: 1.4,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'TPP',
      winnerName: '高虹安',
      marginPercent: 9.8
    },
    keyBattlegroundReason: '竹科重鎮，科技青年族群佔比最高，高虹安尋求連任 vs 莊競程 vs 何志勇。',
    tacticalNotes: '竹科青年高所得選民比例全台最高。現任市長高虹安以無黨籍與民眾黨友好身分登記爭取連任（民調38.2%）；民進黨推出莊競程主打科技產學與清廉市政（36.8%）；何志勇以無黨籍深耕文教青年選票（8.6%）。三方民調均在誤差範圍內，勝負在千票之間。',
    candidates: [
      {
        id: 'hsc_1',
        name: '高虹安',
        party: 'TPP',
        number: 1,
        incumbent: true,
        pollSupport: 38.2,
        projectedMin: 36.5,
        projectedMax: 41.5,
        winProbability: 48,
        baseVotes: 92000,
        turnoutSensitivity: 0.35,
        consolidationSensitivity: -0.22,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'hsc_2',
        name: '莊競程',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 36.8,
        projectedMin: 35.0,
        projectedMax: 40.0,
        winProbability: 42,
        baseVotes: 88000,
        turnoutSensitivity: 0.15,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'hsc_3',
        name: '何志勇',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 8.6,
        projectedMin: 6.5,
        projectedMax: 11.0,
        winProbability: 10,
        baseVotes: 21000,
        turnoutSensitivity: 0.25,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '東區', reportedRate: 0, totalVoters: 175000, leadingParty: 'TPP', leadCandidate: '高虹安', marginVotes: 4500, historicalDominance: '竹科新貴高所得票倉' },
      { name: '北區', reportedRate: 0, totalVoters: 125000, leadingParty: 'DPP', leadCandidate: '莊競程', marginVotes: 1800, historicalDominance: '舊城區與綠營基本盤' }
    ]
  },
  {
    id: 'HSH',
    name: '新竹縣',
    englishName: 'Hsinchu County',
    category: '北部',
    isMetro: false,
    eligibleVoters: 460000,
    expectedTurnout: 63.0,
    stationsTotal: 460,
    stationsReported: 0,
    status: 'safe_kmt',
    ratingLabel: '藍營穩定優勢',
    undecidedRatio: 15.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '徐欣瑩',
    pollMargin: 15.6,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '楊文科',
      marginPercent: 29.5
    },
    keyBattlegroundReason: '國民黨徐欣瑩整合客家宗親陸軍，竹北市長鄭朝方代表民進黨搶攻新移居都會區。',
    tacticalNotes: '國民黨客家宗親會與地方農會基層組織極其厚實，徐欣瑩民調達54.2%；民進黨由具備高施政滿意度的竹北市長鄭朝方代表出征（民調38.6%），在竹北與新豐強勢攻堅；另有朱定瑀登記參選。',
    candidates: [
      {
        id: 'hsh_1',
        name: '徐欣瑩',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 54.2,
        projectedMin: 53.5,
        projectedMax: 59.0,
        winProbability: 78,
        baseVotes: 182000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'hsh_2',
        name: '鄭朝方',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 38.6,
        projectedMin: 36.5,
        projectedMax: 42.0,
        winProbability: 22,
        baseVotes: 125000,
        turnoutSensitivity: 0.25,
        consolidationSensitivity: -0.12,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'hsh_3',
        name: '朱定瑀',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 2.1,
        projectedMin: 1.0,
        projectedMax: 3.2,
        winProbability: 0,
        baseVotes: 6800,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '竹北市', reportedRate: 0, totalVoters: 165000, leadingParty: 'DPP', leadCandidate: '鄭朝方', marginVotes: 4200, historicalDominance: '高科技新移民聚集、鄭朝方本命區' },
      { name: '竹東鎮', reportedRate: 0, totalVoters: 75000, leadingParty: 'KMT', leadCandidate: '徐欣瑩', marginVotes: 13500, historicalDominance: '客家傳統深藍重鎮' }
    ]
  },
  {
    id: 'ILA',
    name: '宜蘭縣',
    englishName: 'Yilan County',
    category: '北部',
    isMetro: false,
    eligibleVoters: 380000,
    expectedTurnout: 66.5,
    stationsTotal: 425,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 19.5,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '林國漳',
    pollMargin: 1.1,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '林姿妙',
      marginPercent: 9.8
    },
    keyBattlegroundReason: '民主聖地林姿妙任滿，民進黨林國漳對決國民黨吳宗憲與民眾黨陳琬惠。',
    tacticalNotes: '林姿妙執政八年屆滿，綠營誓言光復民主聖地。民進黨林國漳民調44.2%，國民黨吳宗憲43.1%，差距僅1.1%；民眾黨陳琬惠在宜蘭都會區搶攻年輕中間選票（7.8%）。羅東與宜蘭市的開票率將定乾坤。',
    candidates: [
      {
        id: 'ila_1',
        name: '吳宗憲',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 43.1,
        projectedMin: 44.0,
        projectedMax: 49.0,
        winProbability: 47,
        baseVotes: 121000,
        turnoutSensitivity: -0.12,
        consolidationSensitivity: 0.18,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'ila_2',
        name: '林國漳',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 44.2,
        projectedMin: 45.0,
        projectedMax: 50.0,
        winProbability: 51,
        baseVotes: 124000,
        turnoutSensitivity: 0.2,
        consolidationSensitivity: -0.12,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'ila_3',
        name: '陳琬惠',
        party: 'TPP',
        number: 3,
        incumbent: false,
        pollSupport: 7.8,
        projectedMin: 5.5,
        projectedMax: 10.0,
        winProbability: 2,
        baseVotes: 22000,
        turnoutSensitivity: 0.3,
        consolidationSensitivity: -0.2,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '宜蘭市', reportedRate: 0, totalVoters: 78000, leadingParty: 'DPP', leadCandidate: '林國漳', marginVotes: 3100, historicalDominance: '綠營優勢市區' },
      { name: '羅東鎮', reportedRate: 0, totalVoters: 55000, leadingParty: 'KMT', leadCandidate: '吳宗憲', marginVotes: 2800, historicalDominance: '商業重鎮與藍營傳統據點' }
    ]
  },

  // === 中部縣市 ===
  {
    id: 'MAL',
    name: '苗栗縣',
    englishName: 'Miaoli County',
    category: '中部',
    isMetro: false,
    eligibleVoters: 450000,
    expectedTurnout: 67.0,
    stationsTotal: 480,
    stationsReported: 0,
    status: 'safe_kmt',
    ratingLabel: '藍營穩定優勢',
    undecidedRatio: 14.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '鍾東錦',
    pollMargin: 23.3,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'IND',
      winnerName: '鍾東錦',
      marginPercent: 11.2
    },
    keyBattlegroundReason: '現任縣長鍾東錦整合泛藍派系優勢明顯，民進黨陳品安挑戰。',
    tacticalNotes: '現任縣長鍾東錦執政穩健，整合藍營正統與客家泛藍派系，民調達57.5%；民進黨陳品安深耕地方律師法律服務與海線選區（34.2%）。鍾東錦連任態勢極為明朗。',
    candidates: [
      {
        id: 'mal_1',
        name: '鍾東錦',
        party: 'KMT',
        number: 1,
        incumbent: true,
        pollSupport: 57.5,
        projectedMin: 56.5,
        projectedMax: 62.0,
        winProbability: 88,
        baseVotes: 185000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'mal_2',
        name: '陳品安',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 34.2,
        projectedMin: 32.5,
        projectedMax: 38.0,
        winProbability: 12,
        baseVotes: 110000,
        turnoutSensitivity: 0.25,
        consolidationSensitivity: -0.12,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '頭份市', reportedRate: 0, totalVoters: 84000, leadingParty: 'KMT', leadCandidate: '鍾東錦', marginVotes: 14500, historicalDominance: '苗栗第一大城' },
      { name: '苗栗市', reportedRate: 0, totalVoters: 72000, leadingParty: 'KMT', leadCandidate: '鍾東錦', marginVotes: 16800, historicalDominance: '軍公教深藍堡壘' }
    ]
  },
  {
    id: 'CWH',
    name: '彰化縣',
    englishName: 'Changhua County',
    category: '中部',
    isMetro: false,
    eligibleVoters: 1030000,
    expectedTurnout: 66.8,
    stationsTotal: 1080,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 20.2,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '陳素月',
    pollMargin: 0.9,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '王惠美',
      marginPercent: 15.6
    },
    keyBattlegroundReason: '「得彰化者得天下」！王惠美任滿交棒，國民黨魏平政 vs 民進黨陳素月激烈交鋒。',
    tacticalNotes: '彰化為台灣百萬人口大縣。國民黨提名魏平政整合藍營基層陸軍（民調43.6%）；民進黨陳素月深耕南彰立委多年、北彰綠營集結（44.5%）；無黨籍前市長邱建富亦參選（5.2%）。差距不足1%，是本島最膠著戰區之一。',
    candidates: [
      {
        id: 'cwh_1',
        name: '魏平政',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 43.6,
        projectedMin: 44.0,
        projectedMax: 49.0,
        winProbability: 48,
        baseVotes: 335000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.2,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'cwh_2',
        name: '陳素月',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 44.5,
        projectedMin: 45.0,
        projectedMax: 50.0,
        winProbability: 52,
        baseVotes: 342000,
        turnoutSensitivity: 0.18,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'cwh_3',
        name: '邱建富',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 5.2,
        projectedMin: 3.5,
        projectedMax: 7.0,
        winProbability: 0,
        baseVotes: 39000,
        turnoutSensitivity: 0.1,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '彰化市', reportedRate: 0, totalVoters: 185000, leadingParty: 'DPP', leadCandidate: '陳素月', marginVotes: 5200, historicalDominance: '北彰都會核心' },
      { name: '員林市', reportedRate: 0, totalVoters: 100000, leadingParty: 'KMT', leadCandidate: '魏平政', marginVotes: 4800, historicalDominance: '南彰經濟樞紐' }
    ]
  },
  {
    id: 'NTO',
    name: '南投縣',
    englishName: 'Nantou County',
    category: '中部',
    isMetro: false,
    eligibleVoters: 405000,
    expectedTurnout: 68.2,
    stationsTotal: 495,
    stationsReported: 0,
    status: 'safe_kmt',
    ratingLabel: '藍營穩定優勢',
    undecidedRatio: 15.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '許淑華',
    pollMargin: 21.6,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '許淑華',
      marginPercent: 12.8
    },
    keyBattlegroundReason: '神力女超人許淑華尋求連任，南投市與草屯埔里三大票倉藍營全面領先。',
    tacticalNotes: '許淑華連任聲勢高昂，在南投市、草屯鎮、埔里鎮三大生活圈均維持15%以上民調優勢（56.8%）；民進黨由溫世政代表出戰（35.2%）。選情結構穩定。',
    candidates: [
      {
        id: 'nto_1',
        name: '許淑華',
        party: 'KMT',
        number: 1,
        incumbent: true,
        pollSupport: 56.8,
        projectedMin: 56.0,
        projectedMax: 62.0,
        winProbability: 86,
        baseVotes: 165000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'nto_2',
        name: '溫世政',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 35.2,
        projectedMin: 34.0,
        projectedMax: 39.5,
        winProbability: 14,
        baseVotes: 104000,
        turnoutSensitivity: 0.2,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '南投市', reportedRate: 0, totalVoters: 80000, leadingParty: 'KMT', leadCandidate: '許淑華', marginVotes: 14800, historicalDominance: '深藍軍公教重鎮' },
      { name: '草屯鎮', reportedRate: 0, totalVoters: 78000, leadingParty: 'KMT', leadCandidate: '許淑華', marginVotes: 9800, historicalDominance: '中南投工商重心' }
    ]
  },
  {
    id: 'YUN',
    name: '雲林縣',
    englishName: 'Yunlin County',
    category: '中部',
    isMetro: false,
    eligibleVoters: 560000,
    expectedTurnout: 68.5,
    stationsTotal: 620,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 18.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '張嘉郡',
    pollMargin: 1.4,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '張麗善',
      marginPercent: 12.6
    },
    keyBattlegroundReason: '張麗善任滿，雲林張家張嘉郡 vs 綠營劉建國二度決戰。',
    tacticalNotes: '雲林農業縣派系組織實力強大。張家農漁會系統全力動員張嘉郡（民調46.2%）；立委劉建國深耕多年、基層服務扎實（44.8%）；吳炳輝以無黨籍登記。雙方差距極微，青年返鄉投票率成關鍵勝負手。',
    candidates: [
      {
        id: 'yun_1',
        name: '張嘉郡',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 46.2,
        projectedMin: 46.5,
        projectedMax: 51.5,
        winProbability: 54,
        baseVotes: 198000,
        turnoutSensitivity: -0.12,
        consolidationSensitivity: 0.18,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'yun_2',
        name: '劉建國',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 44.8,
        projectedMin: 45.0,
        projectedMax: 50.0,
        winProbability: 46,
        baseVotes: 191000,
        turnoutSensitivity: 0.2,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'yun_3',
        name: '吳炳輝',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 1.5,
        projectedMin: 0.8,
        projectedMax: 2.4,
        winProbability: 0,
        baseVotes: 6500,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '斗六市', reportedRate: 0, totalVoters: 88000, leadingParty: 'KMT', leadCandidate: '張嘉郡', marginVotes: 6800, historicalDominance: '雲林最大都會' },
      { name: '虎尾鎮', reportedRate: 0, totalVoters: 56000, leadingParty: 'KMT', leadCandidate: '張嘉郡', marginVotes: 5100, historicalDominance: '張家大本營' },
      { name: '西螺鎮', reportedRate: 0, totalVoters: 38000, leadingParty: 'DPP', leadCandidate: '劉建國', marginVotes: 4200, historicalDominance: '綠營農業票倉' }
    ]
  },

  // === 南部縣市 ===
  {
    id: 'CYI',
    name: '嘉義市',
    englishName: 'Chiayi City',
    category: '南部',
    isMetro: false,
    eligibleVoters: 215000,
    expectedTurnout: 62.5,
    stationsTotal: 195,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 17.5,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '王美惠',
    pollMargin: 5.7,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '黃敏惠',
      marginPercent: 26.8
    },
    keyBattlegroundReason: '黃敏惠任滿交棒，民眾黨張啓楷 vs 民進黨王美惠 vs 藍營在地鄭光宏四方爭霸。',
    tacticalNotes: '嘉義市黃敏惠任滿，民進黨立委王美惠以親民形象擁高人氣（民調42.2%）；民眾黨由前不分區立委張啓楷參戰主打市政革新（36.5%）；國民黨由鄭光宏代表整合藍營組織（15.2%）；黃宏成台灣阿成亦再次登記參選。',
    candidates: [
      {
        id: 'cyi_1',
        name: '鄭光宏',
        party: 'IND',
        number: 1,
        incumbent: false,
        pollSupport: 15.2,
        projectedMin: 12.0,
        projectedMax: 18.0,
        winProbability: 6,
        baseVotes: 22000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'cyi_2',
        name: '黃宏成台灣阿成世界偉人財神總統',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 2.1,
        projectedMin: 1.0,
        projectedMax: 3.2,
        winProbability: 0,
        baseVotes: 3000,
        turnoutSensitivity: 0.1,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'cyi_3',
        name: '張啓楷',
        party: 'TPP',
        number: 3,
        incumbent: false,
        pollSupport: 36.5,
        projectedMin: 35.0,
        projectedMax: 40.0,
        winProbability: 42,
        baseVotes: 52000,
        turnoutSensitivity: 0.3,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'cyi_4',
        name: '王美惠',
        party: 'DPP',
        number: 4,
        incumbent: false,
        pollSupport: 42.2,
        projectedMin: 41.5,
        projectedMax: 47.0,
        winProbability: 52,
        baseVotes: 61000,
        turnoutSensitivity: 0.18,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      }
    ],
    townships: [
      { name: '西區', reportedRate: 0, totalVoters: 118000, leadingParty: 'DPP', leadCandidate: '王美惠', marginVotes: 4500, historicalDominance: '王美惠本命強區' },
      { name: '東區', reportedRate: 0, totalVoters: 97000, leadingParty: 'TPP', leadCandidate: '張啓楷', marginVotes: 1200, historicalDominance: '文教眷村與白色力量爭奪區' }
    ]
  },
  {
    id: 'CHY',
    name: '嘉義縣',
    englishName: 'Chiayi County',
    category: '南部',
    isMetro: false,
    eligibleVoters: 420000,
    expectedTurnout: 66.0,
    stationsTotal: 530,
    stationsReported: 0,
    status: 'safe_dpp',
    ratingLabel: '綠營穩定優勢',
    undecidedRatio: 15.8,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '蔡易餘',
    pollMargin: 23.3,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'DPP',
      winnerName: '翁章梁',
      marginPercent: 25.6
    },
    keyBattlegroundReason: '翁章梁交棒蔡易餘，農工大縣與嘉義科學園區建設利多，綠營優勢穩固。',
    tacticalNotes: '翁章梁交棒民進黨立委蔡易餘，挾農工大縣轉型政績（民調58.5%）；在野陣營由吳品叡以無黨籍整合參戰（35.2%）。綠營選情全面領先。',
    candidates: [
      {
        id: 'chy_1',
        name: '蔡易餘',
        party: 'DPP',
        number: 1,
        incumbent: false,
        pollSupport: 58.5,
        projectedMin: 58.5,
        projectedMax: 64.5,
        winProbability: 90,
        baseVotes: 175000,
        turnoutSensitivity: 0.1,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'chy_2',
        name: '吳品叡',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 35.2,
        projectedMin: 33.5,
        projectedMax: 39.0,
        winProbability: 10,
        baseVotes: 103000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '民雄鄉', reportedRate: 0, totalVoters: 57000, leadingParty: 'DPP', leadCandidate: '蔡易餘', marginVotes: 11500, historicalDominance: '嘉義第一大鄉鎮' },
      { name: '水上鄉', reportedRate: 0, totalVoters: 41000, leadingParty: 'DPP', leadCandidate: '蔡易餘', marginVotes: 7800, historicalDominance: '綠營基層重鎮' }
    ]
  },
  {
    id: 'PIN',
    name: '屏東縣',
    englishName: 'Pingtung County',
    category: '南部',
    isMetro: false,
    eligibleVoters: 685000,
    expectedTurnout: 66.5,
    stationsTotal: 710,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 17.5,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '周春米',
    pollMargin: 3.7,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'DPP',
      winnerName: '周春米',
      marginPercent: 2.4
    },
    keyBattlegroundReason: '2022年僅差1.1萬票！周春米連任保衛戰，蘇清泉三度挑戰。',
    tacticalNotes: '屏東綠營連續執政近30年。現任縣長周春米有高鐵延伸屏東與醫療園區政績加持（民調48.2%）；國民黨立委蘇清泉深耕醫療網絡、陸軍堅強（44.5%）。屏東市若被藍營大幅拉開，將牽動整體勝負。',
    candidates: [
      {
        id: 'pin_1',
        name: '周春米',
        party: 'DPP',
        number: 1,
        incumbent: true,
        pollSupport: 48.2,
        projectedMin: 48.5,
        projectedMax: 53.5,
        winProbability: 62,
        baseVotes: 238000,
        turnoutSensitivity: 0.15,
        consolidationSensitivity: -0.12,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'pin_2',
        name: '蘇清泉',
        party: 'KMT',
        number: 2,
        incumbent: false,
        pollSupport: 44.5,
        projectedMin: 44.5,
        projectedMax: 49.5,
        winProbability: 38,
        baseVotes: 220000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.18,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '屏東市', reportedRate: 0, totalVoters: 160000, leadingParty: 'KMT', leadCandidate: '蘇清泉', marginVotes: 8500, historicalDominance: '屏東藍軍最大票倉' },
      { name: '潮州鎮', reportedRate: 0, totalVoters: 44000, leadingParty: 'DPP', leadCandidate: '周春米', marginVotes: 2200, historicalDominance: '中屏東綠營票倉' }
    ]
  },

  // === 東部縣市 ===
  {
    id: 'HUA',
    name: '花蓮縣',
    englishName: 'Hualien County',
    category: '東部',
    isMetro: false,
    eligibleVoters: 275000,
    expectedTurnout: 58.5,
    stationsTotal: 340,
    stationsReported: 0,
    status: 'lean_kmt',
    ratingLabel: '藍營審慎樂觀',
    undecidedRatio: 15.0,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '游淑貞',
    pollMargin: 11.3,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '徐榛蔚',
      marginPercent: 30.5
    },
    keyBattlegroundReason: '傅崐萁徐榛蔚執政屆滿交棒，國民黨游淑貞 vs 無黨籍張峻議長 vs 魏嘉賢。',
    tacticalNotes: '花蓮泛藍基本盤龐大。國民黨提名吉安鄉長游淑貞接棒（民調45.5%）；現任議長張峻以無黨籍深耕基層（34.2%）；前花蓮市長魏嘉賢亦擁一定青年支持（12.8%）；羅佩秦以工黨身分參選。',
    candidates: [
      {
        id: 'hua_1',
        name: '游淑貞',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 45.5,
        projectedMin: 44.5,
        projectedMax: 50.5,
        winProbability: 58,
        baseVotes: 78000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'hua_2',
        name: '張峻',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 34.2,
        projectedMin: 32.0,
        projectedMax: 37.5,
        winProbability: 34,
        baseVotes: 58000,
        turnoutSensitivity: 0.15,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'hua_3',
        name: '魏嘉賢',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 12.8,
        projectedMin: 9.5,
        projectedMax: 15.0,
        winProbability: 8,
        baseVotes: 22000,
        turnoutSensitivity: 0.2,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'hua_4',
        name: '羅佩秦',
        party: 'IND',
        number: 4,
        incumbent: false,
        pollSupport: 1.5,
        projectedMin: 0.5,
        projectedMax: 2.5,
        winProbability: 0,
        baseVotes: 2600,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '花蓮市', reportedRate: 0, totalVoters: 82000, leadingParty: 'KMT', leadCandidate: '游淑貞', marginVotes: 6200, historicalDominance: '後山第一大城、都會競爭' },
      { name: '吉安鄉', reportedRate: 0, totalVoters: 68000, leadingParty: 'KMT', leadCandidate: '游淑貞', marginVotes: 12000, historicalDominance: '游淑貞鄉長本命區' }
    ]
  },
  {
    id: 'TTT',
    name: '台東縣',
    englishName: 'Taitung County',
    category: '東部',
    isMetro: false,
    eligibleVoters: 178000,
    expectedTurnout: 63.0,
    stationsTotal: 236,
    stationsReported: 0,
    status: 'lean_kmt',
    ratingLabel: '藍營審慎樂觀',
    undecidedRatio: 16.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '吳秀華',
    pollMargin: 5.4,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '饒慶鈴',
      marginPercent: 23.2
    },
    keyBattlegroundReason: '饒慶鈴卸任，國民黨議長吳秀華對決民進黨立委陳瑩。',
    tacticalNotes: '饒慶鈴八年任滿，國民黨提名議長吳秀華接班，在原住民部落與台東市區藍營支持度穩定（民調48.6%）；民進黨立委陳瑩深耕原鄉與青年回鄉事務（43.2%）；李吳穎智、王志偉以無黨籍登記。',
    candidates: [
      {
        id: 'ttt_1',
        name: '吳秀華',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 48.6,
        projectedMin: 49.0,
        projectedMax: 54.5,
        winProbability: 64,
        baseVotes: 61000,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'ttt_2',
        name: '陳瑩',
        party: 'DPP',
        number: 2,
        incumbent: false,
        pollSupport: 43.2,
        projectedMin: 41.5,
        projectedMax: 47.0,
        winProbability: 36,
        baseVotes: 54000,
        turnoutSensitivity: 0.2,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'ttt_3',
        name: '李吳穎智',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 2.8,
        projectedMin: 1.5,
        projectedMax: 4.0,
        winProbability: 0,
        baseVotes: 3500,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'ttt_4',
        name: '王志偉',
        party: 'IND',
        number: 4,
        incumbent: false,
        pollSupport: 1.4,
        projectedMin: 0.5,
        projectedMax: 2.2,
        winProbability: 0,
        baseVotes: 1800,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.05,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '台東市', reportedRate: 0, totalVoters: 85000, leadingParty: 'KMT', leadCandidate: '吳秀華', marginVotes: 6500, historicalDominance: '台東人口重心' },
      { name: '卑南鄉', reportedRate: 0, totalVoters: 15000, leadingParty: 'DPP', leadCandidate: '陳瑩', marginVotes: 1200, historicalDominance: '原鄉與平原綠營據點' }
    ]
  },

  // === 離島縣市 ===
  {
    id: 'PEN',
    name: '澎湖縣',
    englishName: 'Penghu County',
    category: '離島',
    isMetro: false,
    eligibleVoters: 91000,
    expectedTurnout: 58.0,
    stationsTotal: 120,
    stationsReported: 0,
    status: 'battleground',
    ratingLabel: '五五波關鍵激戰',
    undecidedRatio: 20.5,
    predictedWinnerParty: 'DPP',
    predictedWinnerName: '陳光復',
    pollMargin: 2.3,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'DPP',
      winnerName: '陳光復',
      marginPercent: 4.8
    },
    keyBattlegroundReason: '離島唯一綠營執政灘頭堡！陳光復連任保衛戰，陳振中再戰。',
    tacticalNotes: '陳光復現任長者照護與假牙老人福利政策深獲長輩好評（民調45.8%）；國民黨陳振中整合地方民代與農漁系統反撲（43.5%）；葉竹林以無黨籍參選（5.5%）。冬季返鄉投票意願成決勝關鍵。',
    candidates: [
      {
        id: 'pen_1',
        name: '陳光復',
        party: 'DPP',
        number: 1,
        incumbent: true,
        pollSupport: 45.8,
        projectedMin: 46.5,
        projectedMax: 51.5,
        winProbability: 55,
        baseVotes: 26000,
        turnoutSensitivity: 0.15,
        consolidationSensitivity: -0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'pen_2',
        name: '陳振中',
        party: 'KMT',
        number: 2,
        incumbent: false,
        pollSupport: 43.5,
        projectedMin: 44.5,
        projectedMax: 49.5,
        winProbability: 45,
        baseVotes: 24500,
        turnoutSensitivity: -0.1,
        consolidationSensitivity: 0.2,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      },
      {
        id: 'pen_3',
        name: '葉竹林',
        party: 'IND',
        number: 3,
        incumbent: false,
        pollSupport: 5.5,
        projectedMin: 3.5,
        projectedMax: 7.5,
        winProbability: 0,
        baseVotes: 3100,
        turnoutSensitivity: 0.1,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '馬公市', reportedRate: 0, totalVoters: 53000, leadingParty: 'DPP', leadCandidate: '陳光復', marginVotes: 1200, historicalDominance: '澎湖核心市區' },
      { name: '湖西鄉', reportedRate: 0, totalVoters: 14000, leadingParty: 'KMT', leadCandidate: '陳振中', marginVotes: 950, historicalDominance: '陳振中本命起家區' }
    ]
  },
  {
    id: 'KIN',
    name: '金門縣',
    englishName: 'Kinmen County',
    category: '離島',
    isMetro: false,
    eligibleVoters: 122000,
    expectedTurnout: 42.0,
    stationsTotal: 92,
    stationsReported: 0,
    status: 'safe_kmt',
    ratingLabel: '藍營審慎樂觀',
    undecidedRatio: 16.0,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '陳玉珍',
    pollMargin: 18.7,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'TPP',
      winnerName: '陳福海',
      marginPercent: 8.6
    },
    keyBattlegroundReason: '金門立委陳玉珍挾立院高聲量強勢回歸，對決現任縣長陳福海。',
    tacticalNotes: '陳玉珍立委深耕在地宗親網絡與兩岸觀光議題，民調高達57.2%；現任縣長陳福海以無黨籍尋求連任（38.5%）。金酒營運與小三通觀光政策為選民關注核心。',
    candidates: [
      {
        id: 'kin_1',
        name: '陳玉珍',
        party: 'KMT',
        number: 1,
        incumbent: false,
        pollSupport: 57.2,
        projectedMin: 56.0,
        projectedMax: 62.5,
        winProbability: 84,
        baseVotes: 32500,
        turnoutSensitivity: -0.05,
        consolidationSensitivity: 0.15,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'kin_2',
        name: '陳福海',
        party: 'IND',
        number: 2,
        incumbent: true,
        pollSupport: 38.5,
        projectedMin: 36.0,
        projectedMax: 42.0,
        winProbability: 16,
        baseVotes: 21800,
        turnoutSensitivity: 0.1,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '金城鎮', reportedRate: 0, totalVoters: 37000, leadingParty: 'KMT', leadCandidate: '陳玉珍', marginVotes: 5200, historicalDominance: '金門第一大城鎮' },
      { name: '金湖鎮', reportedRate: 0, totalVoters: 26000, leadingParty: 'KMT', leadCandidate: '陳玉珍', marginVotes: 3600, historicalDominance: '軍事與商業生活圈' }
    ]
  },
  {
    id: 'LIE',
    name: '連江縣',
    englishName: 'Lienchiang County',
    category: '離島',
    isMetro: false,
    eligibleVoters: 12500,
    expectedTurnout: 58.0,
    stationsTotal: 10,
    stationsReported: 0,
    status: 'safe_kmt',
    ratingLabel: '藍營穩定優勢',
    undecidedRatio: 11.5,
    predictedWinnerParty: 'KMT',
    predictedWinnerName: '王忠銘',
    pollMargin: 25.7,
    winnerAnnounced: false,
    historical2022: {
      winnerParty: 'KMT',
      winnerName: '王忠銘',
      marginPercent: 24.2
    },
    keyBattlegroundReason: '馬祖藍營超穩固鐵票區，現任縣長王忠銘連任態勢明朗。',
    tacticalNotes: '馬祖藍軍基層組織深厚。現任縣長王忠銘施政沉穩、島際交通政績獲好評，民調以61.5%居首；曹爾元以無黨籍再次參選（35.8%）。',
    candidates: [
      {
        id: 'lie_1',
        name: '王忠銘',
        party: 'KMT',
        number: 1,
        incumbent: true,
        pollSupport: 61.5,
        projectedMin: 59.0,
        projectedMax: 65.5,
        winProbability: 89,
        baseVotes: 4300,
        turnoutSensitivity: -0.05,
        consolidationSensitivity: 0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'leading'
      },
      {
        id: 'lie_2',
        name: '曹爾元',
        party: 'IND',
        number: 2,
        incumbent: false,
        pollSupport: 35.8,
        projectedMin: 33.0,
        projectedMax: 39.0,
        winProbability: 11,
        baseVotes: 2500,
        turnoutSensitivity: 0.05,
        consolidationSensitivity: -0.1,
        currentVotes: 0,
        percentage: 0,
        status: 'trailing'
      }
    ],
    townships: [
      { name: '南竿鄉', reportedRate: 0, totalVoters: 6800, leadingParty: 'KMT', leadCandidate: '王忠銘', marginVotes: 920, historicalDominance: '連江行政政經中心' },
      { name: '北竿鄉', reportedRate: 0, totalVoters: 2800, leadingParty: 'KMT', leadCandidate: '王忠銘', marginVotes: 420, historicalDominance: '馬祖第二大島' }
    ]
  }
];

/**
 * Calculates realtime simulated votes based on progress percentage and simulation parameters.
 */
export function calculateCountiesAtProgress(
  counties: CountyElectionData[],
  progress: number, // 0 to 100
  simParams: SimulationParams
): CountyElectionData[] {
  const normProgress = Math.max(0, Math.min(100, progress)) / 100;
  
  // Simulation factors
  const youthFactor = (simParams.youthTurnout - 65) / 100;
  const turnoutFactor = (simParams.overallTurnout - 66) / 100;
  const consolFactor = simParams.strategicConsolidation / 100;

  return counties.map((county, idx) => {
    const sizeFactor = Math.max(0, Math.min(1, (2700 - county.stationsTotal) / 2700));
    const microOffset = ((idx % 5) - 2) * 0.025;
    const countySpeed = Math.max(1.0, 1.0 + Math.pow(sizeFactor, 2.2) * 1.25 + microOffset);
    const countyNormProgress = normProgress === 0 ? 0 : Math.min(1, normProgress * countySpeed);

    const stationsReported = Math.round(county.stationsTotal * countyNormProgress);
    const totalExpectedTurnoutRate = Math.max(0.45, Math.min(0.85, (county.expectedTurnout + turnoutFactor * 5) / 100));
    const countyTotalExpectedVotes = county.eligibleVoters * totalExpectedTurnoutRate;

    const adjustedCandidates = county.candidates.map(candidate => {
      let voteMultiplier = 1.0;

      // Youth sensitivity
      voteMultiplier += candidate.turnoutSensitivity * youthFactor * 1.2;

      // Strategic consolidation
      if (candidate.party === 'KMT') {
        voteMultiplier += candidate.consolidationSensitivity * consolFactor * 0.15;
      } else if (candidate.party === 'TPP') {
        voteMultiplier += candidate.consolidationSensitivity * consolFactor * 0.28;
      } else if (candidate.party === 'DPP') {
        voteMultiplier += candidate.consolidationSensitivity * consolFactor * 0.08;
      }

      const targetTotalVotes = Math.round(candidate.baseVotes * voteMultiplier);
      return {
        ...candidate,
        targetTotalVotes
      };
    });

    const sumTargets = adjustedCandidates.reduce((acc, c) => acc + c.targetTotalVotes, 0);
    const scaleFactor = countyTotalExpectedVotes / (sumTargets || 1);

    const currentProgressMultiplier = countyNormProgress;

    let updatedCandidates = adjustedCandidates.map(candidate => {
      const finalEstimatedVotes = Math.round(candidate.targetTotalVotes * scaleFactor);
      const currentVotes = Math.round(finalEstimatedVotes * currentProgressMultiplier);
      return {
        ...candidate,
        currentVotes
      };
    });

    const totalVotesNow = updatedCandidates.reduce((acc, c) => acc + c.currentVotes, 0);

    updatedCandidates = updatedCandidates.map(candidate => {
      const percentage = totalVotesNow > 0 ? (candidate.currentVotes / totalVotesNow) * 100 : 0;
      return {
        ...candidate,
        percentage: Number(percentage.toFixed(1))
      };
    });

    const sorted = [...updatedCandidates].sort((a, b) => b.currentVotes - a.currentVotes);
    const leader = sorted[0];
    const runnerUp = sorted[1];
    const margin = runnerUp ? leader.percentage - runnerUp.percentage : 100;
    const voteMargin = runnerUp ? leader.currentVotes - runnerUp.currentVotes : leader.currentVotes;

    const remainingEstimatedVotes = countyTotalExpectedVotes - totalVotesNow;

    let winnerAnnounced = false;
    let winnerCandidateId: string | undefined = undefined;

    if (countyNormProgress >= 0.98) {
      winnerAnnounced = true;
      winnerCandidateId = leader.id;
    } else if (countyNormProgress >= 0.7 && voteMargin > remainingEstimatedVotes * 0.7) {
      winnerAnnounced = true;
      winnerCandidateId = leader.id;
    }

    const finalCandidates = updatedCandidates.map(candidate => {
      let status: 'leading' | 'trailing' | 'declared_winner' | 'conceded' | 'too_close_to_call' = 'trailing';
      if (winnerAnnounced) {
        if (candidate.id === winnerCandidateId) {
          status = 'declared_winner';
        } else {
          status = 'conceded';
        }
      } else if (candidate.id === leader.id) {
        if (countyNormProgress > 0.3 && margin < 2.5) {
          status = 'too_close_to_call';
        } else {
          status = 'leading';
        }
      } else {
        if (countyNormProgress > 0.3 && margin < 2.5 && candidate.id === runnerUp?.id) {
          status = 'too_close_to_call';
        } else {
          status = 'trailing';
        }
      }
      return {
        ...candidate,
        status
      };
    });

    const updatedTownships = county.townships.map((t, tIdx) => {
      const townshipProgress = countyNormProgress === 0
        ? 0
        : countyNormProgress >= 1
        ? 100
        : Math.min(100, Math.max(0, Math.round((countyNormProgress * 100) + ((tIdx % 3) - 1) * 8)));
      return {
        ...t,
        reportedRate: townshipProgress
      };
    });

    return {
      ...county,
      stationsReported,
      winnerAnnounced,
      winnerCandidateId,
      candidates: finalCandidates,
      townships: updatedTownships
    };
  });
}

function normalizeCandidateName(name: string): string {
  return name.replace(/溫/g, '温').replace(/\s+/g, '').trim();
}

/**
 * Merges real-time Central Election Commission (中選會) data into the 22 counties.
 */
export function applyCecSnapshotToCounties(
  counties: CountyElectionData[],
  cecSnapshot: CecLiveSnapshot
): CountyElectionData[] {
  return counties.map(county => {
    const cecCounty = cecSnapshot.counties[county.id];
    if (!cecCounty || cecCounty.candidates.length === 0) {
      return county;
    }

    const stationsReported = cecCounty.stationsReported;
    const stationsTotal = cecCounty.stationsTotal || county.stationsTotal;
    const reportingPct = stationsTotal > 0 ? Math.min(100, Math.round((stationsReported / stationsTotal) * 100)) : 0;

    const mappedCandidates: Candidate[] = cecCounty.candidates.map((cecCand, idx) => {
      const normCecName = normalizeCandidateName(cecCand.name);
      const existing = county.candidates.find(
        c => normalizeCandidateName(c.name) === normCecName
      );

      return {
        id: existing?.id || `${county.id.toLowerCase()}_cec_${cecCand.number || idx + 1}`,
        name: cecCand.name,
        party: cecCand.partyId,
        cecPartyName: cecCand.partyName,
        number: cecCand.number,
        incumbent: existing?.incumbent ?? false,
        baseVotes: existing?.baseVotes ?? Math.max(cecCand.votes, 1000),
        turnoutSensitivity: existing?.turnoutSensitivity ?? 0,
        consolidationSensitivity: existing?.consolidationSensitivity ?? 0,
        pollSupport: existing?.pollSupport ?? cecCand.percentage,
        projectedMin: existing?.projectedMin ?? Math.max(0, Number((cecCand.percentage - 3).toFixed(1))),
        projectedMax: existing?.projectedMax ?? Math.min(100, Number((cecCand.percentage + 3).toFixed(1))),
        winProbability: existing?.winProbability ?? (cecCand.percentage > 50 ? 80 : 20),
        currentVotes: cecCand.votes,
        percentage: cecCand.percentage,
        status: 'trailing',
      };
    });

    const totalVotesNow = mappedCandidates.reduce((acc, c) => acc + c.currentVotes, 0);
    const sorted = [...mappedCandidates].sort((a, b) => b.currentVotes - a.currentVotes);
    const leader = sorted[0];
    const runnerUp = sorted[1];
    const margin = leader && runnerUp ? leader.percentage - runnerUp.percentage : 100;

    const electedCecCand = cecCounty.candidates.find(c => c.elected);
    const allStationsIn = stationsTotal > 0 && stationsReported >= stationsTotal;
    const winnerAnnounced = Boolean((electedCecCand || allStationsIn) && totalVotesNow > 0);
    const winnerCandidateId = winnerAnnounced
      ? (electedCecCand
          ? mappedCandidates.find(c => normalizeCandidateName(c.name) === normalizeCandidateName(electedCecCand.name))?.id
          : leader?.id)
      : undefined;

    const finalCandidates: Candidate[] = mappedCandidates.map(candidate => {
      let status: Candidate['status'] = 'trailing';
      if (totalVotesNow === 0) {
        status = 'trailing';
      } else if (winnerAnnounced) {
        status = candidate.id === winnerCandidateId ? 'declared_winner' : 'conceded';
      } else if (leader && candidate.id === leader.id) {
        status = stationsReported > 0 && margin < 2.5 ? 'too_close_to_call' : 'leading';
      } else if (runnerUp && candidate.id === runnerUp.id && stationsReported > 0 && margin < 2.5) {
        status = 'too_close_to_call';
      }
      return {
        ...candidate,
        status,
      };
    });

    const updatedTownships = county.townships.map(t => ({
      ...t,
      reportedRate: reportingPct,
    }));

    return {
      ...county,
      stationsReported,
      stationsTotal,
      winnerAnnounced,
      winnerCandidateId,
      cecUpdatedAt: cecCounty.cecUpdatedAt || cecSnapshot.cecUpdatedAt,
      candidates: finalCandidates,
      townships: updatedTownships,
    };
  });
}
