import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

type CustomerRow = RowDataPacket & {
    firstname: string;
    lastname: string;
    email: string;
    status: number | string;
    date_added: string | Date;
};

test.describe('OpenCart UI + Admin + MySQL', () => {
    test('registers and validates one customer across UI, Admin, and MySQL @master @regression @db', async ({
        homePage,
        registerPage,]
        adminLoginPage,
        adminCustomersPage
    }) => {
        test.setTimeout(120 * 1000);
        const generatedEmail = RandomDataUtil.getEmail();
        const customer = {
            firstName: RandomDataUtil.getFirstName(),
            lastName: RandomDataUtil.getLastName(),
            email: generatedEmail.replace('@', `+${Date.now()}@`).toLowerCase(),
            telephone: RandomDataUtil.getPhoneNumber(),
            password: `${RandomDataUtil.getPassword(8)}Aa1!`
        };

        try {
            await test.step('Register customer through the frontend', async () => {
                await homePage.openAccountMenu();
                await homePage.selectAccountOption('Register');
                expect(await registerPage.isRegistrationPageDisplayed()).toBeTruthy();
                await registerPage.completeRegistration(customer);
                expect(await registerPage.isAccountCreatedDisplayed()).toBeTruthy();
            });

            await test.step('Validate customer in the Admin Portal', async () => {
                const adminUsername = process.env.ADMIN_USERNAME;
                const adminPassword = process.env.ADMIN_PASSWORD;
                if (!adminUsername || !adminPassword) {
                    throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be configured.');
                }

                await adminLoginPage.open();
                await adminLoginPage.login(adminUsername, adminPassword);
                await adminCustomersPage.openCustomersSection();
                await adminCustomersPage.openCustomerDetails(customer.email);

                const adminCustomer = await adminCustomersPage.getCustomerDetails();
                expect(adminCustomer.firstName, 'Admin first name should match registration').toBe(
                    customer.firstName
                );
                expect(adminCustomer.lastName, 'Admin last name should match registration').toBe(
                    customer.lastName
                );
                expect(adminCustomer.email, 'Admin email should match registration').toBe(customer.email);
                expect(
                    await adminCustomersPage.isStatusEnabled(),
                    'Admin customer status should be enabled'
                ).toBeTruthy();
            });

            await test.step('Validate customer in MySQL', async () => {
                const rows = await executeQuery<CustomerRow[]>(
                    `SELECT firstname, lastname, email, status, date_added
                     FROM oc_customer
                     WHERE email = ?`,
                    [customer.email]
                );

                expect(rows.length, 'Exactly one customer should match the generated email').toBe(1);
                const dbCustomer = rows[0];
                expect(dbCustomer.firstname, 'Database first name should match registration').toBe(
                    customer.firstName
                );
                expect(dbCustomer.lastname, 'Database last name should match registration').toBe(
                    customer.lastName
                );
                expect(dbCustomer.email, 'Database email should match registration').toBe(customer.email);
                expect(Number(dbCustomer.status), 'Database customer status should be enabled').toBe(1);
                expect(dbCustomer.date_added, 'Database date_added should exist').toBeTruthy();
            });
        } finally {
            await executeQuery<ResultSetHeader>(
                'DELETE FROM oc_customer WHERE email = ?',
                [customer.email]
            );
        }
    });
});
