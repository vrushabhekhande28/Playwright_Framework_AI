import { test as base, expect } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'node:path';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const baseUrl = process.env.BASE_URL;
const loginPath = process.env.LOGIN_URL || '/web/index.php/auth/login';

if (!baseUrl) {
    throw new Error('BASE_URL must be configured in the project .env file.');
}

const loginUrl = new URL(loginPath, baseUrl).toString();

type PageFixtures = {
    loginPage: LoginPage;
    dashboardPage: DashboardPage;
};

export const test = base.extend<PageFixtures>({
    page: async ({ page }, use) => {
        page.on('console', message => {
            console.log(`[browser:${message.type()}] ${message.text()}`);
        });
        await use(page);
    },
    loginPage: async ({ page }, use) => {
        const loginPage = new LoginPage(page);
        await loginPage.open(loginUrl);
        await use(loginPage);
    },
    dashboardPage: async ({ page }, use) => {
        await use(new DashboardPage(page));
    },
});

export { expect };
