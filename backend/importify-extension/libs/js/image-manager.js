/**
 * ImportifyImageManager — Single source of truth for image state.
 *
 * Manages image order, checked/unchecked state, and main image selection.
 * All reads/writes go through this singleton. Supplier files continue to
 * generate their own HTML with numeric classes — the backward-compat layer
 * in imagesChecked() parses that DOM and populates this manager.
 */
window.ImportifyImageManager = {
    _images: [],    // [{src, checked, isMain}] — position 0 = main image
    _product: null, // reference to product object

    /**
     * Initialize from an array of image objects [{src: "..."}].
     * Called by imagesChecked() after supplier HTML is rendered.
     */
    init: function(images, product) {
        this._product = product;
        this._images = [];
        for (var i = 0; i < images.length; i++) {
            if (images[i] && images[i].src) {
                this._images.push({
                    src: images[i].src,
                    checked: true,
                    isMain: (i === 0)
                });
            }
        }
        this.syncToProduct();
    },

    /**
     * Add a new image to the end of the list.
     */
    addImage: function(src, checked) {
        this._images.push({ src: src, checked: (checked !== false), isMain: false });
        this.syncToProduct();
        return this._images.length - 1;
    },

    /**
     * Toggle checked state of an image by index.
     * Main image (index 0) is always checked and cannot be toggled.
     */
    toggleChecked: function(index) {
        if (index > 0 && index < this._images.length) {
            this._images[index].checked = !this._images[index].checked;
            this.syncToProduct();
        }
    },

    /**
     * Set checked state of a specific image.
     * Main image (index 0) cannot be unchecked.
     */
    setChecked: function(index, checked) {
        if (index >= 0 && index < this._images.length) {
            if (index === 0) return; // main image always checked
            this._images[index].checked = !!checked;
            this.syncToProduct();
        }
    },

    /**
     * Set all images (except main) to checked or unchecked.
     */
    setAllChecked: function(checked) {
        for (var i = 1; i < this._images.length; i++) {
            this._images[i].checked = !!checked;
        }
        this.syncToProduct();
    },

    /**
     * Swap the image at newMainIndex to position 0 (main image).
     * Updates hidden inputs and preview image.
     */
    setMainImage: function(newMainIndex) {
        if (newMainIndex <= 0 || newMainIndex >= this._images.length) return;

        // Swap position 0 and newMainIndex
        var tmp = this._images[0];
        this._images[0] = this._images[newMainIndex];
        this._images[newMainIndex] = tmp;

        // Update isMain flags
        this._images[0].isMain = true;
        this._images[0].checked = true;
        this._images[newMainIndex].isMain = false;

        // Update hidden input and preview
        $('#shadow #main_image_path').val(this._images[0].src);
        $('#shadow .mainImg img').attr('src', this._images[0].src);

        this.syncToProduct();
    },

    /**
     * Get all checked images as [{src: "..."}].
     * Return format matches the existing API contract.
     */
    getCheckedImages: function() {
        var result = [];
        for (var i = 0; i < this._images.length; i++) {
            if (this._images[i].checked) {
                result.push({ src: this._images[i].src });
            }
        }
        return result;
    },

    /**
     * Get all unchecked image URLs as [string].
     * Return format matches the existing API contract.
     */
    getNotCheckedImages: function() {
        var result = [];
        for (var i = 0; i < this._images.length; i++) {
            if (!this._images[i].checked) {
                result.push(this._images[i].src);
            }
        }
        return result;
    },

    /**
     * Get the main image src (position 0).
     */
    getMainImageSrc: function() {
        return this._images.length > 0 ? this._images[0].src : '';
    },

    /**
     * Find an image index by its src URL.
     * Returns -1 if not found.
     */
    findBySrc: function(src) {
        if (!src) return -1;
        for (var i = 0; i < this._images.length; i++) {
            if (this._images[i].src === src) return i;
        }
        // Try without .webp suffix
        var cleanSrc = src.replace('_.webp', '');
        for (var i = 0; i < this._images.length; i++) {
            if (this._images[i].src === cleanSrc || this._images[i].src.replace('_.webp', '') === cleanSrc) return i;
        }
        return -1;
    },

    /**
     * Sync the data model to the product object.
     * Only syncs checked images (matching existing behavior).
     */
    syncToProduct: function() {
        if (!this._product) return;
        this._product.images = this.getCheckedImages();
    },

    /**
     * Get image count.
     */
    count: function() {
        return this._images.length;
    },

    /**
     * Reset the manager (used between product loads).
     */
    reset: function() {
        this._images = [];
        this._product = null;
    }
};


/**
 * renderImages(images, allChecked) — Centralized HTML generator.
 *
 * Generates image gallery HTML and modal HTML from an array of [{src: "..."}].
 * Preserves the SAME class structure (numeric classes + .flexes, .main-image,
 * .video-selection, .selected, .importify-images-add) so all existing CSS
 * works unchanged. Adds data-img-index and data-img-src for clean lookups.
 *
 * @param {Array} images - Array of {src: "url"} objects
 * @param {boolean} allChecked - Whether non-main images start checked (default: true)
 */
function renderImages(images, allChecked) {
    allChecked = (allChecked !== false);
    var div = '';
    var modalHtml = '';

    $.each(images, function(i, v) {
        if (!v || !v.src) return;
        var checkedAttr = (i === 0 || allChecked) ? 'checked="checked"' : '';
        var selectedClass = (i === 0 || allChecked) ? 'selected' : '';

        if (i === 0) {
            // Main image — checkbox hidden, not togglable
            div += '<div data-img-index="' + i + '" data-img-src="' + v.src + '" ' +
                'class="' + i + ' flexes main-image">' +
                '<img class="' + i + ' importify-images-add" src="' + v.src + '">' +
                '<label style="margin-left:25%;display:none;" class="' + i + '">' +
                '<input type="checkbox" checked="checked" class="' + i + '" data-img-index="' + i + '">' +
                '</label><span class="click-main-image-text">Click to change the main image</span></div>';
        } else {
            // Non-main image — selectable/deselectable
            div += '<div data-img-index="' + i + '" data-img-src="' + v.src + '" ' +
                'class="' + i + ' flexes video-selection ' + selectedClass + '">' +
                '<div class="image-hover"><button class="select-image-button importify-button-design">' +
                '<i class="fa fa-check"></i> Select<span>ed</span></button></div>' +
                '<img class="' + i + ' importify-images-add" src="' + v.src + '">' +
                '<label style="margin-left:25%" class="' + i + '">' +
                '<input type="checkbox" ' + checkedAttr + ' class="' + i + '" data-img-index="' + i + '">' +
                '</label></div>';
        }

        // Modal gallery entry
        modalHtml += '<div class="main-image-variant-wrap">' +
            '<img class="modal-images-importify main-image-variants" data-img-index="' + i + '" src="' + v.src + '" />' +
            '</div>';
    });

    $('#importify_images').append(div);
    $('#shadow #select-main-img .select-main-img-body').html(modalHtml);

    if (images.length > 0) {
        $('#shadow .mainImg img').attr('src', images[0].src);
        $('#main_image_path').val(images[0].src);
    }
}


/**
 * rebuildImagesDom() — Reorders the DOM to match ImportifyImageManager._images.
 *
 * Called after main image swap to ensure DOM order matches data model.
 * Detaches all .flexes children from #importify_images, reorders them
 * to match the _images array, updates classes/attributes, and re-appends.
 * Also rebuilds the modal gallery HTML.
 */
function rebuildImagesDom() {
    var manager = window.ImportifyImageManager;
    if (!manager || manager._images.length === 0) return;

    var $container = $('#shadow #importify_images');
    var $children = $container.find('> div.flexes');

    if ($children.length === 0) return;

    // Build a map from src -> jQuery element
    var srcToEl = {};
    $children.each(function() {
        var src = $(this).find('img').first().attr('src');
        if (src) {
            srcToEl[src] = $(this);
        }
    });

    // Detach all
    $children.detach();

    // Rebuild modal HTML
    var modalHtml = '';

    // Re-append in data model order
    for (var i = 0; i < manager._images.length; i++) {
        var imgData = manager._images[i];
        var $el = srcToEl[imgData.src];

        if (!$el || $el.length === 0) {
            // Try to find by cleaned src (webp variants)
            var cleanSrc = imgData.src.replace('_.webp', '');
            for (var key in srcToEl) {
                if (key.replace('_.webp', '') === cleanSrc && srcToEl[key]) {
                    $el = srcToEl[key];
                    break;
                }
            }
        }

        if ($el && $el.length > 0) {
            // Remove old numeric and state classes
            var currentClasses = ($el.attr('class') || '').split(/\s+/);
            var newClasses = [];
            for (var c = 0; c < currentClasses.length; c++) {
                // Keep non-numeric, non-state classes
                if (!/^\d+$/.test(currentClasses[c]) &&
                    currentClasses[c] !== 'main-image' &&
                    currentClasses[c] !== 'video-selection' &&
                    currentClasses[c] !== 'selected') {
                    newClasses.push(currentClasses[c]);
                }
            }

            // Add new index class
            newClasses.push('' + i);

            // Update data attributes
            $el.attr('data-img-index', i);
            $el.attr('data-img-src', imgData.src);

            if (i === 0) {
                // This is now the main image
                newClasses.push('main-image');
                $el.attr('class', newClasses.join(' '));
                $el.find('.image-hover').remove();
                $el.find('input[type="checkbox"]')
                    .prop('checked', true)
                    .attr('data-img-index', i)
                    .attr('class', '' + i);
                $el.find('label').css('display', 'none');
                $el.find('img').attr('class', i + ' importify-images-add');

                // Ensure "Click to change" text exists
                if ($el.find('.click-main-image-text').length === 0 &&
                    $el.text().indexOf('Click to change') === -1) {
                    $el.append('<span class="click-main-image-text">Click to change the main image</span>');
                }
            } else {
                // This is a non-main image
                newClasses.push('video-selection');
                if (imgData.checked) {
                    newClasses.push('selected');
                }
                $el.attr('class', newClasses.join(' '));
                $el.find('.click-main-image-text').remove();
                $el.find('input[type="checkbox"]')
                    .prop('checked', imgData.checked)
                    .attr('data-img-index', i)
                    .attr('class', '' + i);
                $el.find('label').css('display', '');
                $el.find('img').attr('class', i + ' importify-images-add');

                // Ensure image-hover button exists for non-main images
                if ($el.find('.image-hover').length === 0) {
                    $el.prepend('<div class="image-hover"><button class="select-image-button importify-button-design">' +
                        '<i class="fa fa-check"></i> Select<span>ed</span></button></div>');
                }
            }

            // Remove stray text nodes (old "Click to change" text not in a span)
            $el.contents().filter(function() {
                return this.nodeType === 3 && $.trim(this.textContent).indexOf('Click to change') > -1;
            }).remove();

            $container.append($el);
            delete srcToEl[imgData.src];
        }

        // Build modal HTML
        modalHtml += '<div class="main-image-variant-wrap">' +
            '<img class="modal-images-importify main-image-variants" data-img-index="' + i + '" src="' + imgData.src + '" />' +
            '</div>';
    }

    // Append any remaining elements that weren't in the data model (edge case)
    for (var key in srcToEl) {
        if (srcToEl[key]) {
            $container.append(srcToEl[key]);
        }
    }

    // Rebuild modal gallery
    $('#shadow #select-main-img .select-main-img-body').html(modalHtml);

    // Update main image preview
    if (manager._images.length > 0) {
        $('#shadow .mainImg img').attr('src', manager._images[0].src);
        $('#shadow #main_image_path').val(manager._images[0].src);
    }
}
