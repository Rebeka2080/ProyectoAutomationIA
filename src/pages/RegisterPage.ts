import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly title: Locator;
  readonly form: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('register-title');
    this.form = page.getByTestId('register-form');
  }

  async expectOnRegisterPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/register\.html$/);
    await expect(this.title).toBeVisible();
    await expect(this.form).toBeVisible();
  }
}
