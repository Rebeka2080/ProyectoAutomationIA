import { Given } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { setupAuthMock } from '../support/mocks/authMock';

Given('que no tengo una sesión activa', async function (this: CustomWorld) {
  await this.context.clearCookies();
  await setupAuthMock(this.page, 'catalog');
  await this.page.goto('about:blank');
  await this.page.evaluate(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (_) {
      /* no-op */
    }
  });
});

Given('que estoy en la pantalla de login', async function (this: CustomWorld) {
  await this.loginPage.goto();
  await expect(this.loginPage.title).toBeVisible();
});

Given(
  'los campos {string} y {string} están vacíos',
  async function (this: CustomWorld, _field1: string, _field2: string) {
    await expect(this.loginPage.emailInput).toHaveValue('');
    await expect(this.loginPage.passwordInput).toHaveValue('');
  },
);

Given('la URL actual es {string}', async function (this: CustomWorld, expectedPath: string) {
  const currentUrl = this.page.url();
  const path = new URL(currentUrl).pathname;
  const normalized = path === '/' || path === '/index.html' ? '/login' : path;
  expect(normalized).toBe(expectedPath);
});
