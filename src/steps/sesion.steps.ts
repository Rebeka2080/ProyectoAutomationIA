import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { setupAuthMock } from '../support/mocks/authMock';

const ACTIVE_USER_EMAIL = 'usuario@example.com';
const ACTIVE_USER_PASSWORD = 'Password123!';
const ACTIVE_USER_ROLE = 'user';

Given(
  'que estoy autenticado en el sistema con el usuario activo',
  async function (this: CustomWorld) {
    await setupAuthMock(this.page, 'catalog');
    await this.loginPage.goto();
    await this.loginPage.fillEmail(ACTIVE_USER_EMAIL);
    await this.loginPage.fillPassword(ACTIVE_USER_PASSWORD);
    await this.loginPage.submit();
    await this.homePage.expectOnHomePage();
  },
);

When('accedo directamente a la pantalla home', async function (this: CustomWorld) {
  await this.homePage.goto();
});

When('recargo la pantalla home', async function (this: CustomWorld) {
  await this.homePage.reload();
});

When('cierro sesión desde el home', async function (this: CustomWorld) {
  await this.homePage.clickLogout();
});

Then(
  'veo la información del usuario autenticado en el home',
  async function (this: CustomWorld) {
    await this.homePage.expectUserInfoContains(ACTIVE_USER_EMAIL, ACTIVE_USER_ROLE);
  },
);

Then('el mensaje de bienvenida del home está visible', async function (this: CustomWorld) {
  await this.homePage.expectWelcomeVisible();
});

Then('soy redirigido a la pantalla de login', async function (this: CustomWorld) {
  await this.loginPage.expectOnLoginPage();
});

Then('permanezco autenticado en el home', async function (this: CustomWorld) {
  await this.homePage.expectOnHomePage();
});

Then('no puedo acceder al home como usuario autenticado', async function (this: CustomWorld) {
  await this.loginPage.expectOnLoginPage();
  expect(this.page.url()).not.toMatch(/\/home\.html$/);
});
