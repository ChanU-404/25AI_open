# kbo-monitor 저장소 초기화 가이드

아래 순서로 새 GitHub 저장소를 생성하고 Turborepo 기반 모노레포를 초기화할 수 있습니다.

## 1) GitHub에서 빈 저장소 생성 후 클론

```bash
git clone https://github.com/<your-org>/kbo-monitor.git
cd kbo-monitor
```

- `<your-org>`는 실제 GitHub 사용자명 또는 조직명으로 바꿔야 합니다.

## 2) pnpm + Turborepo 초기화

```bash
pnpm dlx create-turbo@latest .
```

- 현재 디렉터리(`.`)에 초기 구조를 생성합니다.
- 디렉터리가 비어있지 않으면 초기화가 실패할 수 있습니다.

## 3) 첫 커밋 및 푸시

```bash
git add .
git commit -m "chore: bootstrap kbo-monitor monorepo"
git push origin main
```

## 추가 체크리스트

- Node.js LTS(권장: 20+) 설치
- pnpm 설치: `npm i -g pnpm`
- GitHub 기본 브랜치가 `main`인지 확인
- 원격 저장소 권한(푸시 권한) 확인


## 다음 단계

- 상세 실행 플랜은 `docs/kbo-monitor-next-steps.md`를 참고하세요.
