import { Locator, Page } from '@playwright/test';

export class AdminLoginPage {
    private readonly page: Page;
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly securityModal: Locator;

    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.getByRole('textbox', { name: 'Username' });
        this.passwordInput = page.getByRole('textbox', { name: 'Password' });
        this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
        this.securityModal = page.locator('#modal-security');
    }

    async open(): Promise<void> {
        const adminUrl = process.env.ADMIN_URL;
        if (!adminUrl) {
            throw new Error('ADMIN_URL must be configured for OpenCart admin tests.');
        }
        await this.page.goto(adminUrl);
    }

    async login(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
        await this.page.waitForLoadState('load');
        await this.page.waitForTimeout(500);

        if (await this.securityModal.count() > 0) {
            await this.securityModal.waitFor({ state: 'visible' });
            await this.securityModal.locator('button.btn-close').click();
            await this.securityModal.waitFor({ state: 'hidden' });
        }
    }
}
