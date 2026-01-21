import type { WebDriver } from "selenium-webdriver";
import * as assert from "assert";
import { createDriver } from "../config/webdriverSetup";
import {
  identifyFreeItem,
  identifyPremiumItem,
} from "../logic/identificationLogic";

const baseUrl = process.env.PORTAL_BASE_URL ?? "";

describe("Free vs premium wallpaper identification", function () {
  let driver: WebDriver;

  this.timeout(60000);

  before(async () => {
    if (!baseUrl) {
      throw new Error("PORTAL_BASE_URL environment variable is not set.");
    }
    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it("TC-004: identifies at least one free wallpaper item", async () => {
    const { isFreeBadgeVisible } = await identifyFreeItem(driver, baseUrl);

    assert.strictEqual(
      isFreeBadgeVisible,
      true,
      "Free badge or label should be visible on a free item"
    );
  });

  it("TC-005: identifies at least one premium wallpaper item", async () => {
    const { isPremiumBadgeVisible, priceText } = await identifyPremiumItem(
      driver,
      baseUrl
    );

    assert.strictEqual(
      isPremiumBadgeVisible,
      true,
      "Premium badge or label should be visible on a premium item"
    );
    assert.ok(
      priceText.trim().length > 0,
      "Premium item should display a price, credit amount, or similar indicator"
    );
  });
});

