import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  ITestCaseHookParameter,
  Status,
  setDefaultTimeout,
} from '@cucumber/cucumber';
import { Browser, chromium, firefox, webkit } from '@playwright/test';
import { BROWSER, DEFAULT_TIMEOUT, launchOptions } from '../../playwright.config';
import { CustomWorld } from './world';

setDefaultTimeout(DEFAULT_TIMEOUT);

let sharedBrowser: Browser | undefined;

/** Headed launch puede tardar más que headless; el default de Cucumber (10s) no alcanza. */
const BROWSER_LAUNCH_TIMEOUT_MS = 120_000;

BeforeAll({ timeout: BROWSER_LAUNCH_TIMEOUT_MS }, async function () {
  switch (BROWSER) {
    case 'firefox':
      sharedBrowser = await firefox.launch(launchOptions);
      break;
    case 'webkit':
      sharedBrowser = await webkit.launch(launchOptions);
      break;
    case 'chromium':
    default:
      sharedBrowser = await chromium.launch(launchOptions);
      break;
  }
});

Before(async function (this: CustomWorld) {
  if (!sharedBrowser) {
    throw new Error('Browser no inicializado. Verificar BeforeAll hook.');
  }
  this.browser = sharedBrowser;
  await this.openContext();
});

After(async function (this: CustomWorld, scenario: ITestCaseHookParameter) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    try {
      const screenshot = await this.page.screenshot({ fullPage: true });
      this.attach(screenshot, 'image/png');
    } catch (_) {
      /* no-op */
    }
  }
  await this.closeContext();
});

AfterAll(async function () {
  if (sharedBrowser) {
    await sharedBrowser.close();
  }
});
