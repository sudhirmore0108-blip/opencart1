import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('Logout Flow', () => {
    test('logs out an authenticated customer @master @sanity @regression @web', async ({
        homePage,
        loginPage,
        accountPage,
        logoutPage
    }) => {
        const { email, password } = Helper.getLoginDetails();

        await test.step('1) Log in with valid customer credentials', async () => {
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('Login');
            await loginPage.login(email, password);
            expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
        });

        await test.step('2) Select Logout and verify the confirmation page', async () => {
            await accountPage.logout();
            expect(await logoutPage.isLogoutConfirmationDisplayed()).toBeTruthy();
        });

        await test.step('3) Continue to the homepage and verify authenticated options are unavailable', async () => {
            await logoutPage.clickContinue();
            expect(await homePage.isSearchFieldVisible()).toBeTruthy();
            await homePage.openAccountMenu();
            expect(await homePage.isAccountOptionVisible('Logout')).toBeFalsy();
        });

        console.log('✅ Customer logout completed successfully.');
    });
});
