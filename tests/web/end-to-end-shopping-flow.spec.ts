import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';

test.describe('End-to-End Shopping Flow', () => {
    test('registers, authenticates, and completes a product purchase journey @master @regression @web @end-to-end', async ({
        homePage,
        registerPage,
        accountPage,
        logoutPage,
        loginPage,
        searchResultsPage,
        productPage,
        shoppingCartPage
    }) => {
        const product = Helper.getProductDetails();
        const generatedEmail = RandomDataUtil.getEmail();
        const email = generatedEmail.replace('@', `+${Date.now()}@`);
        const customer = {
            firstName: RandomDataUtil.getFirstName(),
            lastName: RandomDataUtil.getLastName(),
            email,
            telephone: RandomDataUtil.getPhoneNumber(),
            password: `${RandomDataUtil.getPassword(8)}Aa1!`
        };

        await test.step('1) Register a new customer', async () => {
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('Register');
            expect(await registerPage.isRegistrationPageDisplayed()).toBeTruthy();
            await registerPage.completeRegistration(customer);
            expect(await registerPage.isAccountCreatedDisplayed()).toBeTruthy();
        });

        await test.step('2) Log out and sign in again with the new customer credentials', async () => {
            await accountPage.logout();
            expect(await logoutPage.isLogoutConfirmationDisplayed()).toBeTruthy();
            await logoutPage.clickContinue();
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('Login');
            await loginPage.login(customer.email, customer.password);
            expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
        });

        await test.step('3) Find the known product and open its details', async () => {
            await homePage.searchForProduct(product.productName);
            expect(await searchResultsPage.isSearchResultsPageDisplayed()).toBeTruthy();
            expect(await searchResultsPage.isProductDisplayed(product.productName)).toBeTruthy();
            await searchResultsPage.openProduct(product.productName);
            expect(await productPage.isProductDetailsDisplayed(product.productName)).toBeTruthy();
        });

        await test.step('4) Add the product to the cart', async () => {
            await productPage.setQuantity(product.productQuantity);
            await productPage.addToCart();
            await expect(productPage.getAddToCartMessage()).toContainText(
                `You have added ${product.productName} to your shopping cart!`
            );
        });

        await test.step('5) Verify the product, quantity, price, and cart total', async () => {
            await homePage.openShoppingCart();
            expect(await shoppingCartPage.isShoppingCartDisplayed()).toBeTruthy();
            await expect(shoppingCartPage.getProductRow(product.productName)).toBeVisible();
            await expect(shoppingCartPage.getProductQuantityInput(product.productName))
                .toHaveValue(product.productQuantity);
            await expect(shoppingCartPage.getProductRow(product.productName))
                .toContainText(product.totalPrice);
            await expect(shoppingCartPage.getCartTotal()).toHaveText(product.totalPrice);
        });

        console.log('✅ End-to-end customer shopping journey completed successfully.');
    });
});
