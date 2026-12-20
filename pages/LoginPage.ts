import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly loginHeading: Locator;
    private readonly warningMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.emailInput = page.locator('input[name="email"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
        this.loginHeading = page.getByRole('heading', { name: 'Returning Customer', exact: true });
        this.warningMessage = page.locator('.alert.alert-danger');
    }

    /**
     * Checks whether the login form is displayed.
     * @returns Promise<boolean> - true when the login heading is visible
     */
    async isLoginPageDisplayed(): Promise<boolean> {
        return this.loginHeading.isVisible();
    }

    /**
     * Submits the provided customer credentials.
     * @param email - Customer email address
     * @param password - Customer password
     */
    async login(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    /**
     * Returns the login warning locator for assertions.
     * @returns Locator - Login warning message
     */
    getWarningMessage(): Locator {
        return this.warningMessage;
    }
}
