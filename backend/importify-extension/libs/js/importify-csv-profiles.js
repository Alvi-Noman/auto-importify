/**
 * Importify CSV Product Import — Profile Detection & Helpers
 *
 * Detects known CSV formats (Shopify, AutoDS, DSers, etc.) and provides
 * fuzzy column matching for unknown formats. Also includes parsing helpers
 * for prices, images, and HTML sanitization.
 */

/* ── Global state ───────────────────────────────────────────────── */
var importifyCsvParsedData  = null;   // Raw PapaParse rows (array of objects)
var importifyCsvHeaders     = null;   // Column header names (array of strings)

/* ── CSV Format Profiles ────────────────────────────────────────── */

var IMPORTIFY_CSV_PROFILES = [

    /* 1. Shopify Standard Export */
    {
        name: 'Shopify',
        detect: function(headers) {
            return headers.indexOf('Handle') > -1
                && headers.indexOf('Title') > -1
                && headers.indexOf('Body (HTML)') > -1
                && headers.indexOf('Variant Price') > -1;
        },
        mapping: {
            title:                'Title',
            body_html:            'Body (HTML)',
            vendor:               'Vendor',
            product_type:         'Type',
            tags:                 'Tags',
            published:            'Published',
            handle:               'Handle',
            option1_name:         'Option1 Name',
            option1_value:        'Option1 Value',
            option2_name:         'Option2 Name',
            option2_value:        'Option2 Value',
            option3_name:         'Option3 Name',
            option3_value:        'Option3 Value',
            variant_sku:          'Variant SKU',
            variant_price:        'Variant Price',
            variant_compare_price:'Variant Compare At Price',
            variant_weight:       'Variant Grams',
            variant_barcode:      'Variant Barcode',
            image_src:            'Image Src',
            image_alt:            'Image Alt Text',
            sku:                  'Variant SKU'
        }
    },

    /* 2. Importify Own Export */
    {
        name: 'Importify',
        detect: function(headers) {
            return headers.indexOf('Product id') > -1
                && headers.indexOf('Name') > -1
                && headers.indexOf('Link') > -1
                && headers.indexOf('Picture') > -1;
        },
        mapping: {
            title:      'Name',
            image_src:  'Picture',
            sku:        'Sku',
            source_url: 'Link'
        }
    },

    /* 3. AutoDS */
    {
        name: 'AutoDS',
        detect: function(headers) {
            var h = headers.join(',').toLowerCase();
            return h.indexOf('autods') > -1
                && h.indexOf('product name') > -1;
        },
        mapping: {
            title:          'Product Name',
            body_html:      'Product Description',
            variant_price:  'Price',
            image_src:      'Main Image',
            source_url:     'Product URL',
            variant_sku:    'SKU',
            tags:           'Tags'
        }
    },

    /* 4. DSers */
    {
        name: 'DSers',
        detect: function(headers) {
            var h = headers.join(',').toLowerCase();
            return (h.indexOf('dsers') > -1 || h.indexOf('aliexpress product id') > -1)
                && h.indexOf('product name') > -1;
        },
        mapping: {
            title:          'Product Name',
            body_html:      'Description',
            variant_price:  'Price',
            image_src:      'Image',
            source_url:     'Source',
            variant_sku:    'SKU',
            tags:           'Tags',
            vendor:         'Vendor'
        }
    },

    /* 5. CJDropshipping */
    {
        name: 'CJDropshipping',
        detect: function(headers) {
            var h = headers.join(',').toLowerCase();
            return h.indexOf('cj') > -1
                && (h.indexOf('product name') > -1 || h.indexOf('productname') > -1);
        },
        mapping: {
            title:          'Product Name',
            body_html:      'Product Description',
            variant_price:  'Price',
            image_src:      'Image URL',
            variant_sku:    'SKU',
            variant_weight: 'Weight',
            source_url:     'Product URL'
        }
    },

    /* 6. Zendrop */
    {
        name: 'Zendrop',
        detect: function(headers) {
            var h = headers.join(',').toLowerCase();
            return h.indexOf('zendrop') > -1
                && h.indexOf('product') > -1;
        },
        mapping: {
            title:          'Product Name',
            body_html:      'Description',
            variant_price:  'Price',
            image_src:      'Image',
            variant_sku:    'SKU',
            source_url:     'Product URL'
        }
    },

    /* 7. Syncee */
    {
        name: 'Syncee',
        detect: function(headers) {
            var h = headers.join(',').toLowerCase();
            return h.indexOf('syncee') > -1
                || (h.indexOf('product name') > -1 && h.indexOf('syncee') > -1);
        },
        mapping: {
            title:          'Product Name',
            body_html:      'Description',
            variant_price:  'Price',
            image_src:      'Image URL',
            variant_sku:    'SKU',
            vendor:         'Brand',
            product_type:   'Category'
        }
    },

    /* 8. Oberlo (legacy) */
    {
        name: 'Oberlo',
        detect: function(headers) {
            var h = headers.join(',').toLowerCase();
            return h.indexOf('oberlo') > -1
                || (h.indexOf('product name') > -1 && h.indexOf('aliexpress url') > -1);
        },
        mapping: {
            title:          'Product Name',
            body_html:      'Description',
            variant_price:  'Price',
            image_src:      'Image',
            source_url:     'AliExpress URL',
            variant_sku:    'SKU'
        }
    },

    /* 9. WooCommerce Built-in Export */
    {
        name: 'WooCommerce Built-in',
        detect: function(headers) {
            return headers.indexOf('Name') > -1
                && headers.indexOf('Regular price') > -1
                && (headers.indexOf('Categories') > -1 || headers.indexOf('Short description') > -1);
        },
        mapping: {
            title:                  'Name',
            body_html:              'Description',
            variant_price:          'Regular price',
            variant_compare_price:  'Sale price',
            image_src:              'Images',
            variant_sku:            'SKU',
            sku:                    'SKU',
            tags:                   'Tags',
            product_type:           'Categories',
            variant_weight:         'Weight (kg)',
            published:              'Published',
            woo_attr_1_name:        'Attribute 1 name',
            woo_attr_1_values:      'Attribute 1 value(s)',
            woo_attr_2_name:        'Attribute 2 name',
            woo_attr_2_values:      'Attribute 2 value(s)',
            woo_attr_3_name:        'Attribute 3 name',
            woo_attr_3_values:      'Attribute 3 value(s)'
        }
    },

    /* 10. WooCommerce WordPress DB Export */
    {
        name: 'WooCommerce',
        detect: function(headers) {
            return headers.indexOf('post_title') > -1
                && headers.indexOf('post_content') > -1
                && headers.indexOf('regular_price') > -1;
        },
        mapping: {
            title:                  'post_title',
            body_html:              'post_content',
            variant_price:          'regular_price',
            variant_compare_price:  'sale_price',
            image_src:              'images',
            variant_sku:            'sku',
            vendor:                 'tax:product_brand',
            product_type:           'tax:product_type',
            tags:                   'tax:product_tag',
            variant_weight:         'weight'
        }
    },

    /* 11. Generic / Loose Shopify-style (Handle + Title) */
    {
        name: 'Shopify (Variant)',
        detect: function(headers) {
            return headers.indexOf('Handle') > -1
                && headers.indexOf('Title') > -1;
        },
        mapping: {
            title:                 'Title',
            body_html:             'Body (HTML)',
            vendor:                'Vendor',
            product_type:          'Type',
            tags:                  'Tags',
            handle:                'Handle',
            image_src:             'Image Src',
            variant_sku:           'Variant SKU',
            variant_price:         'Variant Price',
            option1_name:          'Option1 Name',
            option1_value:         'Option1 Value',
            option2_name:          'Option2 Name',
            option2_value:         'Option2 Value',
            option3_name:          'Option3 Name',
            option3_value:         'Option3 Value',
            variant_compare_price: 'Variant Compare At Price',
            variant_weight:        'Variant Grams',
            variant_barcode:       'Variant Barcode'
        }
    }
];


/* ── Exact Format Detection ─────────────────────────────────────── */

function importifyCsvDetectFormat(headers) {
    if (!headers || !headers.length) return null;

    for (var i = 0; i < IMPORTIFY_CSV_PROFILES.length; i++) {
        try {
            if (IMPORTIFY_CSV_PROFILES[i].detect(headers)) {
                return IMPORTIFY_CSV_PROFILES[i];
            }
        } catch (e) { /* skip broken detector */ }
    }
    return null;
}


/* ── Fuzzy Detection (unknown formats) ──────────────────────────── */

var _csvFuzzyPatterns = {
    title:                ['title', 'name', 'productname', 'producttitle', 'itemname', 'itemtitle', 'product'],
    body_html:            ['description', 'body', 'bodyhtml', 'productdescription', 'htmlbody', 'desc', 'content', 'details', 'shortdescription'],
    variant_price:        ['price', 'variantprice', 'saleprice', 'sellingprice', 'cost', 'retailprice', 'unitprice', 'amount', 'regularprice'],
    variant_compare_price:['compareatprice', 'compareprice', 'originalprice', 'msrp', 'listprice', 'oldprice', 'retailprice', 'wasprice'],
    image_src:            ['image', 'imagesrc', 'imageurl', 'mainimage', 'photo', 'thumbnail', 'pictureurl', 'picture', 'images', 'img', 'media'],
    sku:                  ['sku', 'variantsku', 'productsku', 'itemsku', 'productid', 'itemid', 'itemcode', 'productcode'],
    variant_barcode:      ['barcode', 'upc', 'ean', 'gtin', 'isbn'],
    vendor:               ['vendor', 'brand', 'manufacturer', 'supplier', 'vendorname', 'brandname', 'maker'],
    product_type:         ['type', 'producttype', 'category', 'collection', 'department', 'productcategory'],
    tags:                 ['tags', 'keywords', 'labels', 'producttags'],
    variant_weight:       ['weight', 'variantgrams', 'grams', 'weightkg', 'weightlbs', 'weightg', 'mass'],
    source_url:           ['url', 'sourceurl', 'producturl', 'link', 'supplierurl', 'originurl', 'aliexpressurl', 'amazonurl'],
    handle:               ['handle', 'slug', 'permalink'],
    option1_name:         ['option1name', 'optionname1', 'variantoption1'],
    option1_value:        ['option1value', 'optionvalue1', 'size', 'variant', 'varianttitle', 'variation'],
    option2_name:         ['option2name', 'optionname2', 'variantoption2'],
    option2_value:        ['option2value', 'optionvalue2', 'color', 'colour'],
    option3_name:         ['option3name', 'optionname3', 'variantoption3'],
    option3_value:        ['option3value', 'optionvalue3', 'material', 'style']
};

function importifyCsvFuzzyDetect(headers) {
    if (!headers || !headers.length) return null;

    var normalized = headers.map(function(h) {
        return h.toLowerCase().replace(/[^a-z0-9]/g, '');
    });

    var mapping = {};
    var matched = 0;

    for (var field in _csvFuzzyPatterns) {
        var patterns = _csvFuzzyPatterns[field];
        for (var p = 0; p < patterns.length; p++) {
            var idx = normalized.indexOf(patterns[p]);
            if (idx > -1 && !mapping[field]) {
                mapping[field] = headers[idx]; // Use original header name
                matched++;
                break;
            }
        }
    }

    // Must at least match title
    if (!mapping.title) return null;

    return {
        name: 'Auto-detected',
        mapping: mapping,
        matchedCount: matched
    };
}


/* ── Column Lookup Helper ───────────────────────────────────────── */

function importifyCsvFindColumn(row, colName) {
    if (!row || !colName) return '';
    if (typeof row[colName] !== 'undefined' && row[colName] !== null) {
        return String(row[colName]);
    }
    // Case-insensitive fallback
    var lower = colName.toLowerCase();
    for (var key in row) {
        if (key.toLowerCase() === lower) {
            return row[key] !== null && row[key] !== undefined ? String(row[key]) : '';
        }
    }
    return '';
}


/* ── Price Parser ───────────────────────────────────────────────── */

function importifyCsvParsePrice(str) {
    if (!str || typeof str !== 'string') {
        if (typeof str === 'number') return str;
        return 0;
    }
    // Strip currency symbols and thousands separators, keep decimal
    var cleaned = str.replace(/[^0-9.,\-]/g, '').trim();
    if (!cleaned) return 0;

    // Handle European format: "1.234,56" → "1234.56"
    if (cleaned.indexOf(',') > -1 && cleaned.indexOf('.') > -1) {
        if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
            // Comma is decimal separator: "1.234,56"
            cleaned = cleaned.replace(/\./g, '').replace(',', '.');
        } else {
            // Dot is decimal separator: "1,234.56"
            cleaned = cleaned.replace(/,/g, '');
        }
    } else if (cleaned.indexOf(',') > -1) {
        // Only commas — could be thousands or decimal
        var parts = cleaned.split(',');
        if (parts.length === 2 && parts[1].length <= 2) {
            // Likely decimal: "12,99"
            cleaned = cleaned.replace(',', '.');
        } else {
            // Likely thousands: "1,234"
            cleaned = cleaned.replace(/,/g, '');
        }
    }

    var val = parseFloat(cleaned);
    return isNaN(val) ? 0 : Math.round(val * 100) / 100;
}


/* ── Image URL Parser ───────────────────────────────────────────── */

function importifyCsvParseImages(str) {
    if (!str || typeof str !== 'string') return [];
    // Split on comma, semicolon, pipe, or newline
    var parts = str.split(/[;|\n]+/).reduce(function(acc, s) {
        // Also split on comma, but only if not inside a URL query string
        // A simple heuristic: split on ", " (comma-space) or bare comma when followed by http
        var subparts = s.split(/,(?=\s*https?:\/\/)/);
        if (subparts.length > 1) {
            return acc.concat(subparts);
        }
        // Try plain comma split
        return acc.concat(s.split(','));
    }, []);

    var urls = [];
    for (var i = 0; i < parts.length; i++) {
        var url = parts[i].trim();
        if (!url) continue;
        // Must look like a URL
        if (url.match(/^https?:\/\//i) || url.match(/^\/\//)) {
            // Enforce https
            if (url.indexOf('//') === 0) url = 'https:' + url;
            url = url.replace(/^http:\/\//i, 'https://');
            urls.push(url);
        }
    }
    return urls;
}


/* ── HTML Sanitizer ─────────────────────────────────────────────── */

function importifyCsvSanitizeHtml(html) {
    if (!html || typeof html !== 'string') return '';
    // Remove script/style tags and their content
    html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
    html = html.replace(/<style[\s\S]*?<\/style>/gi, '');
    // Remove event handlers
    html = html.replace(/\son\w+\s*=\s*["'][^"']*["']/gi, '');
    html = html.replace(/\son\w+\s*=\s*[^\s>]*/gi, '');
    // Remove iframe/object/embed
    html = html.replace(/<(iframe|object|embed|form|input)[\s\S]*?>/gi, '');
    html = html.replace(/<\/(iframe|object|embed|form|input)>/gi, '');
    return html.trim();
}


/* ── URL Validator ──────────────────────────────────────────────── */

function importifyCsvIsValidUrl(str) {
    if (!str || typeof str !== 'string') return false;
    return /^https?:\/\/.+\..+/i.test(str.trim());
}


/* ── HTML Entity Decoder ────────────────────────────────────────── */

function importifyCsvDecodeHtml(str) {
    if (!str) return '';
    var textarea = document.createElement('textarea');
    textarea.innerHTML = str;
    return textarea.value;
}


/* ── Mapping Field Definitions (for UI dropdowns) ───────────────── */

var IMPORTIFY_CSV_FIELDS = {
    /* Product-level fields */
    product: [
        { key: 'title',                label: 'Product Title',     required: true  },
        { key: 'body_html',            label: 'Description',       required: false },
        { key: 'image_src',            label: 'Images',            required: false },
        { key: 'variant_price',        label: 'Price',             required: false },
        { key: 'variant_compare_price',label: 'Compare At Price',  required: false },
        { key: 'sku',                  label: 'SKU',               required: false },
        { key: 'vendor',               label: 'Vendor / Brand',    required: false },
        { key: 'product_type',         label: 'Product Type',      required: false },
        { key: 'tags',                 label: 'Tags',              required: false },
        { key: 'variant_weight',       label: 'Weight',            required: false },
        { key: 'source_url',           label: 'Source URL',        required: false },
        { key: 'published',            label: 'Published',         required: false },
        { key: 'handle',               label: 'Handle / Slug',     required: false }
    ],
    /* Variant-level fields */
    variant: [
        { key: 'option1_name',         label: 'Option1 Name',      required: false },
        { key: 'option1_value',        label: 'Option1 Value',     required: false },
        { key: 'option2_name',         label: 'Option2 Name',      required: false },
        { key: 'option2_value',        label: 'Option2 Value',     required: false },
        { key: 'option3_name',         label: 'Option3 Name',      required: false },
        { key: 'option3_value',        label: 'Option3 Value',     required: false },
        { key: 'variant_sku',          label: 'Variant SKU',       required: false },
        { key: 'variant_barcode',      label: 'Variant Barcode',   required: false }
    ]
};
