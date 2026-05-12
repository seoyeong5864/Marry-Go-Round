pipeline {
    agent any

    environment {
        DEPLOY_DIR = '/opt/marry-go-round'
        COMPOSE_PROFILES = 'prod'
    }

    stages {
        stage('Server Check') {
            steps {
                sh 'docker --version'
                sh 'java -version'
                sh 'java -version 2>&1 | grep "17"'
                echo '배포 노드 도구 버전 확인 완료'
            }
        }

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Deploy Compose') {
            steps {
                sh """
                  docker compose --env-file ${DEPLOY_DIR}/.env down --remove-orphans || true

                  docker rm -f marry-go-round-rabbitmq marry-go-round-redis marry-go-round-postgres marry-go-round-api marry-go-round-ai marry-go-round-nginx 2>/dev/null || true

                  docker compose --env-file ${DEPLOY_DIR}/.env up -d --build
                """
            }
        }

        stage('Health Check') {
            steps {
                script {
                    retry(10) {
                        sh 'sleep 10'
                        sh 'curl -fsS http://localhost/actuator/health'
                    }
                }
            }
        }
    }

    post {
        success {
            echo "배포 성공"
        }
        failure {
            echo '배포 실패: Jenkins 로그를 확인해주세요'
        }
    }
}