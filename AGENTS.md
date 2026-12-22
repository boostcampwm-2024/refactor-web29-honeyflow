# Honeyflow — Agent Guide

노드와 노트를 연결해 지식을 정리하는 실시간 협업 스페이스.

`pnpm` monorepo · turbo · React 19 · Vite · Tailwind CSS v4 · Konva · Yjs · Hono · Node 24

## Workspace

```text
packages/frontend/       # React 클라이언트 (Konva 스페이스, Milkdown 노트)
packages/api/            # REST API (Hono, MongoDB, 벤치마크용 MySQL)
packages/collaborative/  # Yjs 협업 서버 (ws, y-protocols, Redis)
packages/loadbalancer/   # 협업 서버 라우팅 (Hono, Redis)
packages/database/       # 서버들이 함께 쓰는 Mongo 모델
packages/shared/         # 공유 타입
```

## Conventions

- 컴포넌트·페이지는 PascalCase, 훅은 `use` 접두사 camelCase, 유틸·타입·상수는 camelCase로 쓴다.
- 프론트엔드는 상대 경로 대신 `@/`로 import한다.
- 클래스보다 함수를 쓰고 싱글턴을 만들지 않는다. 서버의 외부 의존성은 `createApp`, `createRooms`처럼 인자로 넘긴다.
- 서버 코드는 Node가 빌드 없이 바로 실행한다. import에 `.ts` 확장자를 쓰고, enum처럼 지워지지 않는 문법은 쓰지 않는다.
- 주석은 코드가 말할 수 없는 맥락(외부 제약, 우회 이유, 단위)만 남긴다.
- 모달·프롬프트는 `overlay-kit`으로 연다. `useState`와 Dialog를 직접 묶지 않는다.
- 의존성 버전은 여러 패키지가 함께 쓰면 `pnpm-workspace.yaml`의 `catalog:`로 맞춘다.

## Workflow

- pnpm만 쓴다. 루트에서 `pnpm build`, `pnpm typecheck`, `pnpm lint`를 turbo로 실행한다.
- 포맷과 린트는 Biome 하나로 한다. `pnpm lint:fix`로 고친다.
- 커밋 메시지는 conventional commits(`feat:`, `fix:`, `refactor:` …)를 따른다.
- `.env`와 시크릿은 커밋하지 않는다.
