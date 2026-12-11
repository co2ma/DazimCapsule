pipeline {
    agent none

    options {
        disableConcurrentBuilds()
        skipDefaultCheckout()
    }

    stages {
        stage('Build and smoke test') {
            agent { label 'docker-ci' }
            options { timeout(time: 30, unit: 'MINUTES') }
            steps {
                checkout scm
                sh '''
                    set -eu
                    scratch_dir=$(mktemp -d)
                    suffix=$(basename "$scratch_dir" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9')
                    project="dazimcapsule-ci-$suffix"
                    export IMAGE_TAG="ci-$suffix"
                    env_file="$scratch_dir/compose.env"
                    cp deploy.env.example "$env_file"
                    export FRONTEND_PORT=0 BACKEND_PORT=0

                    compose() {
                        docker compose --env-file "$env_file" -p "$project" "$@"
                    }

                    cleanup() {
                        compose down --volumes || true
                        docker image rm "dazimcapsule-frontend:$IMAGE_TAG" "dazimcapsule-backend:$IMAGE_TAG" >/dev/null 2>&1 || true
                        rm -f "$env_file"
                        rmdir "$scratch_dir"
                    }
                    trap cleanup EXIT

                    if ! compose up --detach --build --wait --wait-timeout 180; then
                        compose logs --no-color --tail 100
                        exit 1
                    fi
                    compose ps
                '''
            }
        }

        stage('Deploy production') {
            when {
                beforeAgent true
                allOf {
                    branch 'main'
                    not { changeRequest() }
                }
            }
            agent { label 'dazim-production' }
            options { timeout(time: 30, unit: 'MINUTES') }
            steps {
                checkout scm
                sh '''
                    set -eu
                    export IMAGE_TAG=$(git rev-parse --short=12 HEAD)
                    env_file=/etc/dazimcapsule/deploy.env
                    test -r "$env_file" || {
                        echo "Missing or unreadable $env_file" >&2
                        exit 1
                    }
                    docker compose --env-file "$env_file" -p dazimcapsule up --detach --build --wait --wait-timeout 180
                    docker compose --env-file "$env_file" -p dazimcapsule ps
                '''
            }
        }
    }
}
