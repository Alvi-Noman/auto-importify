/**
 * selector-registry.js
 *
 * Centralized registry of CSS selectors, JSON paths, and meta tags
 * used by each marketplace scraper. Phase 1: local read-only reference
 * for diagnostics auditing. Phase 2 (future): remote overrides via
 * chrome.storage.local from an admin panel.
 *
 * Each marketplace maps field names to an ordered array of selector entries.
 * The first entry that succeeds wins (fallback chain).
 *
 * Entry fields:
 *   type     — "css" | "json" | "jsonld" | "meta"
 *   selector — CSS selector (or meta name/property, or script tag selector)
 *   method   — (css only) "text" | "html" | "attr"
 *   attr     — (css + method=attr) attribute name
 *   path     — (json/jsonld) dot-notation path; [*] for arrays
 *   multi    — true if should return array of all matches
 */

/* ──────────────────────────────────────────────────────
   Registry Data
   ────────────────────────────────────────────────────── */
window.IMPORTIFY_SELECTOR_REGISTRY = {

    /* ── Walmart ─────────────────────────────────────── */
    walmart: {
        title: [
            {type:"css", selector:"h1[itemprop='name']", method:"text"},
            {type:"css", selector:"h1[data-automation='product-title']", method:"text"},
            {type:"css", selector:".prod-ProductTitle", method:"attr", attr:"content"}
        ],
        price: [
            {type:"css", selector:"span[itemprop='price']", method:"text"},
            {type:"css", selector:"span[data-automation='buybox-price']", method:"text"},
            {type:"css", selector:".product-price-analytics", method:"attr", attr:"data-analytics-value"},
            {type:"json", selector:"#__NEXT_DATA__", path:"props.pageProps.initialData.data.product"}
        ],
        images: [
            {type:"css", selector:"section[data-testid='vertical-hero-carousel'] div[data-testid='vertical-carousel-container'] img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:".hover-zoom-hero-image", method:"attr", attr:"src", multi:true},
            {type:"json", selector:"#__NEXT_DATA__", path:"props.pageProps.initialData.data.product.imageInfo.allImages[*].url", multi:true}
        ],
        description: [
            {type:"css", selector:"section[data-testid='product-description'] .dangerous-html", method:"html"},
            {type:"css", selector:"div[data-automation='long-description']", method:"html"},
            {type:"css", selector:"#about-product-section", method:"html"}
        ],
        variants: [
            {type:"json", selector:"#__NEXT_DATA__", path:"props.pageProps.initialData.data.product.variantCriteria"}
        ],
        vendor: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"brand"},
            {type:"css", selector:"span[itemprop='brand']", method:"text"},
            {type:"css", selector:".prod-BrandName:first span", method:"text"}
        ],
        sku: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"sku"}
        ],
        tags: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"itemListElement[*].item.name"}
        ]
    },

    /* ── Amazon ──────────────────────────────────────── */
    amazon: {
        title: [
            {type:"css", selector:"#productTitle", method:"text"},
            {type:"css", selector:"#title span#ebooksProductTitle", method:"text"},
            {type:"css", selector:"#product-title h1.a-size-large", method:"text"}
        ],
        price: [
            {type:"css", selector:"#apex_desktop .apexPriceToPay span", method:"text"},
            {type:"css", selector:"#apex_desktop .priceToPay span", method:"text"},
            {type:"css", selector:"#apex_desktop .a-price span", method:"text"},
            {type:"css", selector:"#corePrice_feature_div .a-price", method:"text"},
            {type:"css", selector:"#twister_feature_div .twister_swatch_price", method:"text"}
        ],
        images: [
            {type:"css", selector:"div #imgTagWrapperId img", method:"attr", attr:"src"},
            {type:"css", selector:"#altImages li:not(.360IngressTemplate) img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:"#imageBlockThumbs img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:"#feature-bullets", method:"html"},
            {type:"css", selector:"#productDescription", method:"html"},
            {type:"css", selector:"#descriptionAndDetails", method:"html"}
        ],
        variants: [
            {type:"css", selector:"#twister-plus-inline-twister-card ul[data-a-button-group]", method:"attr", attr:"data-a-button-group"},
            {type:"css", selector:"#twisterContainer form div.a-section", method:"html", multi:true}
        ],
        vendor: [
            {type:"css", selector:"a[href*='/shop/']", method:"text"}
        ],
        sku: [
            {type:"css", selector:"th:contains(ASIN)", method:"text"},
            {type:"css", selector:".a-text-bold:contains(ASIN)", method:"text"}
        ],
        tags: []
    },

    /* ── AliExpress ──────────────────────────────────── */
    aliexpress: {
        title: [
            {type:"json", selector:"script", path:"runParams.data.ae_item_base_info_dto.subject"}
        ],
        price: [
            {type:"json", selector:"script", path:"runParams.data.ae_item_sku_info_dtos[0].sku_price"}
        ],
        images: [
            {type:"json", selector:"script", path:"runParams.data.ae_multimedia_info_dto.image_urls", multi:true}
        ],
        description: [
            {type:"json", selector:"script", path:"runParams.data.ae_item_base_info_dto.detail"}
        ],
        variants: [
            {type:"json", selector:"script", path:"runParams.data.ae_item_sku_info_dtos"}
        ],
        vendor: [],
        sku: [],
        tags: [],
        _note: "AliExpress primarily uses API via app.importify.net. GLOBAL_DATA from window.runParams is the main source."
    },

    /* ── Temu ────────────────────────────────────────── */
    temu: {
        title: [
            {type:"css", selector:"h1", method:"text"},
            {type:"meta", selector:"og:title"}
        ],
        price: [
            {type:"css", selector:"span[data-type='price']", method:"text"}
        ],
        images: [
            {type:"css", selector:"#leftContent div[class*='thumbInner-'] div img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:"#leftContent div[aria-label='Goods image'] img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:"h2[aria-label='Description']", method:"html"},
            {type:"css", selector:"#goodsDetail", method:"html"}
        ],
        variants: [
            {type:"css", selector:"#rightContent div[aria-label]", method:"text", multi:true}
        ],
        vendor: [
            {type:"meta", selector:"og:site_name"}
        ],
        sku: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"inProductGroupWithID"}
        ],
        tags: [],
        _note: "Temu uses embedded JSON (window.__NEXT_DATA__ or window.rawData) as primary source, CSS as fallback."
    },

    /* ── Shopee ──────────────────────────────────────── */
    shopee: {
        title: [
            {type:"meta", selector:"og:title"}
        ],
        price: [
            {type:"css", selector:".flex.items-center._2n_9_X .flex.items-center ._3n5NQx", method:"text"},
            {type:"css", selector:".flex.flex-column .flex.items-center ._3n5NQx", method:"text"},
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"offers.lowPrice"}
        ],
        images: [
            {type:"css", selector:"section.product-briefing picture img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:".page-product .flex.flex-column .airUhU img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:".product-detail.page-product__detail", method:"html"}
        ],
        variants: [
            {type:"css", selector:".flex.items-center .product-variation", method:"text", multi:true}
        ],
        vendor: [],
        sku: [],
        tags: [],
        _note: "Shopee uses embedded JSON (script[type='application/json']) and dynamic class names that change frequently."
    },

    /* ── Etsy ────────────────────────────────────────── */
    etsy: {
        title: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"name"},
            {type:"css", selector:"h1", method:"text"}
        ],
        price: [
            {type:"css", selector:"div[data-buy-box-region='price'] div[data-selector='price-only'] p", method:"text"},
            {type:"css", selector:"div[data-buy-box-region='price'] p", method:"text"},
            {type:"meta", selector:"product:price:amount"},
            {type:"meta", selector:"etsymarketplace:price_value"}
        ],
        images: [
            {type:"css", selector:".listing-page__carousel .carousel .carousel-pane img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:"div[data-component='listing-page-image-carousel'] .carousel-pane img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:"#product-details-content-toggle", method:"html"},
            {type:"css", selector:"div[data-id='description-text']", method:"html"},
            {type:"css", selector:".description", method:"html"}
        ],
        variants: [
            {type:"css", selector:"#variations select.variation-selector option", method:"text", multi:true},
            {type:"css", selector:"#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation select", method:"html", multi:true}
        ],
        vendor: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"brand.name"},
            {type:"css", selector:"a[href*='/shop/']", method:"text"}
        ],
        sku: [],
        tags: []
    },

    /* ── Shein ───────────────────────────────────────── */
    shein: {
        title: [
            {type:"css", selector:".product-intro__head-name", method:"text"},
            {type:"css", selector:"h1.name", method:"text"},
            {type:"css", selector:"h4.name", method:"text"}
        ],
        price: [
            {type:"css", selector:".ProductIntroHeadPrice__head-mainprice .original", method:"attr", attr:"aria-label"},
            {type:"css", selector:".price-estimated-percent__container .price-estimated-percent__price", method:"text"},
            {type:"css", selector:".product-intro__head-price span", method:"text"}
        ],
        images: [
            {type:"css", selector:".vertical-wrap img", method:"attr", attr:"data-src", multi:true},
            {type:"css", selector:".main-picture ul.thumbs-picture li .crop-image-container", method:"attr", attr:"data-before-crop-src", multi:true}
        ],
        description: [
            {type:"css", selector:".product-intro__description-table", method:"html"},
            {type:"css", selector:".product-intro__attr-wrap", method:"html"}
        ],
        variants: [
            {type:"css", selector:".product-intro__size .common-local-size__country", method:"text", multi:true}
        ],
        vendor: [],
        sku: [
            {type:"css", selector:".product-intro__head-sku", method:"text"},
            {type:"css", selector:"span.sku", method:"text"}
        ],
        tags: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"itemListElement[*].name"}
        ],
        _note: "Shein primarily uses window.productIntroData JSON object, CSS as fallback."
    },

    /* ── DHgate ──────────────────────────────────────── */
    dhgate: {
        title: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"name"},
            {type:"css", selector:"div[data-section='SectionProductTitle'] h1", method:"text"},
            {type:"css", selector:"h1", method:"text"}
        ],
        price: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"offers.price"},
            {type:"css", selector:"#bulkSavingList .slick-list .slick-slide", method:"text"}
        ],
        images: [
            {type:"css", selector:"ul[spm-c='imagelist'] li img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:"section[data-section='SectionProductSpecifications']", method:"html"},
            {type:"css", selector:".description", method:"html"},
            {type:"css", selector:"div[class*='prodSpecifications_prodSpecifications']", method:"html"}
        ],
        variants: [],
        vendor: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"offers.seller.name"},
            {type:"css", selector:"a[class*='storeNavagation_storeName']", method:"text"},
            {type:"css", selector:".seller-information > .selle-name > a", method:"text"}
        ],
        sku: [],
        tags: []
    },

    /* ── Alibaba ─────────────────────────────────────── */
    alibaba: {
        title: [
            {type:"css", selector:".J_ppname", method:"text"}
        ],
        price: [
            {type:"css", selector:".J_pprice > .font-light-red", method:"text"}
        ],
        images: [],
        description: [
            {type:"css", selector:".aliDataTable", method:"html"},
            {type:"css", selector:"#J-product-detail .box-first .quick-detail", method:"html"},
            {type:"css", selector:"#richTextContainer > table", method:"html"}
        ],
        variants: [],
        vendor: [
            {type:"css", selector:".company-name", method:"text"}
        ],
        sku: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"sku"}
        ],
        tags: [],
        _note: "Alibaba uses window.importifyAlibabaProductData (set by injected script) as primary source."
    },

    /* ── Banggood ────────────────────────────────────── */
    banggood: {
        title: [
            {type:"css", selector:"h1.product-title .product-title-text", method:"attr", attr:"data-text"},
            {type:"css", selector:".title_strong", method:"text"},
            {type:"css", selector:".pro_right > h1", method:"text"},
            {type:"meta", selector:"og:title"}
        ],
        price: [
            {type:"css", selector:".main-price", method:"text"},
            {type:"css", selector:".now", method:"text"},
            {type:"css", selector:".item_now_price", method:"text"},
            {type:"meta", selector:"price"}
        ],
        images: [
            {type:"css", selector:".product-image .imgList-slide ul li", method:"attr", attr:"data-large", multi:true},
            {type:"css", selector:".thumbnail-box ul li", method:"attr", attr:"data-large", multi:true},
            {type:"css", selector:".good_photo_min ul li a", method:"attr", attr:"big", multi:true}
        ],
        description: [
            {type:"css", selector:"#J-specification .specification-box", method:"html"},
            {type:"css", selector:".detail-tab-cnt .tab-cnt-description #specification", method:"html"},
            {type:"css", selector:"#tab-description", method:"html"},
            {type:"css", selector:"div[aria-cont='productdetails']", method:"html"}
        ],
        variants: [],
        vendor: [],
        sku: [],
        tags: []
    },

    /* ── Costco ──────────────────────────────────────── */
    costco: {
        title: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"name"},
            {type:"css", selector:"h1[itemprop='name']", method:"text"},
            {type:"css", selector:"h1.product-name", method:"text"}
        ],
        price: [
            {type:"css", selector:"span[data-testid='Text_single-price-whole-value']", method:"text"},
            {type:"meta", selector:"product:price:amount"},
            {type:"css", selector:".your-price .value", method:"text"},
            {type:"css", selector:"span[automation-id='productPriceOutput']", method:"text"}
        ],
        images: [
            {type:"css", selector:"div[data-testid='product-hero'] > button[data-testid='media-container'] > img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:".product-gallery .gallery-image img", method:"attr", attr:"data-zoom-image", multi:true},
            {type:"css", selector:"#imageViewer .slick-list .slick-slide img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:"div[data-testid='Accordion_product_details'] > ul > li", method:"html"},
            {type:"css", selector:".features-container", method:"html"},
            {type:"css", selector:".product-details-content-wrapper", method:"html"}
        ],
        variants: [
            {type:"css", selector:"div[data-testid='variants-accordion-textVariant'] > fieldset", method:"html", multi:true},
            {type:"css", selector:"div[data-testid='variants-accordion-colorSwatch'] > fieldset", method:"html", multi:true}
        ],
        vendor: [
            {type:"css", selector:"div[data-testid='Text_brand-name']", method:"text"},
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"brand.name"}
        ],
        sku: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"sku"}
        ],
        tags: []
    },

    /* ── Lazada ──────────────────────────────────────── */
    lazada: {
        title: [
            {type:"css", selector:".pdp-product-title", method:"text"}
        ],
        price: [
            {type:"css", selector:".pdp-v2-product-price-content-salePrice-amount", method:"text"},
            {type:"css", selector:".pdp-v2-product-price-content-originalPrice-amount", method:"text"},
            {type:"css", selector:".pdp-product-price > span:first", method:"text"}
        ],
        images: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"image", multi:true},
            {type:"css", selector:".next-slick-horizontal .next-slick-track img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:".pdp-product-highlights", method:"html"},
            {type:"css", selector:".detail-content", method:"html"},
            {type:"css", selector:".pdp-product-desc-v2", method:"html"},
            {type:"css", selector:".pdp-product-desc", method:"html"}
        ],
        variants: [
            {type:"css", selector:".sku-selector > div", method:"html", multi:true}
        ],
        vendor: [],
        sku: [
            {type:"jsonld", selector:"script[type='application/ld+json']", path:"sku"}
        ],
        tags: []
    },

    /* ── Nordstrom ───────────────────────────────────── */
    nordstrom: {
        title: [
            {type:"css", selector:"h1[itemprop='name']", method:"text"}
        ],
        price: [
            {type:"css", selector:"span:contains('Price')", method:"text"}
        ],
        images: [
            {type:"css", selector:"#carousel-container-media-carousel-wrapper:first ul li img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:"#product-page-thumbnail-gallery li img", method:"attr", attr:"src", multi:true}
        ],
        description: [
            {type:"css", selector:"div:contains('Details & Care')", method:"html"}
        ],
        variants: [
            {type:"css", selector:"ul[role='listbox'] li > div > div span:first", method:"text", multi:true}
        ],
        vendor: [
            {type:"css", selector:"section.wii70 h2", method:"text"}
        ],
        sku: [],
        tags: [],
        _note: "Nordstrom primarily uses window.__INITIAL_CONFIG__ embedded JSON, CSS as fallback."
    },

    /* ── Tmall/Taobao ───────────────────────────────── */
    taobao: {
        title: [
            {type:"css", selector:"h1[class*='ItemHeader--mainTitle']", method:"text"},
            {type:"css", selector:"h1[class*='ItemTitle--mainTitle']", method:"text"},
            {type:"css", selector:"h1[class*='mainTitle--']", method:"text"},
            {type:"css", selector:".tb-main-title", method:"text"},
            {type:"meta", selector:"og:title"}
        ],
        price: [
            {type:"css", selector:"span[class*='Price--current']", method:"text"},
            {type:"css", selector:"span[class*='priceText--']", method:"text"},
            {type:"css", selector:".tb-item-info-r .tm-price", method:"text"},
            {type:"meta", selector:"product:price:amount"}
        ],
        images: [
            {type:"css", selector:"div[class*='PicGallery--root'] li[class*='PicGallery--thumbnail'] img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:"ul[class*='PicGallery--thumbnails'] li img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:".tb-gallery ul li img", method:"attr", attr:"src", multi:true},
            {type:"meta", selector:"og:image"}
        ],
        description: [],
        variants: [
            {type:"css", selector:".skuWrapper div[class*='skuItem--']", method:"html", multi:true},
            {type:"css", selector:".skuWrapper .skuCate", method:"html", multi:true}
        ],
        vendor: [],
        sku: [],
        tags: []
    },

    /* ── 1688 ────────────────────────────────────────── */
    "1688": {
        title: [
            {type:"css", selector:".d-title", method:"text"},
            {type:"css", selector:".od-pc-offer-title-contain .title-text", method:"text"},
            {type:"css", selector:".od-pc-layout-top .title-info-name", method:"text"},
            {type:"css", selector:"#productTitle h1", method:"text"}
        ],
        price: [
            {type:"css", selector:".od-pc-offer-price-contain .price-box .price-text", method:"text"},
            {type:"meta", selector:"og:product:price"}
        ],
        images: [
            {type:"css", selector:".detail-gallery-turn .detail-gallery-turn-wrapper .detail-gallery-img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:".widget-detail-booth-image ul li img", method:"attr", attr:"src", multi:true},
            {type:"css", selector:"#dt-tab ul li img", method:"attr", attr:"src", multi:true},
            {type:"meta", selector:"og:image"}
        ],
        description: [],
        variants: [
            {type:"css", selector:".sku-prop-module-name", method:"text", multi:true}
        ],
        vendor: [],
        sku: [],
        tags: [],
        _note: "1688 primarily uses localStorage-cached JSON from window.context (injected via 1688_js_get.js in MAIN world)."
    },

    /* ── Emmacloth ───────────────────────────────────── */
    emmacloth: {
        title: [
            {type:"css", selector:".good_descright h1", method:"text"},
            {type:"css", selector:"h1[itemprop='name']", method:"text"}
        ],
        price: [
            {type:"css", selector:"#member_price_u", method:"attr", attr:"price"},
            {type:"css", selector:"span#ProductPrice", method:"attr", attr:"content"}
        ],
        images: [
            {type:"css", selector:".otheImg_li img", method:"attr", attr:"imgb", multi:true},
            {type:"css", selector:".product-single .product-single__photos .product-single__image-wrapper", method:"attr", attr:"data-zoom", multi:true}
        ],
        description: [
            {type:"css", selector:"div[class*='style_features'] .fun-pc-std-collapse-content", method:"html"},
            {type:"css", selector:".ItemSpecificationCenter.goods_description_center", method:"html"},
            {type:"css", selector:"div[itemprop='description']", method:"html"}
        ],
        variants: [
            {type:"css", selector:"#_related_goods em:contains(Color)", method:"text"},
            {type:"css", selector:".good_size .good_size_cell", method:"attr", attr:"value-caption", multi:true},
            {type:"css", selector:".selector-wrapper select.single-option-selector option", method:"text", multi:true}
        ],
        vendor: [],
        sku: [
            {type:"css", selector:"#productCodeSpan", method:"text"}
        ],
        tags: []
    }
};


/* ──────────────────────────────────────────────────────
   Helper: resolveJsonPath
   Walks a dot-notation path through a JSON object.
   Supports [*] for array expansion and [0] for first element.
   ────────────────────────────────────────────────────── */
function resolveJsonPath(obj, path) {
    if (!obj || !path) return null;

    var segments = path.replace(/\[(\*|\d+)\]/g, '.$1').split('.');
    var current = [obj];

    for (var i = 0; i < segments.length; i++) {
        var seg = segments[i];
        if (!seg) continue;
        var next = [];

        for (var j = 0; j < current.length; j++) {
            var node = current[j];
            if (node == null) continue;

            if (seg === '*') {
                // Expand array
                if (Array.isArray(node)) {
                    for (var k = 0; k < node.length; k++) {
                        next.push(node[k]);
                    }
                }
            } else if (/^\d+$/.test(seg)) {
                var idx = parseInt(seg, 10);
                if (Array.isArray(node) && node[idx] !== undefined) {
                    next.push(node[idx]);
                }
            } else {
                if (node[seg] !== undefined) {
                    next.push(node[seg]);
                }
            }
        }

        if (next.length === 0) return null;
        current = next;
    }

    // If single result, unwrap
    return current.length === 1 ? current[0] : current;
}


/* ──────────────────────────────────────────────────────
   Helper: runSelectorChain
   Tries each selector entry in order. Returns first
   successful extraction or null.
   ────────────────────────────────────────────────────── */
function runSelectorChain(field, entries) {
    if (!entries || !entries.length) return null;

    for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var result = null;

        try {
            switch (entry.type) {

                case 'css':
                    var $el = entry.multi ? $(entry.selector) : $(entry.selector).first();
                    if (!$el.length) continue;

                    if (entry.method === 'text') {
                        result = entry.multi
                            ? $el.map(function(){ return $(this).text().trim(); }).get().filter(function(v){ return v; })
                            : $el.text().trim();
                    } else if (entry.method === 'html') {
                        result = entry.multi
                            ? $el.map(function(){ return $(this).html(); }).get().filter(function(v){ return v; })
                            : $el.html();
                    } else if (entry.method === 'attr' && entry.attr) {
                        result = entry.multi
                            ? $el.map(function(){ return $(this).attr(entry.attr); }).get().filter(function(v){ return v; })
                            : $el.attr(entry.attr);
                    }
                    break;

                case 'json':
                    var $script = $(entry.selector).first();
                    if (!$script.length) continue;
                    var scriptText = $script.text();
                    if (!scriptText) continue;
                    var parsed = JSON.parse(scriptText);
                    if (entry.path) {
                        result = resolveJsonPath(parsed, entry.path);
                    } else {
                        result = parsed;
                    }
                    break;

                case 'jsonld':
                    var $ldScripts = $('script[type="application/ld+json"]');
                    if (!$ldScripts.length) continue;
                    $ldScripts.each(function() {
                        if (result) return; // already found
                        try {
                            var ld = JSON.parse($(this).text());
                            // Handle arrays of schema objects
                            if (Array.isArray(ld)) {
                                for (var li = 0; li < ld.length; li++) {
                                    if (ld[li] && ld[li]['@type'] === 'Product' && entry.path) {
                                        var r = resolveJsonPath(ld[li], entry.path);
                                        if (r) { result = r; return; }
                                    }
                                }
                            } else if (ld && ld['@type'] === 'Product' && entry.path) {
                                var r2 = resolveJsonPath(ld, entry.path);
                                if (r2) result = r2;
                            }
                            // BreadcrumbList for tags
                            if (!result && ld && ld['@type'] === 'BreadcrumbList' && entry.path) {
                                var r3 = resolveJsonPath(ld, entry.path);
                                if (r3) result = r3;
                            }
                        } catch(e) {}
                    });
                    break;

                case 'meta':
                    var $meta = $('meta[name="' + entry.selector + '"], meta[property="' + entry.selector + '"], meta[itemprop="' + entry.selector + '"]');
                    if ($meta.length) {
                        result = $meta.first().attr('content');
                    }
                    break;
            }
        } catch(e) {
            continue;
        }

        // Validate result
        if (result != null) {
            if (typeof result === 'string' && result.trim() === '') continue;
            if (Array.isArray(result) && result.length === 0) continue;
            return { value: result, selectorIndex: i, entry: entry };
        }
    }

    return null;
}


/* ──────────────────────────────────────────────────────
   Registry Loader
   Phase 2 will add chrome.storage.local override check.
   ────────────────────────────────────────────────────── */
function importifyGetSelectorRegistry(marketplace) {
    return window.IMPORTIFY_SELECTOR_REGISTRY[marketplace] || null;
}


/* ──────────────────────────────────────────────────────
   Diagnostics Audit
   Runs all registry selectors for a marketplace against
   the current page DOM. Returns field → result map.
   ────────────────────────────────────────────────────── */
function runRegistryAudit(marketplace) {
    var registry = importifyGetSelectorRegistry(marketplace);
    if (!registry) return null;

    var fields = ['title', 'price', 'images', 'description', 'variants', 'vendor', 'sku', 'tags'];
    var audit = {};

    for (var i = 0; i < fields.length; i++) {
        var field = fields[i];
        var entries = registry[field];
        if (!entries || !entries.length) {
            audit[field] = { status: 'no_selectors', value: null, selectorIndex: -1, totalSelectors: 0 };
            continue;
        }

        var result = runSelectorChain(field, entries);
        if (result) {
            // Determine preview value
            var preview = result.value;
            if (typeof preview === 'string' && preview.length > 100) {
                preview = preview.substring(0, 100) + '...';
            } else if (Array.isArray(preview)) {
                preview = preview.length + ' items';
            } else if (typeof preview === 'object') {
                preview = JSON.stringify(preview).substring(0, 100) + '...';
            }

            audit[field] = {
                status: 'hit',
                value: preview,
                selectorIndex: result.selectorIndex,
                totalSelectors: entries.length,
                matchedEntry: result.entry
            };
        } else {
            audit[field] = {
                status: 'miss',
                value: null,
                selectorIndex: -1,
                totalSelectors: entries.length
            };
        }
    }

    return audit;
}
