import type { WebDriver } from "selenium-webdriver";
import { SearchPage } from "../pages/SearchPage";
import { DetailsPage } from "../pages/DetailsPage";
import { FileHelper } from "../utils/fileHelper";

export interface DownloadResult {
  downloadedFilePath: string;
  fileSize: number;
}

// Searches for "sunset", finds a free wallpaper, and downloads it.
export async function downloadFreeWallpaper(
  driver: WebDriver,
  baseUrl: string,
  downloadDir: string
): Promise<DownloadResult> {
  const searchPage = new SearchPage(driver, baseUrl);
  await searchPage.open();
  await searchPage.search("sunset");
  await searchPage.clickFirstFreeItem();

  const detailsPage = new DetailsPage(driver, baseUrl);
  await detailsPage.clickDownloadButton();

  // Wait a bit for download to start
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const fileHelper = new FileHelper(downloadDir);
  const downloadedFileName = await fileHelper.waitForDownloadedFile(60000);
  const filePath = fileHelper.getFilePath(downloadedFileName);
  const stats = fileHelper.getFileStats(downloadedFileName);

  return {
    downloadedFilePath: filePath,
    fileSize: stats.size,
  };
}

