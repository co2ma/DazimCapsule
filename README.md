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
| 배포 | Vercel(프론트엔드), Mac의 Jenkins와 Docker Compose(백엔드 및 PostgreSQL) |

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

### Mac에서 Jenkins로 백엔드 배포

Mac에서는 Spring Boot와 PostgreSQL을 실행하고, 프론트엔드는 Vercel에서 배포합니다. Jenkins는 [compose.backend.yaml](compose.backend.yaml)로 백엔드 이미지를 빌드하고 임시 PostgreSQL과 함께 기동해 OpenAPI 응답을 확인합니다. `main`의 검증이 통과하면 같은 커밋 태그의 이미지를 운영 Compose 프로젝트 `dazimcapsule-backend`에 올립니다.

1. Mac에 Docker Desktop을 설치하고 실행합니다. Docker Desktop과 같은 macOS 로그인 계정으로 Jenkins 에이전트를 실행한 뒤 `dazim-mac` 라벨을 붙입니다. 에이전트 계정에서 아래 명령이 동작하는지 확인합니다. Mac 재시작 후에도 서비스를 사용하려면 해당 계정 로그인 시 Docker Desktop과 Jenkins 에이전트가 시작되도록 설정합니다.

   ```bash
   docker --context desktop-linux version
   docker --context desktop-linux compose version
   ```

2. Jenkins에서 저장소를 **Multibranch Pipeline**으로 등록하고 Script Path를 `Jenkinsfile`로 지정합니다. 운영 Docker에 접근하는 에이전트이므로 신뢰하는 브랜치만 이 에이전트에서 실행하도록 제한합니다. 외부 PR 빌드는 이 에이전트에서 실행하지 않습니다.
3. 저장소 루트에서 아래 명령으로 환경 파일을 만듭니다. 파일은 에이전트 계정 홈에 두고 DB 비밀번호와 SMTP 값을 입력합니다.

   ```bash
   mkdir -p "$HOME/.config/dazimcapsule"
   if [ ! -e "$HOME/.config/dazimcapsule/backend.env" ]; then
     install -m 600 backend/deploy.env.example "$HOME/.config/dazimcapsule/backend.env"
   fi
   ```

4. 처음 올릴 때는 Jenkins에서 `main` 작업을 실행합니다. Jenkins 설정 전 Mac에서 직접 확인하려면 아래 명령으로 동일한 구성을 올릴 수 있습니다.

   ```bash
   IMAGE_TAG="$(git rev-parse HEAD)" docker --context desktop-linux compose \
     -f compose.backend.yaml \
     --env-file "$HOME/.config/dazimcapsule/backend.env" \
     -p dazimcapsule-backend up -d --build --wait

   curl --fail http://127.0.0.1:8080/v3/api-docs
   ```

Compose는 기본으로 API를 Mac의 `127.0.0.1:8080`에 바인딩합니다. Mac에서 실행하는 HTTPS 리버스 프록시 또는 터널의 업스트림으로 이 주소를 사용합니다. PostgreSQL은 Compose 네트워크 내부에서 실행되며 데이터는 운영 프로젝트의 볼륨에 저장됩니다. 기존 DB를 옮긴다면 백업을 복원한 뒤 트래픽과 예약 발송을 새 서버로 전환합니다.

### Vercel에서 프론트엔드 배포

1. 기존 Vercel 프로젝트를 GitHub의 `co2ma/DazimCapsule`에 연결합니다. **Root Directory**는 `frontend`, Production 브랜치는 `main`입니다.
2. Mac 백엔드의 공개 HTTPS 주소를 브라우저에서 확인한 뒤, Vercel **Production**의 `NEXT_PUBLIC_API_URL`에 그 주소를 넣습니다. 예를 들어 `https://api.example.com`입니다. Preview에도 같은 백엔드를 연결하려면 Preview 환경에 별도로 설정합니다.
3. 환경 변수 저장 후 프로덕션을 다시 배포합니다. 서비스에서 캡슐 생성과 편지 작성 화면을 열어 API 연결을 확인합니다.

### 로컬에서 전체 서비스 실행

프론트엔드까지 한 번에 띄울 때는 저장소 루트의 [compose.yaml](compose.yaml)을 사용합니다.

```bash
cp deploy.env.example deploy.env
docker compose --env-file deploy.env -p dazimcapsule-local up -d --build --wait
```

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
