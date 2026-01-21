import { By } from "selenium-webdriver";
import type { WebDriver } from "selenium-webdriver";
import { BasePage } from "./BasePage";
import { listingLocators, searchLocators } from "../locators/wallpapers";

// Page Object for the wallpaper listing page (free or premium).
export class ListingPage extends BasePage {
  constructor(driver: WebDriver, baseUrl: string) {
    super(driver, baseUrl);
  }

  // Navigates to the free wallpapers listing.
  async openFreeListing(): Promise<void> {
    await this.navigateTo(this.baseUrl + "/?filter=free");
  }

  // Navigates to the premium wallpapers listing.
  async openPremiumListing(): Promise<void> {
    await this.navigateTo(this.baseUrl + "/?filter=premium");
  }

  // Gets the first wallpaper item from the listing.
  async getFirstItem(): Promise<any> {
    return await this.waitForElement(searchLocators.resultItem, 20000);
  }

  // Checks if the free badge is visible on the first item.
  async isFreeBadgeVisible(): Promise<boolean> {
    const item = await this.getFirstItem();
    const freeBadge = await item.findElement(By.css(listingLocators.freeBadge));
    return await freeBadge.isDisplayed();
  }

  // Checks if the premium badge is visible on the first item.
  async isPremiumBadgeVisible(): Promise<boolean> {
    const item = await this.getFirstItem();
    const premiumBadge = await item.findElement(
      By.css(listingLocators.premiumBadge)
    );
    return await premiumBadge.isDisplayed();
  }

  // Gets the price text from the first item.
  async getPriceText(): Promise<string> {
    const item = await this.getFirstItem();
    const footer = await item.findElement(By.css(listingLocators.cardFooter));
    const priceElement = await footer.findElement(By.css(listingLocators.premiumBadge));
    return await priceElement.getText();
  }

  // Clicks on the first item to navigate to its details page.
  async clickFirstItem(): Promise<void> {
    const item = await this.getFirstItem();
    await item.click();
  }
}
