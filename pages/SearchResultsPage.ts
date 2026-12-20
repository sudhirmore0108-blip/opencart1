import { Locator, Page } from '@playwright/test';

export class SearchResultsPage {
    private readonly page: Page;

    // Locators
    private readonly resultsHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.resultsHeading = page.locator('#content')
            .getByRole('heading', { name: /^Search - / });
    }

    /**
     * Checks whether the product search results page is displayed.
     * @returns Promise<boolean> - true when the search heading is visible
     */
    async isSearchResultsPageDisplayed(): Promise<boolean> {
        await this.resultsHeading.waitFor({ state: 'visible' });
        return true;
    }

    /**
     * Checks whether a product appears in the search results.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true when the product link is visible
     */
    async isProductDisplayed(productName: string): Promise<boolean> {
        const productLink = this.page.locator('#product-search .product-thumb h4')
            .getByRole('link', { name: productName, exact: true })
            .or(this.page.locator('#content .product-layout .caption h4')
                .getByRole('link', { name: productName, exact: true }));
        await productLink.waitFor({ state: 'visible' });
        return true;
    }

    /**
     * Opens a product from the search results.
     * @param productName - Product name to open
     */
    async openProduct(productName: string): Promise<void> {
        const productLink = this.page.locator('#product-search .product-thumb h4')
            .getByRole('link', { name: productName, exact: true })
            .or(this.page.locator('#content .product-layout .caption h4')
                .getByRole('link', { name: productName, exact: true }));
        await productLink.click();
    }
}
