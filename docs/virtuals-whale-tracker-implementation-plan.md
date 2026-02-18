# Virtuals Protocol On-Chain Whale Tracker (Codex 5.3) — Implementation Plan

## 1) Executive Summary
이 문서는 제안요청서(RFP)를 실제 개발/배포 가능한 형태로 구체화한 실행 계획입니다. 초기 타깃 체인은 **Base**로 설정하고, `Top 10 Holder Tracking + Real-time Transfer Monitoring + Codex Narrative Analysis`를 핵심 기능으로 구성합니다.

핵심 결과물:
- 온체인 리스너/분석 백엔드
- Virtuals GAME SDK 연동 가능한 에이전트 인터페이스
- Codex 5.3 시스템 프롬프트/페르소나 구성
- 사용자 명령어(`/watch`, `/status`) 지원
- ACP 런칭을 위한 운영/측정 지표

---

## 2) Target Architecture

### 2.1 Components
1. **Command API Layer**
   - Virtuals Chat에서 명령 수신
   - `/watch [CA]`, `/status` 처리
2. **Token Intelligence Service**
   - CA 유효성 검사
   - Top 10 홀더 스냅샷 계산 및 캐시
3. **Realtime Listener Service**
   - WebSocket 기반 Transfer/Event 모니터링
   - 노이즈 필터링 및 이벤트 정규화
4. **Whale Behavior Analyzer (Codex 5.3)**
   - Raw JSON → 요약 Feature 추출
   - 히스토리 컨텍스트 결합 후 내러티브 생성
5. **Alert Router**
   - 중요도(High/Medium/Low) 스코어링
   - 텍스트 + 이모지 + 태그 포맷으로 알림 전송
6. **Storage**
   - Redis: 실시간 상태/큐/캐시
   - PostgreSQL: 이벤트 히스토리, 고래 프로파일, 성능 지표

### 2.2 Data Flow
1. 사용자가 `/watch 0xTokenAddress` 입력
2. 백엔드가 토큰 메타/홀더 분포 조회 후 Top 10 주소 저장
3. WebSocket 리스너가 관련 이벤트를 수신
4. 필터링/중복 제거 후 whale 관련 거래만 분석 큐에 적재
5. Codex 5.3이 맥락 기반 해석 생성
6. 중요도와 함께 사용자 채널로 알림 발행

---

## 3) Technical Design Details

### 3.1 Chain & Providers (Base)
- Primary RPC: Alchemy/Base Mainnet (HTTPS + WSS)
- Fallback RPC: Base Public + 1개 상용 백업
- Indexing Option: Alchemy Transfers API (초기 구현 속도 최적화)

### 3.2 Top 10 Holder Logic
- 주기: 10~30분 스냅샷(트래픽/비용에 맞춰 조정)
- 제외 룰:
  - Dead/Burn address
  - LP/Pool, CEX Hot wallet(라벨링 가능한 경우)
  - 컨트랙트 주소(옵션: 전략적으로 포함 가능)
- 저장 구조:
  - `watchlist(token_ca, chain, created_at, active)`
  - `token_holders_snapshot(token_ca, block_number, holder, balance, rank)`

### 3.3 Realtime Filtering
- Event Type: ERC-20 `Transfer`
- Noise Rule 기본값:
  - 절대량 임계치 미만 제외 (예: circulating supply의 0.01% 미만)
  - 단기간 다중 분할 전송은 집계 후 1건으로 합침
  - 명백한 스팸 패턴(새 지갑 난사) 제외
- Detection Examples:
  - Whale → CEX 입금 추정: 매도 압력 증가 신호
  - CEX/브릿지 → Whale: 매집 시그널
  - Whale 간 대량 이동: 리밸런싱 또는 OTC 가능성

### 3.4 Codex 5.3 Narrative Engine
입력(JSON):
- 이벤트 상세(From/To/Amount/TxHash/BlockTime)
- 해당 지갑의 과거 패턴(매도/매수 빈도, 평균 보유 기간)
- 시장 상태(최근 변동성, 거래량)

출력(자연어):
- 한 줄 요약
- 해석(맥락)
- 위험도 태그(High/Medium/Low)
- 권장 액션(관찰/주의/추가확인)

#### Example Prompt Skeleton
```text
[System]
You are a cold-headed on-chain analyst for whale behavior on Base.
Produce concise Korean alerts with:
1) event summary, 2) contextual interpretation, 3) confidence (0-100), 4) severity tag.
Avoid financial advice phrasing.

[Input JSON]
{...}

[Output Format]
🚨 [High] 3위 고래가 5,000 토큰을 Binance 추정 주소로 이동.
맥락: 지난 2회 유사 이동 이후 12시간 내 평균 -6.2% 하락.
신뢰도: 78/100 | 액션: 단기 변동성 주의.
```

---

## 4) Virtuals Protocol / GAME SDK Integration

### 4.1 Command Contract
- `/watch [CA]`
  - 토큰 감시 등록
  - 성공 시 “추적 시작 + Top 10 초기화 완료” 응답
- `/status`
  - 현재 감시 중 토큰 수
  - 토큰별 최근 고래 이벤트 및 위험도 요약

### 4.2 Runtime Model
- Chat command handler (sync)
- Background worker (async)
  - Snapshot jobs (cron)
  - Listener jobs (websocket consumers)
  - Analysis jobs (Codex calls with rate limits)

### 4.3 Fail-safe
- RPC reconnect/backoff
- Duplicate event suppression (txhash + logIndex)
- Idempotent alert dispatch

---

## 5) API Draft (Backend ↔ Virtuals Chat)

### POST `/api/watch`
Request:
```json
{ "chain": "base", "ca": "0x...", "userId": "virtuals_user_123" }
```
Response:
```json
{ "ok": true, "watchId": "w_abc", "message": "Tracking started" }
```

### GET `/api/status?userId=...`
Response:
```json
{
  "ok": true,
  "watching": [
    {
      "ca": "0x...",
      "top10UpdatedAt": "2026-01-01T12:00:00Z",
      "recentAlerts": [
        { "severity": "High", "text": "...", "ts": "..." }
      ]
    }
  ]
}
```

---

## 6) Persona Strategy

### Persona A: 냉철한 온체인 분석가
- 톤: 사실/확률/근거 중심
- 장점: 신뢰도 높은 리포팅

### Persona B: 다급한 내부고발자
- 톤: 속보 중심, 경고 강조
- 장점: 커뮤니티 참여/반응성 강화

권장: 기본 Persona A + High severity 시 Persona B 문체 일부 혼합.

---

## 7) KPI & Success Metrics
- Alert Precision@24h: 경고 후 24시간 내 방향성 적중률
- Time-to-Alert: 온체인 이벤트 발생 → 사용자 알림 지연시간
- Retention: `/watch` 사용자 7일 재방문율
- ACP Traction: 구독자 수, 메시지 참여율, 풀 유동성 지표

---

## 8) Security / Compliance Notes
- 비밀키는 KMS/Secret Manager 저장
- API rate limiting + abuse 방지
- 투자 자문으로 오해될 표현 금지(“참고 정보” 고지)

---

## 9) 4-Week Delivery Plan (RFP Mapping)

### Week 1
- 상세 아키텍처 확정
- RPC/Indexer 선정 및 비용 시뮬레이션
- 데이터 스키마/큐 설계

### Week 2
- Top 10 추출 로직 구현
- WebSocket 리스너 + 필터링 + 저장 파이프라인 구축

### Week 3
- Codex 5.3 프롬프트 최적화
- 페르소나/중요도 스코어링 튜닝
- `/watch`, `/status` 통합

### Week 4
- 테스트넷/메인넷 드라이런
- 지표 대시보드, 장애 대응 룰북
- ACP 등록 준비(소개자료/캡처 사례 포함)

---

## 10) Deliverables Checklist
- [ ] Backend Server Source
- [ ] Codex System Prompt + Parameters
- [ ] API Documentation
- [ ] User Manual (watch/status/알림 해석 가이드)
- [ ] ACP Launch Pack (성과지표/샘플 알림/포지셔닝 문구)
