/**
 * diagnostics-extract.js
 *
 * Injected via chrome.scripting.executeScript() into marketplace pages during
 * diagnostic testing. Runs AFTER importify-scraper.js is already injected.
 *
 * Defines window._importifyDiagnosticsExtract which returns an object with
 * both DOM-extracted and universal-extractor results.
 *
 * IMPORTANT: No jQuery -- vanilla JS only (content script context).
 */
(function() {
    'use strict';

    // ── Helper functions ──

    // Selector trace log — records which selectors matched / failed
    var _selectorTrace = [];

    function qs(sel) {
        try { var el = document.querySelector(sel); return el ? el : null; }
        catch(e) { return null; }
    }

    function qsa(sel) {
        try { return document.querySelectorAll(sel) || []; }
        catch(e) { return []; }
    }

    function getText(sel) {
        var el = qs(sel);
        return el ? el.textContent.trim() : '';
    }

    function getAttr(sel, attr) {
        var el = qs(sel);
        return el ? (el.getAttribute(attr) || '') : '';
    }

    function getMeta(prop) {
        return getAttr('meta[property="' + prop + '"]', 'content') ||
               getAttr('meta[name="' + prop + '"]', 'content');
    }

    /**
     * Traced version of getText — logs selector match/miss.
     * Use for top-level field extraction (title, price, etc.)
     */
    function getTextT(field, sel) {
        var val = getText(sel);
        _selectorTrace.push({
            field: field,
            selector: sel,
            method: 'text',
            matched: !!val,
            value: val ? val.substring(0, 80) : ''
        });
        return val;
    }

    function getAttrT(field, sel, attr) {
        var val = getAttr(sel, attr);
        _selectorTrace.push({
            field: field,
            selector: sel + ' [' + attr + ']',
            method: 'attr',
            matched: !!val,
            value: val ? val.substring(0, 80) : ''
        });
        return val;
    }

    function countImages(selectors) {
        for (var i = 0; i < selectors.length; i++) {
            var els = qsa(selectors[i].sel);
            _selectorTrace.push({
                field: 'images',
                selector: selectors[i].sel,
                method: 'querySelectorAll',
                matched: els.length > 0,
                value: els.length + ' elements'
            });
            if (els.length > 0) {
                var imgs = [];
                els.forEach(function(el) {
                    var src = '';
                    if (selectors[i].attr) src = el.getAttribute(selectors[i].attr) || '';
                    if (!src) src = el.getAttribute('src') || '';
                    if (!src && el.tagName === 'IMG') src = el.src || '';
                    if (src && src.indexOf('data:') !== 0) imgs.push({ src: src });
                });
                if (imgs.length > 0) return imgs;
            }
        }
        return [];
    }

    function getUrlParam(url, param) {
        try {
            var u = new URL(url);
            return u.searchParams.get(param) || '';
        } catch(e) {
            return '';
        }
    }

    function safeParseJSON(text) {
        try { return JSON.parse(text); } catch(e) { return null; }
    }

    // ── Marketplace detection ──

    function detectMarketplace(host, href) {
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

    // ── Marketplace-specific extractors ──

    function extractWalmart(href) {
        var title = getTextT('title', "h1[itemprop='name']") ||
                    getTextT('title', '#title span#ebooksProductTitle') ||
                    getAttrT('title', '.prod-ProductTitle', 'content') ||
                    getTextT('title', 'h1[data-automation="product-title"]');

        var images = countImages([
            { sel: 'section[data-testid="vertical-hero-carousel"] div[data-testid="vertical-carousel-container"] img' },
            { sel: '.prod-AltImageWrapper ul li img' },
            { sel: '#product-images img' },
            { sel: '.hover-zoom-hero-image' },
            { sel: 'div[data-testid="vertical-carousel-container"] img' }
        ]);

        // Price: try itemprop first, then various DOM selectors
        var price = getTextT('price', "span[itemprop='price']") ||
                    getTextT('price', 'span[data-automation="buybox-price"]') ||
                    getAttrT('price', '.product-price-analytics', 'data-analytics-value') ||
                    getTextT('price', '.prod-PriceHero');

        // Description: Walmart uses multiple possible containers
        var description = '';
        var descEl = qs("section[data-testid='product-description']");
        if (descEl) {
            _selectorTrace.push({ field: 'description', selector: "section[data-testid='product-description']", method: 'qs', matched: true, value: 'found' });
            var parts = descEl.querySelectorAll('.dangerous-html');
            if (parts.length) {
                var descArr = [];
                parts.forEach(function(p) { descArr.push(p.innerHTML); });
                description = descArr.join(' ');
            } else {
                description = descEl.innerHTML;
            }
        } else {
            _selectorTrace.push({ field: 'description', selector: "section[data-testid='product-description']", method: 'qs', matched: false, value: '' });
        }
        if (!description) {
            description = getTextT('description', '#accordion-card-content-collapsable-about-product-features') ||
                          getTextT('description', 'section[aria-labelledby="product-description-heading"]') ||
                          getTextT('description', '#accordion-card-content-accordion-card-features') ||
                          getTextT('description', '#about-product-section');
        }
        if (!description) {
            var longDesc = qs('div[data-automation="long-description"]');
            var featSpec = qs('div[data-automation="feature-specifications"]');
            _selectorTrace.push({ field: 'description', selector: 'div[data-automation="long-description"]', method: 'qs', matched: !!longDesc, value: longDesc ? 'found' : '' });
            _selectorTrace.push({ field: 'description', selector: 'div[data-automation="feature-specifications"]', method: 'qs', matched: !!featSpec, value: featSpec ? 'found' : '' });
            if (longDesc) description = longDesc.innerHTML;
            if (featSpec) description += (description ? ' ' : '') + featSpec.innerHTML;
        }

        // SKU: try JSON-LD first, then URL path
        var sku = '';
        var jsonLdEls = qsa('head script[type="application/ld+json"]');
        for (var i = 0; i < jsonLdEls.length; i++) {
            var txt = jsonLdEls[i].textContent || '';
            if (txt.indexOf('"@type":"Product"') !== -1 || txt.indexOf('"Product"') !== -1) {
                var parsed = safeParseJSON(txt);
                if (parsed) {
                    if (parsed.sku) { sku = parsed.sku; _selectorTrace.push({ field: 'sku', selector: 'JSON-LD Product.sku', method: 'jsonld', matched: true, value: sku }); break; }
                    if (Array.isArray(parsed) && parsed[0]) {
                        if (parsed[0].sku) { sku = parsed[0].sku; _selectorTrace.push({ field: 'sku', selector: 'JSON-LD [0].sku', method: 'jsonld', matched: true, value: sku }); break; }
                        if (parsed[0].hasVariant && parsed[0].hasVariant[0] && parsed[0].hasVariant[0].sku) {
                            sku = parsed[0].hasVariant[0].sku; _selectorTrace.push({ field: 'sku', selector: 'JSON-LD [0].hasVariant[0].sku', method: 'jsonld', matched: true, value: sku }); break;
                        }
                    }
                }
            }
        }
        if (!sku) {
            // Extract product ID from URL path: /ip/Product-Name/12345678
            var pathMatch = href.match(/\/ip\/[^\/]+\/(\d+)/);
            if (pathMatch) {
                sku = pathMatch[1];
                _selectorTrace.push({ field: 'sku', selector: 'URL path /ip/*/ID', method: 'regex', matched: true, value: sku });
            } else {
                _selectorTrace.push({ field: 'sku', selector: 'URL path /ip/*/ID', method: 'regex', matched: false, value: '' });
            }
        }

        // Vendor: try DOM selectors then JSON-LD
        var vendor = getTextT('vendor', '.prod-BrandName span') ||
                     getTextT('vendor', 'span[itemprop="brand"]') ||
                     getTextT('vendor', 'div[itemprop="brand"]');
        if (!vendor) {
            for (var j = 0; j < jsonLdEls.length; j++) {
                var txt2 = jsonLdEls[j].textContent || '';
                if (txt2.indexOf('"@type":"Product"') !== -1 || txt2.indexOf('"Product"') !== -1) {
                    var parsed2 = safeParseJSON(txt2);
                    if (parsed2) {
                        if (parsed2.brand && parsed2.brand.name) { vendor = parsed2.brand.name; _selectorTrace.push({ field: 'vendor', selector: 'JSON-LD brand.name', method: 'jsonld', matched: true, value: vendor }); break; }
                        if (Array.isArray(parsed2) && parsed2[0] && parsed2[0].hasVariant && parsed2[0].hasVariant[0] && parsed2[0].hasVariant[0].brand) {
                            vendor = parsed2[0].hasVariant[0].brand.name; _selectorTrace.push({ field: 'vendor', selector: 'JSON-LD hasVariant[0].brand.name', method: 'jsonld', matched: true, value: vendor }); break;
                        }
                    }
                }
            }
        }

        // Try __NEXT_DATA__ for price if still empty
        if (!price) {
            var nextEl = qs('#__NEXT_DATA__');
            if (nextEl) {
                var nextData = safeParseJSON(nextEl.textContent);
                if (nextData) {
                    try {
                        var product = nextData.props.pageProps.initialData.data.product;
                        if (product && product.priceInfo && product.priceInfo.currentPrice) {
                            price = String(product.priceInfo.currentPrice.price || '');
                            _selectorTrace.push({ field: 'price', selector: '__NEXT_DATA__.props.pageProps.initialData.data.product.priceInfo.currentPrice.price', method: 'nextdata', matched: !!price, value: price });
                        }
                        if (!vendor && product && product.brand) {
                            vendor = product.brand;
                            _selectorTrace.push({ field: 'vendor', selector: '__NEXT_DATA__.props.pageProps.initialData.data.product.brand', method: 'nextdata', matched: true, value: vendor });
                        }
                    } catch(e) {}
                }
            }
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractCostco(href) {
        var title = getText('h1[itemprop="name"]') ||
                    getText('.pdp-product-title') ||
                    getText('div[data-testid="Text_brand-name"]');

        var images = countImages([
            { sel: 'div[data-testid="product-hero"] img' },
            { sel: '#theViews a img' },
            { sel: '.product-gallery .gallery-image img' }
        ]);

        var price = getText('span[data-testid="Text_single-price-whole-value"]') ||
                    getMeta('product:price:amount');

        var descEl = qs('div[data-testid="features-list"] ul');
        var description = descEl ? descEl.textContent.trim() : '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractCostcoUK(href) {
        var title = getText('h1[itemprop="name"]');

        var images = countImages([
            { sel: '#theViews a img' },
            { sel: '#productImage' }
        ]);

        var price = getText('.your-price .value');

        var descEl = qs('.features-container');
        var description = descEl ? descEl.textContent.trim() : '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractWayfair(href) {
        var title = getText("h1[data-rtl-id='listingHeaderNameHeading']") ||
                    getText('.pl-PageTitle-header') ||
                    getMeta('og:title');

        var images = countImages([
            { sel: '.InertiaCarouselComponent-wrapper ul li img' },
            { sel: 'ul.ProductDetailImageCarousel-carousel li img' },
            { sel: 'div[data-test-id="pdp-mt-thumbnails"] button img' }
        ]);

        var price = getText("span[data-name-id='PriceDisplay']") ||
                    getText('.ProductPricing-amount--sale') ||
                    getText('.BasePriceBlock--highlight');

        var descEl = qs('.ProductOverviewInformation-content') ||
                     qs("div[data-overly='Features_RomanceCopy']");
        var description = descEl ? descEl.textContent.trim() : '';

        var sku = getAttr('input[name="sku"]', 'value') ||
                  getText('.ProductDetailBreadcrumbs-item--product');

        var vendor = getText('p.ProductDetailInfoBlock-header-manu a');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractMacys(href) {
        var title = getText('h1[data-auto="product-name"]');
        var images = [];
        var price = '';
        var description = getText('div[data-el="product-details"]');
        var sku = getAttr('meta[itemprop="productID"]', 'content');
        var vendor = '';

        // Try to extract from embedded JSON
        var scriptEl = qs('script[data-bootstrap="feature/product"]');
        if (scriptEl) {
            var jsonData = safeParseJSON(scriptEl.textContent);
            if (jsonData) {
                if (jsonData.product) {
                    var p = jsonData.product;
                    if (!title && p.detail) title = p.detail.name || '';
                    if (p.detail && p.detail.brand) vendor = p.detail.brand.name || '';

                    // Price
                    if (p.pricing && p.pricing.price) {
                        var priceObj = p.pricing.price;
                        price = String(priceObj.tieredPrice && priceObj.tieredPrice.length > 0
                            ? priceObj.tieredPrice[0].values[0].value
                            : priceObj.retailPrice || '');
                    }

                    // Images
                    if (p.imagery && p.imagery.images) {
                        for (var i = 0; i < p.imagery.images.length; i++) {
                            var img = p.imagery.images[i];
                            var src = img.filePath || img.imageId || '';
                            if (src) images.push({ src: src });
                        }
                    }
                }
            }
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractNordstrom(href) {
        var title = getText('h1[itemprop="name"]');

        var images = countImages([
            { sel: '#carousel-container-media-carousel-wrapper ul li img' },
            { sel: '#product-page-thumbnail-gallery li img' }
        ]);

        // Price extraction -- try multiple span approaches
        var price = '';
        var priceEl = qs('[itemprop="price"]');
        if (priceEl) {
            price = priceEl.getAttribute('content') || priceEl.textContent.trim();
        }
        if (!price) {
            price = getMeta('product:price:amount');
        }

        // Description -- look for Details & Care section
        var description = '';
        var detailsSections = qsa('div[id], section');
        for (var i = 0; i < detailsSections.length; i++) {
            var secText = detailsSections[i].textContent || '';
            if (secText.indexOf('Details & Care') !== -1) {
                description = detailsSections[i].textContent.trim();
                break;
            }
        }

        var vendor = getText('section.wii70 h2');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: vendor
        };
    }

    function extractKohls(href) {
        var title = '';
        var images = [];
        var price = '';
        var description = '';
        var sku = '';
        var vendor = '';

        // ── 1. Try embedded JSON: productV2JsonData (same as real kohls.js scraper) ──
        var productV2 = null;
        var scripts = document.querySelectorAll('script');
        for (var i = 0; i < scripts.length; i++) {
            var text = scripts[i].textContent || '';
            var idx = text.indexOf('productV2JsonData');
            if (idx !== -1) {
                var eqIdx = text.indexOf('=', idx);
                if (eqIdx !== -1) {
                    var jsonStr = text.substring(eqIdx + 1);
                    // Find the end of the JSON — look for closing </script> or next var
                    var endScript = jsonStr.indexOf('</script>');
                    if (endScript !== -1) jsonStr = jsonStr.substring(0, endScript);
                    jsonStr = jsonStr.trim();
                    if (jsonStr.charAt(jsonStr.length - 1) === ';') {
                        jsonStr = jsonStr.substring(0, jsonStr.length - 1);
                    }
                    productV2 = safeParseJSON(jsonStr);
                }
                break;
            }
        }

        if (productV2) {
            // Title — matches kohls.js: productData.productTitle
            title = productV2.productTitle || productV2.name || '';

            // Price — matches kohls.js: productData.lowestApplicablePrice, productData.priceSet[0]
            if (productV2.lowestApplicablePrice) {
                price = String(productV2.lowestApplicablePrice);
            } else if (productV2.priceSet && productV2.priceSet.length > 0) {
                price = String(productV2.priceSet[0]);
            } else if (productV2.prices) {
                price = String(productV2.prices.salePrice || productV2.prices.regularPrice || '');
            }

            // Description — matches kohls.js: productData.description.shortDescription / .longDescription
            if (productV2.description) {
                if (typeof productV2.description === 'object') {
                    description = productV2.description.shortDescription || productV2.description.longDescription || '';
                } else {
                    description = String(productV2.description);
                }
            }
            if (!description) {
                description = productV2.longDescription || productV2.shortDescription || '';
            }

            // SKU — matches kohls.js: productData.webID
            sku = productV2.webID || productV2.skuId || '';
        }

        // ── 2. Try pageData embedded JSON (alternative data source) ──
        if (!price || !title) {
            for (var pi = 0; pi < scripts.length; pi++) {
                var ptext = scripts[pi].textContent || '';
                var pdIdx = ptext.indexOf('var pageData');
                if (pdIdx !== -1) {
                    var pdEqIdx = ptext.indexOf('=', pdIdx);
                    if (pdEqIdx !== -1) {
                        var pdStr = ptext.substring(pdEqIdx + 1);
                        var pdEnd = pdStr.indexOf('</script>');
                        if (pdEnd !== -1) pdStr = pdStr.substring(0, pdEnd);
                        pdStr = pdStr.trim();
                        if (pdStr.charAt(pdStr.length - 1) === ';') pdStr = pdStr.substring(0, pdStr.length - 1);
                        var pageData = safeParseJSON(pdStr);
                        if (pageData && pageData.productDetails && pageData.productDetails.pageItems) {
                            var item = pageData.productDetails.pageItems[0];
                            if (item) {
                                if (!title) title = item.productName || '';
                                if (!price) price = item.salePrice || item.originalPrice || '';
                                if (!sku) sku = item.productID || item.productSKU || '';
                            }
                        }
                    }
                    break;
                }
            }
        }

        // ── 3. DOM selectors for title ──
        if (!title) {
            title = getTextT('title', 'h1.product-title') ||
                    getTextT('title', '.pdp-title-container h1') ||
                    getTextT('title', 'h1');
        }

        // ── 4. DOM selectors for price (matches kohls.js: '.main-price.red-font') ──
        if (!price) {
            price = getTextT('price', '.main-price.red-font') ||
                    getTextT('price', 'span.pdpprice-row2-main-text') ||
                    getTextT('price', 'span.pdpprice-row2-main-text-red') ||
                    getTextT('price', 'p.pdpprice-row2') ||
                    getTextT('price', 'span.pdpprice-row1-reg-price') ||
                    getTextT('price', 'p.pdpprice-row1') ||
                    getTextT('price', '.product-price') ||
                    getTextT('price', '[itemprop="price"]');
        }
        if (price) {
            price = String(price).replace(/[^0-9.,]/g, '').trim();
        }

        // ── 5. Images — DOM first (actual visible photos), then JSON fallback ──
        // Helper to check if URL is a placeholder image
        function isPlaceholderImg(url) {
            if (!url) return true;
            var lower = url.toLowerCase();
            return lower.indexOf('image_coming_soon') !== -1 ||
                   lower.indexOf('imagecomingsoon') !== -1 ||
                   lower.indexOf('no_image') !== -1 ||
                   lower.indexOf('noimage') !== -1 ||
                   lower.indexOf('placeholder') !== -1;
        }

        // 5a. Current Kohl's layout — hero + alt images (actual product photos on page)
        var heroImgs = [];
        var heroEls = document.querySelectorAll('.pdp-large-hero-image img');
        for (var hi = 0; hi < heroEls.length; hi++) {
            var hSrc = heroEls[hi].getAttribute('src') || heroEls[hi].getAttribute('data-src') || '';
            if (hSrc && !isPlaceholderImg(hSrc)) heroImgs.push(hSrc);
        }
        _selectorTrace.push({ field: 'images', selector: '.pdp-large-hero-image img', matched: heroImgs.length > 0, value: heroImgs.length + ' found' });

        var altImgs = [];
        var altEls = document.querySelectorAll('.pdp-large-alt-images img, .large-alt-image img');
        for (var ai = 0; ai < altEls.length; ai++) {
            var aSrc = altEls[ai].getAttribute('src') || altEls[ai].getAttribute('data-src') || '';
            if (aSrc && !isPlaceholderImg(aSrc)) altImgs.push(aSrc);
        }
        _selectorTrace.push({ field: 'images', selector: '.pdp-large-alt-images img', matched: altImgs.length > 0, value: altImgs.length + ' found' });

        images = heroImgs.concat(altImgs);

        // 5b. Legacy selectors (old Kohl's layout — carousel / slider)
        if (images.length === 0) {
            images = countImages([
                { sel: '.pdp_ver_carousel li a', attr: 'rel' },
                { sel: '.pdp-slider .slides .slider-image-box img' },
                { sel: '.pdp-slider .slides img' }
            ]);
        }

        // 5c. Thumbnail/swatch images
        if (images.length === 0) {
            var thumbEls = document.querySelectorAll('.pdp-thumbnail img, .pdp-small-images img');
            for (var ti = 0; ti < thumbEls.length; ti++) {
                var tSrc = thumbEls[ti].getAttribute('src') || '';
                if (tSrc && !isPlaceholderImg(tSrc)) images.push(tSrc);
            }
            _selectorTrace.push({ field: 'images', selector: '.pdp-thumbnail img / .pdp-small-images img', matched: images.length > 0, value: images.length + ' found' });
        }

        // 5d. SKUS from productV2JsonData (last resort — often has placeholders)
        if (images.length === 0 && productV2 && productV2.SKUS && typeof productV2.SKUS === 'object') {
            for (var skuKey in productV2.SKUS) {
                if (productV2.SKUS.hasOwnProperty(skuKey)) {
                    var skuData = productV2.SKUS[skuKey];
                    if (skuData.images && skuData.images.length > 0) {
                        var imgUrl = skuData.images[0].url || '';
                        if (imgUrl && !isPlaceholderImg(imgUrl)) {
                            var wIdx = imgUrl.indexOf('?wid');
                            if (wIdx !== -1) imgUrl = imgUrl.substring(0, wIdx);
                            images.push(imgUrl);
                        }
                    }
                }
            }
            _selectorTrace.push({ field: 'images', selector: 'productV2JsonData.SKUS[].images[0].url', matched: images.length > 0, value: images.length + ' found (from JSON)' });
        }

        // 5e. OG image fallback
        if (images.length === 0) {
            var ogImg = getAttrT('images', 'meta[property="og:image"]', 'content');
            if (ogImg && !isPlaceholderImg(ogImg)) {
                images.push(ogImg);
            }
        }

        // Clean image URLs: remove query params for full-res
        images = images.map(function(url) {
            if (url && url.indexOf('?') !== -1 && url.indexOf('kohlsimg.com') !== -1) {
                return url.split('?')[0];
            }
            return url;
        });

        // Deduplicate images
        var uniqueImgs = [];
        var seen = {};
        for (var ui = 0; ui < images.length; ui++) {
            if (images[ui] && !seen[images[ui]]) {
                seen[images[ui]] = true;
                uniqueImgs.push(images[ui]);
            }
        }
        images = uniqueImgs;

        // ── 6. DOM selectors for description ──
        if (!description) {
            description = getTextT('description', '#productDetailsTabContent .inner') ||
                          getTextT('description', '#productDetailsTabContent') ||
                          getTextT('description', '.product-detail-description') ||
                          getTextT('description', '[itemprop="description"]');
        }

        // ── 7. Vendor / Brand ──
        vendor = getTextT('vendor', '.pdp-title-container a') ||
                 getTextT('vendor', '[itemprop="brand"]') ||
                 '';

        // ── 8. SKU fallback from URL ──
        if (!sku) {
            var skuMatch = href.match(/prd-(\d+)/);
            if (skuMatch) sku = skuMatch[1];
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractFlipkart(href) {
        var title = getText('._3eAQiD') ||
                    getText('._35KyD6') ||
                    getText('body h1 span:nth-child(2)');

        var images = countImages([
            { sel: '._3aYEat ul li img' },
            { sel: '.ZqtVYK li img' }
        ]);

        var price = getText('._37U4_g') || getText('._3qQ9m1');

        var sku = getUrlParam(href, 'pid');

        return {
            title: title,
            images: images,
            price: price,
            description: '',
            sku: sku,
            vendor: ''
        };
    }

    function extractLazada(href) {
        var title = getText('.pdp-product-title');

        var images = countImages([
            { sel: '.next-slick-track img' }
        ]);

        var price = getText('.pdp-v2-product-price-content-salePrice-amount') ||
                    getText('.pdp-product-price > span:first-child');

        var description = getText('.pdp-product-desc');

        // SKU -- look for key-li elements containing "SKU"
        var sku = '';
        var keyLis = qsa('.key-li');
        for (var i = 0; i < keyLis.length; i++) {
            var liText = keyLis[i].textContent || '';
            if (liText.indexOf('SKU') !== -1) {
                // Extract value after colon or from sibling
                var parts = liText.split(':');
                if (parts.length > 1) sku = parts[1].trim();
                break;
            }
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: ''
        };
    }

    function extractBanggood(href) {
        var title = getTextT('title', '.title_strong') ||
                    getTextT('title', '.pro_right > h1') ||
                    getAttrT('title', 'h1.product-title .product-title-text', 'data-text') ||
                    getTextT('title', 'h1.product-title .product-title-text') ||
                    getMeta('og:title');

        var images = countImages([
            { sel: '.good_photo_min ul li a', attr: 'big' },
            { sel: '.pro_left .image_additional a img' },
            { sel: '.thumbnail-box ul li', attr: 'data-large' },
            { sel: '.product-image .imgList-slide ul li', attr: 'data-large' }
        ]);

        var price = getTextT('price', '.now') ||
                    getTextT('price', '.pro_price b') ||
                    getTextT('price', '.item_now_price') ||
                    getTextT('price', '.main-price') ||
                    getAttrT('price', 'meta[itemprop="price"]', 'content');
        // Banggood renders prices client-side with JS. If DOM selectors
        // return empty, the price may not be loaded yet (real scraper waits 4s).
        // Try extracting from og:description as a verification fallback.
        if (!price) {
            var ogDesc = getMeta('og:description') || '';
            var bgPriceMatch = ogDesc.match(/(?:US)?\$\s*([\d,.]+)/);
            if (bgPriceMatch) {
                price = bgPriceMatch[1];
                _selectorTrace.push({ field: 'price', selector: 'og:description regex', method: 'meta', matched: true, value: price });
            }
        }

        var descEl = qs('#J-specification .specification-box') ||
                     qs('.tab-cnt-description') ||
                     qs('#tab-description');
        var description = descEl ? descEl.textContent.trim() : '';

        // SKU from URL -- split by -p-
        var sku = '';
        var pIdx = href.indexOf('-p-');
        if (pIdx !== -1) {
            var afterP = href.substring(pIdx + 3);
            sku = afterP.split('.')[0] || afterP.split('?')[0] || afterP;
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: ''
        };
    }

    function extractWish(href) {
        // Title: Wish uses styled-components with obfuscated class names.
        // Use [class*=] partial matching (same approach as real scraper).
        var title = getTextT('title', 'div[class*="ProductItem__ProductName-"]') ||
                    getTextT('title', 'h1[class*="ProductItem__ProductName-"]') ||
                    getTextT('title', 'div[class*="PurchaseContainer__Name-"]') ||
                    getTextT('title', 'h1[class*="PurchaseContainer__Name-"]');

        // Images: thumbnails with alt="thumbnail - N", then main product image
        var images = countImages([
            { sel: '#contest-photostrip img' },
            { sel: 'div[class*="ProductItem__PhotoStripInner-"] img' },
            { sel: 'div[class*="PhotoStripInner-"] img' },
            { sel: 'img[alt^="thumbnail - "]' }
        ]);
        // Fallback: main product image (large)
        if (images.length === 0) {
            var mainImgs = qsa('div[class*="ProductContainer__"] img[alt], div[class*="ProductItem__"] img[alt]');
            for (var wi = 0; wi < mainImgs.length; wi++) {
                var wSrc = mainImgs[wi].getAttribute('src') || '';
                if (wSrc && wSrc.indexOf('contestimg.wish.com') !== -1 && wSrc.indexOf('-large') !== -1) {
                    images.push(wSrc);
                }
            }
            if (images.length > 0) {
                _selectorTrace.push({ field: 'images', selector: 'contestimg large img fallback', method: 'dom', matched: true, value: images.length + ' images' });
            }
        }

        // Price: multiple styled-component name variants
        var price = getTextT('price', '.actual-price .price') ||
                    getTextT('price', 'div[class*="ProductItem__ActualPrice-"]') ||
                    getTextT('price', 'div[class*="PurchaseContainer__ActualPrice-"]') ||
                    getTextT('price', '.afterpay-actual-price') ||
                    getTextT('price', 'div[class*="ActualPrice-"]');

        // Description
        var descEl = qs('div[class*="ProductDescriptionContainer__InlineWrapper"]') ||
                     qs('div[class*="ProductDescriptionContainer"]') ||
                     qs('.description-text');
        var description = descEl ? descEl.textContent.trim() : '';

        // SKU from URL: /product/{id}
        var sku = '';
        var wishMatch = href.match(/\/product\/([a-zA-Z0-9]+)/);
        if (wishMatch) {
            sku = wishMatch[1];
            _selectorTrace.push({ field: 'sku', selector: 'URL /product/{id}', method: 'regex', matched: true, value: sku });
        }

        // Vendor: sold by
        var vendor = getTextT('vendor', 'div[class*="MerchantInfoContainer__Name-"]') ||
                     getTextT('vendor', 'a[class*="MerchantInfo__Name-"]') || '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractLightInTheBox(href) {
        var title = getText('span[itemprop="name"]');

        var images = countImages([
            { sel: '.left .item img' },
            { sel: '#product-main .slide-item img' }
        ]);

        var price = getAttr('span[itemprop="price"]', 'content') ||
                    getText('span[itemprop="price"]');

        var descEl = qs('#prod-description-specifications') ||
                     qs('.description-container');
        var description = descEl ? descEl.textContent.trim() : '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractOverstock(href) {
        var title = getText('.product-title > h1') ||
                    getText('h1[data-cy="product-title"]') ||
                    getText('h1[data-testid="product-name"]');

        var images = countImages([
            { sel: '.thumb-frame ul li', attr: 'data-zoom-image' },
            { sel: "ul[data-testid='product-image-carousel-desktop'] img" }
        ]);

        var price = getAttr('.monetary-price-value', 'content') ||
                    getText('span#product-price-price-container');

        var descEl = qs('.description') ||
                     qs('div[data-cy="description-details"]') ||
                     qs('#accordion-product-overview');
        var description = descEl ? descEl.textContent.trim() : '';

        var vendor = getText('#brand-name > a');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: vendor
        };
    }

    function extractLtdCommodities(href) {
        var title = '';
        var images = [];
        var price = '';
        var description = '';
        var sku = '';
        var vendor = '';
        var siteVersion = 'unknown';

        // ── Detect site version: old (proprietary) vs new (Shopify) ──
        var hasOldFormat = qs('script:not([type])') && (document.body.innerHTML.indexOf('var jProductDet') !== -1 || document.body.innerHTML.indexOf('window.state = JSON.parse') !== -1);
        var hasShopifyCDN = document.body.innerHTML.indexOf('cdn/shop/') !== -1 || qs('link[href*="cdn.shopify.com"]') !== null;

        if (hasShopifyCDN) {
            siteVersion = 'shopify';
            _selectorTrace.push({ field: 'platform', selector: 'Shopify CDN detection', method: 'dom', matched: true, value: 'Site has migrated to Shopify' });
        } else if (hasOldFormat) {
            siteVersion = 'legacy';
            _selectorTrace.push({ field: 'platform', selector: 'legacy format detection', method: 'dom', matched: true, value: 'Old proprietary platform' });
        }

        // ── Title ──
        title = getTextT('title', 'div.product__title') ||
                getTextT('title', 'h1.product__title') ||
                getTextT('title', 'product-info div.product__title') ||
                getMeta('og:title') || '';

        // ── Price: Shopify layout ──
        price = getTextT('price', 'span.price__regular') ||
                getTextT('price', 'div.price span.money') ||
                getTextT('price', '#Price span.price__regular') || '';

        // ── Images: Shopify product gallery ──
        var galleryImgs = qsa('div.product__media img.w-full, slider-element div.product__media img');
        if (galleryImgs.length > 0) {
            var seenImgs = {};
            for (var gi = 0; gi < galleryImgs.length; gi++) {
                var gSrc = galleryImgs[gi].getAttribute('src') || '';
                // Normalize: remove width param for dedup
                var gKey = gSrc.replace(/[?&]width=\d+/g, '');
                if (gSrc && !seenImgs[gKey] && gSrc.indexOf('cdn/shop/') !== -1) {
                    seenImgs[gKey] = true;
                    // Ensure protocol
                    if (gSrc.indexOf('//') === 0) gSrc = 'https:' + gSrc;
                    images.push(gSrc);
                }
            }
            if (images.length > 0) {
                _selectorTrace.push({ field: 'images', selector: 'div.product__media img.w-full', method: 'dom', matched: true, value: images.length + ' Shopify gallery images' });
            }
        }

        // Fallback: old LTD format
        if (images.length === 0) {
            images = countImages([
                { sel: '#js-productdetail__cont--id .thumb-nav__link img' }
            ]);
        }

        // ── Description ──
        var descEl = qs('div.product__description') ||
                     qs('div[class*="product__description"]') ||
                     qs('.product-description');
        description = descEl ? descEl.textContent.trim() : '';

        // ── SKU: from Shopify product-info data attribute or URL ──
        var productInfo = qs('product-info[data-product-id]');
        if (productInfo) {
            sku = productInfo.getAttribute('data-product-id') || '';
            _selectorTrace.push({ field: 'sku', selector: 'product-info[data-product-id]', method: 'attr', matched: !!sku, value: sku });
        }
        if (!sku) {
            // From URL: /products/{handle}
            var ltdMatch = href.match(/\/products\/([^?#]+)/);
            if (ltdMatch) {
                sku = ltdMatch[1];
                _selectorTrace.push({ field: 'sku', selector: 'URL /products/{handle}', method: 'regex', matched: true, value: sku });
            }
        }

        // ── Vendor ──
        vendor = getTextT('vendor', 'span.product__vendor') || '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor,
            _siteVersion: siteVersion
        };
    }

    function extractBonanza(href) {
        var title = getMeta('og:title') || getText('h1');

        var images = countImages([
            { sel: '.item_image_thumbnails .image_thumbnail_container a', attr: 'href' }
        ]);

        var price = getMeta('product:price:amount');

        // Description is in an iframe -- can't access cross-origin
        var description = '';

        var vendor = getText('#seller-contact > .ellipsis');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: vendor
        };
    }

    function extractSnapdeal(href) {
        var title = getText('#title span#ebooksProductTitle') ||
                    getText('.pdp-e-i-head');

        var images = countImages([
            { sel: '#bx-pager-left-image-panel a img' },
            { sel: '#bx-slider-left-image-panel img' }
        ]);

        var price = getText('.guild_priceblock_value') ||
                    getText('.payBlkBig');

        var descEl = qs('.detailssubbox') || qs('#productDescription');
        var description = descEl ? descEl.textContent.trim() : '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractSaleyee(href) {
        var title = getText('.goods-tit h1');

        var images = countImages([
            { sel: '.magnifier-line ul li img' }
        ]);

        var price = getText('.currPrice');

        var description = getText('.choose_description');
        var sku = getText('.choose_sku');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: ''
        };
    }

    function extractAllstarhealth(href) {
        var title = getText('.product_detail_cntr .titl_txt');

        var images = countImages([
            { sel: '.product_detail_cntr .prd_logo img' }
        ]);

        var price = getAttr('meta[itemprop="price"]', 'content');

        var descEl = qs('#details_tab_content') || qs('#prodctDtal');
        var description = descEl ? descEl.textContent.trim() : '';

        // SKU from URL -- split by de_p/
        var sku = '';
        var dpIdx = href.indexOf('de_p/');
        if (dpIdx !== -1) {
            var afterDp = href.substring(dpIdx + 5);
            sku = afterDp.split('/')[0] || afterDp.split('?')[0] || afterDp;
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: ''
        };
    }

    function extractJD(href) {
        var title = getText('.sku-name') ||
                    getText('#name h1') ||
                    getText('.product-name h1');

        var images = countImages([
            { sel: '.spec-list ul > li img' },
            { sel: '#spec-list ul > li img' }
        ]);

        var price = getText('.p-price .price') ||
                    getText('.price-item:nth-child(2) .value');

        var descEl = qs('.p-parameter') || qs('#details');
        var description = descEl ? descEl.textContent.trim() : '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractAlibaba(href) {
        var title = '';
        var images = [];
        var price = '';
        var description = '';

        // Try embedded JSON first
        var scripts = document.querySelectorAll('script');
        for (var i = 0; i < scripts.length; i++) {
            var text = scripts[i].textContent || '';
            if (text.indexOf('window.__INIT_DATA') !== -1 || text.indexOf('detailData') !== -1) {
                // Complex embedded JSON -- attempt basic extraction
                var titleMatch = text.match(/"subject"\s*:\s*"([^"]+)"/);
                if (titleMatch) title = titleMatch[1];
                var priceMatch = text.match(/"price"\s*:\s*"([^"]+)"/);
                if (priceMatch) price = priceMatch[1];
                break;
            }
        }

        // Fallback DOM images
        if (images.length === 0) {
            images = countImages([
                { sel: '.widget-detail-booth-image ul li img' }
            ]);
        }

        // Fallback DOM title
        if (!title) {
            title = getText('h1') || getMeta('og:title');
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractRosegal(href) {
        var title = getText('#js_goodTitle');

        var images = countImages([
            { sel: '.goods_imgshow_thumb_wrap ul li', attr: 'data-zoomimg' }
        ]);

        var price = getMeta('product:price:amount');

        var description = getText('.xxkkk');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractTrendsgal(href) {
        var title = getText('.titleMask');

        var images = countImages([
            { sel: '.js_scrollableDiv .thumbnail_list img', attr: 'bigimg' }
        ]);

        var price = getText('#unit_price');

        var description = getText('.xxkkk');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractEmmacloth(href) {
        var title = getText('.good_descright h1') ||
                    getText('h1[itemprop="name"]');

        var images = countImages([
            { sel: '.otheImg_li img', attr: 'imgb' },
            { sel: '.product-single__image-wrapper img', attr: 'data-zoom' }
        ]);

        var price = getAttr('#member_price_u', 'price') ||
                    getAttr('span#ProductPrice', 'content');

        var descEl = qs('div[itemprop="description"]');
        var description = descEl ? descEl.textContent.trim() : '';

        var sku = getText('#productCodeSpan');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: ''
        };
    }

    function extractCJDropshipping(href) {
        var title = getText('#cjProductInfoRightContainer h1') ||
                    getText('#pd-merchName');

        var images = countImages([
            { sel: '#slides img' },
            { sel: '#topNav img' }
        ]);

        // Price -- try priceBox div or fallback
        var price = '';
        var priceBoxEl = qs('.priceBox') || qs('[class*="priceBox"]');
        if (priceBoxEl) {
            price = priceBoxEl.textContent.trim();
        }
        if (!price) {
            price = getText('#merch-price');
        }

        var descEl = qs('#description-description') || qs('#pd-description');
        var description = descEl ? descEl.textContent.trim() : '';

        // SKU
        var sku = '';
        var spuEl = qs('.spu') || qs('[class*="spu"]');
        if (spuEl) {
            sku = spuEl.textContent.trim();
        }
        if (!sku) {
            sku = getText('#merch-sku');
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: ''
        };
    }

    function extractTanga(href) {
        var title = getText('h1');

        var images = countImages([
            { sel: '.images-thumbnails li a img' },
            { sel: '.full-size-image img' }
        ]);

        var price = getText('.active-price .price') ||
                    getText('.price');

        var description = getText('.product-details');

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    function extractEtsy(href) {
        var title = getTextT('title', '#listing-title-small') ||
                    getTextT('title', "div[data-component='listing-page-title-component'] h1") ||
                    getTextT('title', '#listing-page-cart h1.wt-line-height-tight') ||
                    getTextT('title', '#listing-page-cart h1.wt-break-word') ||
                    getTextT('title', '.listing-title');

        var images = countImages([
            { sel: 'div[data-component="listing-page-image-carousel"] .carousel-pane img' },
            { sel: '.listing-page__carousel .carousel .carousel-pane img' },
            { sel: '#image-main ul li img' }
        ]);

        // ── Price ──
        var price = '';
        var priceEl = qs('[data-buy-box-listing-price]') ||
                      qs('p[class*="wt-text-title-03"]') ||
                      qs('.wt-text-title-03');
        if (priceEl) {
            price = priceEl.textContent.trim();
            _selectorTrace.push({ field: 'price', selector: '[data-buy-box-listing-price] / .wt-text-title-03', method: 'text', matched: true, value: price.substring(0, 80) });
        } else {
            _selectorTrace.push({ field: 'price', selector: '[data-buy-box-listing-price] / .wt-text-title-03', method: 'text', matched: false, value: '' });
        }
        if (!price) {
            price = getAttrT('price', 'meta[property="product:price:amount"]', 'content') || '';
        }

        // ── Description ──
        var descEl = qs('#product-description-content-toggle') ||
                     qs('.description') ||
                     qs('#description-text') ||
                     qs('div[data-id="description-text"]');
        var description = descEl ? descEl.textContent.trim() : '';

        // ── Vendor ──
        var vendor = getTextT('vendor', '.shop-name a') ||
                     getTextT('vendor', '.wt-text-link[href*="/shop/"]') ||
                     getTextT('vendor', '#shop-info a[href*="/shop/"]') ||
                     getTextT('vendor', 'a[href*="/shop/"] span.wt-text-title-small') || '';

        // ── Embedded Etsy Context data (buyBoxAppData) — variant pricing ──
        var variantPricing = [];
        var variantPricingSource = '';
        var etsyContextData = null;

        // Try to find Etsy.Context embedded data
        var scriptTags = document.querySelectorAll('script');
        for (var si = 0; si < scriptTags.length; si++) {
            var sText = scriptTags[si].textContent || '';
            if (sText.length < 100) continue;

            // Pattern 1: Etsy.Context={...}
            if (sText.indexOf('Etsy.Context=') > -1 && sText.indexOf('"is_mobile":') > 0 && sText.indexOf('Etsy.Context.data=') < 0) {
                try {
                    var sp1 = sText.indexOf('Etsy.Context=') + 13;
                    var jsonStr1 = sText.substring(sp1);
                    if (jsonStr1.charAt(jsonStr1.length - 1) === ';') jsonStr1 = jsonStr1.substring(0, jsonStr1.length - 1);
                    if (jsonStr1.indexOf('\\"') > -1) jsonStr1 = jsonStr1.replace(/\\"/g, '"');
                    etsyContextData = JSON.parse(jsonStr1);
                    variantPricingSource = 'Etsy.Context';
                } catch(e) {}
                break;
            }

            // Pattern 2: Etsy.Context.data=assign({...}, {...})
            if (sText.indexOf('Etsy.Context.data=assign') > -1 && sText.indexOf('"is_mobile":') > 0) {
                // This is for currency detection — not full product data
                continue;
            }

            // Pattern 3: Etsy.Context.data : {}, {...}
            if (sText.indexOf('Etsy.Context=') > -1 && sText.indexOf('Etsy.Context.data=') > -1 && sText.indexOf('"is_mobile":') > 0) {
                try {
                    var sp3 = sText.indexOf('Etsy.Context.data : {},') + 24;
                    var ep3 = sText.indexOf('});', sp3) + 1;
                    var jsonStr3 = sText.substring(sp3, ep3);
                    if (jsonStr3.charAt(jsonStr3.length - 1) === ';') jsonStr3 = jsonStr3.substring(0, jsonStr3.length - 1);
                    if (jsonStr3.indexOf('\\"') > -1) jsonStr3 = jsonStr3.replace(/\\"/g, '"');
                    etsyContextData = JSON.parse(jsonStr3);
                    variantPricingSource = 'Etsy.Context.data';
                } catch(e) {}
                break;
            }
        }

        // Fallback: #rawContextData element
        if (!etsyContextData) {
            var rawEl = qs('#rawContextData');
            if (rawEl) {
                try {
                    etsyContextData = JSON.parse(rawEl.textContent.trim());
                    variantPricingSource = '#rawContextData';
                } catch(e) {}
            }
        }

        // ── Parse buyBoxAppData for variant options and prices ──
        var variantOptions = [];
        var variantPriceType = 'unknown';

        if (etsyContextData) {
            _selectorTrace.push({ field: 'etsy_context', selector: 'Etsy embedded JSON (' + variantPricingSource + ')', method: 'script_parse', matched: true, value: 'found' });

            var bbData = null;
            if (etsyContextData.data && etsyContextData.data.buyBoxAppData) {
                bbData = etsyContextData.data.buyBoxAppData;
            } else if (etsyContextData.buyBoxAppData) {
                bbData = etsyContextData.buyBoxAppData;
            }

            if (bbData) {
                _selectorTrace.push({ field: 'buyBoxAppData', selector: 'buyBoxAppData', method: 'json_key', matched: true, value: Object.keys(bbData).join(', ') });

                // Extract variant names from apiResourcePublicUISelects
                if (bbData.variations && bbData.variations.apiResourcePublicUISelects) {
                    var uiSelects = bbData.variations.apiResourcePublicUISelects;
                    for (var vi = 0; vi < uiSelects.length; vi++) {
                        var optGroup = { name: uiSelects[vi].label || 'Option ' + (vi+1), values: [] };
                        if (uiSelects[vi].options) {
                            for (var oi = 0; oi < uiSelects[vi].options.length; oi++) {
                                optGroup.values.push(uiSelects[vi].options[oi].display_value || '');
                            }
                        }
                        variantOptions.push(optGroup);
                    }
                }

                // Check for offerings / inventoryData with per-variant prices
                var offerings = bbData.offerings || bbData.inventory || null;
                if (!offerings && bbData.listingAttributes) {
                    offerings = bbData.listingAttributes.offerings || null;
                }
                if (offerings && Array.isArray(offerings)) {
                    _selectorTrace.push({ field: 'variant_pricing', selector: 'buyBoxAppData.offerings[]', method: 'json_key', matched: true, value: offerings.length + ' offerings' });
                    for (var ofi = 0; ofi < Math.min(offerings.length, 30); ofi++) {
                        var off = offerings[ofi];
                        var offPrice = '';
                        if (off.price) {
                            offPrice = typeof off.price === 'object' ? (off.price.amount || off.price.raw || off.price.value || '') : off.price;
                            // Etsy sometimes stores price in cents as integer
                            if (typeof offPrice === 'number' && offPrice > 100) offPrice = (offPrice / 100).toFixed(2);
                        }
                        var offLabel = '';
                        if (off.label) offLabel = off.label;
                        else if (off.variation_data) {
                            var vParts = [];
                            for (var vdi = 0; vdi < off.variation_data.length; vdi++) {
                                vParts.push(off.variation_data[vdi].display_value || off.variation_data[vdi].value || '');
                            }
                            offLabel = vParts.join(' / ');
                        }
                        variantPricing.push({ label: offLabel, price: String(offPrice), quantity: off.quantity || '' });
                    }
                    variantPriceType = 'embedded_offerings';
                } else {
                    _selectorTrace.push({ field: 'variant_pricing', selector: 'buyBoxAppData.offerings[]', method: 'json_key', matched: false, value: '' });
                }
            } else {
                _selectorTrace.push({ field: 'buyBoxAppData', selector: 'buyBoxAppData', method: 'json_key', matched: false, value: '' });
            }
        } else {
            _selectorTrace.push({ field: 'etsy_context', selector: 'Etsy embedded JSON (Etsy.Context / #rawContextData)', method: 'script_parse', matched: false, value: '' });
        }

        // ── Variant pricing from DOM <select> options (fallback) ──
        if (variantPricing.length === 0) {
            var selectEls = document.querySelectorAll('#listing-page-cart .wt-select__element, #listing-page-cart select');
            var hasInlinePrice = false;
            var priceOptionCount = 0;

            for (var sei = 0; sei < selectEls.length; sei++) {
                var selEl = selectEls[sei];
                if (selEl.id && selEl.id.indexOf('quantity') > -1) continue;
                var opts = selEl.querySelectorAll('option');

                for (var optI = 0; optI < opts.length; optI++) {
                    var optText = (opts[optI].textContent || '').trim();
                    var optVal = opts[optI].value || '';
                    if (!optVal) continue;

                    // Check for inline price in option text: "Blue (USD $19.99)" or "($19.99) Blue"
                    var inlinePriceMatch = optText.match(/\(([A-Z]{3}|\$|\u20ac|\u00a3)\s*[\$\u20ac\u00a3]?\s*([\d,.]+)\)/) ||
                                           optText.match(/\(([\d,.]+)\s*([A-Z]{3}|\$|\u20ac|\u00a3)\)/);
                    if (inlinePriceMatch) {
                        hasInlinePrice = true;
                        priceOptionCount++;
                        var inlineP = inlinePriceMatch[2] || inlinePriceMatch[1];
                        var optName = optText.replace(/\([^)]*\)/, '').trim();
                        variantPricing.push({ label: optName, price: inlineP, source: 'select_inline' });
                    }
                }
            }

            if (hasInlinePrice) {
                variantPriceType = 'select_inline';
                _selectorTrace.push({ field: 'variant_pricing', selector: 'select option text (inline)', method: 'text_parse', matched: true, value: variantPricing.length + ' found' });
            } else if (selectEls.length > 0) {
                // Has selects but no prices in text — means fixed price or AJAX-loaded
                var selectCount = 0;
                for (var sc = 0; sc < selectEls.length; sc++) {
                    if (!selectEls[sc].id || selectEls[sc].id.indexOf('quantity') === -1) selectCount++;
                }
                if (selectCount > 1) {
                    variantPriceType = 'ajax_required';
                    _selectorTrace.push({ field: 'variant_pricing', selector: 'variant pricing type', method: 'detection', matched: true, value: 'AJAX-based (slow — requires cycling through each option)' });
                } else if (selectCount === 1) {
                    variantPriceType = 'fixed_price';
                    _selectorTrace.push({ field: 'variant_pricing', selector: 'variant pricing type', method: 'detection', matched: true, value: 'Fixed price (all variants same price)' });
                }
            }
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: vendor,
            variants: variantOptions,
            variantPricing: variantPricing,
            variantPriceType: variantPriceType,
            variantPricingSource: variantPricingSource,
            etsyContextKeys: etsyContextData ? Object.keys(etsyContextData).slice(0, 20).join(', ') : '',
            buyBoxKeys: (function() {
                if (!etsyContextData) return '';
                var bb = (etsyContextData.data && etsyContextData.data.buyBoxAppData) || etsyContextData.buyBoxAppData;
                return bb ? Object.keys(bb).join(', ') : '';
            })()
        };
    }

    function extractShopee(href) {

        // ── Title: h1 first (real product title), og:title is generic "Shopee Singapore..." ──
        var title = getTextT('title', 'h1') || '';
        // og:title is usually just "Shopee Singapore | ..." — only use as last resort
        if (!title || title.indexOf('Shopee') === 0) {
            var ogTitle = getMeta('og:title') || '';
            if (ogTitle && ogTitle.indexOf('Shopee') < 0) {
                title = ogTitle;
                _selectorTrace.push({ field: 'title', selector: 'og:title', method: 'meta', matched: true, value: title.substring(0, 60) });
            }
        }

        // ── Price: multiple fallback selectors (Shopee obfuscates class names frequently) ──
        var price = getTextT('price', '.flex.items-center._2n_9_X .flex.items-center ._3n5NQx') ||
                    getTextT('price', '.flex.flex-column .flex.items-center ._3n5NQx') || '';

        // Shopee changes class names often — try finding the price element near the product title
        if (!price) {
            // Look for price spans containing currency symbols near the product info area
            var priceEls = qsa('#main span, .page-product span, section.flex span');
            for (var pi = 0; pi < priceEls.length; pi++) {
                var pText = (priceEls[pi].textContent || '').trim();
                // Match price patterns like $1.50, ₫50.000, RM12.90, ₹499
                if (pText.match(/^[\$£€₹₫₱฿₪¥]?\s*[\d,.]+$|^[A-Z]{1,3}\s*[\d,.]+$/) && pText.length < 20) {
                    // Confirm it's near the top product area (not in recommendation carousel)
                    var parentEl = priceEls[pi].parentElement;
                    var inCarousel = false;
                    for (var pc = 0; pc < 5 && parentEl; pc++) {
                        if (parentEl.tagName === 'OL' || parentEl.tagName === 'UL' ||
                            (parentEl.className && parentEl.className.indexOf && parentEl.className.indexOf('carousel') > -1)) {
                            inCarousel = true; break;
                        }
                        parentEl = parentEl.parentElement;
                    }
                    if (!inCarousel) {
                        price = pText;
                        _selectorTrace.push({ field: 'price', selector: 'span (price pattern match)', method: 'dom-scan', matched: true, value: price });
                        break;
                    }
                }
            }
        }

        // Schema.org JSON-LD fallback for price
        if (!price) {
            var jsonLdEls = qsa('head script[type="application/ld+json"]');
            for (var ji = 0; ji < jsonLdEls.length; ji++) {
                var jTxt = jsonLdEls[ji].textContent || '';
                if (jTxt.indexOf('"Product"') > -1) {
                    try {
                        var jObj = JSON.parse(jTxt);
                        if (jObj && jObj.offers) {
                            price = jObj.offers.lowPrice || jObj.offers.price || '';
                            if (price) {
                                price = String(price);
                                _selectorTrace.push({ field: 'price', selector: 'JSON-LD offers.lowPrice/price', method: 'jsonld', matched: true, value: price });
                            }
                        }
                    } catch(e) {}
                    break;
                }
            }
        }

        // ── Images: use real scraper selectors for susercontent.com product images ──
        var images = [];
        var imgSeen = {};

        // Modern Shopee layout: thumbnails in .airUhU or .page-product
        var imgSels = [
            '.page-product .airUhU img',
            'img.uXN1L5',
            'img.RIhds1',
            'section.product-briefing picture img',
            '.product-image img',
            'div[class*="image-carousel"] img'
        ];
        for (var si = 0; si < imgSels.length; si++) {
            var els = qsa(imgSels[si]);
            for (var ei = 0; ei < els.length; ei++) {
                var src = els[ei].getAttribute('src') || '';
                if (!src || src.indexOf('susercontent.com') < 0) continue;
                // Normalize: remove _tn suffix and query params for dedup
                var normSrc = src.replace(/_tn$/, '').split('?')[0];
                if (!imgSeen[normSrc]) {
                    imgSeen[normSrc] = true;
                    images.push(src);
                }
            }
            if (images.length > 0) {
                _selectorTrace.push({ field: 'images', selector: imgSels[si], method: 'dom', matched: true, value: images.length + ' product images' });
                break;
            }
        }

        // ── SKU: extract from URL pattern i.{shop_id}.{item_id} ──
        var sku = '';
        var skuMatch = href.match(/[-.]i\.(\d+)\.(\d+)/);
        if (skuMatch) {
            sku = skuMatch[2]; // item_id
            _selectorTrace.push({ field: 'sku', selector: 'URL i.{shop_id}.{item_id}', method: 'regex', matched: true, value: 'item=' + sku + ' shop=' + skuMatch[1] });
        }
        // Fallback: Schema.org productID
        if (!sku) {
            var jsonLdEls2 = qsa('head script[type="application/ld+json"]');
            for (var ji2 = 0; ji2 < jsonLdEls2.length; ji2++) {
                var jTxt2 = jsonLdEls2[ji2].textContent || '';
                if (jTxt2.indexOf('"Product"') > -1) {
                    try {
                        var jObj2 = JSON.parse(jTxt2);
                        if (jObj2 && jObj2.productID) {
                            sku = String(jObj2.productID);
                            _selectorTrace.push({ field: 'sku', selector: 'JSON-LD productID', method: 'jsonld', matched: true, value: sku });
                        }
                    } catch(e) {}
                    break;
                }
            }
        }

        // ── Vendor: shop name from the seller link area ──
        var vendor = '';
        // Shopee shows the shop name near an "icon shop" image or in a link to the shop
        var shopLink = qs('a[href*="/shop/"] img[alt*="shop"]');
        if (shopLink) {
            var shopContainer = shopLink.closest('div');
            if (shopContainer) {
                var shopNameEl = shopContainer.querySelector('a, span');
                if (shopNameEl) vendor = shopNameEl.textContent.trim();
            }
        }
        if (!vendor) {
            // Look for the shop name text near "click here to visit shop"
            var visitShopImg = qs('img[alt*="visit shop"]');
            if (visitShopImg) {
                var shopParent = visitShopImg.closest('a');
                if (shopParent && shopParent.previousElementSibling) {
                    vendor = shopParent.previousElementSibling.textContent.trim();
                }
            }
        }
        if (vendor) {
            _selectorTrace.push({ field: 'vendor', selector: 'shop link area', method: 'dom', matched: true, value: vendor });
        }

        // ── Description ──
        var description = '';
        var descEl = qs('.product-detail.page-product__detail');
        if (descEl) {
            description = descEl.textContent.trim();
            _selectorTrace.push({ field: 'description', selector: '.product-detail.page-product__detail', method: 'text', matched: true, value: description.substring(0, 60) });
        }
        if (!description) {
            description = getText('.product-detail') || '';
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractTemu(href) {

        // ── Parse window.rawData from inline script (same as real scraper's parseTemuRawData) ──
        var rawData = null;
        var scripts = qsa('script');
        for (var si = 0; si < scripts.length; si++) {
            var sTxt = scripts[si].textContent || '';
            if (sTxt.indexOf('window.rawData') > -1) {
                var rdStart = sTxt.indexOf('window.rawData') + 15;
                var rdEnd = sTxt.indexOf(';document.dispatchEvent');
                if (rdEnd < 0) rdEnd = sTxt.indexOf(';\n', rdStart);
                if (rdEnd > rdStart) {
                    var rdStr = sTxt.substring(rdStart, rdEnd);
                    try { rawData = JSON.parse(rdStr); } catch(e) {}
                }
                _selectorTrace.push({ field: 'rawData', selector: 'script:contains(window.rawData)', method: 'script-parse', matched: !!rawData, value: rawData ? 'parsed OK' : 'parse failed' });
                break;
            }
        }

        // Fallback: check localStorage for intercepted data
        if (!rawData) {
            try {
                var storedData = localStorage.getItem('importifyTemuData');
                if (storedData) {
                    rawData = JSON.parse(storedData);
                    _selectorTrace.push({ field: 'rawData', selector: 'localStorage importifyTemuData', method: 'storage', matched: true, value: 'from interceptor' });
                }
            } catch(e) {}
        }

        // ── Title ──
        var title = '';
        if (rawData && rawData.store && rawData.store.goods && rawData.store.goods.goodsName) {
            title = rawData.store.goods.goodsName;
            _selectorTrace.push({ field: 'title', selector: 'rawData.store.goods.goodsName', method: 'json', matched: true, value: title.substring(0, 60) });
        } else if (rawData && rawData.goods && rawData.goods.goods_name) {
            title = rawData.goods.goods_name;
            _selectorTrace.push({ field: 'title', selector: 'rawData.goods.goods_name', method: 'json', matched: true, value: title.substring(0, 60) });
        }
        if (!title) {
            title = getTextT('title', 'h1') || getMeta('og:title') || '';
        }

        // ── Price: rawData first, then DOM ──
        var price = '';
        if (rawData && rawData.store && rawData.store.goods && rawData.store.goods.minOnSalePriceStr) {
            price = rawData.store.goods.minOnSalePriceStr;
            _selectorTrace.push({ field: 'price', selector: 'rawData.store.goods.minOnSalePriceStr', method: 'json', matched: true, value: price });
        } else if (rawData && rawData.goods && rawData.goods.min_on_sale_price_str) {
            price = rawData.goods.min_on_sale_price_str;
            _selectorTrace.push({ field: 'price', selector: 'rawData.goods.min_on_sale_price_str', method: 'json', matched: true, value: price });
        }
        if (!price) {
            price = getTextT('price', 'span[data-type="price"]') || '';
        }

        // ── SKU: JSON-LD first, then rawData ──
        var sku = '';
        var jsonLdEls = qsa('head script[type="application/ld+json"]');
        for (var ji = 0; ji < jsonLdEls.length; ji++) {
            var jTxt = jsonLdEls[ji].textContent || '';
            if (jTxt.indexOf('"@type":"Product"') > -1 || jTxt.indexOf('"@type": "Product"') > -1) {
                try {
                    var jObj = JSON.parse(jTxt);
                    if (jObj && jObj.inProductGroupWithID) {
                        sku = String(jObj.inProductGroupWithID);
                        _selectorTrace.push({ field: 'sku', selector: 'JSON-LD inProductGroupWithID', method: 'jsonld', matched: true, value: sku });
                    }
                } catch(e) {}
                break;
            }
        }
        if (!sku && rawData && rawData.store && rawData.store.goods && rawData.store.goods.itemId) {
            sku = String(rawData.store.goods.itemId);
            _selectorTrace.push({ field: 'sku', selector: 'rawData.store.goods.itemId', method: 'json', matched: true, value: sku });
        }
        // Fallback: goods_id from URL
        if (!sku) {
            var gidMatch = href.match(/goods_id=(\d+)/);
            if (gidMatch) {
                sku = gidMatch[1];
                _selectorTrace.push({ field: 'sku', selector: 'URL goods_id param', method: 'regex', matched: true, value: sku });
            }
        }

        // ── Images: rawData first (product images only), then DOM ──
        var images = [];
        var imgSeen = {};
        if (rawData && rawData.store && rawData.store.preloadFirstImgList && rawData.store.preloadFirstImgList.length > 0) {
            for (var ii = 0; ii < rawData.store.preloadFirstImgList.length; ii++) {
                var imgItem = rawData.store.preloadFirstImgList[ii];
                var imgUrl = typeof imgItem === 'string' ? imgItem : (imgItem.url || '');
                if (imgUrl && !imgSeen[imgUrl]) { imgSeen[imgUrl] = true; images.push(imgUrl); }
            }
            _selectorTrace.push({ field: 'images', selector: 'rawData.store.preloadFirstImgList', method: 'json', matched: true, value: images.length + ' images' });
        }
        if (images.length === 0 && rawData && rawData.goods && rawData.goods.gallery && rawData.goods.gallery.length > 0) {
            for (var gi = 0; gi < rawData.goods.gallery.length; gi++) {
                var gItem = rawData.goods.gallery[gi];
                var gUrl = typeof gItem === 'string' ? gItem : (gItem.url || '');
                if (gUrl && !imgSeen[gUrl]) { imgSeen[gUrl] = true; images.push(gUrl); }
            }
            _selectorTrace.push({ field: 'images', selector: 'rawData.goods.gallery', method: 'json', matched: true, value: images.length + ' images' });
        }
        // DOM fallback: product thumbnails only (not all #leftContent imgs)
        if (images.length === 0) {
            var thumbImgs = qsa('#leftContent div[class*="thumbInner"] div img, #leftContent div[aria-label="Goods image"] img');
            for (var ti = 0; ti < thumbImgs.length; ti++) {
                var tSrc = thumbImgs[ti].getAttribute('src') || '';
                if (tSrc) {
                    tSrc = tSrc.split('?')[0];
                    if (!imgSeen[tSrc]) { imgSeen[tSrc] = true; images.push(tSrc); }
                }
            }
            if (images.length > 0) {
                _selectorTrace.push({ field: 'images', selector: '#leftContent thumb/goods img', method: 'dom', matched: true, value: images.length + ' images' });
            }
        }

        // ── Description ──
        var description = '';
        if (rawData && rawData.description && rawData.description.items && rawData.description.items.length > 0) {
            var descParts = [];
            for (var di = 0; di < rawData.description.items.length; di++) {
                if (rawData.description.items[di].values) descParts.push(rawData.description.items[di].values);
            }
            description = descParts.join('; ');
            _selectorTrace.push({ field: 'description', selector: 'rawData.description.items', method: 'json', matched: true, value: description.substring(0, 60) });
        }

        // ── Vendor ──
        var vendor = '';
        if (rawData && rawData.store && rawData.store.storeName) {
            vendor = rawData.store.storeName;
            _selectorTrace.push({ field: 'vendor', selector: 'rawData.store.storeName', method: 'json', matched: true, value: vendor });
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor,
            _rawDataFound: !!rawData
        };
    }

    function extractShein(href) {
        var title = getTextT('title', '.product-intro__head-name') ||
                    getTextT('title', 'h1.name') ||
                    getTextT('title', 'h4.name');

        var images = countImages([
            { sel: '.vertical-wrap img', attr: 'data-src' },
            { sel: '.crop-image-container', attr: 'data-before-crop-src' }
        ]);

        // Price: try DOM selectors first
        var price = getTextT('price', '.ProductIntroHeadPrice__head-mainprice .original') ||
                    getAttrT('price', '.ProductIntroHeadPrice__head-mainprice .original', 'aria-label') ||
                    getTextT('price', '.price-estimated-percent__container .price-estimated-percent__price') ||
                    getTextT('price', '.goodsd-right .price > div div:first-child') ||
                    getTextT('price', '.product-intro__head-price span') ||
                    getTextT('price', '.product-intro__PriceBannerType .price-estimated-percent__price');

        // Price fallback: parse productIntroData from inline script (how the real scraper does it)
        if (!price) {
            var scripts = qsa('script');
            for (var si = 0; si < scripts.length; si++) {
                var scriptText = scripts[si].textContent || '';
                if (scriptText.indexOf('productIntroData') !== -1) {
                    _selectorTrace.push({ field: 'price', selector: 'script:contains(productIntroData)', method: 'script-parse', matched: true, value: 'found script' });
                    try {
                        var parts = scriptText.split('productIntroData"');
                        var chunk = parts[parts.length - 1].trim();
                        // Cut at 'abt:' boundary
                        var abtIdx = chunk.indexOf('abt:');
                        if (abtIdx > 0) chunk = chunk.substring(0, abtIdx).trim();
                        // Remove trailing comma
                        if (chunk.charAt(chunk.length - 1) === ',') chunk = chunk.substring(0, chunk.length - 1);
                        var introData = safeParseJSON(chunk);
                        if (introData && introData.priceInfo) {
                            if (introData.priceInfo.salePrice && introData.priceInfo.salePrice.amount) {
                                price = String(introData.priceInfo.salePrice.amount);
                                _selectorTrace.push({ field: 'price', selector: 'productIntroData.priceInfo.salePrice.amount', method: 'script-parse', matched: true, value: price });
                            } else if (introData.priceInfo.retailPrice && introData.priceInfo.retailPrice.amount) {
                                price = String(introData.priceInfo.retailPrice.amount);
                                _selectorTrace.push({ field: 'price', selector: 'productIntroData.priceInfo.retailPrice.amount', method: 'script-parse', matched: true, value: price });
                            }
                        }
                    } catch(e) {
                        _selectorTrace.push({ field: 'price', selector: 'productIntroData parse', method: 'script-parse', matched: false, value: 'parse error: ' + e.message });
                    }
                    break;
                }
            }
            if (!price) {
                _selectorTrace.push({ field: 'price', selector: 'script:contains(productIntroData)', method: 'script-parse', matched: false, value: 'not found' });
            }
        }

        // Price fallback: JSON-LD ProductGroup → hasVariant[0].offers
        if (!price) {
            var jsonLdEls = qsa('script[type="application/ld+json"]');
            for (var ji = 0; ji < jsonLdEls.length; ji++) {
                var jTxt = jsonLdEls[ji].textContent || '';
                if (jTxt.indexOf('"ProductGroup"') !== -1 || jTxt.indexOf('"Product"') !== -1) {
                    var jparsed = safeParseJSON(jTxt);
                    if (jparsed && jparsed.hasVariant && Array.isArray(jparsed.hasVariant) && jparsed.hasVariant.length > 0) {
                        var firstVariant = jparsed.hasVariant[0];
                        if (firstVariant.offers) {
                            var offer = Array.isArray(firstVariant.offers) ? firstVariant.offers[0] : firstVariant.offers;
                            if (offer && offer.price) {
                                price = String(offer.price);
                                _selectorTrace.push({ field: 'price', selector: 'JSON-LD ProductGroup.hasVariant[0].offers.price', method: 'jsonld', matched: true, value: price });
                            }
                        }
                    }
                }
            }
        }

        // Description
        var description = '';
        var descEl = qs('.product-intro__attr-wrap');
        if (descEl) {
            description = descEl.textContent.trim();
            _selectorTrace.push({ field: 'description', selector: '.product-intro__attr-wrap', method: 'text', matched: true, value: description.substring(0, 60) });
        } else {
            _selectorTrace.push({ field: 'description', selector: '.product-intro__attr-wrap', method: 'text', matched: false, value: '' });
        }
        // Description fallback: JSON-LD
        if (!description) {
            var jsonLdEls2 = qsa('script[type="application/ld+json"]');
            for (var ji2 = 0; ji2 < jsonLdEls2.length; ji2++) {
                var jTxt2 = jsonLdEls2[ji2].textContent || '';
                var jp2 = safeParseJSON(jTxt2);
                if (jp2 && jp2.description) {
                    description = jp2.description;
                    _selectorTrace.push({ field: 'description', selector: 'JSON-LD description', method: 'jsonld', matched: true, value: description.substring(0, 60) });
                    break;
                }
            }
        }

        // SKU: extract from URL (-p-NNNNN.html)
        var sku = '';
        var skuMatch = href.match(/-p-(\d+)\.html/);
        if (skuMatch) {
            sku = skuMatch[1];
            _selectorTrace.push({ field: 'sku', selector: 'URL path -p-ID.html', method: 'regex', matched: true, value: sku });
        }

        // Vendor/Brand: JSON-LD brand
        var vendor = '';
        var jsonLdEls3 = qsa('script[type="application/ld+json"]');
        for (var ji3 = 0; ji3 < jsonLdEls3.length; ji3++) {
            var jTxt3 = jsonLdEls3[ji3].textContent || '';
            var jp3 = safeParseJSON(jTxt3);
            if (jp3 && jp3.brand) {
                vendor = jp3.brand.name || jp3.brand || '';
                if (vendor) {
                    _selectorTrace.push({ field: 'vendor', selector: 'JSON-LD brand.name', method: 'jsonld', matched: true, value: vendor });
                    break;
                }
            }
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractAmazon(href) {
        var title = getTextT('title', '#productTitle') ||
                    getTextT('title', '#ebooksProductTitle') ||
                    getTextT('title', '#title');

        // ── Images: try hi-res from colorImages embedded JS first ──
        var images = [];
        var imageSource = 'none';
        var colorImagesData = null;
        try {
            var imgScripts = qsa('#imageBlockVariations_feature_div script, #imageBlock script, #colorImages script');
            for (var isi = 0; isi < imgScripts.length; isi++) {
                var isTxt = imgScripts[isi].textContent || '';
                // Pattern 1: jQuery.parseJSON('...')  (amazon.js primary method)
                if (isTxt.indexOf("jQuery.parseJSON('") !== -1) {
                    var jqStart = isTxt.indexOf("jQuery.parseJSON('") + 18;
                    var jqEnd = isTxt.indexOf("');", jqStart);
                    if (jqEnd > jqStart) {
                        var jqStr = isTxt.substring(jqStart, jqEnd).replace(/\\'/g, "'");
                        try { colorImagesData = JSON.parse(jqStr); } catch(e) {}
                    }
                }
                // Pattern 2: 'colorImages': { ... }
                if (!colorImagesData && isTxt.indexOf("'colorImages'") !== -1) {
                    var ciMatch = isTxt.match(/'colorImages'\s*:\s*(\{[^}]+\{[\s\S]*?\}\s*\][\s\S]*?\})/);
                    if (ciMatch) {
                        try { colorImagesData = JSON.parse(ciMatch[1].replace(/'/g, '"')); } catch(e) {}
                    }
                }
                if (colorImagesData) break;
            }

            if (colorImagesData) {
                // Find the right color key: landingAsinColor or 'initial'
                var colorKey = colorImagesData.landingAsinColor || 'initial';
                var colorArr = colorImagesData.colorImages ? colorImagesData.colorImages[colorKey] : (colorImagesData[colorKey] || null);
                if (!colorArr) {
                    // Try first available key in colorImages
                    var ciKeys = colorImagesData.colorImages ? Object.keys(colorImagesData.colorImages) : Object.keys(colorImagesData);
                    for (var ck = 0; ck < ciKeys.length; ck++) {
                        if (Array.isArray(colorImagesData.colorImages ? colorImagesData.colorImages[ciKeys[ck]] : colorImagesData[ciKeys[ck]])) {
                            colorArr = colorImagesData.colorImages ? colorImagesData.colorImages[ciKeys[ck]] : colorImagesData[ciKeys[ck]];
                            break;
                        }
                    }
                }
                if (colorArr && Array.isArray(colorArr)) {
                    for (var ci = 0; ci < colorArr.length; ci++) {
                        var hiUrl = colorArr[ci].hiRes || colorArr[ci].large || '';
                        if (hiUrl) {
                            images.push(hiUrl);
                        }
                    }
                    if (images.length > 0) imageSource = 'colorImages (hiRes)';
                }
                _selectorTrace.push({ field: 'images', selector: 'colorImages embedded JS', method: 'json', matched: images.length > 0, value: images.length + ' hi-res images' });
            }
        } catch(e) {
            _selectorTrace.push({ field: 'images', selector: 'colorImages embedded JS', method: 'json', matched: false, value: 'parse error: ' + e.message });
        }

        // Fallback to DOM thumbnails if no hi-res found
        if (images.length === 0) {
            images = countImages([
                { sel: '#altImages ul li.item img' },
                { sel: '#altImages ul li img' },
                { sel: '#imageBlock img' }
            ]);
            imageSource = 'DOM thumbnails';
        }

        // ── Price ──
        var price = getTextT('price', '#apex_desktop .apexPriceToPay span') ||
                    getTextT('price', '#apex_desktop .priceToPay span') ||
                    getTextT('price', '#apex_desktop .a-price .a-offscreen') ||
                    getTextT('price', '#corePrice_feature_div .a-price .a-offscreen') ||
                    getTextT('price', '#corePrice_desktop .a-price .a-offscreen') ||
                    getTextT('price', '#corePriceDisplay_desktop_feature_div .a-price .a-offscreen') ||
                    getTextT('price', '#desktop_qualifiedBuyBox .a-price .a-offscreen') ||
                    getTextT('price', '#priceblock_ourprice') ||
                    getTextT('price', '#priceblock_saleprice') ||
                    getTextT('price', '#priceblock_dealprice') ||
                    getTextT('price', '.guild_priceblock_value') ||
                    getTextT('price', '#product-price .a-color-price') ||
                    getTextT('price', '#tmmSwatches .a-color-base .a-color-price') ||
                    getTextT('price', '#twister_feature_div .twister_swatch_price') ||
                    getTextT('price', '#addToCart .a-color-price') ||
                    getTextT('price', '.a-price .a-offscreen');

        // Price fallback: data-asin-price attribute
        if (!price) {
            var asinMatch = href.match(/\/dp\/([A-Z0-9]+)/i) || href.match(/\/product\/([A-Z0-9]+)/i);
            if (asinMatch) {
                var asinPrice = getAttrT('price', 'div[data-asin="' + asinMatch[1] + '"]', 'data-asin-price');
                if (asinPrice) price = asinPrice;
            }
        }

        // ── Compare-at price (Was: / List Price:) ──
        var compareAtPrice = getTextT('compareAtPrice', '#corePrice_feature_div .a-text-price .a-offscreen') ||
                             getTextT('compareAtPrice', '#corePrice_desktop .a-text-price .a-offscreen') ||
                             getTextT('compareAtPrice', '.basisPrice .a-offscreen') ||
                             getTextT('compareAtPrice', '#priceblock_ourprice') ||
                             getTextT('compareAtPrice', '#listPrice') ||
                             getTextT('compareAtPrice', '.priceBlockStrikePriceString');

        // ── Description: match real scraper priority order ──
        var description = '';
        var descSource = '';

        // 1. #productOverview_feature_div (product overview table)
        var overviewEl = qs('#productOverview_feature_div');
        if (overviewEl && overviewEl.textContent.trim().length > 0) {
            var ovClone = overviewEl.cloneNode(true);
            var ovStyles = ovClone.querySelectorAll('style, script');
            for (var ovi = 0; ovi < ovStyles.length; ovi++) ovStyles[ovi].remove();
            description = ovClone.textContent.trim();
            descSource = '#productOverview_feature_div';
            _selectorTrace.push({ field: 'description', selector: '#productOverview_feature_div', method: 'text', matched: true, value: description.substring(0, 60) });
        } else {
            _selectorTrace.push({ field: 'description', selector: '#productOverview_feature_div', method: 'text', matched: false, value: '' });
        }

        // 2. #productFactsDesktop_feature_div (product facts table — older layout)
        if (!description) {
            var factsEl = qs('#productFactsDesktop_feature_div');
            if (factsEl && factsEl.textContent.trim().length > 0) {
                var factsClone = factsEl.cloneNode(true);
                var factsStyles = factsClone.querySelectorAll('style, script');
                for (var fsi = 0; fsi < factsStyles.length; fsi++) factsStyles[fsi].remove();
                description = factsClone.textContent.trim();
                descSource = '#productFactsDesktop_feature_div';
                _selectorTrace.push({ field: 'description', selector: '#productFactsDesktop_feature_div', method: 'text', matched: true, value: description.substring(0, 60) });
            } else {
                _selectorTrace.push({ field: 'description', selector: '#productFactsDesktop_feature_div', method: 'text', matched: false, value: '' });
            }
        }

        // 3. #item_details (new Amazon "Product details" layout)
        if (!description) {
            var itemDetailsEl = qs('#item_details');
            if (itemDetailsEl && itemDetailsEl.textContent.trim().length > 0) {
                var idClone = itemDetailsEl.cloneNode(true);
                var idStyles = idClone.querySelectorAll('style, script');
                for (var idi = 0; idi < idStyles.length; idi++) idStyles[idi].remove();
                description = idClone.textContent.trim();
                descSource = '#item_details (Product details)';
                _selectorTrace.push({ field: 'description', selector: '#item_details', method: 'text', matched: true, value: description.substring(0, 60) });
            } else {
                _selectorTrace.push({ field: 'description', selector: '#item_details', method: 'text', matched: false, value: '' });
            }
        }

        // 4. #feature-bullets — clean, structured text
        if (!description) {
            var featEl = qs('#feature-bullets');
            if (featEl) {
                var bulletItems = qsa('#feature-bullets .a-list-item');
                if (bulletItems.length > 0) {
                    var bullets = [];
                    for (var bi = 0; bi < bulletItems.length; bi++) {
                        var bText = bulletItems[bi].textContent.trim();
                        if (bText.length > 0 && bText.indexOf('Make sure this fits') === -1) {
                            bullets.push(bText);
                        }
                    }
                    description = bullets.join('\n');
                    descSource = '#feature-bullets (' + bullets.length + ' bullets)';
                } else {
                    description = featEl.textContent.trim();
                    descSource = '#feature-bullets (raw text)';
                }
                _selectorTrace.push({ field: 'description', selector: '#feature-bullets', method: 'text', matched: true, value: description.substring(0, 60) });
            } else {
                _selectorTrace.push({ field: 'description', selector: '#feature-bullets', method: 'text', matched: false, value: '' });
            }
        }

        // 5. #productDescription — strip style tags and clean HTML
        if (!description) {
            var descEl = qs('#productDescription');
            if (descEl) {
                var descClone = descEl.cloneNode(true);
                var styleTags = descClone.querySelectorAll('style, script');
                for (var sti = 0; sti < styleTags.length; sti++) {
                    styleTags[sti].remove();
                }
                description = descClone.textContent.trim();
                descSource = '#productDescription (cleaned)';
                _selectorTrace.push({ field: 'description', selector: '#productDescription', method: 'text', matched: true, value: description.substring(0, 60) });
            } else {
                _selectorTrace.push({ field: 'description', selector: '#productDescription', method: 'text', matched: false, value: '' });
            }
        }

        // 6. A+ content fallback
        if (!description) {
            var aplusEl = qs('#aplus_feature_div') || qs('#aplus3p_feature_div') || qs('#dpx-aplus-3p-product-description_feature_div');
            if (aplusEl) {
                var aplusClone = aplusEl.cloneNode(true);
                var aplusStyles = aplusClone.querySelectorAll('style, script');
                for (var asi = 0; asi < aplusStyles.length; asi++) {
                    aplusStyles[asi].remove();
                }
                description = aplusClone.textContent.trim();
                descSource = '#aplus (cleaned)';
            }
        }

        // ── Vendor: strip common Amazon prefixes ──
        var vendor = '';
        // Try #bylineInfo .author first (cleanest)
        var authorEls = qsa('#bylineInfo .author');
        if (authorEls.length > 0) {
            vendor = authorEls[0].textContent.trim();
            _selectorTrace.push({ field: 'vendor', selector: '#bylineInfo .author', method: 'text', matched: true, value: vendor });
        }
        // Try .contributorNameID
        if (!vendor) {
            var contribEl = qs('#bylineInfo .a-link-normal.contributorNameID');
            if (contribEl) {
                vendor = contribEl.textContent.trim();
                _selectorTrace.push({ field: 'vendor', selector: '#bylineInfo .contributorNameID', method: 'text', matched: true, value: vendor });
            }
        }
        // Fallback to full #bylineInfo text, then strip prefixes
        if (!vendor) {
            vendor = getTextT('vendor', '#bylineInfo') ||
                     getTextT('vendor', '#brand') ||
                     getTextT('vendor', '.po-brand .po-break-word');
        }
        // Strip common Amazon prefixes/suffixes
        if (vendor) {
            vendor = vendor.replace(/^Brand:\s*/i, '')
                           .replace(/^Visit the\s+/i, '')
                           .replace(/\s+Store$/i, '')
                           .replace(/^Visit\s+/i, '')
                           .replace(/^\s+|\s+$/g, '');
        }

        // ── SKU (ASIN from URL) ──
        var sku = '';
        var skuMatch = href.match(/\/dp\/([A-Z0-9]+)/i) || href.match(/\/product\/([A-Z0-9]+)/i);
        if (skuMatch) {
            sku = skuMatch[1];
            _selectorTrace.push({ field: 'sku', selector: 'URL path /dp/ASIN', method: 'regex', matched: true, value: sku });
        }

        // ── Variants: detect from twister swatches ──
        var variants = [];
        var variantSource = '';
        try {
            // Pattern A: twister-plus-inline-twister-card (new Amazon layout)
            var twisterCard = qs('#twister-plus-inline-twister-card');
            if (twisterCard) {
                var dimSections = qsa('#twister-plus-inline-twister-card .inline-twister-row-container');
                for (var ds = 0; ds < dimSections.length; ds++) {
                    var dimHeader = dimSections[ds].querySelector('.inline-twister-dim-title, .inline-twister-singleton-header .inline-twister-dim-title');
                    var dimName = dimHeader ? dimHeader.textContent.trim().replace(/:$/, '') : 'Option ' + (ds + 1);
                    var swatchImgs = dimSections[ds].querySelectorAll('li .swatch-image-container img, li img.imgSwatch');
                    var swatchBtns = dimSections[ds].querySelectorAll('li button .a-button-text');
                    if (swatchImgs.length > 0) {
                        for (var si = 0; si < swatchImgs.length; si++) {
                            var altText = swatchImgs[si].getAttribute('alt') || '';
                            if (altText) {
                                variants.push({ dimension: dimName, value: altText, hasImage: true });
                            }
                        }
                    } else if (swatchBtns.length > 0) {
                        for (var sb = 0; sb < swatchBtns.length; sb++) {
                            var btnText = swatchBtns[sb].textContent.trim();
                            if (btnText) {
                                variants.push({ dimension: dimName, value: btnText, hasImage: false });
                            }
                        }
                    }
                }
                if (variants.length > 0) variantSource = '#twister-plus-inline-twister-card';
            }

            // Pattern B: #twisterContainer (older layout)
            if (variants.length === 0) {
                var twisterContainer = qs('#twisterContainer');
                if (twisterContainer) {
                    var twisterSections = qsa('#twisterContainer form div.a-section');
                    for (var ts2 = 0; ts2 < twisterSections.length; ts2++) {
                        var tsLabel = twisterSections[ts2].querySelector('.a-form-label');
                        var tsName = tsLabel ? tsLabel.textContent.trim().replace(/:$/, '') : '';
                        if (!tsName) continue;
                        var tsSwatches = twisterSections[ts2].querySelectorAll('ul li img');
                        for (var tsi = 0; tsi < tsSwatches.length; tsi++) {
                            var tsAlt = tsSwatches[tsi].getAttribute('alt') || '';
                            if (tsAlt && tsAlt !== 'Click to see all') {
                                variants.push({ dimension: tsName, value: tsAlt, hasImage: true });
                            }
                        }
                    }
                    if (variants.length > 0) variantSource = '#twisterContainer';
                }
            }

            // Pattern C: inline-twister-image swatches (the img itself has id="inline-twister-image-N")
            if (variants.length === 0) {
                var inlineSwatches = qsa('img[id^="inline-twister-image-"]');
                for (var itsi = 0; itsi < inlineSwatches.length; itsi++) {
                    var itsAlt = inlineSwatches[itsi].getAttribute('alt') || '';
                    if (itsAlt) {
                        variants.push({ dimension: 'Color', value: itsAlt, hasImage: true });
                    }
                }
                if (variants.length > 0) variantSource = 'inline-twister-image swatches';
            }

            _selectorTrace.push({ field: 'variants', selector: variantSource || 'twister selectors', method: 'dom', matched: variants.length > 0, value: variants.length + ' variants found' });
        } catch(e) {
            _selectorTrace.push({ field: 'variants', selector: 'twister selectors', method: 'dom', matched: false, value: 'error: ' + e.message });
        }

        // ── Variant Data: parse embedded dataToReturn JSON (same as real scraper) ──
        var twisterData = { found: false, asinCount: 0, dimensionCount: 0, dimensionNames: [], sampleVariants: [] };
        try {
            var allScripts = qsa('script');
            for (var tsi = 0; tsi < allScripts.length; tsi++) {
                var tsTxt = allScripts[tsi].textContent || '';
                if (tsTxt.indexOf('twister-js-init-dpx-data') > -1) {
                    var dtStart = tsTxt.indexOf('var dataToReturn = ');
                    var dtEnd = tsTxt.indexOf('return dataToReturn;');
                    if (dtStart > -1 && dtEnd > dtStart) {
                        var dtStr = tsTxt.substring(dtStart + 19, dtEnd);
                        // Clean JSON (same patterns as real scraper)
                        var dtObj = null;
                        try {
                            dtObj = JSON.parse(dtStr.replace(/,\n[\s]+]/g, '\n]').replace(/,]/g, ']').replace(/};\n/, '}').replace('" + "', '').trim());
                        } catch(e1) {
                            try {
                                dtObj = JSON.parse(dtStr.replace(/\n/g, '').replace(/\s{2,}/g, ' ').replace('};', '}').replace(/,\s*]/g, ']').replace('" + "', '').replace(/},\s*}/, '}}').trim());
                            } catch(e2) {}
                        }
                        if (dtObj && dtObj.dimensionValuesDisplayData) {
                            twisterData.found = true;
                            var dvd = dtObj.dimensionValuesDisplayData;
                            var asinKeys = Object.keys(dvd);
                            twisterData.asinCount = asinKeys.length;
                            // Determine dimension count + names from first entry
                            if (asinKeys.length > 0) {
                                var firstVals = dvd[asinKeys[0]];
                                twisterData.dimensionCount = firstVals.length;
                                // Try to infer dimension names from twister DOM labels
                                var dimLabels = qsa('.inline-twister-dim-title, .a-form-label');
                                for (var dli = 0; dli < dimLabels.length && dli < firstVals.length; dli++) {
                                    var labelText = dimLabels[dli].textContent.trim().replace(/:$/, '').replace(/\s+/g, ' ');
                                    // Strip "Select" prefix if present
                                    labelText = labelText.replace(/^Select\s+/i, '');
                                    if (labelText) twisterData.dimensionNames.push(labelText);
                                }
                                // Pad with generic names if needed
                                while (twisterData.dimensionNames.length < twisterData.dimensionCount) {
                                    twisterData.dimensionNames.push('Option ' + (twisterData.dimensionNames.length + 1));
                                }
                            }
                            // Sample first 5 variants
                            for (var svi = 0; svi < Math.min(asinKeys.length, 5); svi++) {
                                twisterData.sampleVariants.push({
                                    sku: asinKeys[svi],
                                    options: dvd[asinKeys[svi]]
                                });
                            }
                        }
                        _selectorTrace.push({ field: 'twisterData', selector: 'twister-js-init-dpx-data', method: 'json', matched: twisterData.found, value: twisterData.asinCount + ' ASINs, ' + twisterData.dimensionCount + 'D' });
                    }
                    break;
                }
            }
        } catch(e) {
            _selectorTrace.push({ field: 'twisterData', selector: 'twister-js-init-dpx-data', method: 'json', matched: false, value: 'error: ' + e.message });
        }

        // ── Color → ASIN → Image Map ──
        var colorMap = [];
        try {
            // colorImagesData was already parsed above for images — reuse it
            if (colorImagesData) {
                var ciObj = colorImagesData.colorImages || colorImagesData;
                var ctaObj = colorImagesData.colorToAsin || null;
                var ciColorKeys = Object.keys(ciObj);
                for (var cmi = 0; cmi < ciColorKeys.length; cmi++) {
                    var colorName = ciColorKeys[cmi];
                    // Skip non-array keys (landingAsinColor, colorToAsin, etc.)
                    if (!Array.isArray(ciObj[colorName])) continue;
                    var mapEntry = { color: colorName, asin: '', image: '' };
                    // Get ASIN from colorToAsin
                    if (ctaObj && ctaObj[colorName] && ctaObj[colorName].asin) {
                        mapEntry.asin = ctaObj[colorName].asin;
                    }
                    // Get MAIN variant image
                    for (var cmj = 0; cmj < ciObj[colorName].length; cmj++) {
                        if (ciObj[colorName][cmj].variant === 'MAIN') {
                            mapEntry.image = ciObj[colorName][cmj].hiRes || ciObj[colorName][cmj].large || '';
                            break;
                        }
                    }
                    // Fallback: first image if no MAIN found
                    if (!mapEntry.image && ciObj[colorName].length > 0) {
                        mapEntry.image = ciObj[colorName][0].hiRes || ciObj[colorName][0].large || '';
                    }
                    if (mapEntry.color) colorMap.push(mapEntry);
                }
                _selectorTrace.push({ field: 'colorMap', selector: 'colorImages + colorToAsin', method: 'json', matched: colorMap.length > 0, value: colorMap.length + ' colors mapped' });
            }
        } catch(e) {
            _selectorTrace.push({ field: 'colorMap', selector: 'colorImages + colorToAsin', method: 'json', matched: false, value: 'error: ' + e.message });
        }

        // ── Variant Pricing Type Detection ──
        var variantPriceType = 'none';
        if (twisterData.found) {
            variantPriceType = 'twister_js';
        } else if (qs('#centerCol #MediaMatrix')) {
            variantPriceType = 'media_matrix';
        } else if (qs('#bookTwisterMessage_feature_div')) {
            variantPriceType = 'tmm_swatch';
        }
        _selectorTrace.push({ field: 'variantPriceType', selector: 'pricing type detection', method: 'dom+json', matched: variantPriceType !== 'none', value: variantPriceType });

        // ── DOM-based Variant Prices (check if visible without AJAX) ──
        var domPriceCount = 0;
        var domPriceTotal = twisterData.asinCount || variants.length || 0;
        try {
            // twisterSwatchPrice — most common
            var swatchPrices = qsa('#twister_feature_div ul li .twisterSwatchPrice, #softlinesTwister_feature_div ul li .twisterSwatchPrice');
            domPriceCount += swatchPrices.length;
            // olpWrapper
            var olpPrices = qsa('#twister_feature_div ul li .olpWrapper, #softlinesTwister_feature_div ul li .olpWrapper');
            domPriceCount += olpPrices.length;
            // olpMessageWrapper
            var olpMsgPrices = qsa('#twister_feature_div ul li .olpMessageWrapper, #softlinesTwister_feature_div ul li .olpMessageWrapper');
            domPriceCount += olpMsgPrices.length;
            // Inline twister prices
            var inlinePrices = qsa('#tp-inline-twister-dim-values-container .twisterSwatchPrice');
            domPriceCount += inlinePrices.length;

            _selectorTrace.push({ field: 'domPrices', selector: 'twisterSwatchPrice + olpWrapper', method: 'dom', matched: domPriceCount > 0, value: domPriceCount + '/' + domPriceTotal + ' prices in DOM' });
        } catch(e) {}

        // ── Video: note scraper methods ──
        var videoNote = 'Scraper uses 2 methods: (1) triggerVideoAjax embedded JSON, (2) DOM video elements with .mp4 sources';

        return {
            title: title,
            images: images,
            imageSource: imageSource,
            price: price,
            compareAtPrice: compareAtPrice || '',
            description: description,
            descriptionSource: descSource,
            sku: sku,
            vendor: vendor,
            variants: variants,
            variantSource: variantSource,
            twisterData: twisterData,
            colorMap: colorMap,
            variantPriceType: variantPriceType,
            domPriceCount: domPriceCount,
            domPriceTotal: domPriceTotal,
            videoNote: videoNote
        };
    }

    function extractDhgate(href) {

        // ── Title: multiple selectors (DHgate changes layout frequently) ──
        var title = getTextT('title', '.key-info .fn') ||
                    getTextT('title', '.key-info .hinfo > h1') ||
                    getTextT('title', "div[class*='productInfo_productInfo'] h1") ||
                    getTextT('title', "div[data-section='SectionProductTitle'] h1") ||
                    getMeta('og:title') || '';

        // ── Price: embedded JSON first, then DOM ──
        var price = '';
        // Try __DATAINFO embedded JSON (how real scraper gets price)
        var scripts = qsa('script');
        for (var si = 0; si < scripts.length; si++) {
            var sTxt = scripts[si].textContent || '';
            if (sTxt.indexOf('window.__DATAINFO') > -1) {
                var diStart = sTxt.indexOf('window.__DATAINFO') + 18;
                // Find the assignment: = {...}
                var eqPos = sTxt.indexOf('=', diStart);
                if (eqPos > -1) {
                    var jsonStart = sTxt.indexOf('{', eqPos);
                    if (jsonStart > -1) {
                        // Find matching closing brace (rough: take until end of line/semicolon)
                        var semiPos = sTxt.indexOf('};', jsonStart);
                        if (semiPos > -1) {
                            try {
                                var diObj = JSON.parse(sTxt.substring(jsonStart, semiPos + 1));
                                if (diObj && diObj.data && diObj.data.prodPrice) {
                                    var pp = diObj.data.prodPrice;
                                    if (pp.itemWholesaleRangeVos && pp.itemWholesaleRangeVos[0]) {
                                        price = pp.itemWholesaleRangeVos[0].taxPromDiscountPrice || pp.itemWholesaleRangeVos[0].taxOriginalPrice || '';
                                    }
                                    if (!price && pp.firstPrice) price = pp.firstPrice;
                                    if (price) {
                                        price = String(price);
                                        _selectorTrace.push({ field: 'price', selector: '__DATAINFO.data.prodPrice', method: 'script-parse', matched: true, value: price });
                                    }
                                }
                            } catch(e) {}
                        }
                    }
                }
                break;
            }
        }
        if (!price) {
            price = getTextT('price', "b[class*='productPrice_price']") ||
                    getTextT('price', '#productdisplayForm .wprice-wrap .col-price') ||
                    getTextT('price', '#js-priceTips') ||
                    getTextT('price', '.guild_priceblock_value') ||
                    getTextT('price', '.wprice-list li.current:first') ||
                    getMeta('product:price:amount') || '';
        }

        // ── Images ──
        var images = countImages([
            { sel: '#bimgDetails img' },
            { sel: '#firstBImage img' },
            { sel: "ul[spm-c='imagelist'] li img" },
            { sel: '#simgList li img' },
            { sel: '#simgListH li img' },
            { sel: '#simgListW li img' },
            { sel: '#imageBlockThumbs img' },
            { sel: "div[class*='productMain_productMainLeft'] ul[class*='masterMap_smallMapList'] li img" },
            { sel: '#ebooksImageBlock img' }
        ]);

        // ── SKU ──
        var sku = getAttrT('sku', '#itemCode', 'value') || '';
        if (!sku) {
            var skuMatch = href.match(/(\d{5,})/);
            if (skuMatch) {
                sku = skuMatch[1];
                _selectorTrace.push({ field: 'sku', selector: 'URL numeric ID', method: 'regex', matched: true, value: sku });
            }
        }

        // ── Vendor ──
        var vendor = getTextT('vendor', '.seller-information > .selle-name > a') ||
                     getTextT('vendor', "a[class*='storeNavagation_storeName']") ||
                     getTextT('vendor', '.byseller > a') || '';

        // ── Description ──
        var description = '';
        var descEl = qs("section[data-section='SectionProductSpecifications']") ||
                     qs('#cur-contont-desc .div-specifications') ||
                     qs('.description') ||
                     qs("div[class*='prodSpecifications_prodSpecifications']");
        if (descEl) {
            description = descEl.textContent.trim();
            _selectorTrace.push({ field: 'description', selector: descEl.className || descEl.id, method: 'text', matched: true, value: description.substring(0, 60) });
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor
        };
    }

    function extractTaobao(href) {

        var title = '', price = '', sku = '', vendor = '', description = '';
        var images = [];
        var variants = [];
        var variantSource = '';

        // ── JSON from localStorage (populated by taobao_js_get.js) ──
        try {
            var rawTb = localStorage.getItem('importify_taobao_json');
            if (rawTb && rawTb !== 'undefined') {
                var res = JSON.parse(rawTb);
                _selectorTrace.push({ field: 'rawData', selector: 'localStorage importify_taobao_json', method: 'storage', matched: true, value: 'parsed OK' });

                // Title
                if (res.item && res.item.title) {
                    title = res.item.title;
                    _selectorTrace.push({ field: 'title', selector: 'res.item.title', method: 'json', matched: true, value: title.substring(0, 60) });
                }

                // Price
                try {
                    if (res.componentsVO && res.componentsVO.priceVO && res.componentsVO.priceVO.price && res.componentsVO.priceVO.price.priceText) {
                        price = res.componentsVO.priceVO.price.priceText;
                    } else if (res.componentsVO && res.componentsVO.priceVO && res.componentsVO.priceVO.price && res.componentsVO.priceVO.price.priceMoney) {
                        price = String(res.componentsVO.priceVO.price.priceMoney);
                    }
                } catch(e) {}
                if (price) {
                    price = price.replace(/[¥￥₹$£€]/g, '').trim();
                    if (price.indexOf('-') > -1) price = price.split('-')[0].trim();
                    _selectorTrace.push({ field: 'price', selector: 'res.componentsVO.priceVO', method: 'json', matched: true, value: price });
                }

                // Images
                if (res.item && res.item.images && res.item.images.length) {
                    for (var ii = 0; ii < res.item.images.length; ii++) {
                        var imgUrl = res.item.images[ii];
                        if (imgUrl) {
                            if (imgUrl.indexOf('//') === 0) imgUrl = 'https:' + imgUrl;
                            images.push(imgUrl);
                        }
                    }
                    _selectorTrace.push({ field: 'images', selector: 'res.item.images', method: 'json', matched: true, value: images.length + ' images' });
                }

                // SKU
                if (res.item && res.item.itemId) {
                    sku = String(res.item.itemId);
                    _selectorTrace.push({ field: 'sku', selector: 'res.item.itemId', method: 'json', matched: true, value: sku });
                }

                // Description (specs)
                try {
                    if (res.plusViewVO && res.plusViewVO.industryParamVO) {
                        var paramVO = res.plusViewVO.industryParamVO;
                        var specParts = [];
                        var paramLists = [paramVO.basicParamList, paramVO.enhanceParamList];
                        for (var pl = 0; pl < paramLists.length; pl++) {
                            if (paramLists[pl] && paramLists[pl].length) {
                                for (var pi = 0; pi < paramLists[pl].length; pi++) {
                                    var p = paramLists[pl][pi];
                                    if (p.key && p.value) specParts.push(p.key + ': ' + p.value);
                                }
                            }
                        }
                        if (specParts.length > 0) {
                            description = specParts.join('; ');
                            _selectorTrace.push({ field: 'description', selector: 'res.plusViewVO.industryParamVO', method: 'json', matched: true, value: description.substring(0, 60) });
                        }
                    }
                } catch(e) {}

                // Vendor
                if (res.seller) {
                    vendor = res.seller.shopName || res.seller.sellerNick || '';
                    if (vendor) _selectorTrace.push({ field: 'vendor', selector: 'res.seller', method: 'json', matched: true, value: vendor });
                }

                // Variants from skuBase.props
                if (res.skuBase && res.skuBase.props && res.skuBase.props.length) {
                    for (var vi = 0; vi < res.skuBase.props.length; vi++) {
                        var prop = res.skuBase.props[vi];
                        var dimName = prop.name || ('Option ' + (vi + 1));
                        if (prop.values && prop.values.length) {
                            for (var pvi = 0; pvi < prop.values.length; pvi++) {
                                var pv = prop.values[pvi];
                                variants.push({
                                    dimension: dimName,
                                    value: pv.name || '',
                                    hasImage: !!(pv.image)
                                });
                            }
                        }
                    }
                    if (variants.length > 0) variantSource = 'res.skuBase.props (json)';
                }
            }
        } catch(e) {
            _selectorTrace.push({ field: 'rawData', selector: 'localStorage importify_taobao_json', method: 'storage', matched: false, value: 'parse error' });
        }

        // SKU fallback: extract from URL
        if (!sku) {
            var skuMatch = href.match(/[?&]id=(\d+)/);
            if (skuMatch) {
                sku = skuMatch[1];
                _selectorTrace.push({ field: 'sku', selector: 'URL id param', method: 'regex', matched: true, value: sku });
            }
        }

        _selectorTrace.push({ field: 'variants', selector: variantSource || 'taobao json variants', method: 'json', matched: variants.length > 0, value: variants.length + ' variant values found' });

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor,
            variants: variants.length > 0 ? variants : undefined,
            variantSource: variantSource
        };
    }

    function extract1688(href) {

        // ── JSON from localStorage (populated by 1688_js_get.js) ──
        var data1688 = null;
        var dataSource = '';

        try {
            var stored = localStorage.getItem('importify_1688_json');
            if (stored) {
                data1688 = JSON.parse(stored);
                dataSource = 'localStorage';
                _selectorTrace.push({ field: 'rawData', selector: 'localStorage importify_1688_json', method: 'storage', matched: true, value: 'parsed OK' });
            }
        } catch(e) {
            _selectorTrace.push({ field: 'rawData', selector: 'localStorage importify_1688_json', method: 'storage', matched: false, value: 'parse error' });
        }

        // ── Title ──
        var title = '';
        if (data1688 && data1688.model && data1688.model.offerDetail && data1688.model.offerDetail.subject) {
            title = data1688.model.offerDetail.subject;
            _selectorTrace.push({ field: 'title', selector: 'data.model.offerDetail.subject', method: 'json', matched: true, value: title.substring(0, 60) });
        }

        // ── Price ──
        var price = '';
        if (data1688 && data1688.model && data1688.model.tradeModel && data1688.model.tradeModel.minPrice) {
            price = String(data1688.model.tradeModel.minPrice);
            _selectorTrace.push({ field: 'price', selector: 'data.model.tradeModel.minPrice', method: 'json', matched: true, value: price });
        }
        if (!price && data1688 && data1688.model && data1688.model.tradeModel && data1688.model.tradeModel.priceDisplay) {
            price = String(data1688.model.tradeModel.priceDisplay);
            _selectorTrace.push({ field: 'price', selector: 'data.model.tradeModel.priceDisplay', method: 'json', matched: true, value: price });
        }

        // ── Images from JSON ──
        var images = [];
        if (data1688 && data1688.model && data1688.model.offerDetail) {
            var od = data1688.model.offerDetail;
            if (od.imageList && od.imageList.length) {
                for (var di = 0; di < od.imageList.length; di++) {
                    var imgUrl = (od.imageList[di] && (od.imageList[di].fullPathImageURI || od.imageList[di].searchImageURI)) || '';
                    if (imgUrl) {
                        if (imgUrl.indexOf('//') === 0) imgUrl = 'https:' + imgUrl;
                        images.push(imgUrl);
                    }
                }
            }
            if (images.length === 0 && od.images && od.images.length) {
                for (var dii = 0; dii < od.images.length; dii++) {
                    var dImg = od.images[dii];
                    if (typeof dImg === 'string') {
                        if (dImg.indexOf('//') === 0) dImg = 'https:' + dImg;
                        images.push(dImg);
                    }
                }
            }
            if (images.length > 0) {
                _selectorTrace.push({ field: 'images', selector: 'data.model.offerDetail.imageList', method: 'json', matched: true, value: images.length + ' images' });
            }
        }

        // ── SKU ──
        var sku = '';
        if (data1688 && data1688.model && data1688.model.offerDetail && data1688.model.offerDetail.offerId) {
            sku = String(data1688.model.offerDetail.offerId);
            _selectorTrace.push({ field: 'sku', selector: 'data.model.offerDetail.offerId', method: 'json', matched: true, value: sku });
        }
        if (!sku) {
            var skuMatch = href.match(/offer\/(\d+)/) || href.match(/_(\d+)\.html/);
            if (skuMatch) {
                sku = skuMatch[1];
                _selectorTrace.push({ field: 'sku', selector: 'URL offer ID', method: 'regex', matched: true, value: sku });
            }
        }

        // ── Description from JSON ──
        var description = '';
        if (data1688 && data1688.model && data1688.model.offerDetail && data1688.model.offerDetail.featureAttributes) {
            var attrs = data1688.model.offerDetail.featureAttributes;
            var attrParts = [];
            for (var ai = 0; ai < attrs.length; ai++) {
                if (attrs[ai].name && attrs[ai].value) {
                    attrParts.push(attrs[ai].name + ': ' + attrs[ai].value);
                }
            }
            if (attrParts.length > 0) {
                description = attrParts.join('; ');
                _selectorTrace.push({ field: 'description', selector: 'data.model.offerDetail.featureAttributes', method: 'json', matched: true, value: description.substring(0, 60) });
            }
        }
        if (!description) {
            try {
                var extDesc = localStorage.getItem('importify_1688_ext_desc');
                if (extDesc) {
                    description = extDesc.substring(0, 500);
                    _selectorTrace.push({ field: 'description', selector: 'localStorage importify_1688_ext_desc', method: 'storage', matched: true, value: description.substring(0, 60) });
                }
            } catch(e) {}
        }

        // ── Vendor from JSON ──
        var vendor = '';
        if (data1688 && data1688.model && data1688.model.sellerModel) {
            vendor = data1688.model.sellerModel.companyName || data1688.model.sellerModel.loginId || '';
            if (vendor) _selectorTrace.push({ field: 'vendor', selector: 'data.model.sellerModel', method: 'json', matched: true, value: vendor });
        }

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: sku,
            vendor: vendor,
            _dataSource: dataSource || 'none'
        };
    }

    function extractAliExpress(href) {
        var title = getText('h1') || getMeta('og:title');

        // AliExpress loads data from API/embedded JSON
        var images = [];
        var price = '';
        var description = '';

        return {
            title: title,
            images: images,
            price: price,
            description: description,
            sku: '',
            vendor: ''
        };
    }

    // ── Marketplace router ──

    var extractors = {
        'walmart': extractWalmart,
        'costco': extractCostco,
        'costco-uk': extractCostcoUK,
        'wayfair': extractWayfair,
        'macys': extractMacys,
        'nordstrom': extractNordstrom,
        'kohls': extractKohls,
        'flipkart': extractFlipkart,
        'lazada': extractLazada,
        'banggood': extractBanggood,
        'wish': extractWish,
        'lightinthebox': extractLightInTheBox,
        'overstock': extractOverstock,
        'ltdcommodities': extractLtdCommodities,
        'bonanza': extractBonanza,
        'snapdeal': extractSnapdeal,
        'saleyee': extractSaleyee,
        'allstarhealth': extractAllstarhealth,
        'jd': extractJD,
        'alibaba': extractAlibaba,
        'rosegal': extractRosegal,
        'trendsgal': extractTrendsgal,
        'emmacloth': extractEmmacloth,
        'cjdropshipping': extractCJDropshipping,
        'tanga': extractTanga,
        'etsy': extractEtsy,
        'shopee': extractShopee,
        'temu': extractTemu,
        'shein': extractShein,
        'amazon': extractAmazon,
        'aliexpress': extractAliExpress,
        'dhgate': extractDhgate,
        'taobao': extractTaobao,
        '1688': extract1688
    };

    // ── Main diagnostic extraction function ──

    window._importifyDiagnosticsExtract = function() {
        var host = window.location.hostname.toLowerCase();
        var href = window.location.href;

        var marketplace = detectMarketplace(host, href);

        // Reset selector trace for this run
        _selectorTrace = [];

        // 1. Run site-specific DOM selectors
        var domResult = {
            title: '',
            images: [],
            price: '',
            description: '',
            sku: '',
            vendor: ''
        };

        var extractor = extractors[marketplace];
        if (extractor) {
            try {
                domResult = extractor(href);
            } catch(e) {
                domResult._error = e.message || String(e);
            }
        }

        // Ensure dom arrays default properly
        var domTitle = domResult.title || '';
        var domImages = domResult.images || [];
        var domPrice = domResult.price || '';
        var domDesc = domResult.description || '';
        var domSku = domResult.sku || '';
        var domVendor = domResult.vendor || '';
        var domVariants = domResult.variants || [];
        var domVariantPricing = domResult.variantPricing || [];
        var domVariantPriceType = domResult.variantPriceType || '';
        var domVariantPricingSource = domResult.variantPricingSource || '';
        var domBuyBoxKeys = domResult.buyBoxKeys || '';
        var domEtsyContextKeys = domResult.etsyContextKeys || '';
        var domImageSource = domResult.imageSource || '';
        var domCompareAtPrice = domResult.compareAtPrice || '';
        var domDescriptionSource = domResult.descriptionSource || '';
        var domVariantSource = domResult.variantSource || '';
        var domVideoNote = domResult.videoNote || '';

        // 2. Call universal extractor
        var _data = {
            title: '',
            images: [],
            price: '',
            description: '',
            sku: '',
            vendor: '',
            brand: '',
            compareAtPrice: '',
            currency: '',
            availability: '',
            variants: [],
            rating: { value: '', count: '' },
            _sources: {}
        };

        if (typeof window.importifyExtractProductData === 'function') {
            try {
                _data = window.importifyExtractProductData(true) || _data;
            } catch(e) {
                _data._error = e.message || String(e);
            }
        } else {
            _data._error = 'importifyExtractProductData not available';
        }

        // Ensure universal data has safe defaults
        var uImages = _data.images || [];
        var uDesc = _data.description || '';
        var uVariants = _data.variants || [];
        var uRating = _data.rating || { value: '', count: '' };

        // 3. Collect image URLs (first 10 for each source)
        var domImageUrls = [];
        for (var di = 0; di < Math.min(domImages.length, 10); di++) {
            domImageUrls.push(domImages[di].src || domImages[di] || '');
        }
        var uniImageUrls = [];
        for (var ui = 0; ui < Math.min(uImages.length, 10); ui++) {
            var uImg = uImages[ui];
            uniImageUrls.push(typeof uImg === 'string' ? uImg : (uImg.src || uImg.url || ''));
        }

        // 4. Collect page metadata for debugging
        var pageMeta = {};
        try {
            pageMeta.title = document.title || '';
            pageMeta.ogTitle = getMeta('og:title');
            pageMeta.ogImage = getMeta('og:image');
            pageMeta.ogPrice = getMeta('product:price:amount');
            pageMeta.ogCurrency = getMeta('product:price:currency');
            pageMeta.ogUrl = getMeta('og:url');
            pageMeta.ogType = getMeta('og:type');
            pageMeta.ogDescription = getMeta('og:description') ? getMeta('og:description').substring(0, 100) : '';

            // Check for JSON-LD — collect raw types and product data
            var jsonLdEls = document.querySelectorAll('script[type="application/ld+json"]');
            pageMeta.jsonLdCount = jsonLdEls.length;
            pageMeta.hasJsonLdProduct = false;
            pageMeta.jsonLdTypes = [];
            pageMeta.jsonLdProductData = null;
            for (var ji = 0; ji < jsonLdEls.length; ji++) {
                var txt = jsonLdEls[ji].textContent || '';
                var parsed = safeParseJSON(txt);
                if (parsed) {
                    // Collect @type
                    var pType = parsed['@type'] || (Array.isArray(parsed) && parsed[0] ? parsed[0]['@type'] : '');
                    if (pType) pageMeta.jsonLdTypes.push(pType);

                    // If Product, capture key fields (not entire object)
                    if (txt.indexOf('"Product"') !== -1 || txt.indexOf('"@type":"Product"') !== -1) {
                        pageMeta.hasJsonLdProduct = true;
                        var prod = Array.isArray(parsed) ? parsed[0] : parsed;
                        if (prod) {
                            pageMeta.jsonLdProductData = {
                                name: (prod.name || '').substring(0, 80),
                                sku: prod.sku || '',
                                brand: prod.brand ? (prod.brand.name || prod.brand) : '',
                                image: Array.isArray(prod.image) ? prod.image.length + ' images' : (prod.image ? '1 image' : 'none'),
                                offers: prod.offers ? (Array.isArray(prod.offers) ? prod.offers.length + ' offers' : 'AggregateOffer') : 'none',
                                hasVariant: prod.hasVariant ? (Array.isArray(prod.hasVariant) ? prod.hasVariant.length + ' variants' : 'yes') : 'none',
                                description: prod.description ? prod.description.length + ' chars' : 'none',
                                _keys: Object.keys(prod).join(', ')
                            };
                        }
                    }
                }
            }

            // Check for __NEXT_DATA__ — capture product key structure
            var nextDataEl = document.getElementById('__NEXT_DATA__');
            pageMeta.hasNextData = !!nextDataEl;
            pageMeta.nextDataProductKeys = null;
            if (nextDataEl) {
                try {
                    var nd = safeParseJSON(nextDataEl.textContent);
                    if (nd && nd.props && nd.props.pageProps) {
                        var pp = nd.props.pageProps;
                        pageMeta.nextDataPagePropsKeys = Object.keys(pp).join(', ');
                        // Try common paths for product data
                        var ndProduct = null;
                        if (pp.initialData && pp.initialData.data && pp.initialData.data.product) {
                            ndProduct = pp.initialData.data.product;
                        } else if (pp.product) {
                            ndProduct = pp.product;
                        } else if (pp.data && pp.data.product) {
                            ndProduct = pp.data.product;
                        }
                        if (ndProduct) {
                            pageMeta.nextDataProductKeys = Object.keys(ndProduct).join(', ');
                        }
                    }
                } catch(e) {}
            }
        } catch(e) {
            pageMeta._error = e.message;
        }

        // 5. Check if the Importify "Add" button is present on the page
        var addButton = {};
        try {
            var btnEl = document.querySelector('.importify-add-button-page');
            addButton.present = !!btnEl;
            if (btnEl) {
                addButton.id = btnEl.id || '(no id)';
                addButton.visible = !!(btnEl.offsetWidth || btnEl.offsetHeight || btnEl.getClientRects().length);
                addButton.position = btnEl.className.replace('importify-add-button-page', '').trim() || 'default';
                var btnText = btnEl.querySelector('.importify-text');
                addButton.text = btnText ? btnText.textContent.trim() : '(no text element)';
                var btnStyle = window.getComputedStyle(btnEl);
                addButton.computedDisplay = btnStyle.display;
                addButton.computedVisibility = btnStyle.visibility;
                addButton.bgColor = btnStyle.backgroundColor;
            }
            // Also check if the import GUI container (#shadow) exists
            var shadowEl = document.getElementById('shadow');
            addButton.guiLoaded = !!shadowEl;
        } catch(e) {
            addButton._error = e.message;
        }

        // 6. Detect product videos on the page
        var videoData = { found: false, count: 0, sources: [], type: '' };
        try {
            // Marketplace-specific video detection
            var vSources = [];

            if (marketplace === 'aliexpress') {
                // AliExpress: GLOBAL_DATA embedded JSON with productVideo
                var scripts = qsa('script');
                for (var vs = 0; vs < scripts.length; vs++) {
                    var vsTxt = scripts[vs].textContent || '';
                    if (vsTxt.indexOf('productVideo') !== -1 && vsTxt.indexOf('videoPlayInfo') !== -1) {
                        vSources.push('GLOBAL_DATA productVideo');
                        break;
                    }
                }
            } else if (marketplace === 'amazon') {
                // Amazon: triggerVideoAjax JSON or DOM <video> elements with .mp4
                var amzVid = qs('#videoBlock video') || qs('.vse-player video') || qs('#altImages video') || qs('video');
                if (amzVid) vSources.push('DOM video element');
                // Also check for .mp4 source elements
                var mp4Sources = qsa('video source[src*=".mp4"]');
                if (mp4Sources.length > 0) vSources.push('.mp4 sources (' + mp4Sources.length + ')');
                var amzScripts = qsa('script');
                for (var avs = 0; avs < amzScripts.length; avs++) {
                    if ((amzScripts[avs].textContent || '').indexOf('triggerVideoAjax') !== -1) {
                        vSources.push('triggerVideoAjax script');
                        break;
                    }
                }
            } else if (marketplace === 'temu') {
                // Temu: product data with video field
                var temuScripts = qsa('script');
                for (var ts = 0; ts < temuScripts.length; ts++) {
                    var tsTxt = temuScripts[ts].textContent || '';
                    if (tsTxt.indexOf('"video"') !== -1 && tsTxt.indexOf('"videoUrl"') !== -1) {
                        vSources.push('embedded JSON video field');
                        break;
                    }
                }
            } else if (marketplace === 'shein') {
                // Shein: productIntroData.goods_imgs.video_url
                var sheinScripts = qsa('script');
                for (var ss = 0; ss < sheinScripts.length; ss++) {
                    if ((sheinScripts[ss].textContent || '').indexOf('video_url') !== -1 &&
                        (sheinScripts[ss].textContent || '').indexOf('goods_imgs') !== -1) {
                        vSources.push('productIntroData goods_imgs.video_url');
                        break;
                    }
                }
            } else if (marketplace === 'shopee') {
                // Shopee: video_info_list or DOM video
                var shopeeVid = qs('.product-briefing video') || qs('video');
                if (shopeeVid) vSources.push('DOM video element');
                var shopeeScripts = qsa('script');
                for (var sps = 0; sps < shopeeScripts.length; sps++) {
                    if ((shopeeScripts[sps].textContent || '').indexOf('video_info_list') !== -1) {
                        vSources.push('video_info_list JSON');
                        break;
                    }
                }
            } else if (marketplace === 'etsy') {
                // Etsy: carousel video elements
                var etsyVids = qsa('.listing-page-image-carousel-component video, .carousel-pane-list video');
                if (etsyVids.length > 0) vSources.push('carousel video (' + etsyVids.length + ')');
            } else if (marketplace === 'alibaba') {
                // Alibaba: .bc-video-player or detail-video-container
                var alibabaVid = qs('.bc-video-player video') || qs('.detail-video-container video');
                if (alibabaVid) vSources.push('DOM video element');
            }

            // Generic fallbacks for all marketplaces
            if (vSources.length === 0) {
                // Check for any <video> elements
                var genericVids = qsa('video');
                if (genericVids.length > 0) vSources.push('DOM <video> (' + genericVids.length + ')');
                // Check for JSON-LD VideoObject
                var jsonLdScripts = qsa('script[type="application/ld+json"]');
                for (var jv = 0; jv < jsonLdScripts.length; jv++) {
                    var jvTxt = jsonLdScripts[jv].textContent || '';
                    if (jvTxt.indexOf('"VideoObject"') !== -1) {
                        vSources.push('JSON-LD VideoObject');
                        break;
                    }
                }
            }

            videoData.found = vSources.length > 0;
            videoData.count = vSources.length;
            videoData.sources = vSources;

            // Get video URLs if possible
            var vidEls = qsa('video source, video[src]');
            var vidUrls = [];
            for (var vu = 0; vu < Math.min(vidEls.length, 3); vu++) {
                var vUrl = vidEls[vu].getAttribute('src') || vidEls[vu].src || '';
                if (vUrl) vidUrls.push(vUrl.substring(0, 120));
            }
            videoData.urls = vidUrls;
        } catch(e) {
            videoData._error = e.message;
        }

        // 7. Format variant summary for report
        var variantSummary = [];
        for (var vi = 0; vi < Math.min(uVariants.length, 10); vi++) {
            var v = uVariants[vi];
            var vStr = v.title || v.name || 'Variant ' + (vi + 1);
            if (v.price) vStr += ' | $' + v.price;
            if (v.sku) vStr += ' | SKU: ' + v.sku;
            variantSummary.push(vStr);
        }

        // 8. DOM Discovery — scan the page for available selectors/data
        var domDiscovery = { images: [], prices: [], titles: [], descriptions: [], embeddedJson: [], productAttrs: [] };
        try {
            // ── Images: find all <img> elements that look like product images ──
            var allImgs = qsa('img');
            var imgSeen = {};
            for (var di = 0; di < allImgs.length; di++) {
                var imgEl = allImgs[di];
                var imgSrc = imgEl.getAttribute('src') || imgEl.getAttribute('data-src') || imgEl.getAttribute('data-original') || '';
                if (!imgSrc || imgSrc.length < 10) continue;
                // Skip tiny images (icons, spacers), tracking pixels, data URIs
                var w = imgEl.naturalWidth || imgEl.width || 0;
                var h = imgEl.naturalHeight || imgEl.height || 0;
                if ((w > 0 && w < 50) || (h > 0 && h < 50)) continue;
                if (imgSrc.indexOf('data:') === 0) continue;
                if (imgSrc.indexOf('pixel') !== -1 || imgSrc.indexOf('tracking') !== -1) continue;
                if (imgSrc.indexOf('icon') !== -1 && imgSrc.length < 80) continue;

                // Build CSS selector path for this image
                var selectorPath = buildSelectorPath(imgEl);
                var urlPreview = imgSrc.length > 120 ? imgSrc.substring(0, 120) + '...' : imgSrc;
                var key = urlPreview;
                if (imgSeen[key]) continue;
                imgSeen[key] = true;

                domDiscovery.images.push({
                    selector: selectorPath,
                    src: urlPreview,
                    size: (w || '?') + 'x' + (h || '?'),
                    alt: (imgEl.alt || '').substring(0, 60),
                    isPlaceholder: /coming.?soon|placeholder|no.?image/i.test(imgSrc + ' ' + (imgEl.alt || ''))
                });
                if (domDiscovery.images.length >= 25) break;
            }

            // ── Prices: find elements containing price-like text ──
            var priceRegex = /\$\s?\d+[\d,.]*|€\s?\d+[\d,.]*|£\s?\d+[\d,.]*|¥\s?\d+[\d,.]*|₹\s?\d+[\d,.]*|(USD|EUR|GBP|CAD|AUD|SEK|NOK|DKK|CHF|JPY|INR|SGD|MYR|THB|PHP|IDR|VND|KRW|TWD|HKD|NZD|BRL|MXN|ZAR|ILS|PLN|CZK|HUF|TRY|RUB)\s?\$?\s?\d+[\d,.]*|\d+[\d,.]*\s?(USD|EUR|GBP|CAD|AUD|SEK|NOK|DKK|CHF|JPY|INR|SGD|MYR|THB|PHP|IDR|VND|KRW|TWD|HKD|NZD|BRL|MXN|ZAR|ILS|PLN|CZK|HUF|TRY|RUB)/;
            var priceContainers = qsa('[class*="price" i], [class*="Price" i], [id*="price" i], [itemprop="price"], [data-price], span, p');
            var priceSeen = {};
            for (var pi = 0; pi < priceContainers.length; pi++) {
                var pEl = priceContainers[pi];
                var pText = (pEl.textContent || '').trim();
                // Only direct text (not deeply nested text from large containers)
                if (pText.length > 100 || pText.length < 1) continue;
                if (!priceRegex.test(pText)) continue;
                var pKey = pText;
                if (priceSeen[pKey]) continue;
                priceSeen[pKey] = true;

                domDiscovery.prices.push({
                    selector: buildSelectorPath(pEl),
                    text: pText.substring(0, 80),
                    dataPrice: pEl.getAttribute('data-price') || '',
                    content: pEl.getAttribute('content') || ''
                });
                if (domDiscovery.prices.length >= 15) break;
            }

            // ── Titles: find potential product title elements ──
            var titleCandidates = qsa('h1, h2, [class*="title" i], [class*="Title" i], [class*="product-name" i], [itemprop="name"]');
            var titleSeen = {};
            for (var ti = 0; ti < titleCandidates.length; ti++) {
                var tEl = titleCandidates[ti];
                var tText = (tEl.textContent || '').trim();
                if (tText.length < 3 || tText.length > 300) continue;
                if (titleSeen[tText]) continue;
                titleSeen[tText] = true;

                domDiscovery.titles.push({
                    selector: buildSelectorPath(tEl),
                    text: tText.substring(0, 120),
                    tag: tEl.tagName.toLowerCase()
                });
                if (domDiscovery.titles.length >= 10) break;
            }

            // ── Descriptions: find potential description containers ──
            var descCandidates = qsa('[class*="description" i], [class*="Description" i], [id*="description" i], [id*="details" i], [itemprop="description"], [class*="product-detail" i]');
            for (var ddi = 0; ddi < Math.min(descCandidates.length, 10); ddi++) {
                var dEl = descCandidates[ddi];
                var dText = (dEl.textContent || '').trim();
                if (dText.length < 10) continue;
                domDiscovery.descriptions.push({
                    selector: buildSelectorPath(dEl),
                    length: dText.length,
                    preview: dText.substring(0, 100) + (dText.length > 100 ? '...' : '')
                });
            }

            // ── Embedded JSON: scan script tags for product data ──
            var scriptTags = qsa('script');
            for (var si = 0; si < scriptTags.length; si++) {
                var sText = scriptTags[si].textContent || '';
                if (sText.length < 20 || sText.length > 500000) continue;
                var sType = scriptTags[si].getAttribute('type') || '';

                // JSON-LD
                if (sType === 'application/ld+json') {
                    var ldJson = safeParseJSON(sText);
                    if (ldJson) {
                        var ldType = ldJson['@type'] || (ldJson['@graph'] ? 'Graph[' + (ldJson['@graph'].length || '?') + ']' : '?');
                        domDiscovery.embeddedJson.push({
                            type: 'JSON-LD',
                            schemaType: String(ldType),
                            keys: Object.keys(ldJson).slice(0, 15).join(', '),
                            size: sText.length
                        });
                    }
                    continue;
                }

                // Known product data variable patterns
                var dataPatterns = [
                    { regex: /(?:var|let|const)\s+(productV2JsonData|productData|pageData|__PRODUCT_DATA__|productInfo|initialState|window\.__data__)\s*=/, name: null },
                    { regex: /(?:var|let|const)\s+(\w*[Pp]roduct\w*)\s*=\s*\{/, name: null },
                    { regex: /(?:var|let|const)\s+(\w*[Dd]ata\w*)\s*=\s*\{/, name: null }
                ];

                for (var dpi = 0; dpi < dataPatterns.length; dpi++) {
                    var dpMatch = sText.match(dataPatterns[dpi].regex);
                    if (dpMatch) {
                        // Try to extract and peek at the keys
                        var varName = dpMatch[1];
                        var eqPos = sText.indexOf('=', dpMatch.index);
                        if (eqPos !== -1) {
                            var jsonChunk = sText.substring(eqPos + 1, eqPos + 2000).trim();
                            if (jsonChunk.charAt(0) === '{' || jsonChunk.charAt(0) === '[') {
                                // Try to find closing brace for a quick parse
                                var testStr = jsonChunk;
                                if (testStr.charAt(testStr.length - 1) === ';') testStr = testStr.substring(0, testStr.length - 1);
                                var testJson = safeParseJSON(testStr);
                                var topKeys = testJson ? Object.keys(testJson).slice(0, 20).join(', ') : '(parse failed — showing raw start)';
                                if (!testJson) topKeys = jsonChunk.substring(0, 150).replace(/\n/g, ' ');

                                domDiscovery.embeddedJson.push({
                                    type: 'JS Variable',
                                    name: varName,
                                    keys: topKeys,
                                    size: sText.length
                                });
                            }
                        }
                        break; // one match per script
                    }
                }

                if (domDiscovery.embeddedJson.length >= 15) break;
            }

            // ── Product attributes: itemprop, data-product-*, etc ──
            var attrEls = qsa('[itemprop], [data-product-id], [data-sku], [data-price], [data-brand], [data-product-name], [data-product-title]');
            var attrSeen = {};
            for (var ai = 0; ai < attrEls.length; ai++) {
                var aEl = attrEls[ai];
                var attrs = [];
                if (aEl.getAttribute('itemprop')) attrs.push('itemprop="' + aEl.getAttribute('itemprop') + '"');
                var dataAttrs = aEl.attributes;
                for (var aii = 0; aii < dataAttrs.length; aii++) {
                    if (dataAttrs[aii].name.indexOf('data-product') === 0 || dataAttrs[aii].name === 'data-sku' || dataAttrs[aii].name === 'data-price' || dataAttrs[aii].name === 'data-brand') {
                        attrs.push(dataAttrs[aii].name + '="' + (dataAttrs[aii].value || '').substring(0, 60) + '"');
                    }
                }
                var attrKey = attrs.join('|');
                if (attrSeen[attrKey]) continue;
                attrSeen[attrKey] = true;

                var aText = (aEl.textContent || '').trim();
                domDiscovery.productAttrs.push({
                    selector: buildSelectorPath(aEl),
                    attributes: attrs,
                    text: aText.substring(0, 80) || '',
                    content: aEl.getAttribute('content') || ''
                });
                if (domDiscovery.productAttrs.length >= 20) break;
            }

        } catch(e) {
            domDiscovery._error = e.message;
        }

        // Helper: build a readable CSS selector path for an element
        function buildSelectorPath(el) {
            var parts = [];
            var current = el;
            for (var depth = 0; depth < 4 && current && current !== document.body; depth++) {
                var tag = current.tagName.toLowerCase();
                var id = current.id ? '#' + current.id : '';
                var cls = '';
                if (!id && current.className && typeof current.className === 'string') {
                    var classes = current.className.trim().split(/\s+/).filter(function(c) {
                        return c.length > 0 && c.length < 40 && !/^[0-9]/.test(c);
                    }).slice(0, 2);
                    if (classes.length) cls = '.' + classes.join('.');
                }
                parts.unshift(tag + id + cls);
                if (id) break; // ID is unique enough
                current = current.parentElement;
            }
            return parts.join(' > ');
        }

        // 9. Return structured result with full debug data
        return {
            marketplace: marketplace,
            url: href,
            timestamp: new Date().toISOString(),
            dom: {
                title: domTitle,
                images: domImages,
                imageCount: domImages.length,
                imageUrls: domImageUrls,
                price: domPrice,
                description: domDesc ? domDesc.substring(0, 500) + (domDesc.length > 500 ? '...' : '') : '',
                descriptionLength: domDesc ? domDesc.length : 0,
                sku: domSku,
                vendor: domVendor,
                variants: domVariants,
                variantPricing: domVariantPricing,
                variantPriceType: domVariantPriceType,
                variantPricingSource: domVariantPricingSource,
                variantSource: domVariantSource,
                buyBoxKeys: domBuyBoxKeys,
                etsyContextKeys: domEtsyContextKeys,
                imageSource: domImageSource,
                compareAtPrice: domCompareAtPrice,
                descriptionSource: domDescriptionSource,
                videoNote: domVideoNote,
                _error: domResult._error || null
            },
            universal: {
                title: _data.title || '',
                images: uImages,
                imageCount: uImages.length,
                imageUrls: uniImageUrls,
                price: _data.price || '',
                compareAtPrice: _data.compareAtPrice || '',
                currency: _data.currency || '',
                availability: _data.availability || '',
                description: uDesc ? uDesc.substring(0, 500) + (uDesc.length > 500 ? '...' : '') : '',
                descriptionLength: uDesc ? uDesc.length : 0,
                sku: _data.sku || '',
                vendor: _data.vendor || _data.brand || '',
                variantCount: uVariants.length,
                variantSummary: variantSummary,
                rating: uRating,
                sources: _data._sources || {},
                _error: _data._error || null
            },
            pageMeta: pageMeta,
            addButton: addButton,
            videoData: videoData,
            selectorTrace: _selectorTrace,
            domDiscovery: domDiscovery
        };
    };

})();
