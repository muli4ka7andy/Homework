import { By, until } from "selenium-webdriver";
import type { WebDriver } from "selenium-webdriver";
import { BasePage } from "./BasePage";
import { detailsLocators } from "../locators/wallpapers";

// Page Object for the wallpaper details page.
export class DetailsPage extends BasePage {
  constructor(driver: WebDriver, baseUrl: string) {
    super(driver, baseUrl);
  }

  // Clicks the download button to initiate download.
  async clickDownloadButton(): Promise<void> {
    // Wait for button to be located and visible
    const downloadButton = await this.driver.wait(
      until.elementLocated(By.xpath(detailsLocators.downloadButton)),
      20000
    );
    
    // Wait for button to be visible on screen
    await this.driver.wait(
      async () => {
        try {
          return await downloadButton.isDisplayed();
        } catch {
          return false;
        }
      },
      20000
    );
    
    // Scroll to button to ensure it's in view
    await this.driver.executeScript(
      "arguments[0].scrollIntoView({ behavior: 'smooth', block: 'center' });",
      downloadButton
    );
    
    // Wait a bit for scroll to complete
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    await downloadButton.click();
  }
}
