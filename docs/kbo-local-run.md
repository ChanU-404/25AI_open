# KBO Monitor 로컬 실행 가이드

> 이 문서는 충돌 해결 후 기준 버전입니다.

## 0) 빠른 실행 (권장)

```bash
./scripts/run-kbo-local.sh
```

또는:

```bash
make run
```

실행 후 브라우저에서 아래 주소를 열어주세요.

- Expo Web: `http://localhost:8081`

---

## 1) 수동 실행

### 1-1) 서버 실행

```bash
npm --prefix server run dev
```

### 1-2) 앱(웹) 실행

네트워크 제약 환경에서는 오프라인 모드 사용:

```bash
npm --prefix app run web:offline
```

---

## 2) API 동작 확인

```bash
curl http://localhost:4000/api/kbo/games/today
curl "http://localhost:4000/api/kbo/games/20260404-LG-DOO"
curl "http://localhost:4000/api/kbo/leaders?category=hr"
```

---

## 3) 화면 확인 순서

1. Home
2. KBO 실시간 대시보드
3. 경기 카드 클릭
4. 경기 상세(라인스코어 + 이벤트 타임라인)

---

## 4) 문제 생길 때

스모크 테스트:

```bash
./scripts/smoke-kbo.sh
```

또는:

```bash
make smoke
```

---

## 5) 실시간 전략

- 기본: 10초 폴링
- 가능할 때: SSE(`EventSource`) + 폴링 병행
- SSE 엔드포인트: `/api/kbo/stream/:gameId`
