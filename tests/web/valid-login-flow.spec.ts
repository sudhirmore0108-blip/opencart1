import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';

test.describe('Valid Login Flow', () => {
    test('logs in with configured customer credentials @master @sanity @regression @web', async ({
        homePage,
        loginPage,
        accountPage
    }) => {
        const { email, password } = Helper.getLoginDetails();

        await test.step('1) Navigate to My Account and open Login', async () => {
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('Login');
            expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
        });

        await test.step('2) Submit valid customer credentials', async () => {
            await loginPage.login(email, password);
        });

        await test.step('3) Verify authentication and the My Account dashboard', async () => {
            expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
        });

        console.log('✅ Customer login completed successfully.');
    });
});
