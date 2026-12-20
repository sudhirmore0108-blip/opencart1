import path from 'node:path';
import { test, expect } from '../../fixtures/pageFixtures';
import { DataProvider } from '../../utils/DataReader';

type LoginTestData = {
    testName?: string;
    TestName?: string;
    email: string;
    password: string;
    expected: 'success' | 'failure';
};

const loginDataPath = path.resolve(__dirname, '../../testdata/opencart_logindata.json');
const loginData: LoginTestData[] = DataProvider.readJson(loginDataPath);

test.describe('Login Flow Data Driven', () => {
    for (const [index, data] of loginData.entries()) {
        const scenarioName = data.testName ?? data.TestName ?? `Login data row ${index + 1}`;

        test(`${scenarioName} (row ${index + 1}) @master @regression @datadriven @web`, async ({
            homePage,
            loginPage,
            accountPage
        }) => {
            const email = data.email.trim() === '' ? '' : data.email;
            const password = data.password.trim() === '' ? '' : data.password;

            await test.step('1) Open the login page from the storefront', async () => {
                await homePage.openAccountMenu();
                await homePage.selectAccountOption('Login');
                expect(await loginPage.isLoginPageDisplayed()).toBeTruthy();
            });

            await test.step('2) Submit the values from this data row', async () => {
                await loginPage.login(email, password);
            });

            await test.step('3) Verify the outcome specified by the data row', async () => {
                if (data.expected === 'success') {
                    expect(await accountPage.isAccountDashboardDisplayed()).toBeTruthy();
                } else {
                    await expect(loginPage.getWarningMessage()).toContainText(
                        'Warning: No match for E-Mail Address and/or Password.'
                    );
                    await homePage.openAccountMenu();
                    expect(await homePage.isAccountOptionVisible('Logout')).toBeFalsy();
                }
            });

            console.log(`✅ Completed data-driven login scenario: ${scenarioName}.`);
        });
    }
});
