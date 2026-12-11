# 다짐 캡슐 — 미래의 나에게 보내는 편지

<img width="1024" height="348" alt="다짐 캡슐" src="https://github.com/user-attachments/assets/c1b21e66-cf48-47c3-a072-92a622c9c470" />

다짐 캡슐은 정해진 날짜에 편지를 보내는 타임캡슐 서비스입니다. 캡슐을 만들면 공유할 수 있는 고유 링크가 발급됩니다. 링크를 받은 사람은 이름, 이메일, 메시지를 남길 수 있고, 개봉일이 되면 서버가 편지를 모아 이메일로 발송합니다.

[다짐 캡슐 서비스](https://dazim-capsule.vercel.app)

## 프로젝트 구조

```text
DazimCapsule/
├── frontend/   # Next.js 화면과 API 클라이언트
├── backend/    # Spring Boot API, DB 마이그레이션, 이메일 발송
└── README.md
```

| 영역 | 기술 |
| --- | --- |
| 프론트엔드 | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion, Axios |
| 백엔드 | Java 21, Spring Boot 4, Gradle, Spring Data JPA, PostgreSQL, Flyway, Spring Scheduling, Spring Mail |
| 배포 | Vercel(프론트엔드), Jenkins와 Docker Compose(전체 서비스) |

프론트엔드는 `frontend/app/`에서 캡슐 생성, 링크 공유, 메시지 작성 및 제출 완료 화면을 제공합니다. 백엔드는 `backend/src/main/resources/db/migration/`의 Flyway 마이그레이션으로 스키마를 관리합니다. 발송 스케줄러는 서버 시간 기준 매일 00:30에 실행됩니다.

## 로컬 실행

### 백엔드

Docker와 Docker Compose가 필요합니다. 저장소 루트에서 실행합니다.

```bash
cd backend
cp .env.example .env
docker build -t dazimcapsule:latest .
docker compose up -d
```

PowerShell에서는 `Copy-Item .env.example .env`로 환경 변수 파일을 복사할 수 있습니다. 실제 이메일 발송이 필요하면 `backend/.env`에 SMTP 값을 입력합니다. API는 [http://localhost:8080](http://localhost:8080), Swagger UI는 [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)에서 접근할 수 있습니다.

Java 21로 직접 실행하려면 `backend/`에서 PostgreSQL을 먼저 실행하고, `.env`의 `DB_URL`을 호스트에서 접근할 수 있는 주소(예: `jdbc:postgresql://localhost:5432/dazim`)로 설정한 뒤 `./gradlew bootRun`을 실행합니다. Windows에서는 `.\gradlew.bat bootRun`을 사용합니다.

### 프론트엔드

Node.js 22와 pnpm 10.34.10을 사용합니다. `frontend/.env.local`을 만들고 백엔드 주소를 지정합니다.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
```

저장소 루트에서 실행한 뒤 [http://localhost:3000](http://localhost:3000)을 엽니다.

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

프론트엔드 프로덕션 빌드는 `frontend/`에서 `pnpm build`, 백엔드 테스트는 `backend/`에서 `./gradlew test`(Windows는 `.\gradlew.bat test`)로 실행합니다.

## API

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| `POST` | `/makeForm` | 캡슐 생성 (`uniqueLink`, `expirationDate`) |
| `GET` | `/form/{link}` | 캡슐 링크 유효성 확인 |
| `POST` | `/form/{link}` | 편지 제출 (`name`, `email`, `body`) |

## 배포

### Vercel

Vercel 프로젝트의 **Root Directory**는 `frontend`, 운영 브랜치는 `main`으로 설정합니다. `NEXT_PUBLIC_API_URL`은 브라우저에서 접근할 수 있는 백엔드 주소입니다. Vercel에서 `package.json`의 pnpm 버전까지 고정하려면 프로젝트 환경 변수에 `ENABLE_EXPERIMENTAL_COREPACK=1`을 설정합니다.

### Jenkins와 Docker Compose

루트의 `Jenkinsfile`은 브랜치마다 프론트엔드와 백엔드 이미지를 빌드합니다. 임시 PostgreSQL을 포함해 서비스를 띄운 뒤 프론트 페이지와 백엔드 OpenAPI 응답을 확인합니다. 검증을 통과한 `main`만 운영 서버의 Compose 프로젝트 `dazimcapsule`에 배포합니다.

1. Jenkins에서 저장소를 **Multibranch Pipeline**으로 등록하고 Script Path를 `Jenkinsfile`로 지정합니다. 프로젝트에서 신뢰하는 브랜치를 빌드 대상으로 설정합니다.
2. **Linux** 에이전트에 Docker Engine과 `up --wait`를 지원하는 Docker Compose v2를 설치합니다. 검증용 에이전트에 `docker-ci`, 운영 서버의 Docker를 사용하는 전용 에이전트에 `dazim-production` 라벨을 붙입니다. 운영 에이전트는 승인된 운영 작업에서만 접근할 수 있도록 Jenkins에서 제한합니다.
3. 운영 서버에 [deploy.env.example](deploy.env.example)을 복사해 `/etc/dazimcapsule/deploy.env`를 만들고 운영 에이전트 계정에 읽기 권한을 줍니다. DB 비밀번호와 SMTP 설정을 입력합니다. `NEXT_PUBLIC_API_URL`은 프론트엔드 **빌드 시** 포함되므로 외부에서 접근할 API 주소를 지정합니다.
4. 기본 바인딩은 `127.0.0.1`입니다. 외부에 공개할 경우 리버스 프록시에서 프론트엔드와 API 주소를 각각 3000번과 8080번 포트에 연결하고 HTTPS를 설정합니다. PostgreSQL 포트는 호스트에 공개되지 않습니다.

Jenkins 없이 같은 구성으로 실행하려면 저장소 루트에서 아래 명령을 실행합니다.

```bash
cp deploy.env.example deploy.env
# 배포 환경에 맞게 deploy.env 편집
docker compose --env-file deploy.env -p dazimcapsule up -d --build --wait
```

운영 PostgreSQL 데이터는 `dazimcapsule` Compose 프로젝트의 볼륨에 저장됩니다. 기존 `backend/docker-compose.yml`로 운영 중인 서버를 전환할 때는 DB를 백업하고 새 DB에 복원한 후 트래픽을 전환합니다.

## Git Flow

| 브랜치 | 시작점 | PR 대상 |
| --- | --- | --- |
| `main` | 운영 배포 기준 브랜치 | |
| `develop` | 다음 릴리스의 변경사항을 모으는 브랜치 | |
| `feature/<작업명>` | `develop` | `develop` |
| `release/<버전>` | `develop` | `main`, `develop` |
| `hotfix/<작업명>` | `main` | `main`, `develop` |

새 기능은 `git switch develop`로 시작하고, 최신 변경사항을 받은 뒤 `git switch -c feature/<작업명>`으로 브랜치를 만듭니다. 릴리스와 핫픽스는 GitHub에서 **Create a merge commit**으로 병합하고 두 대상 브랜치에 반영합니다. 정식 배포 버전은 `main`의 릴리스 커밋에 `v1.2.3` 형식의 태그를 붙입니다.

백엔드의 기존 이슈와 PR은 [이전 백엔드 저장소](https://github.com/co2ma/DazimCapsule-backend)에서 확인할 수 있습니다.
