const { chromium } = require('playwright');
const fs = require('fs');
const { generateContent } = require('./ai');

function log(step, msg) {
  console.log(`[${new Date().toLocaleTimeString()}] [${step}] ${msg}`);
}

const MAX_RETRIES = 3;

// =============================
// 🔥 MAIN ENTRY
// =============================
(async () => {
  const browser = await chromium.connectOverCDP('http://localhost:9222');
  const context = browser.contexts()[0];
  const page = await context.newPage();

  const products = JSON.parse(fs.readFileSync('products.json', 'utf8'));

  for (let i = 0; i < products.length; i++) {
    let success = false;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        log("QUEUE", `Product ${i + 1}/${products.length} — Attempt ${attempt}`);

        await processProduct(page, products[i]);

        success = true;
        log("SUCCESS", `Product ${i + 1} done ✅`);
        break;

      } catch (err) {
        log("RETRY", `Attempt ${attempt} failed: ${err.message}`);
        await safeReset(page);
      }
    }

    if (!success) {
      log("FAILED", `Product ${i + 1} skipped ❌`);
      fs.appendFileSync('failed.txt', products[i].link + '\n');
    }

    const randomDelay = Math.floor(Math.random() * 4000) + 3000;
    await page.waitForTimeout(randomDelay);
  }

  log("SYSTEM", "All products processed 🚀");
})();

// =============================
// 🔥 PROCESS SINGLE PRODUCT
// =============================
async function processProduct(page, product) {

  log("PRODUCT", `Starting: ${product.link}`);

  await page.goto(product.link, { waitUntil: 'domcontentloaded', timeout: 60000 });

  await page.waitForTimeout(2000);
  await handleCaptchaIfPresent(page);

  // ===== SCRAPE TITLE =====
  let originalTitle = "No Title";
  try {
    originalTitle = await page.locator('h1').first().innerText();
    log("SCRAPE", originalTitle);
  } catch (e) {
    log("SCRAPE ERROR", e.message);
  }

  // ===== AI =====
  const { title, description } = await generateContent(originalTitle);
  log("AI TITLE", title);
  log("AI DESC", description.slice(0, 100));

  await handleCaptchaIfPresent(page);

  // ===== OPEN IMPORTIFY =====
  await page.waitForSelector('.importify-add-button-page');
  await page.click('.importify-add-button-page');
  log("IMPORTIFY", "Clicked Add");

  await page.waitForSelector('#nameAll');
  log("POPUP", "Loaded");

  // =============================
  // 🔥 TITLE
  // =============================
  await page.waitForTimeout(4000);

  await page.evaluate((newTitle) => {
    const input = document.querySelector('#nameAll');
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype, 'value'
    ).set;
    setter.call(input, newTitle);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }, title);

  log("TITLE", "Applied");

  // =============================
  // 🔥 DESCRIPTION
  // =============================
  await handleDescription(page, description);

  // =============================
  // 🔥 PRODUCT TAB — Price & Compare
  // =============================
  await switchTab(page, 'product');

  await page.waitForFunction(() => {
    const el = document.querySelector('#priceInputElm');
    return el && el.offsetParent !== null;
  });

  log("TAB", "Product tab ready");

  await page.fill('#priceInputElm', product.price.toString());
  log("PRICE", `Filled ${product.price}`);

  await page.fill('#oldPriceInputElm', product.comparePrice.toString());
  log("COMPARE PRICE", `Filled ${product.comparePrice}`);

  // =============================
  // 🔥 VARIANTS TAB
  // =============================
  await handleVariants(page, product.price);

  // =============================
  // 🔥 BACK TO PRODUCT TAB & PUSH
  // =============================
  await switchTab(page, 'product');

  await page.waitForFunction(() => {
    const el = document.querySelector('#priceInputElm');
    return el && el.offsetParent !== null;
  });

  log("TAB", "Back to Product tab");

  await page.waitForTimeout(3000);

  const pushed = await clickButton(page, 'add to your store');
  if (!pushed) throw new Error("Push button not found — retrying");

  log("PUSH", "Add to your Store clicked ✅");
  await page.waitForTimeout(6000);

  log("DONE", "Product completed");
}

// =============================
// 🔥 VARIANTS HANDLER
// =============================
async function handleVariants(page, price) {
  try {

    // 🔥 Click Variants tab — search ALL buttons in document, not just importifyContainer
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button'))
        .find(b => b.innerText.trim().toLowerCase() === 'variants');
      if (btn) btn.click();
    });

    await page.waitForTimeout(2000);
    log("VARIANTS", "Tab clicked");

    // 🔥 Click "Select Variants" card using exact selector from your DOM
    await page.evaluate(() => {
      const card = document.querySelector(
        '#maindiv > section.accordion > section > article.accordion-item.accordion-active > div > div.blk.pricing.variantsDiv > div.variant-selection-cards > label:nth-child(2)'
      );
      if (card) {
        card.click();
      } else {
        // Fallback: find by text
        const labels = Array.from(document.querySelectorAll('label'));
        const fallback = labels.find(l =>
          l.innerText && l.innerText.trim().toLowerCase().includes('select variants')
        );
        if (fallback) fallback.click();
      }
    });

    await page.waitForTimeout(2000);
    log("VARIANTS", "Select Variants clicked");

    // 🔥 Wait for variant rows to appear
    await page.waitForFunction(() => {
      const rows = document.querySelectorAll('tr[class*="variant_price"]');
      return rows.length > 0;
    }, { timeout: 10000 }).catch(() => {
      log("VARIANTS", "Variant rows not found after wait — product may have no variants");
    });

    // 🔥 Fill price for ALL variant rows — use last td's input
    const filledCount = await page.evaluate((price) => {
      const rows = document.querySelectorAll('tr[class*="variant_price"]');

      if (!rows || rows.length === 0) return 0;

      let count = 0;
      rows.forEach((row) => {
        const tds = row.querySelectorAll('td');
        const lastTd = tds[tds.length - 1];
        const input = lastTd ? lastTd.querySelector('input') : null;

        if (input) {
          const setter = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype, 'value'
          ).set;
          setter.call(input, price.toString());
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          input.dispatchEvent(new Event('blur', { bubbles: true }));
          count++;
        }
      });

      return count;
    }, price);

    log("VARIANTS", `Price filled for ${filledCount} variant(s) ✅`);
    await page.waitForTimeout(2000);

  } catch (e) {
    log("VARIANTS ERROR", e.message);
    // Don't throw — variants may not exist on all products
  }
}

// =============================
// 🔥 CAPTCHA HANDLER
// =============================
async function handleCaptchaIfPresent(page, retryCount = 0) {
  try {
    const isCaptcha = await page.evaluate(() => {
      const byId = document.querySelector('#nc_1__scale_text');
      const byText = Array.from(document.querySelectorAll('*'))
        .find(el => el.childElementCount === 0 &&
              el.innerText &&
              el.innerText.trim() === 'Please slide to verify');
      return !!(byId || byText);
    });

    if (!isCaptcha) return false;

    log("CAPTCHA", "Detected! Attempting to slide...");

    await page.waitForTimeout(1500);

    const slider = page.locator('#nc_1_n1z').first();
    const sliderBox = await slider.boundingBox();

    if (!sliderBox) {
      log("CAPTCHA", "Slider box not found ❌");
      return false;
    }

    const startX = sliderBox.x + sliderBox.width / 2;
    const startY = sliderBox.y + sliderBox.height / 2;
    const endX = startX + 280;

    await page.mouse.move(startX, startY);
    await page.waitForTimeout(300);
    await page.mouse.down();
    await page.waitForTimeout(200);

    for (let x = startX; x <= endX; x += 4) {
      await page.mouse.move(x, startY + Math.random() * 2);
      await page.waitForTimeout(8);
    }

    await page.waitForTimeout(200);
    await page.mouse.up();

    log("CAPTCHA", "Slide done, waiting for result...");
    await page.waitForTimeout(3000);

    const stillCaptcha = await page.evaluate(() => {
      const byId = document.querySelector('#nc_1__scale_text');
      const byText = Array.from(document.querySelectorAll('*'))
        .find(el => el.childElementCount === 0 &&
              el.innerText &&
              el.innerText.trim() === 'Please slide to verify');
      return !!(byId || byText);
    });

    if (stillCaptcha && retryCount < 2) {
      log("CAPTCHA", `Still showing — retry ${retryCount + 1}...`);
      await page.waitForTimeout(2000);
      await handleCaptchaIfPresent(page, retryCount + 1);
    } else if (stillCaptcha) {
      throw new Error("CAPTCHA could not be solved");
    } else {
      log("CAPTCHA", "Passed ✅");
    }

    return true;

  } catch (e) {
    if (e.message === "CAPTCHA could not be solved") throw e;
    log("CAPTCHA ERROR", e.message);
    return false;
  }
}

// =============================
// 🔥 DESCRIPTION HANDLER
// =============================
async function handleDescription(page, description) {

  await switchTab(page, 'description');
  log("DESCRIPTION", "Tab clicked");

  await page.waitForFunction(() => {
    const el = document.querySelector('#importifyContainer .trumbowyg-editor');
    return el && el.offsetParent !== null;
  });

  await page.evaluate((desc) => {
    const editor = document.querySelector('#importifyContainer .trumbowyg-editor');
    if (!editor) return false;

    const html = `<p>${desc}</p>`;
    editor.innerHTML = html;

    editor.dispatchEvent(new Event('input', { bubbles: true }));
    editor.dispatchEvent(new Event('keyup', { bubbles: true }));
    editor.dispatchEvent(new Event('change', { bubbles: true }));

    if (window.jQuery && window.jQuery(editor).trumbowyg) {
      try { window.jQuery(editor).trumbowyg('html', html); } catch {}
    }

    const textarea = document.querySelector('#description');
    if (textarea) textarea.value = html;

    return true;
  }, description);

  log("DESCRIPTION", "Injected");

  const hiddenDesc = await page.evaluate(() => {
    const textarea = document.querySelector('#description');
    return textarea ? textarea.value : null;
  });

  log("DESCRIPTION DEBUG", hiddenDesc?.slice(0, 120) || "EMPTY ❌");
}

// =============================
// 🔥 TAB SWITCHER
// =============================
async function switchTab(page, tabName) {
  await page.evaluate((tab) => {
    // 🔥 Null guard — fall back to document if importifyContainer not found
    const container = document.querySelector('#importifyContainer') || document;
    const btn = Array.from(container.querySelectorAll('button'))
      .find(b => b.innerText.trim().toLowerCase() === tab);
    if (btn) btn.click();
  }, tabName);

  await page.waitForTimeout(2000);
  log("TAB", `Switched to ${tabName}`);
}

// =============================
// 🔥 BUTTON CLICK HELPER
// =============================
async function clickButton(page, textMatch) {
  return await page.evaluate((textMatch) => {
    const container = document.querySelector('#importifyContainer');
    if (!container) return false;

    const btn = Array.from(container.querySelectorAll('button'))
      .find(b => b.innerText.trim().toLowerCase().includes(textMatch));

    if (btn) { btn.click(); return true; }
    return false;
  }, textMatch);
}

// =============================
// 🔥 AUTO RECOVERY
// =============================
async function safeReset(page) {
  try {
    log("RECOVERY", "Resetting page...");
    await page.goto('about:blank');
    await page.waitForTimeout(2000);
  } catch (e) {
    log("RECOVERY ERROR", e.message);
  }
}