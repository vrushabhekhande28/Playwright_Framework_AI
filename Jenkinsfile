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
        string(
            name: 'TEST_FILE',
            defaultValue: '',
            description: 'Optional spec path, e.g. tests/web/login.spec.ts. When set, runs only that file.'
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
        stage('Validate Node.js') {
            steps {
                bat 'node --version && npm --version'
            }
        }

        stage('Install dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Install Microsoft Edge') {
            steps {
                bat 'npx playwright install msedge'
            }
        }

        stage('Prepare fresh reports') {
            steps {
                bat '''
                    @echo off
                    if exist "test-results" rmdir /s /q "test-results"
                    if exist "reports" rmdir /s /q "reports"
                    if exist "custom-report" rmdir /s /q "custom-report"
                    if exist "allure-results" rmdir /s /q "allure-results"
                    mkdir "test-results"
                    mkdir "reports"
                    mkdir "custom-report"
                    mkdir "allure-results"
                '''
            }
        }

        stage('Run Playwright tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'ORANGEHRM_USERNAME', variable: 'ORANGEHRM_USERNAME'),
                    string(credentialsId: 'ORANGEHRM_PASSWORD', variable: 'ORANGEHRM_PASSWORD')
                ]) {
                    script {
                        def suiteTags = [
                            'test:end-to-end': 'end-to-end',
                            'test:master': 'master',
                            'test:sanity': 'sanity',
                            'test:regression': 'regression',
                            'test:api': 'api',
                            'test:web': 'web'
                        ]
                        def selectedFile = (params.TEST_FILE ?: '').trim().replace('\\', '/')
                        def testSelectionArgument

                        if (selectedFile) {
                            def filePattern = /^tests\/[A-Za-z0-9_.\/-]+\.spec\.ts$/
                            if (!(selectedFile ==~ filePattern) || selectedFile.tokenize('/').contains('..')) {
                                error('TEST_FILE must be a .spec.ts file path inside the tests directory.')
                            }
                            if (!fileExists(selectedFile)) {
                                error("TEST_FILE does not exist: ${selectedFile}")
                            }
                            testSelectionArgument = "\"${selectedFile}\""
                        } else {
                            def tag = suiteTags[params.TEST_SUITE]
                            if (!tag) {
                                error("Unsupported test suite: ${params.TEST_SUITE}")
                            }
                            testSelectionArgument = "--grep=\"@${tag}\""
                        }

                        def headedArgument = params.MODE == 'headed' ? '--headed' : ''

                        bat """
                            @echo off
                            npx playwright test ${testSelectionArgument} --project="${params.BROWSER}" --output=test-results ${headedArgument}
                        """
                    }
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
