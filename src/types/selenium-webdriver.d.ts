declare module "selenium-webdriver" {
  // Minimal type surface required by the current test code and driver setup.
  export interface WebDriver {
    get(url: string): Promise<void>;
    quit(): Promise<void>;
    wait(...args: any[]): Promise<any>;
    findElement(by: any): Promise<any>;
    findElements(by: any): Promise<any[]>;
    getCurrentUrl(): Promise<string>;
    executeScript(script: string, ...args: any[]): Promise<any>;
  }

  export class Builder {
    forBrowser(name: string): this;
    setChromeOptions(options: any): this;
    setChromeService(service: any): this;
    build(): Promise<WebDriver>;
  }

  export const By: any;
  export const until: {
    elementLocated(by: any): any;
    elementsLocated(by: any): any;
    stalenessOf(element: any): any;
  };
}

declare module "selenium-webdriver/chrome" {
  export class Options {
    setUserPreferences(prefs: Record<string, unknown>): this;
  }

  export class ServiceBuilder {
    constructor(executablePath: string);
  }

  const _default: {
    Options: typeof Options;
    ServiceBuilder: typeof ServiceBuilder;
  };

  export default _default;
}
