import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly addToCartMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.quantityInput = page.locator('input[name="quantity"]');
        this.addToCartButton = page.locator('#button-cart');
        this.addToCartMessage = page.locator('.alert.alert-success');
    }

    /**
     * Checks whether the requested product details are displayed.
     * @param productName - Expected product name
     * @returns Promise<boolean> - true when the product heading is visible
     */
    async isProductDetailsDisplayed(productName: string): Promise<boolean> {
        const productHeading = this.page.locator('#content')
            .getByRole('heading', { name: productName, exact: true });
        await productHeading.waitFor({ state: 'visible' });
        return productHeading.isVisible();
    }

    /**
     * Sets the product quantity.
     * @param quantity - Quantity to add to the cart
     */
    async setQuantity(quantity: string): Promise<void> {
        await this.quantityInput.fill(quantity);
    }

    /**
     * Adds the product to the shopping cart.
     */
    async addToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    /**
     * Returns the add-to-cart confirmation locator for assertions.
     * @returns Locator - Product-added confirmation message
     */
    getAddToCartMessage(): Locator {
        return this.addToCartMessage;
    }
}
