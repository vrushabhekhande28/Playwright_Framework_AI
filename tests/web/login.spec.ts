import { test, expect } from '../../fixtures/pageFixtures';

const validUsername = process.env.ORANGEHRM_USERNAME;
const validPassword = process.env.ORANGEHRM_PASSWORD;

test.describe('OrangeHRM Login Tests', () => {
    test.beforeEach(() => {
        if (!validUsername || !validPassword) {
            throw new Error('USERNAME and PASSWORD must be configured in .env.');
        }
    });

    test('TC01 - Login with valid credentials @master @sanity @web', async ({
        loginPage,
        dashboardPage,
    }) => {
        await test.step('1) Enter valid credentials and submit', async () => {
            await loginPage.login(validUsername!, validPassword!);
        });

        await test.step('2) Verify the Dashboard page', async () => {
            await dashboardPage.waitForDashboard();
            await expect(dashboardPage.getUrl()).toContain('/dashboard/index');
            expect(await dashboardPage.isDashboardDisplayed()).toBeTruthy();
        });
    });

    test('TC02 - Login with invalid password @master @regression @web', async ({
        loginPage,
    }) => {
        await test.step('1) Enter a valid username and incorrect password', async () => {
            await loginPage.login(validUsername!, 'wrongPassword');
        });

        await test.step('2) Verify the login error and page state', async () => {
            await loginPage.waitForInvalidCredentialsAlert();
            expect(loginPage.getUrl()).toContain('/auth/login');
        });
    });

    test('TC03 - Login with invalid username @master @regression @web', async ({
        loginPage,
    }) => {
        await test.step('1) Enter an incorrect username and password', async () => {
            await loginPage.login('InvalidUser', validPassword!);
        });

        await test.step('2) Verify unsuccessful login', async () => {
            await loginPage.waitForInvalidCredentialsAlert();
            expect(loginPage.getUrl()).toContain('/auth/login');
            expect(await loginPage.isLoginFormVisible()).toBeTruthy();
        });
    });

    test('TC04 - Login with empty credentials @master @regression @web', async ({
        loginPage,
    }) => {
        await test.step('1) Submit the empty login form', async () => {
            await loginPage.login('', '');
        });

        await test.step('2) Verify required-field validation', async () => {
            expect(await loginPage.getRequiredMessageCount()).toBe(2);
            expect(await loginPage.isLoginFormVisible()).toBeTruthy();
            expect(loginPage.getUrl()).toContain('/auth/login');
        });
    });

    test('TC05 - Logout after successful login @master @sanity @end-to-end @web', async ({
        loginPage,
        dashboardPage,
    }) => {
        await test.step('1) Login with valid credentials', async () => {
            await loginPage.login(validUsername!, validPassword!);
            await dashboardPage.waitForDashboard();
            expect(await dashboardPage.isDashboardDisplayed()).toBeTruthy();
        });

        await test.step('2) Logout through the profile menu', async () => {
            await dashboardPage.logout();
        });

        await test.step('3) Verify redirect to the login page', async () => {
            await loginPage.waitForLoginForm();
            expect(await loginPage.isLoginFormVisible()).toBeTruthy();
            expect(loginPage.getUrl()).toContain('/auth/login');
        });
    });
});
