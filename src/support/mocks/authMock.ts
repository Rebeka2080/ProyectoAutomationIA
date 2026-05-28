import { Page, Route } from '@playwright/test';
import { readFileSync } from 'fs';
import path from 'path';

export type AuthMode = 'catalog' | 'force_internal_error';

interface UserCatalogEntry {
  email: string;
  password?: string;
  status?: 'active' | 'locked';
  userData?: { id: string; email: string; role: string };
  token?: string;
  exists?: boolean;
}

interface UserCatalog {
  [key: string]: UserCatalogEntry;
}

interface AuthResponseFixture {
  status: number;
  body: Record<string, unknown>;
}

const FIXTURES_DIR = path.resolve(__dirname, '..', '..', '..', 'fixtures', 'auth');

function loadCatalog(): UserCatalog {
  const catalogPath = path.join(FIXTURES_DIR, 'users.json');
  return JSON.parse(readFileSync(catalogPath, 'utf-8')) as UserCatalog;
}

function loadResponse(scenario: string): AuthResponseFixture {
  const responsePath = path.join(FIXTURES_DIR, 'responses', `${scenario}.json`);
  return JSON.parse(readFileSync(responsePath, 'utf-8')) as AuthResponseFixture;
}

function findUserByEmail(catalog: UserCatalog, email: string): UserCatalogEntry | undefined {
  return Object.values(catalog).find((user) => user.email === email);
}

async function respondWithCatalogLogic(route: Route): Promise<void> {
  const catalog = loadCatalog();
  let email = '';
  let password = '';

  try {
    const postData = route.request().postDataJSON() as { email?: string; password?: string };
    email = postData.email ?? '';
    password = postData.password ?? '';
  } catch (_) {
    /* no-op */
  }

  const user = findUserByEmail(catalog, email);

  if (!user || user.exists === false) {
    const response = loadResponse('invalid_credentials');
    await route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    });
    return;
  }

  if (user.status === 'locked') {
    const response = loadResponse('account_locked');
    await route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    });
    return;
  }

  if (user.password !== password) {
    const response = loadResponse('invalid_credentials');
    await route.fulfill({
      status: response.status,
      contentType: 'application/json',
      body: JSON.stringify(response.body),
    });
    return;
  }

  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      token: user.token,
      userData: user.userData,
      redirectUrl: '/home.html',
    }),
  });
}

async function respondWithInternalError(route: Route): Promise<void> {
  const response = loadResponse('internal_error');
  await route.fulfill({
    status: response.status,
    contentType: 'application/json',
    body: JSON.stringify(response.body),
  });
}

export async function setupAuthMock(page: Page, mode: AuthMode = 'catalog'): Promise<void> {
  await page.unroute('**/api/auth/login').catch(() => undefined);

  await page.route('**/api/auth/login', async (route) => {
    if (mode === 'force_internal_error') {
      await respondWithInternalError(route);
      return;
    }
    await respondWithCatalogLogic(route);
  });
}
