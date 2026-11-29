import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly loginHeading: Locator;
    private readonly invalidCredentialsAlert: Locator;
    private readonly requiredMessages: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators
        this.usernameInput = page.getByRole('textbox', { name: 'Username' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Login' });
        this.loginHeading = page.getByRole('heading', { name: 'Login' });
        this.invalidCredentialsAlert = page.getByText('Invalid credentials', { exact: true });
        this.requiredMessages = page.getByText('Required', { exact: true });
    }

    /** Opens the login page using the supplied URL. */
    async open(loginUrl: string): Promise<void> {
        await this.page.goto(loginUrl);
    }

    /** Logs in with the supplied credentials. */
    async login(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    /** Checks whether the login form is visible. */
    async isLoginFormVisible(): Promise<boolean> {
        return this.loginHeading.isVisible();
    }

    /** Waits until the login form is displayed. */
    async waitForLoginForm(): Promise<void> {
        await this.loginHeading.waitFor({ state: 'visible' });
    }

    /** Checks whether invalid-credentials feedback is displayed. */
    async isInvalidCredentialsAlertVisible(): Promise<boolean> {
        return this.invalidCredentialsAlert.isVisible();
    }

    /** Waits until invalid-credentials feedback is displayed. */
    async waitForInvalidCredentialsAlert(): Promise<void> {
        await this.invalidCredentialsAlert.waitFor({ state: 'visible' });
    }

    /** Returns the number of required-field validation messages. */
    async getRequiredMessageCount(): Promise<number> {
        await this.requiredMessages.first().waitFor({ state: 'visible' });
        return this.requiredMessages.count();
    }

    /** Returns the login page URL. */
    getUrl(): string {
        return this.page.url();
    }
}
