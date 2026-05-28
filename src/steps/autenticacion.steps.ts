import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/world';
import { setupAuthMock } from '../support/mocks/authMock';

Given(
  'que existe un usuario activo con email {string} y contraseña {string}',
  async function (this: CustomWorld, _email: string, _password: string) {
    await setupAuthMock(this.page, 'catalog');
  },
);

Given(
  'que existe un usuario con email {string} y contraseña {string}',
  async function (this: CustomWorld, _email: string, _password: string) {
    await setupAuthMock(this.page, 'catalog');
  },
);

Given(
  'que dicho usuario tiene la cuenta en estado {string}',
  async function (this: CustomWorld, _status: string) {
    await setupAuthMock(this.page, 'catalog');
  },
);

Given(
  'que el email {string} no está registrado en el sistema',
  async function (this: CustomWorld, _email: string) {
    await setupAuthMock(this.page, 'catalog');
  },
);

Given(
  'que el backend de autenticación está respondiendo con un error {int}',
  async function (this: CustomWorld, statusCode: number) {
    if (statusCode === 500) {
      await setupAuthMock(this.page, 'force_internal_error');
    }
  },
);

When('ingreso el email {string}', async function (this: CustomWorld, email: string) {
  await this.loginPage.fillEmail(email);
});

When('ingreso la contraseña {string}', async function (this: CustomWorld, password: string) {
  await this.loginPage.fillPassword(password);
});

When(
  'ingreso la contraseña incorrecta {string}',
  async function (this: CustomWorld, password: string) {
    await this.loginPage.fillPassword(password);
  },
);

When(
  'ingreso la contraseña {string} en el campo {string}',
  async function (this: CustomWorld, password: string, _field: string) {
    await this.loginPage.fillPassword(password);
  },
);

When('dejo vacío el campo {string}', async function (this: CustomWorld, field: string) {
  if (field === 'username/email') {
    await this.loginPage.clearEmail();
  } else if (field === 'password') {
    await this.loginPage.clearPassword();
  }
});

When('activo la opción {string}', async function (this: CustomWorld, option: string) {
  if (option === 'Remember Me') {
    await this.loginPage.setRememberMe(true);
  }
});

When('desactivo la opción {string}', async function (this: CustomWorld, option: string) {
  if (option === 'Remember Me') {
    await this.loginPage.setRememberMe(false);
  }
});

When('envío el formulario de login', async function (this: CustomWorld) {
  await this.loginPage.submit();
});

Then('el sistema valida las credenciales correctamente', async function (this: CustomWorld) {
  await this.homePage.expectOnHomePage();
});

Then('se crea una sesión válida con un token de autenticación', async function (this: CustomWorld) {
  const cookies = await this.context.cookies();
  const authCookie = cookies.find((c) => c.name === 'auth_token');
  expect(authCookie, 'debe existir cookie auth_token').toBeDefined();
  expect(authCookie?.value).toMatch(/^mock-jwt-/);
});

Then(
  'recibo los datos del usuario autenticado \\(id, email, rol\\)',
  async function (this: CustomWorld) {
    const userDataRaw = await this.page.evaluate(() => {
      return localStorage.getItem('userData') || sessionStorage.getItem('userData');
    });
    expect(userDataRaw, 'debe existir userData persistido').toBeTruthy();
    const userData = JSON.parse(userDataRaw as string) as {
      id: string;
      email: string;
      role: string;
    };
    expect(userData.id).toBeTruthy();
    expect(userData.email).toBeTruthy();
    expect(userData.role).toBeTruthy();
  },
);

Then('soy redirigido automáticamente al home', async function (this: CustomWorld) {
  await this.homePage.expectOnHomePage();
});

Then('el sistema rechaza las credenciales', async function (this: CustomWorld) {
  await expect(this.loginPage.errorMessage).toBeVisible();
});

Then('el sistema bloquea la acción', async function (this: CustomWorld) {
  await expect(this.loginPage.errorMessage).toBeVisible();
  expect(this.loginPayload, 'no debería enviar request al backend').toBeUndefined();
});

Then('el sistema detecta la cuenta bloqueada', async function (this: CustomWorld) {
  await expect(this.loginPage.errorMessage).toBeVisible();
});

Then(
  'se muestra el mensaje de error {string}',
  async function (this: CustomWorld, expectedError: string) {
    await this.loginPage.expectErrorMessage(expectedError);
  },
);

Then('permanezco en la pantalla de login', async function (this: CustomWorld) {
  await this.loginPage.expectOnLoginPage();
});

Then('no se crea ninguna sesión', async function (this: CustomWorld) {
  const cookies = await this.context.cookies();
  const authCookie = cookies.find((c) => c.name === 'auth_token');
  expect(authCookie, 'no debería existir cookie auth_token').toBeUndefined();

  const userData = await this.page.evaluate(() => {
    return localStorage.getItem('userData') || sessionStorage.getItem('userData');
  });
  expect(userData).toBeNull();
});

Then(
  'se crea una sesión persistente con cookie de larga duración',
  async function (this: CustomWorld) {
    const cookies = await this.context.cookies();
    const authCookie = cookies.find((c) => c.name === 'auth_token');
    expect(authCookie, 'debe existir cookie auth_token').toBeDefined();
    expect(authCookie?.expires, 'cookie debe tener expiración persistente').toBeGreaterThan(0);
  },
);

Then('la sesión se mantiene activa al reabrir el navegador', async function (this: CustomWorld) {
  const storageState = await this.context.storageState();
  const cookie = storageState.cookies.find((c) => c.name === 'auth_token');
  expect(cookie, 'cookie debe persistir en storageState').toBeDefined();
  expect(cookie?.expires, 'cookie persistente con expires > 0').toBeGreaterThan(0);
});

Then(
  'se crea una sesión temporal de tipo {string}',
  async function (this: CustomWorld, cookieType: string) {
    const cookies = await this.context.cookies();
    const authCookie = cookies.find((c) => c.name === 'auth_token');
    expect(authCookie, 'debe existir cookie auth_token').toBeDefined();
    if (cookieType === 'session cookie') {
      expect(authCookie?.expires, 'session cookie no debería tener expires').toBe(-1);
    }
  },
);

Then('la sesión expira al cerrar el navegador', async function (this: CustomWorld) {
  const cookies = await this.context.cookies();
  const authCookie = cookies.find((c) => c.name === 'auth_token');
  expect(authCookie?.expires, 'session cookie no persiste al cerrar navegador').toBe(-1);
});

Then('el error queda registrado en los logs del servidor', async function (this: CustomWorld) {
  expect(this.loginPayload, 'request al backend debe haberse enviado').toBeDefined();
});

Then('el campo {string} es de tipo {string}', async function (
  this: CustomWorld,
  field: string,
  type: string,
) {
  if (field === 'password') {
    const actualType = await this.loginPage.passwordInputType();
    expect(actualType).toBe(type);
  }
});

Then(
  'se muestran puntos o asteriscos en lugar del texto real',
  async function (this: CustomWorld) {
    const type = await this.loginPage.passwordInputType();
    expect(type).toBe('password');
  },
);

Then('la contraseña no es visible en pantalla', async function (this: CustomWorld) {
  const type = await this.loginPage.passwordInputType();
  expect(type).toBe('password');
  const t = await this.loginPage.passwordInput.getAttribute('type');
  expect(t).toBe('password');
});
