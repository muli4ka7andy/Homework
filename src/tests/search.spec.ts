import { WebDriver } from "selenium-webdriver";
import * as assert from "assert";
import { createDriver } from "../config/webdriverSetup";
import { searchByKeyword, searchNoResults } from "../logic/searchLogic";

const baseUrl = process.env.PORTAL_BASE_URL ?? "";

describe("Wallpaper search by keyword", function () {
  let driver: WebDriver;

  // UI tests can be slow, so the timeout is increased.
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

  it("TC-001: returns results that match the keyword", async () => {
    const keyword = "sunset";
    const { currentUrl, wallpaperIds } = await searchByKeyword(
      driver,
      baseUrl,
      keyword
    );

    assert.ok(
      wallpaperIds.length > 0,
      `Expected to find at least one wallpaper link with /wallpapers/{uuid} pattern. Current URL: ${currentUrl}`
    );

    // Validate UUID format (8-4-4-4-12 hex characters) for the first result
    const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
    assert.ok(
      uuidPattern.test(wallpaperIds[0]),
      `First wallpaper ID should be a valid UUID format. Found: ${wallpaperIds[0]}`
    );
  });

  it("TC-002: shows a clear message if no results are found", async () => {
    const randomKeyword = "qqqxxxyyy123456";

    const { heading, text } = await searchNoResults(
      driver,
      baseUrl,
      randomKeyword
    );

    assert.ok(
      heading.includes("oops") && heading.includes("couldn") && heading.includes("find it"),
      `Expected heading to contain "Oops", "couldn" and "find it". Found: ${heading}`
    );

    assert.ok(
      text.includes("try the search keywords below") ||
        text.includes("check out this cool wallpaper"),
      `Expected text to contain message about trying keywords or checking wallpaper. Found: ${text}`
    );
  });
});

