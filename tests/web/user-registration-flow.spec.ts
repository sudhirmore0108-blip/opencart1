import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';

test.describe('User Registration Flow', () => {
    test('registers a new customer @master @sanity @regression @web', async ({
        homePage,
        registerPage,
        accountPage
    }) => {
        const generatedEmail = RandomDataUtil.getEmail();
        const email = generatedEmail.replace('@', `+${Date.now()}@`);
        const customer = {
            firstName: RandomDataUtil.getFirstName(),
            lastName: RandomDataUtil.getLastName(),
            email,
            telephone: RandomDataUtil.getPhoneNumber(),
            password: RandomDataUtil.getPassword(12)
        };

        await test.step('1) Navigate to My Account and open Register', async () => {
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('Register');
            expect(await registerPage.isRegistrationPageDisplayed()).toBeTruthy();
        });

        await test.step('2) Complete the registration form with unique customer data', async () => {
            await registerPage.completeRegistration(customer);
        });

        await test.step('3) Verify the account-created confirmation', async () => {
            expect(await registerPage.isAccountCreatedDisplayed()).toBeTruthy();
        });

        await test.step('4) Verify the new customer is available through account navigation', async () => {
            await homePage.openAccountMenu();
            await homePage.selectAccountOption('My Account');
            expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
        });

        console.log('✅ Customer registration completed successfully.');
    });
});
