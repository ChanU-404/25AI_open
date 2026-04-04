# kbo-monitor 다음 스텝 실행 플랜 (MVP 기준)

이 문서는 저장소 부트스트랩 이후 바로 진행할 **실행 순서**를 정리합니다.

---

## 0. 목표 범위 재확인 (MVP)

- 오늘 경기 보드 (예정/진행/종료)
- 실시간 스코어/이닝 이벤트
- 팀 순위 + 최근 10경기 폼
- 선수 리더보드 (타율/홈런/ERA)
- 알림 1종 (웹푸시 또는 텔레그램)

성공 기준:
- 경기 시작 후 10~30초 이내 화면 반영
- API 95p 응답 500ms 이하(캐시 히트 기준)

---

## 1. 저장소 초기 세팅 (Day 1)

```bash
# 1) 빈 저장소 생성 후
# https://github.com/<your-org>/kbo-monitor

git clone https://github.com/<your-org>/kbo-monitor.git
cd kbo-monitor

# 2) Turborepo 초기화
pnpm dlx create-turbo@latest .

# 3) 앱/패키지 뼈대 생성
mkdir -p apps/web apps/worker packages/core packages/types packages/ui
```

권장 구조:

```text
kbo-monitor/
  apps/
    web/            # Next.js dashboard
    worker/         # ingest/normalize/scheduler
  packages/
    core/           # 도메인 로직 (지표/판정)
    types/          # 공용 타입
    ui/             # 공용 컴포넌트
  docs/
  infra/
```

---

## 2. 데이터 모델 확정 (Day 1~2)

최소 테이블(또는 컬렉션):

- `teams`
- `players`
- `games`
- `game_events`
- `standings_daily`
- `player_stats_daily`
- `source_logs` (수집 성공/실패, 지연 시간)

필수 규칙:
- 원본(raw) 저장과 정규화(normalized) 저장을 분리
- 소스별 `fetched_at`, `source_latency_ms` 보관
- idempotent upsert 지원(중복 이벤트 방지)

---

## 3. 수집 워커 1차 구현 (Day 2~4)

작업 큐:
- 경기 상태 폴링: 10~30초
- 순위/기록 갱신: 5~30분

에러 처리:
- 재시도 (예: 3회, backoff)
- 소스 장애 시 마지막 정상값 fallback
- `source_logs`에 장애 원인 기록

산출물:
- `apps/worker`에서 스케줄러 + 수집기 + 정규화기 동작

---

## 4. API 스펙 v0 확정 (Day 4~5)

엔드포인트 예시:

- `GET /api/games/today`
- `GET /api/games/:gameId`
- `GET /api/standings`
- `GET /api/players/leaders?category=avg|hr|era`
- `GET /api/stream/:gameId` (SSE)

응답 규칙:
- 서버 시간(`server_time`)과 데이터 기준 시각(`as_of`) 분리
- 캐시 히트 여부(`cache_hit`) 노출
- 실패 시 에러 코드 표준화

---

## 5. 웹 대시보드 MVP (Week 2)

화면 우선순위:
1. 홈: 오늘 경기 보드
2. 경기 상세: 스코어보드 + 이닝 이벤트 타임라인
3. 순위/리더보드

UI 원칙:
- 진행중/종료 상태를 색상으로 즉시 구분
- 실시간 갱신은 SSE 우선, 폴백은 짧은 폴링
- 모바일 우선 레이아웃

---

## 6. 운영 준비 (Week 3)

- 로깅: 요청 ID, 소스 지연, 실패율
- 알림: 오류율 임계치 초과 시 Slack/Telegram
- 비용 가드: 폴링 상한, 캐시 TTL, 야간 비활성화 작업

릴리즈 체크:
- 더미 데이터 아닌 실제 데이터로 1일 리허설
- 경기 시작/종료 시나리오 수동 검증

---

## 7. 이슈 분해 템플릿 (바로 사용)

### Epic A: Data Ingestion
- [ ] A-1 소스 커넥터 구현
- [ ] A-2 정규화 스키마 적용
- [ ] A-3 재시도/백오프

### Epic B: API
- [ ] B-1 오늘 경기 API
- [ ] B-2 순위 API
- [ ] B-3 리더보드 API
- [ ] B-4 SSE 스트림

### Epic C: Frontend
- [ ] C-1 홈 보드
- [ ] C-2 경기 상세
- [ ] C-3 순위/리더보드

### Epic D: Ops
- [ ] D-1 로깅/알림
- [ ] D-2 배포 파이프라인
- [ ] D-3 운영 런북

---

## 8. 이번 주 즉시 실행 커맨드

```bash
# 문서/설계 단계 브랜치
git checkout -b feat/bootstrap-plan

# 기본 산출물 커밋
git add .
git commit -m "docs: add kbo-monitor execution plan for MVP"
git push -u origin feat/bootstrap-plan
```

> 다음 요청에서 원하면, 이 플랜 기반으로
> 1) PostgreSQL DDL
> 2) API OpenAPI 초안
> 3) Next.js 페이지 와이어프레임
> 을 바로 생성할 수 있습니다.

---

## 9. 이번 턴 산출물

- DB 스키마 초안: `docs/kbo-monitor-ddl.sql`
- API 명세 초안: `docs/openapi/kbo-monitor-v0.yaml`
- 화면 와이어프레임: `docs/wireframes/web-mvp.md`
