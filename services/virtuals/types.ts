export type Chain = 'solana' | 'ethereum' | 'base';

export interface TokenRequest {
  ca: string;
  chain: Chain;
}

export interface MarketSnapshot {
  symbol: string;
  priceUsd: number;
  marketCap: number;
  fdv: number;
  change5m: number;
  change1h: number;
  change24h: number;
  liquidityUsd: number;
  liquidityLocked: boolean;
  source: 'DexScreener' | 'GeckoTerminal' | 'BirdEye';
}

export interface HolderEntry {
  wallet: string;
  pct: number;
  tag?: string;
}

export interface HolderAnalysis {
  topHolders: HolderEntry[];
  top10Concentration: number;
  insiderWallets: string[];
  sniperWallets: string[];
}

export interface SocialSnapshot {
  mentionVolume24h: number;
  kolMentions: string[];
  sentimentScore: number;
  positiveRatio: number;
  negativeRatio: number;
  source: 'TwitterAPI' | 'TweetScout';
}

export type RiskGrade = 'Safe' | 'Degen' | 'Rug';

export interface AnalystReport {
  token: TokenRequest;
  market: MarketSnapshot;
  holders: HolderAnalysis;
  social: SocialSnapshot;
  buySuitability: 'Buy' | 'Watch' | 'Avoid';
  riskGrade: RiskGrade;
  scenarios: string[];
  summary: string;
  generatedAt: string;
}
