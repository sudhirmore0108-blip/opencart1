import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('Product Search Flow', () => {
    test('finds the known product by name @master @sanity @regression @web', async ({
        homePage,
        searchResultsPage
    }) => {
        const { productName } = Helper.getProductDetails();

        await test.step('1) Search the catalog for the known product', async () => {
            await homePage.searchForProduct(productName);
        });

        await test.step('2) Verify the search results and matching product name', async () => {
            expect(await searchResultsPage.isSearchResultsPageDisplayed()).toBeTruthy();
            expect(await searchResultsPage.isProductDisplayed(productName)).toBeTruthy();
        });

        console.log('✅ Product search completed successfully.');
    });
});
