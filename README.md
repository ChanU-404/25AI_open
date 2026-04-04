# KBO Monitor (Demo) + Deposit Advisor

이 저장소는 두 가지를 포함합니다.

1. **KBO Monitor 데모** (오늘 경기/상세/순위/리더보드)
2. 기존 **예금 어드바이저** 기능

> 지금 바로 화면부터 보고 싶다면 아래 2줄만 실행하세요.

```bash
./scripts/run-kbo-local.sh
# 브라우저에서 http://localhost:8081 열기
```

---

## 실행 전 준비

- Node.js 20+
- npm

의존성 설치:

```bash
npm --prefix server install
npm --prefix app install
```

---

## 가장 쉬운 실행 방법 (권장)

```bash
./scripts/run-kbo-local.sh
```

실행되면:
- API 서버: `http://localhost:4000`
- 웹 앱(Expo): `http://localhost:8081`

앱에서 확인 경로:
1. Home
2. **KBO 실시간 대시보드**
3. 경기 카드 클릭
4. 경기 상세

---

## 자동 점검(스모크 테스트)

```bash
./scripts/smoke-kbo.sh
```

이 스크립트가 확인하는 것:
- 서버 빌드 성공
- KBO API 응답 정상
- Expo web 오프라인 부팅 로그 정상

---

## 수동 실행

### 1) 서버

```bash
npm --prefix server run dev
```

### 2) 앱(web)

```bash
npm --prefix app run web:offline
```

---

## KBO API (mock)

- `GET /api/kbo/games/today`
- `GET /api/kbo/games/:gameId`
- `GET /api/kbo/standings`
- `GET /api/kbo/leaders?category=avg|hr|era`
- `GET /api/kbo/stream/:gameId` (SSE)

예시:

```bash
curl http://localhost:4000/api/kbo/games/today
curl "http://localhost:4000/api/kbo/games/20260404-LG-DOO"
```
