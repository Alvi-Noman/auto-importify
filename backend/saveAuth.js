const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('https://www.alibaba.com');

  console.log("Login to Alibaba + Importify manually...");
  await page.waitForTimeout(60000);

  await context.storageState({ path: 'auth.json' });
  await browser.close();
})();