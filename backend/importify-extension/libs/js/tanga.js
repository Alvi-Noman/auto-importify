class Tanga extends Site {

    loadImages() {
        let images = [];
        let seen = {};

        // Method 1: JavaScript urls array (full-size 1000x1000 images)
        if(typeof urls !== 'undefined' && Array.isArray(urls) && urls.length > 0) {
            urls.forEach(function(url) {
                if(url && !seen[url]) {
                    seen[url] = true;
                    images.push({ src: url });
                }
            });
        }

        // Method 2: Thumbnail li > a > img elements (upgrade to full size)
        if(images.length === 0) {
            $('li a img.a-img, li a[href^="#image_"] img').each(function() {
                var src = $(this).attr('src');
                if(src && src.indexOf('tanganetwork.com') > -1) {
                    // Upgrade thumbnail to full size
                    var fullSrc = src.replace(/width=\d+/, 'width=1000').replace(/height=\d+/, 'height=1000');
                    if(!seen[fullSrc]) {
                        seen[fullSrc] = true;
                        images.push({ src: fullSrc });
                    }
                }
            });
        }

        // Method 3: Full-size image containers
        if(images.length === 0) {
            $('.full-size-image img').each(function() {
                var src = $(this).attr('src');
                if(src && !seen[src]) {
                    seen[src] = true;
                    images.push({ src: src });
                }
            });
        }

        // Method 4: JSON-LD structured data
        if(images.length === 0) {
            $("script[type='application/ld+json']").each(function() {
                try {
                    var data = JSON.parse($(this).text().trim());
                    if(data["@type"] === "Product" && data.image) {
                        var imgArr = Array.isArray(data.image) ? data.image : [data.image];
                        imgArr.forEach(function(img) {
                            var src = typeof img === 'string' ? img : (img.url || img.contentUrl || '');
                            if(src && !seen[src]) {
                                seen[src] = true;
                                images.push({ src: src });
                            }
                        });
                    }
                } catch(e) {}
            });
        }

        // Method 5: Legacy selector (old site structure)
        if(images.length === 0 && $('.images-thumbnails li a img').length) {
            $('.images-thumbnails li a img').each(function() {
                var src = $(this).attr('data-retina-src') || $(this).attr('src');
                if(src) {
                    src = src.split('&width')[0];
                    if(!seen[src]) {
                        seen[src] = true;
                        images.push({ src: src });
                    }
                }
            });
        }

        return images;
    }

    setProductData() {
        var _data = importifyExtractProductData();

        // Title: try multiple selectors
        this.title = $('h1').first().text().trim();
        if(!this.title) {
            this.title = $('.text-charcoal.mb-1.h5').text().trim();
        }
        if(!this.title) {
            this.title = _data.title || $('meta[property="og:title"]').attr('content') || '';
        }

        this.images = this.loadImages();

        // Price: try active-price first, then generic .price
        var priceText = $('.active-price .price').first().text();
        if(!priceText) {
            priceText = $('.price').first().text();
        }
        this.price = priceText.replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        if(!this.price) this.price = _data.price || 0;
        this.sku = _data.sku || '';
        this.vendor = _data.vendor || '';

        // Description: Tanga lazy-loads description from a separate URL
        this.description = '';
        this._descriptionPromise = null;
        var self = this;
        var descUrl = $('[data-description-url]').attr('data-description-url');
        if(descUrl) {
            this._descriptionPromise = $.get(descUrl).then(function(html) {
                self.description = html || '';
            }).fail(function() {
                // On fetch failure, try JSON-LD fallback
                $("script[type='application/ld+json']").each(function() {
                    try {
                        var data = JSON.parse($(this).text().trim());
                        if(data["@type"] === "Product" && data.description) {
                            self.description = data.description;
                            return false;
                        }
                    } catch(e) {}
                });
            });
        } else {
            // Fallback: check if description already loaded in DOM
            var descHtml = $('.product-details').html() || $('.product-details.text-charcoal.mb-4').html() || '';
            if(!descHtml) {
                // Try JSON-LD description
                $("script[type='application/ld+json']").each(function() {
                    try {
                        var data = JSON.parse($(this).text().trim());
                        if(data["@type"] === "Product" && data.description) {
                            descHtml = data.description;
                            return false;
                        }
                    } catch(e) {}
                });
            }
            this.description = descHtml;
        }

        super.setProductData();
    }

    gui() {
        var self = this;
        if(this._descriptionPromise) {
            this._descriptionPromise.always(function() {
                self._runGui();
            });
        } else {
            this._runGui();
        }
    }

    _runGui() {
        this.appendData();
        this.product = getVariants(this.optionsAndImages.options, this.price, this.price, this.product);
        this.createVariantsHtml();
        this.showSku();
        this.showVariants();
        this.storageGet();
        this.importProduct();
        importifyCheckProductOverride();
    }

    getOptionsAndImages(){

        let map = [];
        let options = [];

        if($('#buy-form select').length){
            $('#buy-form select').each((key, value)=>{
                let option = {
                    name : $(value).attr('id'),
                    values : []
                };
                if($(value).find('option').length){
                    $(value).find('option').each((optValKey, optValue)=>{
                        if($(optValue).text() != 'Pick Color' || $(optValue).text() != 'All Colors' || $(optValue).text() != 'Pick Size'|| $(optValue).text() != 'Pick Color '){
                            option.values.push($(optValue).text())
                        }
                    })
                }
                options.push(option)
            })
        }

        this.optionsAndImages = {options : options, map : map};
    }

}


if(window.location.href.indexOf('tanga.com/deals/')>-1){
    // Check JSON-LD for Product type, or og:type meta, or deal page URL pattern
    var isTangaProduct = false;
    $("script[type='application/ld+json']").each(function() {
        try {
            var data = JSON.parse($(this).text().trim());
            if(data["@type"] === "Product") { isTangaProduct = true; return false; }
        } catch(e) {}
    });
    if(!isTangaProduct) {
        try { isTangaProduct = $($('meta[property="og:type"]')[1]).attr('content') == 'product'; } catch(e) {}
    }
    if(!isTangaProduct) {
        isTangaProduct = $('meta[property="og:type"][content="product"]').length > 0;
    }
    if(isTangaProduct) {
        new Tanga();
    }
}
