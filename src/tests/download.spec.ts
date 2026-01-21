import { WebDriver } from "selenium-webdriver";
import * as assert from "assert";
import { createDriver } from "../config/webdriverSetup";
import * as path from "path";
import * as fs from "fs";
import { downloadFreeWallpaper } from "../logic/downloadLogic";
import { FileHelper } from "../utils/fileHelper";

const baseUrl = process.env.PORTAL_BASE_URL ?? "";

describe("Download free wallpaper and verify file", function () {
  let driver: WebDriver;
  const downloadDir = path.resolve(__dirname, "../../downloads");
  let fileHelper: FileHelper;

  this.timeout(90000);

  before(async () => {
    if (!baseUrl) {
      throw new Error("PORTAL_BASE_URL environment variable is not set.");
    }

    fileHelper = new FileHelper(downloadDir);
    fileHelper.ensureDownloadDir();
    fileHelper.clearDownloadDir();

    driver = await createDriver();
  });

  after(async () => {
    await driver.quit();
  });

  it("TC-006 & TC-007: downloads a free wallpaper and verifies the file", async () => {
    const { downloadedFilePath, fileSize } = await downloadFreeWallpaper(
      driver,
      baseUrl,
      downloadDir
    );

    assert.ok(
      fs.existsSync(downloadedFilePath),
      "Downloaded file should exist on disk"
    );

    assert.ok(
      fileSize > 1024,
      "Downloaded file size should be larger than 1 KB"
    );

    // Verify file has a valid image extension
    const imageExtensions = /\.(jpg|jpeg|png|webp|gif|bmp|svg)$/i;
    const fileName = path.basename(downloadedFilePath);
    assert.ok(
      imageExtensions.test(fileName),
      `Downloaded file should have a valid image extension (jpg, jpeg, png, webp, gif, bmp, svg). Found: ${fileName}`
    );

    // Clean up downloaded file after verification
    fs.unlinkSync(downloadedFilePath);
  });
});

