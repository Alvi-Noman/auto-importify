(function() {
    'use strict';

    // Cache: keyed by URL
    window._importifyProductData = window._importifyProductData || {};

    function _safeParseJSON(text) {
        try { return JSON.parse(text); } catch(e) { return null; }
    }

    // Find Product object in JSON-LD data (handles @graph arrays, nested types, ProductGroup)
    function _isProductType(type) {
        if(type === 'Product' || type === 'ProductGroup') return true;
        if(Array.isArray(type) && (type.indexOf('Product') > -1 || type.indexOf('ProductGroup') > -1)) return true;
        return false;
    }

    function _findProductInGraph(data) {
        if(!data) return null;

        // Direct Product or ProductGroup
        var type = data['@type'];
        if(_isProductType(type)) {
            return data;
        }

        // @graph array
        if(Array.isArray(data['@graph'])) {
            for(var i = 0; i < data['@graph'].length; i++) {
                var item = data['@graph'][i];
                if(_isProductType(item['@type'])) {
                    return item;
                }
            }
        }

        // Top-level array
        if(Array.isArray(data)) {
            for(var j = 0; j < data.length; j++) {
                var found = _findProductInGraph(data[j]);
                if(found) return found;
            }
        }

        return null;
    }

    // Normalize image data to [{src: "url"}]
    function _normalizeImages(imageData) {
        if(!imageData) return [];
        var images = [];
        var seen = {};
        var arr = Array.isArray(imageData) ? imageData : [imageData];

        for(var i = 0; i < arr.length; i++) {
            var img = arr[i];
            var src = '';
            if(typeof img === 'string') {
                src = img;
            } else if(img && typeof img === 'object') {
                src = img.url || img.contentUrl || img.src || '';
            }
            if(src && !seen[src]) {
                seen[src] = true;
                images.push({ src: src });
            }
        }
        return images;
    }

    // Strip currency symbols, return numeric string
    function _normalizePrice(val) {
        if(!val && val !== 0) return '';
        var str = String(val).replace(/[^0-9.,]/g, '').trim();
        if(!str) return '';

        // Handle comma as decimal separator (e.g. "29,99")
        var parts = str.split(',');
        if(parts.length === 2 && parts[1].length <= 2 && str.indexOf('.') === -1) {
            str = parts[0] + '.' + parts[1];
        } else {
            // Remove commas used as thousands separator
            str = str.replace(/,/g, '');
        }

        var num = parseFloat(str);
        return isNaN(num) ? '' : num.toString();
    }

    // Parse offers: Offer, AggregateOffer, or array of Offers
    function _parseOffers(offers) {
        var result = { price: '', compareAtPrice: '', currency: '', availability: '', variants: [] };
        if(!offers) return result;

        var offerObj = offers;
        if(Array.isArray(offers)) {
            // Array of Offer objects — first one for price, all for variants
            if(offers.length > 0) {
                offerObj = offers[0];
                // Extract variants from all offers
                for(var i = 0; i < offers.length; i++) {
                    var o = offers[i];
                    var variant = {
                        name: o.name || o.sku || '',
                        price: _normalizePrice(o.price || o.lowPrice || ''),
                        sku: o.sku || '',
                        currency: o.priceCurrency || '',
                        image: ''
                    };
                    if(o.image) {
                        var imgs = _normalizeImages(o.image);
                        if(imgs.length) variant.image = imgs[0].src;
                    }
                    if(variant.name || variant.price) {
                        result.variants.push(variant);
                    }
                }
            }
        }

        var offerType = offerObj['@type'] || '';

        if(offerType === 'AggregateOffer' || offerType === 'AggregateOfferSummary') {
            result.price = _normalizePrice(offerObj.lowPrice || offerObj.price || '');
            result.compareAtPrice = _normalizePrice(offerObj.highPrice || '');
            result.currency = offerObj.priceCurrency || '';
            result.availability = offerObj.availability || '';

            // AggregateOffer may contain sub-offers
            if(offerObj.offers) {
                var subOffers = Array.isArray(offerObj.offers) ? offerObj.offers : [offerObj.offers];
                for(var s = 0; s < subOffers.length; s++) {
                    var so = subOffers[s];
                    var sv = {
                        name: so.name || so.sku || '',
                        price: _normalizePrice(so.price || so.lowPrice || ''),
                        sku: so.sku || '',
                        currency: so.priceCurrency || '',
                        image: ''
                    };
                    if(so.image) {
                        var sImgs = _normalizeImages(so.image);
                        if(sImgs.length) sv.image = sImgs[0].src;
                    }
                    if(sv.name || sv.price) {
                        result.variants.push(sv);
                    }
                }
            }
        } else {
            // Single Offer
            result.price = _normalizePrice(offerObj.price || offerObj.lowPrice || '');
            result.compareAtPrice = _normalizePrice(offerObj.highPrice || '');
            result.currency = offerObj.priceCurrency || '';
            result.availability = offerObj.availability || '';
        }

        // Clean availability URL to short string
        if(result.availability) {
            result.availability = result.availability.replace('https://schema.org/', '').replace('http://schema.org/', '');
        }

        return result;
    }

    // ── Extractor 1: JSON-LD ──
    function _extractFromJsonLd() {
        var result = _emptyResult();
        var scripts = document.querySelectorAll('script[type="application/ld+json"]');

        var product = null;
        for(var i = 0; i < scripts.length; i++) {
            var data = _safeParseJSON(scripts[i].textContent.trim());
            if(data) {
                product = _findProductInGraph(data);
                if(product) break;
            }
        }

        if(!product) return result;

        result.title = product.name || '';
        result.description = product.description || '';
        result.sku = product.sku || product.mpn || product.gtin || product.gtin13 || product.gtin12 || '';
        result.images = _normalizeImages(product.image);

        // Brand
        if(product.brand) {
            if(typeof product.brand === 'string') {
                result.brand = product.brand;
            } else if(product.brand.name) {
                result.brand = product.brand.name;
            }
        }
        result.vendor = result.brand;

        // Offers
        var offers = product.offers || product.offer;
        if(offers) {
            var parsed = _parseOffers(offers);
            result.price = parsed.price;
            result.compareAtPrice = parsed.compareAtPrice;
            result.currency = parsed.currency;
            result.availability = parsed.availability;
            result.variants = parsed.variants;
        }

        // Rating
        if(product.aggregateRating) {
            result.rating.value = String(product.aggregateRating.ratingValue || '');
            result.rating.count = String(product.aggregateRating.reviewCount || product.aggregateRating.ratingCount || '');
        }

        // hasVariant (some sites like Shein use ProductGroup with variants here)
        if(product.hasVariant && Array.isArray(product.hasVariant) && result.variants.length === 0) {
            for(var v = 0; v < product.hasVariant.length; v++) {
                var hv = product.hasVariant[v];
                var variant = {
                    name: hv.name || '',
                    price: '',
                    sku: hv.sku || '',
                    currency: '',
                    image: ''
                };
                if(hv.offers) {
                    var hvParsed = _parseOffers(hv.offers);
                    variant.price = hvParsed.price;
                    variant.currency = hvParsed.currency;
                    // Use first variant price as fallback if main price is empty
                    if(!result.price && hvParsed.price) {
                        result.price = hvParsed.price;
                        result.currency = hvParsed.currency || result.currency;
                        result.availability = hvParsed.availability || result.availability;
                    }
                }
                if(hv.image) {
                    var hvImgs = _normalizeImages(hv.image);
                    if(hvImgs.length) variant.image = hvImgs[0].src;
                }
                if(variant.name || variant.price) {
                    result.variants.push(variant);
                }
            }
        }

        return result;
    }

    // ── Extractor 2: __NEXT_DATA__ ──
    function _extractFromNextData() {
        var result = _emptyResult();
        var el = document.getElementById('__NEXT_DATA__');
        if(!el) return result;

        var data = _safeParseJSON(el.textContent.trim());
        if(!data || !data.props || !data.props.pageProps) return result;

        var pp = data.props.pageProps;

        // Try common paths
        var product = pp.product || pp.productData || pp.item || pp.initialData;

        // Walmart nested path
        if(!product && pp.initialData && pp.initialData.data && pp.initialData.data.product) {
            product = pp.initialData.data.product;
        }

        if(!product || typeof product !== 'object') return result;

        result.title = product.name || product.title || product.productName || '';
        result.description = product.description || product.longDescription || product.shortDescription || '';
        result.sku = product.sku || product.id || product.productId || '';
        result.price = _normalizePrice(product.price || product.currentPrice || product.salePrice || '');
        result.compareAtPrice = _normalizePrice(product.listPrice || product.originalPrice || product.compareAtPrice || '');
        result.currency = product.currency || product.currencyCode || '';

        // Brand
        if(product.brand) {
            result.brand = typeof product.brand === 'string' ? product.brand : (product.brand.name || '');
        }
        result.vendor = result.brand;

        // Images
        if(product.images) {
            var imgArr = Array.isArray(product.images) ? product.images : [product.images];
            for(var i = 0; i < imgArr.length; i++) {
                var img = imgArr[i];
                var src = '';
                if(typeof img === 'string') src = img;
                else if(img && typeof img === 'object') src = img.url || img.src || img.large || img.hero || '';
                if(src) result.images.push({ src: src });
            }
        }
        if(result.images.length === 0 && product.image) {
            result.images = _normalizeImages(product.image);
        }

        // Rating
        if(product.rating) {
            result.rating.value = String(product.rating.average || product.rating.value || product.rating.averageRating || '');
            result.rating.count = String(product.rating.count || product.rating.totalCount || product.rating.numberOfReviews || '');
        }

        return result;
    }

    // ── Extractor 3: Microdata ──
    function _extractFromMicrodata() {
        var result = _emptyResult();

        // Find product scope element (if present)
        var scope = document.querySelector('[itemtype*="schema.org/Product"]') || document;

        var nameEl = scope.querySelector('[itemprop="name"]');
        if(nameEl) result.title = nameEl.textContent.trim() || nameEl.getAttribute('content') || '';

        var descEl = scope.querySelector('[itemprop="description"]');
        if(descEl) result.description = descEl.innerHTML || descEl.getAttribute('content') || '';

        var skuEl = scope.querySelector('[itemprop="sku"]');
        if(skuEl) result.sku = skuEl.textContent.trim() || skuEl.getAttribute('content') || '';

        var brandEl = scope.querySelector('[itemprop="brand"]');
        if(brandEl) {
            var brandNameEl = brandEl.querySelector('[itemprop="name"]');
            result.brand = (brandNameEl ? brandNameEl.textContent.trim() : brandEl.textContent.trim()) || brandEl.getAttribute('content') || '';
        }
        result.vendor = result.brand;

        // Images
        var imgEls = scope.querySelectorAll('[itemprop="image"]');
        for(var i = 0; i < imgEls.length; i++) {
            var el = imgEls[i];
            var src = el.getAttribute('src') || el.getAttribute('content') || el.getAttribute('href') || '';
            if(src) result.images.push({ src: src });
        }

        // Price
        var priceEl = scope.querySelector('[itemprop="price"]');
        if(priceEl) {
            result.price = _normalizePrice(priceEl.getAttribute('content') || priceEl.textContent.trim());
        }

        var currencyEl = scope.querySelector('[itemprop="priceCurrency"]');
        if(currencyEl) {
            result.currency = currencyEl.getAttribute('content') || currencyEl.textContent.trim();
        }

        var availEl = scope.querySelector('[itemprop="availability"]');
        if(availEl) {
            var avail = availEl.getAttribute('content') || availEl.getAttribute('href') || availEl.textContent.trim();
            result.availability = avail.replace('https://schema.org/', '').replace('http://schema.org/', '');
        }

        // Rating
        var ratingEl = scope.querySelector('[itemprop="ratingValue"]');
        if(ratingEl) result.rating.value = ratingEl.getAttribute('content') || ratingEl.textContent.trim();
        var countEl = scope.querySelector('[itemprop="reviewCount"]') || scope.querySelector('[itemprop="ratingCount"]');
        if(countEl) result.rating.count = countEl.getAttribute('content') || countEl.textContent.trim();

        return result;
    }

    // ── Extractor 4: Meta Tags (Open Graph + product:) ──
    function _extractFromMetaTags() {
        var result = _emptyResult();

        function getMeta(property) {
            var el = document.querySelector('meta[property="' + property + '"]') ||
                     document.querySelector('meta[name="' + property + '"]');
            return el ? (el.getAttribute('content') || '') : '';
        }

        result.title = getMeta('og:title');
        result.description = getMeta('og:description');
        result.brand = getMeta('product:brand') || getMeta('og:brand');
        result.vendor = result.brand;

        // Price from meta tags
        result.price = _normalizePrice(getMeta('product:price:amount') || getMeta('og:price:amount'));
        result.currency = getMeta('product:price:currency') || getMeta('og:price:currency');
        result.availability = getMeta('product:availability') || getMeta('og:availability');

        // Images — og:image (possibly multiple)
        var imgMetas = document.querySelectorAll('meta[property="og:image"]');
        for(var i = 0; i < imgMetas.length; i++) {
            var src = imgMetas[i].getAttribute('content');
            if(src) result.images.push({ src: src });
        }

        result.sku = getMeta('product:retailer_item_id') || getMeta('product:sku');

        return result;
    }

    // ── Empty result template ──
    function _emptyResult() {
        return {
            title: '',
            description: '',
            price: '',
            compareAtPrice: '',
            currency: '',
            images: [],
            sku: '',
            brand: '',
            vendor: '',
            availability: '',
            variants: [],
            rating: { value: '', count: '' }
        };
    }

    // ── Merge: pick first non-empty value per field ──
    function _mergeResults() {
        var sources = Array.prototype.slice.call(arguments);
        var merged = _emptyResult();
        merged._sources = {};
        var sourceNames = ['jsonLd', 'nextData', 'microdata', 'metaTags'];
        var fields = ['title', 'description', 'price', 'compareAtPrice', 'currency', 'sku', 'brand', 'vendor', 'availability'];

        for(var f = 0; f < fields.length; f++) {
            var field = fields[f];
            for(var s = 0; s < sources.length; s++) {
                var val = sources[s][field];
                if(val && String(val).trim()) {
                    merged[field] = String(val).trim();
                    merged._sources[field] = sourceNames[s] || ('source' + s);
                    break;
                }
            }
        }

        // Images: pick first source that has images
        for(var si = 0; si < sources.length; si++) {
            if(sources[si].images && sources[si].images.length > 0) {
                merged.images = sources[si].images;
                merged._sources.images = sourceNames[si] || ('source' + si);
                break;
            }
        }

        // Variants: pick first source that has variants
        for(var sv = 0; sv < sources.length; sv++) {
            if(sources[sv].variants && sources[sv].variants.length > 0) {
                merged.variants = sources[sv].variants;
                merged._sources.variants = sourceNames[sv] || ('source' + sv);
                break;
            }
        }

        // Rating: pick first source with value
        for(var sr = 0; sr < sources.length; sr++) {
            if(sources[sr].rating && sources[sr].rating.value) {
                merged.rating = sources[sr].rating;
                merged._sources.rating = sourceNames[sr] || ('source' + sr);
                break;
            }
        }

        return merged;
    }

    // ── Main function ──
    window.importifyExtractProductData = function(forceRefresh) {
        var url = window.location.href;

        // Return cached if available
        if(!forceRefresh && window._importifyProductData[url]) {
            return window._importifyProductData[url];
        }

        var jsonLd = _extractFromJsonLd();
        var nextData = _extractFromNextData();
        var microdata = _extractFromMicrodata();
        var metaTags = _extractFromMetaTags();

        var merged = _mergeResults(jsonLd, nextData, microdata, metaTags);
        merged._url = url;

        // Cache
        window._importifyProductData[url] = merged;

        return merged;
    };

})();
