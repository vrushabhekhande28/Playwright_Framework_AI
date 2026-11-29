# Common Utilities – Playwright + TypeScript

> **Purpose:** This document is the single source of truth for designing and implementing reusable utilities in this Playwright + TypeScript framework. Read it before creating, editing, or using a utility.

## 1. Project context

- **Automation tool:** Playwright
- **Language:** TypeScript
- **Editor:** Visual Studio Code
- **Application under test:** OrangeHRM Open Source Demo
- **Application URL:** https://opensource-demo.orangehrmlive.com/web/index.php/auth/login

Keep this distinction clear:

- **Common utilities** provide generic, reusable technical functions.
- **Page objects** contain OrangeHRM page locators and page-specific actions.
- **Tests** describe the scenario and expected behavior.

Do not put OrangeHRM selectors, menu names, or business workflows inside generic utilities.

## 2. Mandatory instructions for the AI coding assistant

Before creating or changing any utility:

1. Inspect the existing project structure and `package.json`, TypeScript configuration, and Playwright configuration.
2. Search the entire project for an existing utility or equivalent function.
3. Read this document and follow the existing project conventions.
4. Reuse or improve an existing implementation instead of creating a duplicate.
5. Use TypeScript types and meaningful names. Avoid `any` unless there is a documented reason.
6. Keep each utility focused on one responsibility.
7. Handle errors with useful messages. Do not silently swallow exceptions.
8. Do not hard-code passwords, tokens, URLs that belong in configuration, or other secrets.
9. Do not use fixed `waitForTimeout()` delays as a substitute for proper Playwright waiting.
10. Add or update tests for each utility.
11. Update the utility inventory in this document whenever a utility is added, renamed, or removed.
12. After implementation, report the files changed, how to use the utility, and the test command/results.

**Do not generate all utilities in one large change.** Implement and verify them one at a time.

## 3. Suggested folder organization

Adapt this to the existing repository; do not restructure the project unnecessarily.

```text
project-root/
├── tests/
├── pages/
├── utils/
│   ├── csv/
│   ├── data/
│   ├── date/
│   ├── file/
│   ├── logger/
│   └── api/
├── test-data/
├── config/
├── docs/
│   └── COMMON_UTILITIES.md
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── .gitignore
```

Keep utility source code under `utils/` and utility-specific tests in the repository's established test location. Avoid creating folders solely to match this example if the project already has a sensible convention.

## 4. Utility design standards

Every utility should:

- Have a clear, single purpose and a descriptive filename.
- Export named functions or a small cohesive class; follow the project's existing style.
- Accept inputs through parameters rather than relying on hidden global state.
- Return predictable, typed values.
- Validate important inputs and provide actionable error messages.
- Use asynchronous functions only when the underlying operation is asynchronous.
- Avoid duplicating functionality already provided well by Node.js or Playwright.
- Avoid application-specific selectors and business rules.
- Be straightforward to unit test.
- Include a short usage example in its documentation or test.

Do not add a third-party dependency for a small task that can be handled safely with existing Node.js APIs. If a dependency is genuinely needed, explain why and ask before adding it.

## 5. Common utility inventory and implementation order

Check the status column before starting work. Change `Planned` to `Implemented` only after code and tests are complete.

| Priority | Utility | Expected responsibility | Status |
|---|---|---|---|
| 1 | `CsvUtils` | Read CSV files, support headers, return typed row data, validate missing files and malformed data | Implemented |
| 2 | `JsonUtils` | Read and write JSON test data with clear parse and file errors | Planned |
| 3 | `TestDataUtils` | Provide reusable test-data selection and composition without embedding test-specific business rules | Planned |
| 4 | `RandomDataUtils` | Generate configurable names, email addresses, numbers, and unique test values | Planned |
| 5 | `DateUtils` | Format dates, calculate date offsets, and provide deterministic date helpers | Planned |
| 6 | `ExcelUtils` | Read workbook sheets and rows; add a dependency only after approval | Planned |
| 7 | `FileUtils` | Check file existence, create directories, and handle safe file paths | Planned |
| 8 | `DownloadUtils` | Reusable Playwright download handling and file validation | Planned |
| 9 | `ScreenshotUtils` | Capture screenshots using Playwright's screenshot API with consistent naming | Planned |
| 10 | `LoggerUtils` | Provide consistent, configurable framework logging | Planned |
| 11 | `StringUtils` | Common string formatting and validation helpers | Planned |
| 12 | `ApiUtils` | Reusable API request helpers using Playwright APIRequestContext | Planned |

### Utility-specific acceptance criteria

#### CsvUtils
- Read a CSV file from a supplied path.
- Support a header row and return rows with column names.
- Handle quoted fields and commas inside quoted values correctly; do not implement CSV parsing with a fragile `split(",")`.
- Define behavior for empty files, missing headers, missing files, and malformed input.
- Provide typed results where practical.
- Include tests for normal data, empty data, quoted values, and invalid paths.

**Implemented behavior**

- An empty or whitespace-only file returns an empty array.
- Header names must be present, non-empty, and unique.
- Missing and unreadable files return clear errors.
- Malformed CSV, malformed quotes, and inconsistent row lengths return clear errors.
- `hasHeader: false` is available for headerless CSV files; generated column names are `column1`, `column2`, and so on.

```typescript
import { CsvUtils } from './utils/csvUtils';

interface LoginRow {
    username: string;
    password: string;
    valid: string;
}

const rows = await CsvUtils.read<LoginRow>('testdata/loginCredentials.csv');
```

#### JsonUtils
- Read JSON from a supplied path and parse it.
- Write JSON when required, using consistent formatting.
- Report invalid JSON and file errors clearly.
- Include tests for valid JSON, invalid JSON, and missing files.

#### TestDataUtils and RandomDataUtils
- Keep generated data deterministic when a test supplies a seed or explicit value, where practical.
- Avoid collisions when unique values are required.
- Do not create real accounts or send messages; generate test data only.

#### DateUtils
- Accept explicit dates as inputs where possible.
- Avoid hidden dependence on the machine's local timezone.
- Document the expected timezone and date format for each public function.

#### ExcelUtils
- Confirm the required workbook format and library before implementation.
- Keep workbook parsing separate from test assertions.
- Include tests using a small sample workbook if the project supports fixture files.

#### FileUtils and DownloadUtils
- Resolve paths consistently and avoid unsafe path construction.
- For browser downloads, use Playwright's download event and wait for the download to complete.
- Validate that the downloaded file exists and is non-empty when appropriate.
- Do not assume a download is complete merely because a click was performed.

#### ScreenshotUtils
- Use Playwright page or locator screenshot APIs.
- Allow the caller to provide a meaningful name or path.
- Do not add arbitrary fixed waits before screenshots.

#### LoggerUtils
- Support useful log levels such as `info`, `warn`, and `error`.
- Avoid logging passwords, tokens, cookies, or other secrets.
- Keep output readable in local runs and CI logs.

#### ApiUtils
- Use Playwright's `APIRequestContext` where suitable.
- Accept base URL, headers, and request data through configuration or parameters.
- Do not hard-code authentication secrets.
- Keep API transport helpers generic; put application-specific API behavior elsewhere.

## 6. Playwright-specific rules

- Prefer Playwright locators and web-first assertions in tests and page objects.
- Use Playwright's auto-waiting instead of arbitrary sleeps.
- Keep browser, context, and page lifecycle management in the framework's fixtures or setup—not in unrelated data utilities.
- Use `APIRequestContext` for API requests rather than introducing a separate HTTP client without a reason.
- Use Playwright's built-in screenshot and download capabilities where possible.
- Do not create custom wrappers around Playwright APIs unless they add clear reusable value.

## 7. Configuration and secrets

- Keep environment-specific settings, such as the OrangeHRM base URL, in the framework configuration or environment variables.
- Keep local `.env` files out of version control.
- Commit a `.env.example` containing placeholder names only, never real credentials.
- In CI, supply secrets through the CI platform's secret/credential store.
- Never place OrangeHRM login credentials in utility source files, tests, screenshots, logs, or committed test data.

The OrangeHRM URL supplied for this project is:

```text
https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
```

Treat it as the current target URL, but keep it configurable so it can be changed without editing utilities.

## 8. Definition of done

A utility is complete only when:

- [ ] Existing code was searched and no duplicate was introduced.
- [ ] The implementation follows the project's TypeScript conventions.
- [ ] Inputs and outputs are typed and documented.
- [ ] Error cases are handled clearly.
- [ ] Unit or focused tests cover normal and failure cases.
- [ ] Tests pass.
- [ ] No secrets or environment-specific credentials were added.
- [ ] This inventory has been updated.
- [ ] A short usage example is available.

## 9. First task for the AI coding assistant

Copy this prompt into your VS Code AI assistant:

> Read `COMMON_UTILITIES.md` completely. Inspect my existing Playwright + TypeScript project before making changes. Search for any existing CSV reader or equivalent functionality so you do not create duplicate code. Implement **only `CsvUtils`** first. It must read CSV files with headers, correctly handle quoted values and commas inside quoted fields, return useful typed data, and report missing-file or malformed-data errors clearly. Use the project's existing conventions and dependencies; do not add a dependency without explaining why and asking me first. Add focused tests for normal rows, quoted values, empty files, and invalid paths. Update the utility inventory only after the implementation and tests are complete. Do not modify OrangeHRM page objects or tests in this task. At the end, explain the files changed, how to call the utility, and the test results.

---

**Maintenance rule:** This file should evolve with the framework. Keep the inventory accurate, document important design decisions, and never mark a utility as implemented until its tests pass.
