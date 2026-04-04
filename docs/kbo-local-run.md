# KBO Monitor 로컬 실행 가이드

화면만 빠르게 보고 싶다면 아래 한 줄이 가장 쉽습니다.

```bash
./scripts/run-kbo-local.sh
```

실행 후 브라우저에서 아래 주소를 열어주세요.

- Expo Web: `http://localhost:8081`

---

## 수동 실행 방법

### 1) 서버 실행

```bash
npm --prefix server run dev
```

확인:

```bash
curl http://localhost:4000/api/kbo/games/today
curl "http://localhost:4000/api/kbo/games/20260404-LG-DOO"
curl "http://localhost:4000/api/kbo/leaders?category=hr"
```

### 2) 앱(웹) 실행

네트워크 제약이 있는 환경에서는 Expo가 원격 메타데이터를 읽다가 실패할 수 있어서, 오프라인 모드를 같이 제공합니다.

```bash
npm --prefix app run web:offline
```

성공 시 브라우저에서 KBO 화면 확인 순서:

1. Home
2. KBO 실시간 대시보드
3. 경기 카드 클릭
4. 경기 상세(라인스코어 + 이벤트 타임라인)

## 3) 실시간 전략

- 기본: 10초 폴링
- 가능할 때: SSE(`EventSource`) + 폴링 병행
- SSE 엔드포인트: `/api/kbo/stream/:gameId`

---

## 4) 화면이 안 뜰 때(이 환경용)

브라우저 표시가 안 되는 환경에서도 아래 스모크 스크립트로
- 서버 API 응답
- Expo web 오프라인 부팅
까지는 자동 검증할 수 있습니다.

```bash
./scripts/smoke-kbo.sh
```
