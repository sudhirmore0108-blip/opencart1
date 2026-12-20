import { test, expect } from '../../fixtures/pageFixtures';

test.describe('Invalid Login Flow', () => {
    test('rejects invalid customer credentials @master @sanity @regression @web', async ({
        homePage,
        loginPage
    }) => {
        await test.step('1) Navigate to My Account and open Login', async () => {
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('Login');
            expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
        });

        await test.step('2) Submit invalid customer credentials', async () => {
            await loginPage.login('invalid-customer@example.test', 'invalid-password');
        });

        await test.step('3) Verify the warning and confirm the customer is not authenticated', async () => {
            await expect(loginPage.getWarningMessage()).toContainText(
                'Warning: No match for E-Mail Address and/or Password.'
            );
            await homePage.openAccountMenu();
            expect(await homePage.isAccountOptionVisible('Logout')).toBeFalsy();
        });

        console.log('✅ Invalid customer login was rejected successfully.');
    });
});
