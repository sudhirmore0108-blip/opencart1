import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly accountHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.accountHeading = page.locator('#content')
            .getByRole('heading', { name: 'My Account', exact: true });
    }

    /**
     * Checks whether the authenticated account dashboard is displayed.
     * @returns Promise<boolean> - true when the account heading is visible
     */
    async isAccountDashboardDisplayed(): Promise<boolean> {
        await this.accountHeading.waitFor({ state: 'visible' });
        return this.accountHeading.isVisible();
    }

    /**
     * Opens the My Account menu and selects Logout.
     */
    async logout(): Promise<void> {
        try {
            const topNavigation = this.page.locator('nav').first();
            const accountMenu = topNavigation
                .getByRole('button', { name: 'My Account', exact: true })
                .or(topNavigation.getByRole('link', { name: /My Account/ }));
            await accountMenu.click();
            await accountMenu.locator('xpath=..')
                .getByRole('link', { name: 'Logout', exact: true })
                .click();
        } catch (error) {
            console.error('Unable to log out of the customer account:', error);
            throw error;
        }
    }
}
