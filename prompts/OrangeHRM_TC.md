# Prompt: Create 5 OrangeHRM Login Test Cases

I am building an AI-assisted Playwright + TypeScript automation framework.

**Application URL:**
https://opensource-demo.orangehrmlive.com/web/index.php/auth/login

## Instructions

1. First read `AI_RULES.md`, `COMMON_UTILITIES.md`, and all relevant documentation files.
2. Inspect the existing project structure before writing code.
3. Reuse existing utilities, fixtures, page objects, and configuration.
4. Do not create duplicate methods or unnecessary files.
5. Follow the Page Object Model (POM).
6. Use Playwright recommended locators and auto-waiting.
7. Do not use fixed waits such as `waitForTimeout()`.
8. Keep test data and credentials configurable through environment variables.
9. Add meaningful assertions and test descriptions.
10. Execute the tests and report the results.

## Create these 5 test cases

### TC01 – Login with valid credentials
- Navigate to the OrangeHRM login page.
- Enter valid username and password.
- Click the Login button.
- Verify successful login.
- Verify the Dashboard page is displayed.
- Verify the dashboard heading.

### TC02 – Login with invalid password
- Navigate to the login page.
- Enter a valid username and incorrect password.
- Click Login.
- Verify the error message is displayed.
- Verify the user remains on the login page.

### TC03 – Login with invalid username
- Enter an incorrect username and password.
- Click Login.
- Verify the appropriate error message.
- Verify successful login does not occur.

### TC04 – Login with empty credentials
- Leave the username and password fields empty.
- Click Login.
- Verify required-field validation messages.
- Verify the login form remains visible.

### TC05 – Logout after successful login
- Login using valid credentials.
- Verify the Dashboard page.
- Click the user profile menu.
- Select Logout.
- Verify the user is redirected to the login page.

## Framework implementation requirements

Create or reuse the following components:

- `LoginPage.ts` – Login page locators and actions.
- `DashboardPage.ts` – Dashboard page verification.
- `login.spec.ts` – All five test cases.
- Existing Playwright fixtures and configuration.
- Environment-based test credentials.

Use descriptive test names and keep locators inside page objects.

## Expected result

After implementation:

1. Show all files created or modified.
2. Explain the Page Object Model implementation.
3. Run all five test cases.
4. Report passed and failed test cases.
5. Fix any failures caused by implementation errors.
6. Do not mark tests as passed without executing them.