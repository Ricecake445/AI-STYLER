# Deployment Guide - Virtuals ACP Token Analyst Bot

## 1) Local
1. `npm install`
2. `.env` 작성
   - `TWITTER_BEARER_TOKEN`
   - `HELIUS_API_KEY`
   - `ALCHEMY_API_KEY`
   - `DEXSCREENER_BASE_URL=https://api.dexscreener.com`
3. 개발 실행: `npm run dev`

## 2) Cloud (AWS/GCP 공통)
1. 컨테이너 빌드
   - `docker build -t virtuals-analyst:latest .`
2. Secret Manager에 API 키 저장
3. 서비스 런타임 환경변수 주입
4. 헬스체크: `/health`

## 3) Virtuals 등록
1. `functions/virtualsTokenAnalyst.function.json` 업로드
2. 엔드포인트를 함수 핸들러에 연결
3. Telegram/Discord/X 채널 webhook 연동

## 4) 운영 체크리스트
- API Rate limit 알람 설정
- 5xx 에러율 모니터링
- 프롬프트/스코어링 버전 태깅
