import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly accountMenu: Locator;
    private readonly accountMenuContainer: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;
    private readonly homeLink: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        const topNavigation = page.locator('nav').first();
        this.accountMenu = topNavigation
            .getByRole('button', { name: 'My Account', exact: true })
            .or(topNavigation.getByRole('link', { name: /My Account/ }));
        this.accountMenuContainer = this.accountMenu.locator('xpath=..');
        this.searchInput = page.locator('input[name="search"]');
        this.searchButton = page.locator('#search button')
            .or(page.locator('input[name="search"] + button'));
        this.homeLink = page.getByRole('link', { name: 'Your Store', exact: true });
    }

    /**
     * Opens the My Account menu.
     */
    async openAccountMenu(): Promise<void> {
        await this.accountMenu.click();
    }

    /**
     * Selects an option from the My Account menu.
     * @param option - Visible account-menu link name
     */
    async selectAccountOption(option: string): Promise<void> {
        await this.accountMenuContainer.locator('.dropdown-menu')
            .getByRole('link', { name: option, exact: true })
            .click();
    }

    /**
     * Checks whether an account-menu option is visible.
     * @param option - Account-menu link name
     * @returns Promise<boolean> - true when the option is visible
     */
    async isAccountOptionVisible(option: string): Promise<boolean> {
        return this.accountMenuContainer.locator('.dropdown-menu')
            .getByRole('link', { name: option, exact: true })
            .isVisible();
    }

    /**
     * Searches the catalog for a product.
     * @param productName - Product name to search for
     */
    async searchForProduct(productName: string): Promise<void> {
        await this.homeLink.click();
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    /**
     * Opens the shopping cart from the store navigation.
     */
    async openShoppingCart(): Promise<void> {
        await this.page.locator('nav').first()
            .getByRole('link', { name: /Shopping Cart/ })
            .click();
    }

    /**
     * Checks whether the main product search field is visible.
     * @returns Promise<boolean> - true when the search field is visible
     */
    async isSearchFieldVisible(): Promise<boolean> {
        return this.searchInput.isVisible();
    }
}
