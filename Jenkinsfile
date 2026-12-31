pipeline {
    agent any
    environment {
        SERVER_IP = '125.22.74.58'
        SERVER_USER = 'ubuntu'
        PROJECT_DIR = '/home/ubuntu/tokenitize'
        SSH_KEY_ID = 'tokenitize-nova-ssh'
    }
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build') {
            steps {
                sh '''
                    export REACT_APP_ASSET_OWNER_Url=https://development.tokenitize.com
                    npm install --legacy-peer-deps
                    npm install ajv@8 --legacy-peer-deps
                    NODE_ENV=production CI=false DISABLE_ESLINT_PLUGIN=true npm run build
                '''
            }
        }
        stage('Deploy') {
            steps {
                sshagent(credentials: [SSH_KEY_ID]) {
                    sh """
                        rsync -avz --delete build/ ${SERVER_USER}@${SERVER_IP}:${PROJECT_DIR}/rwa-frontend/build/
                        ssh -o StrictHostKeyChecking=no ${SERVER_USER}@${SERVER_IP} 'cd ${PROJECT_DIR} && docker compose restart frontend'
                    """
                }
            }
        }
    }
    post {
        success {
            echo 'Frontend deployment successful!'
        }
        failure {
            echo 'Frontend deployment failed!'
        }
    }
}
