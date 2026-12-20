import { Locator, Page } from '@playwright/test';

export interface CustomerRegistrationData {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
}

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly telephoneInput: Locator;
    private readonly passwordInput: Locator;
    private readonly passwordConfirmInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;
    private readonly registrationHeading: Locator;
    private readonly accountCreatedHeading: Locator;

    constructor(page: Page) {
        this.page = page;

        // Initialize locators with CSS selectors
        this.firstNameInput = page.locator('input[name="firstname"]');
        this.lastNameInput = page.locator('input[name="lastname"]');
        this.emailInput = page.locator('input[name="email"]');
        this.telephoneInput = page.locator('input[name="telephone"]');
        this.passwordInput = page.locator('input[name="password"]');
        this.passwordConfirmInput = page.locator('input[name="confirm"]');
        this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
        this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
        this.registrationHeading = page.getByRole('heading', {
            name: /^(Register Account|Account)$/
        });
        this.accountCreatedHeading = page.getByRole('heading', {
            name: /^(Your Account Has Been Created!|Account)$/
        });
    }

    /**
     * Checks whether the registration form is displayed.
     * @returns Promise<boolean> - true when the registration heading is visible
     */
    async isRegistrationPageDisplayed(): Promise<boolean> {
        await this.registrationHeading.waitFor({ state: 'visible' });
        return this.registrationHeading.isVisible();
    }

    /**
     * Completes and submits the customer registration form.
     * @param customer - Customer details used for registration
     */
    async completeRegistration(customer: CustomerRegistrationData): Promise<void> {
        try {
            await this.firstNameInput.fill(customer.firstName);
            await this.lastNameInput.fill(customer.lastName);
            await this.emailInput.fill(customer.email);
            if (await this.telephoneInput.isVisible()) {
                await this.telephoneInput.fill(customer.telephone);
            }
            await this.passwordInput.fill(customer.password);
            if (await this.passwordConfirmInput.isVisible()) {
                await this.passwordConfirmInput.fill(customer.password);
            }
            await this.privacyPolicyCheckbox.check();
            await this.continueButton.click();
        } catch (error) {
            console.error('Unable to complete customer registration:', error);
            throw error;
        }
    }

    /**
     * Checks whether the account-created confirmation is displayed.
     * @returns Promise<boolean> - true when the confirmation heading is visible
     */
    async isAccountCreatedDisplayed(): Promise<boolean> {
        await this.accountCreatedHeading.waitFor({ state: 'visible' });
        return this.accountCreatedHeading.isVisible();
    }
}
