import type { LaunchOptions } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export const BASE_URL: string = process.env.BASE_URL ?? 'http://localhost:8080';
export const HEADLESS: boolean = process.env.HEADLESS !== 'false';
export const DEFAULT_TIMEOUT: number = Number(process.env.DEFAULT_TIMEOUT ?? 10000);
export const BROWSER: 'chromium' | 'firefox' | 'webkit' =
  (process.env.BROWSER as 'chromium' | 'firefox' | 'webkit') ?? 'chromium';

export const launchOptions: LaunchOptions = {
  headless: HEADLESS,
  timeout: 120_000,
  args: BROWSER === 'chromium' ? ['--disable-dev-shm-usage'] : [],
};
