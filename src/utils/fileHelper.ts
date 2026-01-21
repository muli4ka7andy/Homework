import * as fs from "fs";
import * as path from "path";

// Utility class for file system operations related to downloads.
export class FileHelper {
  private downloadDir: string;

  constructor(downloadDir: string) {
    this.downloadDir = downloadDir;
  }

  // Ensures the download directory exists.
  ensureDownloadDir(): void {
    if (!fs.existsSync(this.downloadDir)) {
      fs.mkdirSync(this.downloadDir, { recursive: true });
    }
  }

  // Clears all files from the download directory.
  clearDownloadDir(): void {
    if (!fs.existsSync(this.downloadDir)) {
      return;
    }
    const existingFiles = fs.readdirSync(this.downloadDir);
    for (const file of existingFiles) {
      fs.unlinkSync(path.join(this.downloadDir, file));
    }
  }

  // Waits for an image file to appear in the download directory.
  async waitForDownloadedFile(
    timeoutMs: number = 45000,
    pollIntervalMs: number = 1000
  ): Promise<string> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const files = fs.readdirSync(this.downloadDir);
      const downloadedFile = files.find((fileName) =>
        /\.(jpg|jpeg|png|webp)$/i.test(fileName)
      );

      if (downloadedFile) {
        return downloadedFile;
      }

      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error("No downloaded image file found within timeout.");
  }

  // Gets file statistics for a given file name.
  getFileStats(fileName: string): fs.Stats {
    const filePath = path.join(this.downloadDir, fileName);
    return fs.statSync(filePath);
  }

  // Gets the full path for a given file name.
  getFilePath(fileName: string): string {
    return path.join(this.downloadDir, fileName);
  }
}
