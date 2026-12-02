pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 60, unit: 'MINUTES')
    }

    parameters {
        choice(
            name: 'TEST_SUITE',
            choices: [
                'test:end-to-end',
                'test:master',
                'test:sanity',
                'test:regression',
                'test:api',
                'test:web'
            ],
            description: 'Playwright test suite'
        )
        choice(
            name: 'BROWSER',
            choices: ['msedge'],
            description: 'Playwright browser'
        )
        choice(
            name: 'MODE',
            choices: ['headless', 'headed'],
            description: 'Playwright run mode'
        )
        string(
            name: 'BASE_URL',
            defaultValue: 'https://opensource-demo.orangehrmlive.com',
            description: 'Web application base URL'
        )
        string(
            name: 'LOGIN_URL',
            defaultValue: '/web/index.php/auth/login',
            description: 'Web login path'
        )
        string(
            name: 'API_BASE_URL',
            defaultValue: 'https://fakestoreapi.com',
            description: 'API base URL'
        )
    }

    environment {
        CI = '1'
        TEST_ENV = 'QA'
    }

    stages {
        stage('Validate Jenkins agent') {
            steps {
                bat 'docker version'
            }
        }

        stage('Build Playwright image') {
            steps {
                bat 'docker build --tag playwright-framework-tests .'
            }
        }

        stage('Run Playwright tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'ORANGEHRM_USERNAME', variable: 'ORANGEHRM_USERNAME'),
                    string(credentialsId: 'ORANGEHRM_PASSWORD', variable: 'ORANGEHRM_PASSWORD')
                ]) {
                    bat '''
                        @echo off
                        if not exist "test-results" mkdir "test-results"
                        if not exist "reports" mkdir "reports"
                        if not exist "custom-report" mkdir "custom-report"
                        if not exist "allure-results" mkdir "allure-results"

                        docker run --rm --init --shm-size=1gb ^
                            --env CI ^
                            --env TEST_SUITE ^
                            --env BROWSER ^
                            --env MODE ^
                            --env BASE_URL ^
                            --env LOGIN_URL ^
                            --env API_BASE_URL ^
                            --env TEST_ENV ^
                            --env ORANGEHRM_USERNAME ^
                            --env ORANGEHRM_PASSWORD ^
                            --volume "%WORKSPACE%/test-results:/app/test-results" ^
                            --volume "%WORKSPACE%/reports:/app/reports" ^
                            --volume "%WORKSPACE%/custom-report:/app/custom-report" ^
                            --volume "%WORKSPACE%/allure-results:/app/allure-results" ^
                            playwright-framework-tests
                    '''
                }
            }
        }
    }

    post {
        always {
            junit(
                testResults: 'reports/results.xml',
                allowEmptyResults: true
            )

            publishHTML([
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'reports',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report'
            ])

            allure([
                commandline: 'Allure Commandline installations',
                includeProperties: false,
                jdk: '',
                results: [[path: 'allure-results']]
            ])

            archiveArtifacts(
                artifacts: 'reports/**,test-results/**,custom-report/**,allure-results/**',
                allowEmptyArchive: true,
                fingerprint: true
            )
        }

        success {
            echo 'Playwright tests passed.'
        }

        failure {
            echo 'Playwright tests failed. Review the Jenkins reports and build logs.'
        }
    }
}
