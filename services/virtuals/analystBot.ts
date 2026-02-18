import type { AnalystReport, RiskGrade, TokenRequest } from './types';
import type { MarketDataProvider, OnchainDataProvider, SocialDataProvider } from './providers';

export interface VirtualsAnalystDeps {
  market: MarketDataProvider;
  onchain: OnchainDataProvider;
  social: SocialDataProvider;
}

const clamp = (value: number, min = 0, max = 1): number => Math.max(min, Math.min(max, value));

export class VirtualsTokenAnalystBot {
  constructor(private readonly deps: VirtualsAnalystDeps) {}

  async analyze(input: TokenRequest): Promise<AnalystReport> {
    const market = await this.deps.market.getMarketData(input);
    const holders = await this.deps.onchain.getHolderAnalysis(input);
    const social = await this.deps.social.getSocialData(input, market.symbol);

    const liquiditySafety = clamp(market.liquidityUsd / Math.max(market.marketCap, 1));
    const concentrationRisk = clamp(holders.top10Concentration / 100);
    const insiderRisk = clamp((holders.insiderWallets.length + holders.sniperWallets.length) / 5);
    const sentimentBoost = clamp((social.sentimentScore + 1) / 2);

    const score = clamp(
      0.35 * liquiditySafety +
        0.25 * (1 - concentrationRisk) +
        0.2 * (1 - insiderRisk) +
        0.2 * sentimentBoost,
    );

    const riskGrade: RiskGrade =
      score >= 0.67 && market.liquidityLocked ? 'Safe' : score >= 0.4 ? 'Degen' : 'Rug';

    const buySuitability = score >= 0.65 ? 'Buy' : score >= 0.45 ? 'Watch' : 'Avoid';

    const scenarios = [
      `Bull: ${market.change24h > 0 ? '모멘텀 유지 시' : '반등 발생 시'} 단기 저항 돌파 가능성`,
      `Base: 홀더 상위 집중도(${holders.top10Concentration.toFixed(1)}%)가 완만히 완화되면 횡보 가능`,
      `Bear: 내부자/스나이퍼 추정 지갑(${holders.insiderWallets.length + holders.sniperWallets.length}) 매도 시 변동성 급증`,
    ];

    const summary = [
      `${market.symbol}는 유동성 ${market.liquidityUsd.toLocaleString()} USD, Top10 집중도 ${holders.top10Concentration.toFixed(1)}%로 집계되었습니다.`,
      `소셜 센티멘트 점수는 ${social.sentimentScore.toFixed(2)}이며, 24h 언급량은 ${social.mentionVolume24h}건입니다.`,
      `종합 의견: ${buySuitability} / 리스크: ${riskGrade}.`,
    ].join(' ');

    return {
      token: input,
      market,
      holders,
      social,
      buySuitability,
      riskGrade,
      scenarios,
      summary,
      generatedAt: new Date().toISOString(),
    };
  }
}
