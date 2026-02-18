import type { HolderAnalysis, MarketSnapshot, SocialSnapshot, TokenRequest } from './types';

export interface MarketDataProvider {
  getMarketData(input: TokenRequest): Promise<MarketSnapshot>;
}

export interface OnchainDataProvider {
  getHolderAnalysis(input: TokenRequest): Promise<HolderAnalysis>;
}

export interface SocialDataProvider {
  getSocialData(input: TokenRequest, symbol: string): Promise<SocialSnapshot>;
}

export class MockMarketProvider implements MarketDataProvider {
  async getMarketData(_: TokenRequest): Promise<MarketSnapshot> {
    return {
      symbol: 'MOCK',
      priceUsd: 0.0041,
      marketCap: 4_100_000,
      fdv: 8_200_000,
      change5m: -0.8,
      change1h: 3.2,
      change24h: 11.9,
      liquidityUsd: 520_000,
      liquidityLocked: true,
      source: 'DexScreener',
    };
  }
}

export class MockOnchainProvider implements OnchainDataProvider {
  async getHolderAnalysis(_: TokenRequest): Promise<HolderAnalysis> {
    return {
      topHolders: [
        { wallet: 'wallet_1', pct: 9.4, tag: 'treasury' },
        { wallet: 'wallet_2', pct: 6.2 },
        { wallet: 'wallet_3', pct: 4.9 },
      ],
      top10Concentration: 41.8,
      insiderWallets: ['wallet_2'],
      sniperWallets: [],
    };
  }
}

export class MockSocialProvider implements SocialDataProvider {
  async getSocialData(_: TokenRequest, symbol: string): Promise<SocialSnapshot> {
    const kolMentions = symbol === 'MOCK' ? ['@kol_alpha', '@kol_beta'] : [];

    return {
      mentionVolume24h: 196,
      kolMentions,
      sentimentScore: 0.31,
      positiveRatio: 0.58,
      negativeRatio: 0.22,
      source: 'TwitterAPI',
    };
  }
}
