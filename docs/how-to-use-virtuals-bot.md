# Virtuals 토큰 분석 봇 사용 가이드

아래 순서대로 하면 **지금 코드 기준으로 바로 실행 흐름**을 만들 수 있습니다.
(현재 기본값은 Mock 데이터)

## ACP 업로드가 목표라면
- ACP 등록/연동만 빠르게 진행하려면 `docs/acp-upload-guide.md`를 먼저 보세요.
- 이 문서는 코드 사용 관점, `acp-upload-guide`는 플랫폼 업로드 관점으로 구성되어 있습니다.

## 1) 코드에서 봇 생성
```ts
import { createDefaultVirtualsBot, formatReportForChat } from './services/virtuals';

const bot = createDefaultVirtualsBot();
const report = await bot.analyze({
  ca: 'So11111111111111111111111111111111111111112',
  chain: 'solana',
});

const message = formatReportForChat(report);
console.log(message);
```

## 2) 입력/출력 형태

### 입력
- `ca`: 컨트랙트 주소
- `chain`: `solana | ethereum | base`

### 출력 핵심
- `buySuitability`: `Buy | Watch | Avoid`
- `riskGrade`: `Safe | Degen | Rug`
- `scenarios`: Bull/Base/Bear 텍스트 배열
- `summary`: 종합 요약

자세한 타입은 `services/virtuals/types.ts` 참고.

## 3) 실제 API로 교체 (핵심)
현재 `createDefaultVirtualsBot()`는 Mock Provider를 사용합니다.
실서비스에서는 아래 3개 Provider를 구현해서 주입하면 됩니다.

- `MarketDataProvider`: DexScreener/GeckoTerminal/BirdEye
- `OnchainDataProvider`: Helius/Alchemy/Solscan/Etherscan
- `SocialDataProvider`: Twitter API v2/TweetScout

예시:
```ts
import { VirtualsTokenAnalystBot } from './services/virtuals';

const bot = new VirtualsTokenAnalystBot({
  market: new RealMarketProvider(),
  onchain: new RealOnchainProvider(),
  social: new RealSocialProvider(),
});
```

## 4) Virtuals Protocol 함수 등록
1. `functions/virtualsTokenAnalyst.function.json`를 Virtuals 커스텀 함수로 등록
2. 함수 핸들러에서 `bot.analyze()` 호출
3. 리턴 JSON을 채팅 응답으로 매핑

## 5) 페르소나/응답 톤 튜닝
- 프롬프트 파일: `prompts/virtuals-analyst-system-prompt.md`
- 현재 규칙: 근거 → 해석 → 액션, 그리고 `사라/마라/지켜봐라` 결론

## 6) 주의사항
- API Rate limit, 재시도 정책, 캐싱(예: 15~60초) 필수
- `insider/sniper`는 추정치이므로 단정 표현 금지
- 분석 결과에는 투자 조언 면책 문구 포함 권장
