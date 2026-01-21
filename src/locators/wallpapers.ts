// Centralized locators for wallpaper portal UI elements used in tests.

export const cookieBannerLocators = {
  acceptButton: "#didomi-notice-agree-button",
  browseNowButton: "a[href='/ringtones-and-wallpapers']",
};

export const searchLocators = {
  searchInput: "#search",
  resultItem: ".wallpaper-item",
  resultTitle: ".wallpaper-title",
  noResultsHeading: "h1.H_heading__FfJtN",
  noResultsText: "p.Text_text__8XpvH",
  mobileRow: 'div[data-direction="mobile-row"]',
};

export const listingLocators = {
  freeBadge: ".badge-free",
  premiumBadge: ".Badge_badge__xuBFf",
  cardFooter: ".Card_card-footer__I2PFs",
};

export const detailsLocators = {
  downloadButton: "(//button[contains(., 'Download')])[last()]",
};

