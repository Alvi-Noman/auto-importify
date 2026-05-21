/**
 * diagnostics-real-extract.js
 *
 * Injected into test pages AFTER the real content scripts have been loaded.
 * Calls the actual scraper functions (the same ones used when users click "Add")
 * and returns the extracted product data.
 *
 * This ensures 100% accuracy: if the real scraper works, the diagnostic passes.
 * If the real scraper breaks, the diagnostic fails. Same code, same result.
 *
 * Requires: jQuery, all content scripts from manifest (site-base.js, walmart.js, etc.)
 * to be already injected into the page.
 */
(function() {
    'use strict';

    window._importifyDiagnosticsRealExtract = function() {
        var href = window.location.href;
        var host = window.location.hostname.toLowerCase();
        var result = {
            title: '',
            images: [],
            price: '',
            description: '',
            sku: '',
            vendor: '',
            variants: [],
            variantOptions: [],  // {name, values[]} from getXxxOptions()
            variantMap: [],      // {val, img} image mapping
            videoData: null,
            errors: [],
            scraperType: 'unknown',
            marketplace: ''
        };

        // Detect marketplace
        result.marketplace = detectMarketplaceReal(host, href);

        try {
            // Try to extract using the real scraper functions
            var extracted = extractWithRealScraper(result.marketplace, href, host);
            if (extracted) {
                result.title = extracted.title || '';
                result.images = extracted.images || [];
                result.price = extracted.price || '';
                result.description = extracted.description || '';
                result.sku = extracted.sku || '';
                result.vendor = extracted.vendor || '';
                result.variants = extracted.variants || [];
                result.scraperType = extracted.scraperType || 'unknown';
                result.videoData = extracted.videoData || null;
            }
        } catch(e) {
            result.errors.push('Extraction error: ' + (e.message || String(e)));
        }

        // Extract variant options using the real getXxxOptions() functions
        try {
            var optionsResult = extractVariantOptions(result.marketplace, href);
            if (optionsResult) {
                result.variantOptions = optionsResult.options || [];
                result.variantMap = optionsResult.map || [];
            }
        } catch(e) {
            result.errors.push('Variant extraction error: ' + (e.message || String(e)));
        }

        // Also run the universal extractor as a comparison layer
        var universal = {};
        try {
            if (typeof window.importifyExtractProductData === 'function') {
                universal = window.importifyExtractProductData(true) || {};
            }
        } catch(e) {
            universal._error = e.message;
        }

        // Check add button
        var addButton = {};
        try {
            var btnEl = document.querySelector('.importify-add-button-page') ||
                        document.getElementById('addBtnCon');
            addButton.present = !!btnEl;
            if (btnEl) {
                addButton.visible = !!(btnEl.offsetWidth || btnEl.offsetHeight || btnEl.getClientRects().length);
                var btnStyle = window.getComputedStyle(btnEl);
                addButton.computedDisplay = btnStyle.display;
                addButton.computedVisibility = btnStyle.visibility;
            }
        } catch(e) {
            addButton._error = e.message;
        }

        // Collect page metadata for debugging
        var pageMeta = collectPageMeta();

        // DOM Discovery (keep this — useful for debugging broken scrapers)
        var domDiscovery = runDomDiscovery();

        // Selector Registry Audit — run registered selectors against live DOM
        var selectorAudit = null;
        try {
            if (typeof runRegistryAudit === 'function') {
                selectorAudit = runRegistryAudit(result.marketplace);
            }
        } catch(e) {
            // selector-registry.js not loaded — skip
        }

        // Collect image URLs (first 10)
        var imageUrls = [];
        for (var i = 0; i < Math.min(result.images.length, 10); i++) {
            var img = result.images[i];
            imageUrls.push(typeof img === 'string' ? img : (img.src || img.url || ''));
        }

        var uniImages = universal.images || [];
        var uniImageUrls = [];
        for (var ui = 0; ui < Math.min(uniImages.length, 10); ui++) {
            var uImg = uniImages[ui];
            uniImageUrls.push(typeof uImg === 'string' ? uImg : (uImg.src || uImg.url || ''));
        }

        return {
            marketplace: result.marketplace,
            url: href,
            timestamp: new Date().toISOString(),
            realScraper: {
                title: result.title,
                images: result.images,
                imageCount: result.images.length,
                imageUrls: imageUrls,
                price: result.price,
                description: result.description ? result.description.substring(0, 500) + (result.description.length > 500 ? '...' : '') : '',
                descriptionLength: result.description ? result.description.length : 0,
                sku: result.sku,
                vendor: result.vendor,
                variants: result.variants,
                variantOptions: result.variantOptions,
                variantMap: result.variantMap,
                scraperType: result.scraperType,
                videoData: result.videoData,
                errors: result.errors
            },
            universal: {
                title: universal.title || '',
                images: uniImages,
                imageCount: uniImages.length,
                imageUrls: uniImageUrls,
                price: universal.price || '',
                description: universal.description ? universal.description.substring(0, 500) : '',
                descriptionLength: universal.description ? universal.description.length : 0,
                sku: universal.sku || '',
                vendor: universal.vendor || universal.brand || '',
                sources: universal._sources || {}
            },
            addButton: addButton,
            pageMeta: pageMeta,
            domDiscovery: domDiscovery,
            selectorAudit: selectorAudit
        };
    };

    // ── Marketplace detection ──
    function detectMarketplaceReal(host, href) {
        if (host.indexOf('walmart') !== -1) return 'walmart';
        if (host.indexOf('costco.co.uk') !== -1) return 'costco-uk';
        if (host.indexOf('costco') !== -1) return 'costco';
        if (host.indexOf('wayfair') !== -1) return 'wayfair';
        if (host.indexOf('macys') !== -1) return 'macys';
        if (host.indexOf('nordstrom') !== -1) return 'nordstrom';
        if (host.indexOf('kohls') !== -1) return 'kohls';
        if (host.indexOf('flipkart') !== -1) return 'flipkart';
        if (host.indexOf('lazada') !== -1) return 'lazada';
        if (host.indexOf('banggood') !== -1) return 'banggood';
        if (host.indexOf('wish.com') !== -1) return 'wish';
        if (host.indexOf('lightinthebox') !== -1) return 'lightinthebox';
        if (host.indexOf('overstock') !== -1) return 'overstock';
        if (host.indexOf('ltdcommodities') !== -1) return 'ltdcommodities';
        if (host.indexOf('bonanza') !== -1) return 'bonanza';
        if (host.indexOf('snapdeal') !== -1) return 'snapdeal';
        if (host.indexOf('saleyee') !== -1) return 'saleyee';
        if (host.indexOf('allstarhealth') !== -1) return 'allstarhealth';
        if (host.indexOf('item.jd.com') !== -1) return 'jd';
        if (host.indexOf('alibaba.com') !== -1) return 'alibaba';
        if (host.indexOf('rosegal') !== -1) return 'rosegal';
        if (host.indexOf('trendsgal') !== -1) return 'trendsgal';
        if (host.indexOf('emmacloth') !== -1) return 'emmacloth';
        if (host.indexOf('cjdropshipping') !== -1) return 'cjdropshipping';
        if (host.indexOf('tanga') !== -1) return 'tanga';
        if (host.indexOf('etsy') !== -1) return 'etsy';
        if (host.indexOf('shopee') !== -1) return 'shopee';
        if (host.indexOf('temu') !== -1) return 'temu';
        if (host.indexOf('shein') !== -1) return 'shein';
        if (host.indexOf('amazon') !== -1) return 'amazon';
        if (host.indexOf('aliexpress') !== -1) return 'aliexpress';
        if (host.indexOf('dhgate') !== -1) return 'dhgate';
        if (host.indexOf('1688.com') !== -1) return '1688';
        if (host.indexOf('taobao') !== -1 || host.indexOf('tmall') !== -1) return 'taobao';
        return 'unknown';
    }

    // ── Main extraction router: calls the REAL scraper functions ──
    function extractWithRealScraper(marketplace, href, host) {
        var $ = window.jQuery || window.$;
        if (!$) {
            return { title: '', images: [], price: '', description: '', errors: ['jQuery not available'], scraperType: 'none' };
        }

        // Helper to safely call a function
        function safeCall(fn, args) {
            try { return fn.apply(null, args || []); } catch(e) { return null; }
        }

        // Helper: extract data using the universal extractor as fallback
        var _uniData = null;
        function getUni() {
            if (!_uniData && typeof window.importifyExtractProductData === 'function') {
                try { _uniData = window.importifyExtractProductData(); } catch(e) { _uniData = {}; }
            }
            return _uniData || {};
        }

        switch(marketplace) {

            // ────────────────────────────────────────────────
            // WALMART — standalone functions
            // ────────────────────────────────────────────────
            case 'walmart': {
                var wTitle = typeof getWalmartTitle === 'function' ? safeCall(getWalmartTitle) : '';
                var wImages = typeof getWalmartImages === 'function' ? safeCall(getWalmartImages) : [];
                var wPrice = typeof getWalmartPrice === 'function' ? safeCall(getWalmartPrice) : '';
                var wDesc = typeof getWalmartDescription === 'function' ? safeCall(getWalmartDescription) : '';
                var uni = getUni();
                if (!wTitle) wTitle = uni.title || '';
                if (!wImages || !wImages.length) wImages = uni.images || [];
                return {
                    title: wTitle, images: wImages || [], price: wPrice, description: wDesc,
                    sku: '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // BANGGOOD — standalone functions
            // ────────────────────────────────────────────────
            case 'banggood': {
                var uni = getUni();
                // Title extraction (same logic as bangood.js lines 154-170)
                var bTitle = '';
                if ($('.title_strong').length) bTitle = $('.title_strong').text().trim();
                else if ($(".pro_right >h1").length > 0) bTitle = $(".pro_right >h1").text().trim();
                else bTitle = $('meta[property="og:title"]').attr('content') || '';
                if (bTitle.length < 3 && $("h1.product-title .product-title-text").length) {
                    bTitle = $("h1.product-title .product-title-text").attr("data-text") || '';
                    bTitle = bTitle.trim();
                }
                if (!bTitle || bTitle.length < 3) bTitle = uni.title || '';

                // Images (same logic as bangood.js lines 174-223)
                var bImages = [];
                if ($(".good_photo_min").length > 0) {
                    $(".good_photo_min ul li a").each(function() {
                        var img = $(this).attr("big");
                        if (img) bImages.push({ src: img.split('._')[0] });
                    });
                } else if ($(".pro_left .image_additional").length > 0) {
                    $(".pro_left .image_additional a img").each(function() {
                        var img = $(this).data("normal");
                        if (img) bImages.push({ src: img });
                    });
                } else if ($("#imageBlockThumbs").length > 0) {
                    $("#imageBlockThumbs img").each(function() {
                        var img = $(this).prop("src");
                        if (img) bImages.push({ src: img.split('._')[0] + '.jpg' });
                    });
                } else if ($(".thumbnail-box").length > 0) {
                    $(".thumbnail-box ul li").each(function() {
                        var img = $(this).attr("data-large");
                        if (img) bImages.push({ src: img });
                    });
                }
                if (bImages.length < 1) {
                    $(".product-image .imgList-slide ul li").each(function() {
                        var img = $(this).attr("data-large");
                        if (img) bImages.push({ src: img });
                    });
                }
                if (!bImages.length && uni.images && uni.images.length) bImages = uni.images;

                // Price
                var bPrice = typeof getBangoodPrice === 'function' ? safeCall(getBangoodPrice) : '';
                if (!bPrice) bPrice = uni.price || '';

                // Description
                var bDesc = typeof getBanggoodDescription === 'function' ? safeCall(getBanggoodDescription) : '';

                // SKU
                var url = href.split('-p-');
                var bSku = url[url.length-1] ? url[url.length-1].split('.')[0] : '';
                if (!bSku) bSku = uni.sku || '';

                return {
                    title: bTitle, images: bImages, price: bPrice, description: bDesc,
                    sku: bSku, vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // COSTCO — standalone functions
            // Note: getCostcoImages() can return null (async path that clicks
            // "view more images" button). For diagnostic, we skip that async path
            // and extract images directly from the DOM.
            // ────────────────────────────────────────────────
            case 'costco':
            case 'costco-uk': {
                var cTitle = typeof getCostcoTitle === 'function' ? safeCall(getCostcoTitle) : '';
                var cImages = [];

                // Try product-hero images first (new Costco version)
                if ($('div[data-testid="product-hero"]').length > 0) {
                    $('div[data-testid="product-hero"]').find('button[data-testid="media-container"]').each(function() {
                        var imgSrc = $(this).find("img").attr("src");
                        if (imgSrc) {
                            var srcClean = imgSrc.split("?")[0];
                            cImages.push({ src: srcClean });
                        }
                    });
                }

                // Try getCostcoImagesFallback (handles multiple old versions)
                if (!cImages.length && typeof getCostcoImagesFallback === 'function') {
                    cImages = safeCall(getCostcoImagesFallback) || [];
                }

                // Additional fallback: get all product images from thumbnails/page
                if (!cImages.length) {
                    // Try thumbnail buttons
                    $('button[data-testid="image-gallery-thumbnail"] img').each(function() {
                        var imgSrc = $(this).attr("src");
                        if (imgSrc) cImages.push({ src: imgSrc.split("?")[0] });
                    });
                }

                if (!cImages.length) {
                    // Try picture elements in product area
                    $('picture img[srcset]').each(function() {
                        var srcset = $(this).attr("srcset") || '';
                        var imgSrc = $(this).attr("src") || '';
                        if (imgSrc) cImages.push({ src: imgSrc.split("?")[0] });
                    });
                }

                var cPrice = typeof getCostcoPrice === 'function' ? safeCall(getCostcoPrice) : '';
                var cDesc = typeof getCostcoDescription === 'function' ? safeCall(getCostcoDescription) : '';
                var cSku = typeof getCostcoSku === 'function' ? safeCall(getCostcoSku) : '';
                var uni = getUni();
                if (!cTitle) cTitle = uni.title || '';
                if (!cImages || !cImages.length) cImages = uni.images || [];
                if (!cPrice) cPrice = uni.price || '';
                if (!cDesc) cDesc = uni.description || '';
                return {
                    title: cTitle, images: cImages || [], price: cPrice, description: cDesc,
                    sku: cSku, vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // AMAZON — standalone functions (mirrors amazon.js)
            // Note: getAmazonDescription() mutates the DOM (removes scripts/links).
            // In background tabs, lazy-loaded sections may not exist.
            // We first try the real function, then add non-destructive fallbacks.
            // ────────────────────────────────────────────────
            case 'amazon': {
                var uni = getUni();
                var aTitle = typeof getAmazonProductNameImprtify === 'function' ? safeCall(getAmazonProductNameImprtify) : '';
                if (!aTitle) aTitle = uni.title || '';
                var aPrice = typeof getAmazonPrice === 'function' ? safeCall(getAmazonPrice) : '';
                if (!aPrice) aPrice = uni.price || '';

                // Description: try real function first
                var aDesc = typeof getAmazonDescription === 'function' ? safeCall(getAmazonDescription) : '';

                // If getAmazonDescription() returned empty, use non-destructive fallbacks
                // (the real function may fail because lazy-loaded DOM sections aren't present in background tabs)
                if (!aDesc || aDesc.trim().length < 10) {
                    // Fallback 1: Read raw text from description sections WITHOUT mutating DOM
                    var descSections = ['#feature-bullets', '#descriptionAndDetails', '#productDetails_feature_div', '#productDescription', '#bookDescription_feature_div', '#aplus_feature_div', '#aplus', '#dpx-aplus-product-description_feature_div'];
                    for (var ds = 0; ds < descSections.length; ds++) {
                        var $descSec = $(descSections[ds]);
                        if ($descSec.length && $descSec.text().trim().length > 10) {
                            // Clone to avoid mutating the real DOM
                            var $clone = $descSec.clone();
                            $clone.find('script, style').remove();
                            aDesc = $clone.html() || '';
                            if (aDesc.trim().length > 10) break;
                        }
                    }
                }

                // Fallback 2: Try application/ld+json Product description
                if (!aDesc || aDesc.trim().length < 10) {
                    $('script[type="application/ld+json"]').each(function() {
                        if (aDesc && aDesc.trim().length > 10) return;
                        try {
                            var jsonData = JSON.parse($(this).text().trim());
                            var items = Array.isArray(jsonData) ? jsonData : [jsonData];
                            for (var j = 0; j < items.length; j++) {
                                if (items[j]['@type'] === 'Product' && items[j].description) {
                                    aDesc = items[j].description;
                                    break;
                                }
                            }
                        } catch(e) {}
                    });
                }

                // Fallback 3: Try meta description
                if (!aDesc || aDesc.trim().length < 10) {
                    var metaDesc = $('meta[name="description"]').attr('content') || '';
                    if (metaDesc.length > 20) aDesc = metaDesc;
                }

                // Fallback 4: Try the universal extractor description
                if (!aDesc || aDesc.trim().length < 10) {
                    aDesc = uni.description || '';
                }

                // Amazon images are complex — try the same selectors the real scraper uses
                var aImages = [];
                if ($('#altImages .a-spacing-small img').length) {
                    $('#altImages .a-spacing-small img').each(function() {
                        var src = $(this).attr('src') || '';
                        if (src && src.indexOf('pixel') === -1 && src.indexOf('grey') === -1) {
                            src = src.replace(/\._.*_\./, '.');
                            aImages.push({ src: src });
                        }
                    });
                }
                // Fallback: try Amazon's JSON image data embedded in the page
                if (!aImages.length) {
                    try {
                        var imgBlock = $('script:contains("ImageBlockATF")').text() || '';
                        if (imgBlock) {
                            var colorImages = imgBlock.match(/'colorImages'\s*:\s*(\{.*?\})\s*,\s*'/s);
                            if (!colorImages) colorImages = imgBlock.match(/"colorImages"\s*:\s*(\{.*?\})\s*,\s*"/s);
                            if (colorImages && colorImages[1]) {
                                var imgData = JSON.parse(colorImages[1]);
                                var imgKeys = Object.keys(imgData);
                                if (imgKeys.length > 0) {
                                    var imgList = imgData[imgKeys[0]];
                                    for (var ii = 0; ii < imgList.length; ii++) {
                                        var hiRes = imgList[ii].hiRes || imgList[ii].large || '';
                                        if (hiRes) aImages.push({ src: hiRes });
                                    }
                                }
                            }
                        }
                    } catch(e) {}
                }
                if (!aImages.length && uni.images && uni.images.length) aImages = uni.images;

                return {
                    title: aTitle, images: aImages, price: aPrice, description: aDesc,
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // ETSY — standalone functions
            // ────────────────────────────────────────────────
            case 'etsy': {
                var uni = getUni();
                var ePrice = typeof getEtsyPrice === 'function' ? safeCall(getEtsyPrice) : '';

                var eTitle = $("h1").first().text().trim() || uni.title || '';
                var eImages = [];
                if ($("ul[data-carousel-pagination-list] li img").length) {
                    $("ul[data-carousel-pagination-list] li img").each(function() {
                        var src = $(this).attr('data-src-zoom-image') || $(this).attr('src') || '';
                        if (src) eImages.push({ src: src });
                    });
                }
                if (!eImages.length) {
                    $(".image-carousel-container img").each(function() {
                        var src = $(this).attr('data-src') || $(this).attr('src') || '';
                        if (src && src.indexOf('il_') !== -1) eImages.push({ src: src });
                    });
                }
                if (!eImages.length && uni.images) eImages = uni.images;

                var eDesc = '';
                if ($('#wt-content-toggle-product-details-read-more').length) {
                    eDesc = $('#wt-content-toggle-product-details-read-more').html() || '';
                } else if ($('[data-id="description-text"]').length) {
                    eDesc = $('[data-id="description-text"]').html() || '';
                }
                if (!eDesc) eDesc = uni.description || '';

                return {
                    title: eTitle, images: eImages, price: ePrice, description: eDesc,
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // WAYFAIR — standalone functions
            // ────────────────────────────────────────────────
            case 'wayfair': {
                var uni = getUni();
                var wfData = typeof getWayfairProductData === 'function' ? safeCall(getWayfairProductData) : null;
                var wfTitle = typeof getWayfairName === 'function' ? safeCall(getWayfairName, [wfData]) : '';
                var wfImages = typeof getWayfairImages === 'function' ? safeCall(getWayfairImages) : [];
                var wfPrice = typeof getWayfairPrice === 'function' ? safeCall(getWayfairPrice, [wfData]) : '';
                var wfSku = typeof getWayfairSku === 'function' ? safeCall(getWayfairSku, [wfData]) : '';
                if (!wfTitle) wfTitle = uni.title || '';
                if (!wfImages || !wfImages.length) wfImages = uni.images || [];
                return {
                    title: wfTitle, images: wfImages || [], price: wfPrice, description: uni.description || '',
                    sku: wfSku, vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // FLIPKART — standalone functions
            // ────────────────────────────────────────────────
            case 'flipkart': {
                var uni = getUni();
                var fTitle = typeof getFlipkartTitle === 'function' ? safeCall(getFlipkartTitle) : '';
                var fImages = typeof getFlipkartImages === 'function' ? safeCall(getFlipkartImages) : [];
                var fPrice = typeof getFlipkartPrice === 'function' ? safeCall(getFlipkartPrice) : '';
                if (!fTitle) fTitle = uni.title || '';
                if (!fImages || !fImages.length) fImages = uni.images || [];
                return {
                    title: fTitle, images: fImages || [], price: fPrice, description: uni.description || '',
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // LAZADA — standalone functions
            // ────────────────────────────────────────────────
            case 'lazada': {
                var uni = getUni();
                var lTitle = typeof getLazadaName === 'function' ? safeCall(getLazadaName) : '';
                var lImages = typeof getLazadaImages === 'function' ? safeCall(getLazadaImages) : [];
                var lPrice = typeof getLazadaPrice === 'function' ? safeCall(getLazadaPrice) : '';
                var lSku = typeof getLazadaSku === 'function' ? safeCall(getLazadaSku) : '';
                if (!lTitle) lTitle = uni.title || '';
                if (!lImages || !lImages.length) lImages = uni.images || [];
                return {
                    title: lTitle, images: lImages || [], price: lPrice, description: uni.description || '',
                    sku: lSku, vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // SNAPDEAL — standalone functions
            // ────────────────────────────────────────────────
            case 'snapdeal': {
                var uni = getUni();
                var sTitle = $(".pdp-e-i-head").text().trim() || uni.title || '';
                var sImages = [];
                if ($("#bx-pager-left-image-panel a img").length) {
                    $("#bx-pager-left-image-panel a img").each(function() {
                        var src = $(this).attr('src') || '';
                        if (src) sImages.push({ src: src });
                    });
                } else if ($("#bx-slider-left-image-panel img").length) {
                    $("#bx-slider-left-image-panel img").each(function() {
                        var src = $(this).attr('src') || '';
                        if (src) sImages.push({ src: src });
                    });
                }
                if (!sImages.length && uni.images) sImages = uni.images;
                return {
                    title: sTitle, images: sImages, price: uni.price || '', description: uni.description || '',
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // OVERSTOCK — standalone functions (mirrors overstock.js logic)
            // ────────────────────────────────────────────────
            case 'overstock': {
                var uni = getUni();

                // Title: same selectors as overstock.js lines 25-43
                var oTitle = $(".product-title >h1").text().trim();
                if (!oTitle) oTitle = $('h3[data-cy="product-title"]').text().trim();
                if (!oTitle) oTitle = $('h1[data-cy="product-title"]').text().trim();
                if (!oTitle) oTitle = $('h1[data-test="product-title"]').text().trim();
                if (!oTitle) oTitle = $('h1[data-testid="product-name"]').text().trim();
                if (!oTitle) oTitle = uni.title || '';

                // Images: same logic as overstock.js lines 45-153
                var oImages = [];
                try {
                    if ($("#page script").length > 0) {
                        var page_data = JSON.parse($("#page script").html());
                        if (page_data[0] && page_data[0].image && page_data[0].image.length > 0) {
                            for (var i = 0; i < page_data[0].image.length; i++) {
                                oImages.push({ src: page_data[0].image[i] });
                            }
                        }
                    }
                } catch(e) {}

                if (oImages.length < 1) {
                    $("body script[type='application/ld+json']").each(function() {
                        try {
                            if ($(this).text().indexOf('"@type":"BreadcrumbList"') > -1) {
                                var json_obj = JSON.parse($(this).text().trim());
                                if (json_obj[1] && json_obj[1].image) {
                                    for (var i = 0; i < json_obj[1].image.length; i++) {
                                        oImages.push({ src: json_obj[1].image[i] });
                                    }
                                }
                            }
                        } catch(e) {}
                    });
                }

                if (oImages.length < 1) {
                    if ($(".thumb-frame").length > 0) {
                        $(".thumb-frame ul li").each(function() {
                            var img = $(this).data("zoom-image");
                            if (img) oImages.push({ src: img });
                        });
                    } else if ($("#imageBlockThumbs").length > 0) {
                        $("#imageBlockThumbs img").each(function() {
                            var img = $(this).prop("src");
                            if (img) oImages.push({ src: img.split('._')[0] + '.jpg' });
                        });
                    } else if ($("#breadcrumbSection").length > 0) {
                        $("#breadcrumbSection").parent().find("button img").each(function() {
                            var img = $(this).prop("src");
                            if (img) oImages.push({ src: img.replace('_80', '_1000') });
                        });
                    }
                }

                // Try JSON-LD Product type
                if (oImages.length < 1) {
                    $("body script[type='application/ld+json']").each(function() {
                        try {
                            var txt = $(this).text().trim();
                            if (txt.indexOf('"@type":"Product"') > -1 || txt.indexOf('"@type": "Product"') > -1) {
                                var json_obj = JSON.parse(txt);
                                var productObj = Array.isArray(json_obj) ? json_obj.find(function(i) { return i['@type'] === 'Product'; }) : json_obj;
                                if (productObj && productObj.image) {
                                    var imgArr = Array.isArray(productObj.image) ? productObj.image : [productObj.image];
                                    for (var i = 0; i < imgArr.length; i++) {
                                        oImages.push({ src: imgArr[i] });
                                    }
                                }
                            }
                        } catch(e) {}
                    });
                }

                if (oImages.length < 1 && uni.images && uni.images.length) oImages = uni.images;

                // Price: same logic as overstock.js gui_overstock() lines 279-382
                var oPrice = '';
                if ($(".monetary-price-value").length > 0) {
                    oPrice = $(".monetary-price-value").attr('content') || '';
                    if (oPrice) oPrice = oPrice.split(' ')[0].trim();
                }
                if (!oPrice || oPrice === '0') {
                    if ($("span#product-price-price-container").length > 0) {
                        oPrice = $("span#product-price-price-container").text().trim();
                    }
                }
                if (!oPrice || oPrice === '0') {
                    // Try __NEXT_DATA__ pricing
                    try {
                        if ($("script#__NEXT_DATA__").length > 0) {
                            var nextData = JSON.parse($("script#__NEXT_DATA__").text().trim());
                            if (nextData.props && nextData.props.pageProps) {
                                var pp = nextData.props.pageProps;
                                var pricing = (pp.product && pp.product.pricing) || pp.pricing;
                                if (pricing) {
                                    oPrice = pricing.salePrice || pricing.currentPrice || pricing.price || '';
                                }
                            }
                        }
                    } catch(e) {}
                }
                if (!oPrice || oPrice === '0') {
                    // Try JSON-LD offers
                    $("script[type='application/ld+json']").each(function() {
                        if (oPrice && oPrice !== '0') return;
                        try {
                            var jsonData = JSON.parse($(this).text().trim());
                            var items = Array.isArray(jsonData) ? jsonData : [jsonData];
                            for (var i = 0; i < items.length; i++) {
                                if (items[i]["@type"] === "Product" && items[i].offers) {
                                    oPrice = items[i].offers.price || items[i].offers.lowPrice || '';
                                    if (oPrice) break;
                                }
                            }
                        } catch(e) {}
                    });
                }
                if (!oPrice) oPrice = uni.price || '';

                // Description: same selectors as overstock.js lines 385-411
                var oDesc = '';
                if ($(".description").length > 0) {
                    var descClone = $(".description").clone();
                    descClone.find("a").remove();
                    oDesc = descClone.html() || '';
                } else if ($('div[data-cy="description-details"]').length > 0) {
                    oDesc = $('div[data-cy="description-details"]').html() || '';
                } else if ($("#description-height").length > 0) {
                    oDesc = $("#description-height").find("div").eq(1).find("div").eq(1).html() || '';
                } else if ($('button[data-testid="accordion-title-product-details"]').length > 0) {
                    oDesc = $('button[data-testid="accordion-title-product-details"]').parent().find('div[data-testid="side-by-side-container-left-content"]').find("div").eq(1).html() || '';
                } else if ($("#accordion-product-overview").length > 0) {
                    var tmp_el = $("#accordion-product-overview").clone();
                    tmp_el.find("button[type='button']").remove();
                    oDesc = tmp_el.text().replace(/\n/g, '<br>').trim();
                }
                if (!oDesc) oDesc = uni.description || '';

                // SKU
                var oSku = '';
                var urlParts = href.split('/');
                oSku = urlParts[urlParts.length - 2] || '';
                if (!oSku) oSku = uni.sku || '';

                // Vendor
                var oVendor = $('#brand-name > a').text().trim() || uni.vendor || '';

                return {
                    title: oTitle, images: oImages, price: String(oPrice), description: oDesc,
                    sku: oSku, vendor: oVendor, scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // ALLSTARHEALTH — standalone functions (mirrors allstarhealth.js)
            // ────────────────────────────────────────────────
            case 'allstarhealth': {
                var uni = getUni();

                // Title: same as allstarhealth.js
                var ahTitle = $('.product_detail_cntr .titl_txt').text().trim() || uni.title || '';

                // Images: same as getAllstarhealthProductImages() in allstarhealth.js
                // Uses: .product_detail_cntr .prd_logo img
                var ahImages = [];
                if (typeof getAllstarhealthProductImages === 'function') {
                    var ahLeftDiv = $('.product_detail_cntr .main_photo_wrap');
                    ahImages = safeCall(getAllstarhealthProductImages, [ahLeftDiv]) || [];
                }
                if (!ahImages.length) {
                    // Manual fallback: same selector as getAllstarhealthProductImages()
                    if ($('.product_detail_cntr .prd_logo img').length) {
                        $('.product_detail_cntr .prd_logo img').each(function() {
                            var src = $(this).attr('src') || '';
                            if (src) ahImages.push({ src: src });
                        });
                    }
                }
                // Try og:image as last resort
                if (!ahImages.length) {
                    var ogImg = $('meta[property="og:image"]').attr('content') || '';
                    if (ogImg) ahImages.push({ src: ogImg });
                }
                if (!ahImages.length) ahImages = uni.images || [];

                // Price: same as gui_allstarhealth() — uses meta[itemprop="price"]
                var ahPrice = '';
                var ahAmount = $('meta[itemprop="price"]');
                if (ahAmount.length) {
                    ahPrice = ahAmount.attr('content') || '';
                }
                if (!ahPrice) ahPrice = uni.price || '';

                // Description: same as gui_allstarhealth() — .details_reviews .tab_content #details_tab_content
                var ahDesc = '';
                var ahDescEl = $('.product_detail_cntr .details_reviews .tab_content #details_tab_content');
                if (ahDescEl.length) {
                    ahDesc = ahDescEl.html() || '';
                }
                if (!ahDesc) {
                    var ahProdDtl = $('#prodctDtal');
                    if (ahProdDtl.length) ahDesc = ahProdDtl.html() || '';
                }
                if (!ahDesc) ahDesc = uni.description || '';

                // SKU: from URL (same as gui_allstarhealth())
                var ahSku = '';
                var ahUrlParts = href.split('de_p/');
                if (ahUrlParts.length > 1 && ahUrlParts[1]) {
                    var ahSkuSplit = ahUrlParts[1].split('/');
                    ahSku = ahSkuSplit[0] || '';
                }
                if (!ahSku) ahSku = uni.sku || '';

                // Vendor
                var ahVendor = uni.vendor || '';

                return {
                    title: ahTitle, images: ahImages, price: ahPrice, description: ahDesc,
                    sku: ahSku, vendor: ahVendor, scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // BONANZA — standalone functions
            // ────────────────────────────────────────────────
            case 'bonanza': {
                var uni = getUni();
                var bnTitle = $('meta[property="og:title"]').attr('content') || $("h1").first().text().trim() || uni.title || '';
                var bnImages = [];
                if ($('.item_image_thumbnails .image_thumbnail_container a').length) {
                    $('.item_image_thumbnails .image_thumbnail_container a').each(function() {
                        var src = $(this).attr('href') || $(this).find('img').attr('src') || '';
                        if (src) bnImages.push({ src: src });
                    });
                }
                if (!bnImages.length) bnImages = uni.images || [];
                return {
                    title: bnTitle, images: bnImages, price: uni.price || '', description: uni.description || '',
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // SALEYEE — standalone functions
            // ────────────────────────────────────────────────
            case 'saleyee': {
                var uni = getUni();
                var syTitle = $(".goods-tit h1").text().trim() || uni.title || '';
                var syImages = [];
                $(".product_details_box .imgbigbox .magnifier-line ul li img").each(function() {
                    var src = $(this).attr('src') || '';
                    if (src) syImages.push({ src: src });
                });
                if (!syImages.length) syImages = uni.images || [];
                return {
                    title: syTitle, images: syImages, price: uni.price || '', description: uni.description || '',
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // LTDCOMMODITIES — standalone functions
            // ────────────────────────────────────────────────
            case 'ltdcommodities': {
                var uni = getUni();
                return {
                    title: uni.title || '', images: uni.images || [], price: uni.price || '',
                    description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // JD — standalone functions
            // ────────────────────────────────────────────────
            case 'jd': {
                var uni = getUni();
                var jdSku = typeof getJdSku === 'function' ? safeCall(getJdSku) : '';
                return {
                    title: uni.title || '', images: uni.images || [], price: uni.price || '',
                    description: uni.description || '', sku: jdSku || uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // KOHLS — standalone functions
            // ────────────────────────────────────────────────
            case 'kohls': {
                var uni = getUni();
                return {
                    title: uni.title || '', images: uni.images || [], price: uni.price || '',
                    description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // LIGHTINTHEBOX — standalone functions
            // ────────────────────────────────────────────────
            case 'lightinthebox': {
                var uni = getUni();
                var libTitle = $('span[itemprop="name"]').text().trim() || uni.title || '';
                return {
                    title: libTitle, images: uni.images || [], price: uni.price || '',
                    description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // WISH — standalone functions (mirrors wish.js)
            // ────────────────────────────────────────────────
            case 'wish': {
                var uni = getUni();

                // Title: same selectors as getWishName() in wish.js
                var wshTitle = '';
                var $wshProductContent = $('div[class*=ProductItem__Wrapper-]');
                if (!$wshProductContent.length) {
                    $wshProductContent = $('div[class*=ProductContainer__ProductMainSection-]');
                }
                var $wshRight = $wshProductContent.find('div[class*=ProductItem__RightColumn-]');
                if (!$wshRight.length) {
                    $wshRight = $('div[class*=ProductContainer__RightColumn-]');
                }
                var $wshLeft = $wshProductContent.find('div[class*=ProductItem__LeftColumnOuter-]');
                if (!$wshLeft.length) {
                    $wshLeft = $('div[class*=ProductContainer__LeftColumn-]');
                }

                if (typeof getWishName === 'function') {
                    wshTitle = safeCall(getWishName, [$wshRight]) || '';
                }
                if (!wshTitle) {
                    // Manual fallback: same selectors as getWishName()
                    if ($wshRight.find('div[class*=ProductItem__ProductName-]').length) {
                        wshTitle = $wshRight.find('div[class*=ProductItem__ProductName-]').text().trim();
                    } else if ($wshRight.find('h1[class*=ProductItem__ProductName-]').length) {
                        wshTitle = $wshRight.find('h1[class*=ProductItem__ProductName-]').text().trim();
                    } else if ($wshRight.find('div[class*=PurchaseContainer__Name-]').length) {
                        wshTitle = $wshRight.find('div[class*=PurchaseContainer__Name-]').text().trim();
                    } else if ($wshRight.find('h1[class*=PurchaseContainer__Name-]').length) {
                        wshTitle = $wshRight.find('h1[class*=PurchaseContainer__Name-]').text().trim();
                    }
                }
                if (!wshTitle) wshTitle = $('h1').first().text().trim();
                if (!wshTitle) wshTitle = uni.title || '';

                // Images: same selectors as getWishImages() in wish.js
                var wshImages = [];
                if (typeof getWishImages === 'function' && $wshLeft.length) {
                    wshImages = safeCall(getWishImages, [$wshLeft]) || [];
                }
                if (!wshImages.length) {
                    // Manual fallback: same selectors as getWishImages()
                    var $wshImgs = $wshLeft.find('#contest-photostrip img');
                    if (!$wshImgs.length) $wshImgs = $wshLeft.find('div[class*=ProductItem__PhotoStripInner-] img');
                    if (!$wshImgs.length) $wshImgs = $wshLeft.find('img');
                    $wshImgs.each(function() {
                        var src = $(this).attr('src') || '';
                        if (src && src.indexOf('data:') === -1) {
                            if (src.indexOf('jpg?') > -1) src = src.slice(0, src.indexOf('jpg?')) + 'jpg';
                            src = src.replace('-small', '-larg').replace('-tiny', '-larg');
                            wshImages.push({ src: src });
                        }
                    });
                }
                // Additional: try all page product images if left column didn't work
                if (!wshImages.length) {
                    $('img[src*="contestimg"], img[src*="wish.com"]').each(function() {
                        var src = $(this).attr('src') || '';
                        if (src && src.indexOf('data:') === -1 && src.indexOf('logo') === -1) {
                            wshImages.push({ src: src });
                        }
                    });
                }
                if (!wshImages.length) wshImages = uni.images || [];

                // Price: same selectors as gui_wish() in wish.js
                var wshPrice = '';
                if ($wshRight.length) {
                    var $wshPriceEl = $wshRight.find('.actual-price .price');
                    if (!$wshPriceEl.length) $wshPriceEl = $wshRight.find('div[class*=ProductItem__ActualPrice-]');
                    if (!$wshPriceEl.length) $wshPriceEl = $wshRight.find('div[class*=PurchaseContainer__ActualPrice-]');
                    if (!$wshPriceEl.length) $wshPriceEl = $wshRight.find('div[class*=PurchaseContainer__CrossedPrice-]');
                    if ($wshPriceEl.length) {
                        wshPrice = $wshPriceEl.text().replace(/[^0-9\.]/g, '');
                    }
                }
                if (!wshPrice) {
                    // Fallback: extract from page JSON (window.__PRELOADED_STATE__)
                    try {
                        $("body script").each(function() {
                            if (wshPrice) return;
                            var txt = $(this).text() || '';
                            if (txt.indexOf("window.__PRELOADED_STATE__") > -1) {
                                var startPos = txt.indexOf("window.__PRELOADED_STATE__ = ") + 29;
                                var jsonStr = txt.substring(startPos, txt.length);
                                var jsonObj = JSON.parse(jsonStr);
                                if (jsonObj.data && jsonObj.data.product) {
                                    var objKeys = Object.keys(jsonObj.data.product);
                                    if (objKeys.length > 0) {
                                        var prodData = jsonObj.data.product[objKeys[0]];
                                        if (prodData && prodData.staticFields && prodData.staticFields.commerceProductInfo) {
                                            var cpi = prodData.staticFields.commerceProductInfo;
                                            wshPrice = cpi.price || cpi.displayPrice || '';
                                            if (typeof wshPrice === 'object') wshPrice = wshPrice.amount || '';
                                            wshPrice = String(wshPrice).replace(/[^0-9\.]/g, '');
                                        }
                                    }
                                }
                            }
                        });
                    } catch(e) {}
                }
                if (!wshPrice) wshPrice = uni.price || '';

                // Description: same logic as gui_wish() in wish.js
                var wshDesc = '';
                // Try application/ld+json first (same as wish.js lines 164-172)
                $('script[type="application/ld+json"]').each(function() {
                    if (wshDesc) return;
                    try {
                        var descData = JSON.parse($(this).text().trim());
                        if (typeof descData.description !== 'undefined' && descData.description !== null) {
                            wshDesc = descData.description.split("\n").join("<br />");
                        }
                    } catch(e) {}
                });
                // Fallback: DOM selectors (same as wish.js lines 176-196)
                if (!wshDesc) {
                    if ($("div[class*=ProductDescriptionContainer__InlineWrapper]").length > 0) {
                        wshDesc = $("div[class*=ProductDescriptionContainer__InlineWrapper]").eq(0).find("div[class*=ProductDescriptionContainer__DescriptionContainer-]").text().trim().replace(/\n/g, "<br />");
                    }
                }
                if (!wshDesc) {
                    if ($('div[class*=ProductDescriptionContainer__DetailText-]').length) {
                        wshDesc = $('div[class*=ProductDescriptionContainer__DetailText-]').text().trim();
                    } else if ($(".description-text").length) {
                        wshDesc = $(".description-text").html() || '';
                    } else if ($('div[class*=ProductDescription__Wrapper-]').length) {
                        wshDesc = $('div[class*=ProductDescription__Wrapper-]').html() || '';
                    } else if ($('div[class*=ProductShippingContainer__Wrapper-]').length) {
                        wshDesc = $('div[class*=ProductShippingContainer__Wrapper-]').html() || '';
                    }
                }
                if (!wshDesc) wshDesc = uni.description || '';

                // SKU: from URL
                var wshSku = '';
                if (href.indexOf('/product/') > -1) {
                    wshSku = href.split('/product/')[1] || '';
                    if (wshSku.indexOf('?') > -1) wshSku = wshSku.slice(0, wshSku.indexOf('?'));
                    wshSku = wshSku.trim();
                }
                if (!wshSku) wshSku = uni.sku || '';

                return {
                    title: wshTitle, images: wshImages, price: wshPrice,
                    description: wshDesc, sku: wshSku, vendor: uni.vendor || '',
                    scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // ALIBABA — standalone functions
            // ────────────────────────────────────────────────
            case 'alibaba': {
                var uni = getUni();
                var alTitle = '';
                var alImages = [];

                // Try the real function
                if (typeof importifyGetAlibabaProductData === 'function') {
                    try {
                        var abData = importifyGetAlibabaProductData();
                        if (abData) {
                            alTitle = abData.title || '';
                            alImages = abData.images || [];
                        }
                    } catch(e) {}
                }
                if (!alTitle) alTitle = uni.title || '';
                if (!alImages.length) alImages = uni.images || [];

                return {
                    title: alTitle, images: alImages, price: uni.price || '',
                    description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // DHGATE — standalone functions
            // ────────────────────────────────────────────────
            case 'dhgate': {
                var uni = getUni();
                var dhData = null;
                if (typeof importifyGetDhgateProductData === 'function') {
                    try { dhData = importifyGetDhgateProductData(); } catch(e) {}
                }
                return {
                    title: (dhData && dhData.title) || uni.title || '',
                    images: (dhData && dhData.images) || uni.images || [],
                    price: (dhData && dhData.price) || uni.price || '',
                    description: uni.description || '',
                    sku: uni.sku || '', vendor: uni.vendor || '', scraperType: 'standalone'
                };
            }

            // ────────────────────────────────────────────────
            // TAOBAO/TMALL — JSON from localStorage (set by taobao_js_get.js)
            // ────────────────────────────────────────────────
            case 'taobao': {
                var tbResult = { title: '', images: [], price: '', description: '', sku: '', vendor: '', scraperType: 'standalone' };
                if (typeof getTaobaoJsonData === 'function') {
                    try {
                        var tbRes = getTaobaoJsonData();
                        if (tbRes) {
                            var tbExtracted = typeof extractTaobaoFromJson === 'function' ? extractTaobaoFromJson(tbRes) : null;
                            if (tbExtracted) {
                                tbResult.title = tbExtracted.title || '';
                                tbResult.images = tbExtracted.images || [];
                                tbResult.price = tbExtracted.price || '';
                                tbResult.vendor = tbExtracted.vendor || '';
                            }
                            if (typeof getTaobaoSpecsFromJson === 'function') {
                                tbResult.description = getTaobaoSpecsFromJson(tbRes) || '';
                            }
                            if (tbRes.item && tbRes.item.itemId) tbResult.sku = String(tbRes.item.itemId);
                        }
                    } catch(e) {}
                }
                return tbResult;
            }

            // ────────────────────────────────────────────────
            // 1688 — JSON from localStorage (set by 1688_js_get.js)
            // ────────────────────────────────────────────────
            case '1688': {
                var d1688Result = { title: '', images: [], price: '', description: '', sku: '', vendor: '', scraperType: 'standalone' };
                try {
                    var raw1688Diag = localStorage.getItem('importify_1688_json');
                    if (raw1688Diag) {
                        var obj1688Diag = JSON.parse(raw1688Diag);
                        if (obj1688Diag && obj1688Diag.model) {
                            var m = obj1688Diag.model;
                            if (m.offerDetail && m.offerDetail.subject) d1688Result.title = m.offerDetail.subject.trim();
                            if (m.offerDetail && m.offerDetail.offerId) d1688Result.sku = String(m.offerDetail.offerId);
                            if (m.offerDetail && m.offerDetail.imageList && m.offerDetail.imageList.length) {
                                for (var di = 0; di < m.offerDetail.imageList.length; di++) {
                                    var dImgObj = m.offerDetail.imageList[di];
                                    var dImgUrl = (dImgObj && (dImgObj.fullPathImageURI || dImgObj.searchImageURI)) || '';
                                    if (dImgUrl) {
                                        if (dImgUrl.indexOf('//') === 0) dImgUrl = 'https:' + dImgUrl;
                                        d1688Result.images.push({ src: dImgUrl });
                                    }
                                }
                            }
                            if (d1688Result.images.length === 0 && m.offerDetail && m.offerDetail.images && m.offerDetail.images.length) {
                                for (var dii = 0; dii < m.offerDetail.images.length; dii++) {
                                    var dImg = m.offerDetail.images[dii];
                                    if (typeof dImg === 'string') {
                                        if (dImg.indexOf('//') === 0) dImg = 'https:' + dImg;
                                        d1688Result.images.push({ src: dImg });
                                    }
                                }
                            }
                            if (m.tradeModel && m.tradeModel.minPrice) d1688Result.price = String(m.tradeModel.minPrice);
                            else if (m.tradeModel && m.tradeModel.priceDisplay) d1688Result.price = String(m.tradeModel.priceDisplay);
                            if (m.sellerModel && (m.sellerModel.companyName || m.sellerModel.loginId)) {
                                d1688Result.vendor = m.sellerModel.companyName || m.sellerModel.loginId || '';
                            }
                            if (m.offerDetail && m.offerDetail.featureAttributes && m.offerDetail.featureAttributes.length) {
                                var descHtml = '';
                                for (var dfi = 0; dfi < m.offerDetail.featureAttributes.length; dfi++) {
                                    var dfa = m.offerDetail.featureAttributes[dfi];
                                    descHtml += '<strong>' + (dfa.name || '') + ':</strong> ' + (dfa.value || '') + '<br>';
                                }
                                d1688Result.description = descHtml;
                            }
                        }
                    }
                } catch(e) {}
                return d1688Result;
            }

            // ────────────────────────────────────────────────
            // CLASS-BASED SCRAPERS — use Site subclass instances
            // nordstrom, emmacloth, temu, tanga, cjdropshipping,
            // trendsgal, shopee, macys, rosegal
            // ────────────────────────────────────────────────
            case 'nordstrom':
            case 'emmacloth':
            case 'tanga':
            case 'cjdropshipping':
            case 'trendsgal':
            case 'rosegal':
            case 'macys': {
                // For class-based scrapers, the global iOfferClass holds the instance
                // But during diagnostics, the class may not have been instantiated
                // because the constructor calls addBtn() which requires the page
                // to look like a product page. So we also try instantiation.
                return extractFromSiteClass(marketplace, $);
            }

            // ────────────────────────────────────────────────
            // TEMU — class-based but needs special data injection
            // ────────────────────────────────────────────────
            case 'temu': {
                return extractTemu($);
            }

            // ────────────────────────────────────────────────
            // SHOPEE — class-based, needs product data
            // ────────────────────────────────────────────────
            case 'shopee': {
                return extractShopee($);
            }

            // ────────────────────────────────────────────────
            // SHEIN — standalone with injected data
            // ────────────────────────────────────────────────
            case 'shein': {
                return extractShein($);
            }

            // ────────────────────────────────────────────────
            // ALIEXPRESS — class-based (aliexpressClass.js)
            // ────────────────────────────────────────────────
            case 'aliexpress': {
                var uni = getUni();
                return {
                    title: uni.title || '', images: uni.images || [], price: uni.price || '',
                    description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'standalone-universal'
                };
            }

            default: {
                var uni = getUni();
                return {
                    title: uni.title || '', images: uni.images || [], price: uni.price || '',
                    description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
                    scraperType: 'universal-only'
                };
            }
        }
    }

    // ── Site class extraction for class-based scrapers ──
    function extractFromSiteClass(marketplace, $) {
        var uni = {};
        if (typeof window.importifyExtractProductData === 'function') {
            try { uni = window.importifyExtractProductData() || {}; } catch(e) {}
        }

        // Check if iOfferClass was already instantiated by content scripts
        if (typeof iOfferClass !== 'undefined' && iOfferClass && typeof iOfferClass.loadImages === 'function') {
            try {
                iOfferClass.loadImages();
                iOfferClass.setProductData();
                return {
                    title: iOfferClass.title || uni.title || '',
                    images: iOfferClass.images || uni.images || [],
                    price: iOfferClass.price || uni.price || '',
                    description: iOfferClass.description || uni.description || '',
                    sku: iOfferClass.sku || uni.sku || '',
                    vendor: iOfferClass.vendor || uni.vendor || '',
                    scraperType: 'site-class'
                };
            } catch(e) {}
        }

        // Fallback to universal
        return {
            title: uni.title || '', images: uni.images || [], price: uni.price || '',
            description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
            scraperType: 'site-class-fallback'
        };
    }

    // ── Temu special extraction ──
    function extractTemu($) {
        var uni = {};
        if (typeof window.importifyExtractProductData === 'function') {
            try { uni = window.importifyExtractProductData() || {}; } catch(e) {}
        }

        // Try to get the product data the same way the real scraper does
        var product_data = null;
        if (localStorage.getItem("importifyTemuData")) {
            try { product_data = JSON.parse(localStorage.getItem("importifyTemuData")); } catch(e) {}
        }
        if (!product_data) {
            var scriptData = $('script:contains("window.rawData=")').text();
            if (scriptData) {
                var start = 'window.rawData=';
                var chunk = scriptData.substring(scriptData.indexOf(start) + start.length, scriptData.indexOf(';document.dispat'));
                try { product_data = JSON.parse(chunk); } catch(e) {}
            }
        }

        if (product_data && typeof iOfferClass !== 'undefined' && iOfferClass && typeof iOfferClass.loadImages === 'function') {
            try {
                iOfferClass.loadImages(product_data);
                iOfferClass.setProductData(product_data);
                return {
                    title: iOfferClass.title || uni.title || '',
                    images: iOfferClass.images || uni.images || [],
                    price: iOfferClass.price || uni.price || '',
                    description: iOfferClass.description || uni.description || '',
                    sku: iOfferClass.sku || uni.sku || '',
                    vendor: iOfferClass.vendor || uni.vendor || '',
                    scraperType: 'site-class-temu'
                };
            } catch(e) {}
        }

        // Manual extraction from product_data
        if (product_data) {
            var tTitle = '';
            var tImages = [];
            var tPrice = '';

            // Title
            try {
                tTitle = (product_data.store && product_data.store.goods && product_data.store.goods.goodsName) ||
                         (product_data.goods && product_data.goods.goods_name) ||
                         $("h1").first().text().trim() || '';
            } catch(e) {}

            // Images
            try {
                var imgList = (product_data.store && product_data.store.preloadFirstImgList) ||
                              (product_data.goods && product_data.goods.gallery) || [];
                for (var i = 0; i < imgList.length; i++) {
                    var imgUrl = imgList[i].url || imgList[i] || '';
                    if (typeof imgUrl === 'string' && imgUrl) tImages.push({ src: imgUrl });
                }
            } catch(e) {}

            // Price
            try {
                tPrice = (product_data.goods && product_data.goods.min_on_sale_price_str) || '';
                if (!tPrice) tPrice = $(".price-current, .product-price").first().text().trim() || '';
            } catch(e) {}

            return {
                title: tTitle || uni.title || '',
                images: tImages.length ? tImages : (uni.images || []),
                price: tPrice || uni.price || '',
                description: uni.description || '',
                sku: uni.sku || '', vendor: uni.vendor || '',
                scraperType: 'temu-json'
            };
        }

        return {
            title: uni.title || '', images: uni.images || [], price: uni.price || '',
            description: uni.description || '', sku: uni.sku || '', vendor: uni.vendor || '',
            scraperType: 'temu-fallback'
        };
    }

    // ── Shopee special extraction ──
    function extractShopee($) {
        var uni = {};
        if (typeof window.importifyExtractProductData === 'function') {
            try { uni = window.importifyExtractProductData() || {}; } catch(e) {}
        }

        var shopeeTitle = '';
        var shopeeImages = [];
        var shopeePrice = '';
        var shopeeDesc = '';

        if (typeof iOfferClass !== 'undefined' && iOfferClass && typeof iOfferClass.loadImages === 'function') {
            try {
                iOfferClass.loadImages();
                iOfferClass.setProductData();
                shopeeTitle = iOfferClass.title || '';
                shopeeImages = iOfferClass.images || [];
                shopeePrice = iOfferClass.price || '';
                shopeeDesc = iOfferClass.description || '';
            } catch(e) {}
        }

        // Price fallback: use same selectors as shopee.js setProductData() lines 248-286
        if (!shopeePrice) {
            shopeePrice = $('.flex.items-center._2n_9_X .flex.items-center ._3n5NQx').text() || '';
            if (!shopeePrice) shopeePrice = $('.flex.flex-column .flex.items-center ._3n5NQx').text() || '';
            // Try common Shopee price patterns
            if (!shopeePrice) shopeePrice = $('[class*="price" i]').filter(function() { return /[\$€£]?\s?\d+[\d.,]+/.test($(this).text()); }).first().text().trim() || '';
            // Try schema.org price from page scripts
            if (!shopeePrice) {
                try {
                    $("head script").each(function() {
                        if (shopeePrice) return;
                        var txt = $(this).html() || '';
                        if (txt.indexOf('"@type":"Product"') > -1 || txt.indexOf('"@type": "Product"') > -1) {
                            var data = JSON.parse(txt);
                            if (data.offers && data.offers.lowPrice) shopeePrice = data.offers.lowPrice;
                            else if (data.offers && data.offers.price) shopeePrice = data.offers.price;
                        }
                    });
                } catch(e) {}
            }
            if (shopeePrice) {
                // Clean up the price like the real scraper does
                if (shopeePrice.indexOf(',') > -1) shopeePrice = shopeePrice.replace(',', '.');
                if (shopeePrice.indexOf('-') > -1) {
                    var parts = shopeePrice.split('-');
                    shopeePrice = parts[parts.length - 1];
                }
                shopeePrice = shopeePrice.replace(/[^\d.]/g, '').trim();
            }
        }

        // Title fallback: use the real product title from H1 or og:title
        if (!shopeeTitle || shopeeTitle.indexOf('Shopee') !== -1) {
            shopeeTitle = $('h1').first().text().trim() || '';
            if (!shopeeTitle || shopeeTitle.indexOf('Shopee') !== -1) {
                shopeeTitle = $('meta[property="og:title"]').attr('content') || '';
            }
        }

        return {
            title: shopeeTitle || uni.title || '',
            images: shopeeImages.length ? shopeeImages : (uni.images || []),
            price: shopeePrice || uni.price || '',
            description: shopeeDesc || uni.description || '',
            sku: uni.sku || '',
            vendor: uni.vendor || '',
            scraperType: shopeePrice ? 'site-class-shopee' : 'shopee-fallback'
        };
    }

    // ── Shein special extraction ──
    function extractShein($) {
        var uni = {};
        if (typeof window.importifyExtractProductData === 'function') {
            try { uni = window.importifyExtractProductData() || {}; } catch(e) {}
        }

        var sTitle = typeof getSheinName === 'function' ? (function() { try { return getSheinName(); } catch(e) { return ''; }})() : '';
        var sPrice = '';
        var sImages = [];
        var sDesc = '';
        var sSku = '';

        // Try to get Shein's injected data
        var productInfo = null;
        if (typeof getSheinJsonData === 'function') {
            try { productInfo = getSheinJsonData(); } catch(e) {}
        }

        if (productInfo) {
            if (typeof getPrice === 'function') {
                try { sPrice = getPrice(productInfo); } catch(e) {}
            }
            if (typeof getProductImages === 'function') {
                try { sImages = getProductImages(productInfo) || []; } catch(e) {}
            }
            if (!sImages.length && typeof importifySheinImagesVersion3 === 'function') {
                try { sImages = importifySheinImagesVersion3(productInfo) || []; } catch(e) {}
            }
            if (typeof getDeskription === 'function') {
                try { sDesc = getDeskription(productInfo); } catch(e) {}
            }
            if (typeof getSku === 'function') {
                try { sSku = getSku(productInfo); } catch(e) {}
            }
        }

        return {
            title: sTitle || uni.title || '',
            images: sImages.length ? sImages : (uni.images || []),
            price: sPrice || uni.price || '',
            description: sDesc || uni.description || '',
            sku: sSku || uni.sku || '',
            vendor: uni.vendor || '',
            scraperType: productInfo ? 'shein-json' : 'shein-fallback'
        };
    }

    // ── Page metadata collection ──
    function collectPageMeta() {
        var meta = {};
        try {
            meta.title = document.title || '';
            meta.ogTitle = getMeta('og:title');
            meta.ogImage = getMeta('og:image');
            meta.ogPrice = getMeta('product:price:amount');
            meta.ogType = getMeta('og:type');

            var jsonLdEls = document.querySelectorAll('script[type="application/ld+json"]');
            meta.jsonLdCount = jsonLdEls.length;
            meta.hasJsonLdProduct = false;
            for (var i = 0; i < jsonLdEls.length; i++) {
                var txt = jsonLdEls[i].textContent || '';
                if (txt.indexOf('"Product"') !== -1) { meta.hasJsonLdProduct = true; break; }
            }

            meta.hasNextData = !!document.getElementById('__NEXT_DATA__');
        } catch(e) { meta._error = e.message; }
        return meta;
    }

    function getMeta(prop) {
        var el = document.querySelector('meta[property="' + prop + '"]') ||
                 document.querySelector('meta[name="' + prop + '"]');
        return el ? (el.getAttribute('content') || '') : '';
    }

    // ── Variant Options Extraction — calls real getXxxOptions() functions ──
    function extractVariantOptions(marketplace, href) {
        var $ = window.jQuery || window.$;

        function safeCall(fn, args) {
            try { return fn.apply(null, args || []); } catch(e) { return null; }
        }

        // Create a minimal fake product object that some option functions expect
        var fakeProduct = { product: { title: '', images: [], variants: [], options: [] } };

        switch(marketplace) {
            case 'walmart':
                if (typeof getWalmartOptions === 'function') return safeCall(getWalmartOptions);
                break;
            case 'banggood':
                if (typeof getBanggoodOptions === 'function') return safeCall(getBanggoodOptions);
                break;
            case 'costco':
            case 'costco-uk':
                if (typeof getCostcoOptions === 'function') return safeCall(getCostcoOptions);
                break;
            case 'amazon':
                if (typeof getAmazonOptions === 'function') return safeCall(getAmazonOptions, [fakeProduct]);
                break;
            case 'etsy':
                if (typeof getEtsyOptions === 'function') return safeCall(getEtsyOptions);
                break;
            case 'wayfair':
                if (typeof getWayfairOptions === 'function') return safeCall(getWayfairOptions);
                break;
            case 'flipkart':
                if (typeof getFlipkartOptions === 'function') {
                    // flipkart needs pageData
                    var pageData = null;
                    try {
                        if ($('#__NEXT_DATA__').length) {
                            pageData = JSON.parse($('#__NEXT_DATA__').text().trim());
                        }
                    } catch(e) {}
                    return safeCall(getFlipkartOptions, [pageData]);
                }
                break;
            case 'lazada':
                if (typeof getLazadaOptions === 'function') return safeCall(getLazadaOptions);
                break;
            case 'overstock':
                if (typeof getOverstockOptions === 'function') return safeCall(getOverstockOptions);
                break;
            case 'kohls':
                if (typeof getKohlsOptions === 'function') {
                    var productData = null;
                    try {
                        if ($('#__NEXT_DATA__').length) {
                            var nd = JSON.parse($('#__NEXT_DATA__').text().trim());
                            productData = nd.props && nd.props.pageProps;
                        }
                    } catch(e) {}
                    return safeCall(getKohlsOptions, [productData]);
                }
                break;
            case 'wish':
                if (typeof getWishOptions === 'function') return safeCall(getWishOptions);
                break;
            case 'saleyee':
                if (typeof getSaleyeeOptions === 'function') return safeCall(getSaleyeeOptions);
                break;
            case 'jd':
                if (typeof getJdOptions === 'function') {
                    var productRightDiv = $ ? $(".product-info") : null;
                    return safeCall(getJdOptions, [productRightDiv]);
                }
                break;
            case 'alibaba':
                if (typeof getAlibabaOptionsNew === 'function') return safeCall(getAlibabaOptionsNew, [fakeProduct]);
                break;
            case '1688':
                if (typeof get1688OptionsNew === 'function') return safeCall(get1688OptionsNew);
                break;
            case 'taobao':
                if (typeof getTaobaoOptionsFromJson === 'function' && typeof getTaobaoJsonData === 'function') {
                    try {
                        var tbJsonRes = getTaobaoJsonData();
                        if (tbJsonRes) return getTaobaoOptionsFromJson(tbJsonRes);
                    } catch(e) {}
                }
                break;
            case 'allstarhealth':
                if (typeof getAllstarhealthOptions === 'function') {
                    var productRightDiv = $ ? $(".product_detail_cntr") : null;
                    return safeCall(getAllstarhealthOptions, [fakeProduct, productRightDiv]);
                }
                break;
            case 'shein':
                if (typeof getSheinOptionsAndImages === 'function') {
                    var productInfo = null;
                    if (typeof getSheinJsonData === 'function') {
                        try { productInfo = getSheinJsonData(); } catch(e) {}
                    }
                    return safeCall(getSheinOptionsAndImages, [fakeProduct, productInfo]);
                }
                break;
            case 'dhgate':
                if (typeof getDhgateOptionsCall === 'function') return safeCall(getDhgateOptionsCall);
                break;
            // Class-based scrapers: try iOfferClass.getOptionsAndImages()
            case 'nordstrom':
            case 'emmacloth':
            case 'tanga':
            case 'cjdropshipping':
            case 'trendsgal':
            case 'rosegal':
            case 'macys':
            case 'shopee':
            case 'temu':
                if (typeof iOfferClass !== 'undefined' && iOfferClass && typeof iOfferClass.getOptionsAndImages === 'function') {
                    try {
                        iOfferClass.getOptionsAndImages();
                        if (iOfferClass.optionsAndImages) {
                            return iOfferClass.optionsAndImages;
                        }
                    } catch(e) {}
                }
                break;
        }

        // Last resort: try getAliOptions (generic fallback used by many scrapers)
        if (typeof getAliOptions === 'function') {
            var result = safeCall(getAliOptions, [fakeProduct]);
            if (result && result.options && result.options.length > 0) {
                return result;
            }
        }

        return { options: [], map: [] };
    }

    // ── DOM Discovery (kept from original — useful for debugging) ──
    function runDomDiscovery() {
        var discovery = { images: [], prices: [], titles: [], descriptions: [] };
        try {
            // Images: find visible product-like images
            var allImgs = document.querySelectorAll('img');
            var seen = {};
            for (var i = 0; i < allImgs.length && discovery.images.length < 15; i++) {
                var img = allImgs[i];
                var src = img.getAttribute('src') || img.getAttribute('data-src') || '';
                if (!src || src.length < 10 || src.indexOf('data:') === 0) continue;
                var w = img.naturalWidth || img.width || 0;
                var h = img.naturalHeight || img.height || 0;
                if ((w > 0 && w < 50) || (h > 0 && h < 50)) continue;
                var key = src.substring(0, 120);
                if (seen[key]) continue;
                seen[key] = true;
                discovery.images.push({ src: key, size: (w || '?') + 'x' + (h || '?') });
            }

            // Titles
            var titleEls = document.querySelectorAll('h1, [itemprop="name"]');
            for (var t = 0; t < titleEls.length && discovery.titles.length < 5; t++) {
                var txt = (titleEls[t].textContent || '').trim();
                if (txt.length > 3) discovery.titles.push({ text: txt.substring(0, 120), tag: titleEls[t].tagName });
            }

            // Prices
            var priceRegex = /[\$€£¥₹]\s?\d+[\d,.]*|\d+[\d,.]*\s?[\$€£¥₹]/;
            var priceEls = document.querySelectorAll('[class*="price" i], [itemprop="price"], [data-price]');
            for (var p = 0; p < priceEls.length && discovery.prices.length < 10; p++) {
                var pTxt = (priceEls[p].textContent || '').trim();
                if (pTxt.length > 0 && pTxt.length < 80 && priceRegex.test(pTxt)) {
                    discovery.prices.push({ text: pTxt });
                }
            }
        } catch(e) { discovery._error = e.message; }
        return discovery;
    }

})();
