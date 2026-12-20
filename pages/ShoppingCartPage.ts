import { Locator, Page } from '@playwright/test';

export class ShoppingCartPage {
    private readonly page: Page;

    // Locators
    private readonly cartHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.cartHeading = page.locator('#content')
            .getByRole('heading', {
                level: 1,
                name: /^(Shopping Cart|Use Gift Certificate)/
            });
    }

    /**
     * Checks whether the shopping cart is displayed.
     * @returns Promise<boolean> - true when the cart heading is visible
     */
    async isShoppingCartDisplayed(): Promise<boolean> {
        await this.cartHeading.waitFor({ state: 'visible' });
        return this.cartHeading.isVisible();
    }

    /**
     * Returns the row for a product in the cart.
     * @param productName - Product name to find
     * @returns Locator - Matching product row
     */
    getProductRow(productName: string): Locator {
        return this.page.getByRole('row').filter({ hasText: productName });
    }

    /**
     * Returns the cart quantity input for a product.
     * @param productName - Product name to find
     * @returns Locator - Quantity input within the product row
     */
    getProductQuantityInput(productName: string): Locator {
        return this.getProductRow(productName).locator('input[name^="quantity"]');
    }

    /**
     * Returns the total amount displayed in the cart summary.
     * @returns Locator - Total amount cell
     */
    getCartTotal(): Locator {
        return this.page
            .locator('table')
            .filter({ hasText: 'Sub-Total' })
            .getByRole('row', { name: /^Total/ })
            .getByRole('cell')
            .last();
    }
}
