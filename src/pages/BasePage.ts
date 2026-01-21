import type { WebDriver } from "selenium-webdriver";
import { until, By } from "selenium-webdriver";
import { cookieBannerLocators } from "../locators/wallpapers";

// Base Page Object class providing common functionality for all page objects.
export abstract class BasePage {
  protected driver: WebDriver;
  protected baseUrl: string;

  constructor(driver: WebDriver, baseUrl: string) {
    this.driver = driver;
    this.baseUrl = baseUrl;
  }

  // Navigates to the page URL.
  async navigateTo(url: string): Promise<void> {
    await this.driver.get(url);
    // Automatically handle cookie banner if present
    await this.acceptCookiesIfPresent();
    // Handle "Browse Now" button if present
    await this.handleBrowseNowIfPresent();
  }

  // Waits for element to disappear after clicking.
  private async waitForElementToDisappear(selector: string, timeout: number = 5000): Promise<void> {
    try {
      await this.driver.wait(
        async () => {
          try {
            const element = await this.driver.findElement(By.css(selector));
            return !(await element.isDisplayed());
          } catch {
            return true; // Element not found means it's gone
          }
        },
        timeout
      );
    } catch {
      // Element might already be gone, continue
    }
  }

  // Accepts cookies if the cookie banner is present.
  async acceptCookiesIfPresent(): Promise<void> {
    try {
      const acceptButton = await this.driver.wait(
        until.elementLocated(By.css(cookieBannerLocators.acceptButton)),
        5000
      );
      if (await acceptButton.isDisplayed()) {
        await acceptButton.click();
        await this.waitForElementToDisappear(cookieBannerLocators.acceptButton);
      }
    } catch {
      // Cookie banner not present or already accepted, continue
    }
  }

  // Clicks "Browse Now" button if present.
  async handleBrowseNowIfPresent(): Promise<void> {
    try {
      const browseNowButton = await this.driver.wait(
        until.elementLocated(By.css(cookieBannerLocators.browseNowButton)),
        5000
      );
      if (await browseNowButton.isDisplayed()) {
        await browseNowButton.click();
        await this.waitForElementToDisappear(cookieBannerLocators.browseNowButton);
      }
    } catch {
      // "Browse Now" button not present, continue
    }
  }

  // Waits for an element to be located.
  protected async waitForElement(
    selector: string,
    timeout: number = 20000
  ): Promise<any> {
    return await this.driver.wait(
      until.elementLocated(By.css(selector)),
      timeout
    );
  }

  // Waits for multiple elements to be located.
  protected async waitForElements(
    selector: string,
    timeout: number = 20000
  ): Promise<any[]> {
    return await this.driver.wait(
      until.elementsLocated(By.css(selector)),
      timeout
    );
  }

  // Waits for page to load completely.
  protected async waitForPageLoad(timeout: number = 10000): Promise<void> {
    await this.driver.wait(async () => {
      const readyState = await this.driver.executeScript("return document.readyState");
      return readyState === "complete";
    }, timeout);
  }
}
