import { Locator, Page } from '@playwright/test';

export class DashboardPage {
    private readonly page: Page;

    // Locators
    private readonly dashboardHeading: Locator;
    private readonly profileDropdown: Locator;
    private readonly logoutMenuItem: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard', level: 6 });
        this.profileDropdown = page.locator('.oxd-userdropdown-tab');
        this.logoutMenuItem = page.getByRole('menuitem', { name: 'Logout' });
    }

    /** Checks whether the dashboard heading is displayed. */
    async isDashboardDisplayed(): Promise<boolean> {
        return this.dashboardHeading.isVisible();
    }

    /** Waits for navigation to the dashboard and its heading to appear. */
    async waitForDashboard(): Promise<void> {
        await this.page.waitForURL('**/dashboard/index');
        await this.dashboardHeading.waitFor({ state: 'visible' });
    }

    /** Logs out through the user profile menu. */
    async logout(): Promise<void> {
        await this.profileDropdown.click();
        await this.logoutMenuItem.click();
    }

    /** Returns the current dashboard page URL. */
    getUrl(): string {
        return this.page.url();
    }
}
