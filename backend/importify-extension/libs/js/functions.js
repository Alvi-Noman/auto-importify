/**
 * Created by User on 11/20/2017.
 */

/**
 * Escape special characters for use in jQuery attribute selectors.
 * Handles: single quotes, double quotes, backslashes, square brackets.
 * Usage: $("input[data-oldvalue='" + escapeJQuerySelector(val) + "']")
 */
function escapeJQuerySelector(str) {
    if (typeof str !== 'string') return str;
    return str.replace(/\\/g, '\\\\')
              .replace(/'/g, "\\'")
              .replace(/"/g, '\\"')
              .replace(/\[/g, '\\[')
              .replace(/\]/g, '\\]');
}

// Apply saved theme to the content page (called after GUI is appended)
function importifyApplyThemeToPage() {
    chrome.storage.sync.get(['importifyTheme'], function(result) {
        var theme = result.importifyTheme || 'dark';
        document.documentElement.setAttribute('data-importify-theme', theme);
    });
}

// Sync General settings default description type to localStorage on every page load
// so that all supplier scrapers read the correct default
chrome.storage.sync.get(['importifyDefaultDescType'], function(result) {
    var defaultDescType = result.importifyDefaultDescType || 'default_desc';
    localStorage.setItem("importify_selected_custom_description", JSON.stringify({ id: defaultDescType }));
});

/**
 * @global  href
 * */
$("body").on("click", "#shadow #addBtnSec", function(e) {
    e.preventDefault();
    var isOverrideOn = $('#shadow #override_check').is(':checked') ||
                       $('#shadow #override_check_tabbar').is(':checked');
    if (isOverrideOn) {
        e.stopImmediatePropagation();
        if (!$('#shadow').hasClass('override-mode')) {
            if (typeof startOverrideFlow === 'function') {
                startOverrideFlow();
            }
        }
        return false;
    }
    return false;
})

window.importifyAliexpressVaraintPrices = false;
window.importifyParsePrice = true;
window.importifyAliNewDesignV2 = false;
window.importifyAliNewDesignV3 = false;
window.importifyAliProductObject = [];

var href = window.location.href;
var importifyProductOptions = [];
var importifyProductMap = [];
var importifyProductImages = [];
var importifyVariantsPage = 0;

var importifyMarkupTypePrice = 1;
var importifyPricePercentage = 0;
var importifyFixedPrice = 0;
var importifyComparePrice = 0;
var importifyPriceCent = 'off';
var wooc = false;
var importifyRemoveimages = [];
var productId = '';
var productHandle = '';
var maping_variant_values = [];
var maping_variant_names = [];
var importifyAffiliate = false;

var priceInputElmUpdate = true;
var oldPriceInputElmUpdate = true;
var aliDescCount = 0;
var product = {};

/* ── Strip background styles from description HTML ─────────────── */
function importifyStripDescBg(html) {
    if (!html) return html;
    // Remove background/background-color from inline style attributes
    return html.replace(/\sstyle="([^"]*)"/gi, function(match, styles) {
        var cleaned = styles
            .replace(/background-color\s*:[^;"]*(;|$)/gi, '')
            .replace(/background\s*:[^;"]*(;|$)/gi, '')
            .replace(/color\s*:\s*(#fff|#ffffff|white|rgb\s*\(\s*255\s*,\s*255\s*,\s*255\s*\))[^;"]*(;|$)/gi, '')
            .replace(/^\s*;\s*|;\s*$/g, '')
            .trim();
        return cleaned ? ' style="' + cleaned + '"' : '';
    });
}

/* ── Import Progress Card — HTML Builders + Controller ─────────── */

var _importifyCheckSvg = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="10" fill="#10b981"/><path d="M6 10l3 3 5-5" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var _importifyPendingSvg = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="9" stroke="#475569" stroke-width="1.5"/></svg>';
var _importifySpinnerHtml = '<div class="importify-step-spinner"></div>';
var _importifyErrorSvg = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="10" fill="#F44336"/><path d="M7 7l6 6M13 7l-6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
var _importifyEyeSvg = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';

function buildImportProgressHtml(productData, isOverride) {
    // If no product data available, fallback to simple loader
    if (!productData || !productData.title) {
        return '<div class="importify-popup-styled">' +
            '<p class="importify-popup-title import-message">Adding product to your store</p>' +
            '<p class="importify-popup-subtitle">This may take a few moments...</p>' +
            '<div class="importify-spinner-loader"></div>' +
            '</div>';
    }

    var imgSrc = '';
    if (productData.images && productData.images.length > 0 && productData.images[0].src) {
        imgSrc = productData.images[0].src;
    }
    var title = productData.title || 'Untitled';
    if (title.length > 50) title = title.substring(0, 50) + '...';
    var sku = productData.sku || '';
    if (!sku && productData.variants && productData.variants.length > 0) {
        sku = productData.variants[0].sku || '';
    }
    var imgCount = (productData.images && productData.images.length) ? productData.images.length : 0;

    var statusLabel = isOverride ? 'UPDATE IN PROGRESS' : 'IMPORT IN PROGRESS';
    var heading = isOverride ? 'Updating Your Product' : 'Importing to Your Store';
    var cardLabel = isOverride ? 'PRODUCT BEING UPDATED' : 'PRODUCT BEING IMPORTED';

    var html = '<div class="importify-popup-styled" id="importify-progress-popup">';

    // Status badge
    html += '<div class="importify-progress-status-badge">';
    html += '<span class="importify-progress-status-dot orange"></span>';
    html += '<span class="importify-progress-status-text" style="color:#FF8C42">' + statusLabel + '</span>';
    html += '</div>';

    // Heading
    html += '<p class="importify-progress-heading">' + heading + '</p>';
    html += '<p class="importify-progress-subtitle">Please do not close this tab while the import is active.</p>';

    // Card
    html += '<div class="importify-progress-card">';

    // Card header — product info
    html += '<div class="importify-progress-card-header">';
    if (imgSrc) {
        html += '<img class="importify-progress-card-thumb" src="' + imgSrc.replace(/"/g, '&quot;') + '" alt="" onerror="this.style.display=\'none\'">';
    } else {
        html += '<div class="importify-progress-card-thumb" style="display:flex;align-items:center;justify-content:center;font-size:24px;color:#64748b">📦</div>';
    }
    html += '<div class="importify-progress-card-info">';
    html += '<span class="importify-progress-card-label orange">' + cardLabel + '</span>';
    html += '<span class="importify-progress-card-title">' + title.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>';
    if (sku) {
        html += '<span class="importify-progress-card-sku">SKU: ' + sku.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>';
    }
    html += '</div>';
    html += '</div>';

    // Progress section
    html += '<div class="importify-progress-section">';
    html += '<div class="importify-progress-meta">';
    html += '<div class="importify-progress-meta-left">';
    html += '<span class="importify-progress-meta-title" id="importify-progress-status-text">Processing data...</span>';
    html += '<span class="importify-progress-meta-counter" id="importify-progress-counter">0 of 4 steps completed</span>';
    html += '</div>';
    html += '<span class="importify-progress-meta-pct" id="importify-progress-pct" style="color:#FF8C42">0%</span>';
    html += '</div>';
    html += '<div class="importify-progress-bar-track">';
    html += '<div class="importify-progress-bar-fill orange" id="importify-progress-bar" style="width:0%"></div>';
    html += '</div>';
    html += '</div>';

    // Steps
    html += '<ul class="importify-progress-steps" id="importify-progress-steps">';

    html += '<li class="importify-progress-step active" data-step="0">';
    html += '<span class="importify-progress-step-icon">' + _importifySpinnerHtml + '</span>';
    html += '<span class="importify-progress-step-label">Product Title</span>';
    html += '<span class="importify-progress-step-status processing">PROCESSING</span>';
    html += '</li>';

    html += '<li class="importify-progress-step" data-step="1">';
    html += '<span class="importify-progress-step-icon">' + _importifyPendingSvg + '</span>';
    html += '<span class="importify-progress-step-label">Description &amp; Marketing</span>';
    html += '<span class="importify-progress-step-status pending">PENDING</span>';
    html += '</li>';

    html += '<li class="importify-progress-step" data-step="2">';
    html += '<span class="importify-progress-step-icon">' + _importifyPendingSvg + '</span>';
    html += '<span class="importify-progress-step-label">Product Images' + (imgCount > 0 ? ' (' + imgCount + ')' : '') + '</span>';
    html += '<span class="importify-progress-step-status pending">PENDING</span>';
    html += '</li>';

    html += '<li class="importify-progress-step" data-step="3">';
    html += '<span class="importify-progress-step-icon">' + _importifyPendingSvg + '</span>';
    html += '<span class="importify-progress-step-label">Variants, Pricing &amp; Inventory</span>';
    html += '<span class="importify-progress-step-status pending">PENDING</span>';
    html += '</li>';

    html += '</ul>';
    html += '</div>'; // close card
    html += '</div>'; // close popup

    return html;
}

function buildImportSuccessHtml(options) {
    var opts = options || {};
    var isDraft = opts.isDraft || false;
    var title = opts.title || (isDraft ? 'Product Saved as Draft' : 'Product Live in Store');
    var subtitle = opts.subtitle || (isDraft ? 'This product is saved as a draft and is not visible to customers yet.' : 'Please allow 30-60s for all high-resolution assets to sync.');
    var productData = opts.productData || {};
    var buttons = opts.buttons || [];
    var isOverride = opts.isOverride || false;

    var imgSrc = '';
    if (productData.images && productData.images.length > 0 && productData.images[0].src) {
        imgSrc = productData.images[0].src;
    }
    var pTitle = productData.title || 'Untitled';
    var sku = productData.sku || '';
    if (!sku && productData.variants && productData.variants.length > 0) {
        sku = productData.variants[0].sku || '';
    }

    var statusLabel = isOverride ? 'UPDATE SUCCESSFUL' : (isDraft ? 'SAVED AS DRAFT' : 'IMPORT SUCCESSFUL');
    var _checkBadgeSvg = '<svg width="12" height="12" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="10" fill="#10b981"/><path d="M6 10l3 3 5-5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var html = '<div class="importify-popup-styled importify-success-popup" id="importify-progress-popup">';

    // Status badge pill
    html += '<div class="importify-success-badge">';
    html += '<span class="importify-success-badge-dot"></span>';
    html += '<span>' + statusLabel + '</span>';
    html += '</div>';

    // Heading
    html += '<p class="importify-success-heading">' + title.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>';
    html += '<p class="importify-success-subtitle">' + subtitle.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>';

    // Completion badges row
    html += '<div class="importify-success-badges">';
    var badges = ['TITLE', 'IMAGES', 'VARIANTS', 'PRICE'];
    for (var i = 0; i < badges.length; i++) {
        html += '<span class="importify-success-check-badge">' + _checkBadgeSvg + ' ' + badges[i] + '</span>';
    }
    html += '</div>';

    // Product card — centered, large image
    html += '<div class="importify-success-card">';
    if (imgSrc) {
        html += '<div class="importify-success-card-img">';
        html += '<img src="' + imgSrc.replace(/"/g, '&quot;') + '" alt="" onerror="this.parentElement.innerHTML=\'<span style=font-size:40px>📦</span>\'">';
        html += '</div>';
    }
    html += '<h3 class="importify-success-card-title">' + pTitle.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</h3>';
    html += '</div>';

    // Buttons — all in one row
    if (buttons.length > 0) {
        html += '<div class="importify-success-actions-row">';
        for (var b = 0; b < buttons.length; b++) {
            var btn = buttons[b];
            if (btn.action) continue; // skip "Done"
            html += '<button class="importify-success-btn-outline open-link"';
            if (btn.href) html += ' data-href="' + btn.href.replace(/"/g, '&quot;') + '"';
            html += '>' + btn.label + '</button>';
        }
        html += '</div>';
    }

    html += '</div>'; // close popup
    return html;
}

function buildImportErrorHtml(message) {
    var html = '<div class="importify-popup-styled" id="importify-progress-popup">';

    // Status badge — red
    html += '<div class="importify-progress-status-badge">';
    html += '<span class="importify-progress-status-dot red"></span>';
    html += '<span class="importify-progress-status-text" style="color:#F44336">IMPORT FAILED</span>';
    html += '</div>';

    html += '<p class="importify-progress-heading">Import Failed</p>';
    html += '<p class="importify-progress-subtitle">' + (message || 'We couldn\'t import this product. Try again in a few minutes or contact support.').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</p>';

    // Buttons
    html += '<div class="importify-progress-actions">';
    html += '<button class="importify-progress-btn-primary open-link" data-href="https://help.importify.net/form">';
    html += '<span>Contact Support</span></button>';
    html += '<button class="importify-progress-btn-secondary" data-action="close">Done</button>';
    html += '</div>';

    html += '</div>';
    return html;
}

/* Progress controller — simulates step-by-step animation */
var importifyProgressController = {
    currentStep: 0,
    totalSteps: 4,
    timers: [],
    completed: false,

    start: function () {
        this.currentStep = 0;
        this.completed = false;
        this.timers = [];
        this._markStepActive(0);
        this._scheduleNext(1200);
    },

    _scheduleNext: function (delay) {
        var self = this;
        var timer = setTimeout(function () {
            if (self.completed) return;
            self._markStepCompleted(self.currentStep);
            self.currentStep++;
            if (self.currentStep < self.totalSteps) {
                self._markStepActive(self.currentStep);
                self._updateProgress();
                // Auto-advance steps 1 and 2; step 3 waits for backend
                if (self.currentStep === 1) self._scheduleNext(2200);
                else if (self.currentStep === 2) self._scheduleNext(2800);
            } else {
                self._updateProgress();
            }
        }, delay);
        this.timers.push(timer);
    },

    completeAll: function (callback) {
        var self = this;
        // Clear pending timers
        for (var i = 0; i < this.timers.length; i++) clearTimeout(this.timers[i]);
        this.timers = [];

        if (this.completed) { if (callback) callback(); return; }

        // Rapidly complete remaining steps
        var remaining = [];
        for (var s = this.currentStep; s < this.totalSteps; s++) {
            remaining.push(s);
        }

        if (remaining.length === 0) {
            this.completed = true;
            this._showCompleteState();
            if (callback) setTimeout(callback, 600);
            return;
        }

        var idx = 0;
        var interval = setInterval(function () {
            if (idx < remaining.length) {
                self._markStepCompleted(remaining[idx]);
                self.currentStep = remaining[idx] + 1;
                self._updateProgress();
                idx++;
            } else {
                clearInterval(interval);
                self.completed = true;
                self._showCompleteState();
                if (callback) setTimeout(callback, 600);
            }
        }, 300);
    },

    abort: function () {
        for (var i = 0; i < this.timers.length; i++) clearTimeout(this.timers[i]);
        this.timers = [];
        this.completed = true;
    },

    _markStepActive: function (stepIndex) {
        var $step = $('#importify-progress-steps li[data-step="' + stepIndex + '"]');
        $step.addClass('active');
        $step.find('.importify-progress-step-icon').html(_importifySpinnerHtml);
        $step.find('.importify-progress-step-status').text('PROCESSING').removeClass('pending completed').addClass('processing');
    },

    _markStepCompleted: function (stepIndex) {
        var $step = $('#importify-progress-steps li[data-step="' + stepIndex + '"]');
        $step.removeClass('active');
        $step.find('.importify-progress-step-icon').html(_importifyCheckSvg);
        $step.find('.importify-progress-step-status').text('COMPLETED').removeClass('pending processing').addClass('completed');
    },

    _updateProgress: function () {
        var completedCount = Math.min(this.currentStep, this.totalSteps);
        var pct = Math.round((completedCount / this.totalSteps) * 100);
        $('#importify-progress-counter').text(completedCount + ' of ' + this.totalSteps + ' steps completed');
        $('#importify-progress-pct').text(pct + '%');
        $('#importify-progress-bar').css('width', pct + '%');

        if (completedCount < this.totalSteps) {
            $('#importify-progress-status-text').text('Processing data...');
        } else {
            $('#importify-progress-status-text').text('Import successful!');
        }
    },

    _showCompleteState: function () {
        // Bar → green
        $('#importify-progress-bar').removeClass('orange').addClass('green');
        $('#importify-progress-pct').css('color', '#10b981');
        // Status badge → green
        $('.importify-progress-status-dot').removeClass('orange').addClass('green');
        $('.importify-progress-status-dot').get(0) && ($('.importify-progress-status-dot').get(0).style.cssText = '');
        $('.importify-progress-status-text').text('IMPORT COMPLETE').css('color', '#10b981');
        // Card label → green
        $('.importify-progress-card-label').removeClass('orange').addClass('green');
        var isOverride = $('.importify-progress-card-label').text().indexOf('UPDATED') > -1;
        $('.importify-progress-card-label').text(isOverride ? 'PRODUCT UPDATED' : 'PRODUCT IMPORTED');
    }
};

/* ── End Import Progress Card ──────────────────────────────────── */

var storigeKeys = ['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'];
chrome.runtime.onMessage.addListener(function(msg, sender, sendResponse) {
    if(msg.action == 'close-iframe') {
        appendCustomDescription();
        $('#shadow #custom-description-iframe').remove();
    }
    else if (msg.action == "limit_reached")
    {
        $(".importify-menu-wrapper").remove();
        createMenu('unset','You passed the Shopify variants limit, <a href="https://help.importify.com/article/show/96450-shopify-daily-variant-creation-limit" target="_blank">click here</a> to learn more about this limitation')
    }else if (msg.action == "show_menu"){
        createMenu(false)
    }
    else if (msg.action == "importify_ping") {
        sendResponse({ loaded: true });
    }
    else if (msg.action == "show_menu_popup") {
        if ($('.importify-menu-wrapper').length) {
            sendResponse('opened');
        } else {
            sendResponse(false);
            createMenu(false);
        }
    }
    else if (msg.action == "close_menu") {
        if ($('.importify-menu-wrapper').length) {
            $('.importify-menu-wrapper').remove();
            sendResponse(true);
        } else {
            sendResponse(false);
        }
    }
    else if (msg.action == "refreshCustomDescriptions") {
        // Force reload of custom templates when requested
        appendCustomDescription();
    }
    else if (msg.action == "customDescriptionUpdated") {
        // Reload templates when they've been updated
        appendCustomDescription();
    }
    else if (msg.action == "extension_installed" || msg.action == "extension_updated") {
        // Make sure templates are loaded when extension is installed or updated
        appendCustomDescription();
    }
    else if (msg.action == "csvScrapeProduct") {
        // CSV Import URL mode — extract product data without showing GUI
        csvScrapeCurrentPage(sendResponse);
        return true;
    }
    else if (msg.action == "auto_import") {
        // Diagnostics: auto-click Add button then Add to Store
        (function autoImport() {
            var tries = 0;
            var maxTries = 30; // 15 seconds max
            function waitForAddBtn() {
                var addBtn = document.getElementById('addBtnCon');
                if (addBtn) {
                    addBtn.click();
                    waitForAddToStore();
                } else if (tries < maxTries) {
                    tries++;
                    setTimeout(waitForAddBtn, 500);
                }
            }
            function waitForAddToStore() {
                var stTries = 0;
                var stMax = 30; // 15 seconds max
                function check() {
                    var storeBtn = document.getElementById('addBtnSec');
                    if (storeBtn && storeBtn.offsetParent !== null) {
                        storeBtn.click();
                    } else if (stTries < stMax) {
                        stTries++;
                        setTimeout(check, 500);
                    }
                }
                check();
            }
            waitForAddBtn();
        })();
        sendResponse(true);
        return true;
    }
    sendResponse(true);
    return true; // Keep the message channel open for asynchronous response
});

/**
 * CSV URL Mode — extract product data from the current page.
 * Checks Site-class suppliers (iOfferClass) first, then legacy global product.
 * Returns structured product data via sendResponse.
 */
/**
 * AliExpress fallback — parse page JSON when the API call fails or token is missing.
 */
function _csvAliExpressFallback(aliObj, sendResponse, _skeleton, _str, _normImages, _defaultVariant) {
    try {
        if (!aliObj.site_json_data) { sendResponse({ success: false, message: 'No AliExpress data found' }); return; }
        var aliData = _skeleton();
        var gd = aliObj.site_json_data.GLOBAL_DATA || aliObj.site_json_data;

        if (gd && gd.product && gd.product.title) aliData.title = _str(gd.product.title);
        if (!aliData.title && gd && gd.titleModule && gd.titleModule.subject) aliData.title = _str(gd.titleModule.subject);

        if (gd && gd.product && gd.product.imagePath) {
            var aliImgList = gd.product.imagePath;
            if (typeof aliImgList === 'string') aliImgList = aliImgList.split(';');
            aliData.images = _normImages(aliImgList);
        }
        if (aliData.images.length === 0 && gd && gd.imageModule && gd.imageModule.imagePathList) {
            aliData.images = _normImages(gd.imageModule.imagePathList);
        }

        if (gd && gd.product && gd.product.salePrice) {
            aliData.price = parseFloat(String(gd.product.salePrice).replace(/[^0-9.]/g, '')) || 0;
        } else if (gd && gd.priceModule && gd.priceModule.minPrice) {
            aliData.price = parseFloat(gd.priceModule.minPrice) || 0;
        }

        if (gd && gd.product && gd.product.description) aliData.body_html = gd.product.description;

        if (gd && gd.skuModule && gd.skuModule.productSKUPropertyList && gd.skuModule.productSKUPropertyList.length > 0) {
            var skuProps = gd.skuModule.productSKUPropertyList;
            for (var sp = 0; sp < skuProps.length; sp++) {
                var optName = skuProps[sp].skuPropertyName || ('Option ' + (sp+1));
                var optValues = [];
                if (skuProps[sp].skuPropertyValues) {
                    for (var sv = 0; sv < skuProps[sp].skuPropertyValues.length; sv++) {
                        optValues.push(skuProps[sp].skuPropertyValues[sv].propertyValueDefinitionName || skuProps[sp].skuPropertyValues[sv].propertyValueDisplayName || '');
                    }
                }
                aliData.options.push({ name: optName, values: optValues });
            }
            var aliCombos = csvGetCombinations(aliData.options);
            for (var ac = 0; ac < aliCombos.length; ac++) {
                aliData.variants.push({ title: aliCombos[ac].join(' / '), option1: aliCombos[ac][0]||'Default Title', option2: aliCombos[ac][1]||null, option3: aliCombos[ac][2]||null, sku:'', price: aliData.price, compare_at_price:null, weight:'', barcode:'' });
            }
        }
        if (aliData.variants.length === 0) aliData.variants = _defaultVariant(aliData.price);

        if (gd && gd.storeModule && gd.storeModule.storeName) aliData.vendor = _str(gd.storeModule.storeName);

        if (aliData.title) { sendResponse({ success: true, data: aliData }); return; }
        sendResponse({ success: false, message: 'No AliExpress product data found' });
    } catch(e) {
        sendResponse({ success: false, message: 'AliExpress fallback error: ' + e.message });
    }
}

function csvScrapeCurrentPage(sendResponse) {
    // Helper: ensure value is a plain string (guards against jQuery objects)
    function _str(v) { return (v && typeof v === 'object' && typeof v.text === 'function') ? v.text().trim() : (typeof v === 'string' ? v.trim() : String(v || '')); }
    // Helper: build default result skeleton
    function _skeleton() { return { title:'', body_html:'', images:[], price:0, sku:'', vendor:'', variants:[], options:[], product_type:'', tags:'', weight:'' }; }
    // Helper: default variant
    function _defaultVariant(price) { return [{ title:'Default Title', option1:'Default Title', option2:null, option3:null, sku:'', price:price||0, compare_at_price:null, weight:'', barcode:'' }]; }
    // Helper: normalize images array — accepts strings, {src} objects, mixed
    function _normImages(arr) {
        var out = [];
        if (!arr || !arr.length) return out;
        for (var i = 0; i < arr.length; i++) {
            var img = arr[i];
            if (typeof img === 'string' && img) out.push({ src: img });
            else if (img && img.src) out.push({ src: img.src, alt: img.alt || '' });
        }
        return out;
    }

    try {
        // ── Pattern A: Site-class suppliers (Temu, Shopee, Macys, etc.) ──
        if (typeof iOfferClassLoaded !== 'undefined' && iOfferClassLoaded &&
            typeof iOfferClass !== 'undefined' && iOfferClass)
        {
            try { iOfferClass.getOptionsAndImages(); } catch(e) {}
            try { iOfferClass.setProductData(); } catch(e) {}

            var siteData = _skeleton();
            siteData.title     = _str(iOfferClass.title);
            siteData.body_html = iOfferClass.description || '';
            siteData.price     = parseFloat(iOfferClass.price) || 0;
            siteData.sku       = iOfferClass.sku || '';
            siteData.vendor    = iOfferClass.vendor || '';
            siteData.images    = _normImages(iOfferClass.images);

            if (iOfferClass.optionsAndImages && iOfferClass.optionsAndImages.options &&
                iOfferClass.optionsAndImages.options.length > 0) {
                var opts = iOfferClass.optionsAndImages.options;
                for (var o = 0; o < opts.length; o++) siteData.options.push({ name: opts[o].name || ('Option ' + (o+1)) });
                var combos = csvGetCombinations(opts);
                for (var c = 0; c < combos.length; c++) {
                    siteData.variants.push({ title: combos[c].join(' / '), option1: combos[c][0]||'Default Title', option2: combos[c][1]||null, option3: combos[c][2]||null, sku:'', price: siteData.price, compare_at_price:null, weight:'', barcode:'' });
                }
            }
            if (iOfferClass.product && iOfferClass.product.product) {
                var p = iOfferClass.product.product;
                if (p.variants && p.variants.length > 0 && siteData.variants.length === 0) siteData.variants = p.variants;
                if (p.options && p.options.length > 0 && siteData.options.length === 0) siteData.options = p.options;
                if (p.product_type) siteData.product_type = p.product_type;
                if (p.tags) siteData.tags = p.tags;
            }
            if (siteData.variants.length === 0) siteData.variants = _defaultVariant(siteData.price);
            if (siteData.title) { sendResponse({ success: true, data: siteData }); return; }
        }

        // ── Pattern B: Legacy global product (Amazon, etc.) ──
        if (typeof product !== 'undefined' && product && product.product && product.product.title) {
            sendResponse({ success: true, data: csvBuildFromGlobalProduct() });
            return;
        }

        // ── Pattern C: Amazon — call extraction functions directly ──
        if (typeof getAmazonProductNameImprtify === 'function') {
            try {
                var amzTitle = _str(getAmazonProductNameImprtify());
                if (amzTitle) {
                    var amzImages = [];
                    if (typeof importifyGetAmazonProductImages === 'function') {
                        try {
                            var imgResult = importifyGetAmazonProductImages();
                            if (imgResult && imgResult.images) amzImages = _normImages(imgResult.images);
                        } catch(e) {}
                    }
                    if (amzImages.length === 0) {
                        var mainImg = $("div #imgTagWrapperId img").prop("src") || $("#landingImage").prop("src") || '';
                        if (mainImg) amzImages.push({ src: mainImg });
                    }
                    var amzPrice = 0;
                    if (typeof getAmazonPrice === 'function') { try { amzPrice = parseFloat(getAmazonPrice()) || 0; } catch(e) {} }
                    var amzDesc = '';
                    if (typeof getProductDescriptionZonify === 'function') { try { amzDesc = getProductDescriptionZonify(); } catch(e) {} }
                    var amzVendor = '';
                    try { amzVendor = _str($("#bylineInfo")).replace(/^(Visit the |Brand: )/, '').replace(/ Store$/, ''); } catch(e) {}

                    // Extract Amazon variants using the same functions as the Add button flow
                    var amzVariants = [];
                    var amzOptions = [];

                    // First ensure Twister data is parsed (populates window.importifyAmazonProductData)
                    if (typeof importifyGetAmazonTwisterData === 'function') {
                        try { importifyGetAmazonTwisterData(); } catch(e) {}
                    }

                    // Now extract options via getAmazonOptions (reads from importifyAmazonProductData + DOM)
                    if (typeof getAmazonOptions === 'function') {
                        try {
                            var amzOptsResult = getAmazonOptions({});
                            if (amzOptsResult && amzOptsResult.options && amzOptsResult.options.length > 0) {
                                amzOptions = amzOptsResult.options;
                                var amzCombos = csvGetCombinations(amzOptions);
                                for (var ac = 0; ac < amzCombos.length; ac++) {
                                    amzVariants.push({
                                        title: amzCombos[ac].join(' / '),
                                        option1: amzCombos[ac][0] || 'Default Title',
                                        option2: amzCombos[ac][1] || null,
                                        option3: amzCombos[ac][2] || null,
                                        sku: '', price: amzPrice,
                                        compare_at_price: null, weight: '', barcode: ''
                                    });
                                }
                            }
                        } catch(e) {}
                    }

                    // Fallback: try reading importifyAmazonProductData directly if getAmazonOptions didn't work
                    if (amzVariants.length === 0 && typeof window.importifyAmazonProductData !== 'undefined' && window.importifyAmazonProductData) {
                        try {
                            var amzPD = window.importifyAmazonProductData;
                            if (amzPD.variationDisplayLabels && amzPD.variationValues) {
                                var amzKeys = Object.keys(amzPD.variationDisplayLabels);
                                for (var ak = 0; ak < amzKeys.length; ak++) {
                                    var optKey = amzKeys[ak];
                                    var optName = amzPD.variationDisplayLabels[optKey];
                                    var optVals = amzPD.variationValues[optKey] || [];
                                    if (optVals.length > 0) {
                                        amzOptions.push({ name: optName, values: optVals });
                                    }
                                }
                                if (amzOptions.length > 0) {
                                    var amzCombos2 = csvGetCombinations(amzOptions);
                                    for (var ac2 = 0; ac2 < amzCombos2.length; ac2++) {
                                        amzVariants.push({
                                            title: amzCombos2[ac2].join(' / '),
                                            option1: amzCombos2[ac2][0] || 'Default Title',
                                            option2: amzCombos2[ac2][1] || null,
                                            option3: amzCombos2[ac2][2] || null,
                                            sku: '', price: amzPrice,
                                            compare_at_price: null, weight: '', barcode: ''
                                        });
                                    }
                                }
                            }
                        } catch(e) {}
                    }

                    if (amzVariants.length === 0) amzVariants = _defaultVariant(amzPrice);

                    sendResponse({ success: true, data: {
                        title: amzTitle, body_html: amzDesc, images: amzImages, price: amzPrice,
                        sku: '', vendor: amzVendor, variants: amzVariants,
                        options: amzOptions, product_type: '', tags: '', weight: ''
                    }});
                    return;
                }
            } catch(e) {}
        }

        // ── Pattern D: AliExpress — use API for full data (same as Add button) ──
        // Method 1: Try the class (parses page JSON for rich data)
        var aliProductId = '';
        var aliCountry = 'US';
        var aliCurrency = 'USD';
        var aliLang = 'en_US';
        var aliObj = null;
        if (typeof importifyAliexpress === 'function') {
            try {
                aliObj = new importifyAliexpress();
                aliObj.getUserSettings();
                aliProductId = aliObj.product_id ? String(aliObj.product_id) : '';
                aliCountry = aliObj.user_country || aliCountry;
                aliCurrency = aliObj.user_currency || aliCurrency;
                aliLang = aliObj.user_lang || aliLang;
            } catch(e) {}
        }
        // Method 2: Extract product_id from URL if class didn't find it
        if (!aliProductId) {
            var aliUrlMatch = window.location.href.match(/aliexpress\.[^\/]+\/item\/(\d+)\.html/);
            if (aliUrlMatch) aliProductId = aliUrlMatch[1];
        }
        if (aliProductId) {
            chrome.storage.sync.get(['token'], function(storageData) {
                var token = storageData && storageData.token ? storageData.token : '';
                if (!token) {
                    if (aliObj) {
                        _csvAliExpressFallback(aliObj, sendResponse, _skeleton, _str, _normImages, _defaultVariant);
                    } else {
                        sendResponse({ success: false, message: 'No AliExpress token available' });
                    }
                    return;
                }
                var apiUrl = 'https://app.importify.net/dashboard/ali/get-product-info?token=' + token +
                    '&product_id=' + aliProductId +
                    '&ship_to=' + encodeURIComponent(aliCountry) +
                    '&currency=' + aliCurrency +
                    '&language=' + aliLang;
                // Route API call through background.js service worker (has full host_permissions).
                // Content scripts in MV3 use the page's origin for CORS, which blocks cross-origin requests.
                chrome.runtime.sendMessage({ command: 'sendAliRequest', link: apiUrl }, function(data) {
                    if (chrome.runtime.lastError) {
                        if (aliObj) {
                            _csvAliExpressFallback(aliObj, sendResponse, _skeleton, _str, _normImages, _defaultVariant);
                        } else {
                            sendResponse({ success: false, message: 'AliExpress API message failed' });
                        }
                        return;
                    }
                    try {
                        var response = typeof data === 'string' ? JSON.parse(data) : data;
                        if (response && response.product && response.product.result) {
                            var r = response.product.result;
                            var aliData = _skeleton();

                            // Title
                            if (r.ae_item_base_info_dto) aliData.title = _str(r.ae_item_base_info_dto.subject || '');

                            // Description (full HTML from API)
                            if (r.ae_item_base_info_dto && r.ae_item_base_info_dto.detail) {
                                aliData.body_html = r.ae_item_base_info_dto.detail;
                            }

                            // Images
                            if (r.ae_multimedia_info_dto && r.ae_multimedia_info_dto.image_urls) {
                                aliData.images = _normImages(r.ae_multimedia_info_dto.image_urls.split(';'));
                            }

                            // Weight
                            if (r.package_info_dto && r.package_info_dto.gross_weight) {
                                aliData.weight = String(r.package_info_dto.gross_weight);
                            }

                            // Variants with individual prices from API
                            if (r.ae_item_sku_info_dtos && r.ae_item_sku_info_dtos.length > 0) {
                                for (var si = 0; si < r.ae_item_sku_info_dtos.length; si++) {
                                    var sku = r.ae_item_sku_info_dtos[si];
                                    var vPrice = parseFloat(sku.offer_sale_price || sku.sku_price) || 0;
                                    var vTitle = [];
                                    var opt1 = null, opt2 = null, opt3 = null;

                                    if (sku.ae_sku_property_dtos && sku.ae_sku_property_dtos.length > 0) {
                                        for (var pi = 0; pi < sku.ae_sku_property_dtos.length; pi++) {
                                            var prop = sku.ae_sku_property_dtos[pi];
                                            var optVal = prop.property_value_definition_name || prop.sku_property_value || '';
                                            vTitle.push(optVal);
                                            if (pi === 0) opt1 = optVal;
                                            else if (pi === 1) opt2 = optVal;
                                            else if (pi === 2) opt3 = optVal;

                                            // Build options list
                                            var optName = prop.sku_property_name || ('Option ' + (pi+1));
                                            var existingOpt = null;
                                            for (var eo = 0; eo < aliData.options.length; eo++) {
                                                if (aliData.options[eo].name === optName) { existingOpt = aliData.options[eo]; break; }
                                            }
                                            if (!existingOpt) {
                                                existingOpt = { name: optName, values: [] };
                                                aliData.options.push(existingOpt);
                                            }
                                            if (existingOpt.values.indexOf(optVal) < 0) existingOpt.values.push(optVal);
                                        }
                                    }

                                    aliData.variants.push({
                                        title: vTitle.join(' / ') || 'Default Title',
                                        option1: opt1 || 'Default Title', option2: opt2, option3: opt3,
                                        sku: sku.id || '', price: vPrice,
                                        compare_at_price: null, weight: '', barcode: ''
                                    });

                                    // Set product base price from first variant
                                    if (si === 0 && vPrice > 0) aliData.price = vPrice;
                                }
                            }
                            if (aliData.variants.length === 0) aliData.variants = _defaultVariant(aliData.price);

                            // Vendor from page data (API doesn't include store name)
                            if (aliObj && aliObj.site_json_data) {
                                var gd = aliObj.site_json_data.GLOBAL_DATA || aliObj.site_json_data;
                                if (gd && gd.storeModule && gd.storeModule.storeName) aliData.vendor = _str(gd.storeModule.storeName);
                            }

                            if (aliData.title) { sendResponse({ success: true, data: aliData }); return; }
                        }
                        // API didn't return expected data — fall back to page JSON
                        if (aliObj) {
                            _csvAliExpressFallback(aliObj, sendResponse, _skeleton, _str, _normImages, _defaultVariant);
                        } else {
                            sendResponse({ success: false, message: 'AliExpress API returned no data' });
                        }
                    } catch(e) {
                        if (aliObj) {
                            _csvAliExpressFallback(aliObj, sendResponse, _skeleton, _str, _normImages, _defaultVariant);
                        } else {
                            sendResponse({ success: false, message: 'AliExpress parse error: ' + e.message });
                        }
                    }
                });
            });
            return; // async — sendResponse will be called from callback
        }

        // ── Pattern D2: Shein — read from localStorage (set by shein_js_get.js) ──
        if (window.location.href.indexOf('shein.') > -1) {
            try {
                var rawShein = localStorage.getItem('importify_shein_json');
                if (rawShein && rawShein !== 'undefined') {
                    var sheinJson = JSON.parse(rawShein);
                    var pi = sheinJson.productIntroData || sheinJson.modules;
                    if (pi) {
                        var dShein = _skeleton();

                        // Title
                        if (pi.detail && pi.detail.goods_name) {
                            dShein.title = _str(pi.detail.goods_name);
                        }
                        if (!dShein.title) {
                            dShein.title = _str($('.product-intro__head-name').text() || $('h1.name').text() || $('h4.name').text());
                        }

                        // Price
                        if (pi.priceInfo) {
                            if (pi.priceInfo.salePrice) dShein.price = parseFloat(pi.priceInfo.salePrice.amount) || 0;
                            else if (pi.priceInfo.retailPrice) dShein.price = parseFloat(pi.priceInfo.retailPrice.amount) || 0;
                        }

                        // Images — goods_imgs
                        if (pi.goods_imgs) {
                            if (pi.goods_imgs.main_image && pi.goods_imgs.main_image.origin_image) {
                                dShein.images.push({ src: 'https:' + pi.goods_imgs.main_image.origin_image });
                            }
                            if (pi.goods_imgs.detail_image && pi.goods_imgs.detail_image.length) {
                                for (var sii = 0; sii < pi.goods_imgs.detail_image.length; sii++) {
                                    if (pi.goods_imgs.detail_image[sii].origin_image) {
                                        dShein.images.push({ src: 'https:' + pi.goods_imgs.detail_image[sii].origin_image });
                                    }
                                }
                            }
                        }
                        // Fallback: allColorDetailImages keyed by goods_id
                        if (dShein.images.length === 0 && pi.allColorDetailImages && pi.detail && pi.detail.goods_id) {
                            var cdi = pi.allColorDetailImages[pi.detail.goods_id];
                            if (cdi && cdi.length) {
                                for (var ci = 0; ci < cdi.length; ci++) {
                                    if (cdi[ci].origin_image) {
                                        dShein.images.push({ src: 'https://' + cdi[ci].origin_image.replace('_thumbnail_900x', '') });
                                    }
                                }
                            }
                        }

                        // Variants — from saleAttr (same logic as getSheinOptionsAndImages in shein.js)
                        var sheinOptions = [];
                        var sheinMap = [];
                        if (pi.saleAttr) {
                            // Color (mainSaleAttribute)
                            if (pi.saleAttr.mainSaleAttribute && pi.saleAttr.mainSaleAttribute.info) {
                                var colorOpt = { name: pi.saleAttr.mainSaleAttribute.info[0].attr_name || 'Color', values: [] };
                                for (var smi = 0; smi < pi.saleAttr.mainSaleAttribute.info.length; smi++) {
                                    var mVal = pi.saleAttr.mainSaleAttribute.info[smi];
                                    colorOpt.values.push(mVal.attr_value);
                                    if (mVal.goods_image) {
                                        sheinMap.push({ val: mVal.attr_value, img: 'https:' + mVal.goods_image.replace('_thumbnail_405x552', '') });
                                    }
                                }
                                if (colorOpt.values.length > 0) sheinOptions.push(colorOpt);
                            }
                            // Size (multiLevelSaleAttribute or sizeInfo)
                            if (pi.saleAttr.multiLevelSaleAttribute && pi.saleAttr.multiLevelSaleAttribute.skc_sale_attr) {
                                for (var sai = 0; sai < pi.saleAttr.multiLevelSaleAttribute.skc_sale_attr.length; sai++) {
                                    var sAttr = pi.saleAttr.multiLevelSaleAttribute.skc_sale_attr[sai];
                                    var sOpt = { name: sAttr.attr_name || 'Size', values: [] };
                                    if (sAttr.attr_value_list) {
                                        for (var sav = 0; sav < sAttr.attr_value_list.length; sav++) {
                                            sOpt.values.push(sAttr.attr_value_list[sav].attr_value_name);
                                        }
                                    }
                                    if (sOpt.values.length > 0) sheinOptions.push(sOpt);
                                }
                            } else if (pi.saleAttr.sizeInfo && pi.saleAttr.sizeInfo.sizeInfo && pi.saleAttr.sizeInfo.sizeInfo.length > 0) {
                                var szOpt = { name: pi.saleAttr.sizeInfo.sizeInfo[0].attr_name || 'Size', values: [] };
                                for (var ssz = 0; ssz < pi.saleAttr.sizeInfo.sizeInfo.length; ssz++) {
                                    szOpt.values.push(pi.saleAttr.sizeInfo.sizeInfo[ssz].attr_value_name);
                                }
                                if (szOpt.values.length > 0) sheinOptions.push(szOpt);
                            }
                        }

                        // Build per-variant price map from sku_list
                        var sheinSkuPriceMap = [];
                        try {
                            if (pi.saleAttr && pi.saleAttr.multiLevelSaleAttribute && pi.saleAttr.multiLevelSaleAttribute.sku_list) {
                                for (var spm = 0; spm < pi.saleAttr.multiLevelSaleAttribute.sku_list.length; spm++) {
                                    var skuEntry = pi.saleAttr.multiLevelSaleAttribute.sku_list[spm];
                                    if (skuEntry.priceInfo && skuEntry.priceInfo.salePrice && skuEntry.sku_sale_attr && skuEntry.sku_sale_attr.length > 0) {
                                        var skuAttrs = [];
                                        for (var ska = 0; ska < skuEntry.sku_sale_attr.length; ska++) {
                                            skuAttrs.push(skuEntry.sku_sale_attr[ska].attr_value_name);
                                        }
                                        sheinSkuPriceMap.push({ attrs: skuAttrs, price: parseFloat(skuEntry.priceInfo.salePrice.amount) || 0 });
                                    }
                                }
                            }
                        } catch(e) {}

                        dShein.options = sheinOptions;
                        if (sheinOptions.length > 0) {
                            var sheinCombos = csvGetCombinations(sheinOptions);
                            for (var scc = 0; scc < sheinCombos.length; scc++) {
                                var csvSkuPrice = dShein.price;
                                // Match variant options against sku_list prices
                                for (var spi = 0; spi < sheinSkuPriceMap.length; spi++) {
                                    var spe = sheinSkuPriceMap[spi];
                                    var speMatch = true;
                                    for (var spa = 0; spa < spe.attrs.length; spa++) {
                                        if (sheinCombos[scc].indexOf(spe.attrs[spa]) === -1) { speMatch = false; break; }
                                    }
                                    if (speMatch && spe.price > 0) { csvSkuPrice = spe.price; break; }
                                }
                                dShein.variants.push({
                                    title: sheinCombos[scc].join(' / '),
                                    option1: sheinCombos[scc][0] || 'Default Title',
                                    option2: sheinCombos[scc][1] || null,
                                    option3: sheinCombos[scc][2] || null,
                                    sku: '', price: csvSkuPrice,
                                    compare_at_price: null, weight: '', barcode: ''
                                });
                            }
                        }
                        if (dShein.variants.length === 0) dShein.variants = _defaultVariant(dShein.price);

                        // Vendor
                        if (pi.storeInfo && pi.storeInfo.title) dShein.vendor = _str(pi.storeInfo.title);

                        // Description
                        if (pi.productDescriptionInfo && pi.productDescriptionInfo.productDetails) {
                            var descParts = [];
                            for (var sdp = 0; sdp < pi.productDescriptionInfo.productDetails.length; sdp++) {
                                var sDetail = pi.productDescriptionInfo.productDetails[sdp];
                                if (sDetail.attr_name && sDetail.attr_value) {
                                    descParts.push(sDetail.attr_name + ': ' + sDetail.attr_value);
                                }
                            }
                            if (descParts.length > 0) dShein.body_html = descParts.join('<br>');
                        }

                        if (dShein.title) { sendResponse({ success: true, data: dShein }); return; }
                    }
                }
            } catch(e) {}
        }

        // ── Pattern E: 1688 — read from localStorage (set by 1688_js_get.js) ──
        try {
            var raw1688 = localStorage.getItem('importify_1688_json');
            if (raw1688) {
                var obj1688 = JSON.parse(raw1688);
                if (obj1688 && obj1688.model) {
                    var d1688 = _skeleton();
                    var m = obj1688.model;

                    // Title
                    if (m.offerDetail && m.offerDetail.subject) d1688.title = _str(m.offerDetail.subject);

                    // Images from imageList (array of objects with fullPathImageURI)
                    if (m.offerDetail && m.offerDetail.imageList && m.offerDetail.imageList.length) {
                        for (var il = 0; il < m.offerDetail.imageList.length; il++) {
                            var imgObj = m.offerDetail.imageList[il];
                            var imgUrl = (imgObj && (imgObj.fullPathImageURI || imgObj.searchImageURI)) || '';
                            if (imgUrl) {
                                if (imgUrl.indexOf('//') === 0) imgUrl = 'https:' + imgUrl;
                                d1688.images.push({ src: imgUrl });
                            }
                        }
                    }
                    // Images fallback: offerDetail.images (older format, string array)
                    if (d1688.images.length === 0 && m.offerDetail && m.offerDetail.images && m.offerDetail.images.length) {
                        for (var ii = 0; ii < m.offerDetail.images.length; ii++) {
                            var imgStr = m.offerDetail.images[ii];
                            if (typeof imgStr === 'string') {
                                if (imgStr.indexOf('//') === 0) imgStr = 'https:' + imgStr;
                                d1688.images.push({ src: imgStr });
                            }
                        }
                    }

                    // Price from tradeModel (primary) or offerDetail.priceRange (fallback)
                    if (m.tradeModel && m.tradeModel.minPrice) {
                        d1688.price = parseFloat(m.tradeModel.minPrice) || 0;
                    } else if (m.tradeModel && m.tradeModel.priceDisplay) {
                        var priceDisp = String(m.tradeModel.priceDisplay);
                        d1688.price = parseFloat(priceDisp.indexOf('-') > -1 ? priceDisp.split('-')[0] : priceDisp) || 0;
                    } else if (m.offerDetail && m.offerDetail.priceRange) {
                        var priceStr = m.offerDetail.priceRange;
                        if (typeof priceStr === 'string' && priceStr.indexOf('-') > -1) {
                            d1688.price = parseFloat(priceStr.split('-')[0]) || 0;
                        } else {
                            d1688.price = parseFloat(priceStr) || 0;
                        }
                    }

                    // Variants from skuProps (with variant images — same as get1688OptionsNew)
                    var variantImageMap1688 = [];
                    if (m.offerDetail && m.offerDetail.skuProps && m.offerDetail.skuProps.length > 0) {
                        var skuP = m.offerDetail.skuProps;
                        for (var si = 0; si < skuP.length; si++) {
                            var opt1688 = { name: skuP[si].prop || ('Option ' + (si+1)), values: [] };
                            if (skuP[si].value && skuP[si].value.length) {
                                for (var vi = 0; vi < skuP[si].value.length; vi++) {
                                    var valObj1688 = skuP[si].value[vi];
                                    opt1688.values.push(valObj1688.name || '');
                                    // Extract variant image (same as get1688OptionsNew)
                                    if (valObj1688.imageUrl) {
                                        var vImg = valObj1688.imageUrl;
                                        if (typeof vImg === 'string' && vImg.indexOf('//') === 0) vImg = 'https:' + vImg;
                                        variantImageMap1688.push({ val: valObj1688.name, img: vImg });
                                        // Add variant image to product images if not already present
                                        var imgExists = false;
                                        for (var ei = 0; ei < d1688.images.length; ei++) {
                                            if (d1688.images[ei].src === vImg) { imgExists = true; break; }
                                        }
                                        if (!imgExists) d1688.images.push({ src: vImg });
                                    }
                                }
                            }
                            if (opt1688.values.length > 0) d1688.options.push(opt1688);
                        }
                    }

                    // Also try product.sku.skuAttrs (newer 1688 data structure)
                    if (d1688.options.length === 0 && obj1688.product && obj1688.product.sku && obj1688.product.sku.skuAttrs && obj1688.product.sku.skuAttrs.length > 0) {
                        var skuAttrs = obj1688.product.sku.skuAttrs;
                        for (var ai = 0; ai < skuAttrs.length; ai++) {
                            var attrOpt = { name: skuAttrs[ai].name || ('Option ' + (ai+1)), values: [] };
                            if (skuAttrs[ai].values && skuAttrs[ai].values.length) {
                                for (var av = 0; av < skuAttrs[ai].values.length; av++) {
                                    var attrVal = skuAttrs[ai].values[av];
                                    attrOpt.values.push(attrVal.name || '');
                                    if (attrVal.originImage) {
                                        var oImg = attrVal.originImage.replace('jpg_250x250.','').replace('png_250x250.','');
                                        if (oImg.indexOf('//') === 0) oImg = 'https:' + oImg;
                                        variantImageMap1688.push({ val: attrVal.name, img: oImg });
                                        var oExists = false;
                                        for (var oi = 0; oi < d1688.images.length; oi++) {
                                            if (d1688.images[oi].src === oImg) { oExists = true; break; }
                                        }
                                        if (!oExists) d1688.images.push({ src: oImg });
                                    }
                                }
                            }
                            if (attrOpt.values.length > 0) d1688.options.push(attrOpt);
                        }
                    }

                    // Build per-variant price map from skuInfoMap (same as alibaba.js)
                    var skuPriceMap1688 = {};
                    if (obj1688.product && obj1688.product.sku && obj1688.product.sku.skuInfoMap) {
                        try {
                            var skuMap = obj1688.product.sku.skuInfoMap;
                            for (var skuKey in skuMap) {
                                if (skuMap.hasOwnProperty(skuKey)) {
                                    var skuVal = skuMap[skuKey];
                                    var vPrice = skuVal.promotionPrice || skuVal.price;
                                    if (!vPrice && obj1688.product.sku.skuSample && obj1688.product.sku.skuSample.length) {
                                        for (var ss = 0; ss < obj1688.product.sku.skuSample.length; ss++) {
                                            if (obj1688.product.sku.skuSample[ss].id == skuVal.id) {
                                                vPrice = obj1688.product.sku.skuSample[ss].price;
                                                break;
                                            }
                                        }
                                    }
                                    if (vPrice) skuPriceMap1688[skuKey] = parseFloat(vPrice) || 0;
                                }
                            }
                        } catch(e) {}
                    }

                    // Generate variant combinations
                    if (d1688.options.length > 0) {
                        var combos1688 = csvGetCombinations(d1688.options);
                        for (var ci = 0; ci < combos1688.length; ci++) {
                            var vPrice1688 = d1688.price;
                            // Try to find per-variant price from skuPriceMap (keys are like "0:1;1:0")
                            // We can't easily reconstruct the composite key, so just use global price
                            d1688.variants.push({ title: combos1688[ci].join(' / '), option1: combos1688[ci][0]||'Default Title', option2: combos1688[ci][1]||null, option3: combos1688[ci][2]||null, sku:'', price: vPrice1688, compare_at_price:null, weight:'', barcode:'' });
                        }
                    }
                    if (d1688.variants.length === 0) d1688.variants = _defaultVariant(d1688.price);

                    // Description (from extended description in localStorage)
                    var ext1688 = localStorage.getItem('importify_1688_ext_desc');
                    if (ext1688) d1688.body_html = ext1688;

                    // Vendor from sellerModel (primary) or supplier (fallback)
                    if (m.sellerModel && (m.sellerModel.companyName || m.sellerModel.loginId)) {
                        d1688.vendor = _str(m.sellerModel.companyName || m.sellerModel.loginId || '');
                    } else if (obj1688.supplier && obj1688.supplier.shopName) {
                        d1688.vendor = _str(obj1688.supplier.shopName);
                    }

                    if (d1688.title) { sendResponse({ success: true, data: d1688 }); return; }
                }
            }
        } catch(e) {}

        // 1688 DOM fallback removed — JSON-only extraction via Pattern E

        // ── Pattern D3: Walmart — read from #__NEXT_DATA__ embedded JSON ──
        if (window.location.href.indexOf('walmart.') > -1) {
            try {
                var wmNextEl = document.getElementById('__NEXT_DATA__');
                if (wmNextEl) {
                    var wmJson = JSON.parse(wmNextEl.textContent);
                    var wmProd = wmJson && wmJson.props && wmJson.props.pageProps && wmJson.props.pageProps.initialData &&
                                 wmJson.props.pageProps.initialData.data && wmJson.props.pageProps.initialData.data.product;
                    if (wmProd) {
                        var dWm = _skeleton();

                        // Title
                        dWm.title = _str(wmProd.name || '');
                        if (!dWm.title) dWm.title = _str($("h1[itemprop='name']").text() || $('h1[data-automation="product-title"]').text());

                        // Price
                        if (wmProd.priceInfo) {
                            if (wmProd.priceInfo.currentPrice) dWm.price = parseFloat(wmProd.priceInfo.currentPrice.price) || 0;
                            if (!dWm.price && wmProd.priceInfo.wasPrice) dWm.price = parseFloat(wmProd.priceInfo.wasPrice.price) || 0;
                        }
                        if (!dWm.price) dWm.price = parseFloat($('meta[property="product:price:amount"]').attr('content')) || 0;

                        // Images from imageInfo.allImages
                        if (wmProd.imageInfo && wmProd.imageInfo.allImages) {
                            for (var wii = 0; wii < wmProd.imageInfo.allImages.length; wii++) {
                                var wmImgUrl = wmProd.imageInfo.allImages[wii].url;
                                if (wmImgUrl) dWm.images.push({ src: wmImgUrl });
                            }
                        }
                        if (dWm.images.length === 0 && wmProd.imageMap) {
                            for (var wmImgKey in wmProd.imageMap) {
                                if (wmProd.imageMap.hasOwnProperty(wmImgKey) && wmProd.imageMap[wmImgKey].url) {
                                    dWm.images.push({ src: wmProd.imageMap[wmImgKey].url });
                                }
                            }
                        }

                        // Variants from variantCriteria
                        if (wmProd.variantCriteria && wmProd.variantCriteria.length > 0) {
                            for (var wvi = 0; wvi < wmProd.variantCriteria.length; wvi++) {
                                var wmOpt = { name: wmProd.variantCriteria[wvi].name || ('Option ' + (wvi + 1)), values: [] };
                                if (wmProd.variantCriteria[wvi].variantList) {
                                    for (var wvl = 0; wvl < wmProd.variantCriteria[wvi].variantList.length; wvl++) {
                                        var wmVName = wmProd.variantCriteria[wvi].variantList[wvl].name || '';
                                        if (wmVName.indexOf('|') > -1) wmVName = wmVName.replace(/\s*\|\s*/g, ' / ');
                                        wmOpt.values.push(wmVName);
                                    }
                                }
                                if (wmOpt.values.length > 0) dWm.options.push(wmOpt);
                            }
                        }

                        if (dWm.options.length > 0) {
                            var wmCombos = csvGetCombinations(dWm.options);
                            for (var wci = 0; wci < wmCombos.length; wci++) {
                                dWm.variants.push({
                                    title: wmCombos[wci].join(' / '), option1: wmCombos[wci][0] || 'Default Title',
                                    option2: wmCombos[wci][1] || null, option3: wmCombos[wci][2] || null,
                                    sku: '', price: dWm.price, compare_at_price: null, weight: '', barcode: ''
                                });
                            }
                        }
                        if (dWm.variants.length === 0) dWm.variants = _defaultVariant(dWm.price);

                        // Vendor
                        if (wmProd.brand) dWm.vendor = _str(wmProd.brand);

                        // Description
                        if (wmProd.shortDescription) dWm.body_html = wmProd.shortDescription;
                        else if (wmProd.detailedDescription) dWm.body_html = wmProd.detailedDescription;

                        if (dWm.title) { sendResponse({ success: true, data: dWm }); return; }
                    }
                }
            } catch(e) {}
        }

        // ── Pattern D4: Etsy — read from #rawContextData or Etsy.Context script ──
        if (window.location.href.indexOf('etsy.com') > -1) {
            try {
                var etsyRaw = '';
                var etsyRawEl = document.getElementById('rawContextData');
                if (etsyRawEl) etsyRaw = etsyRawEl.textContent.trim();
                if (!etsyRaw) {
                    $('script').each(function() {
                        var txt = $(this).text();
                        if (txt.indexOf('Etsy.Context=') > -1 && txt.indexOf('"is_mobile":') > 0) {
                            var sp = txt.indexOf('Etsy.Context=') + 13;
                            etsyRaw = txt.substring(sp, txt.length - 1);
                            if (etsyRaw.indexOf('\\"') > -1) etsyRaw = etsyRaw.replaceAll('\\"', '"');
                            return false;
                        }
                    });
                }

                var dEtsy = _skeleton();
                var etsyJson = null;
                if (etsyRaw) { try { etsyJson = JSON.parse(etsyRaw); } catch(e) {} }

                // Title — ld+json first, then DOM fallbacks
                var etsyLdProduct = null;
                try {
                    $('script[type="application/ld+json"]').each(function() {
                        try {
                            var ld = JSON.parse($(this).text());
                            if (ld && ld['@type'] === 'Product') { etsyLdProduct = ld; return false; }
                        } catch(e) {}
                    });
                } catch(e) {}
                if (etsyLdProduct && etsyLdProduct.name) dEtsy.title = _str(etsyLdProduct.name);
                if (!dEtsy.title) dEtsy.title = _str($('h1').first().text());
                if (!dEtsy.title) dEtsy.title = _str($('meta[property="og:title"]').attr('content') || '');

                // Price
                var etsyPrStr = $("div[data-buy-box-region='price'] div[data-selector='price-only'] p").first().text().trim().replace('Price:', '').trim();
                if (!etsyPrStr) etsyPrStr = $("div[data-buy-box-region='price'] .wt-text-title-03").text().trim();
                if (!etsyPrStr) etsyPrStr = $("div[data-buy-box-region='price'] p").first().text().trim().replace('Price:', '').trim();
                if (!etsyPrStr) etsyPrStr = $('meta[property="product:price:amount"]').attr('content') || '';
                if (!etsyPrStr) etsyPrStr = $('meta[property="etsymarketplace:price_value"]').attr('content') || '';
                if (etsyPrStr) {
                    if (typeof importifyReplaceCurrency === 'function') etsyPrStr = importifyReplaceCurrency(etsyPrStr);
                    if (typeof importifyToFloat === 'function') dEtsy.price = importifyToFloat(etsyPrStr);
                    else dEtsy.price = parseFloat(etsyPrStr) || 0;
                }

                // Images
                $("div[data-component='listing-page-image-carousel'] .carousel-pane img").each(function() {
                    var esImg = $(this).attr('data-src-zoom-image') || $(this).prop('src');
                    if (esImg) dEtsy.images.push({ src: esImg });
                });
                if (dEtsy.images.length === 0) {
                    $(".listing-page__carousel .carousel .carousel-pane img").each(function() {
                        if ($(this).prop('src')) dEtsy.images.push({ src: $(this).prop('src') });
                    });
                }
                if (dEtsy.images.length === 0) {
                    var esOgImg = $('meta[property="og:image"]').attr('content');
                    if (esOgImg) dEtsy.images.push({ src: esOgImg });
                }

                // Variants from JSON
                if (etsyJson && etsyJson.data && etsyJson.data.buyBoxAppData &&
                    etsyJson.data.buyBoxAppData.variations && etsyJson.data.buyBoxAppData.variations.apiResourcePublicUISelects) {
                    var etsySelects = etsyJson.data.buyBoxAppData.variations.apiResourcePublicUISelects;
                    for (var evi = 0; evi < etsySelects.length; evi++) {
                        var esOpt = { name: etsySelects[evi].label || ('Option ' + (evi + 1)), values: [] };
                        if (etsySelects[evi].options) {
                            for (var evo = 0; evo < etsySelects[evi].options.length; evo++) {
                                var esVal = (etsySelects[evi].options[evo].display_value || '').replace(/\|/g, '-');
                                if (esVal) esOpt.values.push(esVal);
                            }
                        }
                        if (esOpt.values.length > 0) dEtsy.options.push(esOpt);
                    }
                }
                // Fallback: DOM selectors for variants
                if (dEtsy.options.length === 0) {
                    $("#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation, #variations div[data-buy-box-region='variation']").each(function() {
                        var esOptName = $(this).find('.wt-text-caption').text().trim() || $(this).find('label.wt-label').text().trim();
                        if (!esOptName) return;
                        var esOpt2 = { name: esOptName, values: [] };
                        $(this).find('select option').each(function() {
                            if ($(this).val()) {
                                var optTxt = $(this).text().trim().split('(')[0].trim().replace(/\|/g, '-');
                                if (optTxt) esOpt2.values.push(optTxt);
                            }
                        });
                        if (esOpt2.values.length > 0) dEtsy.options.push(esOpt2);
                    });
                }

                if (dEtsy.options.length > 0) {
                    var etsyCombos = csvGetCombinations(dEtsy.options);
                    for (var eci = 0; eci < etsyCombos.length; eci++) {
                        dEtsy.variants.push({
                            title: etsyCombos[eci].join(' / '), option1: etsyCombos[eci][0] || 'Default Title',
                            option2: etsyCombos[eci][1] || null, option3: etsyCombos[eci][2] || null,
                            sku: '', price: dEtsy.price, compare_at_price: null, weight: '', barcode: ''
                        });
                    }
                }
                if (dEtsy.variants.length === 0) dEtsy.variants = _defaultVariant(dEtsy.price);

                // Vendor — ld+json brand first, then DOM fallbacks
                var etsyVendor = '';
                try {
                    if (etsyLdProduct && etsyLdProduct.brand && etsyLdProduct.brand.name) {
                        etsyVendor = etsyLdProduct.brand.name;
                    }
                } catch(e) {}
                if (!etsyVendor) etsyVendor = $('a[href*="/shop/"]').first().text().trim();
                dEtsy.vendor = _str(etsyVendor);

                if (dEtsy.title) { sendResponse({ success: true, data: dEtsy }); return; }
            } catch(e) {}
        }

        // ── Pattern D5: Alibaba — read window.detailData from inline script ──
        if (window.location.href.indexOf('alibaba.com') > -1 && window.location.href.indexOf('1688') === -1) {
            try {
                var aliDetailRaw = '';
                $('script').each(function() {
                    var txt = $(this).text();
                    if (txt.indexOf('window.detailData') > -1 && txt.indexOf('window.detailData.scVersion') > -1) {
                        var sp = txt.indexOf('window.detailData');
                        sp = txt.indexOf('=', sp) + 1;
                        var ep = txt.indexOf('window.detailData.scVersion');
                        if (sp > 0 && ep > sp) {
                            aliDetailRaw = txt.substring(sp, ep).trim();
                            if (aliDetailRaw.charAt(aliDetailRaw.length - 1) === ';') aliDetailRaw = aliDetailRaw.slice(0, -1);
                        }
                        return false;
                    }
                });

                if (aliDetailRaw) {
                    var aliDetailObj = JSON.parse(aliDetailRaw);
                    var aliGP = aliDetailObj && aliDetailObj.globalData && aliDetailObj.globalData.product;
                    if (aliGP) {
                        var dAlb = _skeleton();

                        // Title
                        dAlb.title = _str(aliGP.subject || '');
                        if (!dAlb.title) dAlb.title = _str($('.title .title-text').text() || $('h1.module-pdp-title').text() ||
                            $('.main-screen .product-title h1').text());

                        // Price
                        if (aliGP.price) {
                            if (aliGP.price.productLadderPrices && aliGP.price.productLadderPrices.length > 0) {
                                dAlb.price = parseFloat(aliGP.price.productLadderPrices[0].promotionPrice || aliGP.price.productLadderPrices[0].price) || 0;
                            }
                            if (!dAlb.price && aliGP.price.productRangePrices) dAlb.price = parseFloat(aliGP.price.productRangePrices.priceRangeLow) || 0;
                            if (!dAlb.price && aliGP.price.fixedPrice) dAlb.price = parseFloat(aliGP.price.fixedPrice) || 0;
                        }

                        // Images from mediaItems
                        if (aliGP.mediaItems && aliGP.mediaItems.length > 0) {
                            for (var ami = 0; ami < aliGP.mediaItems.length; ami++) {
                                if (aliGP.mediaItems[ami].imageUrl) {
                                    var albIU = aliGP.mediaItems[ami].imageUrl.big || aliGP.mediaItems[ami].imageUrl;
                                    if (typeof albIU === 'string') {
                                        albIU = albIU.replace('_250x250.', '.').replace('_120x120.', '.');
                                        if (albIU.indexOf('//') === 0) albIU = 'https:' + albIU;
                                        dAlb.images.push({ src: albIU });
                                    }
                                }
                            }
                        }

                        // Variants from sku.skuAttrs
                        if (aliGP.sku && aliGP.sku.skuAttrs && aliGP.sku.skuAttrs.length > 0) {
                            for (var aai = 0; aai < aliGP.sku.skuAttrs.length; aai++) {
                                var albSA = aliGP.sku.skuAttrs[aai];
                                var albOpt = { name: albSA.name || ('Option ' + (aai + 1)), values: [] };
                                if (albSA.values && albSA.values.length > 0) {
                                    for (var aavi = 0; aavi < albSA.values.length; aavi++) {
                                        albOpt.values.push(albSA.values[aavi].name || '');
                                        if (albSA.values[aavi].originImage) {
                                            var albVI = albSA.values[aavi].originImage.replace('_250x250.', '.').replace('_png_250x250.', '.');
                                            if (albVI.indexOf('//') === 0) albVI = 'https:' + albVI;
                                            var albVE = false;
                                            for (var aei = 0; aei < dAlb.images.length; aei++) { if (dAlb.images[aei].src === albVI) { albVE = true; break; } }
                                            if (!albVE) dAlb.images.push({ src: albVI });
                                        }
                                    }
                                }
                                if (albOpt.values.length > 0) dAlb.options.push(albOpt);
                            }
                        }

                        if (dAlb.options.length > 0) {
                            var albCombos = csvGetCombinations(dAlb.options);
                            for (var aci = 0; aci < albCombos.length; aci++) {
                                dAlb.variants.push({
                                    title: albCombos[aci].join(' / '), option1: albCombos[aci][0] || 'Default Title',
                                    option2: albCombos[aci][1] || null, option3: albCombos[aci][2] || null,
                                    sku: '', price: dAlb.price, compare_at_price: null, weight: '', barcode: ''
                                });
                            }
                        }
                        if (dAlb.variants.length === 0) dAlb.variants = _defaultVariant(dAlb.price);

                        // Description
                        if (aliGP.productBasicProperties && aliGP.productBasicProperties.length > 0) {
                            var albDP = [];
                            for (var adi = 0; adi < aliGP.productBasicProperties.length; adi++) {
                                var abp = aliGP.productBasicProperties[adi];
                                if (abp.attrName && abp.attrValue) albDP.push(abp.attrName + ': ' + abp.attrValue);
                            }
                            if (albDP.length > 0) dAlb.body_html = '<ul><li>' + albDP.join('</li><li>') + '</li></ul>';
                        }

                        if (aliGP.productId) dAlb.sku = String(aliGP.productId);

                        if (dAlb.title) { sendResponse({ success: true, data: dAlb }); return; }
                    }
                }
            } catch(e) {}
        }

        // ── Pattern D6: DHgate — read window.__DATAINFO from head script + DOM ──
        if (window.location.href.indexOf('dhgate.com') > -1) {
            try {
                var dhgRaw = '';
                $('head script, script').each(function() {
                    var txt = $(this).text();
                    if (txt.indexOf('window.__DATAINFO') > -1) {
                        var sp = txt.indexOf('window.__DATAINFO');
                        sp = txt.indexOf('{', sp);
                        if (sp > -1) {
                            var ep = txt.indexOf('\n// ', sp);
                            if (ep === -1) ep = txt.indexOf(';\n', sp);
                            if (ep === -1) ep = txt.length;
                            dhgRaw = txt.substring(sp, ep).trim();
                            if (dhgRaw.charAt(dhgRaw.length - 1) === ';') dhgRaw = dhgRaw.slice(0, -1);
                        }
                        return false;
                    }
                });

                var dDhg = _skeleton();
                if (dhgRaw) {
                    try {
                        var dhgJson = JSON.parse(dhgRaw);
                        if (dhgJson && dhgJson.data && dhgJson.data.prodPrice) {
                            if (dhgJson.data.prodPrice.itemWholesaleRangeVos && dhgJson.data.prodPrice.itemWholesaleRangeVos.length > 0) {
                                var dhgPr = dhgJson.data.prodPrice.itemWholesaleRangeVos[0];
                                dDhg.price = parseFloat(dhgPr.taxPromDiscountPrice || dhgPr.taxOriginalPrice) || 0;
                            }
                            if (!dDhg.price && dhgJson.data.prodPrice.firstPrice) dDhg.price = parseFloat(dhgJson.data.prodPrice.firstPrice) || 0;
                        }
                    } catch(e) {}
                }

                // Title from DOM
                dDhg.title = _str($('.key-info .fn').text() || $("div[data-section='SectionProductTitle'] h1").text() ||
                    $("div[class*='productInfo_productInfo'] h1").text() || $('.key-info .hinfo h1').text());
                if (!dDhg.title) dDhg.title = _str($('meta[property="og:title"]').attr('content') || '');

                if (!dDhg.price) dDhg.price = parseFloat($('meta[property="product:price:amount"]').attr('content')) || 0;

                // Images from DOM
                if ($("div[class*='productImages'] div[class*='productImages_item'] img").length > 0) {
                    $("div[class*='productImages'] div[class*='productImages_item'] img").each(function() {
                        var dhgImg = ($(this).prop('src') || '').replace('m/100x100', 'm/0x0');
                        if (dhgImg) dDhg.images.push({ src: dhgImg });
                    });
                } else if ($("ul[spm-c='imagelist'] li img").length > 0) {
                    $("ul[spm-c='imagelist'] li img").each(function() {
                        var dhgImg = ($(this).prop('src') || '').replace('100x100', '0x0');
                        if (dhgImg) dDhg.images.push({ src: dhgImg });
                    });
                } else if ($('#bimgDetails img, #firstBImage img').length > 0) {
                    $('#bimgDetails img, #firstBImage img').each(function() {
                        var dhgImg = ($(this).prop('src') || '').replace('webp/m/', '');
                        if (dhgImg) dDhg.images.push({ src: dhgImg });
                    });
                } else if ($('#simgList li img, #simgListH li img, #simgListW li img').length > 0) {
                    $('#simgList li img, #simgListH li img, #simgListW li img').each(function() {
                        if ($(this).prop('src')) dDhg.images.push({ src: $(this).prop('src') });
                    });
                }
                if (dDhg.images.length === 0) {
                    var dhgOgImg = $('meta[property="og:image"]').attr('content');
                    if (dhgOgImg) dDhg.images.push({ src: dhgOgImg });
                }

                // Variants from DOM — new React layout
                if ($("div[spm-c='sku']").length > 0) {
                    $("div[spm-c='sku']").children().each(function() {
                        var dhgON = $(this).find("p[class*='_skuCurrent'] span").text().trim().replace(':', '').trim();
                        if (!dhgON) dhgON = $(this).find('p span').first().text().trim().replace(':', '').trim();
                        if (!dhgON) return;
                        var dhgOpt = { name: dhgON, values: [] };
                        $(this).find("div[class*='skuImageType_imageTypeItem'], div[class*='skuTextType_textItem']").each(function() {
                            var vN = $(this).attr('spm-index') || $(this).text().trim();
                            if (vN && dhgOpt.values.indexOf(vN) === -1) dhgOpt.values.push(vN);
                        });
                        if (dhgOpt.values.length > 0) dDhg.options.push(dhgOpt);
                    });
                }
                // Classic DOM: ul[id*=listBuy_]
                if (dDhg.options.length === 0 && $("ul[id*='listBuy_']").length > 0) {
                    $("ul[id*='listBuy_']").each(function() {
                        var dhgAid = $(this).attr('attrid') || '';
                        var dhgON2 = dhgAid ? ($('#' + dhgAid).text().trim() || 'Option') : 'Option';
                        var dhgOpt2 = { name: dhgON2, values: [] };
                        $(this).find('li[title]').each(function() { dhgOpt2.values.push($(this).attr('title')); });
                        if (dhgOpt2.values.length > 0) dDhg.options.push(dhgOpt2);
                    });
                }
                // j-sku-options fallback
                if (dDhg.options.length === 0 && $('.key-info-line .j-options.j-sku-options').length > 0) {
                    $('.key-info-line .j-options.j-sku-options').each(function(ki) {
                        var dhgON3 = $('.key-info-lt').eq(ki).text().trim() || ('Option ' + (ki + 1));
                        var dhgOpt3 = { name: dhgON3, values: [] };
                        $(this).find('ul li').each(function() {
                            var vN = $(this).attr('title') || $(this).find('img').attr('title') || $(this).attr('data-attrvalname') || '';
                            if (vN) dhgOpt3.values.push(vN);
                        });
                        if (dhgOpt3.values.length > 0) dDhg.options.push(dhgOpt3);
                    });
                }

                if (dDhg.options.length > 0) {
                    var dhgCombos = csvGetCombinations(dDhg.options);
                    for (var dci = 0; dci < dhgCombos.length; dci++) {
                        dDhg.variants.push({
                            title: dhgCombos[dci].join(' / '), option1: dhgCombos[dci][0] || 'Default Title',
                            option2: dhgCombos[dci][1] || null, option3: dhgCombos[dci][2] || null,
                            sku: '', price: dDhg.price, compare_at_price: null, weight: '', barcode: ''
                        });
                    }
                }
                if (dDhg.variants.length === 0) dDhg.variants = _defaultVariant(dDhg.price);

                // Vendor
                dDhg.vendor = _str($('.seller-information .selle-name a').text() || $("a[class*='storeNavagation_storeName']").text() || $('.byseller a').text());

                // Description
                var dhgDP = [];
                $("section[data-section='SectionProductSpecifications'] ul li, #cur-contont-desc .div-specifications ul li").each(function() {
                    var dt = $(this).find('strong').text().trim();
                    var dd = $(this).find('.des-wrap').text().trim() || $(this).text().trim().replace(dt, '').trim();
                    if (dt) dhgDP.push(dt + ': ' + dd); else if (dd) dhgDP.push(dd);
                });
                if (dhgDP.length === 0) {
                    $("div[class*='prodSpecifications_prodSpecifications'] ul li").each(function() {
                        var dt = $(this).find('span').first().text().trim();
                        var dd = $(this).find('div').last().text().trim();
                        if (dt && dd) dhgDP.push(dt + ': ' + dd);
                    });
                }
                if (dhgDP.length > 0) dDhg.body_html = dhgDP.join('<br>');

                if (dDhg.title) { sendResponse({ success: true, data: dDhg }); return; }
            } catch(e) {}
        }

        // ── Pattern D7: Banggood — DOM-based extraction ──
        if (window.location.href.indexOf('banggood.com') > -1) {
            try {
                var dBg = _skeleton();

                // Title
                dBg.title = _str($('.title_strong').text() || $('.pro_right h1').text() ||
                    $('h1.product-title .product-title-text').attr('data-text') || '');
                if (!dBg.title) dBg.title = _str($('meta[property="og:title"]').attr('content') || '');

                // Price
                var bgPS = $('.now').first().text().trim().split('  ')[0] ||
                    $('.pro_price b').text().trim() || $('.item_now_price').text().trim() ||
                    $('meta[itemprop="price"]').attr('content') || $('.main-price').text().trim() || '';
                if (bgPS) {
                    if (typeof importifyReplaceCurrency === 'function') bgPS = importifyReplaceCurrency(bgPS);
                    if (typeof importifyToFloat === 'function') dBg.price = importifyToFloat(bgPS);
                    else dBg.price = parseFloat(bgPS) || 0;
                }

                // Images
                if ($('.good_photo_min ul li a').length > 0) {
                    $('.good_photo_min ul li a').each(function() {
                        var bgI = $(this).attr('big') || '';
                        if (bgI) dBg.images.push({ src: bgI.split('._')[0] });
                    });
                } else if ($('.thumbnail-box ul li').length > 0) {
                    $('.thumbnail-box ul li').each(function() {
                        var bgI = $(this).attr('data-large') || '';
                        if (bgI) dBg.images.push({ src: bgI });
                    });
                } else if ($('.product-image .imgList-slide ul li').length > 0) {
                    $('.product-image .imgList-slide ul li').each(function() {
                        var bgI = $(this).attr('data-large') || '';
                        if (bgI) dBg.images.push({ src: bgI });
                    });
                }
                if (dBg.images.length === 0) {
                    var bgOgI = $('meta[property="og:image"]').attr('content');
                    if (bgOgI) dBg.images.push({ src: bgOgI });
                }

                // Variants
                if ($('.good_main .item_box.attr').length > 0) {
                    $('.good_main .item_box.attr').each(function() {
                        var bgON = $(this).find('.item_name').text().trim().replace(':', '').trim();
                        if (!bgON) return;
                        var bgOpt = { name: bgON, values: [] };
                        $(this).find('a[title]').each(function() { bgOpt.values.push($(this).attr('title')); });
                        if (bgOpt.values.length > 0) dBg.options.push(bgOpt);
                    });
                } else if ($('.product-poa .product-block').length > 0) {
                    $('.product-poa .product-block').each(function() {
                        var bgON = $(this).find('.block-title').attr('data-text') || $(this).find('.block-title').text().trim();
                        if (!bgON) return;
                        var bgOpt = { name: bgON.replace(':', '').trim(), values: [] };
                        $(this).find('.imgtag[title]').each(function() { bgOpt.values.push($(this).attr('title')); });
                        $(this).find('.block-cnt a[title]').each(function() { bgOpt.values.push($(this).attr('title')); });
                        if (bgOpt.values.length > 0) dBg.options.push(bgOpt);
                    });
                } else {
                    if ($('.item_color_box').length > 0) {
                        var bgCOpt = { name: $('.item_color_box').attr('data-text') || 'Color', values: [] };
                        $('.item_color_box li[title]').each(function() { bgCOpt.values.push($(this).attr('title')); });
                        if (bgCOpt.values.length > 0) dBg.options.push(bgCOpt);
                    }
                    if ($('.item_size_box').length > 0) {
                        var bgSOpt = { name: $('.item_size_box').attr('data-text') || 'Size', values: [] };
                        $('.item_size_box .listSize a').each(function() { bgSOpt.values.push($(this).text().trim()); });
                        if (bgSOpt.values.length > 0) dBg.options.push(bgSOpt);
                    }
                }

                if (dBg.options.length > 0) {
                    var bgCombos = csvGetCombinations(dBg.options);
                    for (var bci = 0; bci < bgCombos.length; bci++) {
                        dBg.variants.push({
                            title: bgCombos[bci].join(' / '), option1: bgCombos[bci][0] || 'Default Title',
                            option2: bgCombos[bci][1] || null, option3: bgCombos[bci][2] || null,
                            sku: '', price: dBg.price, compare_at_price: null, weight: '', barcode: ''
                        });
                    }
                }
                if (dBg.variants.length === 0) dBg.variants = _defaultVariant(dBg.price);

                dBg.vendor = _str($('.brand_info a').text() || $('meta[property="og:brand"]').attr('content') || $('span[itemprop="brand"]').text() || '') || 'Banggood';
                var bgDP = [];
                $('.tab-cnt-detail .tab-cnt-specification ul li, .tab-cnt-detail .tab-cnt-description ul li').each(function() { bgDP.push($(this).text().trim()); });
                if (bgDP.length > 0) dBg.body_html = bgDP.join('<br>');

                if (dBg.title) { sendResponse({ success: true, data: dBg }); return; }
            } catch(e) {}
        }

        // ── Pattern D8: Costco — DOM + data-testid + JSON-LD ──
        if (window.location.href.indexOf('costco.') > -1) {
            try {
                var dCos = _skeleton();

                // Title
                dCos.title = _str($("div[data-testid='Text_brand-name']").text() ||
                    $("h1[itemprop='name']").text() || $('h1.product-name').text());
                if (!dCos.title) dCos.title = _str($('meta[property="og:title"]').attr('content') || '');

                // Price
                var cosPE = $("span[data-testid='Text_single-price-whole-value']");
                if (cosPE.length > 0) {
                    var cosPS = cosPE.parent().text().trim();
                    if (typeof importifyReplaceCurrency === 'function') cosPS = importifyReplaceCurrency(cosPS);
                    if (typeof importifyToFloat === 'function') dCos.price = importifyToFloat(cosPS);
                    else dCos.price = parseFloat(cosPS) || 0;
                }
                if (!dCos.price) dCos.price = parseFloat($('meta[property="product:price:amount"]').attr('content')) || 0;
                if (!dCos.price) {
                    var cosAP = ($('.your-price .value').text() || $('.product-price-amount').text() || '').replace(/[$£€]/g, '').trim();
                    if (cosAP) dCos.price = parseFloat(cosAP) || 0;
                }

                // Images
                $("button[data-testid='image-gallery-thumbnail'] img, button[data-testid='media-container'] img").each(function() {
                    var cosImg = ($(this).prop('src') || '').split('?')[0];
                    if (cosImg) dCos.images.push({ src: cosImg });
                });
                if (dCos.images.length === 0) {
                    $(".product-gallery .image-gallery .gallery-image img").each(function() {
                        var cosImg = $(this).attr('data-zoom-image') || $(this).attr('data-src') || $(this).prop('src') || '';
                        if (cosImg) {
                            if (cosImg.indexOf('/') === 0) cosImg = 'https://www.costco.com' + cosImg;
                            dCos.images.push({ src: cosImg });
                        }
                    });
                }
                if (dCos.images.length === 0) {
                    var cosOgI = $('meta[property="og:image"]').attr('content');
                    if (cosOgI) dCos.images.push({ src: cosOgI });
                }

                // Variants — new React layout
                $("div[data-testid='variants-accordion-textVariant'] fieldset, div[data-testid='variants-accordion-colorSwatch'] fieldset").each(function() {
                    var cosH2 = $(this).find('h2');
                    var cosON = cosH2.clone().children('span').remove().end().text().trim() || 'Option';
                    var cosOpt = { name: cosON, values: [] };
                    $(this).find('button[aria-label]').each(function() {
                        var vN = $(this).attr('aria-label');
                        if (vN) cosOpt.values.push(vN);
                    });
                    if (cosOpt.values.length > 0) dCos.options.push(cosOpt);
                });
                if (dCos.options.length === 0) {
                    $('.product-variants-options .variant-section').each(function() {
                        var cosOpt2 = { name: 'Option', values: [] };
                        $(this).find('select option:not(:disabled)').each(function() {
                            var vN = $(this).text().trim();
                            if (vN && vN !== 'Select') cosOpt2.values.push(vN);
                        });
                        if (cosOpt2.values.length > 0) dCos.options.push(cosOpt2);
                    });
                }

                if (dCos.options.length > 0) {
                    var cosCombos = csvGetCombinations(dCos.options);
                    for (var cci = 0; cci < cosCombos.length; cci++) {
                        dCos.variants.push({
                            title: cosCombos[cci].join(' / '), option1: cosCombos[cci][0] || 'Default Title',
                            option2: cosCombos[cci][1] || null, option3: cosCombos[cci][2] || null,
                            sku: '', price: dCos.price, compare_at_price: null, weight: '', barcode: ''
                        });
                    }
                }
                if (dCos.variants.length === 0) dCos.variants = _defaultVariant(dCos.price);

                // SKU from JSON-LD
                $('script[type="application/ld+json"]').each(function() {
                    try { var ld = JSON.parse($(this).text()); if (ld['@type'] === 'Product' && ld.sku) dCos.sku = String(ld.sku); } catch(e) {}
                });

                dCos.vendor = 'Costco';
                var cosDP = [];
                $("div[data-testid='Accordion_product_details'] ul li, div[data-testid='features-list'] li").each(function() { cosDP.push($(this).text().trim()); });
                if (cosDP.length > 0) dCos.body_html = cosDP.join('<br>');

                if (dCos.title) { sendResponse({ success: true, data: dCos }); return; }
            } catch(e) {}
        }

        // ── Pattern D9: Tmall / Taobao — JSON from localStorage (set by taobao_js_get.js) ──
        if (window.location.href.indexOf('tmall.com') > -1 || window.location.href.indexOf('taobao.com') > -1) {
            try {
                var rawTaobao = localStorage.getItem('importify_taobao_json');
                if (rawTaobao && rawTaobao !== 'undefined') {
                    var tbRes = JSON.parse(rawTaobao);
                    if (tbRes && tbRes.item && tbRes.item.title) {
                        var dTm = _skeleton();

                        // Title
                        dTm.title = _str(tbRes.item.title);

                        // Images
                        if (tbRes.item.images && tbRes.item.images.length) {
                            for (var tbi = 0; tbi < tbRes.item.images.length; tbi++) {
                                var tbImg = tbRes.item.images[tbi];
                                if (typeof tbImg === 'string' && tbImg) {
                                    if (tbImg.indexOf('//') === 0) tbImg = 'https:' + tbImg;
                                    dTm.images.push({ src: tbImg });
                                }
                            }
                        }

                        // Price
                        try {
                            if (tbRes.componentsVO && tbRes.componentsVO.priceVO &&
                                tbRes.componentsVO.priceVO.price && tbRes.componentsVO.priceVO.price.priceText) {
                                var tbPS = String(tbRes.componentsVO.priceVO.price.priceText);
                                tbPS = tbPS.replace(/[¥￥₩₹£€$CDN]/g, '').trim();
                                dTm.price = parseFloat(tbPS.indexOf('-') > -1 ? tbPS.split('-')[0] : tbPS) || 0;
                            }
                        } catch(e) {}

                        // Vendor
                        try {
                            if (tbRes.seller && tbRes.seller.shopName) dTm.vendor = _str(tbRes.seller.shopName);
                            else if (tbRes.seller && tbRes.seller.sellerNick) dTm.vendor = _str(tbRes.seller.sellerNick);
                        } catch(e) {}

                        // Variants from skuBase.props
                        try {
                            if (tbRes.skuBase && tbRes.skuBase.props && tbRes.skuBase.props.length > 0) {
                                var tbProps = tbRes.skuBase.props;
                                for (var tbp = 0; tbp < tbProps.length; tbp++) {
                                    var tbProp = tbProps[tbp];
                                    var tbOpt = { name: tbProp.name || ('Option ' + (tbp + 1)), values: [] };
                                    if (tbProp.values && tbProp.values.length) {
                                        for (var tbv = 0; tbv < tbProp.values.length; tbv++) {
                                            tbOpt.values.push(tbProp.values[tbv].name || '');
                                        }
                                    }
                                    if (tbOpt.values.length > 0) dTm.options.push(tbOpt);
                                }
                            }
                        } catch(e) {}

                        if (dTm.options.length > 0) {
                            var tmCombos = csvGetCombinations(dTm.options);
                            for (var tci = 0; tci < tmCombos.length; tci++) {
                                dTm.variants.push({
                                    title: tmCombos[tci].join(' / '), option1: tmCombos[tci][0] || 'Default Title',
                                    option2: tmCombos[tci][1] || null, option3: tmCombos[tci][2] || null,
                                    sku: '', price: dTm.price, compare_at_price: null, weight: '', barcode: ''
                                });
                            }
                        }
                        if (dTm.variants.length === 0) dTm.variants = _defaultVariant(dTm.price);

                        var tmUrlId = window.location.href.match(/[?&]id=(\d+)/);
                        if (tmUrlId) dTm.sku = tmUrlId[1];

                        if (dTm.title) { sendResponse({ success: true, data: dTm }); return; }
                    }
                }
            } catch(e) {}
        }

        // ── Pattern D10: Flipkart — parse window.__INITIAL_STATE__ from script tag ──
        if (window.location.href.indexOf('flipkart.') > -1 || window.location.href.indexOf('flipkart.com') > -1) {
            try {
                var fkRaw = '';
                $('script').each(function() {
                    var txt = $(this).text();
                    if (txt.indexOf('window.__INITIAL_STATE__') > -1) {
                        var sp = txt.indexOf('window.__INITIAL_STATE__');
                        sp = txt.indexOf('=', sp) + 1;
                        fkRaw = txt.substring(sp).trim();
                        if (fkRaw.charAt(fkRaw.length - 1) === ';') fkRaw = fkRaw.slice(0, -1);
                        return false;
                    }
                });

                if (fkRaw) {
                    var fkJson = JSON.parse(fkRaw);
                    var dFk = _skeleton();

                    // Try multiWidgetState format first (newer)
                    if (fkJson.multiWidgetState && fkJson.multiWidgetState.pageDataResponse &&
                        fkJson.multiWidgetState.pageDataResponse.seoData && fkJson.multiWidgetState.pageDataResponse.seoData.schema) {
                        var fkSchema = fkJson.multiWidgetState.pageDataResponse.seoData.schema[0];
                        if (fkSchema) {
                            dFk.title = _str(fkSchema.name || '');
                            if (fkSchema.offers) dFk.price = parseFloat(fkSchema.offers.price) || 0;
                            // Images from schema
                            if (fkSchema.image) {
                                var fkImgs = Array.isArray(fkSchema.image) ? fkSchema.image : [fkSchema.image];
                                for (var fii = 0; fii < fkImgs.length; fii++) {
                                    if (fkImgs[fii]) {
                                        var fkIU = String(fkImgs[fii]).replace('http://rukmini1', 'https://rukminim1')
                                            .replace('{@quality}', '75').replace('{@width}/{@height}/', '800/800/');
                                        dFk.images.push({ src: fkIU });
                                    }
                                }
                            }
                        }

                        // Variants from widget slots
                        if (fkJson.multiWidgetState.widgetsData && fkJson.multiWidgetState.widgetsData.slots) {
                            var fkSlots = fkJson.multiWidgetState.widgetsData.slots;
                            for (var fsi = 0; fsi < fkSlots.length; fsi++) {
                                try {
                                    var fkW = fkSlots[fsi].slotData && fkSlots[fsi].slotData.widget;
                                    if (!fkW) continue;
                                    var fkVT = fkW.viewType || '';

                                    // Size selector
                                    if (fkVT === 'size-selector-view-wrapper' && fkW.data && fkW.data.dlsData) {
                                        var fkSizeView = fkW.data.dlsData['size-selector-view_0'];
                                        if (fkSizeView && fkSizeView.value && fkSizeView.value.scrollToListData_0) {
                                            var fkSzOpt = { name: 'Size', values: [] };
                                            var fkSzItems = fkSizeView.value.scrollToListData_0.value;
                                            for (var fszi = 0; fszi < fkSzItems.length; fszi++) {
                                                try {
                                                    var szVal = fkSzItems[fszi].value.label_0.value.text;
                                                    if (szVal) fkSzOpt.values.push(szVal);
                                                } catch(e) {}
                                            }
                                            if (fkSzOpt.values.length > 0) dFk.options.push(fkSzOpt);
                                        }
                                    }

                                    // Color selector (image-based)
                                    if (fkVT === 'variant-selector-image-view-wrapper' && fkW.data && fkW.data.dlsData) {
                                        var fkColorView = fkW.data.dlsData['variant-selector-image-view_0'];
                                        if (fkColorView && fkColorView.value && fkColorView.value.horizontalListData_0) {
                                            var fkClrOpt = { name: 'Color', values: [] };
                                            var fkClrItems = fkColorView.value.horizontalListData_0.value;
                                            for (var fcli = 0; fcli < fkClrItems.length; fcli++) {
                                                try {
                                                    var clrVal = fkClrItems[fcli].value.trackerData_0.tracking.contentTitle;
                                                    if (clrVal) fkClrOpt.values.push(clrVal);
                                                } catch(e) {}
                                            }
                                            if (fkClrOpt.values.length > 0) dFk.options.push(fkClrOpt);
                                        }
                                    }

                                    // Generic variant-details selector
                                    if (fkVT === 'variant-selector-details-view-wrapper' && fkW.data && fkW.data.dlsData) {
                                        var fkDetView = fkW.data.dlsData['variant-selector-details-view_0'];
                                        if (fkDetView && fkDetView.value) {
                                            var fkDetName = 'Option';
                                            try { fkDetName = fkDetView.value['selector-header_0'].value.label_0.value.text.replace(':', '').trim(); } catch(e) {}
                                            if (fkDetView.value.scrollToListData_0) {
                                                var fkDetOpt = { name: fkDetName, values: [] };
                                                var fkDetItems = fkDetView.value.scrollToListData_0.value;
                                                for (var fdi = 0; fdi < fkDetItems.length; fdi++) {
                                                    try {
                                                        var detVal = fkDetItems[fdi].value.label_0.value.text;
                                                        if (detVal) fkDetOpt.values.push(detVal);
                                                    } catch(e) {}
                                                }
                                                if (fkDetOpt.values.length > 0) dFk.options.push(fkDetOpt);
                                            }
                                        }
                                    }

                                    // MULTIMEDIA images (higher quality than schema)
                                    if (fkVT && fkVT.indexOf('MULTIMEDIA') > -1 && fkW.data && fkW.data.dlsData) {
                                        var fkMMD = fkW.data.dlsData['multiMediaViewData_0'];
                                        if (fkMMD && fkMMD.value) {
                                            var fkMMImgs = [];
                                            for (var fmi = 0; fmi < fkMMD.value.length; fmi++) {
                                                try {
                                                    var fmUrl = fkMMD.value[fmi].value.image_0.value.selected.value.dynamicImageUrl;
                                                    if (fmUrl) {
                                                        fmUrl = fmUrl.replace('{@quality}', '75').replace('{@width}/{@height}/', '800/800/')
                                                            .replace('http://rukmini1', 'https://rukminim1');
                                                        fkMMImgs.push({ src: fmUrl });
                                                    }
                                                } catch(e) {}
                                            }
                                            if (fkMMImgs.length > 0) dFk.images = fkMMImgs;
                                        }
                                    }
                                } catch(e) {}
                            }
                        }
                    }
                    // Fallback: pageDataV4 format (older)
                    else if (fkJson.pageDataV4 && fkJson.pageDataV4.page && fkJson.pageDataV4.page.pageData) {
                        var fkPD = fkJson.pageDataV4.page.pageData;
                        if (fkPD.pageContext) {
                            if (fkPD.pageContext.titles) dFk.title = _str(fkPD.pageContext.titles.title || '');
                            if (fkPD.pageContext.pricing && fkPD.pageContext.pricing.finalPrice)
                                dFk.price = parseFloat(fkPD.pageContext.pricing.finalPrice.decimalValue) || 0;
                            if (fkPD.pageContext.imageUrl) {
                                var fkPDImg = fkPD.pageContext.imageUrl
                                    .replace('?q={@quality}', '').replace('{@width}/{@height}/', '')
                                    .replace('http://rukmini1', 'https://rukminim1');
                                dFk.images.push({ src: fkPDImg });
                            }
                        }
                        // Variants from page.data widgets
                        if (fkPD.page && fkPD.page.data) {
                            for (var fpdi = 0; fpdi < fkPD.page.data.length; fpdi++) {
                                try {
                                    var fkEl = fkPD.page.data[fpdi];
                                    if (fkEl.widget && fkEl.widget.type === 'COMPOSED_SWATCH' && fkEl.widget.data) {
                                        var fkSW = fkEl.widget.data.swatchComponent || fkEl.widget.data.singleAttributeSwatch;
                                        if (fkSW && fkSW.value && fkSW.value.attributes) {
                                            for (var fati = 0; fati < fkSW.value.attributes.length; fati++) {
                                                var fkAttrName = fkSW.value.attributes[fati].text || ('Option ' + (fati + 1));
                                                var fkAttrOpt = { name: fkAttrName, values: [] };
                                                if (fkSW.value.attributeOptions && fkSW.value.attributeOptions[fati]) {
                                                    for (var fopi = 0; fopi < fkSW.value.attributeOptions[fati].length; fopi++) {
                                                        var foVal = fkSW.value.attributeOptions[fati][fopi].value;
                                                        if (foVal) fkAttrOpt.values.push(foVal);
                                                    }
                                                }
                                                if (fkAttrOpt.values.length > 0) dFk.options.push(fkAttrOpt);
                                            }
                                        }
                                    }
                                } catch(e) {}
                            }
                        }
                    }

                    if (dFk.options.length > 0) {
                        var fkCombos = csvGetCombinations(dFk.options);
                        for (var fci = 0; fci < fkCombos.length; fci++) {
                            dFk.variants.push({
                                title: fkCombos[fci].join(' / '), option1: fkCombos[fci][0] || 'Default Title',
                                option2: fkCombos[fci][1] || null, option3: fkCombos[fci][2] || null,
                                sku: '', price: dFk.price, compare_at_price: null, weight: '', barcode: ''
                            });
                        }
                    }
                    if (dFk.variants.length === 0) dFk.variants = _defaultVariant(dFk.price);

                    if (dFk.title) { sendResponse({ success: true, data: dFk }); return; }
                }
            } catch(e) {}
        }

        // ── Pattern D11: Nordstrom — parse window.__INITIAL_CONFIG__ from script tag ──
        if (window.location.href.indexOf('nordstrom.com') > -1) {
            try {
                var nsRaw = '';
                $('body script').each(function() {
                    var txt = $(this).text();
                    if (txt.indexOf('window.__INITIAL_CONFIG__') > -1) {
                        var sp = txt.indexOf('window.__INITIAL_CONFIG__');
                        sp = txt.indexOf('=', sp) + 1;
                        nsRaw = txt.substring(sp).trim();
                        if (nsRaw.charAt(nsRaw.length - 1) === ';') nsRaw = nsRaw.slice(0, -1);
                        return false;
                    }
                });

                if (nsRaw) {
                    var nsJson = JSON.parse(nsRaw);
                    var nsVD = nsJson && nsJson.viewData;
                    if (nsVD) {
                        var dNs = _skeleton();

                        // Title
                        dNs.title = _str(nsVD.productName || '');
                        if (!dNs.title) dNs.title = _str($('h1[itemprop="name"]').text());

                        // Vendor
                        if (nsVD.brand && nsVD.brand.brandName) dNs.vendor = _str(nsVD.brand.brandName);

                        // SKU
                        if (nsVD.id) dNs.sku = String(nsVD.id);

                        // Price from DOM (JSON doesn't have reliable price field)
                        var nsPrEl = $('span:contains("Price")').closest('span').find('span').eq(3);
                        var nsPrStr = nsPrEl.text().replace(/[!"#£CDN$USABCDEFGHIJKLMNOPQRSTUVWXYZ+%&'()*+,\/:;<=>?@\[\\\]^`{|}~]/g, '').trim();
                        if (!nsPrStr) nsPrStr = $('span:contains("Price")').closest('span').find('span').eq(1).text()
                            .replace(/[!"#£CDN$USABCDEFGHIJKLMNOPQRSTUVWXYZ+%&'()*+,\/:;<=>?@\[\\\]^`{|}~]/g, '').trim();
                        if (nsPrStr) dNs.price = parseFloat(nsPrStr) || 0;
                        if (!dNs.price) dNs.price = parseFloat($('meta[property="product:price:amount"]').attr('content')) || 0;

                        // Options + Images from filterOptions/filters/styleMedia
                        if (nsVD.filterOptions && nsVD.filters) {
                            for (var nfi = 0; nfi < nsVD.filterOptions.length; nfi++) {
                                var nsFiltName = nsVD.filterOptions[nfi];
                                var nsFilter = nsVD.filters[nsFiltName];
                                if (!nsFilter || !nsFilter.allIds) continue;

                                var nsOpt = { name: nsFiltName, values: [] };
                                for (var nai = 0; nai < nsFilter.allIds.length; nai++) {
                                    var nsOptId = nsFilter.allIds[nai];
                                    var nsOptData = nsFilter.byId && nsFilter.byId[nsOptId];
                                    if (nsOptData && nsOptData.displayValue) {
                                        nsOpt.values.push(nsOptData.displayValue);

                                        // Extract images from first color option's styleMediaIds
                                        if (nfi === 0 && nai === 0 && nsOptData.styleMediaIds && nsVD.styleMedia && nsVD.styleMedia.byId) {
                                            for (var nsmi = 0; nsmi < nsOptData.styleMediaIds.length; nsmi++) {
                                                var nsMedObj = nsVD.styleMedia.byId[nsOptData.styleMediaIds[nsmi]];
                                                if (nsMedObj && nsMedObj.imageMediaUri) {
                                                    var nsImgUrl = nsMedObj.imageMediaUri.baseUrl || nsMedObj.imageMediaUri.largeDesktop || nsMedObj.imageMediaUri.smallDesktop;
                                                    if (nsImgUrl) dNs.images.push({ src: nsImgUrl });
                                                }
                                            }
                                        }
                                    }
                                }
                                if (nsOpt.values.length > 0) dNs.options.push(nsOpt);
                            }
                        }

                        // Fallback images from mediaExperiences
                        if (dNs.images.length === 0 && nsVD.mediaExperiences && nsVD.mediaExperiences.carouselsByColor) {
                            var nsCarousels = nsVD.mediaExperiences.carouselsByColor;
                            for (var ncki = 0; ncki < nsCarousels.length; ncki++) {
                                if (nsCarousels[ncki].orderedShots) {
                                    for (var ncsi = 0; ncsi < nsCarousels[ncki].orderedShots.length; ncsi++) {
                                        if (nsCarousels[ncki].orderedShots[ncsi].url) {
                                            dNs.images.push({ src: nsCarousels[ncki].orderedShots[ncsi].url });
                                        }
                                    }
                                    break; // Only first color's carousel
                                }
                            }
                        }
                        if (dNs.images.length === 0) {
                            var nsOgImg = $('meta[property="og:image"]').attr('content');
                            if (nsOgImg) dNs.images.push({ src: nsOgImg });
                        }

                        if (dNs.options.length > 0) {
                            var nsCombos = csvGetCombinations(dNs.options);
                            for (var nci = 0; nci < nsCombos.length; nci++) {
                                dNs.variants.push({
                                    title: nsCombos[nci].join(' / '), option1: nsCombos[nci][0] || 'Default Title',
                                    option2: nsCombos[nci][1] || null, option3: nsCombos[nci][2] || null,
                                    sku: '', price: dNs.price, compare_at_price: null, weight: '', barcode: ''
                                });
                            }
                        }
                        if (dNs.variants.length === 0) dNs.variants = _defaultVariant(dNs.price);

                        if (dNs.title) { sendResponse({ success: true, data: dNs }); return; }
                    }
                }
            } catch(e) {}
        }

        // ── Pattern D12: Kohls — parse productV2JsonData from head script ──
        if (window.location.href.indexOf('kohls.com') > -1) {
            try {
                var khRaw = '';
                var khHtml = $('head').html();
                if (khHtml && khHtml.indexOf('productV2JsonData =') > -1) {
                    var khSp = khHtml.indexOf('productV2JsonData =') + 'productV2JsonData ='.length;
                    khRaw = khHtml.substring(khSp);
                    var khEp = khRaw.indexOf('</script>');
                    if (khEp > -1) khRaw = khRaw.substring(0, khEp).trim();
                    if (khRaw.charAt(khRaw.length - 1) === ';') khRaw = khRaw.slice(0, -1);
                }

                if (khRaw) {
                    var khJson = JSON.parse(khRaw);
                    var dKh = _skeleton();

                    // Title
                    dKh.title = _str(khJson.productTitle || '');

                    // Price
                    dKh.price = parseFloat(khJson.lowestApplicablePrice) || 0;
                    if (!dKh.price && khJson.priceSet && khJson.priceSet.length > 0) dKh.price = parseFloat(khJson.priceSet[0]) || 0;

                    // SKU
                    if (khJson.webID) dKh.sku = String(khJson.webID);

                    // Description
                    if (khJson.description) {
                        dKh.body_html = khJson.description.shortDescription || khJson.description.longDescription || '';
                    }

                    // Images + Variants from SKUS
                    var khColorOpt = { name: 'Color', values: [] };
                    var khSizeOpt = { name: 'Size', values: [] };
                    var khProductId = khJson.webID || '';
                    if (!khProductId) {
                        var khPM = window.location.href.match(/prd-(\d+)/);
                        if (khPM) khProductId = khPM[1];
                    }

                    if (khJson.SKUS && khJson.SKUS.length > 0) {
                        for (var ksi = 0; ksi < khJson.SKUS.length; ksi++) {
                            var khSku = khJson.SKUS[ksi];
                            // Colors
                            if (khSku.color && khColorOpt.values.indexOf(khSku.color) === -1) {
                                khColorOpt.values.push(khSku.color);
                                // Extract image for this color
                                var khImgFound = false;
                                if (khSku.images && khSku.images.length > 0) {
                                    for (var kii = 0; kii < khSku.images.length; kii++) {
                                        if (khSku.images[kii].url) {
                                            var khImgU = khSku.images[kii].url.split('?')[0];
                                            var khExists = false;
                                            for (var kei = 0; kei < dKh.images.length; kei++) { if (dKh.images[kei].src === khImgU) { khExists = true; break; } }
                                            if (!khExists) dKh.images.push({ src: khImgU });
                                            khImgFound = true;
                                        }
                                    }
                                }
                                // CDN fallback image
                                if (!khImgFound && khProductId && khSku.color) {
                                    var khSlug = khSku.color.replace(/\s+/g, '_');
                                    dKh.images.push({ src: 'https://media.kohlsimg.com/is/image/kohls/' + khProductId + '_' + khSlug });
                                }
                            }
                            // Sizes
                            if (khSku.size && khSizeOpt.values.indexOf(khSku.size) === -1) khSizeOpt.values.push(khSku.size);
                        }
                    }

                    if (khColorOpt.values.length > 0) dKh.options.push(khColorOpt);
                    if (khSizeOpt.values.length > 0) dKh.options.push(khSizeOpt);

                    if (dKh.images.length === 0) {
                        var khOgI = $('meta[property="og:image"]').attr('content');
                        if (khOgI) dKh.images.push({ src: khOgI.split('?')[0] });
                    }

                    if (dKh.options.length > 0) {
                        var khCombos = csvGetCombinations(dKh.options);
                        for (var kci = 0; kci < khCombos.length; kci++) {
                            dKh.variants.push({
                                title: khCombos[kci].join(' / '), option1: khCombos[kci][0] || 'Default Title',
                                option2: khCombos[kci][1] || null, option3: khCombos[kci][2] || null,
                                sku: '', price: dKh.price, compare_at_price: null, weight: '', barcode: ''
                            });
                        }
                    }
                    if (dKh.variants.length === 0) dKh.variants = _defaultVariant(dKh.price);

                    dKh.vendor = 'Kohls';
                    if (dKh.title) { sendResponse({ success: true, data: dKh }); return; }
                }
            } catch(e) {}
        }

        // ── Pattern D13: Lazada — JSON-LD + inline script for variants ──
        if (window.location.href.indexOf('lazada.') > -1) {
            try {
                var dLz = _skeleton();

                // Title
                dLz.title = _str($('.pdp-product-title').text());
                if (!dLz.title) dLz.title = _str($('meta[property="og:title"]').attr('content') || '');

                // Price
                var lzPS = $('.pdp-v2-product-price-content-salePrice-amount').text().trim() ||
                    $('.pdp-v2-product-price-content-originalPrice-amount').text().trim() ||
                    $('.pdp-product-price > span:first').text().trim() || '';
                if (lzPS) {
                    if (typeof importifyReplaceCurrency === 'function') lzPS = importifyReplaceCurrency(lzPS);
                    if (typeof importifyToFloat === 'function') dLz.price = importifyToFloat(lzPS);
                    else dLz.price = parseFloat(lzPS) || 0;
                }
                if (!dLz.price) dLz.price = parseFloat($('meta[property="product:price:amount"]').attr('content')) || 0;

                // Images from JSON-LD
                $('script[type="application/ld+json"]').each(function() {
                    try {
                        var lzLD = JSON.parse($(this).text());
                        if (lzLD['@type'] === 'Product' && lzLD.image) {
                            var lzImgArr = Array.isArray(lzLD.image) ? lzLD.image : [lzLD.image];
                            for (var lzi = 0; lzi < lzImgArr.length; lzi++) {
                                var lzIU = lzImgArr[lzi];
                                if (lzIU) {
                                    if (lzIU.indexOf('//') === 0) lzIU = 'https:' + lzIU;
                                    dLz.images.push({ src: lzIU });
                                }
                            }
                        }
                    } catch(e) {}
                });
                // Fallback: carousel thumbnails upscaled
                if (dLz.images.length === 0) {
                    $('.next-slick-horizontal .next-slick-track img').each(function() {
                        var lzI = ($(this).attr('src') || '').replace(/_\d+x\d+q\d+.*$/, '_1200x1200q80');
                        if (lzI) dLz.images.push({ src: lzI });
                    });
                }
                if (dLz.images.length === 0) {
                    var lzOgI = $('meta[property="og:image"]').attr('content');
                    if (lzOgI) dLz.images.push({ src: lzOgI });
                }

                // Variants from inline script containing {"properties":
                $('script').each(function() {
                    var txt = $(this).text();
                    if (txt.indexOf('"properties":') > -1 && txt.indexOf('"skus":') > -1) {
                        try {
                            var lzVarStart = txt.indexOf('"properties":') + 13;
                            var lzVarEnd = txt.indexOf('],"skus":', lzVarStart) + 1;
                            if (lzVarEnd > 1) {
                                var lzVarArr = JSON.parse(txt.substring(lzVarStart, lzVarEnd));
                                for (var lvi = 0; lvi < lzVarArr.length; lvi++) {
                                    var lzOpt = { name: lzVarArr[lvi].name || ('Option ' + (lvi + 1)), values: [] };
                                    if (lzVarArr[lvi].values) {
                                        for (var lvv = 0; lvv < lzVarArr[lvi].values.length; lvv++) {
                                            var lzVN = lzVarArr[lvi].values[lvv].name || '';
                                            if (!lzVN && lzVarArr[lvi].values[lvv].value) {
                                                for (var lvs = 0; lvs < lzVarArr[lvi].values[lvv].value.length; lvs++) {
                                                    var lzSub = lzVarArr[lvi].values[lvv].value[lvs].name;
                                                    if (lzSub && lzOpt.values.indexOf(lzSub) === -1) lzOpt.values.push(lzSub);
                                                }
                                            }
                                            if (lzVN && lzOpt.values.indexOf(lzVN) === -1) lzOpt.values.push(lzVN);
                                        }
                                    }
                                    if (lzOpt.values.length > 0) dLz.options.push(lzOpt);
                                }
                            }
                        } catch(e) {}
                        return false;
                    }
                });

                // Fallback: DOM selectors for variants
                if (dLz.options.length === 0 && $('.sku-selector > div').length > 0) {
                    $('.sku-selector > div').each(function() {
                        var lzON = $(this).find('.section-title').text().trim();
                        if (!lzON) return;
                        var lzOpt2 = { name: lzON, values: [] };
                        $(this).find('.section-content .sku-prop-content span').each(function() {
                            var vN = $(this).attr('title') || $(this).text().trim();
                            if (vN && lzOpt2.values.indexOf(vN) === -1) lzOpt2.values.push(vN);
                        });
                        if (lzOpt2.values.length > 0) dLz.options.push(lzOpt2);
                    });
                }

                if (dLz.options.length > 0) {
                    var lzCombos = csvGetCombinations(dLz.options);
                    for (var lci = 0; lci < lzCombos.length; lci++) {
                        dLz.variants.push({
                            title: lzCombos[lci].join(' / '), option1: lzCombos[lci][0] || 'Default Title',
                            option2: lzCombos[lci][1] || null, option3: lzCombos[lci][2] || null,
                            sku: '', price: dLz.price, compare_at_price: null, weight: '', barcode: ''
                        });
                    }
                }
                if (dLz.variants.length === 0) dLz.variants = _defaultVariant(dLz.price);

                // SKU from JSON-LD or DOM
                $('script[type="application/ld+json"]').each(function() {
                    try { var ld = JSON.parse($(this).text()); if (ld['@type'] === 'Product' && ld.sku) dLz.sku = String(ld.sku); } catch(e) {}
                });

                if (dLz.title) { sendResponse({ success: true, data: dLz }); return; }
            } catch(e) {}
        }

        // ── Pattern D14: Emmacloth — JSON-LD + DOM for variants ──
        if (window.location.href.indexOf('emmacloth.com') > -1) {
            try {
                var dEc = _skeleton();

                // JSON-LD from head script
                $('head script').each(function() {
                    try {
                        var txt = $(this).text().trim();
                        if (txt.indexOf('"@type": "Product"') > 0 || txt.indexOf('"@type":"Product"') > 0) {
                            var ecLD = JSON.parse(txt);
                            if (ecLD.name) dEc.title = _str(ecLD.name);
                            if (ecLD.offers) {
                                if (Array.isArray(ecLD.offers) && ecLD.offers.length > 0) {
                                    dEc.price = parseFloat(ecLD.offers[0].price) || 0;
                                } else {
                                    dEc.price = parseFloat(ecLD.offers.price || ecLD.offers.lowPrice) || 0;
                                }
                            }
                            if (ecLD.image) {
                                var ecImgs = Array.isArray(ecLD.image) ? ecLD.image : [ecLD.image];
                                for (var eci = 0; eci < ecImgs.length; eci++) {
                                    if (ecImgs[eci]) dEc.images.push({ src: ecImgs[eci] });
                                }
                            }
                        }
                    } catch(e) {}
                });

                // Fallback title
                if (!dEc.title) dEc.title = _str($('.good_descright h1').text() || $('h1[itemprop="name"]').text() ||
                    $('meta[property="og:title"]').attr('content') || '');

                // Fallback images
                if (dEc.images.length === 0) {
                    var ecOgI = $('meta[property="og:image"]').attr('content');
                    if (ecOgI) dEc.images.push({ src: ecOgI });
                }

                // Variants from DOM — new Emma layout
                if ($("div[class*='style_mainAttrTitle']").length > 0) {
                    var ecColorName = $("div[class*='style_mainAttrTitle']").find('span').first().text().trim() || 'Color';
                    var ecColorOpt = { name: ecColorName, values: [] };
                    $("div[class*='style_mainAttrTitle']").next().find('.fun-pc-std-checkbox-wrapper').each(function() {
                        var vN = $(this).attr('title') || $(this).text().trim();
                        if (vN) ecColorOpt.values.push(vN);
                    });
                    if (ecColorOpt.values.length > 0) dEc.options.push(ecColorOpt);

                    if ($("div[class*='style_attrTitle']").length > 0) {
                        var ecSizeName = $("div[class*='style_attrTitle']").find("span[class*='style_label']").text().trim() || 'Size';
                        var ecSizeOpt = { name: ecSizeName, values: [] };
                        $("div[class*='style_attrs'] .fun-pc-std-checkbox-wrapper").each(function() {
                            var vN = $(this).text().trim();
                            if (vN) ecSizeOpt.values.push(vN);
                        });
                        if (ecSizeOpt.values.length > 0) dEc.options.push(ecSizeOpt);
                    }
                }
                // Old Emma layout
                else if ($('#_related_goods').length > 0) {
                    if ($('#_related_goods em:contains(Color)').length > 0) {
                        var ecOldColor = { name: 'Color', values: [] };
                        $('#_related_goods span img').each(function() {
                            var vN = $(this).attr('alt');
                            if (vN) ecOldColor.values.push(vN);
                        });
                        if (ecOldColor.values.length > 0) dEc.options.push(ecOldColor);
                    }
                    if ($('.good_size .good_size_cell').length > 0) {
                        var ecOldSize = { name: 'Size', values: [] };
                        $('.good_size .good_size_cell').each(function() {
                            var vN = $(this).attr('value-caption');
                            if (vN) ecOldSize.values.push(vN);
                        });
                        if (ecOldSize.values.length > 0) dEc.options.push(ecOldSize);
                    }
                }
                // Shopify-style
                else if ($('.product-single div[itemprop="offers"] .selector-wrapper').length > 0) {
                    $('.product-single div[itemprop="offers"] .selector-wrapper').each(function() {
                        var ecON = $(this).find('label').text().trim();
                        if (!ecON) return;
                        var ecOpt = { name: ecON, values: [] };
                        $(this).find('select.single-option-selector option').each(function() {
                            if ($(this).val()) ecOpt.values.push($(this).val());
                        });
                        if (ecOpt.values.length > 0) dEc.options.push(ecOpt);
                    });
                }

                if (dEc.options.length > 0) {
                    var ecCombos = csvGetCombinations(dEc.options);
                    for (var ecci = 0; ecci < ecCombos.length; ecci++) {
                        dEc.variants.push({
                            title: ecCombos[ecci].join(' / '), option1: ecCombos[ecci][0] || 'Default Title',
                            option2: ecCombos[ecci][1] || null, option3: ecCombos[ecci][2] || null,
                            sku: '', price: dEc.price, compare_at_price: null, weight: '', barcode: ''
                        });
                    }
                }
                if (dEc.variants.length === 0) dEc.variants = _defaultVariant(dEc.price);

                dEc.vendor = 'Emmacloth';
                if (dEc.title) { sendResponse({ success: true, data: dEc }); return; }
            } catch(e) {}
        }

        // ── Pattern F: Universal scraper fallback (JSON-LD, meta tags, etc.) ──
        if (typeof importifyExtractProductData === 'function') {
            try {
                var uniData = importifyExtractProductData(true);
                if (uniData && uniData.title) {
                    var uniResult = _skeleton();
                    uniResult.title = _str(uniData.title);
                    uniResult.body_html = uniData.description || '';
                    uniResult.price = parseFloat(uniData.price) || 0;
                    uniResult.vendor = _str(uniData.brand || '');
                    if (uniData.image) uniResult.images.push({ src: uniData.image });
                    if (uniData.images && uniData.images.length) uniResult.images = _normImages(uniData.images);
                    uniResult.variants = _defaultVariant(uniResult.price);
                    sendResponse({ success: true, data: uniResult });
                    return;
                }
            } catch(e) {}
        }

        // ── Pattern G: Generic DOM + meta tag fallback ──
        var genericTitle = '';
        var genericSelectors = ['h1', '#productTitle', '.product-title', 'h1[class*="product"]'];
        for (var gs = 0; gs < genericSelectors.length; gs++) {
            var el = $(genericSelectors[gs]);
            if (el.length && el.first().text().trim()) { genericTitle = el.first().text().trim(); break; }
        }
        if (!genericTitle) genericTitle = $('meta[property="og:title"]').attr('content') || '';
        if (genericTitle) {
            var genericImg = $('meta[property="og:image"]').attr('content') || '';
            var genericDesc = $('meta[property="og:description"]').attr('content') || '';
            sendResponse({ success: true, data: {
                title: _str(genericTitle), body_html: genericDesc,
                images: genericImg ? [{ src: genericImg }] : [], price: 0, sku: '', vendor: '',
                variants: _defaultVariant(0), options: [], product_type: '', tags: '', weight: ''
            }});
            return;
        }

        var _dbg = 'url=' + window.location.href.substring(0,60) + ' aliClass=' + (typeof importifyAliexpress) + ' aliPid=' + aliProductId;
        sendResponse({ success: false, message: 'No product found (' + _dbg + ')' });
    } catch(e) {
        sendResponse({ success: false, message: 'Extraction error: ' + e.message });
    }
}

/**
 * Build product data from the legacy global `product` variable.
 */
function csvBuildFromGlobalProduct() {
    var p = product.product;
    var desc = '';
    // Try to get description from the page
    desc = typeof(getProductDescriptionZonify) === 'function' ? getProductDescriptionZonify() : '';
    if (!desc && p.body_html) desc = p.body_html;

    return {
        title:       p.title || '',
        body_html:   desc || '',
        images:      p.images || [],
        price:       parseFloat(p.price) || 0,
        sku:         p.sku || '',
        vendor:      p.vendor || '',
        variants:    p.variants && p.variants.length > 0 ? p.variants : [{ title: 'Default Title', option1: 'Default Title', option2: null, option3: null, sku: '', price: 0, compare_at_price: null, weight: '', barcode: '' }],
        options:     p.options || [],
        product_type: p.product_type || '',
        tags:        p.tags || '',
        weight:      p.weight || ''
    };
}

/**
 * Lightweight variant combinator for CSV scrape (no DOM dependency).
 */
function csvGetCombinations(options) {
    if (!options || options.length === 0) return [];
    var result = [[]];
    for (var i = 0; i < options.length; i++) {
        var values = options[i].values || options[i].list || [];
        if (!values.length) continue;
        var newResult = [];
        for (var r = 0; r < result.length; r++) {
            for (var v = 0; v < values.length; v++) {
                var valName = typeof values[v] === 'string' ? values[v] : (values[v].name || values[v].value || values[v].title || String(values[v]));
                newResult.push(result[r].concat([valName]));
            }
        }
        result = newResult;
    }
    return result;
}
function createMenu(action, message) {
    chrome.runtime.sendMessage({
        command: "updateStoreData",
    }, function (result) {
        var menuHtml = `<div class="importify-menu-wrapper">
                            <div id="importify-app-container">
                                <div id="importify-container">
                                    <div id="importify-header" style="${(action == 'override' || action == 'upgrade' || action == 'connect_ali' || action == 'ali_product_not_found') ? 'display:none;' : ''}">
                                        <div id="logo">
                                        <div class="importify-logo-wrapper">
                                            <img class="importify-logo-icon" src="${chrome.runtime.getURL('/icons/imlogo.png')}" alt="importify icon">
                                            <span class="importify-logo-text">Importify</span>
                                        </div>
                                        <img src="${chrome.runtime.getURL('/icons/icon-close.svg')}" alt="Close" id="close-menu">
                                        <div class="clearboth"></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div>
                                            <div>
                                                <div class="importify-main">
                                                
                                                    <div id="importify-tabmenu" style="${action && action != true ?'display:none;':''}" class="">
                                                      <div class="selector"></div>
                                                        <div class="tab active" title="Home">
                                                            <span>Home</span>
                                                        </div>
                                                        <div class="tab" title="Instructions">
                                                            <span>Instructions</span>
                                                        </div>
                                                        <div class="tab" title="Importbutton">
                                                            <span>Settings</span>
                                                        </div>
                                                        <div class="tab" title="Support">
                                                            <span>Support</span>
                                                        </div>
                                                       
                                                    </div>
                                                    <div class="textcontainer centeralign home-content " style="padding-top: unset;">
                                                        `
        if (!action && ((result && result.error) || (window.location.href.indexOf('amazon') > -1 && result && result.plan == 0))) {
            menuHtml += `<img src="${chrome.runtime.getURL('/icons/undraw_fixing_bugs_w7gi.png')}" alt="Bug">`
        }
        if (action == 'loader') {
            var _pData = (product && product.product) ? product.product : {};
            var _isOverride = (message === 'override');
            menuHtml += buildImportProgressHtml(_pData, _isOverride);
        }
        if(!action && window.location.href.indexOf('amazon') > -1 && result.plan == 0){
            menuHtml += `<p style="text-align: center">To import from Amazon please upgrade to the premium plan or above</p>`

        }else if(action == 'loader'){
            menuHtml += ``

        }else{
            if(action == 'override'){
                menuHtml +=`<div class="importify-override-popup">
                    <p class="importify-override-title">Product Already Exists</p>
                    <p class="importify-override-msg">${message}</p>
                    <div class="importify-override-actions">
                        <button id="cancel-product" class="importify-upgrade-btn importify-upgrade-cancel">Cancel</button>
                        <button id="add-existin-product" class="importify-upgrade-btn importify-upgrade-cancel">Import as New</button>
                        <button id="overridde-existing-product" class="importify-upgrade-btn importify-upgrade-primary">Override</button>
                    </div>
                </div>`
            }
            else if(action == 'upgrade')
            {
                menuHtml +=`<div class="importify-upgrade-popup">
                    <p class="importify-upgrade-title">Upgrade Required</p>
                    <p class="importify-upgrade-msg">${message}</p>
                    <div class="importify-upgrade-actions">
                        <button class="importify-upgrade-btn importify-upgrade-cancel" onclick="document.querySelector('.importify-menu-wrapper')?.remove();">Cancel</button>
                        <a href="https://app.importify.net/dashboard/site/subscribe" target="_blank" rel="noopener noreferrer" class="importify-upgrade-btn importify-upgrade-primary">Upgrade Now</a>
                    </div>
                </div>`
            }
            else if(action == 'connect_ali')
            {
                let tmp_product_link = window.location.href;

                if(tmp_product_link.indexOf("?") > 0)
                {
                    tmp_product_link = tmp_product_link.split("?")[0];
                }

                let tmp_params = "?product_url="+encodeURIComponent(tmp_product_link);

                menuHtml +=`<div class="importify-upgrade-popup">
                    <p class="importify-upgrade-title">Connect AliExpress</p>
                    <p class="importify-upgrade-msg">Click below to connect your AliExpress account to Importify.</p>
                    <div class="importify-upgrade-actions">
                        <button id="close-connect-api" class="importify-upgrade-btn importify-upgrade-cancel" onclick="document.querySelector('.importify-menu-wrapper')?.remove();">Close</button>
                        <button id="connect_ali_api" class="importify-upgrade-btn importify-upgrade-primary" onclick='window.location.href="https://app.importify.net/dashboard/import/api-connect`+tmp_params+`"'>Connect Now</button>
                    </div>
                </div>`;
            }
            else if(action == 'ali_product_not_found')
            {
                menuHtml +=`<div class="importify-upgrade-popup">
                    <p class="importify-upgrade-title">Product Not Found</p>
                    <p class="importify-upgrade-msg">We couldn't retrieve the product info using the AliExpress API. Please try again or contact support.</p>
                    <div class="importify-upgrade-actions">
                        <button id="close-connect-api" class="importify-upgrade-btn importify-upgrade-primary" onclick="document.querySelector('.importify-menu-wrapper')?.remove();">Close</button>
                    </div>
                </div>`;
            }
            else if(action == 'error'){
                menuHtml +=`<p style="text-align: center">${message}</p>`
                menuHtml +=`<button class="greenButton upgrade" style="color: white; background-color: #f89931;"> Upgrade Now </button>`
            }
            else if(action == 'unset')
            {
                if(message.indexOf("Please login into your account") > -1)
                {
                    importifyShowLoginModal();
                    return false;
                }
                menuHtml +=`<p style="text-align: center; margin-top: 25px">${message}</p>`
            }
        }
        if(!action){
            if(window.location.href.indexOf('amazon') > -1 && result.plan == 0) {
                menuHtml += `<button id="upgrade"  class="greenButton" style="padding:5px 5px !important;"> Upgrade Now </button>`

            }else if (result && !result.error) {
                menuHtml += `<button class="greenButton import-importify"> Import now </button>`
            } else {
                menuHtml += `<button class="greenButton login-importify">Login</button>`

            }
        }

        menuHtml += `</div>
                               <div class="textcontainer centeralign  instruction-content" style="display: none">
                                            <iframe width="348" height="208" src="https://www.youtube.com/embed/yJjxiupG4Sc" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen=""></iframe>
                                            <p class="title">Welcome to Importify 🎉</p>
                                            <p>This quick guide will help you get started:</p>
                                            <ul class="instructions">
                                                <li>
                                                <span>Step 1:</span>
                                                    Visit one of our <a target="_blank" href="https://importify.com/suppliers">supported websites</a> and navigate to the product page.
                                                </li>
                                                <li>
                                                <span>Step 2:</span>
                                                    Click the "Add" button on the <a target="_blank" href="https://share.cleanshot.com/ue9tyX">top left of your screen.</a>
                                                </li>
                                                <li>
                                                <span>Step 3:</span>
                                                    Click <a href="https://share.cleanshot.com/Y5Xf0B" target="_blank">"Add to your store"</a> to start the import process.
                                                </li>
                                            </ul>
                                        </div>
                                        <div class="textcontainer centeralign support-content" style="display: none">
                                            <img src="${chrome.runtime.getURL('/icons/undraw_Remote_team_re_ck1y.png')}" alt="support">
                                            <p class="title centeralign">Need Help?</p>
                                            <p class="supportText">If you need help to get started, or have trouble using our app, check our help center or contact us for support.</p>
                                            <div style="display: flex;margin-right: 10px;">
                                                <button class="greenButton contactUsButton-importify" style="margin-right: 10px;white-space: nowrap">Contact us</button>
                                                <button class="greenButton helpCenterButton-importify" style="white-space: nowrap">Help center</button>
                                            </div>
                                        </div>
                                        <div class="textcontainer centeralign importbutton-content" style="display: none">
                                            button_settings_html
                                        </div>
                                            <div class="textcontainer centeralign about-us-content" style="display: none">
                                                <p class="title aboutus">Importify Chrome Extension</p>
                                                 <p>Importify was created for Dropshippers to easily import products into your eCommerce store and fulfill orders with only a few clicks.</p>
                                                <ul class="aboutus">
                                                    <li>Import products (Us suppliers/Chinese suppliers) to your online stores</li>
                                                    <li>Product Customization - Easily modify the title, description, images, variants & prices</li>
                                                    <li>Semi-automatic order fulfillment</li>
                                                    <li>Price markup system</li>
                                                    <li>Easy supplier change</li>
                                                    <li>Supported on Shopify, Wix, WooCommerce & Jumpseller</li>
                                                    <li>24/7 Customer Support</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>`;


        if(menuHtml.indexOf("button_settings_html") > 0)
        {
            $.get(chrome.runtime.getURL('/views/button_settings.html'), function(data) {
                menuHtml = menuHtml.replace("button_settings_html", data);
                menuHtml = menuHtml.replace("importify-menu-wrapper", "importify-menu-wrapper importify-button-settings");
                $('body').append(menuHtml);
                initButtonSettings();
                // Apply saved theme to content page
                importifyApplyThemeToPage();
            });
        }
        else
        {
            $('body').append(menuHtml);
            // Apply saved theme to content page
            importifyApplyThemeToPage();
        }

        // Start progress animation after DOM is ready
        if (action == 'loader' && $('#importify-progress-popup').length) {
            setTimeout(function () {
                importifyProgressController.start();
            }, 100);
        }

    });
}

function importifyShowLoginModal()
{
    $.get(chrome.runtime.getURL('/views/login_modal.html'), function(data) {
        let data_content = data;
        data_content = data_content.replace("importify_logo_src",chrome.runtime.getURL('/icons/imlogo.png'));
        $("body").append(data_content);
    });
}

function importifyShowAmazonUpgradeModal()
{
    $.get(chrome.runtime.getURL('/views/amazon_upgrade_modal.html'), function(data) {
        let data_content = data;
        data_content = data_content.replace("importify_logo_src",chrome.runtime.getURL('/icons/importify_logo.png'));
        $("body").append(data_content);
    });
}

function importifyShowComparePricePopup()
{
    $.get(chrome.runtime.getURL('/views/price_check_popup.html'), function(data) {
        let data_content = data;
        data_content = data_content.replace("importify_logo_src",chrome.runtime.getURL('/icons/importify_logo.png'));
        $("body").append(data_content);
    });
}

function importifyShowPriceIssuePopup()
{
    $.get(chrome.runtime.getURL('/views/no_price_popup.html'), function(data) {
        let data_content = data;
        data_content = data_content.replace("importify_logo_src",chrome.runtime.getURL('/icons/importify_logo.png'));
        $("body").append(data_content);
    });
}

function importifyShowPriceEditPopup()
{
    $.get(chrome.runtime.getURL('/views/price_edit_popup.html'), function(data) {
        let data_content = data;
        data_content = data_content.replace("importify_logo_src",chrome.runtime.getURL('/icons/importify_logo.png'));
        $("body").append(data_content);
    });
}

$(document).on('click','.importify-modal .close-button', function () {
    $(".importify-modal").remove();
});
$(document).on('click','.importify-modal .close_importify_modal', function () {
    $(".importify-modal").remove();
});
$(document).on('click','.importify-modal .close_importify_popup', function () {
    $(".importify-modal").remove();
});
$(document).on('click','.importify-modal .disable_compare_price', function () {
    $('#shadow #compare_price_enabled').prop('checked', false).trigger('change');
    $(".importify-modal").remove();
});
$(document).on('click','.importify-popup-container .close-button', function () {
    $(".importify-popup-container").remove();
});
$(document).on('click','.importify-popup-container .close_importify_popup', function () {
    $(".importify-popup-container").remove();
});
$(document).on('click','.importify-popup-container .disable_compare_price', function () {
    $('#shadow #compare_price_enabled').prop('checked', false).trigger('change');
    $(".importify-popup-container").remove();
});

$(document).on('click','.greenButton.contactUsButton-importify', function () {
    window.open('https://importify.com/contact');
})
$(document).on('click','.greenButton#upgrade', function () {
    window.open('https://app.importify.net/dashboard/site/subscribe');
})
$(document).on('click', '.greenButton.helpCenterButton-importify', function () {
    window.open('https://help.importify.com/');
})
$(document).on('click', '.greenButton.login-importify', function () {
    window.open('https://app.importify.net/dashboard/login');
})
$(document).on('click', '#importify-tabmenu div', function (){
    $('#importify-tabmenu div').removeClass("active");
    $(this).addClass('active');
    var activeWidth = $(this).innerWidth();
    var itemPos = $(this).position();
    $("#importify-tabmenu .selector").css({
        "left": ($(this).index() == 0 ? "0px" : (($(this).index() - 1) * 25)+"%"),
        "width": activeWidth + "px"
    });

    $('.textcontainer').slideUp()
    if($(this).attr('title') == 'Home'){
        $('.home-content').slideDown()
    }else if($(this).attr('title') == 'Instructions'){
        $('.instruction-content').slideDown()
    }else if($(this).attr('title') == 'Importbutton'){
        $('.importbutton-content').slideDown()
    }else if($(this).attr('title') == 'Support'){
        $('.support-content').slideDown()
    }else if($(this).attr('title') == 'About Us'){
        $('.about-us-content').slideDown()
    }
})
$(document).on('click', '.greenButton.import-importify', function (){
    $('#addBtnCon').trigger('click')
    $('.importify-menu-wrapper').remove()
})
$(document).on('click', '#close-menu', function (){
    $(this).closest('.importify-menu-wrapper').remove()
})

$(document).on('click', '#close-connect-api', function (){
    $(this).closest('.importify-menu-wrapper').remove()
})

// --- AI Wizard launch (with plan + API key gate) ---
$("body").on("click", "#shadow #importify-wizard-launch-btn", function() {
    chrome.storage.sync.get(['plan'], function(syncData) {
        var plan = parseInt(syncData.plan) || 0;
        if (plan < 1) {
            createMenu('upgrade', 'This option is available only on the premium and gold plan');
            return;
        }

        // Plan is OK — check for API key
        chrome.storage.local.get('openaiApiKey', function(localData) {
            if (!localData.openaiApiKey) {
                // No API key — show the existing OpenAI API key modal
                var apiKeyModal = document.getElementById('api-key-modal');
                if (apiKeyModal) {
                    // Set flag so we know wizard triggered this
                    window._wizardAwaitingApiKey = true;
                    apiKeyModal.style.display = 'flex';

                    // Failsafe close: if ai-improve's handler isn't attached yet, add one
                    var closeBtn = document.getElementById('api-key-modal-close');
                    if (closeBtn && !closeBtn.hasAttribute('data-click-handler-attached')) {
                        closeBtn.onclick = function() {
                            apiKeyModal.style.display = 'none';
                            window._wizardAwaitingApiKey = false;
                        };
                    }

                    // Failsafe save: if ai-improve's handler isn't attached yet, add one
                    var saveBtn = document.getElementById('save-api-key');
                    if (saveBtn && !saveBtn.hasAttribute('data-click-handler-attached') && !saveBtn.hasAttribute('data-replace-save-handler-attached')) {
                        saveBtn.addEventListener('click', async function() {
                            var apiKeyInput = document.getElementById('apiKeyInput');
                            var apiKeyToTest = apiKeyInput ? apiKeyInput.value.trim() : null;
                            if (!apiKeyToTest) {
                                alert('Please enter an API key.');
                                return;
                            }
                            saveBtn.disabled = true;
                            saveBtn.textContent = 'Validating...';
                            try {
                                var response = await new Promise(function(resolve, reject) {
                                    chrome.runtime.sendMessage({ action: 'testApiKey', apiKey: apiKeyToTest }, function(resp) {
                                        if (chrome.runtime.lastError) {
                                            reject(chrome.runtime.lastError);
                                        } else {
                                            resolve(resp);
                                        }
                                    });
                                });
                                if (response && response.success) {
                                    chrome.storage.local.set({ 'openaiApiKey': apiKeyToTest }, function() {
                                        if (chrome.runtime.lastError) {
                                            alert('API Key validated, but failed to save: ' + chrome.runtime.lastError.message);
                                        } else {
                                            alert('API Key validated and saved successfully!');
                                            apiKeyModal.style.display = 'none';
                                        }
                                    });
                                } else {
                                    alert('API Key validation failed: ' + (response && response.error ? response.error : 'Please check the key and try again.'));
                                }
                            } catch (error) {
                                alert('An error occurred while validating the API key: ' + error.message);
                            } finally {
                                saveBtn.disabled = false;
                                saveBtn.textContent = 'Save';
                            }
                        });
                        saveBtn.setAttribute('data-click-handler-attached', 'true');
                    }

                    // Watch for key being saved, then launch wizard
                    var _wizardKeyObserver = setInterval(function() {
                        // Modal was closed (cancelled or saved)
                        if (apiKeyModal.style.display === 'none' || apiKeyModal.style.display === '') {
                            clearInterval(_wizardKeyObserver);
                            if (!window._wizardAwaitingApiKey) return;
                            window._wizardAwaitingApiKey = false;
                            // Check if key was actually saved
                            chrome.storage.local.get('openaiApiKey', function(d) {
                                if (d.openaiApiKey) {
                                    if (window.ImportifyAISettings) {
                                        ImportifyAISettings.ensurePersonalized({ showLanguage: true }, function() {
                                            if (typeof ImportifyWizard !== 'undefined' && ImportifyWizard.launch) {
                                                ImportifyWizard.launch();
                                            }
                                        });
                                    } else if (typeof ImportifyWizard !== 'undefined' && ImportifyWizard.launch) {
                                        ImportifyWizard.launch();
                                    }
                                }
                            });
                        }
                    }, 300);
                }
                return;
            }

            // All good — one-time personalization gate, then launch wizard
            if (window.ImportifyAISettings) {
                ImportifyAISettings.ensurePersonalized({ showLanguage: true }, function() {
                    if (typeof ImportifyWizard !== 'undefined' && ImportifyWizard.launch) {
                        ImportifyWizard.launch();
                    }
                });
            } else if (typeof ImportifyWizard !== 'undefined' && ImportifyWizard.launch) {
                ImportifyWizard.launch();
            }
        });
    });
});

function addProduct(product, map) {

    var notCheckedImages = getNotCheckedImages();
    if(!$('#multipleRadio').prop('checked')){
        for (var i in product.product.images) {
            if(notCheckedImages.indexOf(product.product.images[i].src) != -1) {
                delete product.product.images[i];
            }
        }
        // Compact sparse array — remove undefined holes left by delete
        product.product.images = product.product.images.filter(function(img) {
            return img !== undefined && img !== null;
        });
    }

    $('.change_variant_value').each(function() {
        $(this).attr('value',this.value)
    });

    if(($('#priceInputElm').length && !$('#priceInputElm').val()) || ($('#weightIn').length && !$('#weightIn').val())) {
        if ($('#priceInputElm').length && !$('#priceInputElm').val()) {
            $('#priceInputElm').css('border-color', 'red!important')
       }
        if ($('#weightIn').length && !$('#weightIn').val()) {
            $('#weightIn').css('border-color', 'red!important')
        }
        return false;
    }

    chrome.storage.sync.get(['id', 'handle', 'StoreUr'], function (result) {
        if(!result.StoreUr) {
            geImportifyParams();
        }
    });

    if(!importifyAffiliate && (href.indexOf('amazon') > -1 || href.indexOf('aliexpress') > -1)) {
        affiliate = '';
        aliexpressAffiliate  = '';
    }
    var changed_variants = {};
    importifyOldPriceInputElmValue = $('#oldPriceInputElm').val();

    if($('#shadow #price_switch:checked').length == 0) {
        if(edit_site())
        {
            if(window.location.href.indexOf("etsy.com") > -1 || window.location.href.indexOf("aliexpress.com") > -1 || window.location.href.indexOf("aliexpress.us") > -1 || window.location.href.indexOf("amazon.") > -1 || window.location.href.indexOf("walmart.") > -1 || window.location.href.indexOf("alibaba.com") > -1)
            {
                
                var newData = variants(product.product.variants,product.product.options, map, product.product.images, true );
            }
            else
            {
                var newData = variants(product.product.variants,product.product.options, map, product.product.images, false );
            }

            if(typeof(newData) !== "undefined" && !$.isEmptyObject(newData.images)) {
                product.product.images = newData.images;
            }

                if(product.product.variants.length > 1 && !$.isEmptyObject(newData.variants))
                {
                    product.product.variants = newData.variants;
                } else if(product.product.variants.length > 1) {
                    if(!isNaN(parseFloat(importifyOldPriceInputElmValue))) {
                        product.product.variants[0].compare_at_price = importifyOldPriceInputElmValue;
                    } else {
                        product.product.variants[0].compare_at_price = importifyChangeCompareAtPrice(product.product.variants[0].price);
                    }
                    if(!isNaN(parseFloat(importifyPriceInputElmValue))) {
                        product.product.variants[0].price = importifyPriceInputElmValue;
                    } else {
                        product.product.variants[0].price = importifyChangePrice(product.product.variants[0].price);
                    }
                }
                else if(product.product.variants.length > 0 && $.isEmptyObject(newData.variants))
                {
                    if(parseFloat(product.product.variants[0].price) !== parseFloat($("#priceInputElm").val()))
                    {
                        product.product.variants[0].compare_at_price = importifyChangeCompareAtPrice(product.product.variants[0].price);
                        product.product.variants[0].price = importifyChangePrice(product.product.variants[0].price);
                    }
                }


        }
    }
    if($('#shadow #price_switch').prop('checked')) {

        let checkedImages = [];
        let uncheckedImages = [];
        $('#shadow .include_variant:checked').each(function () {
            checkedImages.push($(this).closest('tr').find('div.select-img img').attr('src'));
            var image_file = $(this).closest('tr').find('div.select-img img').attr('src');
            $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").attr("checked", "checked");
            $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").prop("checked", true);
        });

        $('#importify_images input:checked').each(function () {
            checkedImages.push($(this).closest('div.flexes').find('img').attr('src'));
        });
        /*$('.include_variant:not(:checked)').each(function () {
         let image_src = $(this).closest('tr').find('div.select-img img').attr('src');
         if(checkedImages.indexOf(image_src) === -1) {
         uncheckedImages.push(image_src);
         }
         });*/

        if(typeof(window.importify_single_select) !== "undefined" && window.importify_single_select)
        {
            if(checkedImages.length > 0)
            {
                var tmp_images = [];

                for (var i = 0; i < checkedImages.length; i++)
                {
                    var tmp_object = {};
                    tmp_object.src = checkedImages[i];
                    tmp_images.push(tmp_object);
                }

                product.product.images = tmp_images;
            }
        }
        if($('#shadow .include_variant:not(:checked)').length) {


            $.each(product.product.images, function (i, img) {
                if(typeof(img) !== "undefined" && img.hasOwnProperty('src')) {
                    if(checkedImages.indexOf(img.src) === -1) {
                        delete  product.product.images[i];
                    }
                }
            });
            // Compact sparse array — remove undefined holes left by delete
            product.product.images = product.product.images.filter(function(img) {
                return img !== undefined && img !== null;
            });
            let afterUncheckImages = [];
            let afterUncheckImagesMap = {};
            let index = 0;
            $.each(product.product.images, function (i, img) {
                if(typeof(img) !== "undefined" && img.hasOwnProperty('src') && img.src.length) {
                    afterUncheckImages.push(img.src);
                    afterUncheckImagesMap[i] = index++;
                }
            });
            if(afterUncheckImages.length) {
                for(let i in image_dropdown_chosed) {
                    image_dropdown_chosed[i] = afterUncheckImagesMap[image_dropdown_chosed[i]];
                }
            }
        }
    }


    if(edit_site() && !$('#multipleRadio').prop('checked')) {
        for(var i in product.product.variants) {
            var tr = $('#shadow .include_variant_'+i).closest('tr');
            var title_arr = [];
            tr.find('.change_variant_value').each(function (key) {
                var oldval = $(this).attr('data-oldvalue');
                var newval = $(this).val();

                product.product.variants[i]['option' + (parseInt(key)+1)] = newval;
                title_arr.push(newval);
            });
            if(title_arr.length) {
                product.product.variants[i]['title'] = title_arr.join(' | ');
            }
        }
        if (maping_variant_names.length ) {
            $.each(maping_variant_names , function (i, v) 
            {
                if(typeof(v) !== "undefined" && typeof(v["id"]) !== "undefined")
                {
                    product.product.options[v["id"]-1]= {'name': v["value"]};
                }
            });
        }
        for (var opt in maping_variant_values) {
            changed_variants[opt] = [];
            for(var key in maping_variant_values[opt]) {
                changed_variants[opt].push({"name" : key, "value" :  maping_variant_values[opt][key]});
            }
        }
    }

    if(priceInputElmUpdate) {
        product.product.fixed_price =  $('#shadow .fixed_price').val();
        product.product.pricePercentage =  $("#shadow .price-percentage").val();
    } else {
        product.product.fixed_price = 0;
        product.product.pricePercentage = 0;
    }
    if(oldPriceInputElmUpdate) {
        product.product.fixed_cp =  $('#shadow .fixed_cp').val();
        product.product.cp =  $("#shadow .compare-price").val();
        product.product.amountMarkupPrice =  $("#shadow .amountMarkupPrice").val();
        product.product.fixedAmountMarkupPrice =  $("#shadow .amountMarkupCp").val();
    } else {
        product.product.fixed_cp =  0;
        product.product.cp =  0;
        product.product.amountMarkupPrice =  0;
        product.product.fixedAmountMarkupPrice = 0;
    }
    product.product.markup_type_price =  $("#shadow #markupType_price").val();
    product.product.markupType_cp =  $("#shadow #markupType_cp").val();
    var source = window.location.hostname.split('.')
    source = source[source.length-2].trim();
    product.product.metafields =  [
        {
            "key": "Source",
            "value": source,
            "type": "string",
            "namespace": "global"
        }
    ]

    // Inject wizard SEO metafields (page title + meta description)
    if (window._wizardSeoMeta) {
        if (window._wizardSeoMeta.pageTitle) {
            product.product.metafields.push({
                "key": "title_tag",
                "value": window._wizardSeoMeta.pageTitle,
                "type": "string",
                "namespace": "global"
            });
        }
        if (window._wizardSeoMeta.metaDescription) {
            product.product.metafields.push({
                "key": "description_tag",
                "value": window._wizardSeoMeta.metaDescription,
                "type": "string",
                "namespace": "global"
            });
        }
        console.log('Importify: SEO metafields being sent:', JSON.stringify(product.product.metafields));
        window._wizardSeoMeta = null; // clean up
    }

    // GUI meta description fallback (only if wizard didn't already set one)
    var guiMetaDesc = ($('#shadow #gui-meta-description').val() || '').trim();
    if (guiMetaDesc) {
        var alreadyHasDescTag = false;
        for (var mi = 0; mi < product.product.metafields.length; mi++) {
            if (product.product.metafields[mi].key === 'description_tag') {
                alreadyHasDescTag = true;
                break;
            }
        }
        if (!alreadyHasDescTag) {
            product.product.metafields.push({
                "key": "description_tag",
                "value": guiMetaDesc,
                "type": "string",
                "namespace": "global"
            });
        }
    }

    if($('#shadow #price-cent').val() == 'off'){
        product.product.cent = '';
    } else {
        product.product.cent = $('#shadow #price-cent').val();
    }
    if(product.product.title && product.product.title.length > 255) {
        product.product.title = product.product.title.substr(0, 255);
    }
    if(!$('#shadow #compare_price_enabled').prop('checked')) {
        $.each(product.product.variants, function (i, variant) {
            delete product.product.variants[i].compare_at_price;
        })
    }
    // Work on a shallow copy to avoid destructive mutation of the global optAndImages
    var optCopy = optAndImages.slice();
    if($('#shadow .unselect_option').not(':checked').length)
    {
        if(typeof(window.importify_single_select) !== "undefined" && window.importify_single_select)
        {
        }
        else
        {
            product.unchecked = true
            var uncheckedKeys = [];

            $('#shadow .unselect_option').not(':checked').each(function (key, value) {
                if($(this).prop('checked') == false){
                    uncheckedKeys.push(parseInt($(this).attr('data-optionkey'))-1)
                }
                else
                {

                }
            })

            for (var i = uncheckedKeys.length -1; i >= 0; i--){
                optCopy.splice(uncheckedKeys[i],1);
            }
        }

        product = getVariants(optCopy, product.product.variants[0]['price'], product.product.variants[0]['compare_at_price'], product )

        if(window.location.href.indexOf("aliexpress.") > 0 && window.importifyAliexpressVaraintPrices)
        {
            let checkedKeys = [];
            $('#shadow .unselect_option:checked').each(
                function()
                {
                    checkedKeys.push(parseInt($(this).attr('data-optionkey')));
                }
            );
            product.product.variants = importifyMapAliexpressVariantPricesUnselect(product.product.variants, checkedKeys);
            
        }

        if($('#switch').is(':checked')){
            $.each(product.product.variants,function(i,v){
                if($('input.sku_'+i).val().length>0){
                    v.sku= $('input.sku_'+i).val()

                }if($('input.barcode_'+i).val().length>0){
                    v.barcode=$('input.barcode_'+i).val()
                }
            })
        } else{
            $.each(product.product.variants,function(i,v){
                if($('#sku_global').val().length>0){
                    v.sku= $('#sku_global').val()
                }if($('#barcode_global').val().length>0){
                    v.barcode=$('#barcode_global').val()
                }
            })
        }
        if($('#shadow #var_price input.include_variant').length>0) {
            if (!$('#shadow input.include_variant').is(':checked')) {
                product.product.options = '';
            } else {
                product.product.variants = $.grep(product.product.variants,function(el,i)
                {
                    var result = false;
                    $("#shadow #var_price table tbody tr .include_variant:checked").each(
                        function()
                        {
                            if(typeof(el.option1) !== "undefined" && ($(this).parent().parent().find("input[data-oldvalue='"+escapeJQuerySelector(el.option1)+"']").length > 0 || $(this).parent().parent().find("input[value='"+escapeJQuerySelector(el.option1)+"']").length > 0))
                            {
                                if(typeof(el.option2) !== "undefined")
                                {
                                    if(($(this).parent().parent().find("input[data-oldvalue='"+escapeJQuerySelector(el.option2)+"']").length > 0 || $(this).parent().parent().find("input[value='"+escapeJQuerySelector(el.option2)+"']").length > 0))
                                    {
                                        if(typeof(el.option3) !== "undefined")
                                        {
                                            if(($(this).parent().parent().find("input[data-oldvalue='"+escapeJQuerySelector(el.option3)+"']").length > 0 || $(this).parent().parent().find("input[value='"+escapeJQuerySelector(el.option3)+"']").length > 0))
                                            {
                                                result=true;
                                                return false;
                                            }
                                            else
                                            {
                                                result=false;
                                                return true;
                                            }
                                        }

                                        result=true;
                                        return false;
                                    }
                                    else
                                    {
                                        result=false;
                                        return true;
                                    }
                                }

                                result=true;
                                return false;
                            }
                        }
                    );

                    return result;
                })
            }
        }
    }

    if(product.product.options !== undefined){
        if(product.product.options.length > 3){
            var optCopy2 = optAndImages.slice();
            optCopy2.pop();

            product = getVariants(optCopy2, product.product.variants[0]['price'], product.product.variants[0]['compare_at_price'], product )
            if($('#switch').is(':checked')){
                $.each(product.product.variants,function(i,v){
                    if($('input.sku_'+i).val().length>0){
                        v.sku= $('input.sku_'+i).val()

                    }if($('input.barcode_'+i).val().length>0){
                        v.barcode=$('input.barcode_'+i).val()
                    }
                })
            } else{
                $.each(product.product.variants,function(i,v){
                    if($('#sku_global').val().length>0){
                        v.sku= $('#sku_global').val()
                    }
                    if($('#barcode_global').val().length>0){
                        v.barcode=$('#barcode_global').val()
                    }
                })
            }
            if($('#shadow #var_price input.include_variant').length>0) {
                if (!$('#shadow input.include_variant').is(':checked')) {
                    product.product.options = '';
                } else {
                    product.product.variants = $.grep(product.product.variants,function(el,i) {
                        if(!$('#shadow input.include_variant_'+i).is(':checked')) {
                            return false
                        }
                        return true;
                    })
                }
            }
        }

    }
    if($('#keep_images').length && $('#keep_images').prop('checked') == true){
        product.product.images = product.product.images.concat(productDataShopify.images)
    }
    if(product.product.options && product.product.options.length){
        var options = [];
        $.each(product.product.options, function (key, val) {
            if(val.name.indexOf('/')>-1){
                var option = {name:val.name.replace(/\s/g, '')}
                options.push(option)
            }else{
                options.push(val)
            }
        })
        product.product.options = options
    }
    $("#addBtnCon, #shadow").hide();
    importifyImportInProgress = true;
    window.product = product;
    createMenu('loader')
    if(wooc) {
        $('#loader-importify').css('display', 'unset');
    }
    if(href.indexOf('chinabrands') > -1) {
        additional_images = [];
    }
    for(var i in product.product.images) {
        if(product.product.images[i] !== undefined && product.product.images[i].src) {
            if(href.indexOf('globalsources') < 0) {
                product.product.images[i].src = product.product.images[i].src.replace('http:/', 'https:/');
            }
            product.product.images[i].src = product.product.images[i].src.replace('https://www.dhresource.com/100x100/', 'https://www.dhresource.com/')
            if( product.product.images[i].src[0] == '/') {
                product.product.images[i].src =  'https:'+product.product.images[i].src;
            }
        }
    }

    product.shopify_product_id = productId;

    if(href.indexOf('amazon.')>-1 && affiliate.length) {
        var region = href.split('amazon.')[1];
        region = region.split('/')[0];
        chrome.runtime.sendMessage({
            command : "affiliate",
            affiliate: JSON.stringify({affiliate: affiliate, region: region})
        },function (result) {});
    }
    if(href.indexOf('aliexpress') > -1 && aliexpressAffiliate.length) {
        chrome.runtime.sendMessage({
            command: 'aliexpressAffiliate',
            data: aliexpressAffiliate
        }, function () {});
    }
    if(href.indexOf('amazon.')> -1 && product.product.images.length > 100) {
        if(product.hasOwnProperty('countMap') && product.countMap > 100) {
            product.product.images = product.product.images.slice(0, 50);
        }
    }

    if($('#shadow #price_switch').is(':checked'))
    {
        for(var i in product.product.variants) {
            var tr = undefined;
            $("#shadow #var_price table tbody tr .include_variant:checked").each(
                function()
                {
                    let option_1_value = "";
                    if(typeof(product.product.variants[i].option1) !== "undefined")
                    {
                        option_1_value = escapeJQuerySelector(product.product.variants[i].option1);
                    }

                    if(typeof(product.product.variants[i].option1) !== "undefined" && ($(this).parent().parent().find("input[data-oldvalue='"+option_1_value+"']").length > 0 || $(this).parent().parent().find("input[value='"+option_1_value+"']").length > 0))
                    {
                        if(typeof(product.product.variants[i].option2) !== "undefined")
                        {
                            let option_2_value = escapeJQuerySelector(product.product.variants[i].option2);

                            if(($(this).parent().parent().find("input[data-oldvalue='"+option_2_value+"']").length > 0 || $(this).parent().parent().find("input[value='"+option_2_value+"']").length > 0))
                            {
                                if(typeof(product.product.variants[i].option3) !== "undefined")
                                {
                                    let option_3_value = escapeJQuerySelector(product.product.variants[i].option3);

                                    if(($(this).parent().parent().find("input[data-oldvalue='"+option_3_value+"']").length > 0 || $(this).parent().parent().find("input[value='"+option_3_value+"']").length > 0))
                                    {
                                        tr=$(this).parent().parent();
                                        return false;
                                    }
                                    else
                                    {
                                        return true;
                                    }
                                }

                                tr=$(this).parent().parent();
                                return false;
                            }
                            else
                            {
                                return true;
                            }
                        }

                        tr=$(this).parent().parent();
                        return false;
                    }
                }
            );

            if(typeof(tr) !== "undefined")
            {
                var title_arr = [];
                tr.find('.change_variant_value:not(:disabled)').each(function (key) {
                    var oldval = $(this).attr('data-oldvalue');
                    var newval = $(this).val();

                    if(typeof(product.product.variants[i]['option' + (parseInt(key)+1)]) !== "undefined")
                    {
                        product.product.variants[i]['option' + (parseInt(key)+1)] = newval;
                        title_arr.push(newval);

                        $.each(map, function(k,v)
                        {
                            if(map[k].val == oldval)
                            {
                                map[k].val = newval;
                            }
                        });
                    }
                });
                if(title_arr.length >1) {
                    product.product.variants[i]['title'] = title_arr.join(' | ');
                }
                else if(title_arr.length > 0)
                {
                    product.product.variants[i]['title'] = title_arr[0];
                }

                if(typeof(tr.find("img").attr("data-custom-image")) !== "undefined")
                {
                    product.product.variants[i]['custom_image'] = tr.find("img").attr("data-custom-image").replace("_.webp","");
                }

                // Read manual price from variant table input
                var priceInput = tr.find('td').eq(-1).find('input');
                if(priceInput.length && priceInput.val() !== undefined && priceInput.val().length > 0) {
                    product.product.variants[i]['price'] = priceInput.val();
                }
            }
        }

        $.each(map, function(k,v)
        {
            let image_found = false;
            $.each(product.product.images, function(image_index,image_value)
                {
                    if(typeof(image_value) !== "undefined" && typeof(map[k].img) !== "undefined" && image_value.src.indexOf("://") > -1 && (map[k].img == image_value.src || image_value.src.indexOf(map[k].img) > -1 || map[k].img.indexOf(image_value.src) > -1))
                    {
                        map[k].index=image_index;
                        image_found = true;
                        return false;
                    }
                }
            );

            if(!image_found)
            {
               map[k].index =  product.product.images.push({src: map[k].img})-1;
            }
        }
        );

        // Rebuild image_dropdown_chosed from actual visible variant rows
        // This ensures correct product.product.images indices after option deselection,
        // variant filtering, or image remapping
        image_dropdown_chosed = {};
        $('#shadow #var_price table tbody tr:visible .include_variant:checked').each(function(idx) {
            var $row = $(this).closest('tr');
            var imgSrc = $row.find('.select-img img').attr('src');
            if (imgSrc) {
                for (var j = 0; j < product.product.images.length; j++) {
                    if (product.product.images[j] && product.product.images[j].src &&
                        (product.product.images[j].src === imgSrc ||
                         product.product.images[j].src.indexOf(imgSrc) > -1 ||
                         imgSrc.indexOf(product.product.images[j].src) > -1)) {
                        image_dropdown_chosed[idx] = j;
                        break;
                    }
                }
            }
        });
    }
    else
    {
        if(!$("#multipleRadio").is(':checked'))
        {
            $.each(map, function(k,v)
            {
                var image_found = false;
                $.each(product.product.images, function(image_index,image_value)
                    {
                        if(typeof(image_value) !== "undefined" && image_value != null && typeof(map[k]) !== "undefined"   && typeof(map[k].img) !== "undefined" && map[k].img != null && image_value.src.indexOf("://") > -1 &&  (map[k].img == image_value.src || image_value.src.indexOf(map[k].img) > -1 || map[k].img.indexOf(image_value.src) > -1))
                        {
                            map[k].index=image_index;
                            image_found = true;
                            return false;
                        }
                    }
                );

                // If variant image not found in product images, add it (same as Select Variants path)
                if(!image_found && typeof(map[k]) !== "undefined" && typeof(map[k].img) !== "undefined" && map[k].img != null && map[k].img.length > 0)
                {
                    map[k].index = product.product.images.push({src: map[k].img}) - 1;
                }
            });
        }
    }

    // Deduplicate user-edited variant option combinations.
    // Placed AFTER both DOM-reading passes (lines 925 and 1240) so that no
    // subsequent DOM read can overwrite the dedup suffix.
    if (product.product.variants && product.product.variants.length > 1) {
        var _seenCombos = {};
        for (var _vi = 0; _vi < product.product.variants.length; _vi++) {
            var _v = product.product.variants[_vi];
            var _combo = (_v.option1 || '') + '|||' + (_v.option2 || '') + '|||' + (_v.option3 || '');
            if (_seenCombos[_combo] !== undefined) {
                _seenCombos[_combo]++;
                if (_v.option1) {
                    _v.option1 = _v.option1 + ' ' + _seenCombos[_combo];
                } else if (_v.option2) {
                    _v.option2 = _v.option2 + ' ' + _seenCombos[_combo];
                } else if (_v.option3) {
                    _v.option3 = _v.option3 + ' ' + _seenCombos[_combo];
                }
                _v.title = [_v.option1, _v.option2, _v.option3].filter(Boolean).join(' | ');
            } else {
                _seenCombos[_combo] = 1;
            }
        }
    }

    $.each(product.images, function(k, v) {
        if(typeof(v) !== "undefined" && typeof(v.src) !== "undefined" && v.src.length > 0)
        {
            // if(window.location.href.indexOf("taobao") < 0)
            // {
                v.src = v.src.replace("_.webp","");
            //}
        }
    });
    $.each(product.product.images, function(k, v) {
        if(typeof(v) !== "undefined")
        {
            if(window.location.href.indexOf("shopee") > -1 || window.location.href.indexOf("kohls") > -1)
            {
                v.src = v.src.replace("_.webp","");
                v.alt = k;
            }
            else if(window.location.href.indexOf("costco.") > -1)
            {
                v.alt = k;
            }
            else if(window.location.href.indexOf("macys.com") > -1)
            {
                // Macy's uses Scene7 .tif URLs — bypass extension whitelist
                v.alt = k;
            }
            else if(window.location.href.indexOf("shein") < 0)
            {

                if(v.src.indexOf(".jpg") > -1 || v.src.indexOf(".JPG") > -1 || v.src.indexOf(".png") > -1 || v.src.indexOf(".jpeg") > -1 || v.src.indexOf(".Jpeg") > -1 || v.src.indexOf(".webp") > -1)
                {
                    // if(window.location.href.indexOf("taobao") < 0)
                    // {
                        v.src = v.src.replace("_.webp","");
                    //}
                    
                    v.alt = k;
                }
                else
                {
                    delete product.product.images[k];
                }
            }
            else if(window.location.href.indexOf("shein") > -1)
            {
                v.alt = k;
            }
        }
    });
    $.each(map, function(k, v) {
        if(typeof(v) !== "undefined")
        {
            if(typeof(v.img) !== "undefined" && v.img != null)
            {
                // if(window.location.href.indexOf("taobao") < 0)
                // {
                    v.img = v.img.replace("_.webp","");
                // }
            }
        }
    });

    if(href.indexOf('etsy.')> -1 || href.indexOf('aliexpress.') > -1)
    {
        image_dropdown_chosed = [];
    }

    var keep_images = false;

    if($("#keep_images"))
    {
        if($("#keep_images").is(":checked"))
        {
            keep_images = true;
        }
    }

    // Check If We have more then 4 options for the product
    if(typeof(product.product.options) !== "undefined" && product.product.options.length > 3)
    {
        

        for (var i = 4; i < product.product.options.length+1; i++) 
        {
            for (var j = 0; j < product.product.variants.length; j++) 
            {
                if(typeof(product.product.variants[j]["option"+i]) !== "undefined")
                {
                    delete(product.product.variants[j]["option"+i]);
                }
            }
        }

        product.product.options = product.product.options.slice(0,3);

    }   

    // Adding New Ali Vesion Data
    if(typeof(importifyAliexpressObj) !== "undefined" && typeof(importifyAliexpressObj.api_parse_result) !== "undefined")
    {
        product.product_source = "ali_api";
        product.aliObjData = importifyAliexpressObj;
    }

    // Checking if the product has a single variant and no sku
    if(product.product.variants.length == 1)
    {
        if(product.product.variants[0].sku.length < 1)
        {
           product.product.variants[0].sku = product.product.sku;
        }
    }

    // Ensure main_image is at position 0 in the images array.
    // The variants() function reorders images with variant images first,
    // which can push the user's selected main image to a non-zero position.
    // Strip _.webp from both sides since image srcs get _.webp removed earlier (line ~1405)
    // but main_image from #main_image_path may still contain it.
    if (product.product.main_image && product.product.images && product.product.images.length > 1) {
        var _mainSrc = product.product.main_image.replace("_.webp", "");
        var _mainIdx = -1;
        for (var _mi = 0; _mi < product.product.images.length; _mi++) {
            if (product.product.images[_mi] && product.product.images[_mi].src &&
                product.product.images[_mi].src.replace("_.webp", "") === _mainSrc) {
                _mainIdx = _mi;
                break;
            }
        }
        if (_mainIdx > 0) {
            var _mainImg = product.product.images.splice(_mainIdx, 1)[0];
            product.product.images.unshift(_mainImg);
        }
        // Also clean main_image so backend gets a consistent URL
        product.product.main_image = _mainSrc;
    }


    // Strip aliObjData before sending — background.js only needs product_source flag,
    // not the raw API response (which can be several MB and crash sendMessage)
    var _savedAliObjData = product.aliObjData;
    delete product.aliObjData;

    // Step 1: Ping background to confirm service worker is alive
    chrome.runtime.sendMessage({command: "importify_bg_ping"}, function(pingResp) {
        var _pingErr = chrome.runtime.lastError;
        if (_pingErr || !pingResp || !pingResp.alive) {
            console.error('Importify: Background service worker not responding!', _pingErr ? _pingErr.message : 'no response');
            importifyProgressController.abort();
            $(".importify-menu-wrapper").remove();
            createMenu('unset', 'Extension error — please reload the extension from chrome://extensions and try again.');
            if (_savedAliObjData) product.aliObjData = _savedAliObjData;
            return;
        }

        // Step 2: Safety timeout
        var _importTimedOut = false;
        var _importTimeout = setTimeout(function() {
            _importTimedOut = true;
            console.error('Importify: Import timed out after 90 seconds — background never responded');
            importifyProgressController.abort();
            $(".importify-menu-wrapper").remove();
            createMenu('unset', 'Import timed out. The server may be busy — please try again.');
        }, 90000);

        // Step 3: Send addProduct
        try {
    chrome.runtime.sendMessage({
        command : "addProduct",
        data : product,
        map : map,
        image_dropdown_chosed: image_dropdown_chosed,
        maping_variants: changed_variants,
        link : location.href,
        keep_images: keep_images
    }, function(response) {
        clearTimeout(_importTimeout);
        if (_importTimedOut) return;
        responseCunt++;
        if (!response) {
            console.warn('Importify: No response from background');
            importifyProgressController.abort();
            $(".importify-menu-wrapper").remove();
            createMenu('unset', 'Import failed. Please try again or contact support.');
            return;
        }
        if (response.status == "ok" || (typeof(response.id) !== "undefined" && response.id !== "")) {
            var store = localStorage.getItem('StoreUrl');
            setTimeout(function () {
                chrome.storage.sync.get(['id', 'handle','store_platform', 'StoreUr', 'dest_type', 'store_token'], function (result)
                {
                    var store_platform = result.store_platform
                    if(result.id == "")
                    {
                        $("#shadow").remove();
                        createMenu('unset','Unable to add this product.')
                        return false;
                    }

                    if(result.dest_type == "wix")
                    {
                        store = result.StoreUr;
                        var url = "";
                        var handle = result.handle;
                    }
                    else if(result.dest_type == "bigcommerce")
                    {
                        store = result.StoreUr;
                        var url = "";
                        var handle = "https://" + store + "/" + result.handle;
                    }
                    else
                    {
                        if(result.handle.indexOf('jumpseller')>-1){
                            store = result.StoreUr;
                            var url = "https://"+store+".jumpseller.com/admin/en/products/edit/"+result.id;
                            var handle = result.handle;
                        }else if(result.StoreUr.indexOf('https')<0){
                            store = result.StoreUr;
                            var url = "https://"+store+'/admin/products/'+result.id;
                            var handle;
                            if(productHandle.length) {
                                handle = productHandle;
                                productHandle = '';
                            }else {
                                handle = "https://"+store+'/products/'+result.handle;
                            }
                        }else{
                            store = result.StoreUr;
                            var url = store+'/wp-admin/post.php?post='+result.id+'&action=edit';
                            var handle;
                            handle = store+'/products/'+result.handle;
                        }
                    }
                    $.each(multiVariantsNames,function(key, varName)
                    {
                        if(typeof(varName) !== "undefined")
                        {
                            if(result.handle.replace(/-/g, " ").indexOf(varName.toLowerCase().trim())>-1){
                                successData.push({name:varName, url:url, handle:handle})
                                //multiVariantsNames.splice(key,1);
                            }
                        }
                    })


                    if(!single){
                        setTimeout(function () {
                            if(successData.length == responseCunt && multiVariantsNames.length == 0){
                                clearInterval(interval);
                                $("#shadow").remove();
                                if(product.product.published === "false")
                                {
                                    handle = "";
                                }
                                importifyProgressController.completeAll(function () {
                                    var _btns = [{label: 'Import List', href: 'https://app.importify.net/dashboard/products/index', primary: true}, {label: 'Done', action: 'close'}];
                                    $('.home-content').html(buildImportSuccessHtml({productData: product.product, buttons: _btns, isDraft: product.product.published === "false"}));
                                });
                            }
                            else
                            {
                                clearInterval(interval);
                                $("#shadow").remove();
                                if(product.product.published === "false")
                                {
                                    handle = "";
                                }
                                importifyProgressController.completeAll(function () {
                                    var _btns = [{label: 'Import List', href: 'https://app.importify.net/dashboard/products/index', primary: true}, {label: 'Done', action: 'close'}];
                                    $('.home-content').html(buildImportSuccessHtml({productData: product.product, buttons: _btns, isDraft: product.product.published === "false"}));
                                });
                            }
                        },1000)

                    }else{
                        $("#shadow").remove();
                        if(product.product.published === "false")
                        {
                            handle = "";
                        }
                        var _successBtns = [];
                        if(product.product.published == "true"){
                            _successBtns.push({label: 'View', href: handle, primary: true});
                        }
                        if(store_platform != "4" && store_platform != "3"){
                            _successBtns.push({label: 'Edit', href: url});
                        }
                        _successBtns.push({label: 'Import List', href: 'https://app.importify.net/dashboard/products/index'});
                        _successBtns.push({label: 'Done', action: 'close'});

                        importifyProgressController.completeAll(function () {
                            $('.home-content').html(buildImportSuccessHtml({
                                productData: product.product,
                                buttons: _successBtns,
                                isDraft: product.product.published === "false"
                            }));
                        });
                    }
                });
            }, 1000);
        }
        else if(response.status == "woo_not_ok")
        {
            $("#shadow").remove();
            if(typeof(response.woo_error) !== "undefined")
            {
                importifyProgressController.abort();
                $('.home-content').html(buildImportErrorHtml(response.woo_error));
            }
            else
            {
                importifyProgressController.abort();
                $('.home-content').html(buildImportErrorHtml());
            }

        }
        else {
            importifyProgressController.abort();
            $('.home-content').html(buildImportErrorHtml('Unable to add this product.'));
        }
    });
    } catch(sendErr) {
        clearTimeout(_importTimeout);
        console.error('Importify: sendMessage failed (message may be too large)', sendErr);
        importifyProgressController.abort();
        $(".importify-menu-wrapper").remove();
        createMenu('unset', 'Import failed — product data may be too large. Please try again.');
    }

    }); // end ping callback

    // Restore aliObjData in case it's needed elsewhere
    if (_savedAliObjData) product.aliObjData = _savedAliObjData;

}
$(document).on('click', '.open-link', function () {
    window.open($(this).attr('data-href'))
})
// "Done" button — close the import popup
$(document).on('click', '[data-action="close"]', function () {
    $('.importify-menu-wrapper').remove();
})
function getProductDescriptionZonify() {
    var desc = ''
    let facts_desktop_feature = false;

    if($("#productOverview_feature_div").length > 0 && $("#productOverview_feature_div").text().trim().length > 0)
    {
        let tmp_html = "";
        desc = $("#productOverview_feature_div").clone();

        if($(desc).find("#poExpander").length > 0)
        {
            if($(desc).find("#poExpander table").length)
            {
                tmp_html += "<p>";
                $(desc).find("#poExpander table tr").each(
                    function()
                    {
                        if($(this).find("td").eq(1).find("script").length > 0)
                        {
                            let tmp_td_clone = $(this).find("td").eq(1).clone();
                            $(tmp_td_clone).find("script").remove();
                            if($(tmp_td_clone).find(".a-truncate-full").length > 0)
                            {
                                tmp_html += "<strong>"+$(this).find("td").eq(0).text().trim()+":</strong> "+$(tmp_td_clone).find(".a-truncate-full").text().trim()+"<br>";
                            }
                            else
                            {
                                tmp_html += "<strong>"+$(this).find("td").eq(0).text().trim()+":</strong> "+$(tmp_td_clone).text().trim()+"<br>";
                            }
                        }
                        else
                        {
                            tmp_html += "<strong>"+$(this).find("td").eq(0).text().trim()+":</strong> "+$(this).find("td").eq(1).text().trim()+"<br>";
                        }
                    }
                );

                tmp_html += "</p>";
            }
            else
            {
                tmp_html = desc.html();
            }
        }
        else if($(desc).find("table").length > 0)
        {
            if($(desc).find("table").length)
            {
                tmp_html += "<p>";
                $(desc).find("table tr").each(
                    function()
                    {
                        tmp_html += "<strong>"+$(this).find("td").eq(0).text().trim()+":</strong> "+$(this).find("td").eq(1).text().trim()+"<br>";
                    }
                );

                tmp_html += "</p>";
            }
        }
        else
        {
            tmp_html = desc.html();
        }

        

        if($("#featurebullets_feature_div").length > 0)
        {
            let tmp_desc_part = "";
            desc = $("#featurebullets_feature_div ul").clone();

            $(desc).find("li").each(
                function()
                {
                    tmp_desc_part += $(this).text().trim()+"<br>";
                }
            );

            if(tmp_desc_part.length > 0)
            {
                tmp_html += "<p>"+tmp_desc_part+"</p>";
            }
            else
            {
                tmp_html += desc.html();
            }

        }
        desc = tmp_html;
        facts_desktop_feature = true;
    }
    else if($("#productFactsDesktop_feature_div").length > 0)
    {

        desc = $("#productFactsDesktop_feature_div").clone();

        if($("#productFactsDesktop_feature_div .a-expander-container").length > 0)
        {
            desc = $("#productFactsDesktop_feature_div .a-expander-container .a-expander-content").clone();
        }



        if($(desc).find("h3.product-facts-title").length > 0)
        {

            facts_desktop_feature = true;
            var tmp_html = document.createElement("div");

            for (var i = 0; i < $(desc).find("h3.product-facts-title").length; i++)
            {
                $(tmp_html).append($(desc).find("h3.product-facts-title").eq(i).clone());

                if($(desc).find("h3.product-facts-title").eq(i).next()[0].nodeName == "UL")
                {
                    var tmp_list = "<p>";
                    $(desc).find("h3.product-facts-title").eq(i).next().find("li").each(
                        function()
                        {
                            tmp_list += $(this).text().trim()+"<br>";
                        }
                    );
                    tmp_list += "</p>";

                    $(tmp_html).append(tmp_list);
                }
            }

            desc = $(tmp_html).html();
        }
    }
    else if($("#productFactsDesktopExpander").length > 0 && $("#productFactsDesktopExpander").text().trim().length > 0)
    {
        // Newer Amazon layout (2025+): Style attributes + "About this item" bullets
        // live inside #productFactsDesktopExpander. Combine with #item_details for full description.
        facts_desktop_feature = true;
        var expanderClone = $("#productFactsDesktopExpander").clone();
        $(expanderClone).find("script, style").remove();
        var tmp_html = document.createElement("div");

        // 1. Extract Style / attribute key-value pairs (Fabric type, Care instructions, Origin, etc.)
        var styleGrid = $(expanderClone).find("div.a-section").first();
        if(styleGrid.length > 0 && styleGrid.find(".a-fixed-left-grid").length > 0)
        {
            var tmp_style = "<p>";
            var styleFound = 0;
            styleGrid.find(".a-fixed-left-grid").each(function()
            {
                var cols = $(this).find(".a-fixed-left-grid-col");
                if(cols.length >= 2)
                {
                    var label = $(cols).eq(0).text().trim();
                    var value = $(cols).eq(1).text().trim();
                    if(label && value)
                    {
                        tmp_style += "<strong>"+label+":</strong> "+value+"<br>";
                        styleFound++;
                    }
                }
            });
            tmp_style += "</p>";
            if(styleFound > 0) $(tmp_html).append(tmp_style);
        }

        // 2. Extract "About this item" bullet points
        var aboutH3 = $(expanderClone).find("h3.product-facts-title");
        if(aboutH3.length > 0)
        {
            for(var ati = 0; ati < aboutH3.length; ati++)
            {
                var nextUl = aboutH3.eq(ati).next("ul");
                if(nextUl.length > 0)
                {
                    var tmp_bullets = "<p>";
                    nextUl.find("li").each(function()
                    {
                        var liText = $(this).text().trim();
                        if(liText) tmp_bullets += liText+"<br>";
                    });
                    tmp_bullets += "</p>";
                    $(tmp_html).append(tmp_bullets);
                }
            }
        }

        // 3. Also extract Product details from #item_details if present
        if($("#item_details").length > 0 && $("#item_details").text().trim().length > 0)
        {
            var itemClone = $("#item_details").clone();
            $(itemClone).find("script, style").remove();
            var detRows = $(itemClone).find("tr");
            if(detRows.length > 0)
            {
                var tmp_det = "<p>";
                var detFound = 0;
                detRows.each(function()
                {
                    var label = '', value = '';
                    if($(this).find("th").length && $(this).find("td").length) {
                        label = $(this).find("th").first().text().trim();
                        value = $(this).find("td").first().text().trim();
                    } else if($(this).find("td").length >= 2) {
                        label = $(this).find("td").eq(0).text().trim();
                        value = $(this).find("td").eq(1).text().trim();
                    }
                    // Skip Amazon-internal fields not useful for product listings
                    if(label && value && !/Best Sellers Rank|Customer Reviews|ASIN|Date First Available/i.test(label))
                    {
                        tmp_det += "<strong>"+label+":</strong> "+value+"<br>";
                        detFound++;
                    }
                });
                tmp_det += "</p>";
                if(detFound > 0) $(tmp_html).append(tmp_det);
            }
        }

        desc = $(tmp_html).html();
    }
    else if($("#item_details").length > 0 && $("#item_details").text().trim().length > 0)
    {
        // New Amazon layout: "Product details" section uses #item_details
        facts_desktop_feature = true;
        var itemDetailsClone = $("#item_details").clone();
        $(itemDetailsClone).find("script, style").remove();
        var tmp_html = document.createElement("div");
        var detailRows = $(itemDetailsClone).find("tr");
        var tmp_table = "<p>";
        var foundPairs = 0;
        if(detailRows.length > 0)
        {
            detailRows.each(function()
            {
                // Try multiple cell patterns: td+td, th+td, span+span, or any two children
                var label = '';
                var value = '';
                if($(this).find("th").length && $(this).find("td").length) {
                    label = $(this).find("th").first().text().trim();
                    value = $(this).find("td").first().text().trim();
                } else if($(this).find("td").length >= 2) {
                    label = $(this).find("td").eq(0).text().trim();
                    value = $(this).find("td").eq(1).text().trim();
                } else if($(this).find("span").length >= 2) {
                    label = $(this).find("span").eq(0).text().trim();
                    value = $(this).find("span").eq(1).text().trim();
                } else {
                    // Fallback: split row text by first large whitespace gap
                    var rowText = $(this).text().trim();
                    var parts = rowText.split(/\s{3,}/);
                    if(parts.length >= 2) {
                        label = parts[0].trim();
                        value = parts[1].trim();
                    }
                }
                if(label && value)
                {
                    tmp_table += "<strong>"+label+":</strong> "+value+"<br>";
                    foundPairs++;
                }
            });
        }
        tmp_table += "</p>";

        if(foundPairs > 0)
        {
            $(tmp_html).append(tmp_table);
        }
        else
        {
            // None of the cell patterns worked — use clean text
            $(tmp_html).append("<p>"+$(itemDetailsClone).text().trim().replace(/\s{2,}/g, ' ')+"</p>");
        }
        desc = $(tmp_html).html();
    }
    else if($("#voyagerATFTitle_feature_div").length > 0)
    {
        // Another new Amazon layout: Product details under voyager section
        facts_desktop_feature = true;
        var voyagerClone = $("#voyagerATFTitle_feature_div").clone();
        $(voyagerClone).find("script, style, h1").remove();
        var tmp_html = document.createElement("div");
        var voyagerRows = $(voyagerClone).find("tr");
        if(voyagerRows.length > 0)
        {
            var tmp_table = "<p>";
            voyagerRows.each(function()
            {
                var label = $(this).find("td").eq(0).text().trim();
                var value = $(this).find("td").eq(1).text().trim();
                if(label && value)
                {
                    tmp_table += "<strong>"+label+":</strong> "+value+"<br>";
                }
            });
            tmp_table += "</p>";
            $(tmp_html).append(tmp_table);
        }
        else
        {
            $(tmp_html).append("<p>"+$(voyagerClone).text().trim().replace(/\s{2,}/g, ' ')+"</p>");
        }
        desc = $(tmp_html).html();
    }
    else if($("#bookDescription_feature_div").length > 0)
    {
        desc = $("#bookDescription_feature_div").clone();

        if($("#bookDescription_feature_div .a-expander-container").length > 0)
        {
            desc = $("#bookDescription_feature_div .a-expander-container .a-expander-content").clone();
        }
    }
    else if($("#feature-bullets").length)
    {
        if($("#feature-bullets").find('#replacementPartsFitmentBullet').length) {
            $("#feature-bullets").find('#replacementPartsFitmentBullet').remove();
        }
        desc =$("#feature-bullets");
    }
    else if($("#vehicle-key-features").length) {
        if($("#feature-bullets").find('#replacementPartsFitmentBullet').length) {
            $("#vehicle-key-features").find('#replacementPartsFitmentBullet').remove();
        }
        desc = $('#vehicle-key-features');
    }
    else if($("#bookDesc_iframe").length)
    {
        if($("#feature-bullets").find('#replacementPartsFitmentBullet').length) {
            $('#bookDesc_iframe').contents().find('#iframeContent').find('#replacementPartsFitmentBullet').remove();
        }
        desc = $('#bookDesc_iframe').contents().find('#iframeContent');
    }
    else if($("#productDescription").length) {
        if($("#productDescription").find('#replacementPartsFitmentBullet').length) {
            $('#productDescription').find('#replacementPartsFitmentBullet').remove();
        }
        desc = $("#productDescription").clone();
        $(desc).find('#replacementPartsFitmentBullet').remove();
    }
    else {
        desc = '';
    }

    if(!facts_desktop_feature && typeof(desc) == "object")
    {
        if(desc.find('script').length) {
            desc.find('script').remove();
        }
        if(desc.find('style').length) {
            desc.find('style').remove();
        }
        if(desc.find('span.edp-feature-declaration').length) {
            desc.find('span.edp-feature-declaration').remove();
        }
        if(desc.html())
            desc =  desc.html();

        if((!desc || !$.trim(desc).length) && $("#productDescription").length) {
            desc = $('#productDescription > p').html();
        }
    }

    // Append "Product specifications" sidebar data if present (2025+ Voyager layout).
    // Each .voyager-side-sheet-attribute-section has an h1 title (Style, Features & Specs,
    // Item details, Measurements, Materials & Care) followed by a table of key-value rows.
    if($("#voyager-ns-desktop-side-sheet-main-section").length > 0)
    {
        var sidebarClone = $("#voyager-ns-desktop-side-sheet-main-section").clone();
        $(sidebarClone).find("script, style").remove();
        var sidebarSections = $(sidebarClone).find(".voyager-side-sheet-attribute-section");
        if(sidebarSections.length > 0)
        {
            var tmp_sidebar = "";
            var sidebarFound = 0;
            sidebarSections.each(function()
            {
                var sectionTitle = $(this).find("h1").first().text().trim();
                var rows = $(this).find("table tr");
                var sectionHtml = "";
                rows.each(function()
                {
                    var cells = $(this).find("td, th");
                    if(cells.length >= 2)
                    {
                        var label = $(cells).eq(0).text().trim();
                        var value = $(cells).eq(1).text().trim();
                        // Skip Amazon-internal fields and duplicate reviews/rank data
                        if(label && value && !/Best Sellers Rank|Customer Reviews|ASIN|Date First Available/i.test(label))
                        {
                            sectionHtml += "<strong>"+label+":</strong> "+value+"<br>";
                            sidebarFound++;
                        }
                    }
                });
                if(sectionHtml)
                {
                    if(sectionTitle)
                    {
                        tmp_sidebar += "<h4>"+sectionTitle+"</h4>";
                    }
                    tmp_sidebar += "<p>"+sectionHtml+"</p>";
                }
            });
            if(sidebarFound > 0)
            {
                if(typeof(desc) == "string" && desc.length > 0)
                {
                    desc = desc + tmp_sidebar;
                }
                else
                {
                    desc = tmp_sidebar;
                    facts_desktop_feature = true;
                }
            }
        }
    }

    // Append "Product information" table from #prodDetails if present.
    // This table appears on many Amazon pages (older layout) and contains detailed specs
    // like Material, Item Weight, Dimensions, Manufacturer, etc. It supplements whatever
    // the main chain already extracted (overview, bullets, etc.).
    if($("#prodDetails").length > 0)
    {
        var prodClone = $("#prodDetails").clone();
        $(prodClone).find("script, style").remove();
        var prodRows = $(prodClone).find("table").first().find("tr");
        if(prodRows.length > 0)
        {
            var tmp_prod = "<h4>Product information</h4><p>";
            var prodFound = 0;
            prodRows.each(function()
            {
                var label = '', value = '';
                if($(this).find("th").length && $(this).find("td").length)
                {
                    label = $(this).find("th").first().text().trim();
                    value = $(this).find("td").first().text().trim();
                }
                else if($(this).find("td").length >= 2)
                {
                    label = $(this).find("td").eq(0).text().trim();
                    value = $(this).find("td").eq(1).text().trim();
                }
                if(label && value && !/Best Sellers Rank|Customer Reviews|ASIN|Date First Available/i.test(label))
                {
                    tmp_prod += "<strong>"+label+":</strong> "+value+"<br>";
                    prodFound++;
                }
            });
            tmp_prod += "</p>";
            if(prodFound > 0)
            {
                if(typeof(desc) == "string" && desc.length > 0)
                {
                    desc = desc + tmp_prod;
                }
                else
                {
                    desc = tmp_prod;
                    facts_desktop_feature = true;
                }
            }
        }
    }

    // A+ content fallback if description is still empty
    if(!desc || (typeof(desc) == "string" && !$.trim(desc).length))
    {
        if($("#aplus_feature_div").length > 0)
        {
            var aplusClone = $("#aplus_feature_div").clone();
            aplusClone.find("script, style").remove();
            desc = aplusClone.html();
        }
        else if($("#aplus3p_feature_div").length > 0)
        {
            var aplusClone = $("#aplus3p_feature_div").clone();
            aplusClone.find("script, style").remove();
            desc = aplusClone.html();
        }
        else if($("#dpx-aplus-3p-product-description_feature_div").length > 0)
        {
            var aplusClone = $("#dpx-aplus-3p-product-description_feature_div").clone();
            aplusClone.find("script, style").remove();
            desc = aplusClone.html();
        }
    }

    if(typeof(desc) == "object")
    {
        return desc.html();
    }
    else
    {
        return desc;
    }

}

function addBtn() {
    window.token = '';
    chrome.runtime.sendMessage({
            command : "checkStoreStatus",
        },function (result) {
                if(result)
                {
                    if(result.platform ==1 && !result.status){
                        $("body").append("<div class = 'importifyButton' id='disconnectBtnCon' ><img src='"+chrome.runtime.getURL("icons/btn.png")+"'></div>")
                    }
                    else
                    {
                        addActiveBtn(true);
                        window.token = result.token;
                        chrome.storage.sync.set({
                            'token': result.token
                        });
                        init();
                        if (result.store_status == 'approvecharge' && window.token != '') {
                            if($('.importify-processing-btn').length > 0)
                            {
                                $('.importify-processing-btn').remove();
                            }
                            importifyCreateAddButton();
                        }
                        else if (result.store_status == 'trialend') {
                            $("body").append("<div id='subscribeCon' class = 'importifyButton'><img src='" + chrome.runtime.getURL("icons/login.png") + "'></div>");
                        } else if (result.store_status == 'noapp' && window.token == '') {
                            $("body").append("<div id='uninstalledCon' class = 'importifyButton' ><img src='" + chrome.runtime.getURL("icons/login.png") + "'></div>");
                        } else if (result.store_status == 'deleted') 
                        {
                            if($('.importify-processing-btn').length > 0)
                            {
                                $('.importify-processing-btn').remove();
                            }
                            importifyCreateAddButton()
                        }
                        else if (result.store_status == 'active' || window.token != '') {
                            addActiveBtn(false);
                        }
                    }
                }
                else
                {
                    $("body").append("<div id='deletedCon' class='importifyButton' ><img src='" + chrome.runtime.getURL("icons/login.png") + "'></div>");
                }
    });


    $("body").on("click","#disabledBtn", function(){
        location.href = "https://app.importify.net/dashboard/login";
    });
    $("body").on("click","#deletedBtn", function(){
        location.href = "https://app.importify.net/dashboard/login";
    });
    $("body").on("click","#deletedCon", function(){
        location.href = "https://app.importify.net/dashboard/login";
    });
    $("body").on("click","#uninstalledBtn, #subscribeBtn", function(){
        location.href = "https://app.importify.net/dashboard/login";
    });
    $("body").on("click","#disconnectBtnCon", function(){
        createMenu('unset', "Please check if your store is connected<br><a href='https://app.importify.net/dashboard/site/api-settings' target='_blank'>Check Now</a>")
    });
}

function addActiveBtn(load)
{
    if($('.importify-processing-btn').length && !load) {
        $('.importify-processing-btn').fadeOut();
        $('.importify-processing-btn').remove();
    }
    if(load) {
        $("body").append("<img class='importifyButton  importify-processing-btn' src='"+chrome.runtime.getURL("icons/loading.gif")+"'>");
    }else{
        importifyCreateAddButton();
    }
}

function addMsgBox() {
    if($('#msg').length){
        $('#msg').remove();
    }
    $("body").append("<div id='msg'> <div id='main_msg' style=''><div style='padding: 11px;'><img src='https://app.importify.net/dashboard/web/logo6.png' style='float: left; width: 85px; margin-bottom:3% ' alt=''> " +
        "<span id='msg-close' style='float: right; font-size: 19px;color:#e7e7e7; cursor: pointer'>x</span></div><hr style='clear: both; margin-bottom: 10%;'><div id='general_block' style='padding: 20px'><p id='msg-text'  style='font-size: 12px; margin: 0;'></p><a target='_blank' href='https://app.importify.net/dashboard/products/index' style='font-size: 12px'>Import list</a><span style='font-size: 12px; margin: 0 2px; color: #e6e6e6'>|</span><a target='_blank' id='msg-href' href='' style='font-size: 12px'>edit</a><span style='font-size: 12px; margin: 0 2px; color: #e6e6e6'>|</span><a target='_blank' style='font-size: 12px' id='msg-handle' href=''>view</a></div></div></div>")
}
function addMsgBoxconfirm() {
    if($('#msg').length){
        $('#msg').remove();
    }
    $("body").prepend("<div id='msg'> <div id='main_msg' style='width:302px;box-shadow: rgba(0, 0, 0, 0.3) 0px 0px 20px;float: right;margin-right: 1%;margin-top: 1%; background: #1a1a2e; display: inline-block; border-radius: 5px; border: 1px solid #3a3a52;'><div style='padding: 11px;'><img src='https://app.importify.net/dashboard/web/logo6.png' style='float: left; width: 85px; margin-bottom:3% ' alt=''> " +
        "<span id='msg-close' style='float: right; font-size: 19px;color:#9ca3af; cursor: pointer'>x</span></div><hr style='clear: both; margin-bottom: 10%; border-color: #3a3a52;'><div id='general_block' style='padding: 20px'><p id='msg-text'  style='font-size: 12px; margin: 0; color: #e0e0e0;'></p><span id='overridde-existing-product' style='font-size: 12px; cursor: pointer; color: #FF6B35;'>Override</span><span style='font-size: 12px; margin: 0 2px; color: #3a3a52'>|</span><span id='add-existin-product'  style='font-size: 12px; cursor: pointer; color: #FF6B35;'>Import as new product</span><span style='font-size: 12px; margin: 0 2px; color: #3a3a52'>|</span><span id='cancel-product' style='font-size: 12px; cursor: pointer; color: #9ca3af;' >Cancel</span></div></div></div>")
}
function addMsgBoxNew() {
    if($('#msg').length){
        $('#msg').remove();
    }
    $("body").append("<div id='msg'> <div id='main_msg' style=''><div style='padding: 11px;'><img src='https://app.importify.net/dashboard/web/logo6.png' style='float: left; width: 85px; margin-bottom:3% ' alt=''> " +
        "<span id='msg-close' style='float: right; font-size: 19px;color:#e7e7e7; cursor: pointer'>x</span></div><hr style='clear: both; margin-bottom: 10%;'><div id='general_block' style='padding: 20px'><p id='msg-text'  style='font-size: 12px; margin: 0;'></p></div></div></div>")
}

function addMsgBoxFb() {
    if($('#msg').length){
        $('#msg').remove();
    }
    $("body").append(`
        <div id='msg'> 
            <div id='main_msg' style=''>
                <div style='padding: 11px;'>
                    <img src='https://app.importify.net/dashboard/web/logo6.png' style='float: left; width: 85px; margin-bottom:3% ' alt=''>
                    <span id='msg-close' style='float: right; font-size: 19px;color:#e7e7e7; cursor: pointer'>x</span>
                </div>
                <hr style='clear: both; margin-bottom: 10%;'>
                <div id='general_block' style='padding: 20px'>
                    <p id='msg-text'  style='font-size: 14px; margin: 0;'></p>
                    <a href='${document.referrer}' style='font-size: 12px'>Back to dashboard</a>
                </div>
            </div>
        </div>`);
}

function addBackgroundMsgBox()
{
    $("body").append('<div id="importifyAmazonProcessMsg"><div id="importifyAmazonProcessMsgHeader"><img src="'+chrome.runtime.getURL('/icons/imlogo.png')+'" alt="Importify"> <span class="importify-logo-text" style="vertical-align:middle;margin-left:6px;font-size:15px;font-weight:600;color:#e0e0e0;">Importify</span> <span class="importifyMsgClose">x</span></div><div id="importifyAmazonProcessMsgText"></div></div>');
}

function addOrder(){
    createMenu('unset','Edit address, auto-fill customer info, save and proceed to payment.')

    var fullfill_text = localStorage.getItem('FullFillText');
    if(fullfill_text) {
        $('.item-details-list > li > .p-message > textarea').val(fullfill_text);
    }
    $("body").append("<div id='addOrder' style='opacity:0;position:fixed; top:150px; left:20px; z-index:99999; cursor:pointer'><img src='"+chrome.runtime.getURL("icons/order.png")+"'></div>");
    // setTimeout(function () {
    //     $('#addOrder').trigger('click')
    // },1000)
}


function showMsg(color, msg, url, handle, load, multiVariants) {
    if(load == 'load'){
        $('#general_block').css('display', 'none');
        $('#main_msg').append('<div id="loader-importify" style="padding: 20px;"><div class="importify-loader"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div></div>');
    } else {
        $('#loader-importify').css('display', 'none');
        $('#general_block').css('display', 'block');
        if(url == 0 || url.length < 1)
        {
            $('#msg-href').css('display', 'none');
            $('#msg-href').next().css('display', 'none');
        }

            if(typeof(multiVariants) !== "undefined" && multiVariants.length){
                $('#msg-href').remove();
                $('#msg-handle').remove();
                $('#general_block span').remove();
                var msgLinksDiv = "";
                $.each(multiVariants, function (key, value){
                    msgLinksDiv += `<div>
                <a target='_blank' id='' href='' style='font-size: 12px'>${value.name}</a>
                <span style='font-size: 12px; margin: 0 2px; color: #e6e6e6'>|</span>
                <a target='_blank' id='' href='${value.url}' style='font-size: 12px'>edit</a>
                <span style='font-size: 12px; margin: 0 2px; color: #e6e6e6'>|</span>`;
                    if(value.handle.length > 0)
                    {
                        msgLinksDiv += `<a target='_blank' style='font-size: 12px' id='' href='${value.handle}'>view</a></div>`;
                    }
                    else
                    {
                        msgLinksDiv += `</div>`;
                    }
                })
                $('#general_block').append(msgLinksDiv);
            }else{
                $('#msg-href').attr('href', url);
                if(typeof(handle) !== "undefined" && handle.length > 0)
                {
                    $('#msg-handle').attr('href', handle);
                }
                else
                {
                    $('#msg-handle').remove();
                }
            }

        if(url == 'unset') {
            $('#general_block a').css('display', 'none');
            $('#general_block span').css('display', 'none');
            $('#general_block a').prop('disabled', true);
        }
        $("#msg-text").html(msg).css('color', color);
    }
    $("#msg").fadeIn(500)
}

function getAliOptions(product) {
    var map = [];
    var options = [];
    if(location.href.indexOf('ebay')!=-1) {
        var pImg = $("#icImg").prop("src");
        if(typeof(pImg) !== "undefined")
        {
            var imgBig = pImg.split('/').pop();
        }
        var count = 0;
        $(".nonActPanel .vi-msku-cntr").each(function(inx){
            if($(this).find("label").length > 0){
                var option = {
                    name : $(this).find("label").text().replace(":", "").trim(),
                    values : []
                };
                if($(this).find("select").length > 0){
                    var size = $(this).find('select option').length-1;
                    var length = Object.keys(indexes).length;
                    if(size == Object.keys(indexes).length){
                        count ++;
                        $.each(indexes,function(i,v){
                            var indexx = indexes[i][0];
                            var img = pictures[indexx].displayImgUrl;
                            var value =parseInt(length) + parseInt(i) ;
                            if(count<2){
                                val = $('.nonActPanel .vi-msku-cntr select option[value='+i+']').text();
                            } else{
                                val = $('.nonActPanel .vi-msku-cntr select option[value='+value+']').text();
                                img = '';
                            }

                            var obj = {
                                val : val,
                                img : img
                            };
                            $.each(product.product.images, function(index) {
                                if (obj.img == this.src) {
                                    obj.index = index;
                                }
                            });
                            if (obj.index === undefined) {
                                obj.index = product.product.images.push({
                                        src : obj.img
                                    }) - 1;
                            }
                            map.push(obj);
                            option.values.push(val);
                        })
                    }
                    else {
                        $(this).find("select option").each(function() {
                            if($(this).val() != '-1')
                                option.values.push($(this).text().trim());
                        })
                    }

                }
                var empty = true;
                $.each(option.values, function(k, v) {

                    if (v && v.length > 0) {
                        empty = false;
                        return false;
                    }
                });
                if (!empty) {
                     if(option.values.length){
                    options.push(option);

                }
                }
            }
        });
    }

    $("#j-product-info-sku dl").each(function(inx) {
        var option = {
            name : $(this).find("dt").text().replace(":", "").trim(),
            values : []
        };



        var titlesImgCheck = [];

        var li_items_images = $(this).find("dd>ul li");
        if(li_items_images.length) {
            li_items_images.each(function(i) {
                if($(this).find("a>img").length){
                    var variant_title = $(this).find("a>img").attr("title").trim() + '.';
                    if(titlesImgCheck.indexOf(variant_title) === -1) {
                        titlesImgCheck.push(variant_title);
                    }
                }
            });
            if(titlesImgCheck.length == 1 && li_items_images.length > titlesImgCheck.length) {
                li_items_images.each(function(i) {
                    if($(this).find("a>img").length){
                        var img_el = $(this).find("a>img");
                        img_el.attr("title", $(this).find("a").attr("id"));
                    }
                });
            }
        }


        $(this).find("dd>ul li").each(function(i) {
            if ($(this).find("a>img").length > 0) {
                var val = $(this).find("a>img").attr("title").trim();
                var img = $(this).find("a>img").attr("src").trim();
                if(img.indexOf(".jpg") > -1)
                {
                    img = img.replace(".jpg_50x50", "");
                }

                if(img.indexOf(".png") > -1)
                {
                    img = img.replace(".png_50x50", "");
                }
                var obj = {
                    val : val,
                    img : img
                };
                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index;
                    }
                });
                if (obj.index === undefined) {

                    obj.index = product.product.images.push({
                            src : obj.img
                        }) - 1;
                }
                map.push(obj) ;
                option.values.push($(this).find("a>img").attr("title").trim());
            } else if ($(this).find("a>span").length > 0) {
                if($(this).find("a>span").text().trim().length > 0){
                    option.values.push($(this).find("a>span").text().trim());
                }else if($(this).find("a>span").attr("title").length > 0){
                    option.values.push($(this).find("a>span").attr("title"));
                }else{
                    option.values.push(option.name);
                }
            }
        });
        var empty = true;
        $.each(option.values, function(k, v) {
            if (v && v.length > 0) {
                empty = false;
                return false;
            }
        });
        if (!empty) {
             if(option.values.length){
                    options.push(option);

                }
        }
    });

    var count = 0;

    /** *@added amazon options */
    $('.productVariant-module .variant-attr-group').each(function(inx){
        if(count<3){
            var option = {
                name : $(this).data('name').trim(),
                values : []
            };
            if($(this).find('ul li img').length){
                $(this).find('ul li img').each(function()
                {
                    if(typeof($(this).attr('title')) !== "undefined" && $(this).attr('title').length > 0)
                    {
                        var val = $(this).attr('title').trim();
                    }
                    else
                    {
                        if(typeof($(this).parent().parent().parent().attr("data-name")) !== "undefined" && $(this).parent().parent().parent().attr("data-name"))
                        {
                            var val = $(this).parent().parent().parent().attr("data-name").trim()+" "+option.values.length;
                        }
                        else
                        {
                           var val = "Variant "+option.values.length;
                        }

                    }

                    var img = $(this).data('primary-img');
                    var obj = {
                        val : val,
                        img : img
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push(val)
                });
            } else if($(this).find('ul li').length){
                $(this).find('ul li').each(function() {
                    option.values.push($(this).text().trim())
                });
            }
             if(option.values.length){
                    options.push(option);

                }
        }
        count ++
    });
    try {
        var data = {};
        $('body script').each(function () {
            var content = $(this).html();
            if(content.indexOf('data["colorImages"] = obj.colorImages;') > -1 && content.indexOf('var data = {};') >-1 ) {
                content = content.slice(content.indexOf('"colorImages":{')+'"colorImages":'.length);
                content = content.slice(0, content.indexOf(',"heroImages"'));
                if(content.length>10){
                    data = JSON.parse(content)
                }
                return false;
            } else if(content.indexOf('data["colorImages"] =') > -1 && content.indexOf('var data = {};') < 0) {

                content = $('body').text().split('data["colorImages"] =')[1];
                data = content.split('data["heroImage"]')[0];
                if(data.length>10){
                    data = JSON.parse(data.replace(']};',']}'))
                }
                return false;
            }
        });
    } catch(e) {}

    /** @amazon option */
    $("div#twisterContainer form div.a-section ").each(function(inx){
        if($(this).find("label").length > 0){
            var option = {
                name : $(this).find("label").text().replace(":", "").trim(),
                values : []
            };
            if($(this).find("label").text().replace(":", "").trim()=='Offer Type'){
                option.name = $(this).find(".selection").text().replace(":", "").trim()
            }

            if( $(this).find(".swatches li img").length) {
                if(option.name.indexOf('Color') > -1) {
                    if($(this).find(".swatchAvailable").length>0){
                        if($(this).find(".swatchSelect").length>0) {
                            $(this).find('.swatchSelect').removeClass('swatchSelect').addClass('swatchAvailable');
                        }
                        $(this).find(".swatchAvailable").each(function () {
                            if ($(this).text() != '') {
                                var option_value = $(this).find('.twisterTextDiv').text().replace(' / ','/').trim();
                                if(option_value.length) {
                                    option.values.push(option_value);
                                }
                            }
                        })
                    } else {
                        $(this).find("ul li").each(function () {
                            if ($(this).text() != '') {
                                option.values.push($(this).text().replace(' / ','/').trim());
                            }
                        })
                    }
                }
                if(option.name == 'Special Size') {
                    option.values.push($(this).parent().find('span.selection').text().replace(' / ','/').trim());
                }
                if ($(this).find(".a-native-dropdown option").length) {
                    $(this).find(".a-native-dropdown option").each(function(){
                        if ($(this).val()!=='-1') {
                            option.values.push($(this).text().replace(' / ','/').trim());
                        }
                    })
                }

                if($(this).find(".swatches li img").length>0){
                    $(this).find(".swatches li img").each(function() {
                        var img=$(this).attr("src");
                        if($(this).prop("src").indexOf('.png') > -1) {
                            img = img.replace('_.png', '');
                            img = img.split('.');
                            img = img.slice(0, img.length -1);
                            img = img.join('.')+'_Ul1500_.png';//  img = img+'.png';
                        } else {
                            img=$(this).attr("src").split('._')[0];
                            img = img+'.jpg';
                        }
                        var val=$(this).attr("alt");
                        var obj = {
                            val : val,
                            img : img
                        };
                        $.each(product.product.images, function(index) {
                            if (obj.img == this.src) {
                                obj.index = index;
                            }
                        });
                        if (obj.index === undefined) {
                            obj.index = product.product.images.push({
                                    src : obj.img
                                }) - 1;
                        }
                        map.push(obj);
                        option.values.push($(this).attr("alt").replace(' / ','/'));
                    });
                } else if ( $(this).find(".a-native-dropdown option").length > 0) {
                    $(this).find(".a-native-dropdown option").each(function() {
                        if ($(this).val()!=='-1') {
                            option.values.push($(this).text().replace(' / ','/').trim());
                        }
                    });
                }
            }
            else if($(this).find(".a-native-dropdown option").length){


                $(this).find(".a-native-dropdown option").each(function() {
                    if ($(this).val()!=='-1') {
                        var val = $(this).text().trim();
                        if( typeof data[val]!= 'undefined'){
                            var img =  data[val][0].large;
                            var obj = {
                                val : val,
                                img : img
                            };
                            $.each(product.product.images, function(index) {
                                if (obj.img == this.src) {
                                    obj.index = index;
                                }
                            });
                            if (obj.index === undefined) {
                                obj.index = product.product.images.push({
                                        src : obj.img
                                    }) - 1;
                            }
                            map.push(obj);
                        }
                        option.values.push($(this).text().replace(' / ','/').trim())
                    }
                });
            }
            else if($(this).find('#vodd-table-size_name > tbody > tr').length) {
                $(this).find('#vodd-table-size_name tbody > tr').each(function () {
                    if($(this).attr('id').indexOf('-1') < 0){
                        if($(this).find(' > td:first > span').length) {
                            option.values.push($(this).find(' > td:first > span:first').text().trim());
                        }
                    }
                });
            }
            else{
                if($(this).find("ul li").length>0){
                    $(this).find("ul li").each(function() {
                        var val = $(this).find('.twisterTextDiv').text().trim();
                        if( typeof data[val]!= 'undefined'){
                            var img = data[val][0].large;
                            var obj = {
                                val : val,
                                img : img
                            };
                            $.each(product.product.images, function(index) {
                                if (obj.img == this.src) {
                                    obj.index = index;
                                }
                            });
                            if (obj.index === undefined) {
                                obj.index = product.product.images.push({
                                        src : obj.img
                                    }) - 1;
                            }
                            map.push(obj);
                        }
                        option.values.push($(this).find('.twisterTextDiv').text().replace(' / ','/').trim());
                    });
                }
            }
            var empty = true;
            $.each(option.values, function(k, v) {
                if (v && v.length > 0 && v != 'undefined') {
                    empty = false;
                } else {
                    option.values.splice(k,1);
                }
            });
            if (!empty) {
                 if(option.values.length){
                    options.push(option);

                }
            }
        }
        else if($(this).find(".twisterShelf_dimension_label").length > 0){
            var option = {
                name : $(this).find(".twisterShelf_dimension_label").clone()
                    .children()
                    .remove()
                    .end()
                    .text().trim(),
                values : []
            };
            if( $(this).find(".twisterShelf_swatch img").length>0 ) {
                $(this).find(".twisterShelf_swatch").each(function() {
                    var img=$(this).find('img').attr("src").split('._')[0]+ '.jpg';
                    var val=$(this).find('img').attr("alt");
                    var obj = {
                        val : val,
                        img : img
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push($(this).find('img').attr("alt").replace(' / ','/'));
                });

            } else if($('.twisterShelf_swatch').find(".twisterShelf_swatch_text").length>0){
                $(this).find(".twisterShelf_swatch").each(function() {
                    option.values.push($(this).find(".twisterShelf_swatch_text").text().replace(' / ','/').trim())
                })
            }
            var empty = true;

            $.each(option.values, function(k, v) {
                if (v && v.length > 0) {
                    empty = false;
                    return false;
                }
            });
            if (!empty) {
                 if(option.values.length){
                    options.push(option);

                }
            }
        }
        else if($(this).find("#counter-label-color_name .a-color-base").length>0){
            var option = {
                name : 'Color',
                values : []
            };
            $('body').find("#colorScenesCarouselContainer .sceneImageNamePlate").each(function () {
                if ($(this).text() != '') {
                    option.values.push($(this).text().replace(' / ','/').trim());
                }
            });
            var empty = true;
            $.each(option.values, function(k, v) {

                if (v && v.length > 0) {
                    empty = false;
                    return false;
                }
            });
            if (!empty) {
                 if(option.values.length){
                    options.push(option);

                }
            }
        }
        else if($(this).find("#tmmSwatches").length>0){
            var option = {
                name : 'Formats',
                values : []
            }
            $('body').find("ul li").each(function () {
                if ($(this).text() != '') {
                    option.values.push($(this).text().replace(' / ','/').trim());
                }
            });
            var empty = true;
            $.each(option.values, function(k, v) {
                if (v && v.length > 0) {
                    empty = false;
                    return false;
                }
            });
            if (!empty) {
                 if(option.values.length){
                    options.push(option);

                }
            }
        }
    });

    $('#automotive-buy-box-color-image-caption').remove();

    $('.a-box-inner div.variation-selector-container  div.a-section').each(function(i,v){
        if($(this).find('label').length>0){
            var option = {
                name : $(this).find("label").text().replace(":", "").trim(),
                values : []
            };
            if($(this).find('select option').length>0){
                $(this).find('select option').each(function(i){
                    if($(this).val()!= 'null'){
                        option.values.push($(this).text().replace(' / ','/').trim());
                    }
                })
            }
        } else if($(this).find('.vdp-variation-selector-color-name-container').length>0){
            var option = {
                name : $(this).find('.vdp-variation-selector-color-name-container span:first').text().replace(":", "").trim(),
                values : []
            };
            if($(v).find('ul li').length>0){
                $(v).find('ul li').not('li.vdp-variation-selector-swatch-expand-container').each(function(i){
                    var img=$(this).find('img').attr("src");
                    var val=$(this).find('img').attr("alt").replace('Swatch','').trim();
                    var obj = {
                        val : val,
                        img : img
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push($(this).find('img').attr("alt").replace('Swatch','').trim());
                })
            }
        }
        options.push(option)
    });

    if($("#MediaMatrix").length){
        $("div#MediaMatrix #formats #tmmSwatches ").each(function(inx){
            var option = {
                name : 'Formats',
                values : []
            };
            $('body').find("#tmmSwatches ul li .a-button-inner").each(function () {
                $this = $(this);
                if($this.find('span').length > 2) {
                    $this = $this.find('span:first');
                } else {
                    $this = $this.find('span');
                }
                if($this.find('style').length) {
                    $this.find('span').remove();
                    $this.find('style').remove();
                }
                if ($this.text() != '') {
                    option.values.push($this.text().trim());
                }
            });
            var empty = true;

            $.each(option.values, function(k, v) {

                if (v && v.length > 0) {
                    empty = false;
                    return false;
                }
            });
            if (!empty) {

                 if(option.values.length){
                    options.push(option);

                }
            }

        })
    }

    if($("#mediaTabsHeadings").length>0){
        var option = {
            name : 'Formats',
            values : []
        };
        $("div#mediaTabsHeadings ul li .mediaTab_title").each(function(inx){
            if ($(this).text() != '') {
                option.values.push($(this).text().trim());
            }
        });
         if(option.values.length){
                    options.push(option);

                }

    }

    /**@var dhgate option*/

    $(".js-attribute-wrap .key-info-line").each(function(inx){
        if($(this).parent().find(".optionlf-tit").length){ /* && count < 3*/
            var option = {
                name : $(this).parent().find(".optionlf-tit").eq(count).text().replace(":", "").trim(),
                values : []
            };
            if( $("#listBuy_1 li img").length>0) {
                if(option.name == 'Size' ) {
                    $(this).find("ul li").each(function () {
                        if ($(this).text() != '') {
                            option.values.push($(this).attr('title').trim());
                        }
                    })
                }
            }
            if ($(this).find(".options-list").length > 0 && option.values=='') {
                $(this).find(".options-list ul li").each(function(){
                    if ($(this).val()!=='-1') {
                        option.values.push($(this).attr('title').trim());
                    }
                })
            }
            if ($(this).find("ul li span .word").length > 0 && option.values=='') {
                $(this).find("ul li span .word").each(function(){
                    if ($(this).val()!=='-1') {
                        option.values.push($(this).text().trim());
                    }
                })
            }
            $(this).find("ul li img").each(function(i,v) {
                if ($(this).val()!=='-1') {
                    var img=$(this).attr("src");
                    var val=$(this).attr("title");
                    var obj = {
                        val : val,
                        img : img
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push($(this).attr("title"));
                }
            });
             if(option.values.length){
                    options.push(option);

                }
        }
        count++;
    });

    /** *@var banggood */


    $('ul.widget.attributes>li').each(function(inx){
        $(this).find("h5 b").remove();
        $(this).find("h5 a").remove();
        var option = {
            name : $(this).find("h5").first().text().split(' ')[0].replace("", "").trim(),
            values : []
        };
        if( $(this).find('.attr-v-show .attr-list-select  option').length){
            $(this).find('.attr-v-show .attr-list-select option:not(:first)').each(function() {
                option.values.push($(this).text().trim());
            });
        } else if ($(this).find('.attr-v-show span').length){
            $(this).find('.attr-v-show span').each(function() {
                var id = $(this).attr('image-id');
                var val = $(this).text().trim();
                var img = $('div[id=img_'+id+'] img').data('normal');
                var obj = {
                    val : val,
                    img : img
                };
                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index;
                    }
                });
                if (obj.index === undefined) {
                    obj.index = product.product.images.push({
                            src : obj.img
                        }) - 1;
                }
                map.push(obj);
                option.values.push($(this).text().trim());
            });
        }
        else if($(this).find('.attr-v-show-div .attr-list-select  option').length){
            $(this).find('.attr-v-show-div .attr-list-select option').each(function() {
                option.values.push($(this).text().trim());
            });
        }
        else if($(this).find('.attr-v-show-div span').length>0){
            $(this).find('.attr-v-show-div span').each(function() {
                var id = $(this).attr('image-id');
                var val = $(this).text().trim();
                var img = $('div[id=img_'+id+'] img').data('normal');
                var obj = {
                    val : val,
                    img : img
                };
                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index;
                    }
                });
                if (obj.index === undefined) {
                    obj.index = product.product.images.push({
                            src : obj.img
                        }) - 1;
                }
                map.push(obj);
                option.values.push($(this).text().trim());
            });
        }
        else if($(this).find('option').length>0){
            var select = $(this).find('select ').first();
            select.find('option').each(function() {
                option.values.push($(this).text().trim());
            });
        }else{

        }
         if(option.values.length){
                    options.push(option);

                }

    });

    $('.variant-section .fancy-select-wrapper').each(function(inx){
        var option = {
            name : ($(this).attr("id") || '').split('-').length > 2 ? $(this).attr("id").split('-')[2].trim() : ($(this).attr("id") || '').trim(),
            values : []
        }

        $(this).find('select option:not(:first)').each(function() {
            option.values.push($(this).val());
        });
         if(option.values.length){
                    options.push(option);

                }

    })

    $('.pro_attr_box .pro_attr_content').each(function(inx){
        var option = {
            name : $(this).find(".pro_attr_name").text().replace(":", "").trim(),
            values : []
        };
        if($(this).find('.attr_list img').length>0){
            $(this).find('.attr_list img').each(function() {
                option.values.push($(this).attr('title'));
            });
             if(option.values.length){
                    options.push(option);

                }
        } else{
            $(this).find('.attr_list span').each(function() {
                option.values.push($(this).text().trim());
            });
             if(option.values.length){
                    options.push(option);

                }
        }

    });

    $('.g_cateList.clearfix').each(function(inx){
        var option = {
            name : $(this).find("label").text().replace(":", "").trim(),
            values : []
        };

        $(this).find('a').each(function() {
            option.values.push($(this).text().trim());
        });
         if(option.values.length){
                    options.push(option);

                }
    });

    $('#variants .vari').each(function(inx){
        var option = {
            name : $(this).find("label").text().replace(":", "").replace("'",'').trim(),
            values : []
        }

        $(this).find('select option:not(:first)').each(function() {
            option.values.push($(this).text().trim());
        });
         if(option.values.length){
                    options.push(option);

                }

    });
    $('#attrList .clearfix').each(function(inx){
        var option = {
            name : $(this).find(".label").text().replace(":", "").trim(),
            values : []
        };

        $(this).find('a').each(function() {
            option.values.push($(this).text().trim());
        });
         if(option.values.length){
                    options.push(option);

                }

    });

    $('#select-options form#add-to-cart-form .attr-selector').each(function(inx){
        if($(this).find('label').attr('for')== 'color'){
            var option = {
                name : $(this).find('label').text().replace(":", "").trim(),
                values : []
            };

            $(this).find('.attr-selector-input select option').each(function() {
                option.values.push($(this).text().trim());
            });
             if(option.values.length){
                    options.push(option);

                }
        }
    });

    /** *@etsy options */

    if($('.buy-box__variations').length || $('#variations').length) {
        var etsy_selector = $('.buy-box__variations .buy-box__variation').length ?
            '.buy-box__variations .buy-box__variation' :
            '#variations div[data-buy-box-region="variation"]';


        $(etsy_selector).each(function(inx){
            if($(this).find('label').text().trim()!='Quantity')
            {

                var option = {
                    name : $(this).find('label').text().replace(":", "").replace(' ','').replace(' ','').trim().replace(/[.\/]/g,"").trim(),
                    values : []
                };
                $(this).find(' select option:not(:first)').each(function() {
                    var tmp_name = $(this).text().replace('|', '').trim();
                    if(tmp_name.indexOf("(") > -1)
                    {
                        tmp_name = tmp_name.split("(");
                        if(tmp_name.length > 2)
                        {
                            tmp_name.pop();
                            tmp_name = tmp_name.join("(");
                        }
                        else
                        {
                            tmp_name = tmp_name[0];
                        }
                    }
                    option.values.push(tmp_name);
                });
                 if(option.values.length){
                    options.push(option);

                }
            }

        });
    }
    $('.pro_property ul .js_property_secelt_Box ').each(function(inx){

        var option = {
            name : $(this).find('strong').text().replace(":", "").trim(),
            values : []
        }

        $(this).find('.choose_wrap  ul li a').each(function() {
            var val = $(this).attr('title').trim();
            var img = $(this).find('img').attr('src');
            var obj = {
                val : val,
                img : img
            };
            if($(this).closest('li').hasClass('selected') && img) {
                var variantMainImg = $('.n_thumbImg_item li.on  img').attr('data-big-img');
            }

            $.each(product.product.images, function(index) {
                if (obj.img == this.src) {
                    if(variantMainImg !== undefined){
                        obj.img = variantMainImg;
                        product.product.images[index].src = variantMainImg;
                    }
                    obj.index = index;
                }
            });
            if (obj.index === undefined) {
                if(variantMainImg !== undefined){
                    obj.img = variantMainImg;
                }
                obj.index = product.product.images.push({
                        src : obj.img
                    }) - 1;
            }
            map.push(obj);

            var variantTitle =  $(this).attr('title').trim();
            option.values.push(variantTitle);
            if(variantMainImg !== undefined){
                var startItem = option.values[0];
                option.values[0] = variantTitle;
                option.values[option.values.length - 1] = startItem;

            }
        });
         if(option.values.length){
                    options.push(option);

                }

    });

    /* fh */
    $('.production-detail-right form .clearfix ').each(function(inx){
        if($(this).find('label').text()){
            var option = {
                name : $(this).find('label').text().split(":")[0],
                values : []
            };
            if($(this).find('.detail-select ul li a img').length>0){
                $(this).find('.detail-select ul li a img').each(function() {

                    var val = $(this).attr('title');
                    var img = $(this).attr('src').replace('60x60','600x600').replace('//','http://');

                    var obj = {
                        val : val,
                        img : img
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push($(this).attr('title'));
                });
            } else {
                $(this).find('.detail-select  ul li a ').each(function() {
                    option.values.push($(this).text().trim());
                });
            }
             if(option.values.length){
                    options.push(option);

                }
        }

    });

    /** *@walmart options and images */
    $('.prod-BotRow--colored .prod-ProductVariantType').each(function(inx){
        var option = {
            name : $(this).find('.prod-ProductVariantType-label').text().split(":")[0].trim(),
            values : []
        };
        /* var_size */
        if(option.name == "Size") {
            if($(this).find('.prod-ProductVariantDropdown .chooser option').length > 0){
                $(this).find('.prod-ProductVariantDropdown .chooser option:not(:first)').each(function() {
                    var x = $(this).text().split('-')[0];
                    option.values.push($(this).text().trim().replace(x + '-', ''));

                });
            }  else if($(this).find('.prod-VariantGrid').length > 0){
                $(this).find('.product-variant-tile-name').each(function () {
                    option.values.push($(this).find('div').text());
                })
            } else{
                $(this).find('.prod-VariantGridItem').each(function() {
                    option.values.push($(this).find('.prod-sizeVariantName').text());
                });
            }
        }
        else if($(this).find('.prod-VariantTypeTile').length) {
            var i = 0;
            $(this).find('.prod-VariantTypeTile .prod-VariantGridItem').each(function () {
                var walmartValue = $(this).find('.product-variant-tile-name div').text().trim();
                if(walmartValue == 'undefined' || walmartValue.length === 0) {
                    walmartValue = ++i;
                }
                option.values.push(walmartValue);
                if($(this).find('.product-variant-tile-image').length) {
                    var img = $(this).find('.product-variant-tile-image').attr('src');
                    if(img !== undefined) {
                        img = img.slice(0, img.indexOf('.jpeg')+5);
                    }
                    var obj = {
                        val: walmartValue,
                        img: img
                    };
                    map.push(obj);
                }
            })
        }
        else {
            if($(this).find('.prod-ProductVariantSwatch .variants .variant-container').length){
                $(this).find('.prod-ProductVariantSwatch .variants .variant-container').each(function() {
                    if($(this).find('label span').length>0){
                        option.values.push($(this).find('label span').text().trim());
                    }
                })
            }else if($(this).find('.prod-ProductVariantDropdown .chooser option').length){
                $(this).find('.prod-ProductVariantDropdown .chooser option').each(function() {
                    var wOptParts = $(this).text().trim().split('-');
                    option.values.push(wOptParts.length > 1 ? wOptParts[1] : wOptParts[0]);
                });
            }else if($(this).find('.prod-VariantGrid').length){
                var i = 0;
                $(this).find('.prod-VariantGrid').find('.prod-VariantGridItem').each(function () {
                    var walmartValue = $(this).find('span').text().trim();
                    if(walmartValue == 'undefined') {
                        walmartValue = ++i;
                    }
                    option.values.push(walmartValue);
                    if($(this).find('.product-variant-tile-image').length){
                        var img = $(this).find('.product-variant-tile-image').attr('src');
                        if(img !== undefined) {
                            img = img.slice(0, img.indexOf('.jpeg')+5);
                        }
                        var obj = {
                            val : walmartValue,
                            img : img
                        };
                        map.push(obj);
                    }
                })
            } else{
                $(this).find('.prod-VariantGridItem').each(function() {
                    option.values.push($(this).find('.prod-variantName').text());
                });
            }
        };
         if(option.values.length){
                    options.push(option);

                }
    });

    $('#addToCartForm .options-section ').each(function(inx){
        var option = {
            name : $(this).find('.control .options-dropdown option').eq(0).text().trim(),
            values : []
        };

        $(this).find('.control .options-dropdown option').each(function() {
            option.values.push($(this).text().split(' - ')[0].trim());
        });
        option.values.shift();

         if(option.values.length){
                    options.push(option);

                }
    });

    $('.ProductDetailOptions .js-options-dropdown-component').each(function(inx){
        if($(this).find('select').length>0){
            var option = {
                name : $(this).find('select').data('option-category').trim(),
                values : []
            };

            $(this).find('select option').each(function() {
                if($(this).val().indexOf('XXX')<0){
                    option.values.push($(this).text());
                }
            });

             if(option.values.length){
                    options.push(option);

                }
        } else {
            var option = {
                name : $(this).find('.ProductDetailOptions-title').text().trim(),
                values : []
            };

            $(this).find('.ProductDetailOptions-block a').each(function() {
                option.values.push($(this).data('option-name'));

            });
             if(option.values.length){
                    options.push(option);

                }
        }
    });

    // 1688.com   options
    $('.d-content .obj-leading').each(function(inx){
        var option = {
            name : $(this).find('.obj-title').text().trim(),
            values : []
        };

        $(this).find('.obj-content ul li').each(function() {
            var val = '';
            var dataUnitConfig =  $(this).find('.unit-detail-spec-operator').attr('data-unit-config');
            if(dataUnitConfig !== undefined && dataUnitConfig.length ) {
                dataUnitConfig = JSON.parse(dataUnitConfig);
                if(!$.isEmptyObject(dataUnitConfig)) {
                    if(dataUnitConfig.hasOwnProperty('name') && !$.isEmptyObject(dataUnitConfig.name)) {
                        val = dataUnitConfig.name.trim();
                    }
                }
            }
            if(val.length === 0) {
                val = $(this).find('a').text().trim();
            }
            var img = '';
            var dataImgs = $(this).find('.unit-detail-spec-operator').attr('data-imgs');
            if(dataImgs !== undefined && dataImgs.length ) {
                dataImgs = JSON.parse(dataImgs);
                if(!$.isEmptyObject(dataImgs)) {
                    if(dataImgs.hasOwnProperty('original') && !$.isEmptyObject(dataImgs.original)) {
                        img = dataImgs.original;
                    }  else if (dataImgs.hasOwnProperty('preview') && !$.isEmptyObject(dataImgs.preview)) {
                        img = dataImgs.preview.replace('.400x400', '');
                    }
                }
            }
            var findImg =  $(this).find('a img');
            if(findImg !== undefined && findImg.length) {
                img = findImg.attr('src');
            }

            if(val.length) {
                option.values.push(val);
                if(img.length) {
                    var obj = {
                        val : val,
                        img : img.replace('.32x32', '')
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                }
            }
        });
         if(option.values.length){
                    options.push(option);

                }
    });

    $('#formAddToCart>.row>div').last().remove();

    $('#formAddToCart>.row').each(function(inx){
        $(this).find('>div').each(function () {
            var option = {
                name : $(this).find('label').first().text().trim(),
                values : []
            };
            $(this).find('label').first().remove();
            if( $(this).find('select option').length>0){
                $(this).find('select option').each(function() {
                    if($(this).text() != 'Select Size') {
                        option.values.push($(this).text());
                    }
                });
            } else if( $(this).find('label').length>0){
                $(this).find('label').each(function() {
                    option.values.push($(this).attr('title'));
                });
            }
             if(option.values.length){
                    options.push(option);

                }
        })


    });

    $('.grey-contnr #product-attr-options .prod-attr-tile').each(function(inx){
        var option = {
            name : $(this).find('.p-tile-head').text().trim(),
            values : []
        };

        $(this).find('.pull-left .prod-attr').each(function()
        {
            option.values.push($(this).attr('selectedattr'));

            if(option.name.toLowerCase().indexOf("color") > -1)
            {
                var img_file = $(this).find("img").attr("src").replace("130x152/","");
                var tmp_obj = {
                    val: $(this).attr('selectedattr'),
                    img: img_file
                }
                map.push(tmp_obj);
            }
        });

         if(option.values.length){
                    options.push(option);

                }

    });


    /* tomtop -- option and map */
    $('div.m_item_wrap.color').each(function(inx) {
        var option = {
            name : $(this).find('p.item_line.proColor span').attr('data_key'),
            values : []
        };

        if( $(this).find(".item_box ul li img").length > 0) {
            var li = this.getElementsByTagName('li').length + 1;

            $(this).find(".item_box ul li").each(function(i,v) {
                //var img = $('.item_box ul li img').attr('src').replace('60x60','600x600').replace('//','http://');

                var val = $(this).attr('title');
                var img = $(this).find('img').attr('src').replace('60/60','500/500');
                var obj = {
                    val : val,
                    img : img
                };

                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index - li; // - li
                    }
                });
                if (typeof obj.index == 'undefined') {
                    obj.index = product.product.images.push({
                            src : obj.img
                        }) - li; // - li
                }
                map.push(obj);
                option.values.push(val);
            });

        }else if($(this).find('ul.selectAttribute').length>0){
            $(this).find('ul.selectAttribute li').each(function(){
                option.values.push($(this).attr('title'));
            })
        } else {
            $(this).find('.detail-select  ul li a ').each(function() {
                option.values.push($(this).text().trim());
            });
        }
         if(option.values.length){
                    options.push(option);

                }
    });
    // https://www.tomtop.com/phone-remote-accessories-40/p-pa2803b.html
    /* =====---ttp--===== */

    $('.rPoo01 ._2a2WU_').each(function(inx){
        var option = {
            name : $(this).find('._1lwQLq').text().trim(),
            values : []
        };
        if($(this).find('ul li>img').length>0){
            $(this).find('ul li>img').each(function() {
                var aidData = $(this).data('aid') || '';
                var val = String(aidData).split('_')[1] || aidData;
                var img = $(this).find('img').attr('src').replace('144/144/','').replace('192/192/','');
                var obj = {
                    val : val,
                    img : img
                };
                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index;
                    }
                });
                if (obj.index === undefined) {
                    obj.index = product.product.images.push({
                            src : obj.img
                        }) - 1;
                }
                map.push(obj);
                option.values.push(val);
            });
        } else  if($(this).find('ul li a').length>0){
            $(this).find('ul>li>a').each(function() {
                if($(this).find('img').length>0){
                    $(this).find('img').each(function() {
                        var val = $(this).closest('li').find('>div').text();
                        var img = $(this).attr('src').replace('144/144/','').replace('192/192/','');
                        var obj = {
                            val : val,
                            img : img
                        };
                        $.each(product.product.images, function(index) {
                            if (obj.img == this.src) {
                                obj.index = index;
                            }
                        });

                        if (obj.index === undefined) {
                            obj.index = product.product.images.push({
                                    src : obj.img
                                }) - 1;
                        }
                        map.push(obj);
                        option.values.push(val);
                    });
                } else{
                    var val = $(this).text();
                    option.values.push(val);
                }

            });
        }


         if(option.values.length){
                    options.push(option);

                }

    });

    // alibaba
    $('#skuWrap .sku-attr-dl').each(function(inx){
        if($(this).find('.name').attr('title') != undefined){
            var option = {
                name : $(this).find('.name').attr('title'),
                values : []
            }
            if(option.name == "Color" || option.name == "Couleur" || option.name == "Kleur" ||  option.name == "Colore" || option.name == "Farbe" || option.name == "Цвет" || option.name == "kleur" || option.name.indexOf('color')>-1) {
                if($(this).find('.sku-attr-val span img').length){
                    $(this).find('.sku-attr-val span img').each(function ()
                    {
                        if($(this).attr('alt').trim().length > 0)
                        {
                            var val = $(this).attr('alt').trim();
                        }
                        else
                        {
                            var val = option.name+"_"+(option.values.length+1).toString();
                        }

                        if($(this).attr('src').indexOf(".jpg") > -1)
                        {
                            var img = $(this).attr('src').replace(".jpg_100x100","");
                        }
                        else
                        {
                            var img = $(this).attr('src').replace(".png_100x100","");
                        }

                        var obj = {
                            val : val,
                            img : img.replace('http://', 'https://')
                        };
                        $.each(product.product.images, function(index) {
                            if (obj.img == this.src) {
                                obj.index = index;
                            }
                        });
                        if (obj.index === undefined) {
                            obj.index = product.product.images.push({
                                    src : obj.img.replace('http://', 'https://')
                                }) - 1;
                        }
                        map.push(obj);
                        option.values.push(val)
                    });
                }
                else if($(this).find('.sku-attr-val .sku-attr-val-frame').length){
                    $(this).find('.sku-attr-val .sku-attr-val-frame').each(function () {
                        if($(this).attr('title') != undefined){
                            option.values.push($(this).attr('title'));
                        } else if($(this).find('.color').attr('title') != undefined){
                            option.values.push($(this).find('.color').attr('title'));
                        } else{
                            option.values.push($(this).text().trim());

                        }
                    });
                } else if($(this).find('.sku-attr-val .color').length){
                    $(this).find('.sku-attr-val .color').each(function () {
                        option.values.push($(this).attr('title'))
                    })
                }
            } else if(option.name == "Age") {
                $(this).find('.sku-attr-val .sku-attr-val-frame').each(function () {
                    option.values.push($(this).text().trim())
                });
            } else {

                $(this).find('.sku-attr-val .sku-attr-val-frame').each(function () {

                    if($(this).attr('title') != undefined)
                    {
                        if($(this).attr('title').length > 0)
                        {
                            option.values.push($(this).attr('title'));
                        }
                        else
                        {
                            var tmp_value = option.name+"_"+(option.values.length+1).toString();
                            option.values.push(tmp_value);
                        }
                    }
                    else if($(this).find('.color').attr('title') != undefined)
                    {
                        option.values.push($(this).find('.color').attr('title'));
                    }
                    else if($(this).text().length < 1 && typeof($(this).attr("data-id")) !== "undefined")
                    {
                        option.values.push($(this).attr("data-id"));
                    }
                    else
                    {
                        option.values.push($(this).text().trim());
                    }
                });
            }

             if(option.values.length){
                    options.push(option);
             }
        }
    });

    // dx.com
    $('.pinfo-item-attr').each(function(inx){
        var option = {
            name : $(this).find('dt').text().replace(':', '').trim(),
            values : []
        }
        if(option.name == "Color") {
            if($(this).find('dd .pinfo-attr-color a img').length){
                $(this).find('dd .pinfo-attr-color a img').each(function () {
                    var val = $(this).attr('title');
                    var img = $(this).attr('src').replace('//','http://').split('.jpg')[0]+'.jpg';
                    img = img.replace('_70x70', '')
                    var obj = {
                        val : val,
                        img : img.replace('.jpeg.jpg','.jpeg')
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push($(this).attr('title'))
                });
            }else if($(this).find('ul li').length){
                $(this).find('ul li').each(function () {
                    option.values.push($(this).text());
                });
            }else{
                $(this).find('.sku-attr-val .sku-attr-val-frame').each(function () {
                    option.values.push($(this).find('.color').attr('title'));
                });
            }


        }
        else if(option.name == "Size") {
            $(this).find('.pinfo-attr li').each(function () {
                option.values.push($(this).attr('data-name'))
            });
        } else {
            $(this).find('.pinfo-attr li').each(function () {
                option.values.push($(this).attr('data-name'));
            });
        }
         if(option.values.length){
                    options.push(option);

                }

    });


    $('.item-sku dl').each(function(inx){
        count ++;
        var option = {
            name : $(this).find('dt').text(),
            values : []
        }
        if(option.name == '尺码'){
            option.name = 'Size'
        } else if (option.name == '颜色' || option.name =='颜色分类'|| option.name =='机身颜色'){
            option.name = 'Colour'
        }
        if(option.name == "Size") {
            $(this).find('dd ul li ').each(function () {
                option.values.push($(this).find('span').text().split(' ')[0].trim())
            });

        } else if(option.name == "Colour") {
            $(this).find('dd ul li ').each(function () {
                var val = $(this).find('span').text().trim();
                var bg = $(this).find('a').css('background-image');
                var img = bg.replace('url(','').replace(')','').replace(/\"/gi, "").replace('https','http').split('.jpg_')[0]+ '.jpg';
                var obj = {
                    val : val,
                    img : img
                };
                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index;
                    }
                });
                if (obj.index === undefined) {
                    obj.index = product.product.images.push({
                            src : obj.img
                        }) - 1;
                }
                map.push(obj);
                option.values.push($(this).find('span').text().trim())
            });
        } else {
            $(this).find('dd ul li ').each(function () {
                option.values.push($(this).find('span').text().trim())
            });
        }
        if(count<=3){
             if(option.values.length){
                    options.push(option);

                }
        }
    });

    // Rakuten options
    var selectionCount = 0;
    var divOptionsName = $('.variant-area > .b-container-child > .b-control-group > .b-control-label');
    divOptionsName.each(function (inx) {
        var select = true;
        var removSelection = divOptionsName.length - selectionCount;
        if(removSelection  > 3) {
            var selectDiv = $(this).next('div.b-controls').find('select');
            if(selectDiv === undefined || selectDiv.length === 0 || selectDiv.attr('class').indexOf('b-hide') > -1) {
                selectionCount++;
                select = false;
            }
        }
        if(select) {
            var option = {
                name : $(this).text().trim(),
                values : []
            };
            $('.b-controls').each(function () {
                $(this).find('select>option:enabled').each(function () {
                    var val = '';
                    var img = '';
                    if($(this).text().length){
                        val = $(this).text();
                    }
                    if(val.length) {
                        option.values.push(val);
                        if(img.length) {
                            var obj = {
                                val : val,
                                img : img.replace('.32x32', '')
                            };
                            $.each(product.product.images, function(index) {
                                if (obj.img == this.src) {
                                    obj.index = index;
                                }
                            });
                            if (obj.index === undefined) {
                                obj.index = product.product.images.push({
                                        src : obj.img
                                    }) - 1;
                            }
                            map.push(obj);
                        }
                    }
                });
            });
             if(option.values.length){
                    options.push(option);

                }
        }
    });


    // Taobao/Tmall DOM variant extraction removed — now uses JSON via getTaobaoOptionsFromJson()

    /** * /product */
    if($("body:contains('shopify')")) {
        var url = window.location.href + '.json';

        if(product) {
            if(product.hasOwnProperty('product') && !$.isEmptyObject(product.product)) {
                var datas = product.product;
                var variants = datas.variants;
                var images = [];
                if(datas && datas.options !== undefined) {
                    options = Array.from(datas.options);

                    var optionKey = 1;
                    $.each(options, function (i, item) {
                        var optionName = item.name;
                        if(optionName.indexOf('Color') > -1) {
                            return optionKey = i+1;
                        }else if(optionName.indexOf('color') > -1) {
                            return optionKey = i+1;
                        }else if(optionName.indexOf('Colour') > -1) {
                            return optionKey = i+1;
                        }else if (optionName.indexOf('colour') > -1) {
                            return optionKey = i+1;
                        }
                    });
                    for(var index in variants) {
                        var variant = variants[index];
                        var obj = {
                            val : variant['option'+optionKey]
                        };
                        for(var imagesIndex in datas.images ) {
                            if(variant.image_id ==  datas.images[imagesIndex].id ) {
                                obj.img = datas.images[imagesIndex].src;
                                break;
                            }
                        }
                        $.each(product.product.images, function(index) {
                            if (obj.img == this.src) {
                                obj.index = index;
                            }
                        });
                        map.push(obj);
                    }
                }
            }
        }
        $.each(options, function (k,v) {
            $.each(v.values, function (i, item) {
                if(!item || item.length == 0){
                    v.values.splice(i,1);
                }
            })
        });


        if(location.href.indexOf('.fr') != -1 || location.href.indexOf('.es') != -1 || location.href.indexOf('.de') != -1 || location.href.indexOf('.it') != -1){
            $.each(options, function (i, v) {
                v.values = v.values.filter(Boolean);
            })
        };
        return {
            options : options,
            map : map
        };
    }

    // });


    // }


}

function getCombinations(org) {

    function comb(org, level, values, value) {

        $.each(org[level].values, function(inx) {

            var tmp = value;
           if (tmp.length > 0) {
                tmp += " | ";
            }
            if (level == org.length - 1) {
                values.push(tmp + org[level].values[inx]);
            } else {
                tmp += org[level].values[inx];
                comb(org, level + 1, values, tmp);
            }
        });
        return values;
    }
    return comb(org, 0, [], "");
}

function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function showVariantsLoad(combinations,  price, oldPrice, weight, page) {
    importifyVariantsPage = page;
    var variants = [];
    if(page) {
        combinations = combinations.slice(page*100);
    }

    if(combinations.length > 100) {
        importifyVariantsLoadPageCount = page+1;
    } else {
        importifyVariantsLoadPageCount = 0;
    }

    $.each(combinations, function(inx) {
        var opts = combinations[inx].split(" | ");

        if(combinations[inx].length > 254){
            combinations[inx] = combinations[inx].replace(/\s/g,'');
            combinations[inx] = combinations[inx].replace('\n', '');
            combinations[inx] = combinations[inx].replace('↵', '');
            combinations[inx] = combinations[inx].replace('.resizedSwatchElement{white-space:normal!important}.resizedSwatchElement.a-button-text{white-space:normal!important}.resizedSwatchElement.tmm-olp-links{white-space:normal!important;padding:0px!important}', '');
            combinations[inx] = combinations[inx].replace('/', ' / ');
        }
        var variant = {
            price : price,
            compare_at_price : oldPrice != undefined ?oldPrice :localStorage.getItem('oldPrice'),
            title : escapeHtml(combinations[inx]),
            weight : weight ? weight : "0.1"

        };
        $.each(opts, function(i) {

            if(opts[i].length > 254) {
                opts[i] = opts[i].replace(/\s/g, '');
                opts[i] = opts[i].replace('\n', '');
                opts[i] = opts[i].replace('↵', '');
                opts[i] = opts[i].replace('.resizedSwatchElement{white-space:normal!important}.resizedSwatchElement.a-button-text{white-space:normal!important}.resizedSwatchElement.tmm-olp-links{white-space:normal!important;padding:0px!important}', '');
            }
            variant[("option" + (i + 1))] = opts[i];
        });
        variants.push(variant);
        if (inx >= 99) {
            return false;
        }
    });

    return variants;
}

function getVariants(options, price, oldPrice, product, map) {
    var weight = ''

    if($('#weightIn').length){
        weight = $('#weightIn').val();
    }
    var variants = [];
    if (options && options.length > 0) {
        // Shopify supports max 3 options. Limit BEFORE generating combinations
        // to prevent cartesian explosion (e.g. 5 options → thousands of combos).
        if (options.length > 3) {
            // Drop single-value options first — they waste option slots
            // without adding variant differentiation (e.g. Color with 1 value).
            var _multiVal = options.filter(function(o){ return o.values && o.values.length > 1; });
            if (_multiVal.length > 0 && _multiVal.length < options.length) {
                options = _multiVal;
            }
            if (options.length > 3) {
                options = options.slice(0, 3);
            }
        }
        optAndImages = options;
        product.product.options = [];
        $.each(options, function(inx) {
            var name = options[inx].name
            if(options[inx].name.indexOf('/')>-1){
                name = options[inx].name.replace(/\s/g, '')
            }
            product.product.options.push({
                name : name
            });
        });
        options = replaceDuplicates(options);
        var combinations = getCombinations(options);
        if(window.location.href.indexOf("etsy.") > -1 && window.importifyEtsyVariantList.length > 0 && !(product && product.unchecked))
        {
            combinations = importifyEtsyFilterCombinations(combinations);
        }
        localStorage.setItem('importifyCombinations', JSON.stringify(combinations));
        chrome.storage.sync.set({importifyPrice:price, importifyOldPrice:oldPrice});
        variants = showVariantsLoad(combinations,  price, oldPrice, weight, 0);

    } else {
        variants.push({
            price : price,
            compare_at_price : oldPrice,
            weight : weight
        });
    }
    product.product.variants = variants;

    /** @function get Amazon api price*/
    if(href.indexOf('amazon.') > -1)
        getImportifyAmazonVariantsPrice(options, product);
    $.each(product.product.variants, function(k, v)
    {
        if(product.product.variants[k].row_key == k || typeof(product.product.variants[k].row_key) == "undefined")
        {
         product.product.variants[k].row_key = k;
        }
        // Populate split UI via centralized handler (replaces inline row building)
        if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
            ImportifySplitHandler.populate();
        }
    });

    return product;
}

function replaceDuplicates(obj) {
    for (var i = 0; i < obj.length; i++) {
        if(obj[i].values != undefined){
            for (var j = 0; j < obj[i].values.length; j++) {
                for (var k = j + 1; k < obj[i].values.length; k++) {
                    if (obj[i].values[j] == obj[i].values[k]) {
                        obj[i].values[k] = obj[i].name + " " + (k);
                    }
                }
            }
        }

    }
    return obj;
}

function setAliexpressDescription()
{
    $(".description_checkbox:checked").prop("checked", false);
    var desc = "";

    let ali_json_obj;
    if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1 || window.importifyAliNewDesignV2 || typeof(window.importifyAliexpressObj) !== "undefined")
    {
        localStorage.setItem("importify_default_description",getAliexpressSpecs());
        if(localStorage.getItem("importify_selected_custom_description"))
        {
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            if(custom_desc_data.id == "default_desc")
            {
                desc = getAliexpressSpecs();
                $("#shadow #default_description_check").prop("checked",true);
            }
            else if(custom_desc_data.id == "full_desc")
            {
                desc = getAliexpressSpecs()+getAliexpressOverview();
                $("#shadow #full_description_check").prop("checked",true);
            }
            else
            {
                desc = replaceCustomDesc(custom_desc_data);
                $("#shadow #custom_description_check").prop("checked",true);
            }
            $("#shadow #description").val(desc);
            $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());

            return true;
        }
        else
        {
            $("#shadow #default_description_check").prop("checked",true);
            $("#shadow #description").val(getAliexpressSpecs());
            $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            return true;
        }
    }

    //$('html, body').animate({scrollTop:$("#product-detail")[0].offsetTop}, 500);
    if($('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_specs"]').length > 0)
    {
        var state_element = $('.detail-extend-tab .tab-content')[0];
        var config = {childList: true, subtree: true, attributes: true};
        var state_callback = function(mutationsList, observer)
        {
            for(i=0; i< mutationsList.length; i++)
            {
                if(mutationsList[i].target.className == "product-specs")
                {
                    desc = mutationsList[i].addedNodes[0].innerHTML;
                    setTimeout(function () {
                        var info = desc ;
                        if(desc){
                            desc = desc.replace('modname=ckeditor', '').trim()
                        }
                        // Custom description code
                        if(localStorage.getItem("importify_selected_custom_description"))
                        {
                            localStorage.setItem("importify_default_description",getAliexpressSpecs());
                            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
                            if(custom_desc_data.id == "default_desc")
                            {
                                desc = getAliexpressSpecs();
                                 $("#shadow #default_description_check").prop("checked",true);
                            }
                            else if(custom_desc_data.id == "full_desc")
                            {
                                desc = getAliexpressSpecs()+getAliexpressOverview();
                                $("#shadow #full_description_check").prop("checked",true);
                            }
                            else
                            {
                                desc = replaceCustomDesc(custom_desc_data);
                                $("#shadow #custom_description_check").prop("checked",true);
                            }
                            $("#shadow #description").val(desc);
                            $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                        }
                        else
                        {
                            $("#shadow #default_description_check").prop("checked",true);
                            $("#shadow #description").val(desc);
                            $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                            setTimeout(function () {
                                if($("#shadow #description img").length){
                                    $("#shadow #description img").each(function () {
                                        $(this).remove()
                                    })
                                }
                                if($("#shadow #description a").length){
                                    $("#shadow #description a").each(function () {
                                        $(this).remove()
                                    })
                                }
                            },1000)

                            var html = $('#shadow #description').val();
                            if($(html).find('li').length) {
                                var newHtml = '';
                                $(html).find('li').each(function () {
                                    if ($(this).text().indexOf(':') > -1) {
                                        var itemValue = $(this).text().split(':');
                                        itemValue[0] = '<b>' + itemValue[0] + '</b>';
                                        if (newHtml.indexOf(itemValue[0]) == -1) {
                                            newHtml += $(this).html('<li>' + itemValue.join(':') + '</li>').html();
                                        }
                                    } else {
                                        if ($(this).text() != '') {
                                            newHtml += '<li>' + $(this).text() + '</li>';
                                        }
                                    }
                                });

                                $('#shadow #description').val(newHtml);
                                $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                            }
                        }

                    },1000);
                    observer.disconnect();
                }
            }

        }

        var observer = new MutationObserver(state_callback);
        observer.observe(state_element, config);
        $('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_specs"]').click();
    }
    else if($('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_specs"]').length < 1 && aliDescCount < 5)
    {
        setTimeout(function(){setAliexpressDescription();},2000);
        aliDescCount++;
    }
    else if($(".product-property-list").length > 0 && $(".product-property-list").parent().length)
    {
        desc =$(".product-property-list").parent().html().replace(/\:\n/g, ": ").replace(/(\n\s*)+/g, "\n").replace(/\s{2,}/g, " ");
         setTimeout(function () {
        var info = desc ;
        if(desc){
            desc = desc.replace('modname=ckeditor', '').trim()
        }

        // Custom description code
        if(localStorage.getItem("importify_selected_custom_description"))
        {
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            if(custom_desc_data.id == "default_desc")
            {
                desc = getAliexpressSpecs();
                $("#shadow #default_description_check").prop("checked",true);
            }
            else if(custom_desc_data.id == "full_desc")
            {
                desc = getAliexpressSpecs()+getAliexpressOverview();
                $("#shadow #full_description_check").prop("checked",true);
            }
            else
            {
                desc = replaceCustomDesc(custom_desc_data);
                $("#shadow #custom_description_check").prop("checked",true);
            }
            $("#shadow #description").val(desc);
            $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
        else
        {
                $("#shadow #default_description_check").prop("checked",true);
                $("#shadow #description").val(desc);
                $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                setTimeout(function () {
                    if($("#shadow #description img").length){
                        $("#shadow #description img").each(function () {
                            $(this).remove()
                        })
                    }
                    if($("#shadow #description a").length){
                        $("#shadow #description a").each(function () {
                            $(this).remove()
                        })
                    }
                },1000)

                var html = $('#shadow #description').val();
                if($(html).find('li').length) {
                    var newHtml = '';
                    $(html).find('li').each(function () {
                        if ($(this).text().indexOf(':') > -1) {
                            var itemValue = $(this).text().split(':');
                            itemValue[0] = '<b>' + itemValue[0] + '</b>';
                            if (newHtml.indexOf(itemValue[0]) == -1) {
                                newHtml += $(this).html('<li>' + itemValue.join(':') + '</li>').html();
                            }
                        } else {
                            if ($(this).text() != '') {
                                newHtml += '<li>' + $(this).text() + '</li>';
                            }
                        }
                    });
                    $('#shadow #description').val(newHtml);
                    $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                }
        }

    },1000)
    }


}

function setAliexpressOverview()
{
    $('html, body').animate({scrollTop:$("#product-detail")[0].offsetTop}, 500);
    if($('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_prodetail"]').length > 0)
    {
        $('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_prodetail"]').click();
       $(".tab-content div").each(
            function()
            {
                if($(this).attr("class") == "product-overview")
                {
                    var newHtml = $(this).html();
                    $('#shadow #description').val(newHtml);
                    $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                    return false;
                }
            }
        );
    }
}

function getAliexpressOverview()
{
    var output = "";

    if(typeof(window.importifyAliexpressObj) !== "undefined" && typeof(window.importifyAliexpressObj.api_parse_result) !== "undefined")
    {
        output = window.importifyAliexpressObj.api_parse_result.detail_desc;
        return output;
    }

    if(localStorage.getItem('importify_aliexpress_overiew'))
    {
        output = localStorage.getItem('importify_aliexpress_overiew');
        return output;
    }


    if(window.importifyAliNewDesignV2 || window.importifyAliNewDesignV3)
    {
        output = window.importifyAliProductObject['detail_desc'];

        if(output.length < 1)
        {
           output =  importifyGetAliexpressExtendedDesc();
        }

        return output;
    }
    
    //$('html, body').animate({scrollTop:$("#product-detail")[0].offsetTop}, 500);

    if($('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_prodetail"]').length > 0)
    {
       $(".tab-content div").each(
            function()
            {
                if($(this).attr("class") == "product-overview")
                {
                    var tmp_html = $(this).clone();

                    $(tmp_html).find(".detailmodule_html").each(
                        function()
                        {
                            var tmp_text_content = $(this).html();
                            $(tmp_text_content).insertBefore($(this));
                            $(this).remove();
                        }
                    );

                    $(tmp_html).find(".detailmodule_text").each(
                        function()
                        {
                            var tmp_text_content = "<p>"+$(this).text().trim()+"</p>";
                            $(tmp_text_content).insertBefore($(this));
                            $(this).remove();
                        }
                    );

                    $(tmp_html).find(".detailmodule_text-image").each(
                        function()
                        {
                            var tmp_text_content = "";

                            $(this).find("img").each(
                                function()
                                {
                                    $(this).attr("class","");
                                    $(this).attr("width","100%");
                                    tmp_text_content += this.outerHTML;
                                }
                            );
                            $(tmp_text_content).insertBefore($(this));
                            $(this).remove();
                        }
                    );

                    $(tmp_html).find(".detailmodule_image").each(
                        function()
                        {
                            var tmp_text_content = "";

                            $(this).find("img").each(
                                function()
                                {
                                    $(this).attr("class","");
                                    $(this).attr("width","100%");
                                    tmp_text_content += this.outerHTML;
                                }
                            );
                            $(tmp_text_content).insertBefore($(this));
                            $(this).remove();
                        }
                    );

                    $(tmp_html).find("script").remove();

                    output = getCheckedVideos()+$(tmp_html).html();
                    return false;
                }
            }
        );
    }

    localStorage.setItem('importify_aliexpress_overiew',output);

    return output;
}

function resetAliexpressSpecs()
{
    desc = getAliexpressSpecs();
    $("#shadow #default_description_check").prop("checked",true);
    $('#shadow #description').val(getCheckedVideos()+desc);
    $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    
}

function getAliexpressSpecs()
{
    var output = "";
    let ali_json_obj;

    if(typeof(window.importifyAliexpressObj) !== "undefined" && typeof(window.importifyAliexpressObj.api_parse_result) !== "undefined")
    {
        output = window.importifyAliexpressObj.api_parse_result.short_desc;
        return output;
    }

    if(window.importifyAliNewDesignV2 || window.importifyAliNewDesignV3)
    {
        output = window.importifyAliProductObject['specs_desc'];
        return output;
    }

    if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
    {
        $("head script").each(
            function()
            {
                if($(this).text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
                {
                    let start_pos = $(this).text().indexOf("window._dida_config_._init_data_= { data: ")+42;
                    let end_pos = $(this).text().length;
                    let json_string = $(this).text().substring(start_pos,end_pos).trim();
                    json_string = json_string.substring(0,json_string.length-1);
                    
                    try{
                        ali_json_obj = JSON.parse(json_string);
                    }
                    catch(error)
                    {
                        console.warn('Importify: Failed to parse AliExpress JSON', error.message);
                        ali_json_obj = null;
                    }
                    
                }
            }
        );
    }

    if(typeof(ali_json_obj) !== "undefined")
    {

        if(typeof(ali_json_obj) == "object")
        {
            if(typeof(ali_json_obj.data) !== "undefined")
            {
                $.each(ali_json_obj.data,
                    function(index,element)
                    {
                        if(index.indexOf("specsInfo_") > -1)
                        {
                            if(typeof(element.fields) !== "undefined")
                            {
                                if(typeof(element.fields.specs) !== "undefined")
                                {
                                    let desc_html = "<ul>";

                                    $.each(element.fields.specs,
                                        function(spec_index, spec_element)
                                        {
                                            desc_html += "<li><strong>"+spec_element.attrName+": <strong> "+spec_element.attrValue+" </li>";
                                        }
                                    );

                                    desc_html += "</ul>";

                                    output = desc_html
                                }
                            }
                        }
                    }
                );
            }
        }
    }

    if( output.length < 1 && $('.detail-extend-tab .detail-tab-bar li[ae_button_type="tab_prodetail"]').length > 0)
    {
       $(".tab-content div").each(
            function()
            {
                if($(this).attr("class") == "product-specs")
                {
                    var tmp_html = $(this).clone();
                    if($(tmp_html).find("ul").length > 0)
                    {
                        var newHtml = "<p>";

                        $(tmp_html).find("li").each(
                            function()
                            {
                                newHtml += $(this).text().trim()+"<br>";
                            }
                        );

                        newHtml += "</p>";
                    }
                    else
                    {
                        var newHtml = $(this).html();
                    }

                    output = newHtml;
                    return false;
                }
            }
        );
    }
    return output;
}

function setOverviewSpecs()
{
    var tmp_desc = getAliexpressSpecs()+getAliexpressOverview();
    $('#shadow #description').val(getCheckedVideos()+tmp_desc);
    $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function importifyGetAliexpressExtendedDesc()
{
    output = [];
    output['detail_desc'] = "";

    // Getting Detailed desc
    
    if($("#nav-description #product-description").length > 0)
    {
        let tmp_content = $("#nav-description #product-description div[class*='description--origin-part']").clone();
        $(tmp_content).find("script").remove();

        $(tmp_content).children().each(
            function()
            {
                $(this).attr("class", "");
            }
        );

        $(tmp_content).find("div").each(
            function()
            {
                $(this).attr("class", "");
            }
        );

        $(tmp_content).find("p").each(
            function()
            {
                $(this).attr("class", "");
            }
        );

        $(tmp_content).find("image").each(
            function()
            {
                $(this).attr("class", "");
            }
        );
        output['detail_desc'] = $(tmp_content).html();
    }

    return output['detail_desc'];
}

function gui_aliexpress(product, imagesNew, ali_api = false, product_api_parse = "")
{
    if(ali_api)
    {
        var supplier = "";
        var type = "";
        var price = 0;

        if(typeof(product_api_parse.variants) !== "undefined" && product_api_parse.variants.length > 0)
        {
            if(typeof(importifyAliexpressObj.selected_sku) !== "undefined")
            {
                let price_found = false;
                $.each(product_api_parse.variants,
                    function(index, value)
                    {
                        if(importifyAliexpressObj.selected_sku == value.ali_sku)
                        {
                            price_found = true;
                            price = value.price;
                            return false;
                        }
                    }
                );

                if(!price_found)
                {
                    price = product_api_parse.variants[0].price;
                }
            }
            else
            {
                price = product_api_parse.variants[0].price;
            }
        }

        $('#vendorIn').val(supplier);
        $('#typeIn').val(type);
        if(localStorage.weightOption == 1 && product.product.weight > 0) {
        $("#shadow #weightIn").val(product.product.weight);
    }
    else if(product.product.weight < 0)
    {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    else {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
        $("#shadow #nameAll").val(product.product.title);
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
        addPriceMultipler();

        setAliexpressDescription();

        $('#full_description_check').parent().attr("style","");
    }
    else
    {
        let ali_json_obj;
        if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
        {
            $("head script").each(
                function()
                {
                    if($(this).text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
                    {
                        let start_pos = $(this).text().indexOf("window._dida_config_._init_data_= { data: ")+42;
                        let end_pos = $(this).text().length;
                        let json_string = $(this).text().substring(start_pos,end_pos).trim();
                        json_string = json_string.substring(0,json_string.length-1);
                        
                        try{
                            ali_json_obj = JSON.parse(json_string);
                        }
                        catch(error)
                        {
                            console.warn('Importify: Failed to parse AliExpress JSON', error.message);
                            ali_json_obj = null;
                        }
                        
                    }
                }
            );
        }


        if(window.location.href.indexOf("aliexpress") >-1 || window.location.href.indexOf("banggood") >-1 || window.location.href.indexOf("alibaba") >-1 || window.location.href.indexOf("dhgate") >-1 || window.location.href.indexOf("taobao") >-1 || window.location.href.indexOf("tmall") > -1)
        {
            $('#full_description_check').parent().attr("style","");
                        
        }


        $('body').on('click', '#shadow #add-description-images-importify', function () {
            $(this).parent().remove();
            $(window).scrollTop(10000, 'slow');
            //
        });

        setTimeout(function () {
            var main_image_select = "";
            $.each(imagesNew, function(key, val) {
                var src = $(this).attr("src");
                if(src.indexOf(".jpg") > -1)
                {
                    src = src.replace(".jpg_50x50", "");
                }

                if(src.indexOf(".png") > -1)
                {
                    src = src.replace(".png_50x50", "");
                }

                if(!$('link[href="'+src+'"]').length){
                    var img = new Image();
                    img.onload = function() {
                        if(this.width > 100 && this.height >  100) {
                            product.product.images.push({
                                src : src
                            });
                            var i =  product.product.images.length -1;
                            div = '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                            $('#shadow #importify_images .flexes:last').after(div);
                        }
                    };
                    img.src = src;
                    main_image_select += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";
                }

            });
            
            if(main_image_select.length > 0)
            {
                $('#shadow #select-main-img .modal-body').html(main_image_select);
            }


           setTimeout(function(){importifyAddAliexpressDescriptionImages(product.product.images);},1500);
        },1000)

        setTimeout(
            function()
            {
                $("#shadow #importify_images .flexes").not(".hide").eq(0).addClass("main-image").removeClass("video-selection");
                $("#shadow #importify_images .flexes").not(".hide").eq(0).find('.image-hover').remove();
                $("#shadow #importify_images .main-image").find("input").attr("style","display:none;");
                $("#shadow #importify_images .main-image").append("Click to change the main image");
                $("#shadow .mainImg img").attr("src",$("#shadow #importify_images .main-image").find("img").attr("src"));
                $("#main_image_path").val($("#shadow #importify_images .main-image").find("img").attr("src"));
            },
            2000
        );


        if(window.importifyAliNewDesignV2 || window.importifyAliNewDesignV3)
        {
            var supplier = window.importifyAliProductObject['vendor'];
            var type = "";
            var price = 0;

            price = window.importifyAliProductObject['price'];

            $('#vendorIn').val(supplier);
            $('#typeIn').val(type);
        }
        else
        {
            var supplier = $(".store-header-container span.shop-name > a").text();
            if(!supplier){
                supplier  = $('.store-name').text();
            }
            $('#vendorIn').val(supplier);

            var type = $('.ui-breadcrumb >.container > h2 > a').text();
            if(!type){
                type = $('div.breadcrumb a:last').text();
            }
            $('#typeIn').val(type);

            var price = 0;
        

            if(typeof(ali_json_obj) == "object")
            {
                if(typeof(ali_json_obj.data) !== "undefined")
                {
                    $.each(ali_json_obj.data,
                        function(index,element)
                        {
                            if(index.indexOf("price_") > -1)
                            {
                                if(typeof(element.fields) !== "undefined")
                                {
                                    if(typeof(element.fields.minActivityAmount) !== "undefined")
                                    {
                                        price = element.fields.minActivityAmount.value
                                    }

                                    if(price == 0 && typeof(element.fields.minAmount) !== "undefined")
                                    {
                                        price = element.fields.minAmount.value
                                    }
                                }
                            }
                        }
                    );
                }
            }
            else
            {
                if ($("[itemprop=highPrice]").length) {
                    price = $("[itemprop=highPrice]").text();
                } else {
                    price = $("span[itemprop=price]").text();
                }

                if($(".product-main .product-price").length > 0 && price == 0)
                {
                    price = $(".product-main .product-price .product-price-current .product-price-value").text().trim();
                }

                if($(".product-main .uniform-banner").length > 0 && price == 0)
                {
                    price = $(".product-main .uniform-banner .uniform-banner-box-price").text().trim();
                }

                // Flash Sale Price
                if(price == 0)
                {
                    $("head script[type='application/ld+json']").each(
                        function()
                        {
                            if($(this).text().indexOf('"@context":"https://schema.org/","@type":"Product"') > -1)
                            {
                                var tmp_data = JSON.parse($(this).text());
                                price = tmp_data[0].offers.price;
                                return true;
                            }
                        }
                    );
                }
                if(typeof(price) == "string")
                {
                     if(price.indexOf('/')>-1){
                        price = price.split('/')
                        price = price[0];
                    }
                    if(price.indexOf('-')>-1){
                        price = price.split('-')
                        price = price[price.length-1];
                    }

                    price = importifyReplaceCurrency(price);
                    price = importifyToFloat(price);
                }
            }


            
        }

        setAliexpressDescription();
        $("#shadow #nameAll").val(product.product.title);
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
        addPriceMultipler();
        
        if(!product.product.weight){
            var weightData = $('#shadow #description').find('li:contains(Weight)').text().split(':')
            product.product.weight = weightData[weightData.length-1].replace('kg', '').trim()
        }
        if(localStorage.weightOption == 1 && product.product.weight > 0) {
        $("#shadow #weightIn").val(product.product.weight);
    }
    else if(product.product.weight < 0)
    {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    else {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    }


    //aliexpress affiliate
    addAffiliateAliexpress();
    var show = true;
    var title = product.product.title;
    if(show==true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );
        if(localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes")
        {
            $("#shadow #tagIn").val(importifyGetAliexpressTags());
        }

        if(ali_api)
        {
            var optionsAndImages = {options: product_api_parse.options, map :product_api_parse.image_map};
            $('#sku_global').val(product_api_parse.ali_id);
        }
        else if(window.importifyAliNewDesignV2 || window.importifyAliNewDesignV3)
        {
            var optionsAndImages = {options: window.importifyAliProductObject['options'],map: window.importifyAliProductObject['map']};
            $('#sku_global').val(window.importifyAliProductObject['sku']);
        }
        else
        {
            var optionsAndImages = getAliOptions(product);
            if(!optionsAndImages.options.length){
                optionsAndImages =   getAliexpressOptions(product)
            }

            var url = window.location.href.split('/');
            $('#sku_global').val(url[url.length-1].split('.')[0]);
        }

        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
        var map = optionsAndImages.map;
        var sku = '';

        // Mapping Prices to variants
        product.product.variants = importifyMapAliexpressVariantPrices(product.product.variants);
        $('#switch').click(function(){
            if($('#switch').is(':checked')){
                $('#global').hide();
                $.each(product.product.variants,function(i,v){
                    sku += '<div style="margin:1%" class = "sku_barcode sku_'+i+'"><h4 style="margin-bottom: 2%">Variant #'+ (i+1) +': '+v.title+'</h4><label style="float: left" class="'+i+'"> Variant SKU  <input type="text"  class="sku_'+i+'"></label><label style="float:right;" class="'+i+'"> Variant Barcode  <input type="text"  class="barcode_'+i+'"></label> </div><hr class="hr" style="margin-top:8%">';
                });
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
        

        ImportifyVariantHandler.register(product, optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        importifyCheckProductOverride();
        $("body").on("click", "#shadow #addBtnSec", function() {
            // If override toggle is ON, start the override flow instead of normal import
            var isOverrideOn = $('#shadow #override_check').is(':checked') ||
                               $('#shadow #override_check_tabbar').is(':checked');
            if (isOverrideOn) {
                if (!$('#shadow').hasClass('override-mode')) {
                    // Enter override flow — fetch product list
                    if (typeof startOverrideFlow === 'function') {
                        startOverrideFlow();
                    }
                }
                return false;
            }

            if($("#shadow #description").val().length < 10)
            {
                setAliexpressDescription();
            }
            if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset', 'Select at-least 1 variant to import')
                return  false;

            }
            checkVariantImages();
            imagesChecked(product.product.images, product);
            if(!importRequaridParamsImportify()){
                return false;
            }
            var price = $("#shadow #priceInputElm").val();
            var collection = $("#collect").multipleSelect("getSelects");
            var oldPrice = $("#shadow #oldPriceInputElm").val();
            importifyOldPriceInputElmValue = parseFloat($('#oldPriceInputElm').val());
            var single = $("#shadow #multipleRadio").prop("checked");
            var description = $("#shadow #description").val().replace(/\n/g, "");
            var type = $("#shadow #typeIn").val();
            var tag = $("#shadow #tagIn").val();
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();
            if($(".store-header-container span.shop-name").length){
                var supplier = $(".store-header-container span.shop-name").html().replace(/i>/g,'span>').replace(':',': ');
            }
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
            var priceEnd = localStorage.getItem('PriceEnding');
            var priceAmount = localStorage.getItem('amountMarkupPrice');
            var priceAmountCp = localStorage.getItem('fixedAmountMarkupPrice');
            localStorage.pType = type;
            localStorage.pTag = tag;
            // localStorage.pWeight = weight;


            localStorage.dsc = $("#shadow #description").val();
            
            if(typeof(importifyAliexpressObj) == "undefined" || typeof(importifyAliexpressObj.api_parse_result) == "undefined")
            {
                if($('#switch').is(':checked')){
                    $.each(product.product.variants,function(i,v){

                        if($('input.sku_'+i).val().length>0){
                            v.sku= $('input.sku_'+i).val();

                        }if($('input.barcode_'+i).val().length>0){
                            v.barcode=$('input.barcode_'+i).val()
                        }
                    })
                }else{
                    $.each(product.product.variants,function(i,v){
                        if($('#sku_global').val().length){
                            v.sku= $('#sku_global').val();
                        }if($('#barcode_global').val().length){
                            v.barcode=$('#barcode_global').val();
                        }
                    })
                }
            }

            /* s */
            if($('#var_price input.include_variant').length) {
                if (!$('input.include_variant').is(':checked')) {
                    product.product.options = '';
                } else {
                    product.product.variants = $.grep(product.product.variants,function(el,i)
                    {
                        if($('#price_switch').is(':checked')){
                            if($("#var_price table tbody input.include_variant_"+el.row_key).is(":checked"))
                            {
                                return true;
                            }
                        }
                        else
                        {
                            if($("#var_price table tbody tr").eq(el.row_key).find("input.include_variant").is(":checked"))
                            {
                                return true;
                            }
                        }
                        return false;
                    })
                }
            }

            if($('#price_switch').is(':checked')){
                $.each(product.product.variants,function (i,v){
                    if($('input.variant_price_'+i).val() != undefined && $('input.variant_price_'+i).val().length>0){
                        v.price= $('input.variant_price_'+i).val();
                    } else{
                        v.price = price;
                    }
                    v.compare_at_price = importifyChangeCompareAtPrice(v.compare_at_price);
                })
            } else if(!window.importifyAliexpressVaraintPrices){
                $.each(product.product.variants,function(i,v){
                    v.price= price;
                    v.compare_at_price = oldPrice;
                })
            }
            var sku_code = '';
            $.each(product.product.variants, function(k, v) {
                if(v.sku){
                    sku_code = v.sku;
                    return false;
                }
            });
            if (!single) {
                var name = $("#shadow #nameAll").val();
                product.product.title = name;
                product.product.collection = collection;


                product.product.body_html = description;
                var notCheckedImages = getNotCheckedImages();
                for (var i in product.product.images) {
                    if(notCheckedImages.indexOf(product.product.images[i].src) != -1) {
                        delete product.product.images[i];
                    }
                }
                product.product.product_type = type;
                product.product.published = published;
                product.product.tags = tag;
                product.product.vendor = $("#shadow #vendorIn").val();
                if(typeof(importifyAliexpressObj) == "undefined" || typeof(importifyAliexpressObj.api_parse_result) == "undefined")
                {
                    product.product.sku = sku_code;
                }
                else
                {
                    product.product.sku = $('#sku_global').val();
                }

                product.product.weight = weight;
                product.product.supplier = supplier;
                product.product.price_markup = price_val;
                product.product.amountMarkupPrice = priceAmount;
                product.product.fixedAmountMarkupPrice = priceAmountCp;
                product.product.cp = oldPrice_val;
                product.product.cent = priceEnd;
                product.product.main_image = $("#shadow #main_image_path").val();

                $.each(product.product.variants, function(k, v) {
                    //v.compare_at_price = oldPrice;
                    v.weight = weight;
                });


                addProduct(product, optionsAndImages.map);
            } else {
                var variants = product.product.variants;
                $.each(optionsAndImages.map, function(k, v) {
                    if(typeof(v) !== "undefined")
                    {
                        v.img = v.img.replace("_.webp","");
                    }
                });
                singles(variants, description, type, published, tag, weight, optionsAndImages);
            }
        });
    }
}

function gui_ebay(product) {

    var supplier = $('div.mbg').html();
    $('#vendorIn').val(supplier);


    var price = 0;
    var cp=0;
    var myarray = [];

    if ($("#prcIsum").length > 0) {
        price = $("#prcIsum").text().replace(/[!"#£$CDNEURSGBP%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").replace(',','.').trim();;
        if($('#orgPrc').length > 0){
            myarray = $('#orgPrc').text().trim().split(' ');
            cp = myarray[1].replace("$","").trim();

        }else{
            cp = price ;
        }

    } else if($("#mm-saleDscPrc").length > 0){
        price = $("#mm-saleDscPrc").text().replace(/[!"#£$CDNEURSGBP%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").replace(',','.').trim();;
        if($('#orgPrc').length > 0){
            myarray = $('#orgPrc').text().trim().split(' ');
            cp = myarray[1].replace("$","").trim();

        }else{
            cp = price ;
        }
    }
    price = cp;

    if($(".itemAttr").length>0)
    {
        $('.itemAttr a').remove();
        $('.itemAttr table div').css('width','360px');
        desc=$(".itemAttr").html().replace(/<table/g,'<table style = "table-layout:auto !important" ').replace(/h2/g,'p');
    }else if($("#desc_div").length>0)
    {
        $('#desc_div a').remove();
        $('#desc_div table div').css('width','360px');
        desc=$("#desc_div").html().replace(/<table/g,'<table style = "table-layout:auto !important" ').replace(/h2/g,'p');
    }

    $("#shadow #nameAll").val(product.product.title);

    if(localStorage.getItem('PriceMarkup')){
        price1=parseInt(localStorage.getItem('PriceMarkup'))*0.01*price;
        $('#costInShop').val(price);
        price_percentage_val=localStorage.getItem('PriceMarkup')
    }else{
        price1=0.01*100*price
        price_percentage_val=100
    }
    if(localStorage.getItem('ComparePrice')){
        price2=parseInt(localStorage.getItem('ComparePrice'))*0.01*price;
        compare_price_val=localStorage.getItem('ComparePrice')
    }else {
        price2=0.01*150*price
        compare_price_val=150
    }
    if(localStorage.getItem('PriceEnding')){
        if(localStorage.getItem('PriceEnding')){
            cp2=price2.toString().split('.');
            price2=cp2[0]+'.'+localStorage.getItem('PriceEnding')
        }
        if(localStorage.getItem('PriceEnding')){
            cp1=price1.toString().split('.');
            price1=cp1[0]+'.'+localStorage.getItem('PriceEnding')
        }
        price3=localStorage.getItem('PriceEnding')
    }else{
        price3='';
    }

    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
        desc = replaceCustomDesc(custom_desc_data);
    }

    var info = desc;
    $("#shadow #priceInputElm").val(parseFloat(price1).toFixed(2));
    $("#shadow #oldPriceInputElm").val(parseFloat(price2).toFixed(2));
    $(".price-ending").val(price3);
    $(".price-percentage").val(price_percentage_val);
    $(".compare-price").val(compare_price_val);
    $("#shadow #description").val(desc);
    $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());

    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    var new_images = Array.from(product.product.images);
    var show = true;
    var const_price = price;
    var const_cp = price2;
    var title = product.product.title;
    if(show==true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );


        var optionsAndImages = getAliOptions(product);
        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product,  optionsAndImages.map);
        var map = optionsAndImages.map;
        // Populate split UI via centralized handler
        if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
            ImportifySplitHandler.populate();
        }
        var sku = '';
        $('#switch').click(function(){
            if($('#switch').is(':checked')){
                $('#global').hide();
                $.each(product.product.variants,function(i,v){
                    sku += '<div style="margin:1%" class = "sku_barcode sku_'+i+'"><h4 style="margin-bottom: 2%">Variant #'+ (i+1) +': '+v.title+'</h4><label style="float: left" class="'+i+'"> Variant SKU  <input type="text"  class="sku_'+i+'"></label><label style="float:right;" class="'+i+'"> Variant Barcode  <input type="text"  class="barcode_'+i+'"></label> </div><hr class="hr" style="margin-top:8%">';
                })
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
        ImportifyVariantHandler.register(product, optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        $('#sku_global').val($('#descItemNumber').text());
        importifyCheckProductOverride();
        $("body").on("click", "#shadow #addBtnSec", function() {
            // If override toggle is ON, start the override flow instead of normal import
            var isOverrideOn = $('#shadow #override_check').is(':checked') ||
                               $('#shadow #override_check_tabbar').is(':checked');
            if (isOverrideOn) {
                if (!$('#shadow').hasClass('override-mode')) {
                    if (typeof startOverrideFlow === 'function') {
                        startOverrideFlow();
                    }
                }
                return false;
            }

            if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset', 'Select at-least 1 variant to import')
                return  false;

            }
            if(!importRequaridParamsImportify()){
                return false;
            }
            var price = $("#shadow #priceInputElm").val(); var collection = $("#collect").multipleSelect("getSelects");
            var oldPrice = $("#shadow #oldPriceInputElm").val();
            var single = $("#shadow #multipleRadio").prop("checked");
            var description = $("#shadow #description").val().replace(/\n/g, "");
            var type = $("#shadow #typeIn").val();
            var tag = $("#shadow #tagIn").val();
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();
            var price_val = localStorage.getItem('PriceMarkup');
            var cp = localStorage.getItem('ComparePrice');
            var ending = localStorage.getItem('PriceEnding');
            $('div.mbg span.mbg-l').remove();
            var supplier = 'Store:'+$('div.mbg').html();
            localStorage.pType = type;
            localStorage.pTag = tag;
            localStorage.pWeight = weight;

            localStorage.dsc = $("#shadow #description").val();
            if($('#switch').is(':checked')){
                $.each(product.product.variants,function(i,v){
                    if($('input.sku_'+i).val().length>0){
                        v.sku= $('input.sku_'+i).val()

                    }if($('input.barcode_'+i).val().length>0){
                        v.barcode=$('input.barcode_'+i).val()
                    }
                })
            } else{
                $.each(product.product.variants,function(i,v){
                    if($('#sku_global').val().length>0){
                        v.sku= $('#sku_global').val()
                    }if($('#barcode_global').val().length>0){
                        v.barcode=$('#barcode_global').val()
                    }
                })
            }

            /* s */
            if($('#var_price input.include_variant').length>0) {
                if (!$('input.include_variant').is(':checked')) {
                    product.product.options = '';
                } else {
                    product.product.variants = $.grep(product.product.variants,function(el,i) {
                        if(!$('input.include_variant_'+i).is(':checked')) {
                            return false
                        }
                        return true;
                    })
                }
            }


            var sku_code = '';
            $.each(product.product.variants, function(k, v) {
                if(v.sku){
                    sku_code = v.sku;
                    return false;
                }
            });
            if($('#price_switch').is(':checked')){
                $.each(product.product.variants,function(i,v){
                    if($('input.variant_price_'+i).val().length>0){
                        v.price= $('input.variant_price_'+i).val()
                    } else{
                        v.price = price;
                    }
                })
            } else{
                $.each(product.product.variants,function(i,v){
                    v.price= price
                })
            }
            if (!single) {
                var name = $("#shadow #nameAll").val();
                product.product.title = name; product.product.collection = collection;
                product.product.body_html = description;
                product.product.product_type = type;
                product.product.published = published;
                product.product.tags = tag;product.product.vendor = $("#shadow #vendorIn").val();
                product.product.price_markup = price_val;
                product.product.cp = cp;
                product.product.cent = ending;
                product.product.sku = sku_code; product.product.weight = weight;
                product.product.supplier = supplier;

                $.each(product.product.variants, function(k, v) {
                    v.compare_at_price = oldPrice;
                    v.weight = weight;
                });
                addProduct(product, optionsAndImages.map);
            } else {
                var variants = product.product.variants;
                singles(variants, description, type, published, tag, weight, optionsAndImages);
            }
        });
    }
}

function singles(variants, description, type, published, tag, weight, optionsAndImages) {
    // Reset tracking state
    multiVariantsNames = [];
    successData = [];
    responseCunt = 0;
    single = false;

    // Determine secondary options (options NOT in map = options that aren't the color/image axis)
    var secondaryOptions = null;
    if (optionsAndImages.options.length > 1) {
        secondaryOptions = [];
        $.each(optionsAndImages.options, function(k, v) {
            var isInMap = false;
            $.each(optionsAndImages.map, function(k1, v1) {
                if (v.values.indexOf(v1.val) !== -1) {
                    isInMap = true;
                    return false;
                }
            });
            if (!isInMap) {
                secondaryOptions.push(v);
            }
        });
        if (secondaryOptions.length === 0) secondaryOptions = null;
    }

    // ---- Collect checked card data while DOM is still visible ----
    var colorEntries = (typeof ImportifySplitHandler !== 'undefined') ? ImportifySplitHandler.getColorEntries() : [];
    var checkedCards = [];
    $('#shadow .split-card').each(function() {
        var $card = $(this);
        if (!$card.find('.split-chk').is(':checked')) return;
        var index = parseInt($card.attr('data-split-index'));
        var entry = colorEntries[index];
        checkedCards.push({
            entry: entry,
            title: $card.find('.split-title-input').val(),
            price: $card.find('.split-price-input').val(),
            oldPrice: $card.find('.split-compare-input').val()
        });
    });

    var importAllImages = $('#shadow #import-split-images').is(':checked');
    var splitWeight = $("#shadow #weightIn").val();
    var splitVendor = $("#shadow #vendorIn").val();
    var collection = [];
    try { collection = $("#collect").multipleSelect("getSelects"); } catch(e) { collection = []; }

    if (checkedCards.length === 0) {
        return;
    }

    // ---- Build all product objects up front ----
    var productQueue = [];
    for (var ci = 0; ci < checkedCards.length; ci++) {
        var card = checkedCards[ci];
        var entry = card.entry;
        var img = entry.img || '';
        var sku_code = '';

        var singleProduct = {
            product: {
                body_html: description,
                images: [{ src: img }],
                product_type: type,
                published: published,
                tags: tag,
                title: card.title,
                collection: collection,
                variants: [],
                weight: splitWeight,
                vendor: splitVendor
            },
            option1: entry.val
        };

        if (secondaryOptions) {
            singleProduct = getVariants(secondaryOptions, card.price, card.oldPrice, singleProduct, optionsAndImages.map);
            $.each(variants, function(k, v) {
                if (v.sku) {
                    sku_code = v.sku + '-' + entry.mapIndex;
                    return false;
                }
            });
            $.each(singleProduct.product.variants, function(i, v) {
                v.sku = sku_code;
            });
            singleProduct.product.sku = sku_code;
        } else {
            singleProduct.product.variants.push({
                compare_at_price: card.oldPrice,
                title: card.title,
                weight: weight,
                price: card.price
            });
            $.each(variants, function(k, v) {
                if (v.sku) {
                    sku_code = v.sku + '-' + entry.mapIndex;
                    return false;
                }
            });
            $.each(singleProduct.product.variants, function(i, v) {
                v.sku = sku_code;
            });
            singleProduct.product.sku = sku_code;
        }

        // Clean .webp suffixes
        if (singleProduct.product.images && singleProduct.product.images[0] &&
            singleProduct.product.images[0].src) {
            singleProduct.product.images[0].src =
                singleProduct.product.images[0].src.replace('_.webp', '');
        }

        // Import All Images option — deep clone to avoid shared references
        if (importAllImages && product && product.product && product.product.images) {
            singleProduct.product.images = JSON.parse(JSON.stringify(product.product.images));
        }

        productQueue.push({
            product: singleProduct,
            colorName: entry.val
        });
    }

    // ---- Hide GUI and show loader popup (same flow as addProduct) ----
    $("#addBtnCon, #shadow").hide();
    importifyImportInProgress = true;
    createMenu('loader');

    // ---- Process products sequentially ----
    var current = 0;
    var total = productQueue.length;
    var splitResults = [];

    function processNextSplit() {
        if (current >= total) {
            // All done — show success popup
            showSplitSuccess();
            return;
        }

        var item = productQueue[current];

        // Update loader text to show progress
        setTimeout(function() {
            // Update new progress card elements if they exist
            $('#importify-progress-status-text').text('Importing product ' + (current + 1) + ' of ' + total + '...');
            $('#importify-progress-counter').text(item.colorName || '');
            var splitPct = Math.round(((current) / total) * 100);
            $('#importify-progress-pct').text(splitPct + '%');
            $('#importify-progress-bar').css('width', splitPct + '%');
            // Fallback for old UI elements
            $('.import-message').text('Importing product ' + (current + 1) + ' of ' + total + '...');
            $('.importify-popup-subtitle').text(item.colorName);
        }, 0);

        var sendData = {
            command: "addProduct",
            data: item.product,
            map: [],
            image_dropdown_chosed: [],
            maping_variants: {},
            link: location.href,
            keep_images: false
        };

        chrome.runtime.sendMessage(sendData, function(response) {
            if (response && (response.status === 'ok' || (typeof response.id !== 'undefined' && response.id !== ''))) {
                // Read stored handle/id for View link (background.js sets these after each import)
                chrome.storage.sync.get(['id', 'handle', 'store_platform', 'StoreUr', 'dest_type'], function(storeResult) {
                    var viewUrl = '';
                    var editUrl = '';
                    if (storeResult.StoreUr) {
                        if (storeResult.dest_type === 'wix') {
                            viewUrl = '';
                        } else if (storeResult.StoreUr.indexOf('https') < 0) {
                            viewUrl = 'https://' + storeResult.StoreUr + '/products/' + storeResult.handle;
                            editUrl = 'https://' + storeResult.StoreUr + '/admin/products/' + storeResult.id;
                        } else {
                            viewUrl = storeResult.StoreUr + '/products/' + storeResult.handle;
                            editUrl = storeResult.StoreUr + '/wp-admin/post.php?post=' + storeResult.id + '&action=edit';
                        }
                    }
                    splitResults.push({
                        success: true,
                        colorName: item.colorName,
                        viewUrl: viewUrl,
                        editUrl: editUrl
                    });
                    current++;
                    setTimeout(processNextSplit, 500);
                });
            } else {
                splitResults.push({
                    success: false,
                    colorName: item.colorName,
                    viewUrl: '',
                    editUrl: ''
                });
                current++;
                setTimeout(processNextSplit, 500);
            }
        });
    }

    function showSplitSuccess() {
        importifyImportInProgress = false;

        var successCount = 0;
        var failCount = 0;
        for (var i = 0; i < splitResults.length; i++) {
            if (splitResults[i].success) successCount++;
            else failCount++;
        }

        var _splitBtns = [];

        // Add individual View links for each successful product
        if (published === 'true' || published === true) {
            var viewNum = 0;
            for (var j = 0; j < splitResults.length; j++) {
                if (splitResults[j].success && splitResults[j].viewUrl) {
                    viewNum++;
                    if (viewNum === 1) {
                        _splitBtns.push({label: 'View', href: splitResults[j].viewUrl, primary: true});
                    } else {
                        _splitBtns.push({label: 'View ' + viewNum, href: splitResults[j].viewUrl});
                    }
                }
            }
        }

        _splitBtns.push({label: 'Import List', href: 'https://app.importify.net/dashboard/products/index'});
        _splitBtns.push({label: 'Done', action: 'close'});

        var _splitTitle = successCount + ' Product' + (successCount !== 1 ? 's' : '') + ' Created Successfully';
        var _splitSub = failCount > 0 ? failCount + ' failed to import.' : 'All products are now in your store catalog.';

        importifyProgressController.completeAll(function () {
            $('#shadow').remove();
            $('.home-content').html(buildImportSuccessHtml({
                title: _splitTitle,
                subtitle: _splitSub,
                productData: product.product,
                buttons: _splitBtns
            }));
        });
    }

    processNextSplit();
}
var tried_second = false;
var trigger = true;


function init(){
    spanStyle = spanStyle.replace("ICON_PLACEHOLDER", chrome.runtime.getURL("icons/icon30.png"));
    smallSpanStyle = smallSpanStyle.replace("ICON_PLACEHOLDER", chrome.runtime.getURL("icons/icon30.png"));
}

var img_list = [];
var additional_images = [];
var selected = 0;
function variants(variants, options, map, images, notchecked) {
    // Reset accumulated images to prevent stale data from previous products on SPA sites
    additional_images = [];

    if(notchecked == undefined) {
        notchecked = false;
    }
    if(importifyVariantsLoadPageCount) {
        importifyProductOptions = options;
        importifyProductMap = map;
        importifyProductImages = images;
    }
    if($.isEmptyObject(variants) || $.isEmptyObject(options)) {
        return false;
    }
    var variant_images = {};
    var pushed_images = [];
    if(!$.isEmptyObject(map)) {
        $.each(map, function (i, v) {
            if(v !== undefined && v.img !== undefined) {
                variant_images[v.val] = map[i];
                if(pushed_images.indexOf(v.img) == -1) {
                    pushed_images.push(v.img);
                    additional_images.push({src: v.img});
                }
            }
        });
    }
    if (images !== undefined && !$.isEmptyObject(images)) {
        $.each(images, function (i, img) {
            if (img !== undefined && img.hasOwnProperty('src') && img.src !== undefined && img.src.length) {
                if (pushed_images.indexOf(img.src) == -1) {
                    pushed_images.push(img.src);
                    additional_images.push({src: $(this)[0].src});
                }
            }
        });
    }
    if(!importifyVariantsPage) {
        createModalIMagesImportify(additional_images);
    }
    var div = '';
    var variant_div = '';
    var variant_name = '';
    var checked = 'disabled';
    if(!importifyVariantsPage) {
        checked = 'checked';
        variant_div += '<table>';
        variant_div += '<thead><tr>';
        variant_div += '<th><input id="unselect" style="margin-top:46px " type="checkbox"></th>';
        variant_div += '<th ><div style="margin-top:46px ">#</div></th>';
        variant_div += '<th ><div style="margin-top:46px "></div> Variant</th>';

        // CHekcing if we have the options translated
       // if(typeof(product.product.options[0].original_name) !== "undefined")

        if (typeof(product) !== "undefined" && typeof(product.product) !== "undefined" &&  typeof(product.product.options) !== "undefined" && product.product.options.length > 0 && typeof(product.product.options[0].original_name) !== "undefined")
        {
            options = product.product.options;
        }
        else if(typeof(iOfferClass) !== "undefined" && typeof(iOfferClass.product) !== "undefined" && typeof(iOfferClass.product.product) !== "undefined" &&  typeof(iOfferClass.product.product.options) !== "undefined" && iOfferClass.product.product.options.length > 0 && typeof(iOfferClass.product.product.options[0].original_name) !== "undefined")
        {
            options = iOfferClass.product.product.options;
        }
        
        $.each(options, function(i) {
            var key = ++i;
         //   var variantName =$(this)[0].name;
                var variantName = this.name;
            if(variantName != undefined){
                variantName = variantName.replace(/"/g , "&quot;");
            }
            variant_name = '<div class="form-control"><input type="text" class="form-control variant-name" data-optionkey="'+key+'" data-oldvalue="'+variantName+'"   value="' + variantName + '"></div>';
            variant_div += `<th><input type="checkbox" data-optionkey="${key}" class="unselect_option" checked>${variant_name}</th>`;
        });
        variant_div += '<th> <div style="margin-top:46px ">Price</div></th>';
        variant_div += '</tr></thead>';
        variant_div += '<tbody>';
        variant_div += '</tbody></table>';
    }
    if(variant_div.length) {
        $('#var_price').append(variant_div);
    }
    var selected = 0;
    if(notchecked) {
        //importifyOldPriceInputElmValue = parseFloat($('#oldPriceInputElm').val());
    }


    var allRowsHtml = '';
    $.each(variants, function (k) {
        if($('#shadow .include_variant:checked').length < 100) {
            checked = '';
        } else {
            checked = 'disabled';
        }
        var variant_tr = '';
        var variant = $(this)[0];
        var variantsKey = k;
        var number = variantsKey+1;
        var variantsAlts = [];
        if(importifyVariantsPage) {
            number = number+(100*importifyVariantsPage);
            variantsKey = variantsKey + (100*importifyVariantsPage);
        }
        
        if(!$.isEmptyObject(variant_images)) {
            selected = selected_img(additional_images, variant_images, variant, variantsAlts);
            // /image_dropdown_chosed[variantsKey] = selected;
        }

        variant_tr += '<tr class = "variant_price variant_price_'+ variantsKey + '" data-key="'+variantsKey+'">';
        variant_tr += '<td><input type="checkbox" class = "include_variant include_variant_' + variantsKey + '"></td>';
        variant_tr += '<td>'+number+'</td>';
        variant_tr += '<td> <div id="select_img_'+variantsKey+'" class="select-img"  data-selected="'+selected+'">';
        var src ='';

        if(window.location.href.indexOf("amazon.") > -1)
        {
            let tmp_image_find = importifyGetVariantImageFromMap(variant, options, map);
            if(tmp_image_find)
            {
                src = tmp_image_find;
            }
        }
        else
        {
            if(additional_images[selected] && additional_images[selected].hasOwnProperty('src')) {
                src = additional_images[selected].src;
            }
        }


        if(!$('link[href="'+src+'"]').length) {
            variant_tr += '<img width="50px" src="'+src+'"></div>';

        }else{
            variant_tr += '</div>';

        }
        variant_tr += '</div></td>';
        $.each(options, function (i) {
            var key = ++i;
            var optionValue = variant['option'+key];
            if(optionValue !== undefined) {
                optionValue = optionValue.replace(/"/g , "&quot;");
                var input = $('.variants-option'+key).find('input[value="'+optionValue+'"]');
                if(typeof maping_variant_values['option'+key] == 'undefined') {
                    maping_variant_values['option'+key] = [];
                }
                maping_variant_values['option'+key][optionValue] = optionValue;
                variant_tr += '<td><div class="form-control"><input type="text" data-optionkey="'+key+'" data-oldvalue="'+optionValue+'" value="' + optionValue + '"class="change_variant_value"></div></td>';
            }
        });

        /**@variation  price */
        var variantPrice = $("#shadow #priceInputElm").val();


        

        // if(window.location.href.indexOf("amazon.") > -1 && notchecked)
        // {
        //     if(variant.hasOwnProperty('price') && variant.price > 0) {
        //         variantPrice = variant.price;
        //     }
        // }
        // else
        // {
        if(variant.hasOwnProperty('price')) 
        {
            variantPrice = variant.price;

            if($("#shadow #currency_conversion_toggle").is(":checked"))
            {
                variantPrice = calculateCurrencyPrice(variant.price);
            }
        }
        // }

        var variantPriceChanged = importifyChangePrice(variantPrice);

        if(isNaN(variantPriceChanged)) {
            variantPriceChanged = variantPrice;
        }
        var variantCompareAtPrice = '';
        if(variantPrice !== undefined ) {
            variantCompareAtPrice =  importifyChangeCompareAtPrice(variantPrice);
        } else {
            variantCompareAtPrice =  importifyChangeCompareAtPrice($("#shadow #costInShop").val());
        }

        if(notchecked) {
            if(!isNaN(parseFloat(importifyPriceInputElmValue))) {
                variant.price = importifyPriceInputElmValue;
            } else {
                variant.price = variantPriceChanged;
            }

            if(!isNaN(parseFloat(importifyOldPriceInputElmValue)) && window.location.href.indexOf("etsy.") < 0 && window.location.href.indexOf("aliexpress.") < 0 && window.location.href.indexOf("amazon.") < 0 && window.location.href.indexOf("walmart.") < 0 && window.location.href.indexOf("alibaba.com") < 0) {

                variant.compare_at_price = importifyOldPriceInputElmValue;
            } else {
                variant.compare_at_price = variantCompareAtPrice;
            }
        }

        variant_tr += '<td><input type="text" variant-price="'+variantPrice+'" ' +
            ' compare_at_price = "'+variantCompareAtPrice+'" value="' +variantPriceChanged + '" class="variant_price_' + variantsKey + '"></td>';
        variant_tr += '</tr>';
        allRowsHtml += variant_tr;
    });
    $('#var_price table tbody').append(allRowsHtml);
    if(importifyVariantsLoadPageCount) {
        $('#var_price table tbody').append('<tr><td  style="text-align: center" colspan="10"><button id="importify-variants-load-page-count">load More...</button></td></tr>')
    }
    if(!importifyVariantsPage) {
        $('#shadow #unselect').prop('checked', true);
        ipmportifyUnselect(null, $('#shadow #unselect'));
    }
    var newImages = [];
    $.each(pushed_images, function (i, img) 
    {
        if(img != null)
        {
            newImages.push({src:img.replace('.jpeg.jpg','.jpeg')});
        }
    });
    return {images: newImages, variants: variants};
}

function calculateCurrencyPrice(original_price)
{
    if($("#shadow #source_currency").val() !== "USD")
    {
        let exchange_rate = $("#shadow #exchange_rate").val();

        if(exchange_rate == '')
        {
            exchange_rate = importifyCurrentExchangeRate;
        }

        let converted_price = 0;
        var direction = $('#shadow #cost_currency_behavior').val() || 'multiply';

        if (direction === 'multiply') {
            converted_price = original_price * exchange_rate;
        } else {
            converted_price = original_price / exchange_rate;
        }

        return converted_price.toFixed(2);
    }

    return original_price;
}

function importifyGetVariantImageFromMap(variant_data, options, image_map)
{
    var data_title_arr = [];
    var img_src = "";
    var img_found = false; 

    if(options.length == 3)
    {
        data_title_arr.push(variant_data.option1+" "+variant_data.option2+" "+variant_data.option3);
        data_title_arr.push(variant_data.option1+" "+variant_data.option3+" "+variant_data.option2);
        data_title_arr.push(variant_data.option2+" "+variant_data.option1+" "+variant_data.option3);
        data_title_arr.push(variant_data.option2+" "+variant_data.option3+" "+variant_data.option1);
        data_title_arr.push(variant_data.option3+" "+variant_data.option1+" "+variant_data.option2);
        data_title_arr.push(variant_data.option3+" "+variant_data.option2+" "+variant_data.option1);
    }
    else if(options.length == 2)
    {
        data_title_arr.push(variant_data.option1+" "+variant_data.option2);
        data_title_arr.push(variant_data.option2+" "+variant_data.option1);
    }
    else 
    {
        data_title_arr.push(variant_data.option1);
    }

    $.each(image_map,
        function(index_map, value_map)
        {
            for (var i = 0; i < data_title_arr.length; i++) 
            {
                let tmp_option_val = value_map.val;
                if(tmp_option_val.indexOf("\\") > -1)
                {
                    tmp_option_val = tmp_option_val.replaceAll("\\","");
                }

                if(data_title_arr[i].indexOf(tmp_option_val) > -1)
                {
                    img_src = value_map.img;
                    img_found = true;
                    return false;
                }
            }
        }
    );

    if(img_found)
    {
        return img_src;
    }

    return false;
}

var image_dropdown_chosed = {};
var image_dr_changed = 0;

function get_variant_src(variant_images, variant, variantsAlts) {

    for(var i=1; i<5; i++) {
        var key = variant['option' + i];
        if (variant_images[key]) {
            return variant_images[key].img;

        }
        key = key + '.';
        if (variant_images[key]) {
            return variant_images[key].img;
        }
    }

    var variant_images_new = {};
    for(var i=0; i<variant_images.length; i++){
        if(variantsAlts.indexOf(variant_images[i])>=0){
            variant_images_new[variantsAlts[i]] = variant_images[i];
        }
    }

    if(variant_images[variant.option1 + ' ' + variant.option2]) {
        return variant_images[variant.option1 + ' ' + variant.option2].img;
    }
    if(variant_images[variant.option2 + ' ' + variant.option1]) {
        return variant_images[variant.option2 + ' ' + variant.option1].img;
    }
    return false;
}

function selected_img (img_list, variant_images, variant, variantsAlts) {
    var selected = 0;
    var src = get_variant_src(variant_images, variant, variantsAlts);
    if(src !== undefined && src.length) {
        $.each(img_list, function (i, item) {
            if(src == item.src) {
                // if(src == $(this)[0].imageSrc) {
                selected = i;
                return false;
            }
        });
    }
    return selected;
}
function not_variant(variant) {
    var $price = $("#shadow #priceInputElm").val();
    var $variantPrice = $("#shadow #costInShop").val();
    var div = '';
    div += '<div style="margin:1%" class = "variant_price variant_price_0">';
    div+= '<h4 style="margin-bottom: 1%">';
    div+= 'Variant #1: '+variant.title+'</h4>';
    div+= '<input type="checkbox" class = "include_variant include_variant_0" checked>';
    div+= '<label class="0"> Price: <input type="text" variant-price="'+$variantPrice+'" value="'+$price+'" class="variant_price_0"></label>';
    div+= '</div><hr class="hr">';
    $('#var_price').append(div);
    if (typeof syncPriceMarkup === 'function') syncPriceMarkup();
}

function edit_site () {
    return true;
}
function getAliexpressOrder(order) {

    if(order !== undefined && !$.isEmptyObject(order)) {
        chrome.storage.sync.set({aliexpressCart: true});

        jQuery.noConflict();
        $ = jQuery

        jQuery(document).ready(function() {
            var variant = '';
            variant = order.title;
            if(variant !== null)
            {
                variant = variant.split('&')[0].replace('#',"");
            }
            var x = [];
            if(variant !== null && variant.length) {
                x = variant.split(' / ');
            }
            var countSelected = 0;
            $.each(x,function(i,v){
                let skuSelector = '#j-product-info-sku dl';
                let itemSelector = 'dd>ul li';
                let imgSelector = "a>img";
                let propertySelector = 'a>span';
                if(!$(skuSelector).length) {
                    skuSelector = '.product-sku';
                    itemSelector = '.sku-property-list li';
                    imgSelector = '.sku-property-image img';
                    propertySelector = '.sku-property-text > span'
                }

                if(!$(skuSelector).length) {
                    skuSelector = 'div[class*="sku-item--skus"]';
                    itemSelector = 'div[class*="sku-item"] ';
                    imgSelector = 'img';
                    propertySelector = 'span'
                }

                $(skuSelector).each(function(inx) {
                    var titlesImgCheck = [];
                    var li_items_images = $(this).find(itemSelector);
                    if(li_items_images.length) {
                        li_items_images.each(function(i) {
                            if($(this).find(imgSelector).length)
                            {
                                if(typeof($(this).find(imgSelector).attr("title")) !== "undefined")
                                {
                                    var variant_title = $(this).find(imgSelector).attr("title").trim() + '.';
                                }
                                else if(typeof($(this).find(imgSelector).attr("alt")) !== "undefined")
                                {
                                    var variant_title = $(this).find(imgSelector).attr("alt").trim() + '.';
                                }
                                
                                if(titlesImgCheck.indexOf(variant_title) === -1) {
                                    titlesImgCheck.push(variant_title);
                                }
                            }
                        });
                        if(titlesImgCheck.length == 1 && li_items_images.length > titlesImgCheck.length) {
                            li_items_images.each(function(i) {
                                if($(this).find(imgSelector).length){
                                    var img_el = $(this).find(imgSelector);
                                    img_el.attr("title", $(this).find("a").attr("id"));
                                }
                            });
                        }
                    }
                    $(this).find(itemSelector).each(function() {
                        var liClass = $(this).attr('class');
                        if(liClass === undefined || liClass.indexOf('disabled') === -1) {
                            if ($(this).find(imgSelector).length > 0) 
                            {
                                if(typeof($(this).find(imgSelector).attr("title")) !== "undefined")
                                {
                                    if ($(this).find(imgSelector).attr("title").trim() == v) {
                                        countSelected++;
                                        if(!$(this).hasClass('selected')){
                                            $(this).find(imgSelector)[0].click();

                                        }
                                    }
                                }
                                else if(typeof($(this).find(imgSelector).attr("alt")) !== "undefined")
                                {
                                    if ($(this).find(imgSelector).attr("alt").trim() == v) {
                                        countSelected++;
                                        if($(this).parent().attr("class").indexOf('selected') < 0){
                                            $(this).find(imgSelector)[0].click();

                                        }
                                    }
                                }


                            }else if($(this).find('.sku-property-color span').length){
                                if ($(this).find('.sku-property-color span').attr("title").trim() == v) {
                                    countSelected++;
                                    if(!$('.sku-property-color span').closest('li').hasClass('selected')) {
                                        $(this).find('.sku-property-color span')[0].click();

                                    }
                                }

                            } else if ($(this).find(propertySelector).length > 0) {
                                if ($(this).find(propertySelector).text().trim().length > 0) {
                                    if ($(this).find(propertySelector).text().trim() == v) {
                                        countSelected++;
                                        if(!$(propertySelector).closest('li').hasClass('selected')) {
                                            $(this).find(propertySelector)[0].click();
                                        }
                                    }
                                } else if ($(this).find(propertySelector).attr("title").length > 0) {
                                    if(typeof($(this).find(imgSelector).attr("title")) !== "undefined")
                                    {
                                        if ($(this).find(imgSelector).attr("title").trim() == v) {
                                            countSelected++;
                                            if(!$(this).hasClass('selected')){
                                                $(this).find(imgSelector)[0].click();

                                            }
                                        }
                                    }
                                    else if(typeof($(this).find(imgSelector).attr("alt")) !== "undefined")
                                    {
                                        if ($(this).find(imgSelector).attr("alt").trim() == v) {
                                            countSelected++;
                                            if($(this).parent().attr("class").indexOf('selected') < 0){
                                                $(this).find(imgSelector)[0].click();

                                            }
                                        }
                                    }
                                } else {
                                    countSelected++;
                                    if(!$(this).closest('li').hasClass('selected')) {
                                        $(this)[0].click();
                                    }
                                }
                            }
                        }
                    });
                });
            });
            localStorage.setItem('Address1', order.address1);
            localStorage.setItem('Address2', order.address2);
            localStorage.setItem('Name', order.name);
            localStorage.setItem('City', order.city);
            localStorage.setItem('Province', order.province);
            localStorage.setItem('Zip', order.zip);
            localStorage.setItem('Phone', order.phone);
            localStorage.setItem('Country', order.country_code);
            // return;
            $('input[name="quantity"]').val(order.quantity);
            var input = $("<input>")
                .attr("type", "hidden")
                .attr("name", "orderr").val(JSON.stringify(order));
            $('#buy-now-form').append($(input));
            setTimeout(function () {
                if(parseInt(countSelected) === x.length) {
                    if($('#j-add-cart-btn').length) {
                        $('#j-add-cart-btn')[0].click();
                    }

                    if(!$("#nav-user-account .welcome-name"))
                    {
                        let input = $("#nav-user-account .sign-btn")[0].click();
                    }
                    else
                    {
                        if($('.buynow').length){
                            // var element = document.querySelector('.buynow');
                            // $('.buynow').trigger('click')
                            // $('.buynow').attr('id', 'buynow');

                            var country_element = $("body")[0];
                            var config = {childList: true, subtree: true, attributes: true};
                            var country_callback = function(mutationsList, observer)
                            {
                                setTimeout(function(){importifyCartPageRedirect()},2000);
                                observer.disconnect();
                            }

                            var observer = new MutationObserver(country_callback);
                            observer.observe(country_element, config);

                            let input = $('button[ae_button_type="addtocart_click"]')[0];
                            var event = new Event("click",{bubbles:true});
                            event.simulated = true;
                            input.dispatchEvent(event);

                        }
                        else if($("button[class*='buy-now--buynow']").length)
                        {
                            let link_split = window.location.pathname.split("/")
                            link_split = link_split[link_split.length-1].split(".html")
                            let product_id = link_split[0];
                            
                            chrome.storage.sync.set({importifyAliexpressProductId: product_id});

                            let input = $("button[class*='buy-now--buynow']")[0];
                            var event = new Event("click",{bubbles:true});
                            event.simulated = true;
                            input.dispatchEvent(event);
                        }
                        
                    }

                    //
                } else {
                    //is not Selected aliexpress
                    // Function for the add to cart process
                    var country_element = $("body")[0];
                    var config = {childList: true, subtree: true, attributes: true};
                    var country_callback = function(mutationsList, observer)
                    {
                        if(mutationsList.length > 3)
                        {
                            for(var i=0; i< mutationsList.length; i++)
                            {
                                if(mutationsList[i].type == "childList" && mutationsList[i].addedNodes.length > 0 && typeof(mutationsList[i].addedNodes[0].innerHTML) !== "undefined" && mutationsList[i].addedNodes[0].innerHTML.indexOf("addcart-result-action") > -1)
                                {
                                  setTimeout(function(){importifyCartPageRedirect()},1000);
                                  observer.disconnect();
                                }
                            }
                        }
                        //setTimeout(function(){importifyCartPageRedirect()},2000);
                        //observer.disconnect();
                    }

                    var observer = new MutationObserver(country_callback);
                    observer.observe(country_element, config);

                }
            }, 3500);

        })
    }
}

function importifyCartPageRedirect()
{
    var productId = "";
    if($("meta[property='al:android:url']").length > 0)
    {
        var tmp_url = $("meta[property='al:android:url']").attr("content");
        tmp_url = tmp_url.split("?");
        tmp_url = tmp_url[1].split("&");
        tmp_url = tmp_url[0].split("=");
        productId = tmp_url[1];
    }

    if($(".next-overlay-wrapper .addcart-result-action a").length > 0)
    {
        chrome.storage.sync.set({importifyAliexpressProductId: productId});
        $(".next-overlay-wrapper .addcart-result-action a")[0].click();
    }
}

function importifyCheckoutPageRedirect()
{
    if($(".cart-side .cart-summary .cart-summary-button").length > 0)
    {
        $(".cart-side .cart-summary .cart-summary-button")[0].click();
    }
    else
    {
        $("#price-overview #checkout-button")[0].click();
    }
}

function getChinabrandsOrder(order) {
    if(order !== undefined && !$.isEmptyObject(order)) {
        chrome.storage.sync.set({chinabrandsCart: true});
        $(document).ready(function() {
            var variant = '';
            variant = order.title;
            variant = variant.split('&')[0].replace('#',"");
            var x = [];
            if(variant.length) {
                x = variant.split(' / ');
            }
            $(".property-wrap .property.clearfix").each(function(inx) {
                if($(this).find("ul>li").length) {
                    $(this).find("ul>li").each(function () {
                        if ($(this).attr('class') == 'selected  ') {
                            $(this).attr('class', '');
                        }
                    });
                }else if($(this).find('.warehouse-wrap').length){

                    $(this).find('.warehouse-wrap a').each(function () {

                        $(this).attr('class', 'warehouse');
                    })
                }
            });
            var countSelected = 0;
            $.each(x,function(i,v){
                $(".property-wrap .property.clearfix").each(function(inx) {
                    var titlesImgCheck = [];
                    var li_items_images = $(this).find("ul>li");
                    if(li_items_images.length) {
                        li_items_images.each(function(i) {
                            if(v.trim() == $(this).find("a").attr('title').trim()){
                                $(this).attr('class', 'selected  ');
                                countSelected++;
                            }
                        });
                    }else if($(this).find('.warehouse-wrap').length){
                        $(this).find('.warehouse-wrap a').each(function () {
                            if($(this).text().trim() == v.trim()){
                                $(this).attr('class', 'warehouse selected');
                                countSelected++;
                            };

                        })
                    }
                });
            });
            localStorage.setItem('Address1', order.address1);
            localStorage.setItem('Address2', order.address2);
            localStorage.setItem('Name', order.name);
            localStorage.setItem('City', order.city);
            localStorage.setItem('Province', order.province);
            localStorage.setItem('Zip', order.zip);
            localStorage.setItem('Phone', order.phone);
            localStorage.setItem('Country', order.country_code);

            $('input[name="goods-num"]').val(order.quantity);
            var input = $("<input>")
                .attr("type", "hidden")
                .attr("name", "orderr").val(JSON.stringify(order));
            $('#buy-now-form').append($(input));
            if(parseInt(countSelected) === x.length) {
                $('.add-to-cart')[0].click();
                setTimeout(function () {

                    window.location.href = 'https://www.chinabrands.com/cart/index.html#order';
                },3000)
            } else {
                return false;
                //is not Selected aliexpress
                createMenu('unset','We could not process the variants automatically, please choose them manually.')
            }
        })
    }
}
// 1688 DOM variant extraction removed — now uses JSON via get1688OptionsNew()

function get1688OptionsNew(){

    var map = [];
    var options = [];
    var data_obj = false;

    try{
        if(localStorage.getItem('importify_1688_json'))
        {
            data_obj = JSON.parse(localStorage.getItem('importify_1688_json'));
        }
    }
    catch(err) {

    }

    if(data_obj)
    {  
        if(typeof(data_obj.model) !== "undefined" && typeof(data_obj.model.offerDetail) !== "undefined" && typeof(data_obj.model.offerDetail.skuProps) !== "undefined" && data_obj.model.offerDetail.skuProps.length > 0)
        {
            $.each(data_obj.model.offerDetail.skuProps,
                function(index, value)
                {
                    var option = {
                        name:value.prop,
                        values : []
                    }

                    if(typeof(value.value) !== "undefined" && value.value.length > 0)
                    {
                        $.each(value.value,
                            function(index_prop,value_prop)
                            {
                                option.values.push(value_prop.name);

                                if(typeof(value_prop.imageUrl) !== "undefined")
                                {
                                    var obj = {
                                        val : value_prop.name,
                                        img : value_prop.imageUrl
                                    };
                                    map.push(obj);
                                }
                            }
                        );
                    }

                    if(option.values.length > 0)
                    {
                        options.push(option);
                    }
                }
            );
        }   
    }

    return {
        options : options,
        map : map
    };
}

function getCheckedImages() {
    // Use centralized data model if available
    if (window.ImportifyImageManager && ImportifyImageManager._images.length > 0) {
        var result = ImportifyImageManager.getCheckedImages();
        // Also scan DOM for images not tracked by the manager
        // (e.g. description images added after manager init)
        $("#shadow #importify_images > div").each(function () {
            var src = $(this).find('img').attr('src');
            if (src && ImportifyImageManager.findBySrc(src) === -1) {
                if ($(this).find('input[type="checkbox"]').prop('checked')) {
                    result.push({ src: src });
                }
            }
        });
        return result;
    }
    // DOM fallback for edge cases
    var images = [];
    $("#shadow #importify_images > div").each(function () {
        if($(this).find('input[type="checkbox"]').prop('checked')) {
            images.push({
                src: $(this).find('img').attr('src')
            });
        }
    });
    return images;
}

function getNotCheckedImages()
{
    // Use centralized data model if available
    if (window.ImportifyImageManager && ImportifyImageManager._images.length > 0) {
        var result = ImportifyImageManager.getNotCheckedImages();
        // Also scan DOM for images not tracked by the manager
        // (e.g. description images added after manager init)
        $("#shadow #importify_images > div").each(function () {
            var src = $(this).find('img').attr('src');
            if (src && ImportifyImageManager.findBySrc(src) === -1) {
                if (!$(this).find('input[type="checkbox"]').prop('checked')) {
                    result.push(src);
                }
            }
        });
        return result;
    }
    // DOM fallback for edge cases
    var checked = getCheckedImages();
    var images = [];
    $("#shadow #importify_images > div").each(function () {
        var src = $(this).find('img').attr('src');
        if(!$(this).find('input[type="checkbox"]').prop('checked') &&
            !checked.find(function(el) { return el.src === src; })) {
            images.push(src);
        }
    });
    return images;
}


function addAffiliateAliexpress() {
    if(importifyAffiliate && href.indexOf('aliexpress') > -1) {
        $('#shadow .importify-affiliate').fadeIn();
    } else {
        affiliate = '';
        aliexpressAffiliate  = '';
        $('#shadow .importify-affiliate').fadeOut();
        return false;
    }
    $('#shadow .affiliate-aliexpress input').removeClass();
    $('#shadow .affiliate-aliexpress').show();
    $('#shadow .importify-aliexpress').show();
}

function addProductDataSupplier() {
    var description = $('#shadow #description').val();
    var title = $('#shadow #nameAll').val();
    var tags = $('#shadow #tagIn').val();
    var vendor = $('#shadow #vendorIn').val();
    var weight = $('#shadow #weightIn').val();
    productDataSupplier = {body_html:description, title:title,
        tags:tags, vendor:vendor, weight: weight};
}

function addAliexpresDescriptionImages (images) {
    var main_image_select = "";
    var descDividerAdded = false;
    function addDescDivider() {
        if (!descDividerAdded && $('#shadow #importify_images .description-images-divider').length === 0) {
            $('#shadow #importify_images').append('<div class="description-images-divider"><div class="desc-divider-line"><span class="desc-divider-title">Description Images</span></div><div class="desc-divider-hint">These images below are extracted from the product description and may include unrelated content. They are unselected by default.</div></div>');
            descDividerAdded = true;
        }
    }
     if($("#j-image-thumb-list>li>span.img-thumb-item>img").length>0){
        $("#j-image-thumb-list>li>span.img-thumb-item>img").each(function() {
            var src = $(this).attr("src");
            if(src.indexOf(".jpg") > -1)
            {
                src = src.replace(".jpg_50x50", "");
            }

            if(src.indexOf(".png") > -1)
            {
                src = src.replace(".png_50x50", "");
            }
            main_image_select += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";
            var img = new Image();
            img.onload = function() {
                if(this.width > 100 && this.height >  100) {
                    images.push({
                        src : src
                    });
                    var i = images.length -1;
                    div = '<div style="" class = "'+i+' flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);

                }
            };
            img.src = src;
        });
    }else if($('.images-view-list li img').length){
        $('.images-view-list li img').each(function() {
            var src = $(this).attr("src");
            if(src.indexOf(".jpg") > -1)
            {
                src = src.replace(".jpg_50x50", "");
            }

            if(src.indexOf(".png") > -1)
            {
                src = src.replace(".png_50x50", "");
            }
            main_image_select += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";
            var img = new Image();
            img.onload = function() {
                if(this.width > 100 && this.height >  100) {
                    images.push({
                        src : src
                    });
                    var i = images.length -1;
                    div = '<div style="" class = "'+i+' flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);

                }
            };
            img.src = src;
        });
    }
    if($('.description-content  img').length) {
        $('.description-content  img').each(function () {
            var imgSrc = this.src;
            main_image_select += "<img class='modal-images-importify main-image-variants' src='"+imgSrc+"' />";
            var img = new Image();
            img.onload = function() {
                if(this.width > 100 && this.height >  100) {
                    images.push({
                        src : imgSrc
                    });
                    var i = images.length -1;
                    div = '<div style="" class = "'+i+' flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ imgSrc+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);
                }
            };
            img.src = imgSrc;
        });
    }
    if($('#product-description img').length){
        $('#product-description img').each(function () {
            main_image_select += "<img class='modal-images-importify main-image-variants' src='"+this.src+"' />";
            var img = new Image();
            img.onload = function() {
                if(this.width > 100 && this.height >  100) {
                    images.push({
                        src : this.src
                    });
                    var i = images.length -1;
                    div = '<div style="" class = "'+i+' flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ this.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);
                    main_image_select += "<img class='modal-images-importify main-image-variants' src='"+this.src+"' />";
                }
            };
            img.src = $(this).attr('src');
        });
    }

    $('#shadow #select-main-img .modal-body').append(main_image_select);

    return images;
}
function addEtsyExtraImages (images) {
    if($('#customer-photo-overlay-carousel .carousel-pane').length) {
        $('#customer-photo-overlay-carousel .carousel-pane img').each(function () {
            var img = $(this).prop("src");
            if(img.length){
                images.push({
                    src: img,
                });
                var i = images.length -1;
                div = '<div style="" class = "'+i+' flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ this.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                $('#shadow #importify_images').append(div);
            }

        });
    }
    return images;
}

function setOrderAddresStorage(order) {

    chrome.storage.sync.remove(storigeKeys, function () {});
    var country_code = order.country_code;
    if(country_code == 'GB') {
        country_code = "UK";
    }

    if(typeof(order.country_code_new) !== "undefined")
    {
        chrome.storage.sync.set({
        'Address1': order.address1,
        'Address2': order.address2,
        'First_name': order.first_name,
        'Last_name': order.last_name,
        'City': order.city,
        'Province_code': order.province_code,
        'Province': order.province,
        'Zip': order.zip,
        'Phone': order.phone,
        'Country': country_code,
        'Quantity': order.quantity,
        'Country_name': order.country,
        'Country_Code' : order.country_code_new,
        });
    }
    else
    {

        chrome.storage.sync.set({
        'Address1': order.address1,
        'Address2': order.address2,
        'First_name': order.first_name,
        'Last_name': order.last_name,
        'City': order.city,
        'Province_code': order.province_code,
        'Province': order.province,
        'Zip': order.zip,
        'Phone': order.phone,
        'Country': country_code,
        'Quantity': order.quantity,
        'Country_name': order.country,
        'Country_Code': '',
        });

    }
}

function loadMoreVariants() {
    $(this).remove();
    if(!$('#shadow .loading').length) {
        $('#shadow').prepend('<div class="loading" style="display: none"></div>');
        $('#shadow .loading').after('<div style="display: none" class="loader-image"><div class="importify-loader"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div></div>');
    }
    $('#shadow .loading').fadeIn();
    $('#shadow .loader-image').fadeIn();
    chrome.storage.sync.get([ 'importifyPrice', 'importifyOldPrice', 'importifyWeight'], function (data) {
        data.importifyCombinations = localStorage.getItem('importifyCombinations');
        var loadVariants = showVariantsLoad(JSON.parse(data.importifyCombinations),  data.importifyPrice,
            data.importifyOldPrice, data.importifyWeight, importifyVariantsLoadPageCount);
        // Apply marketplace-specific post-processing (e.g., Etsy price mapping) via hook
        if (typeof ImportifyVariantHandler !== 'undefined') {
            var postBuildHook = ImportifyVariantHandler.getPostBuildHook();
            if (postBuildHook) {
                loadVariants = postBuildHook(loadVariants);
            }
        }
        // Fallback: hardcoded Etsy check for non-migrated code paths
        else if(window.location.href.indexOf("etsy.") > -1 && window.importifyEtsyVariantList && window.importifyEtsyVariantList.length > 0)
        {
            loadVariants = importifyEtsyMapProductVariantsPrices(loadVariants);
        }
        variants(loadVariants,importifyProductOptions, importifyProductMap, importifyProductImages);
        $('#shadow .loader-image').fadeOut();
        $('#shadow .loading').fadeOut();
    })
}
function parseURL(url) {
    var parser = document.createElement('a'),
        searchObject = {},
        queries, split, i;
    // Let the browser do the work
    parser.href = url;
    // Convert query string to object
    queries = parser.search.replace(/^\?/, '').split('&');
    for( i = 0; i < queries.length; i++ ) {
        split = queries[i].split('=');
        searchObject[split[0]] = split[1];
    }
    return {
        protocol: parser.protocol,
        host: parser.host,
        hostname: parser.hostname,
        port: parser.port,
        pathname: parser.pathname,
        search: parser.search,
        searchObject: searchObject,
        hash: parser.hash
    };
}
function createModalIMagesImportify(data) {
    var  img_counter = 0;
    $.each(data, function(i, item) {
        if(!$('link[href="'+item.src+'"]').length){
            var img = '<img value="'+img_counter+'" class= "modal-images-importify"';
            img_counter++;
            img+= 'src="'+item.src+'"';
            img+= '>';
            $('#shadow #select-img .modal-content .modal-body').append(img);
        }
    });
}

function ipmportifyUnselect($e , $self){
    $self = !$self ? $(this) : $self ;


        if($self.is(':checked')){
            if( $('#shadow .include_variant:enabled').length > 100) {
                $('#shadow .include_variant:enabled').each(function (i) {
                    if(i<100) {
                        $(this).prop('checked', true);
                    }
                });
                // Call once after all checkboxes are set instead of per-variant
                importifyIncludeVariant(null, $('#shadow .include_variant'));
            }else {
                $('#shadow .include_variant:enabled').prop('checked', true);
                importifyIncludeVariant(null, $('#shadow .include_variant '));
            }
        } else{
            $('#shadow .include_variant ').prop('checked', false);
            importifyIncludeVariant(null, $('#shadow .include_variant '));
            // $('#shadow .include_variant ')[0].dispatchEvent(new Event('change'));
            $('#shadow .include_variant:disabled').prop('disabled', false);
        }

}

function importifyIncludeVariant($e , $self){
    $self = !$self ? $(this) : $self ;
    if(edit_site()) {
        if(typeof(window.importify_single_select) !== "undefined" && window.importify_single_select)
        {
            if($self.is(':checked') && $self.length == 1)
            {
                $('#shadow .include_variant:checked').not("#unselect").not(".unselect_option").each(function (i) {
                    if($(this)[0] !== $self[0])
                    {
                        $(this).prop('checked', false);
                    }
                });
            }
        }

        var tbody = $self.closest('tbody');
        var checked = tbody.find('tr:visible .include_variant:checked');
        if(checked.length > 100) {
            $self.prop('checked', false);
        }
        if(checked.length < 100) {
            tbody.find('.include_variant:disabled').prop('disabled', false);
        } else {
            tbody.find('.include_variant:enabled ').each(function(){
                if(!$(this).prop('checked')) {
                    $(this).prop('disabled', true);
                }
            });
        }
        if (checked.length <= 100) {
            image_dropdown_chosed = {};
            $.each(checked, function (i) {
                var tr = $(this).closest('tr');
                tr.attr('data-key', i);
                $(this).removeClass();
                $(this).addClass('include_variant include_variant_' + i);
                tr.find('.select-img').attr('id', '');
                tr.find('.select-img').attr('id', 'select_img_' + i);
                var img_val = tr.find('#select_img_' + i).attr('data-selected');

                image_dropdown_chosed[i] = parseInt(img_val.trim());
                tr.removeClass();
                tr.addClass('variant_price variant_price_' + i);
                tr.find('td').eq(-1).find('input').removeClass();
                tr.find('td').eq(-1).find('input').addClass('variant_price_' + i);
                var image_file = tr.find('#select_img_' + i+" img").attr("src");
                $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").attr("checked", "checked");
                $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").prop("checked", true);
            });
        }
        // Pre-build lookup of checked variant images for O(1) access
        var checkedImagesSet = {};
        checked.each(function() {
            var img = $(this).closest('tr').find('div.select-img img').attr('src');
            if (img) checkedImagesSet[img] = true;
        });

        var unchecked = tbody.find('.include_variant').not(":checked");
        if (unchecked.length) {
            $.each(unchecked, function (i) {
                var tr = $(this).closest('tr');
                $(this).removeClass();
                $(this).addClass('include_variant include_variant_');
                tr.find('.select-img').attr('id', '');
                tr.removeClass();
                tr.addClass('variant_price variant_price_');
                tr.find('td').eq(-1).find('input').removeClass();
                tr.find('td').eq(-1).find('input').addClass('variant_price_');
                tr.attr('data-key', '');
                var image_file = tr.find('img').attr("src");
                // O(1) lookup instead of nested loop over all checked variants
                if (image_file && !checkedImagesSet[image_file]) {
                    $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").attr("checked", "");
                    $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").prop("checked", false);
                }
            })
        }
    }
}


function geImportifyParams() {
    chrome.runtime.sendMessage({
        command : "getParams",
    },function (result) {
            if(result){
                // Non-pricing fields
                localStorage.setItem('pWeight',result.weight);
                localStorage.setItem('weightOption',result.weightOption);
                localStorage.setItem('FullFillText',result.fullfill_text);
                localStorage.setItem('FullFillNumber',result.fullfill_phonenumber);
                localStorage.setItem('FullFillOverride',result.fullfill_override);
                localStorage.setItem('FullFillCountrycode',result.fullfill_countrycode);
                localStorage.setItem('StoreUrl',result.store_url);
                localStorage.setItem('ImportifyProductActive',result.product_active_enabled);
                localStorage.setItem('ImportifyTagScrape',result.tag_scrape_enabled);
                chrome.storage.sync.set({StoreUr: result.store_url});
                chrome.storage.sync.set({woo_store: result.woo_store});

                // Pricing settings — backend DB is single source of truth.
                // Both dashboard and extension write to DB, so always use backend values.
                localStorage.setItem('MarkupTypePrice', result.markup_type_price);
                localStorage.setItem('PriceMarkup', result.price);
                localStorage.setItem('FixedPrice', result.fixed_price);
                localStorage.setItem('amountMarkupPrice', result.amountMarkupPrice);
                localStorage.setItem('markup_type_cp', result.markup_type_cp);
                localStorage.setItem('ComparePrice', result.cp);
                localStorage.setItem('FixedCp', result.fixed_cp);
                localStorage.setItem('fixedAmountMarkupPrice', result.fixedAmountMarkupPrice);
                localStorage.setItem('PriceEnding', result.cent);
            }
    });
}


function importifyChangePrice (variantPrice) {
    if(importifyMarkupTypePrice == 1) {
        if($('#shadow .price-percentage').length) {
            importifyPricePercentage = $('#shadow .price-percentage').val();
        }
        return parseFloat(changePricePercentageResult(importifyPricePercentage, variantPrice)).toFixed(2);
    } else if(importifyMarkupTypePrice == 2) {
        if($('#shadow .fixed_price').length) {
            importifyFixedPrice = $('#shadow .fixed_price').val();
        }
        return parseFloat(changeFixedCpKeyupResult(importifyFixedPrice, variantPrice)).toFixed(2);
    }
    else
    {
        if($('#shadow .amountMarkupPrice').length) {
            var tmp_importifyMarkupPrice = $('#shadow .amountMarkupPrice').val();
        }
        return parseFloat(changePriceAmountResult(tmp_importifyMarkupPrice, variantPrice)).toFixed(2);
    }
}

function importifyChangeCompareAtPrice (variantPrice) 
{
    if($("#shadow #oldPriceInputElm").val().length < 1)
    {
        return 0;
    }
    
    if(importifyMarkupTypePrice == 1) {
        if($('#shadow .compare-price').length) {
            importifyComparePrice = $('#shadow .compare-price').val();
        }
        return parseFloat(comparePriceResult(importifyComparePrice, variantPrice)).toFixed(2);
    } else if(importifyMarkupTypePrice == 2) {
        if($('#shadow .fixed_cp').length) {
            importifyComparePrice = $('#shadow .fixed_cp').val();
        }
        return parseFloat(fixedCpResult(importifyComparePrice, variantPrice)).toFixed(2);
    }
    else
    {
        if($('#shadow .amountMarkupCp').length) {
            var tmp_importifyMarkupPriceCp = $('#shadow .amountMarkupCp').val();
        }
        return parseFloat(fixedCpAmount(tmp_importifyMarkupPriceCp, variantPrice)).toFixed(2);
    }
}

function importRequaridParamsImportify() 
{
    if($("#shadow #sku_global").val().length < 1 && typeof(importifySkuValidate) == "undefined")
    {
        $("#shadow .accordion-tab").eq(2).click();
        createMenu('unset', "We couldn't get the product SKU, please add it manually");
        $("#shadow #sku_global").css("border-color","red");
        return false;
    }

    if($("#shadow #weightIn").val().length < 1)
    {
        $("#shadow #weightIn").val(0);
        // createMenu('unset', 'Weight field must be a positive number');
        // $("#shadow #weightIn").css("border-color","red");
        // return false;
    }

    if($("#shadow #priceInputElm").val() < 0)
    {
        createMenu('unset', 'Price on Store field must be a positive number');
        $("#shadow #priceInputElm").css("border-color","red");
        return false;
    }

    if($("#shadow #oldPriceInputElm").val() < 0)
    {
        createMenu('unset', 'Compare at price on field Store must be a positive number');
        $("#shadow #oldPriceInputElm").css("border-color","red");
        return false;
    }

    $nameAll = $('#shadow #nameAll');
    $priceInputElm = $('#shadow #priceInputElm');
    $oldPriceInputElm = $('#shadow #oldPriceInputElm');
    if($.trim($nameAll.val()).length
        && $.trim($priceInputElm.val()).length
        
    ) {
        return true;
    }
    $top = importifyAddBorderColor('red', $nameAll );
    $t = importifyAddBorderColor('red', $priceInputElm );
    if($top == 0) {
        $top = $t;
    }
    // compare at price validation (skip if disabled)
    if($('#shadow #compare_price_enabled').prop('checked')){
        $t = importifyAddBorderColor('red', $oldPriceInputElm );
        if($top == 0) {
            $top = $t;
        }
    }
    if(!$top) {
        return true;
    }
    $('#shadow').scrollTop( $top-20);
    return false;
}

function importifyAddBorderColor(color, $element) {
    var top = 0;
    if(!$.trim($element.val()).length) {
        $element.css('border-color', color);
        if($element.position() != undefined){
            top = $element.position().top;
        }
    } else {
        $element.attr('style', '')
    }
    return top;
}

function AddScript(id, object){
    if (object != null){
        if($('#'+id).length) {
            $('#'+id).html(object);
            return true;
        }
        // add script
        var script   = document.createElement("script");
        script.type  = "text/x-handlebars-template";
        script.id   = id;
        script.innerHTML = object;
        var head = document.getElementsByTagName('head')[0];
        head.appendChild(script);
        return true;
    } else {
        return false;
    }
}

function imagesChecked(images, product)
{
    // Initialize centralized data model
    ImportifyImageManager.init(images, product);

    // Parse existing DOM to sync checked state with the data model.
    // Handles both OLD pattern (numeric class) and NEW pattern (data-img-index).
    $('#shadow #importify_images > div.flexes').each(function() {
        var $el = $(this);
        var imgSrc = $el.find('img').first().attr('src');
        var isChecked = $el.find('input[type="checkbox"]').prop('checked');

        var index = $el.attr('data-img-index');
        if (typeof index === 'undefined' || index === null) {
            // Fallback: parse numeric class from the element
            var classes = ($el.attr('class') || '').split(/\s+/);
            for (var c = 0; c < classes.length; c++) {
                if (/^\d+$/.test(classes[c])) {
                    index = classes[c];
                    // Add data attribute for future lookups
                    $el.attr('data-img-index', index);
                    break;
                }
            }
        }

        if (typeof index !== 'undefined' && index !== null) {
            var idx = parseInt(index, 10);
            if (idx >= 0 && idx < ImportifyImageManager._images.length) {
                ImportifyImageManager._images[idx].checked = isChecked;
                // Update src in case it changed (e.g. webp cleanup)
                if (imgSrc) {
                    ImportifyImageManager._images[idx].src = imgSrc;
                }
            }
        }
    });

    ImportifyImageManager.syncToProduct();
}

function appendCustomDescription() 
{
    $.get(chrome.runtime.getURL('views/custom-description.html'), function(scriptData) {
        $('head').append(scriptData);
        chrome.runtime.sendMessage({
            command : "DescriptionsTitle"
        }, function (result) {
            // Handle potential error with chrome.runtime.lastError
            if (chrome.runtime.lastError) {
                result = JSON.stringify({});
            }
            
            try {
                    var data = JSON.parse(result || "{}");

                    if(Object.keys(data).length < 1)
                    {
                        data = {};
                        data.none = {};
                        data.none.title = "None added";
                    }

                // Make sure localStorage is properly initialized (synced from General settings on page load)
                if (!localStorage.getItem("importify_selected_custom_description")) {
                    var tmp_data = {};
                    tmp_data.id = "default_desc";
                    localStorage.setItem("importify_selected_custom_description", JSON.stringify(tmp_data));
                }

                var tmp_custom_desc = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
                if(tmp_custom_desc.id !== "full_desc" && tmp_custom_desc.id !== "default_desc" && tmp_custom_desc.id !== "custom_desc")
                {
                    var tmp_data = {};
                    tmp_data.id = "default_desc";
                    localStorage.setItem("importify_selected_custom_description",JSON.stringify(tmp_data));
                }

                var html = '<select class="desc-template-select" id="importify-custom-description">';
                let tmp_custom_desc_2 = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
                $.each(data,
                    function(index,element)
                    {
                        let selected_option = "";

                        if(index == tmp_custom_desc_2.id)
                        {
                            selected_option = "selected";
                        }
                        html += '<option value="'+index+'" '+selected_option+' >'+element.title+'</option>';
                    }
                );
                html += '<option value="__new_template__">+ New Template</option>';
                html += "</select>";

                var interval = setInterval(function () {
                    if($('#shadow #descriptionCon .custom_description_select_container').first().length) {
                        if($('#shadow #descriptionCon .custom_description_select_container').first().find("#importify-custom-description").length) {
                            $('#shadow #descriptionCon .custom_description_select_container').first().find("#importify-custom-description").remove();
                        }
                        $('#shadow #descriptionCon .custom_description_select_container').first().prepend(html);

                        if(window.location.href.indexOf("aliexpress") >-1 || window.location.href.indexOf("banggood") >-1 || window.location.href.indexOf("alibaba") >-1 || window.location.href.indexOf("dhgate") >-1 || window.location.href.indexOf("taobao") >-1 || window.location.href.indexOf("tmall") > -1)
                        {
                            $('#full_description_check').parent().attr("style","");
                    
                        }

                        if(localStorage.getItem("importify_selected_custom_description"))
                        {
                            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
                            if(custom_desc_data.id !== "full_desc" && custom_desc_data.id !== "default_desc")
                            {
                                $("#shadow .description_checkbox:checked").prop("checked",false);
                                $("#custom_description_check").prop("checked","checked");
                                $("#shadow .custom_description_select_container").attr("style","");
                    
                                var not_found = true;

                                $.each(data,
                                function(index,element)
                                {
                                    if(custom_desc_data.id == index)
                                    {
                                        not_found = false;
                                    }
                                });

                                if(not_found)
                                {
                                    if(Object.keys(data).length > 0)
                                    {
                                        if(typeof(data[Object.keys(data)[0]].id) !== "undefined")
                                        {
                                            clearInterval(interval);
                                            AddScript("importify-description-data", result);
                                            let html = replaceCustomDesc(data[Object.keys(data)[0]]);
                                            localStorage.setItem("importify_selected_custom_description",JSON.stringify(data[Object.keys(data)[0]]));
                                            $('#shadow #description').val(getCheckedVideos()+html);
                                            $("#shadow #description").val(importifyStripDescBg($("#shadow #description").val()));$("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                                        }
                                    }
                                }
                                // Immediately trigger setCustomDesc to apply the template when custom is checked
                                if ($("#shadow #custom_description_check").is(":checked")) {
                                    setCustomDesc();
                                }
                            }
                        }
                        else if($("#shadow #custom_description_check").is(":checked"))
                        {
                            if(Object.keys(data).length > 0)
                            {
                                if(typeof(data[Object.keys(data)[0]].id) !== "undefined")
                                {
                                    clearInterval(interval);
                                    AddScript("importify-description-data", result);
                                    replaceCustomDesc(data[Object.keys(data)[0]]);
                                    setCustomDesc(); // Immediately apply the template
                                }
                            }
                        }

                        clearInterval(interval);
                        AddScript("importify-description-data", result);
                    }
                }, 1000);
            } catch (e){
            }
        });
    });
}

function createVariantsHtml(product, map, price) {
    // Populate split UI via centralized handler
    if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
        ImportifySplitHandler.populate();
    }
}

function getAliexpressOptions(product){
    var options = [];
    var map = [];
    var cnt = 1;

    let ali_json_obj;
    if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
    {
        $("head script").each(
            function()
            {
                if($(this).text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
                {
                    let start_pos = $(this).text().indexOf("window._dida_config_._init_data_= { data: ")+42;
                    let end_pos = $(this).text().length;
                    let json_string = $(this).text().substring(start_pos,end_pos).trim();
                    json_string = json_string.substring(0,json_string.length-1);
                    
                    try{
                        ali_json_obj = JSON.parse(json_string);
                    }
                    catch(error)
                    {
                        console.warn('Importify: Failed to parse AliExpress JSON', error.message);
                        ali_json_obj = null;
                    }
                    
                }
            }
        );
    }

    if(typeof(ali_json_obj) !== "undefined")
    {

        if(typeof(ali_json_obj) == "object")
        {
            if(typeof(ali_json_obj.data) !== "undefined")
            {
                $.each(ali_json_obj.data,
                    function(index,element)
                    {
                        if(index.indexOf("sku") > -1)
                        {
                            if(typeof(element.fields) !== "undefined")
                            {
                                if(typeof(element.fields.propertyList) !== "undefined")
                                {
                                    let desc_html = "<ul>";

                                    $.each(element.fields.propertyList,
                                        function(prop_index, prop_element)
                                        {
                                            let tmp_option = {
                                                name:prop_element.skuPropertyName,
                                                values:[]
                                            }

                                            if(typeof(prop_element.skuPropertyValues) !== "undefined")
                                            {
                                                $.each(prop_element.skuPropertyValues,
                                                    function(prop_value_index, prop_value_element)
                                                    {
                                                        tmp_option.values.push(prop_value_element.propertyValueDisplayName);

                                                        if(typeof(prop_value_element.skuPropertyImagePath) !== "undefined")
                                                        {
                                                            var obj = {
                                                                val : prop_value_element.propertyValueDisplayName,
                                                                img : prop_value_element.skuPropertyImagePath.replace(".jpg_640x640", "").replace(".png_640x640", "").replace(".jpeg_640x640", "")
                                                            };

                                                            map.push(obj);
                                                        }
                                                    }
                                                );
                                            }

                                            options.push(tmp_option);
                                        }
                                    );

                                    
                                }
                            }
                        }
                    }
                );
            }
        }

        if(options.length > 0)
        {
            return {
                options : options,
                map : map
            };
        }
    }

    if($('.product-sku .sku-wrap .sku-property').length){
        $('.product-sku .sku-wrap .sku-property').each(function () {
            if($(this).find('.sku-property-list .sku-property-item').length)
            {
                var tmp_title_element = $(this).find('.sku-title').clone();
                if($(tmp_title_element).find(".sku-title-value").length > 0)
                {
                    $(tmp_title_element).find(".sku-title-value").remove();
                }

                let option_title = $(tmp_title_element).text().replace(':', '').trim();

                if(option_title.length < 1)
                {
                    option_title = "Option "+(options.length+1)
                }
                var option = {
                    name: option_title,
                    values:[]
                }
                if($(this).find('.sku-property-list .sku-property-item').length){
                    $(this).find('.sku-property-list .sku-property-item').each(function () {
                        if($(this).find('img').length){
                            option.values.push($(this).find('img').attr('title'))
                            var obj = {
                                val : $(this).find('img').attr('title'),
                                img : $(this).find('img').attr('src').replace(".jpg_50x50", "").replace(".png_50x50", "")
                            };
                            $.each(product.product.images, function(index) {
                                if ( this.src && obj.img == this.src.replace(".jpg_50x50", "").replace(".png_50x50", "")) {
                                    obj.index = index;
                                }
                            });
                            if (obj.index === undefined) {
                                obj.index = product.product.images.push({
                                        src : obj.img
                                    }) - 1;
                            }

                            // Finding the duplicate in the map list
                            if(option.name.toLowerCase().indexOf("color") > -1)
                            {
                                var find_option = map.find(tmp_obj=>tmp_obj.val == obj.val);
                                if(typeof(find_option) !== "undefined")
                                {
                                    obj.val = option.name+" "+map.length;
                                }
                            }

                            map.push(obj)
                        }else if($(this).find('span').length){
                            if($(this).find('span').attr('title') != undefined){
                                option.values.push( $(this).find('span').attr('title'))
                            }else{
                                option.values.push( $(this).find('span').text())
                            }
                        }
                    })
                }
                 if(option.values.length){
                    options.push(option);

                }
            }
        })
    }
    return {
        options : options,
        map : map
    };
}

window.autoFillAddress = function(element_id,new_value)
{
    var input_list = document.getElementsByClassName("input-address");

    for (var i = 0; i < input_list.length; i++)
    {
        var input = input_list[i].getElementsByTagName("input");
        //console.log(input[0].attributes);
        if(input.length > 0 && input[0].attributes.id.value == element_id && input[0].placeholder.length > 0)
        {
            input = input[0];
            last_value = input.value;
            var event = new Event("change",{bubbles:true});
            event.simulated = true;
            //event.isTrusted = true;
            input.value = new_value;

            var tracker = input._valueTracker;
            if(tracker)
            {
                tracker.setValue(last_value);
            }
            input.dispatchEvent(event);
            input.dispatchEvent(new Event("blur"));
        }
    }

    return true;
}

window.autofillField = function(element_id,new_value)
{
    var input = document.getElementById(element_id)
    if(input == null)
    {
        return false;
    }

    var last_value = input.value;
    var event = new Event("change",{bubbles:true});
    event.simulated = true;
    input.value = new_value;

    var tracker = input._valueTracker;
    if(tracker)
    {
        tracker.setValue(last_value);
    }
    input.dispatchEvent(event);
    input.dispatchEvent(new Event("blur"));

    return true;
}

window.importifyAutofillElement = function(html_element, new_value)
{
    var input = html_element;
    if(input == null)
    {
        return false;
    }

    var last_value = input.value;
    var event = new Event("change",{bubbles:true});
    event.simulated = true;
    input.value = new_value;

    var tracker = input._valueTracker;
    if(tracker)
    {
        tracker.setValue(last_value);
    }
    input.dispatchEvent(event);
    input.dispatchEvent(new Event("blur"));

    return true;
}
window.autofillFieldArea = function(element_id,new_value)
{
    var input = document.querySelector('textarea[ae_button_type="message"]')
    if(input == null)
    {
        return false;
    }

    var last_value = input.value;
    var event = new Event("change",{bubbles:true});
    event.simulated = true;
    input.value = new_value;

    var tracker = input._valueTracker;
    if(tracker)
    {
        tracker.setValue(last_value);
    }
    input.dispatchEvent(event);
    input.dispatchEvent(new Event("blur"));

    return true;
}



/* Old override search form handler and generateDataTable() removed —
   product search is now handled in overrideProduct.js card-based panel */

function checkVariantImages()
{
    $('.include_variant:checked').each(function () {
        var image_file = $(this).closest('tr').find('div.select-img img').attr('src');
        $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").attr("checked", "checked");
        $("#importify_images .importify-images-add[src='"+image_file+"']").parent().find("input[type='checkbox']").prop("checked", true);
    });
}

function generateAliexpressVideoList()
{
    var tmp_video_content_html = "";
    if(typeof(importifyAliexpressObj) !== "undefined" && typeof(importifyAliexpressObj.api_parse_result) !== "undefined" && importifyAliexpressObj.api_parse_result.video_data.length > 0)
    {
        if(typeof(importifyAliexpressObj.api_parse_result.video_data[0].video_url) !== "undefined")
        {
            tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+importifyAliexpressObj.api_parse_result.video_data[0].image_url+'" data-video-source="'+importifyAliexpressObj.api_parse_result.video_data[0].video_url+'" data-video-width="560" data-video-height="315"><br><input type="checkbox" ></label></div>';
        }
        else
        {
            let video_tmp_url = "https://video.aliexpress-media.com/play/u/ae_sg_item/"+importifyAliexpressObj.api_parse_result.video_data[0].ali_member_id+"/p/1/e/6/t/10301/"+importifyAliexpressObj.api_parse_result.video_data[0].media_id+".mp4";

            tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+importifyAliexpressObj.api_parse_result.video_data[0].image_url+'" data-video-source="'+video_tmp_url+'" data-video-width="560" data-video-height="315"><br><input type="checkbox" ></label></div>';
        }
    }
    else if((window.importifyAliNewDesignV2 || window.importifyAliNewDesignV3 ) && typeof(window.importifyAliProductObject['video']['video_image'])!== "undefined")
    {
        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+window.importifyAliProductObject['video']['video_image']+'" data-video-source="'+window.importifyAliProductObject['video']['video_url']+'" data-video-width="560" data-video-height="315"><br><input type="checkbox" ></label></div>';
    }
    else
    {
        if($(".product-main-wrap .image-viewer").length > 0)
        {
            if($(".product-main-wrap .image-viewer .video-container").length > 0)
            {
                $(".product-main-wrap .image-viewer .video-container").each(
                    function()
                    {
                        var tmp_video_image = $(this).find("video").attr("poster");
                        var tmp_video_link = $(this).find("video").attr("src");
                        var tmp_video_width = $(this).find("video").attr("width");
                        var tmp_video_height = $(this).find("video").attr("height");

                          tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';

                    }
                );
            }
        }
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);
        setVideoClick();
    }
}


function importifyGetAliexpressTags()
{
    var output = "";

    let ali_json_obj;
    if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
    {
        $("head script").each(
            function()
            {
                if($(this).text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
                {
                    let start_pos = $(this).text().indexOf("window._dida_config_._init_data_= { data: ")+42;
                    let end_pos = $(this).text().length;
                    let json_string = $(this).text().substring(start_pos,end_pos).trim();
                    json_string = json_string.substring(0,json_string.length-1);
                    
                    try{
                        ali_json_obj = JSON.parse(json_string);

                        $.each(ali_json_obj.data, 
                            function(index,element)
                            {
                                if(index.indexOf("seoTdk_") > -1)
                                {
                                    if(typeof(element.fields) !== "undefined")
                                    {
                                        if(typeof(element.fields.keywords) !== "undefined")
                                        {
                                            output = element.fields.keywords;
                                        }
                                    }
                                }
                            }
                        );
                    }
                    catch(error)
                    {

                    }
                    
                }
            }
        );
    }

    if(output.length > 0)
    {
        return output;
    }
    
    $("head script[type='application/ld+json']").each(
        function()
        {
            if($(this).text().indexOf('"@type":"BreadcrumbList"') > -1)
            {
                var json_obj = JSON.parse($(this).text());

                for (var j = 0; j < json_obj.length; j++)
                {
                    if(typeof(json_obj[j].itemListElement) !== "undefined")
                    {
                        for (var i = 2; i < json_obj[j].itemListElement.length; i++)
                        {
                            output += json_obj[j].itemListElement[i].name+",";
                        }
                    }
                }
                output= output.slice(0, -1);
                return output;
            }
        }
    );

    return output;
}

function importifyMapAliexpressVariantPrices(product_variant_list)
{
    var tmp_variant_output = [];
    // var variant_list_with_prices = importifyGetAliexpressVariants();
    if(typeof(window.importifyAliexpressObj) !== "undefined" && typeof(window.importifyAliexpressObj.api_parse_result) !== "undefined")
    {
        var variant_list_with_prices = window.importifyAliexpressObj.api_parse_result.variants;
    }
    else if(window.importifyAliNewDesignV2)
    {
        var variant_list_with_prices = importifyGetAliexpressVariantPriceV2();
    }
    else if(window.importifyAliNewDesignV3)
    {
        var variant_list_with_prices = importifyGetAliexpressVariantPriceV3();
    }
    else
    {
        var variant_list_with_prices = importifyGetAliexpressVariants();
    }

    if(variant_list_with_prices.length < 1)
    {
        return product_variant_list;
    }

    window.importifyAliexpressVaraintPrices = true;
    for (var i = 0; i < product_variant_list.length; i++)
    {
        var variant_mapped = false;
        for (var j = 0; j < variant_list_with_prices.length; j++)
        {
            if(variant_mapped) break;

            // Name-based matching: check that ALL of this combination's
            // option values exist in the API variant's options.
            // This works even when single-value options were filtered out
            // and option positions shifted.
            var allMatch = true;
            for (var optNum = 1; optNum <= 3; optNum++)
            {
                var combVal = product_variant_list[i]["option" + optNum];
                if(typeof(combVal) === "undefined") break;

                var found = false;
                for (var apiOpt = 1; apiOpt <= 5; apiOpt++)
                {
                    var apiVal = variant_list_with_prices[j]["option_" + apiOpt];
                    if(typeof(apiVal) === "undefined") break;
                    if(combVal == apiVal){ found = true; break; }
                }
                if(!found){ allMatch = false; break; }
            }

            if(allMatch)
            {
                product_variant_list[i].price = variant_list_with_prices[j].price;
                product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;

                if(typeof(variant_list_with_prices[j].ali_sku) !== "undefined")
                {
                    product_variant_list[i].sku = variant_list_with_prices[j].ali_sku;
                }

                tmp_variant_output.push(product_variant_list[i]);
                variant_mapped = true;
            }
        }
    }

   return tmp_variant_output;
}

function importifyMapAliexpressVariantPricesUnselect(product_variant_list, selected_option_index)
{
    var tmp_variant_output = [];
    // var variant_list_with_prices = importifyGetAliexpressVariants();

    if(window.importifyAliNewDesignV2)
    {
        var variant_list_with_prices = importifyGetAliexpressVariantPriceV2();
    }
    else if(window.importifyAliNewDesignV3)
    {
        var variant_list_with_prices = importifyGetAliexpressVariantPriceV3();
    }
    else
    {
        var variant_list_with_prices = importifyGetAliexpressVariants();
    }

    if(variant_list_with_prices.length < 1)
    {
        return product_variant_list;
    }

    window.importifyAliexpressVaraintPrices = true;
    for (var i = 0; i < product_variant_list.length; i++)
    {
        for (var j = 0; j < variant_list_with_prices.length; j++)
        {
            // Checking How many options we have selected
            if(selected_option_index.length == 1)
            {
                if(product_variant_list[i]["option"+selected_option_index[0]] === variant_list_with_prices[j]["option_"+selected_option_index[0]])
                {
                    product_variant_list[i].price = variant_list_with_prices[j].price;
                    product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;

                    if(tmp_variant_output.indexOf(product_variant_list[i]) < 0)
                    {
                        tmp_variant_output.push(product_variant_list[i]);

                    }
                    variant_mapped = true;
                }
            }

            if(selected_option_index.length == 2)
            {
                if(product_variant_list[i]["option"+selected_option_index[0]] === variant_list_with_prices[j]["option_"+selected_option_index[0]] && product_variant_list[i]["option"+selected_option_index[1]] === variant_list_with_prices[j]["option_"+selected_option_index[1]])
                {
                    product_variant_list[i].price = variant_list_with_prices[j].price;
                    product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;

                    tmp_variant_output.push(product_variant_list[i]);

                    variant_mapped = true;
                }
            }

            if(selected_option_index.length == 3)
            {
                if(product_variant_list[i]["option"+selected_option_index[0]] === variant_list_with_prices[j]["option_"+selected_option_index[0]] && product_variant_list[i]["option"+selected_option_index[1]] === variant_list_with_prices[j]["option_"+selected_option_index[1]] && product_variant_list[i]["option"+selected_option_index[2]] === variant_list_with_prices[j]["option_"+selected_option_index[2]])
                {
                    product_variant_list[i].price = variant_list_with_prices[j].price;
                    product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;

                    tmp_variant_output.push(product_variant_list[i]);

                    variant_mapped = true;
                }
            }

            if(variant_mapped == false)
            {
            }

        }
    }

    return tmp_variant_output;
}

function importifyGetAliexpressVariants()
{
    // Aliexpress New Design
    if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
    {
        let ali_json_obj;
        let importify_options = [];

        $("head script").each(
            function()
            {
                if($(this).text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
                {
                    let start_pos = $(this).text().indexOf("window._dida_config_._init_data_= { data: ")+42;
                    let end_pos = $(this).text().length;
                    let json_string = $(this).text().substring(start_pos,end_pos).trim();
                    json_string = json_string.substring(0,json_string.length-1);
                    
                    try{
                        ali_json_obj = JSON.parse(json_string);
                    }
                    catch(error)
                    {
                        console.warn('Importify: Failed to parse AliExpress JSON', error.message);
                        ali_json_obj = null;
                    }
                    
                }
            }
        );

        if(typeof(ali_json_obj) !== "undefined")
        {
            if(typeof(ali_json_obj) == "object")
            {
                if(typeof(ali_json_obj.data) !== "undefined")
                {
                    $.each(ali_json_obj.data,
                        function(index,element)
                        {
                            if(index.indexOf("sku") > -1)
                            {
                                if(typeof(element.fields) !== "undefined")
                                {
                                    if(typeof(element.fields.propertyList) !== "undefined")
                                    {

                                        $.each(element.fields.propertyList,
                                            function(prop_index, prop_element)
                                            {
                                                let tmp_option = [];
                                                tmp_option["name"] = prop_element.skuPropertyName;
                                                tmp_option["values"] = [];

                                                if(typeof(prop_element.skuPropertyValues) !== "undefined")
                                                {
                                                    $.each(prop_element.skuPropertyValues,
                                                        function(prop_value_index, prop_value_element)
                                                        {
                                                            var tmp_option_value = [];
                                                            tmp_option_value["name"] = prop_value_element.propertyValueDisplayName;
                                                            tmp_option_value["id"] = prop_value_element.propertyValueId;

                                                            if(checkVariantExists(tmp_option["values"], prop_value_element.propertyValueDisplayName))
                                                            {
                                                                tmp_option_value["name"] = tmp_option["name"]+" "+tmp_option["values"].length;
                                                            }

                                                            tmp_option.values.push(tmp_option_value);
                                                        }
                                                    );
                                                }

                                                importify_options.push(tmp_option);
                                            }
                                        );

                                        
                                    }
                                }
                            }
                        }
                    );
                }
            }

            if(importify_options.length < 1)
            {
                return importify_options;
            }

            var importify_aliexpress_variant_list = importifyGetAliexpressVariantsList(importify_options);
            importify_aliexpress_variant_list = importifyGetVariantPricesNew(importify_aliexpress_variant_list, ali_json_obj);
            return importify_aliexpress_variant_list;
        }
    }
    else
    {
        var product_data_object = importifyGetAliexpressDataObj();
        var importify_options = [];

        if(product_data_object)
        {
            if(typeof(product_data_object.skuModule) !== "undefined" && typeof(product_data_object.skuModule.productSKUPropertyList) !== "undefined")
            {
                for (var i = 0; i < product_data_object.skuModule.productSKUPropertyList.length; i++)
                {
                    var tmp_option = [];
                    tmp_option["name"] = product_data_object.skuModule.productSKUPropertyList[i].skuPropertyName;
                    tmp_option["values"] = [];

                    if(typeof(product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues) !== "undefined")
                    {
                        if(typeof(product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[0].skuPropertySendGoodsCountryCode) !== "undefined")
                        {
                            tmp_option["shipping_option"] = true;
                        }

                        for (var j = 0; j < product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues.length; j++)
                        {
                            var tmp_option_value = [];
                            tmp_option_value["name"] = product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName;

                            if(product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId == 0 && product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId !== product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueIdLong)
                            {
                                tmp_option_value["id"] = product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueIdLong;
                            }
                            else
                            {
                                tmp_option_value["id"] = product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId;
                            }

                            if(checkVariantExists(tmp_option["values"], product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName))
                            {
                                tmp_option_value["name"] = tmp_option["name"]+" "+tmp_option["values"].length;
                            }

                            if(typeof(product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].skuPropertySendGoodsCountryCode) !== "undefined")
                            {
                                tmp_option_value["country_code"] = product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[j].skuPropertySendGoodsCountryCode;
                            }

                            tmp_option["values"].push(tmp_option_value);
                        }


                    }

                    importify_options.push(tmp_option);
                }
            }
        }

        if(importify_options.length < 1)
        {
            return importify_options;
        }

        importify_options = importifyCheckIfShippingHidden(importify_options,product_data_object);
        var importify_aliexpress_variant_list = importifyGetAliexpressVariantsList(importify_options);
        importify_aliexpress_variant_list = importifyGetVariantPrices(importify_aliexpress_variant_list, product_data_object);
        importify_aliexpress_variant_list = importifyRemoveShippingFromVariants(importify_aliexpress_variant_list, product_data_object);

        return importify_aliexpress_variant_list;
    }
}

function importifyGetAliexpressDataObj()
{
    var json_obj = false;
        $("body script").each(
            function()
            {
                if($(this).text().indexOf("window.runParams = {") > -1)
                {
                    var start_index = $(this).text().indexOf("window.runParams = {")+20;
                    start_index = $(this).text().indexOf("data: {",start_index)+6;
                    var end_index  = $(this).text().indexOf("csrfToken:",start_index);

                    var tmp_json_text = $(this).text().substring(start_index,end_index);
                    json_obj = JSON.parse(tmp_json_text.trim().slice(0,-1));

                }
            }
        );

    return json_obj;
}

function importifyGetAliexpressVariantsList(importify_options)
{
    var importify_ali_variants = [];

    for (var i = 0; i < importify_options[0].values.length; i++)
    {


        if(typeof(importify_options[1]) !== "undefined")
        {
            for (var j = 0; j < importify_options[1].values.length; j++)
            {

                if(typeof(importify_options[2]) !== "undefined")
                {
                    for (var k = 0; k < importify_options[2].values.length; k++)
                    {

                        if(typeof(importify_options[3]) !== "undefined")
                        {
                            for (var l = 0; l < importify_options[3].values.length; l++)
                            {
                                var tmp_variant_data = [];
                                tmp_variant_data["option_1"] = importify_options[0].values[i].name;
                                tmp_variant_data["option_1_id"] = importify_options[0].values[i].id;
                                tmp_variant_data["option_2"] = importify_options[1].values[j].name;
                                tmp_variant_data["option_2_id"] = importify_options[1].values[j].id;
                                tmp_variant_data["option_3"] = importify_options[2].values[k].name;
                                tmp_variant_data["option_3_id"] = importify_options[2].values[k].id;
                                tmp_variant_data["option_4"] = importify_options[3].values[l].name;
                                tmp_variant_data["option_4_id"] = importify_options[3].values[l].id;

                                importify_ali_variants.push(tmp_variant_data);
                            }
                        }
                        else
                        {
                            var tmp_variant_data = [];
                            tmp_variant_data["option_1"] = importify_options[0].values[i].name;
                            tmp_variant_data["option_1_id"] = importify_options[0].values[i].id;
                            tmp_variant_data["option_2"] = importify_options[1].values[j].name;
                            tmp_variant_data["option_2_id"] = importify_options[1].values[j].id;
                            tmp_variant_data["option_3"] = importify_options[2].values[k].name;
                            tmp_variant_data["option_3_id"] = importify_options[2].values[k].id;

                            importify_ali_variants.push(tmp_variant_data);
                        }
                    }
                }
                else
                {
                    var tmp_variant_data = [];
                    tmp_variant_data["option_1"] = importify_options[0].values[i].name;
                    tmp_variant_data["option_1_id"] = importify_options[0].values[i].id;
                    tmp_variant_data["option_2"] = importify_options[1].values[j].name;
                    tmp_variant_data["option_2_id"] = importify_options[1].values[j].id;
                    importify_ali_variants.push(tmp_variant_data);
                }
            }
        }
        else
        {
            var tmp_variant_data = [];
            tmp_variant_data["option_1"] = importify_options[0].values[i].name;
            tmp_variant_data["option_1_id"] = importify_options[0].values[i].id;
            importify_ali_variants.push(tmp_variant_data);
        }
    }

    return importify_ali_variants;
}

function importifyGetVariantPrices(variant_list, product_json_data)
{
    var tmp_variant_list = [];

    for (var i = 0; i < variant_list.length; i++)
    {
        var tmp_id_string = variant_list[i].option_1_id;

        if(typeof(variant_list[i].option_2_id) !== "undefined")
        {
            tmp_id_string += ","+variant_list[i].option_2_id
        }

        if(typeof(variant_list[i].option_3_id) !== "undefined")
        {
            tmp_id_string += ","+variant_list[i].option_3_id
        }

        if(typeof(variant_list[i].option_4_id) !== "undefined")
        {
            tmp_id_string += ","+variant_list[i].option_4_id
        }

        if(typeof(product_json_data.skuModule) !== "undefined" && typeof(product_json_data.skuModule.skuPriceList) !== "undefined")
        {
            for (var j = 0; j < product_json_data.skuModule.skuPriceList.length; j++)
            {
                if(product_json_data.skuModule.skuPriceList[j].skuPropIds == tmp_id_string)
                {
                    var tmp_variant_data = variant_list[i];
                    if(typeof(product_json_data.skuModule.skuPriceList[j].skuVal.actSkuMultiCurrencyDisplayPrice) !== "undefined")
                    {
                        tmp_variant_data["price"] = importifyToFloat(product_json_data.skuModule.skuPriceList[j].skuVal.actSkuMultiCurrencyDisplayPrice);
                    }
                    else if(typeof(product_json_data.skuModule.skuPriceList[j].skuVal.skuActivityAmount) !== "undefined")
                    {
                        tmp_variant_data["price"] = product_json_data.skuModule.skuPriceList[j].skuVal.skuActivityAmount.value;
                    }
                    else if(typeof(product_json_data.skuModule.skuPriceList[j].skuVal.skuAmount) !== "undefined")
                    {
                        tmp_variant_data["price"] = product_json_data.skuModule.skuPriceList[j].skuVal.skuAmount.value;
                    }
                    else
                    {
                        tmp_variant_data["price"] = importifyToFloat(product_json_data.skuModule.skuPriceList[j].skuVal.skuMultiCurrencyDisplayPrice);
                    }
                    tmp_variant_list.push(tmp_variant_data);
                }
            }
        }
    }

    return tmp_variant_list;
}

function importifyGetVariantPricesNew(variant_list, product_json_data)
{
    var tmp_variant_list = [];
    let sku_module_data;

    $.each(product_json_data.data,
        function(index,element)
        {
            if(index.indexOf("sku") > -1)
            {
                if(typeof(element.fields) !== "undefined")
                {
                    if(typeof(element.fields.skuList) !== "undefined")
                    {
                        sku_module_data = element.fields.skuList;
                    }
                }
            }
        }
    );

    for (var i = 0; i < variant_list.length; i++)
    {
        var tmp_id_string = variant_list[i].option_1_id;

        if(typeof(variant_list[i].option_2_id) !== "undefined")
        {
            tmp_id_string += ","+variant_list[i].option_2_id
        }

        if(typeof(variant_list[i].option_3_id) !== "undefined")
        {
            tmp_id_string += ","+variant_list[i].option_3_id
        }

        if(typeof(variant_list[i].option_4_id) !== "undefined")
        {
            tmp_id_string += ","+variant_list[i].option_4_id
        }

        
        for (var j = 0; j < sku_module_data.length; j++)
        {
            if(sku_module_data[j].skuPropIds == tmp_id_string)
            {
                var tmp_variant_data = variant_list[i];

                if(typeof(sku_module_data[j].skuVal) !== "undefined")
                {
                    if(typeof(sku_module_data[j].skuVal.skuActivityAmount) !== "undefined")
                    {
                        tmp_variant_data["price"] = sku_module_data[j].skuVal.skuActivityAmount.value;
                    }
                    else if(typeof(sku_module_data[j].skuVal.skuAmount) !== "undefined")
                    {
                        tmp_variant_data["price"] = sku_module_data[j].skuVal.skuAmount.value;
                    }

                    tmp_variant_list.push(tmp_variant_data);
                }
                
                
            }
        }

    }

    return tmp_variant_list;
}

function checkVariantExists(value_list, value)
{
    var result = false;

    for (var i = 0; i < value_list.length; i++)
    {
        if(value_list[i]["name"] == value)
        {
            return true;
        }
    }

    return result;
}

function importifyCheckIfShippingHidden(importify_options,product_data_object)
{
    var tmp_options = [];

    if(product_data_object.shippingModule.generalFreightInfo.hideShipFrom == false)
    {
        return importify_options;
    }

    var tmp_default_shipping_location = $(".product-dynamic-shipping .dynamic-shipping-contentLayout").find("span").eq(2).text().trim();

    // Setting another default value fro shipping
    var tmp_variant_freight_data = JSON.parse(product_data_object.skuModule.skuPriceList[0].freightExt);
    var tmp_default_shipping_location_country = "";

    if(typeof(tmp_variant_freight_data) !== "undefined" && typeof(tmp_variant_freight_data.p8) !== "undefined")
    {
        tmp_default_shipping_location_country = tmp_variant_freight_data.p8;
    }

    for (var i = 0; i < importify_options.length; i++)
    {
        if(typeof(importify_options[i].shipping_option) == "undefined")
        {
            var tmp_option = importify_options[i];

            tmp_options.push(tmp_option);
        }
        else
        {
            var tmp_option = [];
            tmp_option["name"] = importify_options[i].name;
            tmp_option["values"] = [];

            for (var j = 0; j < importify_options[i].values.length; j++)
            {
                if(importify_options[i].values[j].name.toLowerCase() == "cn")
                {
                    importify_options[i].values[j].name = "China";
                }

                if(importify_options[i].values[j].name.toLowerCase() == tmp_default_shipping_location.toLowerCase())
                {
                    tmp_option["values"].push(importify_options[i].values[j]);
                    break;
                }
                else if(tmp_default_shipping_location_country.length > 0 && typeof(importify_options[i].values[j].country_code) !== "undefined" && tmp_default_shipping_location_country == importify_options[i].values[j].country_code)
                {
                    tmp_option["values"].push(importify_options[i].values[j]);
                    break;
                }
            }

            tmp_options.push(tmp_option);
        }
    }

    return tmp_options;
}

function importifyRemoveShippingFromVariants(importify_aliexpress_variant_list, product_data_object)
{
    var tmp_variants = [];
    var shipping_from_index = -1;

    if(product_data_object.shippingModule.generalFreightInfo.hideShipFrom == false)
    {
        return importify_aliexpress_variant_list;
    }

    for (var i = 0; i < product_data_object.skuModule.productSKUPropertyList.length; i++)
    {
        if(typeof(product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[0]) !== "undefined" && typeof(product_data_object.skuModule.productSKUPropertyList[i].skuPropertyValues[0].skuPropertySendGoodsCountryCode) !== "undefined")
        {
            shipping_from_index = i;
            break;
        }
    }

    if(shipping_from_index > -1)
    {
        for (var i = 0; i < importify_aliexpress_variant_list.length; i++)
        {
            var tmp_variant_data = [];
            tmp_variant_data["price"] = importify_aliexpress_variant_list[i]["price"];

            if(shipping_from_index == 0)
            {
                if(typeof( importify_aliexpress_variant_list[i]["option_2"]) !== "undefined")
                {
                    tmp_variant_data["option_1"]        = importify_aliexpress_variant_list[i]["option_2"];
                    tmp_variant_data["option_1_id"]   = importify_aliexpress_variant_list[i]["option_2_id"];
                }

                if(typeof( importify_aliexpress_variant_list[i]["option_3"]) !== "undefined")
                {
                    tmp_variant_data["option_2"] = importify_aliexpress_variant_list[i]["option_3"];
                    tmp_variant_data["option_2_id"]   = importify_aliexpress_variant_list[i]["option_3_id"];
                }

                if(typeof( importify_aliexpress_variant_list[i]["option_4"]) !== "undefined")
                {
                    tmp_variant_data["option_3"] = importify_aliexpress_variant_list[i]["option_4"];
                    tmp_variant_data["option_3_id"]   = importify_aliexpress_variant_list[i]["option_4_id"];
                }
            }

            if(shipping_from_index == 1)
            {
                tmp_variant_data["option_1"]        = importify_aliexpress_variant_list[i]["option_1"];
                tmp_variant_data["option_1_id"]   = importify_aliexpress_variant_list[i]["option_1_id"];

                if(typeof( importify_aliexpress_variant_list[i]["option_3"]) !== "undefined")
                {
                    tmp_variant_data["option_2"] = importify_aliexpress_variant_list[i]["option_3"];
                    tmp_variant_data["option_2_id"]   = importify_aliexpress_variant_list[i]["option_3_id"];
                }

                 if(typeof( importify_aliexpress_variant_list[i]["option_4"]) !== "undefined")
                {
                    tmp_variant_data["option_3"] = importify_aliexpress_variant_list[i]["option_4"];
                    tmp_variant_data["option_3_id"]   = importify_aliexpress_variant_list[i]["option_4_id"];
                }
            }

            if(shipping_from_index == 2)
            {
                tmp_variant_data["option_1"]        = importify_aliexpress_variant_list[i]["option_1"];
                tmp_variant_data["option_1_id"]   = importify_aliexpress_variant_list[i]["option_1_id"];

                tmp_variant_data["option_2"]        = importify_aliexpress_variant_list[i]["option_2"];
                tmp_variant_data["option_2_id"]   = importify_aliexpress_variant_list[i]["option_2_id"];

                if(typeof( importify_aliexpress_variant_list[i]["option_4"]) !== "undefined")
                {
                    tmp_variant_data["option_3"] = importify_aliexpress_variant_list[i]["option_4"];
                    tmp_variant_data["option_3_id"]   = importify_aliexpress_variant_list[i]["option_4_id"];
                }
            }

            if(shipping_from_index == 3)
            {
                tmp_variant_data["option_1"]        = importify_aliexpress_variant_list[i]["option_1"];
                tmp_variant_data["option_1_id"]   = importify_aliexpress_variant_list[i]["option_1_id"];

                tmp_variant_data["option_2"]        = importify_aliexpress_variant_list[i]["option_2"];
                tmp_variant_data["option_2_id"]   = importify_aliexpress_variant_list[i]["option_2_id"];

                tmp_variant_data["option_3"]        = importify_aliexpress_variant_list[i]["option_3"];
                tmp_variant_data["option_3_id"]   = importify_aliexpress_variant_list[i]["option_3_id"];
            }

            tmp_variants.push(tmp_variant_data);
        }

        return tmp_variants
    }

    return importify_aliexpress_variant_list;
}

function importifyGetAliexpressVariantPriceV2()
{
    let json_string = "";
    let json_obj = "";
    let json_loaded = false;
    let variant_list = [];
    let option_list = [];


    $("script").each(
        function()
        {
            if($(this).text().indexOf("window.runParams = {") > -1 && $(this).text().indexOf("categoryComponent") > -1)
            {
                json_string = $(this).text().trim();
                let json_start = json_string.indexOf("window.runParams = {");
                let json_end = json_string.length;

                if(json_string.indexOf("window.runParams.is23 =") > -1)
                {
                    json_end = json_string.indexOf("window.runParams.is23 =");
                }

                json_string = json_string.substring(json_start,json_end);


                json_string = json_string.replace("window.runParams = {","").trim();
                json_string = json_string.replace("data:","").trim();
                json_string = json_string.replace("};","").trim();

                try
                {
                    json_obj = JSON.parse(json_string);
                    json_loaded = true;
                    return false;
                }
                catch(err){
                }
            }
        }
    );

    if(json_loaded)
    {
        if(typeof(json_obj.skuComponent.productSKUPropertyList) !== "undefined")
        {
            for (var i = 0; i < json_obj.skuComponent.productSKUPropertyList.length; i++) 
            {
                let tmp_option = {name: json_obj.skuComponent.productSKUPropertyList[i].skuPropertyName, id : json_obj.skuComponent.productSKUPropertyList[i].skuPropertyId, values: []}

                for (var j = 0; j < json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues.length; j++) 
                {
                    if(importifyCheckVariantNameInList(json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName, tmp_option.values) )
                    {
                        let tmp_option_data = [];
                        tmp_option_data["name"] = json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName+"_"+json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId;
                        tmp_option_data["id"] = json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId
                        tmp_option.values.push(tmp_option_data);
                    }
                    else
                    {
                        let tmp_option_data = [];
                        tmp_option_data["name"] = json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName;
                        tmp_option_data["id"] = json_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId
                        tmp_option.values.push(tmp_option_data);
                    }

                    
                }

                if(tmp_option.values.length > 0)
                {
                    option_list.push(tmp_option);
                }
            }
        }

        if(typeof(json_obj.priceComponent) !== "undefined")
        {
            if(typeof(json_obj.priceComponent.skuPriceList) !== "undefined" && json_obj.priceComponent.skuPriceList.length > 0 )
            {
                $.each(json_obj.priceComponent.skuPriceList,
                    function(index,value)
                    {
                        let sku_prop_list = value.skuAttr.split(";");
                        let variant_data = [];
                        variant_data['price'] = 0;
                        
                        if(typeof(value.skuVal.skuActivityAmount) !== "undefined")
                        {
                            variant_data['price'] = value.skuVal.skuActivityAmount.value;
                        }

                        if(variant_data['price'] == 0 && typeof(value.skuVal.skuAmount) !== "undefined")
                        {
                            variant_data['price'] = value.skuVal.skuAmount.value;
                        }

                        for (var i = 0; i < sku_prop_list.length; i++) 
                        {
                            let tmp_property_id_list = sku_prop_list[i].split(":");
                            let index_string = i+1;
                            let value_name = "";
                            let value_id = "";

                            if( sku_prop_list[i].indexOf("#") > -1)
                            {
                                let tmp_pro_value = sku_prop_list[i].split("#");
                                tmp_property_id_list = tmp_pro_value[0].split(":");
                            }
                           
                               

                            $.each(option_list,
                                function(index_sku, value_sku)
                                {
                                    if(value_sku.id == tmp_property_id_list[0])
                                    {
                                        $.each(value_sku.values,
                                            function(index_prop_value, value_prop_value)
                                            {
                                                if(value_prop_value["id"] == tmp_property_id_list[1])
                                                {
                                                    value_id = value_prop_value["id"];
                                                    value_name = value_prop_value["name"];
                                                }
                                            }
                                        );
                                    }
                                }
                            );

                            variant_data["option_"+index_string] = value_name;
                        }

                        if(variant_data["option_1"].length > 0)
                        {
                            variant_list.push(variant_data);
                        }
                    }
                );
            }
        }
    }

    return variant_list;
};

function importifyGetAliexpressVariantPriceV3()
{
    let v3_option_list = [];
    let v3_variant_list = [];
    let v3_data_obj = importifyAliexpressObj.site_json_data;


    if(typeof(v3_data_obj.SKU) !== "undefined" && typeof(v3_data_obj.SKU.skuProperties) !== "undefined")
    {
        $.each(v3_data_obj.SKU.skuProperties,
            function(index_prop, value_prop)
            {
                let tmp_option      = {};
                tmp_option.name     = value_prop.skuPropertyName;
                tmp_option.id       = value_prop.skuPropertyId;
                tmp_option.values   = [];


                $.each(value_prop.skuPropertyValues,
                    function(index_prop_value, value_prop_value)
                    {
                        let tmp_value   = {};
                        tmp_value.name  = value_prop_value.propertyValueDisplayName;
                        tmp_value.id    = value_prop_value.propertyValueIdLong;

                        tmp_option.values.push(tmp_value);
                    }
                );


                if(tmp_option.values.length > 0)
                {
                    v3_option_list.push(tmp_option);
                }
            }
        );
    }

    // Getting Variant List
    if(typeof(v3_data_obj.SKU) !== "undefined" && typeof(v3_data_obj.SKU.skuPaths) !== "undefined")
    {
        $.each(v3_data_obj.SKU.skuPaths,
            function(index_path, value_path)
            {
                let tmp_path_id_split = value_path.path.split(";");
                let tmp_variant = [];
                tmp_variant['price'] = 0;

                for (var i = 0; i < tmp_path_id_split.length; i++) 
                {
                    let tmp_id_split = tmp_path_id_split[i].split(":");

                    for (var j = 0; j < v3_option_list.length; j++) 
                    {
                        if(v3_option_list[j].id == tmp_id_split[0])
                        {
                            for (var k = 0; k < v3_option_list[j].values.length; k++) 
                            {
                                if(v3_option_list[j].values[k].id == tmp_id_split[1])
                                {
                                    let tmp_option_index = i + 1;
                                    tmp_variant['option_'+tmp_option_index] = v3_option_list[j].values[k].name;
                                }
                            }
                        }
                    }
                }

                if(typeof(v3_data_obj.PRICE) !== "undefined" && typeof(v3_data_obj.PRICE.skuPriceInfoMap) !== "undefined" && typeof(v3_data_obj.PRICE.skuPriceInfoMap[value_path.skuIdStr]) !== "undefined")
                {
                    if(typeof(v3_data_obj.PRICE.skuPriceInfoMap[value_path.skuIdStr].salePriceString) !== "undefined")
                    {
                        tmp_variant['price'] = importifyReplaceCurrency(v3_data_obj.PRICE.skuPriceInfoMap[value_path.skuIdStr].salePriceString);
                    }
                    else if(typeof(v3_data_obj.PRICE.skuPriceInfoMap[value_path.skuIdStr].originalPrice) !== "undefined")
                    {
                        tmp_variant['price'] = v3_data_obj.PRICE.skuPriceInfoMap[value_path.skuIdStr].originalPrice.value;
                    }
                    else
                    {
                        if(typeof(v3_data_obj.PRICE.targetSkuPriceInfo.salePriceString) !== "undefined")
                        {
                            tmp_variant['price'] = importifyReplaceCurrency(v3_data_obj.PRICE.targetSkuPriceInfo.salePriceString);
                        }
                        else if(typeof(v3_data_obj.PRICE.targetSkuPriceInfo.originalPrice) !== "undefined")
                        {
                            tmp_variant['price'] = importifyReplaceCurrency(v3_data_obj.PRICE.targetSkuPriceInfo.originalPrice);
                        }
                    }
                }

                v3_variant_list.push(tmp_variant);
            }
        );
    }

    return v3_variant_list;
}

function importifyCheckVariantNameInList(variant_name, variant_list)
{
    let variant_name_found = false;

    $.each(variant_list,
        function(index,value)
        {
            if(value["name"] == variant_name)
            {
                variant_name_found = true;
                return false;
            }
        }
    );

    if(variant_name_found)
    {
        return true;
    }


    return false;
}

$(document).on('click','.accordion-tabs .accordion-tab', function () {
    if ($(this).attr('data-actab-id') == 0){
        $('.override_label').show()

    }else{
        $('.override_label').hide()

    }
})

function checkIfTranslateFinished(mutation_observer, callbackFunction)
{
    if($("#translateCheck").length > 0 && $("#translateCheck").text() == "助眠")
    {
        mutation_observer.disconnect();
        callbackFunction();
    }    
}

function importifyGetAliNewDesignData(data_obj)
{
    let output = [];
    output['title']         = "";
    output['sku']           = "";
    output['weight']        = "";
    output['images']        = [];
    output['vendor']        = "";
    output['specs_desc']    = "";
    output['detail_desc']    = "";
    output['video']         = [];
    output['options']       = [];
    output['map']           = [];
    output['price']         = 0;

    if(typeof(data_obj.productInfoComponent) !== "undefined")
    {
        output['title'] = data_obj.productInfoComponent.subject;
        output['sku']   = data_obj.productInfoComponent.id;
    }

    if(typeof(data_obj.packageComponent) !== "undefined")
    {
        output['weight'] = data_obj.packageComponent.weight;
    }   

    if(typeof(data_obj.imageComponent) !== "undefined")
    {
        
        if(typeof(data_obj.imageComponent.imagePathList) !== "undefined")
        {
            for (var i = 0; i < data_obj.imageComponent.imagePathList.length; i++) 
            {
                output['images'].push({src:data_obj.imageComponent.imagePathList[i]});
            }
        }

        if(output['images'].length < 1 && typeof(data_obj.imageComponent.image640PathList) !== "undefined")
        {
            for (var i = 0; i < data_obj.imageComponent.image640PathList.length; i++) 
            {
                output['images'].push({src:data_obj.imageComponent.image640PathList[i].replace(".jpg_640x640","").replace(".jpeg_640x640","").replace(".png_640x640","").replace(".webp_640x640","")});
            }
        }
    }

    if(typeof(data_obj.storeHeaderComponent) !== "undefined" && typeof(data_obj.storeHeaderComponent.storeHeaderResult) !== "undefined")
    {
        output['vendor'] = data_obj.storeHeaderComponent.storeHeaderResult.storeName;
    }

    if(typeof(data_obj.productPropComponent) !== "undefined" && typeof(data_obj.productPropComponent.props) !== "undefined")
    {
        output['specs_desc'] = "<p>";
        for (var i = 0; i < data_obj.productPropComponent.props.length; i++) 
        {
            output['specs_desc'] += "<strong>"+data_obj.productPropComponent.props[i].attrName+"&nbsp;:&nbsp;</strong>"+data_obj.productPropComponent.props[i].attrValue+" <br>";
        }
        output['specs_desc'] += "</p>";
    }

    if(typeof(data_obj.videoComponent) !== "undefined" && typeof(data_obj.videoComponent.videoId) !== "undefined" && data_obj.videoComponent.videoId !== "")
    {
        output['video']['video_url'] = "https://video.aliexpress-media.com/play/u/ae_sg_item/"+data_obj.videoComponent.videoUid+"/p/1/e/6/t/10301/"+data_obj.videoComponent.videoId+".mp4";
        output['video']['video_image'] = output['images'][0].src;
    }

    if(typeof(data_obj.skuComponent) !== "undefined" && typeof(data_obj.skuComponent.productSKUPropertyList) !== "undefined" && data_obj.skuComponent.productSKUPropertyList.length > 0)
    {
        for (var i = 0; i < data_obj.skuComponent.productSKUPropertyList.length; i++) 
        {
            let tmp_option = {name: data_obj.skuComponent.productSKUPropertyList[i].skuPropertyName, values: []}

            for (var j = 0; j < data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues.length; j++) 
            {
                let map_name = "";
                if(tmp_option.values.includes(data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName))
                {
                    tmp_option.values.push(data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName+"_"+data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId);
                    map_name = data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName+"_"+data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueId;
                }
                else
                {
                    tmp_option.values.push(data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName);
                    map_name = data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].propertyValueDisplayName;
                }

                if(typeof(data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].skuPropertyImagePath) !== "undefined")
                {
                    let tmp_map_element = {val: map_name, img:data_obj.skuComponent.productSKUPropertyList[i].skuPropertyValues[j].skuPropertyImagePath.replace(".jpg_640x640","").replace(".jpeg_640x640","").replace(".png_640x640","").replace(".webp_640x640","")};
                    output['map'].push(tmp_map_element);
                }
            }

            if(tmp_option.values.length > 0)
            {
                output['options'].push(tmp_option);
            }
        }
    }

    if(typeof(data_obj.priceComponent) !== "undefined")
    {
        if(typeof(data_obj.priceComponent.discountPrice) !== "undefined" && typeof(data_obj.priceComponent.discountPrice.minActMultiCurrencyPrice) !== "undefined")
        {
            output['price'] = data_obj.priceComponent.discountPrice.minActMultiCurrencyPrice;
        }
        else if(typeof(data_obj.priceComponent.origPrice) !== "undefined")
        {
            output['price'] = data_obj.priceComponent.origPrice.minMultiCurrencyPrice;
        }
    }

    // Getting Detailed desc
    if($("#nav-description #product-description").length > 0)
    {
        let tmp_content = $("#nav-description #product-description div[class*='description--origin-part']").clone();
        $(tmp_content).find("script").remove();

        $(tmp_content).children().each(
            function()
            {
                $(this).attr("class", "");
            }
        );

        $(tmp_content).find("div").each(
            function()
            {
                $(this).attr("class", "");
            }
        );

        $(tmp_content).find("p").each(
            function()
            {
                $(this).attr("class", "");
            }
        );

        $(tmp_content).find("image").each(
            function()
            {
                $(this).attr("class", "");
            }
        );
        output['detail_desc'] = $(tmp_content).html();
    }

    return output;
}

function importifyGetAliNewDesignData3(data_obj)
{
    let output = [];
    output['title']         = "";
    output['sku']           = "";
    output['weight']        = "0.1";
    output['images']        = [];
    output['vendor']        = "";
    output['specs_desc']    = "";
    output['detail_desc']    = "";
    output['video']         = [];
    output['options']       = [];
    output['map']           = [];
    output['price']         = 0;

    if(typeof(data_obj.GLOBAL_DATA) !== "undefined" && typeof(data_obj.GLOBAL_DATA.globalData.subject) !== "undefined")
    {
        output['title'] = data_obj.GLOBAL_DATA.globalData.subject;
    }

    if(typeof(data_obj.GLOBAL_DATA) !== "undefined" && typeof(data_obj.GLOBAL_DATA.globalData.productId) !== "undefined")
    {
        output['sku'] = data_obj.GLOBAL_DATA.globalData.productId;
    }

    if(typeof(data_obj.SHOP_CARD_PC) !== "undefined" && typeof(data_obj.SHOP_CARD_PC.storeName) !== "undefined")
    {
        output['vendor'] = data_obj.SHOP_CARD_PC.storeName;
    }

    if(typeof(data_obj.PRICE) !== "undefined" && typeof(data_obj.PRICE.targetSkuPriceInfo) !== "undefined")
    {
        if(typeof(data_obj.PRICE.targetSkuPriceInfo.salePriceString) !== "undefined")
        {
            output['price'] = importifyToFloat(importifyReplaceCurrency(data_obj.PRICE.targetSkuPriceInfo.salePriceString));
        }
        else if(typeof(data_obj.PRICE.targetSkuPriceInfo.originalPrice) !== "undefined" && typeof(data_obj.PRICE.targetSkuPriceInfo.originalPrice.value) !== "undefined")
        {
            output['price'] = data_obj.PRICE.targetSkuPriceInfo.originalPrice.value;
        }
    }

    if(typeof(data_obj.HEADER_IMAGE_PC) !== "undefined" && typeof(data_obj.HEADER_IMAGE_PC.imagePathList) !== "undefined")
    {
        $.each(data_obj.HEADER_IMAGE_PC.imagePathList,
            function(index, value)
            {
                output['images'].push({src:value});
            }
        );

        if(typeof(data_obj.HEADER_IMAGE_PC.productVideo) !== "undefined")
        {
            output['video']['video_url']    = data_obj.HEADER_IMAGE_PC.productVideo.videoPlayInfo.webUrl;
            output['video']['video_image']  = data_obj.HEADER_IMAGE_PC.productVideo.posterUrl;
        }
    }

    if(typeof(data_obj.PRODUCT_PROP_PC) !== "undefined" && typeof(data_obj.PRODUCT_PROP_PC.showedProps) !== "undefined")
    {
        output['specs_desc'] = "<ul>";

        $.each(data_obj.PRODUCT_PROP_PC.showedProps,
            function(index,value)
            {
                output['specs_desc'] += "<li><strong>"+value.attrName+"</strong> : "+value.attrValue+"</li>";
            }
        );

        output['specs_desc'] += "</ul>";
    }

    if(typeof(data_obj.DESC) !== "undefined" && typeof(data_obj.DESC.pcDescUrl) !== "undefined")
    {
        $.get(data_obj.DESC.pcDescUrl,
            function(data)
            {
                let tmp_data = data;
                $(tmp_data).find("script").remove();
                output['detail_desc'] = tmp_data;
            }
        );
    }
    
    if(typeof(data_obj.SKU) !== "undefined" && typeof(data_obj.SKU.skuProperties) !== "undefined")
    {
        $.each(data_obj.SKU.skuProperties,
            function(index, value)
            {
                var tmp_option = {name: value.skuPropertyName, values: []};

                $.each(value.skuPropertyValues,
                    function(index_value, data_value)
                    {
                        let map_name = data_value.propertyValueName;

                        if(typeof(data_value.propertyValueDisplayName) !== "undefined")
                        {
                            map_name = data_value.propertyValueDisplayName;
                        }
                        if(tmp_option.values.includes(map_name))
                        {
                            map_name +="_"+tmp_option.values.length;
                            tmp_option.values.push(map_name);
                        }
                        else
                        {
                            tmp_option.values.push(map_name);
                        }

                        if(typeof(data_value.skuPropertyImagePath) !== "undefined" && data_value.skuPropertyImagePath.length > 0)
                        {
                            let tmp_map_element = {val: map_name, img:data_value.skuPropertyImagePath.replace(".jpg_640x640","").replace(".jpeg_640x640","").replace(".png_640x640","").replace(".webp_640x640","")};
                            output['map'].push(tmp_map_element);
                        }
                    }
                );

                if(tmp_option.values.length > 0)
                {
                    output['options'].push(tmp_option);
                }
            }
        );
    }

    return output; 
}

function importifyAddAliexpressDescriptionImages(images)
{
    let desc_images = [];
    let descDividerAdded2 = false;
    function addDescDivider2() {
        if (!descDividerAdded2 && $('#shadow #importify_images .description-images-divider').length === 0) {
            $('#shadow #importify_images').append('<div class="description-images-divider"><div class="desc-divider-line"><span class="desc-divider-title">Description Images</span></div><div class="desc-divider-hint">These images below are extracted from the product description and may include unrelated content. They are unselected by default.</div></div>');
            descDividerAdded2 = true;
        }
    }

    // Ali New Design V2
    if(window.importifyAliNewDesignV2)
    {
        $('html, body').animate({scrollTop:$("#nav-description")[0].offsetTop}, 100);
        setTimeout(function()
            {
                if($("#product-description").length > 0)
                {   
                    let main_image = "";
                    
                        $("#product-description img").each(
                            function()
                            {
                                let src = $(this).attr("src");
                                if(src.indexOf("?") > -1)
                                {
                                    let tmp_splt = src.split("?");
                                    src = tmp_splt[0];
                                }

                                // Check if the image is there
                                if($('#shadow #importify_images img[src="'+src+'"]').length < 1)
                                {
                                    addDescDivider2();
                                    let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                                    $('#shadow #importify_images').append(div);

                                    main_image += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";

                                    desc_images.push({src:src});
                                    images.push({src:src});
                                }
                            }
                        );

                        if(main_image.length > 0)
                        {
                            $('#shadow #select-main-img .modal-body').append(main_image);
                        }
                }
            }
        ,2000);
    }
    // Old Ali Design
    else
    {
        if($("#product-description").length > 0)
        {   let main_image = "";

            $("#product-description img").each(
                function()
                {
                    let src = $(this).attr("src");
                    if(src.indexOf("?") > -1)
                    {
                        let tmp_splt = src.split("?");
                        src = tmp_splt[0];
                    }

                    // Check if the image is there
                    if($('#shadow #importify_images img[src="'+src+'"]').length < 1)
                    {
                        addDescDivider2();
                        let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                        $('#shadow #importify_images').append(div);

                        main_image += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";

                        desc_images.push({src:src});
                        images.push({src:src});
                    }
                }
            );

            if(main_image.length > 0)
            {
                $('#shadow #select-main-img .modal-body').append(main_image);
            }
        }
    }
}


function importifyStartAliexpressProcess(api_data = false, product_api_parse, store_platform, store_plan)
{
    if(api_data)
    {
        var name = product_api_parse.name;
        var images = [];
        var weight = product_api_parse.weight;

        $.each(product_api_parse.images,
            function(index,value)
            {
                images.push({src: value});
            }
        );

        product = {
            product : {
                weight:weight,
                title : name,
                images : images,
                variants : [],
                product_type : "",
                tags : "",
                published : false
            }
        };

        var store_platform = store_platform;
        var store_plan = store_plan;

        $.get(chrome.runtime.getURL('/views/gui.html'), function(data)
            {
                $("body").append(data);
                init_gui(store_plan);
                importifyGuiFiledsDisplay(store_platform);
                if(store_platform == "4")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow .hide_wix").hide();
                    $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                }
                else if(store_platform == "1")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                    $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;")
                }
                else if(store_platform == "2")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow .hide_wix").hide();
                    $("#shadow #typeIn").parent().show();
                    $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                    $("#shadow #weightIn").parent().attr("style","width: 48%!important;float: left; padding-right: 0px")
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                }
                else if(store_platform == "3")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                    $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;")
                }

                if(store_platform != "4")
                {
                    $("#shadow .video-tab").attr("style","");

                    if(store_plan == "0" || store_plan == "5")
                    {
                               
                        $('#videos').css('opacity', 0)
                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                    }

                    if(store_plan == "5")
                    {
                        $("#shadow #custom_description_check").attr("disabled",true);
                    }
                    generateAliexpressVideoList();
                }
                var div ='';
                var main_image_select = "";
                $.each(images,function(i,v){
                    if(!$('link[href="'+v.src+'"]').length)
                    {
                        div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  checked="checked" class="'+i+'"></label></div>';
                        main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
                    }
                });
                try {
                    $('#importify_images').append(div);
                    //$('#importify_images').append('<div style="width: 100%; margin-top: 20px;"><button id="add-description-images-importify" class="btn importify-button-design">Load extra images</button></div>')
                }catch (e) {

                }

                if(importifyAliexpressObj.api_parse_result.desc_images.length > 0)
                {
                    let image_index_str = images.length;
                    let desc_images_html = '';

                    if ($('#shadow #importify_images .description-images-divider').length === 0) {
                        desc_images_html += '<div class="description-images-divider"><div class="desc-divider-line"><span class="desc-divider-title">Description Images</span></div><div class="desc-divider-hint">These images below are extracted from the product description and may include unrelated content. They are unselected by default.</div></div>';
                    }

                    for (var i = 0; i < importifyAliexpressObj.api_parse_result.desc_images.length; i++)
                    {
                        desc_images_html += '<div style="" class = "'+image_index_str+' flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+importifyAliexpressObj.api_parse_result.desc_images[i]+'"><br> <label style="margin-left: 25%" class="'+image_index_str+'"><input type="checkbox" class="'+image_index_str+'"></label></div>';
                        //main_image_select += "<img class='modal-images-importify main-image-variants' src='"+importifyAliexpressObj.api_parse_result.desc_images[i]+"' />";
                        image_index_str += 1;

                        images.push({src:importifyAliexpressObj.api_parse_result.desc_images[i]});
                    }

                    if(desc_images_html.length > 0)
                    {
                        $('#importify_images').append(desc_images_html);
                    }
                }

                $('#shadow #select-main-img .modal-body').html(main_image_select);
                if(images.length > 0)
                {
                    $("#shadow .mainImg img").attr("src",images[0].src);
                    $("#main_image_path").val(images[0].src);
                }
                imagesChecked(images, product);
                $('#review_check').show();

                $("#shadow #description").trumbowyg({btns: [
                    ['viewHTML'],
                    ['formatting'],
                    ['strong', 'em'],
                    ['superscript', 'subscript'],
                    ['link'],
                    ['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'],
                    ['unorderedList', 'orderedList'],
                    ['horizontalRule'],
                    ['removeformat'],
                    ['fullscreen']
                ],
                "svgPath":chrome.runtime.getURL('libs/editor/ui/icons.svg')});

                // New Code to Get The Content of The description
                if($("#product-detail .detail-tab-bar").length > 0)
                {
                    localStorage.removeItem('importify_aliexpress_overiew');
                    $('html, body').animate({scrollTop:$("#product-detail .detail-tab-bar")[0].offsetTop}, 1000);
                    $('#product-detail .detail-tab-bar ul li[ae_button_type="tab_prodetail"]').click();
                    setTimeout(
                        function()
                        {
                            getAliexpressOverview();

                            setTimeout(
                                function()
                                {
                                    gui_aliexpress(product, imagesNew, api_data, product_api_parse);
                                },
                                2000
                            );
                        },
                        1500
                    );
                }
                else
                {
                    setTimeout(
                    function()
                    {
                        gui_aliexpress(product, imagesNew, api_data, product_api_parse);
                    },
                    2000
                    );
                }
            });
    }
    else
    {
        // New Ali Design
        $("script").each(
            function()
            {
                if($(this).text().indexOf("window.runParams = {") > -1 && $(this).text().indexOf("categoryComponent") > -1)
                {
                    $(window).scrollTop($("a[href='#nav-description']").parent().parent().parent()[0].offsetTop, 'slow');
                    let json_string = $(this).text().trim();
                    let json_start = json_string.indexOf("window.runParams = {");
                    let json_end = json_string.length;

                    if(json_string.indexOf("window.runParams.is23 =") > -1)
                    {
                        json_end = json_string.indexOf("window.runParams.is23 =");
                    }

                    json_string = json_string.substring(json_start,json_end);
                    json_string = json_string.replace("window.runParams = {","").trim();
                    json_string = json_string.replace("data:","").trim();
                    json_string = json_string.replace("};","").trim();

                    let json_obj = JSON.parse(json_string);
                    let product_data = importifyGetAliNewDesignData(json_obj);

                    if(product_data['title'].length > 0)
                    {
                        window.importifyAliNewDesignV2 = true;
                        window.importifyAliProductObject = product_data;
                    }
                }
            }
        );

        if(window.importifyAliNewDesignV2)
        {
            var name = window.importifyAliProductObject['title'];
            var images = window.importifyAliProductObject['images'];
            var weight = window.importifyAliProductObject['weight'];
        }
        else if(typeof(importifyAliexpressObj) !== "undefined" && typeof(importifyAliexpressObj.site_json_data) !== "undefined" && typeof(importifyAliexpressObj.site_json_data.GLOBAL_DATA) !== "undefined")
        {
            let product_data = importifyGetAliNewDesignData3(importifyAliexpressObj.site_json_data);

            if(product_data['title'].length > 0)
            {
                window.importifyAliNewDesignV3 = true;
                window.importifyAliProductObject = product_data;
            

                var name = window.importifyAliProductObject['title'];
                var images = window.importifyAliProductObject['images'];
                var weight = window.importifyAliProductObject['weight'];

            }
        }
        else
        {
            var name = $(".product-name[itemprop=name]").text();
            if(!name){
                name = $('.product-title[itemprop="name"]').text();
            }

            if(name.length < 1)
            {
                name = $('.product-main .product-title .product-title-text').text().trim();
            }

            var images = [];
            var imagesNew = [];
            var pImg = $(".ui-image-viewer-thumb-wrap").find("img").prop("src");
            var weight = '';
            var desc = [];
            $('.product-desc .ui-box.pnl-packaging-main .ui-box-body').find('.packaging-des').each(function () {
                desc.push($(this).text());
            });
            if(weight){
                weight = desc[1].replace('kg','');
                weight = weight.split(' ')[0];
            }else{
            }
            if($('.sku-property-list .sku-property-item img').length){
                $('.sku-property-list .sku-property-item img').each(function () {
                    images.push({
                        src : $(this).attr('src').replace(".jpg_50x50", "").replace(".png_50x50", "").replace(".jpeg_50x50", "")
                    });
                })
            }
            if($("#j-image-thumb-list>li>span.img-thumb-item>img").length>0){
                $("#j-image-thumb-list>li>span.img-thumb-item>img").each(function() {
                    var img = $(this).attr("src");
                    img = img.replace(".jpg_50x50", "").replace(".png_50x50", "").replace(".jpeg_50x50", "")
                    imagesNew.push({
                        src : img
                    });
                });
            }else if($('.images-view-list li img').length){
                $('.images-view-list li img').each(function() {
                    var img = $(this).attr("src");
                    var src = img.replace(".jpg_50x50", "").replace(".png_50x50", "").replace(".jpeg_50x50", "")
                    imagesNew.push({
                        src : src
                    });
                });
            } 
            else if($("head").text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
            {
                $("head script").each(
                    function()
                    {
                        if($(this).text().indexOf("window._dida_config_._init_data_= { data: ") > -1)
                        {
                            let start_pos = $(this).text().indexOf("window._dida_config_._init_data_= { data: ")+42;
                            let end_pos = $(this).text().length;
                            let json_string = $(this).text().substring(start_pos,end_pos).trim();
                            json_string = json_string.substring(0,json_string.length-1);
                            
                            let json_obj = JSON.parse(json_string);

                            if(typeof(json_obj.data) !== "undefined")
                            {
                                $.each(json_obj.data,
                                    function(index,element)
                                    {
                                        if(index.indexOf("imageView_") > -1)
                                        {
                                            if(typeof(element.fields)!== "undefined")
                                            {
                                                if(typeof(element.fields.imageList)!== "undefined")
                                                {
                                                    $.each(element.fields.imageList,
                                                        function(image_index, image_element)
                                                        {
                                                            let src = image_element.replace(".jpg_640x640", "").replace(".png_640x640", "").replace(".jpeg_640x640", "").replace(".jpg_50x50", "").replace(".png_50x50", "").replace(".jpeg_50x50", "");
                                                            imagesNew.push({
                                                                src : src
                                                            });
                                                        }
                                                    );
                                                }
                                            }
                                        }

                                        if(index.indexOf("titleBanner_") > -1)
                                        {
                                            if(typeof(element.fields)!== "undefined")
                                            {
                                                if(typeof(element.fields.subject)!== "undefined")
                                                {
                                                    name = element.fields.subject;
                                                }
                                            }
                                        }
                                    }
                                );
                            }
                        }
                    }
                );
            }
            else
            {
                if(typeof(pImg) !== "undefined")
                {
                    pImg = pImg.replace(".jpg_50x50", "").replace(".png_50x50", "").replace(".jpeg_50x50", "")
                    imagesNew.push({
                        src : pImg
                    });
                }
            }
            if(!images.length || images.length == 1){
                images = imagesNew
            }
        }

        if (name) {
            product = {
                product : {
                    weight:weight,
                    title : name,
                    images : images,
                    variants : [],
                    product_type : "",
                    tags : "",
                    published : false
                }
            };

            var store_platform = store_platform;
            var store_plan = store_plan;
            $.get(chrome.runtime.getURL('/views/gui.html'), function(data)
            {
                $("body").append(data);
                init_gui(store_plan);
                importifyGuiFiledsDisplay(store_platform);
                if(store_platform == "4")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow .hide_wix").hide();
                    $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                }
                else if(store_platform == "1")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                    $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;")
                }
                else if(store_platform == "2")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow .hide_wix").hide();
                    $("#shadow #typeIn").parent().show();
                    $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                    $("#shadow #weightIn").parent().attr("style","width: 48%!important;float: left; padding-right: 0px")
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                }
                else if(store_platform == "3")
                {
                    $("#shadow #cap").hide();
                    $("#shadow #cap").parent().css("justify-content","left");
                    $("#shadow #cap").parent().css("padding-left","0px");
                    $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                    $("#shadow #compare-price-rule-row").hide();
                    $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                    $("#shadow #price-cent").prev().css("margin-left", "4px");
                    $("#shadow #costInShop").parent().css("padding-right", "5px");
                    $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;")
                }

                if(store_platform != "4")
                {
                    $("#shadow .video-tab").attr("style","");

                    if(store_plan == "0")
                    {

                        $('#videos').css('opacity', 0)
                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                    }
                    generateAliexpressVideoList();
                }
                var div ='';
               var main_image_select = "";
                $.each(images,function(i,v){
                    if(!$('link[href="'+v.src+'"]').length)
                    {
                        div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  checked="checked" class="'+i+'"></label></div>';
                        main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
                    }
                });
                try {
                    $('#importify_images').append(div);
                    //$('#importify_images').append('<div style="width: 100%; margin-top: 20px;"><button id="add-description-images-importify" class="btn importify-button-design">Load extra images</button></div>')
                }catch (e) {

                }

                $('#shadow #select-main-img .modal-body').html(main_image_select);
                if(images.length > 0)
                {
                    $("#shadow .mainImg img").attr("src",images[0].src);
                    $("#main_image_path").val(images[0].src);
                }
                imagesChecked(images, product);
                $('#review_check').show();

                $("#shadow #description").trumbowyg({btns: [
                    ['viewHTML'],
                    ['formatting'],
                    ['strong', 'em'],
                    ['superscript', 'subscript'],
                    ['link'],
                    ['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'],
                    ['unorderedList', 'orderedList'],
                    ['horizontalRule'],
                    ['removeformat'],
                    ['fullscreen']
                ],
                "svgPath":chrome.runtime.getURL('libs/editor/ui/icons.svg')});

                // New Code to Get The Content of The description
                if($("#product-detail .detail-tab-bar").length > 0)
                {
                    localStorage.removeItem('importify_aliexpress_overiew');
                    $('html, body').animate({scrollTop:$("#product-detail .detail-tab-bar")[0].offsetTop}, 1000);
                    $('#product-detail .detail-tab-bar ul li[ae_button_type="tab_prodetail"]').click();
                    setTimeout(
                        function()
                        {
                            getAliexpressOverview();

                            setTimeout(
                                function()
                                {
                                    gui_aliexpress(product, imagesNew);
                                },
                                2000
                            );
                        },
                        1500
                    );
                }
                else
                {
                    setTimeout(
                    function()
                    {
                        gui_aliexpress(product, imagesNew);
                    },
                    2000
                    );
                }
            });
        }
    }
}