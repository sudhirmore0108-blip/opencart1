import { Locator, Page } from '@playwright/test';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly logoutHeading: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.logoutHeading = page.getByRole('heading', {
            name: /^(Account Logout|Account)$/
        });
        this.continueButton = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /**
     * Checks whether the logout confirmation page is displayed.
     * @returns Promise<boolean> - true when the logout heading is visible
     */
    async isLogoutConfirmationDisplayed(): Promise<boolean> {
        await this.logoutHeading.waitFor({ state: 'visible' });
        return this.logoutHeading.isVisible();
    }

    /**
     * Continues from the logout confirmation page.
     */
    async clickContinue(): Promise<void> {
        await this.continueButton.click();
    }
}
