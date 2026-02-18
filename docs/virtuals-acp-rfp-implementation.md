# [RFP 대응안] Virtuals ACP Token Analyst Bot

## 프로젝트 개요
- 목적: 사용자가 CA를 입력하면 온체인/오프체인 데이터를 종합해 투자 인사이트를 제공하는 에이전트 구축.
- 타겟: Virtuals Protocol + Telegram/Discord/X.
- 핵심 엔진: Codex 5.2 (해석 및 보고서 생성).

## 구현 범위 매핑

### A. 토큰 기본 정보 조회
- 데이터 소스: DexScreener/GeckoTerminal/BirdEye.
- 구현 포인트:
  - `MarketDataProvider` 인터페이스로 공급자 교체 가능 구조.
  - MC/FDV/가격/변동률/유동성/락 여부 수집.

### B. 홀더 맵 및 온체인 분석
- 데이터 소스: Solscan/Etherscan/Helius/Alchemy.
- 구현 포인트:
  - `OnchainDataProvider` 인터페이스.
  - Top holder 비중, 집중도, insider/sniper 의심 지갑 추출.

### C. 소셜 센티멘트
- 데이터 소스: Twitter API v2, TweetScout.
- 구현 포인트:
  - `SocialDataProvider` 인터페이스.
  - Mention volume, KOL 언급, sentiment score 산출.

### D. 종합 리포트
- `VirtualsTokenAnalystBot`에서 A/B/C 데이터 결합.
- 산출:
  - Buy/Watch/Avoid
  - Safe/Degen/Rug
  - Bull/Base/Bear 시나리오

## 코드 구조
- `services/virtuals/types.ts`: 도메인 모델 정의
- `services/virtuals/providers.ts`: 외부 API 어댑터 인터페이스 + mock 구현
- `services/virtuals/analystBot.ts`: 스코어링/리스크 등급/요약 리포트 생성
- `functions/virtualsTokenAnalyst.function.json`: Virtuals 함수 등록 스키마
- `prompts/virtuals-analyst-system-prompt.md`: Codex 시스템 프롬프트
- `deployment/DEPLOYMENT_GUIDE.md`: 배포 가이드

## 일정 제안 (2주)
1. 설계/명세 확정 (D1~D3)
2. API 연동 구현 (D4~D10)
3. 프롬프트 튜닝/검증 (D11~D13)
4. Virtuals 배포/최적화 (D14~D15)

## 예산/비용 가정
- 개발비: 협의 (고정 + 성과형 옵션 가능)
- 외부 API 비용: 월 사용량 기준 별도 산정
- 운영비: 로그/모니터링/알람 시스템 별도
