import {
  Browser,
  BrowserContext,
  BrowserContextOptions,
  Page,
  chromium,
  firefox,
  webkit,
} from '@playwright/test';
import { World, IWorldOptions, setWorldConstructor } from '@cucumber/cucumber';
import { BASE_URL, BROWSER, launchOptions } from '../../playwright.config';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { HomePage } from '../pages/HomePage';

export interface SelectedOptionRef {
  locator: import('@playwright/test').Locator;
  label: string;
}

export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;

  loginPage!: LoginPage;
  registerPage!: RegisterPage;
  forgotPasswordPage!: ForgotPasswordPage;
  homePage!: HomePage;

  loginPayload?: unknown;
  currentOption?: SelectedOptionRef;

  constructor(options: IWorldOptions) {
    super(options);
  }

  get baseUrl(): string {
    return BASE_URL;
  }

  async openContext(contextOptions: BrowserContextOptions = {}): Promise<void> {
    this.context = await this.browser.newContext({
      baseURL: BASE_URL,
      ...contextOptions,
    });
    this.page = await this.context.newPage();
    this.initPageObjects();
    this.captureLoginRequest();
  }

  private initPageObjects(): void {
    this.loginPage = new LoginPage(this.page);
    this.registerPage = new RegisterPage(this.page);
    this.forgotPasswordPage = new ForgotPasswordPage(this.page);
    this.homePage = new HomePage(this.page);
  }

  private captureLoginRequest(): void {
    this.page.on('request', (request) => {
      if (request.url().includes('/api/auth/login') && request.method() === 'POST') {
        try {
          this.loginPayload = request.postDataJSON();
        } catch (_) {
          this.loginPayload = null;
        }
      }
    });
  }

  async closeContext(): Promise<void> {
    if (this.context) {
      await this.context.close();
    }
  }
}

setWorldConstructor(CustomWorld);
