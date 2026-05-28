import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly title: Locator;
  readonly welcome: Locator;
  readonly userInfo: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('home-title');
    this.welcome = page.getByTestId('home-welcome');
    this.userInfo = page.getByTestId('home-user-info');
    this.logoutButton = page.getByTestId('btn-logout');
  }

  async goto(): Promise<void> {
    await this.navigateTo('/home.html');
  }

  async expectOnHomePage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/home\.html$/);
    await expect(this.title).toBeVisible();
    await expect(this.welcome).toBeVisible();
  }

  async expectWelcomeVisible(): Promise<void> {
    await expect(this.welcome).toBeVisible();
  }

  async expectUserInfoContains(email: string, role: string): Promise<void> {
    await expect(this.userInfo).toBeVisible();
    await expect(this.userInfo).toContainText(email);
    await expect(this.userInfo).toContainText('rol: ' + role);
  }

  async clickLogout(): Promise<void> {
    await this.logoutButton.click();
  }

  async reload(): Promise<void> {
    await this.page.reload();
    await this.expectOnHomePage();
  }
}
