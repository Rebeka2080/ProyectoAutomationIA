import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ForgotPasswordPage extends BasePage {
  readonly title: Locator;
  readonly form: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('forgot-title');
    this.form = page.getByTestId('forgot-form');
  }

  async expectOnForgotPasswordPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/forgot-password\.html$/);
    await expect(this.title).toBeVisible();
    await expect(this.form).toBeVisible();
  }
}
