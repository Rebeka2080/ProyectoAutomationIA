import { When, Then } from '@cucumber/cucumber';
import { expect, Locator } from '@playwright/test';
import { CustomWorld } from '../support/world';

interface OptionMeta {
  locator: Locator;
  label: string;
}

function normalizePath(path: string): string {
  return path.replace(/\.html$/, '') || '/login';
}

function resolveRegisterEntry(world: CustomWorld, entry: string): Locator {
  const normalized = entry.toLowerCase();
  if (normalized.startsWith('enlace')) {
    return world.loginPage.registerLink;
  }
  return world.loginPage.registerButton;
}

function resolveForgotEntry(world: CustomWorld, entry: string): Locator {
  const normalized = entry.toLowerCase();
  if (normalized.startsWith('enlace')) {
    return world.loginPage.forgotPasswordLink;
  }
  return world.loginPage.forgotPasswordButton;
}

function normalizeEntryPointFromStepText(raw: string): string {
  let s = raw.trim();
  while (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

When(/^selecciono la opción de registro mediante (.+)$/, async function (this: CustomWorld, raw: string) {
  const entryPoint = normalizeEntryPointFromStepText(raw);
  const target = resolveRegisterEntry(this, entryPoint);
  await target.click();
});

When(/^selecciono la opción de recuperar contraseña mediante (.+)$/, async function (
  this: CustomWorld,
  raw: string,
) {
  const entryPoint = normalizeEntryPointFromStepText(raw);
  const target = resolveForgotEntry(this, entryPoint);
  await target.click();
});

When('observo la pantalla de login', async function (this: CustomWorld) {
  await expect(this.loginPage.title).toBeVisible();
});

Then('soy redirigido a la pantalla de registro', async function (this: CustomWorld) {
  await this.registerPage.expectOnRegisterPage();
});

Then('soy redirigido a la pantalla de recuperación de contraseña', async function (
  this: CustomWorld,
) {
  await this.forgotPasswordPage.expectOnForgotPasswordPage();
});

Then('la URL cambia a {string}', async function (this: CustomWorld, expectedPath: string) {
  await expect
    .poll(async () => {
      const url = new URL(this.page.url());
      return normalizePath(url.pathname);
    })
    .toBe(expectedPath);
});

Then('se carga el formulario de registro', async function (this: CustomWorld) {
  await expect(this.registerPage.form).toBeVisible();
});

Then('se carga el formulario de recuperación de contraseña', async function (this: CustomWorld) {
  await expect(this.forgotPasswordPage.form).toBeVisible();
});

Then('veo la opción {string} en pantalla', async function (this: CustomWorld, label: string) {
  const meta = findOptionByLabel(this, label);
  await expect(meta.locator).toBeVisible();
  this.currentOption = meta;
});

Then('la opción está habilitada', async function (this: CustomWorld) {
  const option = ensureOption(this);
  await expect(option.locator).toBeEnabled();
});

Then('la opción es clickeable', async function (this: CustomWorld) {
  const option = ensureOption(this);
  await expect(option.locator).toBeVisible();
  await expect(option.locator).toBeEnabled();
});

Then(
  'la opción es visible en el viewport sin necesidad de scroll',
  async function (this: CustomWorld) {
    const option = ensureOption(this);
    const isInViewport = await option.locator.evaluate((el: Element) => {
      const rect = (el as HTMLElement).getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= viewportHeight &&
        rect.right <= viewportWidth
      );
    });
    expect(isInViewport, `${option.label} debe ser visible en el viewport sin scroll`).toBe(true);
  },
);

function findOptionByLabel(world: CustomWorld, label: string): OptionMeta {
  const normalized = label.toLowerCase();
  if (normalized.includes('sign up')) {
    return { locator: world.loginPage.registerButton, label };
  }
  if (normalized.includes('olvidaste')) {
    return { locator: world.loginPage.forgotPasswordLink, label };
  }
  if (normalized.includes('recover')) {
    return { locator: world.loginPage.forgotPasswordButton, label };
  }
  if (normalized.includes('regístrate') || normalized.includes('registrate')) {
    return { locator: world.loginPage.registerLink, label };
  }
  throw new Error(`Opción no mapeada: "${label}"`);
}

function ensureOption(world: CustomWorld): OptionMeta {
  if (!world.currentOption) {
    throw new Error('No hay opción actualmente seleccionada (falta el paso "veo la opción ...").');
  }
  return world.currentOption;
}
