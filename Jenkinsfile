pipeline {
    agent { label 'dazim-mac' }

    options {
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
    }

    stages {
        stage('Build and verify backend') {
            steps {
                sh '''
                    set -eu
                    export PATH="$HOME/.docker/bin:/usr/local/bin:/opt/homebrew/bin:/Applications/Docker.app/Contents/Resources/bin:$PATH"
                    docker --context desktop-linux version --format '{{.Server.Version}}'
                    docker --context desktop-linux compose version

                    scratch_dir=$(mktemp -d)
                    suffix=$(basename "$scratch_dir" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9')
                    project="dazimcapsule-ci-$suffix"
                    env_file="$scratch_dir/backend.env"
                    cp backend/deploy.env.example "$env_file"
                    export IMAGE_TAG="$(git rev-parse HEAD)" BACKEND_PORT=0 BACKEND_BIND_ADDRESS=127.0.0.1

                    compose() {
                        docker --context desktop-linux compose -f compose.backend.yaml --env-file "$env_file" -p "$project" "$@"
                    }

                    cleanup() {
                        compose down --volumes || true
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

        stage('Deploy backend to Mac') {
            when {
                allOf {
                    branch 'main'
                    not { changeRequest() }
                }
            }
            steps {
                sh '''
                    set -eu
                    export PATH="$HOME/.docker/bin:/usr/local/bin:/opt/homebrew/bin:/Applications/Docker.app/Contents/Resources/bin:$PATH"
                    export IMAGE_TAG="$(git rev-parse HEAD)"
                    env_file="$HOME/.config/dazimcapsule/backend.env"
                    test -r "$env_file" || {
                        echo "Missing or unreadable $env_file" >&2
                        exit 1
                    }

                    docker --context desktop-linux compose -f compose.backend.yaml --env-file "$env_file" -p dazimcapsule-backend up --detach --no-build --wait --wait-timeout 180
                    docker --context desktop-linux compose -f compose.backend.yaml --env-file "$env_file" -p dazimcapsule-backend ps
                '''
            }
        }
    }
}
