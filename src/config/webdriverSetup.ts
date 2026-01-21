import { Builder, WebDriver } from "selenium-webdriver";
import { Options } from "selenium-webdriver/chrome";
import { ServiceBuilder } from "selenium-webdriver/chrome";
import * as path from "path";
import * as fs from "fs";

// Creates a Chrome WebDriver instance configured with a custom download directory.
export async function createDriver(): Promise<WebDriver> {
  const downloadDir = path.resolve(__dirname, "../../downloads");

  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }

  // Find ChromeDriver executable from node_modules
  // The chromedriver package exports the path to the executable
  const chromedriverPath = require("chromedriver").path;
  const service = new ServiceBuilder(chromedriverPath);

  const options = new Options();

  // Configure automatic downloads into the project downloads folder.
  options.setUserPreferences({
    "download.default_directory": downloadDir,
    "download.prompt_for_download": false,
    "download.directory_upgrade": true,
    "safebrowsing.enabled": true,
  } as Record<string, unknown>);

  return await new Builder()
    .forBrowser("chrome")
    .setChromeService(service)
    .setChromeOptions(options)
    .build();
}

