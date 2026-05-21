class macys extends Site {

    constructor() {
        super();
        // Inject page-level script to extract Pinia store data (same pattern as shein_js_get.js)
        var s = document.createElement('script');
        s.src = chrome.runtime.getURL('/libs/js/macys_js_get.js');
        document.head.appendChild(s);
    }

    getJsonData() {
        // Return cached data if already loaded (loadImages is called twice)
        if (this._cachedPageData) return this._cachedPageData;

        // New layout (2025+): Read from Pinia store data saved by macys_js_get.js
        var macysData = localStorage.getItem("importifyMacysData");
        if (macysData) {
            try {
                localStorage.removeItem("importifyMacysData");
                this._cachedPageData = JSON.parse(macysData);
                return this._cachedPageData;
            } catch(e) {}
        }

        // Old layout fallback: data-bootstrap script tag
        var pageData = $("script[data-bootstrap='feature/product']").text();
        if (pageData) {
            try {
                this._cachedPageData = JSON.parse(pageData);
                return this._cachedPageData;
            } catch(e) {}
        }

        return null;
    }

    loadImages() {
        this.pageData = this.getJsonData();
        let images = [];

        // Try structured data first (from Pinia store or old bootstrap)
        if (this.pageData && this.pageData.product && this.pageData.product.imagery && this.pageData.product.imagery.images && this.pageData.product.imagery.images.length) {
            $.each(this.pageData.product.imagery.images, function(imgKey, image) {
                if (image.filePath) {
                    images.push({ src: 'https://slimages.macysassets.com/is/image/MCY/products/' + image.filePath + '?op_sharpen=1&wid=700&hei=855&fit=fit,1' });
                }
            });
        }

        // Also get images from all colors in colorMap for a complete gallery
        if (this.pageData && this.pageData.product && this.pageData.product.traits && this.pageData.product.traits.colors && this.pageData.product.traits.colors.colorMap) {
            var colorMap = this.pageData.product.traits.colors.colorMap;
            $.each(colorMap, function(colKey, colVal) {
                if (colVal.imagery && colVal.imagery.images) {
                    $.each(colVal.imagery.images, function(imgIdx, img) {
                        if (img.filePath) {
                            var imgSrc = 'https://slimages.macysassets.com/is/image/MCY/products/' + img.filePath + '?op_sharpen=1&wid=700&hei=855&fit=fit,1';
                            if (!images.find(function(existing) { return existing.src === imgSrc; })) {
                                images.push({ src: imgSrc });
                            }
                        }
                    });
                }
            });
        }

        // DOM fallback: slideshow gallery images
        if (images.length === 0) {
            $("ul.v-slideshow li img").each(function() {
                var src = $(this).attr("src");
                if (src && src.indexOf("slimages.macysassets.com") > -1 && src.indexOf("products") > -1) {
                    var clean = src.split("?")[0] + "?op_sharpen=1&wid=700&hei=855&fit=fit,1";
                    if (!images.find(function(img) { return img.src.split("?")[0] === clean.split("?")[0]; })) {
                        images.push({ src: clean });
                    }
                }
            });
        }

        // Broader DOM fallback
        if (images.length === 0) {
            $("img").each(function() {
                var src = $(this).attr("src");
                if (src && src.indexOf("slimages.macysassets.com") > -1 && src.indexOf("products") > -1) {
                    var clean = src.split("?")[0] + "?op_sharpen=1&wid=700&hei=855&fit=fit,1";
                    if (!images.find(function(img) { return img.src.split("?")[0] === clean.split("?")[0]; })) {
                        images.push({ src: clean });
                    }
                }
            });
        }

        return images;
    }

    setProductData() {
        var _data = importifyExtractProductData();

        // Title
        if (this.pageData && this.pageData.product && this.pageData.product.detail && this.pageData.product.detail.name) {
            this.title = this.pageData.product.detail.name.trim();
        }
        if (!this.title) this.title = $("h1").first().text().trim() || _data.title || '';

        // Images
        this.images = this.loadImages();
        if (!this.images.length && _data.images) this.images = _data.images;

        // Price
        this.price = 0;
        if (this.pageData && this.pageData.product && this.pageData.product.pricing && this.pageData.product.pricing.price && this.pageData.product.pricing.price.tieredPrice) {
            var tiers = this.pageData.product.pricing.price.tieredPrice;
            // Find the sale/current price tier (last tier is usually the current price)
            for (var i = tiers.length - 1; i >= 0; i--) {
                if (tiers[i].values && tiers[i].values[0] && tiers[i].values[0].value) {
                    this.price = tiers[i].values[0].value;
                    break;
                }
            }
        }
        if (!this.price) {
            // DOM fallback
            var salePriceText = $("span.price-red").first().text().trim();
            if (salePriceText) {
                var match = salePriceText.match(/\$([\d,.]+)/);
                if (match) this.price = parseFloat(match[1].replace(",", ""));
            }
        }
        if (!this.price) {
            var basePriceText = $("span.base-price").first().text().trim();
            if (basePriceText) {
                var match2 = basePriceText.match(/\$([\d,.]+)/);
                if (match2) this.price = parseFloat(match2[1].replace(",", ""));
            }
        }
        if (!this.price) this.price = _data.price || 0;

        // Description
        var descHtml = '';
        if (this.pageData && this.pageData.product && this.pageData.product.detail && this.pageData.product.detail.description) {
            descHtml = this.pageData.product.detail.description;
        }
        if (!descHtml) {
            var descEl = $('[data-auto="product-long-description-section"]');
            if (descEl.length > 0) descHtml = descEl.html();
        }
        var summaryEl = $('[data-auto="product-summary-section"]');
        if (summaryEl.length > 0) descHtml += summaryEl.html();
        if (!descHtml) {
            var oldDescEl = $('div[data-el="product-details"]');
            if (oldDescEl.length > 0) descHtml = oldDescEl.html();
        }
        if (!descHtml) descHtml = _data.description || '';
        this.description = descHtml;

        // SKU
        this.sku = '';
        if (this.pageData && this.pageData.product && this.pageData.product.id) {
            this.sku = this.pageData.product.id.toString();
        }
        if (!this.sku) this.sku = (_data.sku || '').toString();
        if (!this.sku) {
            var metaSku = $('meta[itemprop="productID"]').attr('content');
            if (metaSku) this.sku = metaSku;
        }
        if (!this.sku) {
            var urlMatch = window.location.href.match(/ID=(\d+)/);
            if (urlMatch) this.sku = urlMatch[1];
        }

        // Vendor/Brand
        this.vendor = '';
        if (this.pageData && this.pageData.product && this.pageData.product.detail && this.pageData.product.detail.brand) {
            this.vendor = this.pageData.product.detail.brand.name || '';
        }
        if (!this.vendor) this.vendor = _data.vendor || _data.brand || '';

        // Clean description HTML
        if (this.description) {
            var $desc = $('<div>').html(this.description);
            $desc.find('img, svg, iframe').remove();
            this.description = $desc.html();
        }

        // Custom description override
        var desc = this.description;
        if (localStorage.getItem("importify_selected_custom_description")) {
            localStorage.setItem("importify_default_description", desc);
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            if (custom_desc_data.id != "default_desc") {
                desc = replaceCustomDesc(custom_desc_data);
            }
        } else {
            localStorage.setItem("importify_default_description", desc);
        }
        this.description = desc;

        super.setProductData();
    }

    getOptionsAndImages() {
        let map = [];
        let options = [];

        // Structured data (Pinia store or old bootstrap JSON)
        if (this.pageData && this.pageData.product && this.pageData.product.traits) {
            var traits = this.pageData.product.traits;

            // Colors
            if (traits.colors && traits.colors.colorMap) {
                var colorOption = { name: 'Color', values: [] };
                $.each(traits.colors.colorMap, function(colKey, colVal) {
                    colorOption.values.push(colVal.name);
                    // Map color to its first image
                    if (colVal.imagery && colVal.imagery.images && colVal.imagery.images[0] && colVal.imagery.images[0].filePath) {
                        map.push({
                            val: colVal.name,
                            img: 'https://slimages.macysassets.com/is/image/MCY/products/' + colVal.imagery.images[0].filePath + '?op_sharpen=1&wid=700&hei=855&fit=fit,1'
                        });
                    }
                });
                if (colorOption.values.length > 0) options.push(colorOption);
            }

            // Sizes
            if (traits.sizes && traits.sizes.sizeMap) {
                var sizeOption = { name: 'Size', values: [] };
                $.each(traits.sizes.sizeMap, function(sizeKey, sizeVal) {
                    sizeOption.values.push(sizeVal.name);
                });
                if (sizeOption.values.length > 0) options.push(sizeOption);
            }
        }

        // DOM fallback if no structured data
        if (options.length === 0) {
            // Colors from aria-labels
            var colorOption = { name: 'Color', values: [] };
            $("input[aria-label^='Color:']").each(function() {
                var label = $(this).attr("aria-label") || '';
                var colorName = label.replace("Color: ", "").trim();
                if (colorName && colorOption.values.indexOf(colorName) === -1) {
                    colorOption.values.push(colorName);
                }
            });
            if (colorOption.values.length > 0) options.push(colorOption);

            // Sizes from size-tile labels
            var sizeOption = { name: 'Size', values: [] };
            $("label.size-tile").each(function() {
                var sizeName = $(this).text().trim();
                if (sizeName && sizeOption.values.indexOf(sizeName) === -1) {
                    sizeOption.values.push(sizeName);
                }
            });
            if (sizeOption.values.length > 0) options.push(sizeOption);
        }

        this.optionsAndImages = { options: options, map: map };
    }
}

if (href.includes('macys.com')) {
    $(document).ready(function() {
        window.myObj = new macys();
    });
}
