import type { WebDriver } from "selenium-webdriver";
import { SearchPage } from "../pages/SearchPage";

export interface FreeIdentificationResult {
  isFreeBadgeVisible: boolean;
}

export interface PremiumIdentificationResult {
  isPremiumBadgeVisible: boolean;
  priceText: string;
}

// Searches for "sunset" and checks if at least one free badge is visible in results.
export async function identifyFreeItem(
  driver: WebDriver,
  baseUrl: string
): Promise<FreeIdentificationResult> {
  const searchPage = new SearchPage(driver, baseUrl);
  await searchPage.open();
  await searchPage.search("sunset");
  const isFreeBadgeVisible = await searchPage.hasFreeBadgeInResults();

  return { isFreeBadgeVisible };
}

// Searches for "sunset" and checks if at least one premium badge is visible in results.
export async function identifyPremiumItem(
  driver: WebDriver,
  baseUrl: string
): Promise<PremiumIdentificationResult> {
  const searchPage = new SearchPage(driver, baseUrl);
  await searchPage.open();
  await searchPage.search("sunset");
  const isPremiumBadgeVisible = await searchPage.hasPremiumBadgeInResults();
  const priceText = await searchPage.getPremiumPriceText();

  return {
    isPremiumBadgeVisible,
    priceText,
  };
}

