# AI-STYLER

## Virtuals ACP Token Analyst Bot (RFP 대응)
이 저장소에 Virtuals Protocol 기반 토큰 분석 에이전트 설계/스캐폴딩을 추가했습니다.

### 포함 산출물
- RFP 구현 문서: `docs/virtuals-acp-rfp-implementation.md`
- 사용 가이드(실행/연동): `docs/how-to-use-virtuals-bot.md`
- ACP 업로드 가이드(등록 절차): `docs/acp-upload-guide.md`
- 함수 정의서(JSON Schema): `functions/virtualsTokenAnalyst.function.json`
- 시스템 프롬프트: `prompts/virtuals-analyst-system-prompt.md`
- 배포 가이드: `deployment/DEPLOYMENT_GUIDE.md`
- 에이전트 로직 스캐폴딩: `services/virtuals/*`

### 빠른 사용 예시
```ts
import { createDefaultVirtualsBot, formatReportForChat } from './services/virtuals';

const bot = createDefaultVirtualsBot();
const report = await bot.analyze({ ca: 'So11111111111111111111111111111111111111112', chain: 'solana' });
console.log(formatReportForChat(report));
```

### 개발
1. `npm install`
2. `npm run build`

### 참고
현재 `services/virtuals/providers.ts`는 Mock Provider를 기본 제공하며, 실제 운영 시 DexScreener/Helius/Twitter API 어댑터로 교체하면 됩니다.
