# ACP 업로드 가이드 (Virtuals Token Analyst Bot)

> 목적: 이 저장소에서 만든 `virtuals_token_analyst` 함수를 **Virtuals ACP에 등록/연동**해서 실제 채팅에서 호출되게 만드는 절차.

## 0) 업로드 전에 먼저 확인할 것

현재 저장소의 기본 구현(`createDefaultVirtualsBot`)은 Mock Provider를 사용합니다.
즉 ACP에 올리기 전에 **실제 API 어댑터**(DexScreener/Helius/Twitter 등)를 붙인 서버 엔드포인트가 준비되어 있어야 합니다.

- 함수 스키마: `functions/virtualsTokenAnalyst.function.json`
- 분석 엔진: `services/virtuals/analystBot.ts`
- 채팅 포맷터: `services/virtuals/formatters.ts`

---

## 1) 서버 핸들러 준비 (ACP가 호출할 API)

ACP Function Call이 들어오면 아래처럼 처리하는 HTTP 엔드포인트를 만듭니다.

### 권장 엔드포인트
- `POST /api/virtuals/token-analyst`

### 요청 바디 예시
```json
{
  "ca": "So11111111111111111111111111111111111111112",
  "chain": "solana",
  "persona": "냉철한 온체인 분석가"
}
```

### 응답 바디 예시
```json
{
  "buySuitability": "Watch",
  "riskGrade": "Degen",
  "summary": "...",
  "scenarios": [
    "Bull: ...",
    "Base: ...",
    "Bear: ..."
  ]
}
```

### 최소 구현 흐름
1. 요청 파라미터(`ca`, `chain`) 검증
2. `bot.analyze({ ca, chain })` 실행
3. ACP가 기대하는 JSON으로 응답

---

## 2) Virtuals ACP에 함수 스키마 등록

`app.virtuals.io`에서 Agent 설정으로 이동해서 Custom Function을 추가합니다.

1. **Function Name**: `virtuals_token_analyst`
2. **Description**: 토큰 CA 분석 함수 설명 입력
3. **Parameters Schema**: `functions/virtualsTokenAnalyst.function.json`의 `parameters` 블록 사용
4. **Return Schema**: 같은 파일의 `returns` 블록 사용

> 파일 전체를 참고해 등록하면 가장 안전합니다.

---

## 3) Function 실행 엔드포인트 연결

ACP 함수 설정에서 실행 URL(또는 webhook URL)에 1단계에서 만든 서버 엔드포인트를 넣습니다.

- URL: `https://<your-domain>/api/virtuals/token-analyst`
- Method: `POST`
- Headers(권장):
  - `Content-Type: application/json`
  - `Authorization: Bearer <YOUR_INTERNAL_TOKEN>`

보안상 내부 토큰 검증 로직을 서버에 넣는 걸 권장합니다.

---

## 4) 에이전트 프롬프트 연결

ACP 에이전트의 시스템 프롬프트에 아래 파일 내용을 반영합니다.

- `prompts/virtuals-analyst-system-prompt.md`

핵심은 다음 3가지를 응답에 강제하는 것:
1. Buy/Watch/Avoid
2. Safe/Degen/Rug
3. Bull/Base/Bear 시나리오

---

## 5) ACP 테스트 시나리오

### 테스트 입력
- "이 CA 분석해줘: So11111111111111111111111111111111111111112"

### 기대 결과
- 함수 호출 발생
- `ca`, `chain` 파라미터가 서버로 전달됨
- 최종 채팅 응답에 행동 지시(사라/지켜봐라/마라)와 리스크가 포함됨

---

## 6) 자주 막히는 포인트 (실전)

1. **Mock 데이터가 그대로 나옴**
   - 원인: 실 API Provider 미연결
   - 해결: `MarketDataProvider`, `OnchainDataProvider`, `SocialDataProvider` 실제 구현 주입

2. **함수는 등록됐는데 호출 안 됨**
   - 원인: 시스템 프롬프트/툴 선택 규칙 미흡
   - 해결: "CA 입력 시 `virtuals_token_analyst`를 우선 호출" 규칙 명시

3. **ACP 응답 파싱 실패**
   - 원인: 반환 JSON 구조 불일치
   - 해결: `functions/virtualsTokenAnalyst.function.json`의 returns 스키마와 100% 일치

4. **429/Rate limit**
   - 원인: 외부 API 과호출
   - 해결: 15~60초 캐싱 + 백오프 재시도 + 체인별 쿼터 분리

---

## 7) 운영 체크리스트

- [ ] API 키를 코드에 하드코딩하지 않았는가
- [ ] 함수 엔드포인트 인증 토큰 검증이 있는가
- [ ] 외부 API 실패 시 graceful fallback 메시지가 있는가
- [ ] 응답에 투자 조언 면책 문구가 들어가는가
- [ ] 로그에 CA/체인/지연시간/실패사유를 남기는가

---

## 8) 업로드 직후 권장 튜닝

1. **출력 일관성 강화**: `formatReportForChat` 포맷을 ACP 최종 응답 템플릿으로 고정
2. **체인별 전략 분리**: Solana/EVM 분석 규칙 분기
3. **리스크 기준 보정**: 초기 1주간 실제 결과와 비교해 score threshold 보정

이 순서대로 하면 "코드 작성 → ACP 함수 등록 → 실제 채팅 호출"까지 바로 연결할 수 있습니다.
