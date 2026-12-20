import { Locator, Page } from '@playwright/test';

export interface AdminCustomerDetails {
    firstName: string;
    lastName: string;
    email: string;
}

export class AdminCustomersPage {
    private readonly page: Page;
    private readonly emailFilter: Locator;
    private readonly filterButton: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly statusCheckbox: Locator;

    constructor(page: Page) {
        this.page = page;
        this.emailFilter = page.locator('#input-email');
        this.filterButton = page.getByRole('button', { name: 'Filter', exact: true });
        this.firstNameInput = page.locator('input[name="firstname"]');
        this.lastNameInput = page.locator('input[name="lastname"]');
        this.emailInput = page.locator('input[name="email"]');
        this.statusCheckbox = page.locator('input[type="checkbox"][name="status"]');
    }

    async openCustomersSection(): Promise<void> {
        const securityModal = this.page.locator('#modal-security');
        await this.page.waitForTimeout(1500);
        if (await securityModal.count() > 0) {
            await securityModal.waitFor({ state: 'visible' });
            await securityModal.locator('button.btn-close').click();
            await securityModal.waitFor({ state: 'hidden' });
        }

        await this.page.getByRole('link', { name: /^Customers/ }).first().click();
        await this.page.locator('#collapse-6')
            .getByRole('link', { name: /Customers$/ })
            .click();
    }

    async openCustomerDetails(email: string): Promise<void> {
        await this.emailFilter.fill(email);
        await this.filterButton.click();

        const customerRow = this.page.getByRole('row').filter({ hasText: email });
        await customerRow.waitFor({ state: 'visible' });
        await customerRow.getByRole('link', { name: 'Edit', exact: true }).click();
    }

    async getCustomerDetails(): Promise<AdminCustomerDetails> {
        return {
            firstName: await this.firstNameInput.inputValue(),
            lastName: await this.lastNameInput.inputValue(),
            email: await this.emailInput.inputValue()
        };
    }

    async isStatusEnabled(): Promise<boolean> {
        return this.statusCheckbox.isChecked();
    }
}
