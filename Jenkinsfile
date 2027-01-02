pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    environment {
        NAMESPACE = 'dripcare'
        FRONTEND_IMAGE = 'dripcare-frontend:latest'
        BACKEND_IMAGE = 'dripcare-backend:latest'
    }

    stages {
        stage('Checkout Code') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    echo "Building Frontend & Backend Docker images (Build #${BUILD_NUMBER})..."
                    docker build -t ${FRONTEND_IMAGE} -t dripcare-frontend:${BUILD_NUMBER} .
                    docker build -t ${BACKEND_IMAGE} -t dripcare-backend:${BUILD_NUMBER} ./backend
                '''
            }
        }

        stage('Import Images to Kubernetes (containerd)') {
            steps {
                sh '''
                    docker save ${FRONTEND_IMAGE} | sudo ctr -n k8s.io images import -
                    docker save ${BACKEND_IMAGE} | sudo ctr -n k8s.io images import -
                '''
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh '''
                    kubectl apply -f k8s/01-namespace.yaml

                    # Preserve live cluster secrets (e.g. RESEND_API_KEY); only create if missing
                    if ! kubectl get secret dripcare-secrets -n ${NAMESPACE} >/dev/null 2>&1; then
                        kubectl apply -f k8s/02-secret.yaml
                    else
                        echo "dripcare-secrets already exists; keeping live secrets intact."
                    fi

                    kubectl apply -f k8s/03-configmap.yaml
                    kubectl apply -f k8s/04-postgres-pvc.yaml
                    kubectl apply -f k8s/05-postgres.yaml
                    kubectl apply -f k8s/06-backend.yaml
                    kubectl apply -f k8s/07-frontend.yaml
                    kubectl apply -f k8s/08-ingress.yaml
                '''
            }
        }

        stage('Rollout & Health Check') {
            steps {
                sh '''
                    kubectl rollout restart deployment/dripcare-frontend deployment/dripcare-backend -n ${NAMESPACE}
                    kubectl rollout status deployment/dripcare-frontend -n ${NAMESPACE} --timeout=120s
                    kubectl rollout status deployment/dripcare-backend -n ${NAMESPACE} --timeout=120s
                    kubectl get pods -n ${NAMESPACE}
                '''
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f || true'
        }
        success {
            echo "DripCare Build #${BUILD_NUMBER} deployed successfully!"
        }
        failure {
            echo "DripCare Build #${BUILD_NUMBER} failed. Check console logs."
        }
    }
}
