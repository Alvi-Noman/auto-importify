/**
 * diagnostics-ui.js
 *
 * UI logic for the Importify Scraper Diagnostics dashboard.
 * Extracted from inline script to comply with MV3 CSP (no inline scripts).
 */

/* ──────────────────────────────────────────────────────
   Marketplace Data
   ────────────────────────────────────────────────────── */
var MARKETPLACES = [
    {id: 'walmart',        name: 'Walmart',          host: 'walmart.com',          searchUrl: 'https://www.walmart.com/search?q=KEYWORD',                         productPattern: '/ip/',             defaultUrl: 'https://www.walmart.com/ip/MUK-LUKS-Women-s-Cozy-Novelty-Clog-Slipper/16974817427'},
    {id: 'costco',         name: 'Costco',           host: 'costco.com',           searchUrl: 'https://www.costco.com/CatalogSearch?dept=All&keyword=KEYWORD',     productPattern: '.product.',        defaultUrl: 'https://www.costco.com/p/-/express-womens-satin-button-down-shirt/4000337151'},
    {id: 'costco_uk',      name: 'Costco UK',        host: 'costco.co.uk',         searchUrl: 'https://www.costco.co.uk/search?text=KEYWORD',                     productPattern: '/p/'},
    {id: 'wayfair',        name: 'Wayfair',          host: 'wayfair.com',          searchUrl: 'https://www.wayfair.com/keyword.php?keyword=KEYWORD',               productPattern: '.wayfair.com/'},
    {id: 'macys',          name: "Macy's",           host: 'macys.com',            searchUrl: 'https://www.macys.com/shop/featured/KEYWORD',                       productPattern: '/product/'},
    {id: 'nordstrom',      name: 'Nordstrom',        host: 'nordstrom.com',        searchUrl: 'https://www.nordstrom.com/sr?keyword=KEYWORD',                      productPattern: '/s/',              defaultUrl: 'https://www.nordstrom.com/s/spanx-airessentials-wide-leg-pants/6462017'},
    {id: 'kohls',          name: "Kohl's",           host: 'kohls.com',            searchUrl: 'https://www.kohls.com/search.jsp?search=KEYWORD',                   productPattern: '/product/'},
    {id: 'flipkart',       name: 'Flipkart',         host: 'flipkart.com',         searchUrl: 'https://www.flipkart.com/search?q=KEYWORD',                        productPattern: '/p/itm'},
    {id: 'lazada',         name: 'Lazada',           host: 'lazada.sg',            searchUrl: 'https://www.lazada.sg/catalog/?q=KEYWORD',                          productPattern: '-i',               defaultUrl: 'https://www.lazada.co.th/products/pdp-i5954703585-s126491143910.html'},
    {id: 'banggood',       name: 'Banggood',         host: 'banggood.com',         searchUrl: 'https://www.banggood.com/search/KEYWORD.html',                      productPattern: '-p-',              defaultUrl: 'https://sea.banggood.com/MJX-HYPER-GO-16208-16209-1-or-16-Brushless-High-Speed-RC-Car-Vehicle-Models-45km-or-h-p-1967165.html?cur_warehouse=CN&ID=6326710'},
    {id: 'wish',           name: 'Wish',             host: 'wish.com',             searchUrl: 'https://www.wish.com/search/KEYWORD',                               productPattern: '/product/'},
    {id: 'lightinthebox',  name: 'LightInTheBox',    host: 'lightinthebox.com',    searchUrl: 'https://www.lightinthebox.com/en/search.htm?keyword=KEYWORD',       productPattern: '-p-'},
    {id: 'overstock',      name: 'Overstock',        host: 'overstock.com',        searchUrl: 'https://www.overstock.com/search?keywords=KEYWORD',                 productPattern: '/product-detail/'},
    {id: 'ltdcommodities', name: 'LTD Commodities',  host: 'ltdcommodities.com',   searchUrl: 'https://www.ltdcommodities.com/search?q=KEYWORD',                   productPattern: '/product/'},
    {id: 'bonanza',        name: 'Bonanza',          host: 'bonanza.com',          searchUrl: 'https://www.bonanza.com/items/search?q[search_term]=KEYWORD',        productPattern: '/listings/'},
    {id: 'snapdeal',       name: 'Snapdeal',         host: 'snapdeal.com',         searchUrl: 'https://www.snapdeal.com/search?keyword=KEYWORD',                   productPattern: '/product/'},
    {id: 'saleyee',        name: 'Saleyee',          host: 'saleyee.com',          searchUrl: 'https://www.saleyee.com/search?q=KEYWORD',                          productPattern: '/product/'},
    {id: 'allstarhealth',  name: 'AllStarHealth',    host: 'allstarhealth.com',    searchUrl: 'https://www.allstarhealth.com/results.aspx?search=KEYWORD',         productPattern: '/f/'},
    {id: 'jd',             name: 'JD.com',           host: 'item.jd.com',          searchUrl: 'https://search.jd.com/Search?keyword=KEYWORD',                      productPattern: 'item.jd.com/'},
    {id: 'alibaba',        name: 'Alibaba',          host: 'alibaba.com',          searchUrl: 'https://www.alibaba.com/trade/search?SearchText=KEYWORD',           productPattern: '/product-detail/', defaultUrl: 'https://www.alibaba.com/product-detail/Automatic-Curling-Iron-PTC-Heater-Ceramic_1601648236371.html'},
    {id: 'rosegal',        name: 'Rosegal',          host: 'rosegal.com',          searchUrl: 'https://www.rosegal.com/search/?Keyword=KEYWORD',                   productPattern: '-product'},
    {id: 'trendsgal',      name: 'Trendsgal',        host: 'trendsgal.com',        searchUrl: 'https://www.trendsgal.com/search?keyword=KEYWORD',                  productPattern: '-product'},
    {id: 'emmacloth',      name: 'Emmacloth',        host: 'emmacloth.com',        searchUrl: 'https://www.emmacloth.com/search?q=KEYWORD',                        productPattern: '-product',         defaultUrl: 'https://www.emmacloth.com/product/Plus-High-Neck-Slim-Fit-Tee-Bodysuit-For-Spring-To-Summer-11577371293173312'},
    {id: 'cjdropshipping', name: 'CJ Dropshipping',  host: 'cjdropshipping.com',   searchUrl: 'https://cjdropshipping.com/search.html?keyword=KEYWORD',            productPattern: '/product/',        defaultUrl: 'https://cjdropshipping.com/product/fashionable-lunch-tote-bag-womens-thermal-insulation-lunch-box-leak-proof-crossbody-computer-storage-bag-quilted-large-capacity-handbag-with-purse-p-2502180805381629100.html'},
    {id: 'tanga',          name: 'Tanga',            host: 'tanga.com',            searchUrl: 'https://www.tanga.com/search?term=KEYWORD',                          productPattern: '/deals/'},
    {id: 'etsy',           name: 'Etsy',             host: 'etsy.com',             searchUrl: 'https://www.etsy.com/search?q=KEYWORD',                              productPattern: '/listing/',        defaultUrl: 'https://www.etsy.com/listing/1240004749/luxury-velour-dog-cat-carrier-brown-pet'},
    {id: 'amazon',         name: 'Amazon',           host: 'amazon.com',           searchUrl: 'https://www.amazon.com/s?k=KEYWORD',                                 productPattern: '/dp/',             defaultUrl: 'https://www.amazon.com/VILOCY-Sneakers-Oxfords-Business-Lightweight/dp/B0BKL32VLM/'},
    {id: 'aliexpress',     name: 'AliExpress',       host: 'aliexpress.com',       searchUrl: 'https://www.aliexpress.com/wholesale?SearchText=KEYWORD',             productPattern: '/item/',           defaultUrl: 'https://www.aliexpress.us/item/3256810172446026.html'},
    {id: 'shopee',         name: 'Shopee',           host: 'shopee.sg',            searchUrl: 'https://shopee.sg/search?keyword=KEYWORD',                            productPattern: '-i.'},
    {id: 'temu',           name: 'Temu',             host: 'temu.com',             searchUrl: 'https://www.temu.com/search_result.html?search_key=KEYWORD',          productPattern: '.html',            defaultUrl: 'https://www.temu.com/th-en/koonexy-mens-low-top-sneakers-breathable-pu-fabric-upper-cushioned-pvc-sole-arch---casual-light-sports-shoes---grey-orange-beige-versatile-everyday-semi-formal-wear-comfortable-lace-up-g-601101343751540.html'},
    {id: 'shein',          name: 'Shein',            host: 'shein.com',            searchUrl: 'https://www.shein.com/pdsearch/KEYWORD/',                              productPattern: '-p-',              defaultUrl: 'https://us.shein.com/Women-s-Crochet-Striped-Knit-Vest-Lightweight-Round-Neck-Ruffle-Sleeve-Top-Nutmeg-Color-p-45347113.html'},
    {id: 'dhgate',         name: 'DHgate',           host: 'dhgate.com',           searchUrl: 'https://www.dhgate.com/wholesale/search.do?searchkey=KEYWORD',          productPattern: '/product/',        defaultUrl: 'https://www.dhgate.com/product/dhpet-service-dog-vest-no-pull-harness-with/1047179253.html'},
    {id: 'taobao',         name: 'Taobao/Tmall',     host: 'taobao.com',           searchUrl: 'https://s.taobao.com/search?q=KEYWORD',                                 productPattern: 'item.htm',         defaultUrl: 'https://detail.tmall.com/item.htm?id=986243126828'},
    {id: '1688',           name: '1688',             host: '1688.com',             searchUrl: 'https://s.1688.com/selloffer/offer_search.htm?keywords=KEYWORD',        productPattern: '/offer/',          defaultUrl: 'https://detail.1688.com/offer/860989386940.html'}
];

/* ──────────────────────────────────────────────────────
   Global State
   ────────────────────────────────────────────────────── */
window._connected = false;
window._results = {};
window._testAllRunning = false;

/* ──────────────────────────────────────────────────────
   Initialization
   ────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function() {
    buildMarketplaceTable();
    buildResultsTable();
    buildSelectorsTable();
    connectExtension();
    initTabs();

    // Bind buttons (no inline onclick — CSP)
    document.getElementById('btn-test-all').addEventListener('click', testAll);
    document.getElementById('btn-import-all').addEventListener('click', importAll);
    document.getElementById('btn-auto-fetch').addEventListener('click', autoFetchAll);

    // Parallel count selector
    var parallelSelect = document.getElementById('parallel-count');
    if (parallelSelect) {
        parallelSelect.addEventListener('change', function() {
            window._parallelCount = parseInt(this.value, 10) || 3;
        });
    }

    // Update testing tab badge with marketplace count
    updateTabBadges();

    // Copy button delegation
    document.addEventListener('click', function(e) {
        var copyBtn = e.target.closest('.copy-btn');
        if (copyBtn && copyBtn.dataset.copy) {
            navigator.clipboard.writeText(copyBtn.dataset.copy).then(function() {
                var orig = copyBtn.textContent;
                copyBtn.textContent = '✓';
                setTimeout(function() { copyBtn.textContent = orig; }, 1000);
            });
        }
    });
});

/* ──────────────────────────────────────────────────────
   Tab Navigation
   ────────────────────────────────────────────────────── */
window._activeTab = 'testing';

function initTabs() {
    var tabNav = document.getElementById('tab-nav');
    tabNav.addEventListener('click', function(e) {
        var btn = e.target.closest('.tab-btn');
        if (!btn || !btn.dataset.tab) return;
        switchTab(btn.dataset.tab);
    });
}

function switchTab(tabId) {
    window._activeTab = tabId;

    // Update tab buttons
    var btns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('active', btns[i].dataset.tab === tabId);
    }

    // Update panels
    var panels = document.querySelectorAll('.tab-panel');
    for (var j = 0; j < panels.length; j++) {
        panels[j].classList.toggle('active', panels[j].id === 'panel-' + tabId);
    }

    // Update tab actions
    document.getElementById('tab-actions-testing').style.display = (tabId === 'testing') ? '' : 'none';
    document.getElementById('tab-actions-results').style.display = (tabId === 'results') ? '' : 'none';
    var selActions = document.getElementById('tab-actions-selectors');
    if (selActions) selActions.style.display = (tabId === 'selectors') ? '' : 'none';
}

function updateTabBadges() {
    // Testing badge: count of marketplaces with URLs
    var urlCount = 0;
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var input = document.getElementById('url-' + MARKETPLACES[i].id);
        if (input && input.value.trim()) urlCount++;
    }
    var testBadge = document.getElementById('tab-badge-testing');
    if (testBadge) testBadge.textContent = urlCount + '/' + MARKETPLACES.length;

    // Results badge: count of tested marketplaces
    var testedCount = 0;
    for (var k in window._results) {
        if (window._results.hasOwnProperty(k)) testedCount++;
    }
    var resBadge = document.getElementById('tab-badge-results');
    if (resBadge) resBadge.textContent = testedCount ? String(testedCount) : '0';
}

function buildMarketplaceTable() {
    var tbody = document.getElementById('marketplace-tbody');
    var html = '';
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var mp = MARKETPLACES[i];
        var savedUrl = localStorage.getItem('importify_diag_url_' + mp.id) || mp.defaultUrl || '';
        var lastTested = localStorage.getItem('importify_diag_lasttest_' + mp.id);
        var lastTestedStr = lastTested ? formatTimestamp(lastTested) : '--';

        html += '<tr id="mp-row-' + mp.id + '">';
        html += '<td><span class="mp-name">' + escapeHtml(mp.name) + '</span><span class="mp-host">' + escapeHtml(mp.host) + '</span></td>';
        html += '<td><input type="text" class="url-input" id="url-' + mp.id + '" placeholder="https://' + escapeHtml(mp.host) + '/product/..." value="' + escapeHtml(savedUrl) + '" data-mp-id="' + mp.id + '"></td>';
        html += '<td><span class="last-tested" id="last-tested-' + mp.id + '">' + lastTestedStr + '</span></td>';
        html += '<td style="white-space:nowrap;">';
        html += '<button class="btn btn-sm btn-outline" id="btn-fetch-' + mp.id + '" data-fetch-id="' + mp.id + '" title="Auto-fetch a product URL">🔄</button> ';
        html += '<button class="btn btn-sm btn-primary" id="btn-test-' + mp.id + '" data-test-id="' + mp.id + '">Test</button> ';
        html += '<button class="btn btn-sm btn-success" id="btn-import-' + mp.id + '" data-import-id="' + mp.id + '">Import</button>';
        html += '</td>';
        html += '</tr>';
    }
    tbody.innerHTML = html;

    // Bind events via delegation (no inline handlers)
    tbody.addEventListener('change', function(e) {
        var input = e.target.closest('.url-input');
        if (input && input.dataset.mpId) {
            saveUrl(input.dataset.mpId);
        }
    });
    tbody.addEventListener('click', function(e) {
        var btn = e.target.closest('[data-test-id]');
        if (btn) {
            testMarketplace(btn.dataset.testId);
            return;
        }
        var fetchBtn = e.target.closest('[data-fetch-id]');
        if (fetchBtn) {
            autoFetchSingle(fetchBtn.dataset.fetchId);
            return;
        }
        var importBtn = e.target.closest('[data-import-id]');
        if (importBtn) {
            importMarketplace(importBtn.dataset.importId);
        }
    });
}

function buildResultsTable() {
    var tbody = document.getElementById('results-tbody');
    var html = '';
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var mp = MARKETPLACES[i];
        html += '<tr class="results-row" id="result-row-' + mp.id + '" data-detail-id="' + mp.id + '">';
        html += '<td><span class="mp-name">' + escapeHtml(mp.name) + '</span><a class="tested-url" id="res-url-' + mp.id + '" href="#" target="_blank" style="display:none;"></a></td>';
        html += '<td class="result-cell skip" id="res-title-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell skip" id="res-images-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell skip" id="res-price-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell skip" id="res-desc-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell info" id="res-variants-' + mp.id + '">--</td>';
        html += '<td class="result-cell skip" id="res-sku-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell skip" id="res-vendor-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell skip" id="res-addbtn-' + mp.id + '">\u2B1C</td>';
        html += '<td class="result-cell info" id="res-video-' + mp.id + '">--</td>';
        html += '<td id="res-status-' + mp.id + '"><span class="row-status idle">Not tested</span></td>';
        html += '</tr>';
        html += '<tr class="detail-row" id="detail-row-' + mp.id + '" style="display:none;">';
        html += '<td colspan="11"><div class="detail-panel" id="detail-panel-' + mp.id + '"></div></td>';
        html += '</tr>';
    }
    tbody.innerHTML = html;

    // Bind click for detail toggle via delegation
    tbody.addEventListener('click', function(e) {
        var row = e.target.closest('[data-detail-id]');
        if (row) {
            toggleDetail(row.dataset.detailId);
        }
    });
}

/* ──────────────────────────────────────────────────────
   Selector Audit Table
   ────────────────────────────────────────────────────── */
var AUDIT_FIELDS = ['title', 'price', 'images', 'description', 'variants', 'vendor', 'sku', 'tags'];

function buildSelectorsTable() {
    var tbody = document.getElementById('selectors-tbody');
    if (!tbody) return;
    var html = '';
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var mp = MARKETPLACES[i];
        html += '<tr id="sel-row-' + mp.id + '">';
        html += '<td><span class="mp-name">' + escapeHtml(mp.name) + '</span></td>';
        for (var f = 0; f < AUDIT_FIELDS.length; f++) {
            html += '<td class="result-cell skip" id="sel-' + AUDIT_FIELDS[f] + '-' + mp.id + '">\u2B1C</td>';
        }
        html += '<td id="sel-score-' + mp.id + '"><span class="row-status idle">--</span></td>';
        html += '</tr>';
    }
    tbody.innerHTML = html;
}

function displaySelectorAudit(id, audit) {
    if (!audit) return;
    var hits = 0;
    var total = 0;

    for (var f = 0; f < AUDIT_FIELDS.length; f++) {
        var field = AUDIT_FIELDS[f];
        var cell = document.getElementById('sel-' + field + '-' + id);
        if (!cell) continue;

        var result = audit[field];
        if (!result) {
            cell.className = 'result-cell skip';
            cell.textContent = '\u2B1C';
            cell.title = '';
            continue;
        }

        if (result.status === 'hit') {
            cell.className = 'result-cell pass';
            cell.textContent = '\u2705';
            cell.title = 'Selector #' + (result.selectorIndex + 1) + '/' + result.totalSelectors + ' matched\n' +
                         (result.matchedEntry ? result.matchedEntry.type + ': ' + result.matchedEntry.selector : '') +
                         '\nValue: ' + (result.value || '');
            hits++;
            total++;
        } else if (result.status === 'miss') {
            cell.className = 'result-cell fail';
            cell.textContent = '\u274C';
            cell.title = '0/' + result.totalSelectors + ' selectors matched';
            total++;
        } else if (result.status === 'no_selectors') {
            cell.className = 'result-cell skip';
            cell.textContent = '--';
            cell.title = 'No selectors registered for this field';
        }
    }

    // Score
    var scoreCell = document.getElementById('sel-score-' + id);
    if (scoreCell) {
        if (total === 0) {
            scoreCell.innerHTML = '<span class="row-status idle">N/A</span>';
        } else {
            var pct = Math.round((hits / total) * 100);
            var cls = pct >= 80 ? 'passed' : (pct >= 50 ? 'warning' : 'error');
            scoreCell.innerHTML = '<span class="row-status ' + cls + '">' + hits + '/' + total + ' (' + pct + '%)</span>';
        }
    }
}

function updateSelectorBadge() {
    var badge = document.getElementById('tab-badge-selectors');
    if (!badge) return;
    var count = 0;
    for (var k in window._auditResults) {
        if (window._auditResults.hasOwnProperty(k)) count++;
    }
    badge.textContent = count ? String(count) : '0';
}

// Store audit results
window._auditResults = {};

/* ──────────────────────────────────────────────────────
   Extension Connection (internal — same extension)
   ────────────────────────────────────────────────────── */
function connectExtension() {
    try {
        chrome.runtime.sendMessage({command: 'diagnosticPing'}, function(response) {
            if (chrome.runtime.lastError) {
                showStatus('Error: ' + chrome.runtime.lastError.message, 'red');
                return;
            }
            if (response && response.ok) {
                var ver = response.version || '?';
                showStatus('Connected v' + ver, 'green');
                window._connected = true;
            } else {
                showStatus('No response from background', 'red');
            }
        });
    } catch (e) {
        showStatus('chrome.runtime not available — open this page via the extension', 'red');
    }
}

function showStatus(text, color) {
    var dot = document.getElementById('status-dot');
    var label = document.getElementById('status-text');
    dot.className = 'status-dot';
    if (color === 'green') {
        dot.classList.add('green');
    } else {
        dot.classList.add('red');
    }
    label.textContent = text;
}

/* ──────────────────────────────────────────────────────
   URL Persistence
   ────────────────────────────────────────────────────── */
function saveUrl(id) {
    var val = document.getElementById('url-' + id).value;
    localStorage.setItem('importify_diag_url_' + id, val);
    updateTabBadges();
}

/* ──────────────────────────────────────────────────────
   Test Single Marketplace
   ────────────────────────────────────────────────────── */
function testMarketplace(id) {
    var url = document.getElementById('url-' + id).value.trim();
    if (!url) {
        alert('Enter a test URL for ' + getMarketplaceName(id));
        return;
    }
    if (!window._connected) {
        alert('Extension not connected. Reload this page.');
        return;
    }

    setRowStatus(id, 'testing');
    var btn = document.getElementById('btn-test-' + id);
    if (btn) {
        btn.disabled = true;
        btn.textContent = '...';
    }

    try {
        chrome.runtime.sendMessage({command: 'diagnosticTest', url: url}, function(response) {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Test';
            }

            if (chrome.runtime.lastError) {
                setRowStatus(id, 'error', chrome.runtime.lastError.message);
                return;
            }

            displayResult(id, response);
            var now = new Date().toISOString();
            localStorage.setItem('importify_diag_lasttest_' + id, now);
            var el = document.getElementById('last-tested-' + id);
            if (el) el.textContent = formatTimestamp(now);

            updateSummary();

            // Auto-switch to results tab after single test
            switchTab('results');
        });
    } catch (e) {
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Test';
        }
        setRowStatus(id, 'error', e.message);
    }
}

/* ──────────────────────────────────────────────────────
   Test All Marketplaces
   ────────────────────────────────────────────────────── */
// Parallel concurrency setting (how many tests run at the same time)
window._parallelCount = 3;

async function testAll() {
    if (window._testAllRunning) return;
    if (!window._connected) {
        alert('Extension not connected. Reload this page.');
        return;
    }

    // Collect marketplaces with URLs
    var toTest = [];
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var mp = MARKETPLACES[i];
        var url = document.getElementById('url-' + mp.id).value.trim();
        if (url) {
            toTest.push({id: mp.id, url: url});
        }
    }

    if (toTest.length === 0) {
        alert('Enter at least one test URL.');
        return;
    }

    window._testAllRunning = true;
    var btnAll = document.getElementById('btn-test-all');
    btnAll.disabled = true;
    btnAll.textContent = 'Running...';

    var progressEl = document.getElementById('test-all-progress');
    var concurrency = window._parallelCount || 3;
    var completed = 0;
    var total = toTest.length;

    // Process in batches of `concurrency`
    for (var batchStart = 0; batchStart < toTest.length; batchStart += concurrency) {
        var batch = toTest.slice(batchStart, batchStart + concurrency);
        var batchNames = batch.map(function(item) { return getMarketplaceName(item.id); }).join(', ');
        progressEl.textContent = 'Testing ' + (completed + 1) + '-' + Math.min(completed + batch.length, total) + '/' + total + ' (' + batchNames + ')...';

        // Run all tests in this batch in parallel
        var batchPromises = batch.map(function(item) {
            return testMarketplaceAsync(item.id, item.url);
        });
        await Promise.all(batchPromises);

        completed += batch.length;

        // Small delay between batches to let Chrome settle
        if (batchStart + concurrency < toTest.length) {
            await delay(1500);
        }
    }

    progressEl.textContent = '';
    btnAll.disabled = false;
    btnAll.textContent = '▶ Test All';
    window._testAllRunning = false;

    updateSummary();

    // Auto-switch to results tab
    switchTab('results');
}

function testMarketplaceAsync(id, url) {
    return new Promise(function(resolve) {
        setRowStatus(id, 'testing');
        var btn = document.getElementById('btn-test-' + id);
        if (btn) {
            btn.disabled = true;
            btn.textContent = '...';
        }

        try {
            chrome.runtime.sendMessage({command: 'diagnosticTest', url: url}, function(response) {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = 'Test';
                }

                if (chrome.runtime.lastError) {
                    setRowStatus(id, 'error', chrome.runtime.lastError.message);
                    resolve();
                    return;
                }

                displayResult(id, response);
                var now = new Date().toISOString();
                localStorage.setItem('importify_diag_lasttest_' + id, now);
                var el = document.getElementById('last-tested-' + id);
                if (el) el.textContent = formatTimestamp(now);

                resolve();
            });
        } catch (e) {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Test';
            }
            setRowStatus(id, 'error', e.message);
            resolve();
        }
    });
}

function delay(ms) {
    return new Promise(function(resolve) {
        setTimeout(resolve, ms);
    });
}

/* ──────────────────────────────────────────────────────
   Auto-Fetch Product URLs
   ────────────────────────────────────────────────────── */
window._autoFetchRunning = false;

function getMarketplaceById(id) {
    for (var i = 0; i < MARKETPLACES.length; i++) {
        if (MARKETPLACES[i].id === id) return MARKETPLACES[i];
    }
    return null;
}

function autoFetchOne(mp, keyword) {
    return new Promise(function(resolve) {
        var searchUrl = mp.searchUrl.replace('KEYWORD', encodeURIComponent(keyword));

        chrome.runtime.sendMessage({
            command: 'diagnosticAutoFetch',
            searchUrl: searchUrl,
            productPattern: mp.productPattern || '',
            host: mp.host
        }, function(response) {
            if (chrome.runtime.lastError) {
                resolve({ id: mp.id, error: chrome.runtime.lastError.message });
                return;
            }
            if (response && response.urls && response.urls.length > 0) {
                resolve({ id: mp.id, url: response.urls[0] });
            } else {
                resolve({ id: mp.id, error: (response && response.error) || 'No product links found' });
            }
        });
    });
}

async function autoFetchSingle(id) {
    if (window._autoFetchRunning) return;
    if (!window._connected) {
        alert('Extension not connected. Reload this page.');
        return;
    }

    var mp = getMarketplaceById(id);
    if (!mp || !mp.searchUrl) {
        alert('No search URL configured for ' + id);
        return;
    }

    var fetchBtn = document.getElementById('btn-fetch-' + id);
    if (fetchBtn) { fetchBtn.disabled = true; fetchBtn.textContent = '...'; }

    var keyword = 'watch';
    var result = await autoFetchOne(mp, keyword);

    if (result.url) {
        var input = document.getElementById('url-' + id);
        if (input) {
            input.value = result.url;
            saveUrl(id);
        }
    } else {
        alert('Could not find a product URL for ' + mp.name + ': ' + (result.error || 'unknown error'));
    }

    if (fetchBtn) { fetchBtn.disabled = false; fetchBtn.textContent = '🔄'; }
}

async function autoFetchAll() {
    if (window._autoFetchRunning) return;
    if (!window._connected) {
        alert('Extension not connected. Reload this page.');
        return;
    }

    // Use a generic keyword for search
    var keyword = 'watch';

    // Collect marketplaces that don't have a URL yet
    var toFetch = [];
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var mp = MARKETPLACES[i];
        var input = document.getElementById('url-' + mp.id);
        if (input && !input.value.trim() && mp.searchUrl) {
            toFetch.push(mp);
        }
    }

    if (toFetch.length === 0) {
        alert('All marketplaces already have URLs. Clear some to auto-fetch.');
        return;
    }

    window._autoFetchRunning = true;
    var btn = document.getElementById('btn-auto-fetch');
    btn.disabled = true;
    btn.textContent = 'Fetching...';

    var progressEl = document.getElementById('auto-fetch-progress');
    var successCount = 0;
    var failCount = 0;

    for (var j = 0; j < toFetch.length; j++) {
        var mp = toFetch[j];
        progressEl.textContent = 'Fetching ' + mp.name + ' (' + (j + 1) + '/' + toFetch.length + ')...';

        var result = await autoFetchOne(mp, keyword);

        if (result.url) {
            var input = document.getElementById('url-' + result.id);
            if (input) {
                input.value = result.url;
                saveUrl(result.id);
                successCount++;
            }
        } else {
            failCount++;
        }

        // Delay between fetches to avoid overwhelming
        if (j < toFetch.length - 1) {
            await delay(2000);
        }
    }

    progressEl.textContent = 'Done: ' + successCount + ' found, ' + failCount + ' failed';
    setTimeout(function() { progressEl.textContent = ''; }, 5000);
    btn.disabled = false;
    btn.textContent = '🔄 Auto-fetch URLs';
    window._autoFetchRunning = false;
}

/* ──────────────────────────────────────────────────────
   Import Product (open tab → click Add → click Add to Store)
   ────────────────────────────────────────────────────── */
function importMarketplace(id) {
    var url = document.getElementById('url-' + id).value.trim();
    if (!url) {
        alert('Enter a URL for ' + getMarketplaceName(id));
        return;
    }
    if (!window._connected) {
        alert('Extension not connected. Reload this page.');
        return;
    }

    var btn = document.getElementById('btn-import-' + id);
    if (btn) {
        btn.disabled = true;
        btn.textContent = '...';
    }

    chrome.runtime.sendMessage({command: 'diagnosticImport', url: url}, function(response) {
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Import';
        }
        if (chrome.runtime.lastError) {
            alert('Import error: ' + chrome.runtime.lastError.message);
        }
    });
}

function importMarketplaceAsync(id, url) {
    return new Promise(function(resolve) {
        var btn = document.getElementById('btn-import-' + id);
        if (btn) {
            btn.disabled = true;
            btn.textContent = '...';
        }

        try {
            chrome.runtime.sendMessage({command: 'diagnosticImport', url: url}, function(response) {
                if (btn) {
                    btn.disabled = false;
                    btn.textContent = 'Import';
                }
                if (chrome.runtime.lastError) {
                    console.warn('Import error for ' + id + ': ' + chrome.runtime.lastError.message);
                }
                resolve();
            });
        } catch (e) {
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Import';
            }
            resolve();
        }
    });
}

async function importAll() {
    if (window._importAllRunning) return;
    if (!window._connected) {
        alert('Extension not connected. Reload this page.');
        return;
    }

    // Collect marketplaces with URLs
    var toImport = [];
    for (var i = 0; i < MARKETPLACES.length; i++) {
        var mp = MARKETPLACES[i];
        var url = document.getElementById('url-' + mp.id).value.trim();
        if (url) {
            toImport.push({id: mp.id, url: url});
        }
    }

    if (toImport.length === 0) {
        alert('Enter at least one URL to import.');
        return;
    }

    window._importAllRunning = true;
    var btnAll = document.getElementById('btn-import-all');
    btnAll.disabled = true;
    btnAll.textContent = 'Importing...';

    var progressEl = document.getElementById('import-all-progress');
    var concurrency = 3;
    var completed = 0;
    var total = toImport.length;

    for (var batchStart = 0; batchStart < toImport.length; batchStart += concurrency) {
        var batch = toImport.slice(batchStart, batchStart + concurrency);
        var batchNames = batch.map(function(item) { return getMarketplaceName(item.id); }).join(', ');
        progressEl.textContent = 'Importing ' + (completed + 1) + '-' + Math.min(completed + batch.length, total) + '/' + total + ' (' + batchNames + ')...';

        var batchPromises = batch.map(function(item) {
            return importMarketplaceAsync(item.id, item.url);
        });
        await Promise.all(batchPromises);

        completed += batch.length;

        // 20 second delay between batches
        if (batchStart + concurrency < toImport.length) {
            var remaining = toImport.length - completed;
            progressEl.textContent = 'Waiting 20s before next batch... (' + remaining + ' remaining)';
            await delay(20000);
        }
    }

    progressEl.textContent = 'Import complete: ' + total + ' products';
    setTimeout(function() { progressEl.textContent = ''; }, 5000);
    btnAll.disabled = false;
    btnAll.textContent = 'Import All';
    window._importAllRunning = false;
}

/* ──────────────────────────────────────────────────────
   Display Results
   ────────────────────────────────────────────────────── */
function displayResult(id, data) {
    if (!data) {
        setRowStatus(id, 'error', 'No data returned');
        return;
    }
    if (data.error) {
        setRowStatus(id, 'error', data.error);
        return;
    }

    // Support both new format (realScraper) and old format (dom) for backward compatibility
    var real = data.realScraper || data.dom || {};
    var uni = data.universal || {};

    // Store raw data for detail panel
    data._real = real;
    data._dom = data.dom || real; // backward compat for detail panel
    data._universal = uni;
    data._pageMeta = data.pageMeta || {};
    data._addButton = data.addButton || {};
    data._videoData = data.videoData || real.videoData || {};
    data._selectorTrace = data.selectorTrace || [];
    data._domDiscovery = data.domDiscovery || {};
    data._url = data.url || '';
    data._marketplace = data.marketplace || '';
    data._timestamp = data.timestamp || '';
    data._scraperType = real.scraperType || 'unknown';
    data._scraperErrors = real.errors || [];

    // Merge fields: real scraper primary, universal fallback
    data.title = real.title || uni.title || '';
    data.images = (real.images && real.images.length) ? real.images : (uni.images || []);
    data.price = real.price || uni.price || '';
    data.description = real.description || uni.description || '';
    data.sku = real.sku || uni.sku || '';
    // Clean vendor — strip common prefixes like "Brand: ", "Visit the ... Store"
    var rawVendor = real.vendor || uni.vendor || '';
    if (rawVendor) {
        rawVendor = rawVendor.replace(/^Brand:\s*/i, '')
                             .replace(/^Vendor:\s*/i, '')
                             .replace(/^Visit the\s+/i, '')
                             .replace(/\s+Store$/i, '')
                             .replace(/^Visit\s+/i, '')
                             .trim();
    }
    data.vendor = rawVendor;
    data.variants = (real.variants && real.variants.length) ? real.variants : (uni.variants || []);
    data.variantOptions = real.variantOptions || [];
    data.variantMap = real.variantMap || [];
    data._twisterData = real.twisterData || null;
    data._colorMap = real.colorMap || [];
    data._variantPriceType = real.variantPriceType || 'none';
    data._domPriceCount = real.domPriceCount || 0;
    data._domPriceTotal = real.domPriceTotal || 0;
    data._sources = uni.sources || {};

    window._results[id] = data;

    // ── Tested URL link ──
    var urlLink = document.getElementById('res-url-' + id);
    if (urlLink && data._url) {
        var displayUrl = data._url.replace(/^https?:\/\/(www\.)?/, '');
        if (displayUrl.length > 45) displayUrl = displayUrl.substring(0, 42) + '...';
        urlLink.href = data._url;
        urlLink.textContent = displayUrl;
        urlLink.title = data._url;
        urlLink.style.display = 'block';
        // Prevent row click (detail toggle) when clicking the URL
        urlLink.addEventListener('click', function(e) { e.stopPropagation(); });
    }

    // ── Title ──
    var titleVal = data.title || '';
    var titleCell = document.getElementById('res-title-' + id);
    if (!titleVal || titleVal.trim() === '') {
        setCellResult(titleCell, 'fail');
    } else if (titleVal.trim().length < 5) {
        setCellResult(titleCell, 'warn');
    } else {
        setCellResult(titleCell, 'pass');
    }

    // ── Images ──
    var images = data.images || [];
    if (typeof images === 'string') images = [images];
    var imgCount = Array.isArray(images) ? images.length : 0;
    var imgCell = document.getElementById('res-images-' + id);
    if (imgCount === 0) {
        setCellResult(imgCell, 'fail');
    } else if (imgCount === 1) {
        setCellResult(imgCell, 'warn', '1');
    } else {
        setCellResult(imgCell, 'pass', String(imgCount));
    }

    // ── Price ──
    var priceStr = String(data.price || '').replace(/[^0-9.,]/g, '');
    var price = parseFloat(priceStr);
    var priceCell = document.getElementById('res-price-' + id);
    if (isNaN(price) || price <= 0) {
        setCellResult(priceCell, 'fail');
    } else {
        setCellResult(priceCell, 'pass');
    }

    // ── Description ──
    var desc = data.description || '';
    var descPlain = desc.replace(/<[^>]*>/g, '').trim();
    var descCell = document.getElementById('res-desc-' + id);
    if (!descPlain || descPlain.length === 0) {
        setCellResult(descCell, 'fail');
    } else if (descPlain.length < 20) {
        setCellResult(descCell, 'warn');
    } else {
        setCellResult(descCell, 'pass');
    }

    // ── Variants ──
    var variantOpts = data.variantOptions || [];
    var variantMap = data.variantMap || [];
    var tw = data._twisterData;
    var cm = data._colorMap || [];
    var varCell = document.getElementById('res-variants-' + id);

    // Count total variant values across all option groups
    var totalOptionValues = 0;
    var optionNames = [];
    for (var oi = 0; oi < variantOpts.length; oi++) {
        var opt = variantOpts[oi];
        if (opt && opt.values && opt.values.length > 0) {
            totalOptionValues += opt.values.length;
            optionNames.push(opt.name + ' (' + opt.values.length + ')');
        }
    }

    if (tw && tw.found) {
        // Amazon embedded JSON found — show ASIN count + dimension count
        var varLabel = tw.asinCount + ' (' + tw.dimensionCount + 'D)';
        varCell.textContent = varLabel;
        if (cm.length > 0) {
            setCellResult(varCell, 'pass');
            varCell.title = tw.asinCount + ' variant ASINs, ' + tw.dimensionCount + ' dimensions, ' + cm.length + ' color map entries';
        } else {
            setCellResult(varCell, 'warn');
            varCell.title = tw.asinCount + ' variant ASINs found but no color map';
        }
    } else if (variantOpts.length > 0 && totalOptionValues > 0) {
        // Real scraper getXxxOptions() returned variant options
        varCell.textContent = String(totalOptionValues);
        setCellResult(varCell, 'pass');
        varCell.title = optionNames.join(', ') + (variantMap.length ? ' | ' + variantMap.length + ' image mappings' : '');
    } else {
        varCell.className = 'result-cell info';
        varCell.textContent = '--';
        varCell.title = 'No variants detected (product may not have variants)';
    }

    // ── SKU ──
    var sku = data.sku || '';
    var skuCell = document.getElementById('res-sku-' + id);
    if (sku && sku.trim() !== '') {
        setCellResult(skuCell, 'pass');
    } else {
        setCellResult(skuCell, 'skip');
    }

    // ── Vendor ──
    var vendor = data.vendor || '';
    var vendorCell = document.getElementById('res-vendor-' + id);
    if (vendor && vendor.trim() !== '') {
        setCellResult(vendorCell, 'pass');
    } else {
        setCellResult(vendorCell, 'skip');
    }

    // ── Add Button ──
    // Note: The add button requires a checkStoreStatus background message roundtrip,
    // which may not complete during the diagnostic extraction window. Missing add
    // button is shown as a warning, not a failure.
    var ab = data._addButton || {};
    var addBtnCell = document.getElementById('res-addbtn-' + id);
    if (addBtnCell) {
        if (ab.present && ab.visible) {
            setCellResult(addBtnCell, 'pass');
        } else if (ab.present && !ab.visible) {
            setCellResult(addBtnCell, 'warn');
        } else {
            setCellResult(addBtnCell, 'warn');
            addBtnCell.title = 'Add button not detected — may be a timing issue (requires login check)';
        }
    }

    // ── Video ──
    var vid = data._videoData || {};
    var videoCell = document.getElementById('res-video-' + id);
    if (videoCell) {
        if (vid.found && vid.scraperDisabled) {
            videoCell.className = 'result-cell warn';
            videoCell.textContent = '⚠️ detected but scraper disabled';
        } else if (vid.found) {
            videoCell.className = 'result-cell pass';
            videoCell.textContent = '✅ ' + (vid.sources ? vid.sources.length : '');
        } else {
            videoCell.className = 'result-cell info';
            videoCell.textContent = 'N/A';
        }
    }

    // ── Overall Status ──
    // Note: Add button may not be present during diagnostics (it requires a
    // checkStoreStatus roundtrip which may not complete in time). So we treat
    // missing add button as a WARNING, not a failure. Data extraction accuracy
    // is what matters most.
    var hasFailure = (!titleVal || titleVal.trim() === '') || (imgCount === 0) || (isNaN(price) || price <= 0) || (!descPlain || descPlain.length === 0);
    var hasWarning = (titleVal && titleVal.trim().length > 0 && titleVal.trim().length < 5) || (imgCount === 1) || (descPlain && descPlain.length > 0 && descPlain.length < 20) || !ab.present || (ab.present && !ab.visible);

    if (hasFailure) {
        setRowStatus(id, 'error', 'Failed');
    } else if (hasWarning) {
        setRowStatus(id, 'warning', 'Warnings');
    } else {
        setRowStatus(id, 'passed', 'Passed');
    }

    // Build detail panel content
    buildDetailPanel(id, data);

    // Selector Audit — populate audit tab if data available
    if (data.selectorAudit) {
        window._auditResults[id] = data.selectorAudit;
        displaySelectorAudit(id, data.selectorAudit);
        updateSelectorBadge();
    }

}

function setCellResult(cell, type, extra) {
    cell.className = 'result-cell';
    switch (type) {
        case 'pass':
            cell.classList.add('pass');
            cell.textContent = extra ? '\u2705 ' + extra : '\u2705';
            break;
        case 'warn':
            cell.classList.add('warn');
            cell.textContent = extra ? '\u26A0\uFE0F ' + extra : '\u26A0\uFE0F';
            break;
        case 'fail':
            cell.classList.add('fail');
            cell.textContent = '\u274C';
            break;
        case 'skip':
        default:
            cell.classList.add('skip');
            cell.textContent = '\u2B1C';
            break;
    }
}

function setRowStatus(id, status, message) {
    var cell = document.getElementById('res-status-' + id);
    if (!cell) return;

    switch (status) {
        case 'testing':
            cell.innerHTML = '<span class="row-status testing"><span class="spinner"></span> Testing</span>';
            break;
        case 'passed':
            cell.innerHTML = '<span class="row-status passed">\u2705 ' + escapeHtml(message || 'Passed') + '</span>';
            break;
        case 'warning':
            cell.innerHTML = '<span class="row-status warning">\u26A0\uFE0F ' + escapeHtml(message || 'Warnings') + '</span>';
            break;
        case 'error':
            cell.innerHTML = '<span class="row-status error">\u274C ' + escapeHtml(message || 'Error') + ' <span class="copy-btn" data-copy="' + escapeHtml(message || 'Error').replace(/"/g, '&quot;') + '" title="Copy error">📋</span></span>';
            break;
        default:
            cell.innerHTML = '<span class="row-status idle">Not tested</span>';
    }
}

/* ──────────────────────────────────────────────────────
   Summary
   ────────────────────────────────────────────────────── */
function updateSummary() {
    var passed = 0, warnings = 0, failed = 0;
    var ids = Object.keys(window._results);
    for (var i = 0; i < ids.length; i++) {
        var statusEl = document.getElementById('res-status-' + ids[i]);
        if (!statusEl) continue;
        var html = statusEl.innerHTML;
        if (html.indexOf('passed') !== -1) passed++;
        else if (html.indexOf('warning') !== -1) warnings++;
        else if (html.indexOf('error') !== -1) failed++;
    }

    var bar = document.getElementById('summary-bar');
    if (ids.length > 0) {
        bar.style.display = 'flex';
        document.getElementById('sum-passed').textContent = passed + ' passed';
        document.getElementById('sum-warnings').textContent = warnings + ' warnings';
        document.getElementById('sum-failed').textContent = failed + ' failed';
    } else {
        bar.style.display = 'none';
    }

    updateTabBadges();
}

/* ──────────────────────────────────────────────────────
   Detail Panel
   ────────────────────────────────────────────────────── */
function toggleDetail(id) {
    var detailRow = document.getElementById('detail-row-' + id);
    if (!detailRow) return;
    if (detailRow.style.display === 'none') {
        // Collapse all other detail rows first
        var allDetailRows = document.querySelectorAll('.detail-row');
        for (var i = 0; i < allDetailRows.length; i++) {
            allDetailRows[i].style.display = 'none';
        }
        detailRow.style.display = '';
    } else {
        detailRow.style.display = 'none';
    }
}

function buildDetailPanel(id, data) {
    var panel = document.getElementById('detail-panel-' + id);
    if (!panel) return;

    var real = data._real || data._dom || {};
    var dom = data._dom || {};
    var uni = data._universal || {};
    var meta = data._pageMeta || {};
    var ab = data._addButton || {};
    var vid = data._videoData || {};
    var trace = data._selectorTrace || [];
    var disc = data._domDiscovery || {};

    // Build the full debug report as plain text for copy
    var report = [];
    report.push('=== DIAGNOSTICS REPORT: ' + getMarketplaceName(id) + ' ===');
    report.push('URL: ' + (data._url || ''));
    report.push('Marketplace detected: ' + (data._marketplace || id));
    report.push('Timestamp: ' + (data._timestamp || ''));
    if (data._scraperType) report.push('Scraper Type: ' + data._scraperType);
    if (data._retryNote) report.push('⚠️ ' + data._retryNote);
    report.push('');

    // ── Scraper errors ──
    if (data._scraperErrors && data._scraperErrors.length) {
        report.push('⚠️ SCRAPER ERRORS:');
        for (var ei = 0; ei < data._scraperErrors.length; ei++) {
            report.push('  - ' + data._scraperErrors[ei]);
        }
        report.push('');
    }

    // ── Platform migration warning ──
    if (dom._siteVersion === 'shopify') {
        report.push('⚠️ PLATFORM MIGRATION DETECTED: This site has migrated to Shopify.');
        report.push('   The real scraper was built for the old proprietary platform and may not work correctly.');
        report.push('   Scraper needs to be updated to use Shopify selectors or /products/{handle}.json API.');
        report.push('');
    }

    // ── Real Scraper Results ──
    report.push('--- Real Scraper Results (same code as extension) ---');
    report.push('Title: ' + (real.title || '(empty)'));
    report.push('Price: ' + (real.price || '(empty)'));
    if (real.compareAtPrice) report.push('Compare-at Price: ' + real.compareAtPrice);
    report.push('Images: ' + (real.imageCount || 0) + ' found');
    if (real.imageSource) report.push('Image Source: ' + real.imageSource);
    if (real.imageUrls && real.imageUrls.length) {
        for (var i = 0; i < real.imageUrls.length; i++) {
            report.push('  [' + (i+1) + '] ' + real.imageUrls[i]);
        }
    }
    report.push('Description: ' + (real.descriptionLength || 0) + ' chars');
    if (real.descriptionSource) report.push('Description Source: ' + real.descriptionSource);
    if (real.description) report.push('  Preview: ' + real.description.replace(/<[^>]*>/g, '').substring(0, 200));
    report.push('SKU: ' + (real.sku || '(empty)'));
    report.push('Vendor: ' + (real.vendor || '(empty)'));
    if (real.videoNote) report.push('Video Note: ' + real.videoNote);

    // ── Variant Options (from real getXxxOptions() functions) ──
    var vOpts = data.variantOptions || [];
    var vMap = data.variantMap || [];
    if (vOpts.length > 0) {
        report.push('');
        report.push('--- Variant Options (from real scraper getXxxOptions) ---');
        for (var voi = 0; voi < vOpts.length; voi++) {
            var vo = vOpts[voi];
            if (vo && vo.name && vo.values) {
                report.push(vo.name + ' (' + vo.values.length + ' values): ' + vo.values.join(', '));
            }
        }
        if (vMap.length > 0) {
            report.push('Image Mappings: ' + vMap.length + ' variant-to-image mappings');
            for (var vmi = 0; vmi < Math.min(vMap.length, 10); vmi++) {
                var vm = vMap[vmi];
                var vmImg = vm.img || '';
                if (vmImg.length > 60) vmImg = vmImg.substring(0, 57) + '...';
                report.push('  ' + (vm.val || '?') + ' → ' + vmImg);
            }
            if (vMap.length > 10) report.push('  ... and ' + (vMap.length - 10) + ' more');
        }
    } else {
        report.push('');
        report.push('Variant Options: none detected (product may not have variants)');
    }
    report.push('');

    // ── Variant data (from DOM extractor — Amazon/generic) ──
    if (dom.variants && dom.variants.length && dom.variantSource) {
        report.push('');
        report.push('Variants (DOM Swatches): ' + dom.variants.length + ' found');
        report.push('Variant Source: ' + dom.variantSource);
        // Group by dimension
        var dimGroups = {};
        for (var avi = 0; avi < dom.variants.length; avi++) {
            var av = dom.variants[avi];
            var dim = av.dimension || 'Unknown';
            if (!dimGroups[dim]) dimGroups[dim] = [];
            dimGroups[dim].push(av.value + (av.hasImage ? ' 📷' : ''));
        }
        var dimKeys = Object.keys(dimGroups);
        for (var dk = 0; dk < dimKeys.length; dk++) {
            report.push('  ' + dimKeys[dk] + ': ' + dimGroups[dimKeys[dk]].join(', '));
        }
    }

    // ── Variant Data from Embedded JSON (Amazon dataToReturn) ──
    if (dom.twisterData) {
        report.push('');
        report.push('--- Variant Data (Embedded JSON) ---');
        report.push('Pricing Type: ' + (dom.variantPriceType || 'none'));
        if (dom.twisterData.found) {
            report.push('dataToReturn: ✅ Found (' + dom.twisterData.asinCount + ' ASINs, ' + dom.twisterData.dimensionCount + ' dimensions)');
            if (dom.twisterData.dimensionNames && dom.twisterData.dimensionNames.length) {
                report.push('Dimensions: ' + dom.twisterData.dimensionNames.join(', '));
            }
            if (dom.twisterData.sampleVariants && dom.twisterData.sampleVariants.length) {
                report.push('Sample Variants:');
                for (var svi = 0; svi < dom.twisterData.sampleVariants.length; svi++) {
                    var sv = dom.twisterData.sampleVariants[svi];
                    report.push('  [' + (svi+1) + '] ' + sv.sku + ' → ' + (sv.options || []).join(', '));
                }
                if (dom.twisterData.asinCount > 5) {
                    report.push('  ... and ' + (dom.twisterData.asinCount - 5) + ' more');
                }
            }
        } else {
            report.push('dataToReturn: ❌ Not found (no twister-js-init-dpx-data script)');
        }
    }

    // ── Color → Image Map ──
    if (dom.colorMap && dom.colorMap.length > 0) {
        report.push('');
        report.push('--- Color → Image Map ---');
        report.push('Color Map: ✅ ' + dom.colorMap.length + ' colors mapped');
        for (var cmi = 0; cmi < dom.colorMap.length; cmi++) {
            var cm = dom.colorMap[cmi];
            var cmLine = '  ' + cm.color;
            if (cm.asin) cmLine += ' → ' + cm.asin;
            if (cm.image) {
                var shortImg = cm.image.length > 60 ? cm.image.substring(0, 57) + '...' : cm.image;
                cmLine += ' → ' + shortImg;
            }
            report.push(cmLine);
        }
    } else if (dom.twisterData && dom.twisterData.found) {
        report.push('');
        report.push('--- Color → Image Map ---');
        report.push('Color Map: ⚠️ No color map found (colorToAsin/colorImages not available)');
    }

    // ── Variant Pricing (DOM visibility) ──
    if (dom.variantPriceType && dom.variantPriceType !== 'none') {
        report.push('');
        report.push('--- Variant Pricing (DOM) ---');
        if (typeof dom.domPriceCount !== 'undefined') {
            report.push('DOM Prices: ' + dom.domPriceCount + '/' + dom.domPriceTotal + ' visible (twisterSwatchPrice/olpWrapper)');
            if (dom.domPriceCount < dom.domPriceTotal) {
                var ajaxNeeded = dom.domPriceTotal - dom.domPriceCount;
                report.push('⚠️ ' + ajaxNeeded + ' variants require AJAX for pricing (uses parallel requests)');
            } else if (dom.domPriceCount > 0) {
                report.push('✅ All variant prices visible in DOM — no AJAX needed');
            }
        }
    }

    // ── Variant Pricing (from DOM extractor — Etsy-specific) ──
    if (dom.variantPriceType && (dom.variantPricingSource || dom.etsyContextKeys || dom.buyBoxKeys || dom.variantPricing)) {
        report.push('');
        report.push('Variant Price Type: ' + dom.variantPriceType);
        if (dom.variantPricingSource) report.push('Variant Data Source: ' + dom.variantPricingSource);
        if (dom.etsyContextKeys) report.push('Etsy Context keys: ' + dom.etsyContextKeys);
        if (dom.buyBoxKeys) report.push('buyBoxAppData keys: ' + dom.buyBoxKeys);

        if (dom.variants && dom.variants.length) {
            report.push('Variant Options (' + dom.variants.length + '):');
            for (var voi = 0; voi < dom.variants.length; voi++) {
                var vOpt = dom.variants[voi];
                report.push('  ' + (vOpt.name || 'Option ' + (voi+1)) + ': ' + (vOpt.values || []).join(', '));
            }
        }

        if (dom.variantPricing && dom.variantPricing.length) {
            report.push('Variant Prices (' + dom.variantPricing.length + '):');
            for (var vpi = 0; vpi < Math.min(dom.variantPricing.length, 20); vpi++) {
                var vp = dom.variantPricing[vpi];
                var vpLine = '  [' + (vpi+1) + '] ' + (vp.label || '(no label)') + '  →  ' + (vp.price || '?');
                if (vp.quantity) vpLine += '  (qty: ' + vp.quantity + ')';
                if (vp.source) vpLine += '  [' + vp.source + ']';
                report.push(vpLine);
            }
            if (dom.variantPricing.length > 20) {
                report.push('  ... and ' + (dom.variantPricing.length - 20) + ' more');
            }
        } else if (dom.variantPriceType === 'ajax_required') {
            report.push('⚠️  Variant prices require AJAX (cycling each option = slow)');
            report.push('   Recommendation: check if buyBoxAppData.offerings contains prices');
        } else if (dom.variantPriceType === 'fixed_price') {
            report.push('All variants use the same base price: ' + (dom.price || '?'));
        }
    }

    if (dom._error) report.push('DOM Error: ' + dom._error);
    report.push('');

    // ── Universal Extractor ──
    report.push('--- Universal Extractor (JSON-LD / Microdata / OG) ---');
    report.push('Title: ' + (uni.title || '(empty)'));
    report.push('Price: ' + (uni.price || '(empty)'));
    report.push('Compare-at Price: ' + (uni.compareAtPrice || '(empty)'));
    report.push('Currency: ' + (uni.currency || '(empty)'));
    report.push('Availability: ' + (uni.availability || '(empty)'));
    report.push('Images: ' + (uni.imageCount || 0) + ' found');
    if (uni.imageUrls && uni.imageUrls.length) {
        for (var j = 0; j < uni.imageUrls.length; j++) {
            report.push('  [' + (j+1) + '] ' + uni.imageUrls[j]);
        }
    }
    report.push('Description: ' + (uni.descriptionLength || 0) + ' chars');
    if (uni.description) report.push('  Preview: ' + uni.description.replace(/<[^>]*>/g, '').substring(0, 200));
    report.push('SKU: ' + (uni.sku || '(empty)'));
    report.push('Vendor: ' + (uni.vendor || '(empty)'));
    report.push('Variants: ' + (uni.variantCount || 0));
    if (uni.variantSummary && uni.variantSummary.length) {
        for (var vi = 0; vi < uni.variantSummary.length; vi++) {
            report.push('  [' + (vi+1) + '] ' + uni.variantSummary[vi]);
        }
        if (uni.variantCount > 10) {
            report.push('  ... and ' + (uni.variantCount - 10) + ' more');
        }
    }
    var rating = uni.rating || {};
    if (rating.value) {
        report.push('Rating: ' + rating.value + (rating.count ? ' (' + rating.count + ' reviews)' : ''));
    } else {
        report.push('Rating: (empty)');
    }
    if (uni.sources && Object.keys(uni.sources).length) {
        report.push('Sources: ' + JSON.stringify(uni.sources));
    }
    if (uni._error) report.push('Universal Error: ' + uni._error);
    report.push('');

    // ── Page Metadata ──
    report.push('--- Page Metadata ---');
    report.push('Page title: ' + (meta.title || '(empty)'));
    report.push('og:title: ' + (meta.ogTitle || '(empty)'));
    report.push('og:image: ' + (meta.ogImage || '(empty)'));
    report.push('og:price: ' + (meta.ogPrice || '(empty)'));
    report.push('og:currency: ' + (meta.ogCurrency || '(empty)'));
    report.push('og:type: ' + (meta.ogType || '(empty)'));
    if (meta.ogDescription) report.push('og:description: ' + meta.ogDescription);
    report.push('JSON-LD scripts: ' + (meta.jsonLdCount || 0));
    if (meta.jsonLdTypes && meta.jsonLdTypes.length) {
        report.push('JSON-LD types: ' + meta.jsonLdTypes.join(', '));
    }
    report.push('Has JSON-LD Product: ' + (meta.hasJsonLdProduct ? 'Yes' : 'No'));
    if (meta.jsonLdProductData) {
        report.push('JSON-LD Product fields:');
        var jpd = meta.jsonLdProductData;
        report.push('  name: ' + (jpd.name || '(empty)'));
        report.push('  sku: ' + (jpd.sku || '(empty)'));
        report.push('  brand: ' + (jpd.brand || '(empty)'));
        report.push('  image: ' + (jpd.image || '(empty)'));
        report.push('  offers: ' + (jpd.offers || '(empty)'));
        report.push('  hasVariant: ' + (jpd.hasVariant || '(empty)'));
        report.push('  description: ' + (jpd.description || '(empty)'));
        report.push('  All keys: ' + (jpd._keys || ''));
    }
    report.push('Has __NEXT_DATA__: ' + (meta.hasNextData ? 'Yes' : 'No'));
    if (meta.nextDataPagePropsKeys) {
        report.push('__NEXT_DATA__ pageProps keys: ' + meta.nextDataPagePropsKeys);
    }
    if (meta.nextDataProductKeys) {
        report.push('__NEXT_DATA__ product keys: ' + meta.nextDataProductKeys);
    }
    report.push('');

    // ── Add Button ──
    report.push('--- Add Button ---');
    report.push('Present on page: ' + (ab.present ? 'Yes' : 'No'));
    if (ab.present) {
        report.push('Visible: ' + (ab.visible ? 'Yes' : 'No'));
        report.push('Element ID: ' + (ab.id || '(none)'));
        report.push('Position class: ' + (ab.position || 'default'));
        report.push('Button text: ' + (ab.text || '(empty)'));
        report.push('display: ' + (ab.computedDisplay || ''));
        report.push('visibility: ' + (ab.computedVisibility || ''));
        report.push('background-color: ' + (ab.bgColor || ''));
    }
    report.push('Import GUI (#shadow) loaded: ' + (ab.guiLoaded ? 'Yes' : 'No'));
    if (ab._error) report.push('Add Button Error: ' + ab._error);
    report.push('');

    // ── Video ──
    report.push('--- Video ---');
    if (vid.found) {
        report.push('Video found: Yes');
        if (vid.scraperDisabled) {
            report.push('⚠️ SCRAPER STATUS: Video extraction is DISABLED in the real scraper');
            report.push('  The page has video content but the extension does not currently scrape it');
        }
        report.push('Detection sources: ' + (vid.sources ? vid.sources.join(', ') : 'unknown'));
        if (vid.urls && vid.urls.length) {
            for (var vui = 0; vui < vid.urls.length; vui++) {
                report.push('  URL [' + (vui + 1) + ']: ' + vid.urls[vui]);
            }
        }
    } else {
        report.push('Video found: N/A (no video detected on this product page)');
    }
    if (vid._error) report.push('Video Error: ' + vid._error);
    report.push('');

    // ── Selector Trace (which selectors matched / failed) ──
    if (trace.length > 0) {
        report.push('--- Selector Trace ---');
        var fields = {};
        for (var ti = 0; ti < trace.length; ti++) {
            var t = trace[ti];
            if (!fields[t.field]) fields[t.field] = [];
            fields[t.field].push(t);
        }
        var fieldNames = Object.keys(fields);
        for (var fi = 0; fi < fieldNames.length; fi++) {
            var fn = fieldNames[fi];
            report.push(fn + ':');
            var entries = fields[fn];
            for (var ei = 0; ei < entries.length; ei++) {
                var e = entries[ei];
                var status = e.matched ? '  ✅' : '  ❌';
                var line = status + ' ' + e.selector;
                if (e.matched && e.value) line += '  →  ' + e.value;
                report.push(line);
            }
        }
        report.push('');
    }

    // ── DOM Discovery (available selectors & data on the page) ──
    report.push('--- DOM Discovery (what exists on the page) ---');

    // Images found on page
    var discImgs = disc.images || [];
    if (discImgs.length > 0) {
        report.push('');
        report.push('IMAGES FOUND ON PAGE (' + discImgs.length + '):');
        for (var dii = 0; dii < discImgs.length; dii++) {
            var dImg = discImgs[dii];
            var imgFlag = dImg.isPlaceholder ? ' ⚠️ PLACEHOLDER' : '';
            report.push('  [' + (dii + 1) + '] ' + dImg.selector);
            report.push('      src: ' + dImg.src + imgFlag);
            report.push('      size: ' + dImg.size + (dImg.alt ? '  alt: "' + dImg.alt + '"' : ''));
        }
    } else {
        report.push('IMAGES: none found');
    }

    // Prices found on page
    var discPrices = disc.prices || [];
    if (discPrices.length > 0) {
        report.push('');
        report.push('PRICE ELEMENTS FOUND (' + discPrices.length + '):');
        for (var dpi = 0; dpi < discPrices.length; dpi++) {
            var dP = discPrices[dpi];
            report.push('  [' + (dpi + 1) + '] ' + dP.selector);
            report.push('      text: "' + dP.text + '"');
            if (dP.dataPrice) report.push('      data-price: ' + dP.dataPrice);
            if (dP.content) report.push('      content: ' + dP.content);
        }
    } else {
        report.push('PRICES: none found');
    }

    // Titles found on page
    var discTitles = disc.titles || [];
    if (discTitles.length > 0) {
        report.push('');
        report.push('TITLE CANDIDATES (' + discTitles.length + '):');
        for (var dti = 0; dti < discTitles.length; dti++) {
            var dT = discTitles[dti];
            report.push('  [' + (dti + 1) + '] <' + dT.tag + '> ' + dT.selector);
            report.push('      text: "' + dT.text + '"');
        }
    }

    // Descriptions found on page
    var discDescs = disc.descriptions || [];
    if (discDescs.length > 0) {
        report.push('');
        report.push('DESCRIPTION CONTAINERS (' + discDescs.length + '):');
        for (var ddi = 0; ddi < discDescs.length; ddi++) {
            var dD = discDescs[ddi];
            report.push('  [' + (ddi + 1) + '] ' + dD.selector + '  (' + dD.length + ' chars)');
            report.push('      preview: "' + dD.preview + '"');
        }
    }

    // Embedded JSON data
    var discJson = disc.embeddedJson || [];
    if (discJson.length > 0) {
        report.push('');
        report.push('EMBEDDED JSON DATA (' + discJson.length + '):');
        for (var dji = 0; dji < discJson.length; dji++) {
            var dJ = discJson[dji];
            if (dJ.type === 'JSON-LD') {
                report.push('  [' + (dji + 1) + '] JSON-LD @type=' + dJ.schemaType + '  (' + dJ.size + ' bytes)');
                report.push('      keys: ' + dJ.keys);
            } else {
                report.push('  [' + (dji + 1) + '] JS var "' + dJ.name + '"  (' + dJ.size + ' bytes)');
                report.push('      keys: ' + dJ.keys);
            }
        }
    }

    // Product attributes (itemprop, data-product-*, etc)
    var discAttrs = disc.productAttrs || [];
    if (discAttrs.length > 0) {
        report.push('');
        report.push('PRODUCT ATTRIBUTES (' + discAttrs.length + '):');
        for (var dai = 0; dai < discAttrs.length; dai++) {
            var dA = discAttrs[dai];
            report.push('  [' + (dai + 1) + '] ' + dA.selector);
            report.push('      ' + dA.attributes.join('  '));
            if (dA.content) report.push('      content: "' + dA.content + '"');
            else if (dA.text) report.push('      text: "' + dA.text + '"');
        }
    }

    if (disc._error) report.push('DOM Discovery Error: ' + disc._error);
    report.push('');

    // ── Final Result ──
    report.push('--- Final Result (what the extension uses) ---');
    report.push('Title: ' + (data.title || '(empty)'));
    report.push('Price: ' + (data.price || '(empty)'));
    var mergedImgs = data.images || [];
    report.push('Images: ' + (Array.isArray(mergedImgs) ? mergedImgs.length : 0));
    report.push('Description: ' + ((data.description || '').replace(/<[^>]*>/g, '').length || 0) + ' chars');
    report.push('SKU: ' + (data.sku || '(empty)'));
    report.push('Vendor: ' + (data.vendor || '(empty)'));
    var finalVOpts = data.variantOptions || [];
    if (finalVOpts.length > 0) {
        var totalVals = 0;
        var optStrs = [];
        for (var fvi = 0; fvi < finalVOpts.length; fvi++) {
            if (finalVOpts[fvi] && finalVOpts[fvi].values) {
                totalVals += finalVOpts[fvi].values.length;
                optStrs.push(finalVOpts[fvi].name + ': ' + finalVOpts[fvi].values.length);
            }
        }
        report.push('Variants: ' + totalVals + ' values (' + optStrs.join(', ') + ')');
    } else {
        report.push('Variants: none');
    }

    var reportText = report.join('\n');

    // Build HTML
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">';
    html += '<h4 style="margin:0;">Detail: ' + escapeHtml(getMarketplaceName(id)) + '</h4>';
    html += '<button class="btn btn-sm btn-primary copy-report-btn" data-report-id="' + id + '">📋 Copy Full Report</button>';
    html += '</div>';

    html += '<pre class="debug-report" id="report-text-' + id + '">' + escapeHtml(reportText) + '</pre>';

    panel.innerHTML = html;

    // Store report text for copy
    panel._reportText = reportText;

    // Bind copy button
    var copyBtn = panel.querySelector('.copy-report-btn');
    if (copyBtn) {
        copyBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            navigator.clipboard.writeText(reportText).then(function() {
                copyBtn.textContent = '✓ Copied';
                setTimeout(function() { copyBtn.textContent = '📋 Copy Full Report'; }, 1500);
            });
        });
    }
}

/* ──────────────────────────────────────────────────────
   Helpers
   ────────────────────────────────────────────────────── */
function getMarketplaceName(id) {
    for (var i = 0; i < MARKETPLACES.length; i++) {
        if (MARKETPLACES[i].id === id) return MARKETPLACES[i].name;
    }
    return id;
}

function escapeHtml(str) {
    if (!str) return '';
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

function formatTimestamp(isoStr) {
    try {
        var d = new Date(isoStr);
        var now = new Date();
        var diffMs = now - d;
        var diffMin = Math.floor(diffMs / 60000);
        var diffHr = Math.floor(diffMs / 3600000);

        if (diffMin < 1) return 'Just now';
        if (diffMin < 60) return diffMin + 'm ago';
        if (diffHr < 24) return diffHr + 'h ago';

        return d.toLocaleDateString(undefined, {month: 'short', day: 'numeric'}) +
               ' ' + d.toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit'});
    } catch (e) {
        return isoStr;
    }
}
