const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // Maximize browser window for all browsers
      on("before:browser:launch", (browser = {}, launchOptions) => {
        if (browser.family === "chromium") {
          // Chrome, Edge, Brave
          launchOptions.args.push("--start-maximized");
        } else {
          // Firefox and WebKit
          launchOptions.args.push("--width=1920");
          launchOptions.args.push("--height=1080");
        }
        return launchOptions;
      });

      return config;
    },

    // Default viewport size
    viewportWidth: 1920,
    viewportHeight: 1080,

    // Experimental options for Cypress Studio, etc.
    experimentalStudio: true,
    experimentalInteractiveRunEvents: true,
    experimentalCspAllowList: true,
    experimentalSourceRewriting: true,
    experimentalRunAllSpecs: true,

    chromeWebSecurity: false,
  },
});
