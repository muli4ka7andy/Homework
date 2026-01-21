## Wallpaper Search Automation (TypeScript + Selenium)

Automated UI tests for a wallpaper portal that supports keyword search, free vs premium items, and downloading free wallpapers.

All source code and comments are in English and do not contain the restricted brand word.

### Prerequisites

- **Node.js**: v18+ recommended  
- **npm**: comes with Node.js  
- **Google Chrome** installed locally

### Environment configuration

The tests take the portal base URL from an environment variable so that no brand names are hard coded in the test sources.

- **On Windows (PowerShell)**:

```powershell
$env:PORTAL_BASE_URL="https://www.zedge.net"
npm test
```

- **On macOS / Linux (bash)**:

```bash
export PORTAL_BASE_URL="https://www.zedge.net"
npm test
```

You can point this variable to any compatible environment (production, staging, QA).

### Installation

From the project root:

```bash
npm install
```

### Running the tests from the command line

Run the full automated suite:

```bash
npm test
```

This executes all `*.spec.ts` files under `src/tests` using Mocha, TypeScript, and Selenium WebDriver.

### Project structure

```text
src/
  config/
    webdriverSetup.ts      # WebDriver factory and browser options
  locators/
    wallpapers.ts          # Centralized CSS/XPath selectors
  logic/
    searchLogic.ts         # Business logic for search scenarios
    identificationLogic.ts # Business logic for free/premium identification
    downloadLogic.ts       # Business logic for download scenarios
  pages/
    BasePage.ts            # Base Page Object with common functionality
    SearchPage.ts          # Page Object for search functionality
    ListingPage.ts         # Page Object for listing pages
    DetailsPage.ts         # Page Object for wallpaper details page
  tests/
    search.spec.ts         # Keyword search test cases
    identification.spec.ts # Free vs premium identification test cases
    download.spec.ts       # Free download + file verification test cases
  types/
    selenium-webdriver.d.ts # TypeScript type declarations
  utils/
    fileHelper.ts          # File system utilities for downloads
downloads/                 # Target folder for downloaded wallpapers
package.json
tsconfig.json
README.md
```

### High‑level test scenarios

- **Search by keyword**
  - User opens the portal home page.
  - User enters a popular keyword (for example: "sunset") in the search field and submits.
  - System shows a grid/list of wallpapers related to the keyword.
  - Each result item displays at least a thumbnail and title.

- **Search with no results**
  - User searches for a random, unlikely term.
  - System shows a clear "no results" message and does not show wallpaper items.

- **Identify free vs premium items**
  - When a search query returns mixed content, each item is clearly marked as either free or premium (badge, label, price, or similar).
  - Free items do not show any price or credit requirement.
  - Premium items show a price, credit, or unlock indication and may require additional user actions before download.

- **Download free wallpaper and verify**
  - User filters or navigates to a list that contains at least one free wallpaper.
  - User opens the details page for a free wallpaper.
  - User initiates the download using the main download control.
  - Browser downloads the file without requesting payment.
  - The downloaded file appears in the configured `downloads` folder, has an expected image extension (for example `.jpg` or `.png`), and has a non‑zero size.

### Mapping of scenarios to automated tests

- **TC-001**: Search by keyword ("sunset") returns at least one result with valid wallpaper UUIDs in the results.
- **TC-002**: Search with a random term shows a "no results" message with specific heading and text.
- **TC-004**: Search for "sunset" and verify that at least one free wallpaper item is present (item without card footer).
- **TC-005**: Search for "sunset" and verify that at least one premium wallpaper item is present (item with card footer) and shows price text.
- **TC-006 & TC-007**: Search for "sunset", find a free wallpaper, download it, and verify that:
  - The file exists on disk
  - The file size is larger than 1 KB
  - The file has a valid image extension (jpg, jpeg, png, webp, gif, bmp, svg)
  - The file is automatically deleted after verification

### Design principles

The codebase follows software engineering best practices:

- **KISS** (Keep It Simple, Stupid): Simple, straightforward implementations
- **DRY** (Don't Repeat Yourself): Common logic extracted into reusable methods
- **YAGNI** (You Aren't Gonna Need It): Only implemented features that are actually used
- **SOLID**: 
  - Single Responsibility: Each class has a single, well-defined purpose
  - Open/Closed: Base classes are extended, not modified
  - Dependency Inversion: Dependencies injected through constructors

### Architecture

- **Page Object Model (POM)**: UI elements and interactions are encapsulated in Page Objects
- **Centralized Locators**: All CSS/XPath selectors are stored in `src/locators/wallpapers.ts`
- **Business Logic Separation**: Test logic is separated from UI interaction logic
- **Type Safety**: Full TypeScript support with proper type declarations

### Notes about selectors and stability

- The CSS selectors in the example tests (`input[name='search']`, result item containers, badges, buttons, and so on) are placeholders.
- You will need to align them with the actual portal HTML (for example: using test IDs, stable data attributes, or agreed UI contract selectors).
- Where possible, prefer selectors based on `data-testid` or similar attributes instead of brittle visual‑only class names.

### Git usage

- You can initialize a Git repository in this folder and push it to any public hosting provider (for example, GitHub).
- Remember not to use the restricted brand word in commit messages.

