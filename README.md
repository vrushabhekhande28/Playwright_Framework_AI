# Playwright Test Automation Framework

This repository contains a Playwright and TypeScript test framework for web, API, and utility tests. It tests configured applications and APIs; it is **not** an application deployment project and does not deploy the application under test.

## Contents

- [Prerequisites](#prerequisites)
- [Set up locally](#set-up-locally)
- [Run tests](#run-tests)
- [Test selection and tags](#test-selection-and-tags)
- [Configuration and secrets](#configuration-and-secrets)
- [Reports](#reports)
- [Run in Jenkins](#run-in-jenkins)
- [Run in GitHub Actions](#run-in-github-actions)
- [Optional Docker run](#optional-docker-run)
- [Manage dependencies](#manage-dependencies)
- [Project structure](#project-structure)

## Prerequisites

- Node.js 22.x and npm. Node 22 is the version used by the optional Docker image.
- Git.
- Microsoft Edge for local Windows runs. Playwright can install the browser as shown below.
- A Jenkins Windows agent with Node.js/npm on its `PATH` for the Jenkins pipeline.
- Docker Desktop only if using the optional Docker workflow.

## Set up locally

From the repository root in PowerShell:

```powershell
npm ci
npx playwright install msedge

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
```

Edit `.env` with the target URLs and test credentials before running web tests. Keep real credentials out of Git.

## Run tests

Run all tests with the configured Microsoft Edge project:

```powershell
npx playwright test --project=msedge
```

Run a tagged group:

```powershell
npx playwright test --project=msedge --grep="@sanity"
```

Run one spec file:

```powershell
npx playwright test tests/web/login.spec.ts --project=msedge
```

Run one test case by title:

```powershell
npx playwright test tests/web/login.spec.ts --project=msedge --grep="TC05 - Logout after successful login"
```

Run headed on a local interactive desktop:

```powershell
npx playwright test tests/web/login.spec.ts --project=msedge --headed
```

Use `--list` to see which tests a command will select without running them:

```powershell
npx playwright test tests/web/login.spec.ts --project=msedge --list
```

The Playwright configuration uses headless mode when `CI=1`; `--headed` explicitly requests a visible browser.

## Test selection and tags

The Jenkins `TEST_SUITE` parameter maps to title tags as follows:

| Jenkins value | Playwright tag |
| --- | --- |
| `test:end-to-end` | `@end-to-end` |
| `test:master` | `@master` |
| `test:sanity` | `@sanity` |
| `test:regression` | `@regression` |
| `test:api` | `@api` |
| `test:web` | `@web` |

Add the relevant tag to a test title to include it in a tagged suite. For example:

```typescript
test('TC06 - Example @sanity @web', async ({ page }) => {
    await page.goto('https://example.com');
});
```

`TEST_FILE` in Jenkins is an optional path such as `tests/web/login.spec.ts`. When supplied, it runs that spec file and takes precedence over `TEST_SUITE`. It runs every test in the selected file; use Playwright's `--grep` option to filter to one test title.

## Configuration and secrets

Copy `.env.example` to `.env` for local runs. The supported settings are:

| Variable | Purpose |
| --- | --- |
| `BASE_URL` | Base URL of the web application; required by the web fixture. |
| `LOGIN_URL` | Login path, relative to `BASE_URL`. |
| `ORANGEHRM_USERNAME` | Web test account username. |
| `ORANGEHRM_PASSWORD` | Web test account password. |
| `API_BASE_URL` | API base URL; defaults to the project's Fake Store API route if unset. |
| `TEST_ENV` | Optional environment label used in reports. |
| `TEST_AUTHOR` | Optional author label used in custom reports. |

Jenkins receives the username and password from credentials with IDs `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD`. Do not put real passwords in `.env.example`, source files, or console logs.

For tests against another deployment, set `BASE_URL`, `LOGIN_URL`, and `API_BASE_URL` to that environment. This framework runs tests against those endpoints; it does not provision or deploy them.

## Reports

Playwright creates these outputs:

- `reports/index.html` — Playwright HTML report.
- `reports/results.xml` — JUnit XML for Jenkins.
- `custom-report/` — custom HTML report.
- `allure-results/` — raw Allure results; Jenkins generates the browsable Allure report.
- `test-results/` — test output, screenshots, traces, and attachments.

The web page fixture forwards browser console messages to the test process output with prefixes such as `[browser:log]` and `[browser:error]`. Jenkins displays that output in the build console.

Open the Playwright HTML report locally with:

```powershell
npx playwright show-report reports
```

Generated reports can contain environment details and test data. Review them before committing or sharing.

## Run in Jenkins

The pipeline is defined in [`Jenkinsfile`](./Jenkinsfile). It runs directly on Windows; it does not use Docker.

### Jenkins prerequisites

Install these plugins:

- Pipeline
- Git
- Credentials Binding
- JUnit
- HTML Publisher
- Allure Report

Configure Node.js and npm so they are available to the Windows account running the Jenkins agent. Add the Jenkins credentials `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD`. Configure an Allure Commandline tool in **Manage Jenkins → Tools** with the exact name `Allure Commandline installations`.

### Create the job

1. Select **New Item → Pipeline**.
2. Under **Pipeline**, choose **Pipeline script from SCM** and **Git**.
3. Use repository URL `https://github.com/vrushabhekhande28/Playwright_Framework_AI.git`, branch `*/main`, and script path `Jenkinsfile`.
4. Save, then select **Build with Parameters**.

The build parameters let you choose the suite, optional spec path, browser, run mode, and target URLs. The browser project currently supported is `msedge`.

`MODE=headless` works on a Windows service agent. `MODE=headed` requires an interactive Windows desktop agent; a browser launched by a service may not be visible. The pipeline clears generated report folders before a run and publishes JUnit, HTML, and Allure reports afterward.

## Run in GitHub Actions

The workflow is [playwright.yml](./.github/workflows/playwright.yml). It builds and runs the Docker image on GitHub-hosted Linux runners and uploads the generated reports as workflow artifacts.

For web tests, add repository secrets named `ORANGEHRM_USERNAME` and `ORANGEHRM_PASSWORD`. Start a manual run from **Actions → Playwright Tests → Run workflow** and choose the suite, browser, and mode. The workflow's automatic push and pull-request triggers currently target `master`; update the workflow if the repository's default branch is `main`.

## Optional Docker run

Docker is optional for local runs and is not used by the Jenkinsfile. The Docker image is used by the GitHub Actions workflow and can also be run locally.

1. Start Docker Desktop with Linux containers enabled.
2. Create and configure `.env` as described above.
3. From the repository root, run:

```powershell
docker compose run --build --rm tests
```

To select a different tagged suite:

```powershell
$env:TEST_SUITE = 'test:api'
docker compose run --build --rm tests
Remove-Item Env:TEST_SUITE
```

The container runner supports the same suite tags and the `msedge` project. Headed Docker runs use a virtual display and do not show a browser window on the Windows desktop.

## Manage dependencies

`package.json` declares dependencies and `package-lock.json` locks the resolved versions.

- Use `npm ci` for a clean, reproducible install from the lock file.
- Add a runtime package with `npm install <package>`.
- Add a development/test tool with `npm install --save-dev <package>`.
- Commit both `package.json` and `package-lock.json` after dependency changes.
- Review updates with `npm outdated`; use `npm update <package>` only when you intend to update within the version ranges in `package.json`.
- When updating Playwright, reinstall its browser with `npx playwright install msedge` and run the relevant tests.
- Review `npm audit` findings before applying fixes; test dependency updates before merging.

Do not commit `node_modules/`. Use `npm ci` in CI rather than relying on a developer's local install.

## Project structure

| Path | Purpose |
| --- | --- |
| `tests/` | Playwright specs grouped by web, API, and utility area. |
| `pages/` | Page-object classes used by web tests. |
| `fixtures/` | Shared Playwright fixtures, including page objects and browser console logging. |
| `api/` | API-related helpers and modules. |
| `utils/` | Shared utilities, API helpers, and custom reporting. |
| `testdata/` | Test data. |
| `prompts/` | Prompt files used by the project. |
| `playwright.config.ts` | Test discovery, browser project, retries, and reporters. |
| `Jenkinsfile` | Direct Windows Jenkins pipeline. |
| `Dockerfile`, `compose.yaml`, `scripts/` | Optional Docker runner used locally and by GitHub Actions. |
| `.env.example` | Template for local environment settings; never store real secrets here. |
