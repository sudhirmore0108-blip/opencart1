import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('Add Product to Cart', () => {
    test('adds the selected product quantity to the cart @master @sanity @regression @web', async ({
        homePage,
        searchResultsPage,
        productPage,
        shoppingCartPage
    }) => {
        const { productName } = Helper.getProductDetails();
        const quantity = '2';

        await test.step('1) Search for the known product and open its details', async () => {
            await homePage.searchForProduct(productName);
            expect(await searchResultsPage.isProductDisplayed(productName)).toBeTruthy();
            await searchResultsPage.openProduct(productName);
            expect(await productPage.isProductDetailsDisplayed(productName)).toBeTruthy();
        });

        await test.step('2) Set the quantity and add the product to the cart', async () => {
            await productPage.setQuantity(quantity);
            await productPage.addToCart();
            await expect(productPage.getAddToCartMessage()).toContainText(
                `You have added ${productName} to your shopping cart!`
            );
        });

        await test.step('3) Verify the product and quantity in the shopping cart', async () => {
            await homePage.openShoppingCart();
            expect(await shoppingCartPage.isShoppingCartDisplayed()).toBeTruthy();
            await expect(shoppingCartPage.getProductRow(productName)).toBeVisible();
            await expect(shoppingCartPage.getProductQuantityInput(productName)).toHaveValue(quantity);
        });

        console.log('✅ Product was added to the cart with the requested quantity.');
    });
});
