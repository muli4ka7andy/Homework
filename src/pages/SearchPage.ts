import { By, until } from "selenium-webdriver";
import type { WebDriver } from "selenium-webdriver";
import { BasePage } from "./BasePage";
import { searchLocators, listingLocators } from "../locators/wallpapers";

// Page Object for the search functionality.
export class SearchPage extends BasePage {
  constructor(driver: WebDriver, baseUrl: string) {
    super(driver, baseUrl);
  }

  // Navigates to the home page.
  async open(): Promise<void> {
    await this.navigateTo(this.baseUrl);
  }

  // Performs a search by entering a keyword and submitting.
  async search(keyword: string): Promise<void> {
    const searchInput = await this.waitForElement(
      searchLocators.searchInput,
      15000
    );
    await searchInput.clear();
    await searchInput.sendKeys(keyword);
    await searchInput.submit();
    
    // Wait for page to load after search - wait for document ready state
    await this.driver.wait(async () => {
      const readyState = await this.driver.executeScript("return document.readyState");
      return readyState === "complete";
    }, 10000);
    
    // Additional wait for search results or no results message to appear
    await this.driver.wait(async () => {
      try {
        // Check if results appeared
        const wallpaperIds = await this.findWallpaperLinks();
        if (wallpaperIds.length > 0) {
          return true;
        }
        // Check if no results message appeared - look for heading by text parts using XPath
        try {
          const heading = await this.driver.findElement(
            By.xpath("//h1[contains(., 'Oops') and contains(., 'find it')]")
          );
          if (await heading.isDisplayed()) {
            return true;
          }
        } catch {
          // Continue waiting
        }
      } catch {
        // Continue waiting
      }
      return false;
    }, 20000);
  }

  // Returns the no results heading and text if present.
  async getNoResultsMessage(): Promise<{ heading: string; text: string }> {
    // Find heading by text parts using XPath (avoiding apostrophe issues)
    const noResultsHeading = await this.driver.wait(
      until.elementLocated(By.xpath("//h1[contains(., 'Oops') and contains(., 'find it')]")),
      20000
    );

    // Find text by full text using XPath
    const noResultsText = await this.driver.wait(
      until.elementLocated(By.xpath("//p[contains(., 'Try the search keywords below, or check out this cool wallpaper!')]")),
      20000
    );

    return {
      heading: (await noResultsHeading.getText()).toLowerCase(),
      text: (await noResultsText.getText()).toLowerCase(),
    };
  }

  // Returns the current page URL.
  async getCurrentUrl(): Promise<string> {
    return await this.driver.getCurrentUrl();
  }

  // Extracts wallpaper ID from URL using regex pattern /wallpapers/{uuid}.
  extractWallpaperId(url: string): string | null {
    const pattern = /\/wallpapers\/([a-f0-9-]{36})/i;
    const match = url.match(pattern);
    return match ? match[1] : null;
  }

  // Finds wallpaper links on the page and extracts IDs from them.
  async findWallpaperLinks(): Promise<string[]> {
    try {
      const links = await this.driver.findElements(
        By.css('a[href*="/wallpapers/"]')
      );
      const wallpaperIds: string[] = [];
      for (const link of links) {
        const href = await link.getAttribute("href");
        if (href) {
          const id = this.extractWallpaperId(href);
          if (id) {
            wallpaperIds.push(id);
          }
        }
      }
      return wallpaperIds;
    } catch {
      return [];
    }
  }

  // Gets all result items from search results.
  async getResultItems(): Promise<any[]> {
    try {
      const cards = await this.driver.findElements(By.css('[class*="Card"]'));
      if (cards.length > 0) {
        return cards;
      }
    } catch {
      // Fallback to wallpaper-item selector
    }
    return await this.waitForElements(searchLocators.resultItem, 20000);
  }

  // Checks if an item has a card footer (premium items have it).
  private async hasCardFooter(item: any): Promise<boolean> {
    try {
      const footer = await item.findElement(By.css(listingLocators.cardFooter));
      return await footer.isDisplayed();
    } catch {
      return false;
    }
  }

  // Checks if at least one free item is present in search results.
  // Free = card without card footer.
  async hasFreeBadgeInResults(): Promise<boolean> {
    try {
      const items = await this.getResultItems();
      for (const item of items) {
        if (!(await this.hasCardFooter(item))) {
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  }

  // Checks if at least one premium badge is visible in search results.
  // Premium = card with card footer.
  async hasPremiumBadgeInResults(): Promise<boolean> {
    try {
      const items = await this.getResultItems();
      for (const item of items) {
        if (await this.hasCardFooter(item)) {
          return true;
        }
      }
      return false;
    } catch {
      return false;
    }
  }

  // Gets price text from the first premium item found in search results.
  async getPremiumPriceText(): Promise<string> {
    try {
      const items = await this.getResultItems();
      for (const item of items) {
        if (await this.hasCardFooter(item)) {
          try {
            const footer = await item.findElement(By.css(listingLocators.cardFooter));
            const premiumBadge = await footer.findElement(By.css(listingLocators.premiumBadge));
            if (await premiumBadge.isDisplayed()) {
              return await premiumBadge.getText();
            }
          } catch {
            // Continue checking other items
          }
        }
      }
      return "";
    } catch {
      return "";
    }
  }

  // Gets the first free item from search results and clicks on it to open details page.
  async clickFirstFreeItem(): Promise<void> {
    // Find all mobile row containers
    const rows = await this.driver.wait(
      until.elementsLocated(By.css(searchLocators.mobileRow)),
      20000
    );

    if (rows.length === 0) {
      throw new Error("No mobile row containers found in search results");
    }

    // Iterate through each row
    for (const row of rows) {
      try {
        // Find all links in this row
        const links = await row.findElements(By.css('a[href*="/wallpapers/"]'));
        
        for (const link of links) {
          try {
            // Check if this link contains card footer inside it (premium items have it)
            let hasCardFooter = false;
            try {
              const cardFooter = await link.findElement(By.css(listingLocators.cardFooter));
              if (await cardFooter.isDisplayed()) {
                hasCardFooter = true;
              }
            } catch {
              // No card footer found inside this link -> it's free
              hasCardFooter = false;
            }

            // If link doesn't have card footer, click it (free item)
            if (!hasCardFooter) {
              await link.click();
              await this.waitForPageLoad();
              
              // Wait for URL to contain /wallpapers/
              await this.driver.wait(async () => {
                const currentUrl = await this.driver.getCurrentUrl();
                return currentUrl.includes("/wallpapers/");
              }, 10000);

              return;
            }
          } catch {
            // Continue to next link
            continue;
          }
        }
      } catch {
        // Continue to next row
        continue;
      }
    }

    throw new Error("No free items found in search results");
  }
}
