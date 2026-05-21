/**
 * Override Product — Card-based product selection UI
 * Replaces the old DataTable-based approach with a modern search panel.
 */

var addProductContainer = false;
var _selectedProductId = '';
var _selectedProductHandle = '';
var _overrideStorePlatform = '';

/* ── Helpers ────────────────────────────────────────────────── */

function escHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str || ''));
    return div.innerHTML;
}

function escAttr(str) {
    return escHtml(str).replace(/"/g, '&quot;');
}

function buildSearchInput() {
    return '<form class="override-search-form">' +
        '<div class="override-search-wrapper">' +
            '<svg class="override-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
            '<input type="text" id="override-search-input" placeholder="Search products...">' +
            '<button type="button" class="override-search-clear">&times;</button>' +
        '</div>' +
    '</form>';
}

function buildActionButtons() {
    return '<div class="override-panel-actions">' +
        '<button type="button" class="override-btn-cancel">' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg> Back to Edit' +
        '</button>' +
        '<button type="button" class="override-btn-confirm" disabled>' +
            '<span style="font-size:14px">↻</span> Override Product' +
        '</button>' +
    '</div>';
}

function buildPanelHeader(text) {
    return '<div class="override-panel-header">' +
        '<span class="override-panel-header-icon">↻</span> ' + text +
    '</div>';
}

/* ── Shared helpers ─────────────────────────────────────────── */

/** Reliably find the main import/override button regardless of state */
function _getMainButton() {
    var $btn = $('#shadow #addBtnSec');
    if (!$btn.length) $btn = $('#shadow .product-button');
    if (!$btn.length) $btn = $('#shadow #leftButtonImportify button');
    return $btn;
}

/** Guard against startOverrideFlow being called multiple times (SPA handler stacking) */
var _overrideFlowInProgress = false;

/** Shared reset — restores editing UI from override panel */
function _resetOverrideUI(buttonText) {
    _overrideFlowInProgress = false;
    clearTimeout(window._overrideLoadTimeout);
    productId = '';
    _selectedProductId = '';
    _selectedProductHandle = '';
    window._importifyBestMatch = null;
    $('#shadow #override-product').html('').hide();
    $('#shadow').removeClass('override-mode');

    var $btn = _getMainButton();
    if ($btn.length) {
        $btn.text(buttonText);
        $btn.attr('id', 'addBtnSec');
        $btn.prop('disabled', false);
        $btn.removeClass('product-button');
    }
    if (addProductContainer) {
        $('#addType').html(addProductContainer);
    }
}

/** Build HTML for a single product card (used by createProductCardsHtml and Load More) */
function buildSingleCardHtml(product, userStoreName, bestMatch) {
    var title = product.title || product.name || 'Untitled';
    var id = product.id;

    var link = '';
    if (product.hasOwnProperty('store_platform')) {
        link = product.handle || '';
    } else if (product.hasOwnProperty('store_platform_woo')) {
        link = product.permalink || '';
    } else {
        link = 'https://' + userStoreName + '/products/' + (product.handle || '');
    }

    var imgSrc = '';
    if (product.image && product.image.src) {
        imgSrc = product.image.src;
    } else if (product.images && product.images.length && product.images[0].src) {
        imgSrc = product.images[0].src;
    }

    var isBestMatch = bestMatch && (String(id) === String(bestMatch.productId));
    var itemClass = 'override-result-item' + (isBestMatch ? ' override-result-best-match override-result-selected' : '');

    var html = '<div class="' + itemClass + '" data-product-id="' + id + '" data-product-handle="' + escAttr(link) + '">';

    html += '<div class="override-result-thumb">';
    if (imgSrc) {
        html += '<img src="' + escAttr(imgSrc) + '" alt="" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">';
        html += '<span class="override-thumb-placeholder" style="display:none">📦</span>';
    } else {
        html += '<span class="override-thumb-placeholder">📦</span>';
    }
    html += '</div>';

    html += '<div class="override-result-info">';
    html += '<h4 class="override-result-title">' + escHtml(title) + '</h4>';
    if (isBestMatch) {
        html += '<p class="override-result-meta override-best-match-label">Best Match</p>';
    } else {
        var subtitle = (product.handle || product.permalink || '').replace(/^https?:\/\//, '');
        if (subtitle.length > 40) subtitle = subtitle.substring(0, 40) + '…';
        html += '<p class="override-result-meta">' + escHtml(subtitle) + '</p>';
    }
    html += '</div>';

    var btnClass = 'override-result-select-btn' + (isBestMatch ? ' override-select-active' : '');
    html += '<button type="button" class="' + btnClass + '">Select</button>';

    html += '</div>';
    return html;
}

/* ── Card HTML builder (replaces createTableHtml) ───────────── */

function createProductCardsHtml(products, userStoreName, store_platform) {
    var nextPage = false;
    var importify_last_item_id = false;

    try {
        nextPage = products.nextPage;
        importify_last_item_id = products.last_item_id;
        delete products.nextPage;
        delete products.last_item_id;
    } catch (e) {
        products = [];
    }

    if (store_platform == "4") {
        // Wix — no special array handling
    } else if (store_platform == "1") {
        products = (products && products.wooProducts) ? products.wooProducts : [];
    }

    var count = 0;
    var bestMatch = window._importifyBestMatch || null;

    var html = '<div class="override-results-container">';
    html += '<div class="override-results-header"><span>SEARCH RESULTS</span></div>';
    html += '<div class="override-results-list custom-scrollbar">';

    if (!products || (Array.isArray(products) && products.length === 0)) {
        html += '<div class="override-results-empty">No products found</div>';
    } else {
        $.each(products, function (key, product) {
            count++;
            html += buildSingleCardHtml(product, userStoreName, bestMatch);
        });
    }

    html += '</div>'; // close results-list

    // Footer
    html += '<div class="override-results-footer">';
    html += '<span>' + count + ' results found</span>';
    if (nextPage) {
        html += '<button type="button" class="override-load-more-btn" data-next-page="' + nextPage + '"';
        if (importify_last_item_id) html += ' data-last-item-id="' + importify_last_item_id + '"';
        html += '>VIEW ALL</button>';
    }
    html += '</div>';
    html += '</div>'; // close results-container

    return html;
}

/* ── Core override toggle logic (shared by both checkboxes) ──── */

function handleOverrideToggle(isChecked) {
    // Keep both checkboxes in sync
    var main = document.getElementById('override_check');
    var tb = document.getElementById('override_check_tabbar');
    if (main) main.checked = isChecked;
    if (tb) tb.checked = isChecked;

    if (!addProductContainer) {
        addProductContainer = $('#addType').html();
    }

    if (isChecked) {
        _getMainButton().text('Override');
    } else {
        _resetOverrideUI('Add to your Store');
    }
}

/* ── Toggle event handlers — both call the shared function ──── */

$('body').on('click', '#shadow #override_check', function () {
    handleOverrideToggle(this.checked);
});

$('body').on('change', '#shadow #override_check_tabbar', function () {
    handleOverrideToggle(this.checked);
});

/* ── Start override flow — called when user clicks the Override button ── */

function startOverrideFlow() {
    if (_overrideFlowInProgress) return;
    _overrideFlowInProgress = true;

    if (!addProductContainer) {
        addProductContainer = $('#addType').html();
    }

    // Show loading state on the button — keep editing UI visible
    var $btn = _getMainButton();
    $btn.addClass('product-button');
    $btn.html('<span class="override-btn-spinner"></span> Loading…');
    $btn.prop('disabled', true);

    // Timeout fallback if API doesn't respond within 15s
    window._overrideLoadTimeout = setTimeout(function () {
        if (_overrideFlowInProgress && !$('#shadow').hasClass('override-mode')) {
            _overrideFlowInProgress = false;
            var $b = _getMainButton();
            $b.text('Override');
            $b.prop('disabled', false);
            $b.removeClass('product-button');
        }
    }, 15000);

    getOverride('');
}

/* ── Select product card ────────────────────────────────────── */

$('body').on('click', '#shadow .override-result-select-btn', function (e) {
    e.preventDefault();
    e.stopPropagation();
    var $item = $(this).closest('.override-result-item');

    // Deselect all, select this one
    $('#shadow .override-result-item').removeClass('override-result-selected');
    $('#shadow .override-result-select-btn').removeClass('override-select-active');
    $item.addClass('override-result-selected');
    $(this).addClass('override-select-active');

    // Store selection
    _selectedProductId = $item.attr('data-product-id');
    _selectedProductHandle = $item.attr('data-product-handle');

    // Enable confirm button
    $('#shadow .override-btn-confirm').prop('disabled', false);
});

/* ── Build settings panel HTML ──────────────────────────────── */

function buildSettingsPanel(productShopify) {
    // Product image
    var imgSrc = '';
    if (productShopify.image && productShopify.image.src) {
        imgSrc = productShopify.image.src;
    } else if (productShopify.images && productShopify.images.length && productShopify.images[0].src) {
        imgSrc = productShopify.images[0].src;
    }

    // Product SKU
    var sku = '';
    if (productShopify.variants && productShopify.variants.length > 0) {
        var firstVar = productShopify.variants[0];
        sku = firstVar.sku || (firstVar.variant && firstVar.variant.sku) || '';
    }

    // "View in store" link
    var storeLink = _selectedProductHandle || '';

    // Same container as Step 1
    var html = '<div class="override-search-panel">';

    // Two-column layout
    html += '<div class="override-settings-layout">';

    // ── LEFT COLUMN: Product info ──
    html += '<div class="override-settings-left">';

    // Product image at top
    html += '<div class="override-settings-product-image">';
    if (imgSrc) {
        html += '<img src="' + escAttr(imgSrc) + '" alt="" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">';
        html += '<span class="override-settings-img-placeholder" style="display:none">📦</span>';
    } else {
        html += '<span class="override-settings-img-placeholder">📦</span>';
    }
    html += '</div>';

    // Product details
    html += '<h4 class="override-settings-product-name">' + escHtml(productShopify.title || 'Untitled') + '</h4>';
    if (sku) {
        html += '<p class="override-settings-product-sku">SKU: ' + escHtml(sku) + '</p>';
    }
    if (storeLink) {
        html += '<a class="override-settings-product-link" href="' + escAttr(storeLink) + '" target="_blank">';
        html += 'View in store <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
        html += '</a>';
    }

    html += '</div>'; // close left

    // ── RIGHT COLUMN: Warning + data list ──
    html += '<div class="override-settings-right">';

    html += '<div class="override-settings-heading">You\'re About to Replace This Product</div>';

    // Warning message
    html += '<p class="override-settings-warning">This product will be fully overwritten. Your existing product URL will remain unchanged.</p>';

    // Data list — card-style items with icons
    html += '<div class="override-settings-grid">';

    html += '<div class="override-settings-item">';
    html += '<svg class="override-settings-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="0.5" fill="currentColor"/></svg>';
    html += '<span class="override-settings-text">Title and Description</span>';
    html += '</div>';

    html += '<div class="override-settings-item">';
    html += '<svg class="override-settings-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="6" y1="14" x2="10" y2="14"/></svg>';
    html += '<span class="override-settings-text">Variants and Price</span>';
    html += '</div>';

    html += '<div class="override-settings-item">';
    html += '<svg class="override-settings-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>';
    html += '<span class="override-settings-text">Product Images</span>';
    html += '</div>';

    html += '<div class="override-settings-item">';
    html += '<svg class="override-settings-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><circle cx="7" cy="7" r="1" fill="currentColor"/></svg>';
    html += '<span class="override-settings-text">Tags, Type and Collection</span>';
    html += '</div>';

    html += '<div class="override-settings-item">';
    html += '<svg class="override-settings-item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>';
    html += '<span class="override-settings-text">SKU and Barcode</span>';
    html += '</div>';

    html += '</div>'; // close grid

    // "Cannot be undone" warning
    html += '<p class="override-settings-undone">This action cannot be undone.</p>';

    // Submit button
    html += '<button type="button" class="override-settings-submit">';
    html += '<span style="font-size:16px">↻</span> Yes, Replace This Product';
    html += '</button>';

    html += '</div>'; // close right

    html += '</div>'; // close layout

    // Footer — back button
    html += '<div class="override-settings-footer">';
    html += '<button type="button" class="override-settings-back">';
    html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>';
    html += ' Back to Product Selection';
    html += '</button>';
    html += '</div>';

    html += '</div>'; // close search-panel

    return html;
}

/* ── Confirm override (fetches product data, shows settings panel) ─ */

$('body').on('click', '#shadow .override-btn-confirm', function () {
    if (!_selectedProductId) return;

    // Ensure supplier data is saved
    if ($.isEmptyObject(productDataSupplier)) {
        addProductDataSupplier();
    }

    // Set globals
    productId = _selectedProductId;
    productHandle = _selectedProductHandle;

    // Show loading
    if (!$('#shadow .loading').length) {
        $('#shadow').prepend('<div class="loading" style="display: none"></div>');
    }
    $('#shadow .loading').fadeIn();

    // Show mini loader on the confirm button
    var $btn = $(this);
    $btn.prop('disabled', true).html('<span class="importify-loader" style="transform:scale(0.4);margin:-8px 0"><div class="dot"></div><div class="dot"></div><div class="dot"></div></span>');

    chrome.storage.sync.get('token', function (tokenData) {
        $.get('https://app.importify.net/dashboard/import-product/product?token=' + tokenData.token + '&productId=' + productId, function (data) {
            var productShopify;
            try { productShopify = JSON.parse(data); } catch (e) { productShopify = null; }

            if (productShopify && !$.isEmptyObject(productShopify)) {
                if (typeof(productShopify.store_platform) !== "undefined") {
                    if (productShopify.store_platform == "wix") {
                        var firstVariant = (productShopify.variants && productShopify.variants.length > 0) ? productShopify.variants[0] : null;
                        productDataShopify = {
                            body_html: productShopify.body_html,
                            title: productShopify.title,
                            tags: productShopify.tags,
                            vendor: productShopify.vendor,
                            variants: productShopify.variants,
                            options: productShopify.options || [],
                            compare_price: 0,
                            weight: (firstVariant && firstVariant.variant) ? firstVariant.variant.weight : 0,
                            price: (firstVariant && firstVariant.variant && firstVariant.variant.priceData) ? firstVariant.variant.priceData.price : 0,
                            product_type: productShopify.product_type,
                            images: productShopify.images,
                        };
                    }
                    else if (productShopify.store_platform == "woocomerce") {
                        if (productShopify.weight == "") {
                            productShopify.weight = 0;
                        }
                        productDataShopify = {
                            body_html: productShopify.body_html,
                            title: productShopify.title,
                            tags: productShopify.tags,
                            vendor: productShopify.vendor,
                            variants: productShopify.variants,
                            options: productShopify.options || [],
                            compare_price: productShopify.price + 1,
                            weight: productShopify.weight,
                            price: productShopify.price,
                            product_type: productShopify.product_type,
                            images: productShopify.images,
                        };
                        if (productShopify.variants.length > 0) {
                            if (productShopify.variants[0].weight == "") {
                                productShopify.variants[0].weight = 0;
                            }
                            productDataShopify.compare_price = productShopify.variants[0].regular_price;
                            productDataShopify.price = productShopify.variants[0].price;
                            productDataShopify.weight = productShopify.variants[0].weight;
                        }
                    }
                }
                else {
                    var firstVar = (productShopify.variants && productShopify.variants.length > 0) ? productShopify.variants[0] : {};
                    productDataShopify = {
                        body_html: productShopify.body_html,
                        title: productShopify.title,
                        tags: productShopify.tags,
                        vendor: productShopify.vendor,
                        variants: productShopify.variants,
                        options: productShopify.options || [],
                        compare_price: firstVar.compare_at_price || 0,
                        weight: firstVar.weight || 0,
                        price: firstVar.price || 0,
                        product_type: productShopify.product_type,
                        images: productShopify.images,
                    };
                }

                // Show settings panel (stay in override-mode)
                $('#shadow .loading').fadeOut();
                var settingsHtml = buildSettingsPanel(productShopify);
                $('#shadow #override-product').html(settingsHtml);

            } else {
                // Failed to load product data
                $('#shadow .loading').fadeOut();
                $btn.prop('disabled', false).html('<span style="font-size:14px">↻</span> Override Product');
            }
        }).fail(function() {
            $('#shadow .loading').fadeOut();
            $btn.prop('disabled', false).html('<span style="font-size:14px">↻</span> Override Product');
        });
    });
});

/* ── Override Existing Product — submit with user edits ─────── *
 *
 * Overrides ALL fields on the existing store product with supplier data,
 * INCLUDING any user edits made before toggling override:
 *   - Price markup (percentage, fixed, compare price, cent)
 *   - Image selections (unchecked images filtered out)
 *   - Variant name/value edits
 *   - SKU/barcode edits
 *   - Variant include/exclude
 */

$('body').on('click', '#shadow .override-settings-submit', function () {
    var $btn = $(this);

    try {

    // Show loading state on button
    $btn.prop('disabled', true).html(
        '<span class="importify-loader" style="transform:scale(0.4);margin:-8px 0">' +
        '<div class="dot"></div><div class="dot"></div><div class="dot"></div></span>'
    );

    // Supplier data — deep-copy to avoid mutating originals, read fresh form values
    var supplier = $.extend(true, {}, product.product || {});
    supplier.title = $('#shadow #nameAll').val() || supplier.title || '';
    supplier.body_html = $('#shadow #description').val() || supplier.body_html || '';
    supplier.tags = $('#shadow #tagIn').val() || supplier.tags || '';
    supplier.vendor = $('#shadow #vendorIn').val() || supplier.vendor || '';
    supplier.product_type = $('#shadow #typeIn').val() || supplier.product_type || '';
    supplier.weight = $('#shadow #weightIn').val() || supplier.weight || 0;

    // ── IMAGE FILTERING — remove unchecked images ──
    var notCheckedImages = getNotCheckedImages();
    if (!$('#multipleRadio').prop('checked') && supplier.images) {
        supplier.images = supplier.images.filter(function (img) {
            return !(img && img.src && notCheckedImages.indexOf(img.src) !== -1);
        });
    }

    // ── VARIANT NAME/VALUE EDITS — read from form inputs ──
    $('.change_variant_value').each(function() {
        $(this).attr('value', this.value);
    });

    var changed_variants = {};
    if (!$('#multipleRadio').prop('checked')) {
        for (var vi in supplier.variants) {
            var tr = $('.include_variant_' + vi).closest('tr');
            var title_arr = [];
            tr.find('.change_variant_value').each(function (key) {
                var newval = $(this).val();
                if (typeof(supplier.variants[vi]) !== "undefined") {
                    supplier.variants[vi]['option' + (parseInt(key) + 1)] = newval;
                    title_arr.push(newval);
                }
            });
            if (title_arr.length) {
                supplier.variants[vi]['title'] = title_arr.join(' | ');
            }
        }
        // Option name edits (e.g. "Color" → "Colour")
        if (typeof(maping_variant_names) !== "undefined" && maping_variant_names.length) {
            $.each(maping_variant_names, function (i, v) {
                if (typeof(v) !== "undefined" && typeof(v["id"]) !== "undefined") {
                    supplier.options[v["id"] - 1] = {'name': v["value"]};
                }
            });
        }
        // Changed variant values for backend mapping
        if (typeof(maping_variant_values) !== "undefined") {
            for (var opt in maping_variant_values) {
                changed_variants[opt] = [];
                for (var mvKey in maping_variant_values[opt]) {
                    changed_variants[opt].push({"name": mvKey, "value": maping_variant_values[opt][mvKey]});
                }
            }
        }
    }

    // ── VARIANT INCLUDE/EXCLUDE — filter unchecked variants ──
    if ($('#var_price input.include_variant').length > 0) {
        if (!$('input.include_variant').is(':checked')) {
            supplier.options = '';
        } else {
            supplier.variants = $.grep(supplier.variants, function (el, idx) {
                return $('input.include_variant_' + idx).is(':checked');
            });
        }
    }

    // ── VARIANT PRICING — apply price markup to variant prices ──
    importifyOldPriceInputElmValue = $('#oldPriceInputElm').val();
    if ($('#price_switch:checked').length == 0 && supplier.variants && supplier.variants.length) {
        $.each(supplier.variants, function (i, v) {
            if (typeof(v) !== "undefined" && v.price) {
                v.compare_at_price = importifyChangeCompareAtPrice(v.price);
                v.price = importifyChangePrice(v.price);
            }
        });
    }

    // ── SKU/BARCODE — read from form inputs ──
    if ($('#switch').is(':checked')) {
        $.each(supplier.variants, function (i, v) {
            if ($('input.sku_' + i).length && $('input.sku_' + i).val().length > 0) {
                v.sku = $('input.sku_' + i).val();
            }
            if ($('input.barcode_' + i).length && $('input.barcode_' + i).val().length > 0) {
                v.barcode = $('input.barcode_' + i).val();
            }
        });
    } else {
        $.each(supplier.variants, function (i, v) {
            if ($('#sku_global').length && $('#sku_global').val() && $('#sku_global').val().length > 0) {
                v.sku = $('#sku_global').val();
            }
            if ($('#barcode_global').length && $('#barcode_global').val() && $('#barcode_global').val().length > 0) {
                v.barcode = $('#barcode_global').val();
            }
        });
    }

    // ── PRICE MARKUP FIELDS — read user's pricing settings ──
    if (typeof(priceInputElmUpdate) !== "undefined" && priceInputElmUpdate) {
        supplier.fixed_price = $('#shadow .fixed_price').val() || 0;
        supplier.pricePercentage = $('#shadow .price-percentage').val() || 0;
    } else {
        supplier.fixed_price = 0;
        supplier.pricePercentage = 0;
    }
    if (typeof(oldPriceInputElmUpdate) !== "undefined" && oldPriceInputElmUpdate) {
        supplier.fixed_cp = $('#shadow .fixed_cp').val() || 0;
        supplier.cp = $('#shadow .compare-price').val() || 0;
        supplier.amountMarkupPrice = $('#shadow .amountMarkupPrice').val() || 0;
        supplier.fixedAmountMarkupPrice = $('#shadow .amountMarkupCp').val() || 0;
    } else {
        supplier.fixed_cp = 0;
        supplier.cp = 0;
        supplier.amountMarkupPrice = 0;
        supplier.fixedAmountMarkupPrice = 0;
    }
    supplier.markup_type_price = $('#shadow #markupType_price').val() || '0';
    supplier.markupType_cp = $('#shadow #compare_price_enabled').prop('checked') ? ($('#shadow #markupType_cp').val() || '1') : '0';
    supplier.cent = ($('#shadow #price-cent').val() == 'off') ? '' : ($('#shadow #price-cent').val() || '');

    // ── COMPARE PRICE CLEANUP ──
    if (!$('#shadow #compare_price_enabled').prop('checked')) {
        $.each(supplier.variants, function (i, v) {
            if (typeof(v) !== "undefined") {
                delete v.compare_at_price;
            }
        });
    }

    // Build the product — full override with all user edits applied
    var merged = {
        title:        supplier.title,
        body_html:    supplier.body_html,
        variants:     supplier.variants || [],
        options:      supplier.options || [],
        tags:         supplier.tags,
        product_type: supplier.product_type,
        vendor:       supplier.vendor,
        weight:       supplier.weight,
        images:       supplier.images || [],
        published:    true,
        fixed_price:            supplier.fixed_price,
        pricePercentage:        supplier.pricePercentage,
        fixed_cp:               supplier.fixed_cp,
        cp:                     supplier.cp,
        amountMarkupPrice:      supplier.amountMarkupPrice,
        fixedAmountMarkupPrice: supplier.fixedAmountMarkupPrice,
        markup_type_price:      supplier.markup_type_price,
        markupType_cp:          supplier.markupType_cp,
        cent:                   supplier.cent
    };

    // ── KEEP IMAGES — merge store product images if checked ──
    var keep_images = $('#keep_images').length && $('#keep_images').prop('checked') == true;
    if (keep_images && productDataShopify && productDataShopify.images) {
        merged.images = merged.images.concat(productDataShopify.images);
    }

    // ── OPTIONS CLEANUP ──
    if (merged.options && merged.options.length) {
        var cleanOptions = [];
        $.each(merged.options, function (key, val) {
            if (val && val.name && val.name.indexOf('/') > -1) {
                cleanOptions.push({name: val.name.replace(/\s/g, '')});
            } else {
                cleanOptions.push(val);
            }
        });
        merged.options = cleanOptions;
    }

    // Ensure image srcs are HTTPS
    for (var ii = 0; ii < merged.images.length; ii++) {
        if (merged.images[ii] && merged.images[ii].src) {
            merged.images[ii].src = merged.images[ii].src.replace('http:/', 'https:/');
            if (merged.images[ii].src[0] === '/') {
                merged.images[ii].src = 'https:' + merged.images[ii].src;
            }
        }
    }

    // Ensure title is max 255 chars (Shopify limit)
    if (merged.title && merged.title.length > 255) {
        merged.title = merged.title.substr(0, 255);
    }

    // Add metadata fields that background.js and the backend expect
    var source = window.location.hostname.split('.');
    source = source[source.length - 2] || '';
    merged.metafields = [{ key: "Source", value: source.trim(), type: "string", namespace: "global" }];
    merged.price_markup = 0;
    merged.collection = supplier.collection || '';
    merged.sku = (merged.variants && merged.variants.length > 0 && merged.variants[0].sku) ? merged.variants[0].sku : '';
    merged.supplier = supplier.supplier || source.trim() || '';
    merged.shop_id = supplier.shop_id || '';

    // Build the final product envelope (same structure as normal addProduct flow)
    var finalProduct = {
        product: merged,
        shopify_product_id: productId
    };

    // Copy over extra top-level fields from the original product object
    if (product.product_source) finalProduct.product_source = product.product_source;
    if (product.aliObjData) finalProduct.aliObjData = product.aliObjData;

    console.log('[Importify Override] Sending override with user edits for product:', productId);

    // Hide the GUI and show the loader (pass 'override' so progress card says "Updating")
    $("#addBtnCon, #shadow").hide();
    importifyImportInProgress = true;
    createMenu('loader', 'override');

    // Send to backend with user's image/variant selections
    chrome.runtime.sendMessage({
        command: "addProduct",
        data: finalProduct,
        map: {},
        image_dropdown_chosed: (typeof(image_dropdown_chosed) !== "undefined") ? image_dropdown_chosed : [],
        maping_variants: changed_variants,
        link: location.href,
        keep_images: keep_images
    }, function (response) {
        // Guard against undefined response (background error / service worker died)
        if (chrome.runtime.lastError) {
            console.error('[Importify Override] runtime error:', chrome.runtime.lastError.message);
            importifyProgressController.abort();
            $('.home-content').html(buildImportErrorHtml('Override failed: ' + (chrome.runtime.lastError.message || 'Extension error')));
            importifyImportInProgress = false;
            return;
        }
        if (!response) {
            console.error('[Importify Override] No response from background');
            importifyProgressController.abort();
            $('.home-content').html(buildImportErrorHtml('Override failed: no response from extension. Please reload and try again.'));
            importifyImportInProgress = false;
            return;
        }

        console.log('[Importify Override] Response:', JSON.stringify(response));

        if (response.status == "ok" || (typeof(response.id) !== "undefined" && response.id !== "")) {
            // Use setTimeout to give background.js time to write to chrome.storage.sync
            // (same pattern as the normal addProduct flow in functions.js line 1096)
            setTimeout(function () {
                chrome.storage.sync.get(['id', 'handle', 'store_platform', 'StoreUr', 'dest_type', 'store_token'], function (result) {
                    // Use response values as primary, storage as fallback
                    var respId = response.id || result.id || '';
                    var respHandle = response.handle || result.handle || '';
                    var store_url = result.StoreUr || localStorage.getItem('StoreUrl') || '';
                    var adminUrl = '';
                    var viewUrl = '';

                    if (result.dest_type == "wix") {
                        viewUrl = respHandle;
                    } else if (store_url && store_url.indexOf('https') < 0) {
                        // Shopify
                        adminUrl = 'https://' + store_url + '/admin/products/' + respId;
                        if (_selectedProductHandle && _selectedProductHandle.length) {
                            viewUrl = _selectedProductHandle;
                        } else {
                            viewUrl = 'https://' + store_url + '/products/' + respHandle;
                        }
                    } else {
                        // WooCommerce
                        adminUrl = store_url + '/wp-admin/post.php?post=' + respId + '&action=edit';
                        viewUrl = store_url + '/products/' + respHandle;
                    }

                    console.log('[Importify Override] Success! id:', respId, 'admin:', adminUrl, 'view:', viewUrl);

                    // Build success buttons
                    var _overrideBtns = [];
                    if (viewUrl) {
                        _overrideBtns.push({label: 'View', href: viewUrl, primary: true});
                    }
                    if (adminUrl) {
                        _overrideBtns.push({label: 'Edit', href: adminUrl});
                    }
                    _overrideBtns.push({label: 'Import List', href: 'https://app.importify.net/dashboard/products/index'});
                    _overrideBtns.push({label: 'Done', action: 'close'});

                    importifyProgressController.completeAll(function () {
                        $('.home-content').html(buildImportSuccessHtml({
                            title: 'Product Updated Successfully',
                            subtitle: 'The existing product has been updated with the new data.',
                            productData: product.product,
                            isOverride: true,
                            buttons: _overrideBtns
                        }));
                    });
                    importifyImportInProgress = false;
                });
            }, 200);
        } else {
            var errMsg = response.woo_error || response.message || 'Unable to override this product. Please try again.';
            console.error('[Importify Override] Backend error:', errMsg, response);
            importifyProgressController.abort();
            $('.home-content').html(buildImportErrorHtml(errMsg));
            importifyImportInProgress = false;
        }
    });

    } catch (err) {
        console.error('[Importify Override] Submit error:', err);
        importifyProgressController.abort();
        $('.home-content').html(buildImportErrorHtml('Override error: ' + (err.message || 'Unknown error')));
        importifyImportInProgress = false;
    }
});

/* ── Back to product selection button ─────────────────────────── */

$('body').on('click', '#shadow .override-settings-back', function () {
    getOverride('');
});

/* ── Cancel button (Back to Edit) ──────────────────────────── */

$('body').on('click', '#shadow .override-btn-cancel', function () {
    _resetOverrideUI('Override');
});

/* ── Search ─────────────────────────────────────────────────── */

$('body').on('submit', '#shadow .override-search-form', function (e) {
    e.preventDefault();
    var query = $('#shadow #override-search-input').val();
    if (!query || !query.trim().length) return;

    // Show loading in results area
    var $list = $('#shadow .override-results-list');
    $list.html('<div class="override-panel-loading"><div class="importify-loader"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div></div>');
    $('#shadow .override-results-footer span').text('Searching...');
    $('#shadow .override-load-more-btn').hide();

    chrome.storage.sync.get('token', function (data) {
        if (!data.token) return;
        chrome.runtime.sendMessage({
            command: "search_product",
            token: data.token,
            searchValue: query.trim()
        }, function (result) {
            if (!result || result.error) {
                $list.html('<div class="override-results-empty">Search failed. Please try again.</div>');
                $('#shadow .override-results-footer span').text('0 results found');
                return;
            }

            var store_platform = result.store_platform || '';
            var cardsHtml = createProductCardsHtml(result.products || [], result.store_name || '', store_platform);

            // Replace the results container content
            var $container = $('#shadow .override-results-container');
            $container.replaceWith(cardsHtml);

            // Reset selection
            _selectedProductId = '';
            _selectedProductHandle = '';
            $('#shadow .override-btn-confirm').prop('disabled', true);
        });
    });
});

$('body').on('click', '#shadow .override-search-clear', function () {
    $('#shadow #override-search-input').val('');
});

/* ── Load More (replaces DataTable pagination) ──────────────── */

$('body').on('click', '#shadow .override-load-more-btn', function () {
    var $btn = $(this);
    var nextPage = $btn.attr('data-next-page');
    var lastItemId = $btn.attr('data-last-item-id') || false;

    if (!nextPage || nextPage == '0') return;

    $btn.text('Loading...').prop('disabled', true);

    chrome.storage.sync.get('token', function (data) {
        chrome.runtime.sendMessage({
            command: "get-products-next",
            token: data.token,
            page: nextPage,
            last_item_id: lastItemId
        }, function (result) {
            if (!result || !result.products) {
                $btn.text('VIEW ALL').prop('disabled', false);
                return;
            }

            // Extract pagination from next page result
            var newNextPage = false;
            var newLastItemId = false;
            try {
                newNextPage = result.products.nextPage;
                newLastItemId = result.products.last_item_id;
                delete result.products.nextPage;
                delete result.products.last_item_id;
            } catch (e) {}

            var products = result.products;
            var storeName = result.store_name || '';

            // Handle WooCommerce
            if (products && products.wooProducts) {
                products = products.wooProducts;
            }

            // Build and append new cards
            var $list = $('#shadow .override-results-list');
            var currentCount = $list.find('.override-result-item').length;
            var newCount = 0;

            $.each(products, function (key, product) {
                newCount++;
                $list.append(buildSingleCardHtml(product, storeName, null));
            });

            // Update footer count
            var totalCount = currentCount + newCount;
            $('#shadow .override-results-footer span').text(totalCount + ' results found');

            // Update or remove Load More button
            if (newNextPage) {
                $btn.attr('data-next-page', newNextPage);
                if (newLastItemId) $btn.attr('data-last-item-id', newLastItemId);
                $btn.text('VIEW ALL').prop('disabled', false);
            } else {
                $btn.remove();
            }
        });
    });
});

/* ── getOverride — main product fetch + render ──────────────── */

function getOverride(productID) {
    productId = '';
    _selectedProductId = '';
    _selectedProductHandle = '';
    var productShow = true;

    if (productID !== undefined && productID.length) {
        productShow = false;
        productId = productID;
    }

    var productDiv = $('#shadow #override-product');
    if (!productDiv.length) return;

    chrome.storage.sync.get('token', function (tokenData) {
        chrome.runtime.sendMessage({
            command: "get-product-override",
            token: tokenData.token,
            productID: productID
        }, function (data) {
            clearTimeout(window._overrideLoadTimeout);
            _overrideFlowInProgress = false;

            if (data) {
                try { data = JSON.parse(data); } catch (e) { data = null; }
                if (!data || !data.products) {
                    // Switch to override-mode even on error so user sees the panel
                    $('#shadow').addClass('override-mode');
                    productDiv.html(
                        '<div class="override-search-panel">' +
                            '<div class="override-results-empty" style="padding:30px;text-align:center">Failed to load products</div>' +
                            buildSearchInput() +
                            buildActionButtons() +
                        '</div>'
                    );
                    if (productShow) productDiv.show();
                    return;
                }

                var store_platform = "";
                if (typeof(data.platform) !== "undefined") {
                    store_platform = data.platform;
                }
                _overrideStorePlatform = store_platform;

                var panelHtml = '<div class="override-search-panel">';
                panelHtml += buildPanelHeader('Select a product to override');
                panelHtml += createProductCardsHtml(data.products, data.store_name || '', store_platform);
                panelHtml += buildSearchInput();
                panelHtml += buildActionButtons();
                panelHtml += '</div>';

                // Content is ready — switch layout and show panel in one go
                productDiv.html(panelHtml);
                $('#shadow').addClass('override-mode');
                if (productShow) productDiv.show();

                // Disable main import button while in override mode
                var $mainBtn = _getMainButton();
                $mainBtn.text('Override Product');
                $mainBtn.prop('disabled', true);

                // If best match from auto-detect, pre-select it
                var bestMatch = window._importifyBestMatch;
                if (bestMatch && bestMatch.productId) {
                    _selectedProductId = String(bestMatch.productId);
                    _selectedProductHandle = 'https://' + (bestMatch.storeName || '') + '/products/' + (bestMatch.productHandle || '');
                    $('#shadow .override-btn-confirm').prop('disabled', false);
                    window._importifyBestMatch = null;
                }

                // If productID was provided (conectProductId flow), auto-select
                if (productID && productID.length) {
                    var $match = $('#shadow .override-result-item[data-product-id="' + productID + '"]');
                    if ($match.length) {
                        $match.addClass('override-result-selected');
                        $match.find('.override-result-select-btn').addClass('override-select-active');
                        _selectedProductId = productID;
                        _selectedProductHandle = $match.attr('data-product-handle') || '';
                        $('#shadow .override-btn-confirm').prop('disabled', false);
                    }
                }
            }
        });
    });
}
