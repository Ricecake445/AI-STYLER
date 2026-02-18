import type { AnalystReport } from './types';

const actionKo = {
  Buy: '사라',
  Watch: '지켜봐라',
  Avoid: '마라',
} as const;

export const formatReportForChat = (report: AnalystReport): string => {
  return [
    `TL;DR: ${report.market.symbol} ${actionKo[report.buySuitability]} (${report.buySuitability})`,
    `리스크: ${report.riskGrade}`,
    `핵심지표: MC ${report.market.marketCap.toLocaleString()} / LIQ ${report.market.liquidityUsd.toLocaleString()} / Top10 ${report.holders.top10Concentration.toFixed(1)}%`,
    `소셜: 언급량 ${report.social.mentionVolume24h} / 센티 ${report.social.sentimentScore.toFixed(2)} / KOL ${report.social.kolMentions.join(', ') || '없음'}`,
    `시나리오:\n- ${report.scenarios.join('\n- ')}`,
    `요약: ${report.summary}`,
    '※ 본 분석은 투자 조언이 아닙니다.',
  ].join('\n');
};
