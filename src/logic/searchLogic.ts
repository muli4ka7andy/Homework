import type { WebDriver } from "selenium-webdriver";
import { By } from "selenium-webdriver";
import { SearchPage } from "../pages/SearchPage";
import { searchLocators } from "../locators/wallpapers";

export interface SearchByKeywordResult {
  currentUrl: string;
  wallpaperIds: string[];
}

export interface SearchNoResultsResult {
  heading: string;
  text: string;
}

// Performs a search by keyword and returns data required for assertions.
export async function searchByKeyword(
  driver: WebDriver,
  baseUrl: string,
  keyword: string
): Promise<SearchByKeywordResult> {
  const searchPage = new SearchPage(driver, baseUrl);
  await searchPage.open();
  await searchPage.search(keyword);

  // Wait for search results to appear on the page
  await driver.wait(async () => {
    const wallpaperIds = await searchPage.findWallpaperLinks();
    return wallpaperIds.length > 0;
  }, 10000);

  const currentUrl = await searchPage.getCurrentUrl();
  const wallpaperIds = await searchPage.findWallpaperLinks();

  return {
    currentUrl,
    wallpaperIds,
  };
}

// Performs a search that should produce no results and returns the message text.
export async function searchNoResults(
  driver: WebDriver,
  baseUrl: string,
  keyword: string
): Promise<SearchNoResultsResult> {
  const searchPage = new SearchPage(driver, baseUrl);
  await searchPage.open();
  await searchPage.search(keyword);

  // Wait a bit more for the no results message to appear
  await driver.wait(async () => {
    try {
      const heading = await driver.findElement(
        By.xpath("//h1[contains(., 'Oops') and contains(., 'find it')]")
      );
      return await heading.isDisplayed();
    } catch {
      return false;
    }
  }, 15000);

  // Get the no results message
  const { heading, text } = await searchPage.getNoResultsMessage();

  return { heading, text };
}

