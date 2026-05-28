import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly rememberCheckbox: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly registerLink: Locator;
  readonly registerButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly forgotPasswordButton: Locator;
  readonly title: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId('login-email');
    this.passwordInput = page.getByTestId('login-password');
    this.rememberCheckbox = page.getByTestId('login-remember');
    this.submitButton = page.getByTestId('login-submit');
    this.errorMessage = page.getByTestId('error-message');
    this.registerLink = page.getByTestId('link-register');
    this.registerButton = page.getByTestId('btn-register');
    this.forgotPasswordLink = page.getByTestId('link-forgot-password');
    this.forgotPasswordButton = page.getByTestId('btn-forgot-password');
    this.title = page.getByTestId('login-title');
  }

  async goto(): Promise<void> {
    await this.navigateTo('/');
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clearEmail(): Promise<void> {
    await this.emailInput.fill('');
  }

  async clearPassword(): Promise<void> {
    await this.passwordInput.fill('');
  }

  async setRememberMe(enabled: boolean): Promise<void> {
    const isChecked = await this.rememberCheckbox.isChecked();
    if (isChecked !== enabled) {
      await this.rememberCheckbox.click();
    }
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async expectErrorMessage(expectedText: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toHaveText(expectedText);
  }

  async expectOnLoginPage(): Promise<void> {
    await expect(this.title).toBeVisible();
    await expect(this.page).toHaveURL(/\/(index\.html)?$/);
  }

  async passwordInputType(): Promise<string | null> {
    return this.passwordInput.getAttribute('type');
  }
}
