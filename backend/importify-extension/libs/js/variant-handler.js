/**
 * ImportifyVariantHandler — Centralized "Select Variants" logic
 *
 * Replaces the 31 duplicate #price_switch click handlers scattered across marketplace files.
 * Marketplace scrapers call register() once after product data is ready. The centralized
 * click handlers in content.js then use showVariants() and resetState() for mode switching.
 *
 * Usage from marketplace files:
 *   ImportifyVariantHandler.register(product, optionsAndImages);
 *   // or with a post-build hook (e.g., Etsy price mapping):
 *   ImportifyVariantHandler.register(product, optionsAndImages, function(variantList) {
 *       return importifyEtsyMapProductVariantsPrices(variantList);
 *   });
 */
var ImportifyVariantHandler = (function() {

    var _product = null;
    var _optionsAndImages = null;
    var _postBuildHook = null;

    return {

        /**
         * Register product data for the variant handler.
         * Called once by each marketplace scraper after product data is loaded.
         *
         * @param {Object} product - The product object (must have product.product.variants, .images, etc.)
         * @param {Object} optionsAndImages - Object with .options array and .map array
         * @param {Function} [postBuildHook] - Optional callback(variantList) for marketplace-specific
         *   post-processing (e.g., Etsy price mapping). Should return the modified variantList.
         */
        register: function(product, optionsAndImages, postBuildHook) {
            _product = product;
            _optionsAndImages = optionsAndImages;
            _postBuildHook = postBuildHook || null;
        },

        /**
         * Build or show the variant table.
         * Called by the centralized #price_switch handler in content.js.
         */
        showVariants: function() {
            if (!_product || !_optionsAndImages) {
                return;
            }

            // Always ensure #var_price is visible (Split into Products hides it)
            $('#var_price').show();

            // If variant table already exists, just show it
            if ($('#var_price .variant_price').length > 0) {
                $('.variant_price, .hr').show();
                return;
            }

            // Build variant table for the first time
            var hasOptions = _optionsAndImages.hasOwnProperty('options') && !$.isEmptyObject(_optionsAndImages.options);
            var hasVariants = _product.product.hasOwnProperty('variants') && !$.isEmptyObject(_product.product.variants);

            if (hasOptions && hasVariants) {
                var result = variants(
                    _product.product.variants,
                    _optionsAndImages.options,
                    _optionsAndImages.map,
                    _product.product.images
                );
                // variants() returns {images: [...], variants: [...]}
                if (result && result.images && result.images.length) {
                    _product.product.images = result.images;
                } else if (result && result.length) {
                    // Legacy fallback: some code paths may return a plain array
                    _product.product.images = result;
                }

                // Enforce 3-option limit for products with 4+ options
                var $opts = $('#var_price table thead .unselect_option');
                if ($opts.length > 3) {
                    // Uncheck and disable columns for options 4+
                    $opts.each(function(i) {
                        if (i >= 3) {
                            var key = $(this).attr('data-optionkey');
                            // Uncheck the header checkbox (but keep it clickable so user can swap options)
                            $(this).prop('checked', false);
                            $(this).closest('th').css('background-color', '#1e1e36');
                            // Disable body inputs for this column (only tbody, not the thead checkbox)
                            $('#var_price table tbody input[data-optionkey=' + key + ']').closest('td').css('background-color', '#1e1e36');
                            $('#var_price table tbody input[data-optionkey=' + key + ']').attr('disabled', true);
                        }
                    });
                    // Deduplicate rows after toolbar builds (toolbar reads checkbox state for button styling)
                    setTimeout(function() {
                        if (typeof window.importifyDeduplicateVariantRows === 'function') {
                            window.importifyDeduplicateVariantRows();
                        }
                    }, 500);
                }
            } else {
                // Fallback for products without proper variant structure
                if (typeof not_variant === 'function') {
                    not_variant(_product.product);
                }
            }
        },

        /**
         * Hide the variant table (when unchecking Select Variants without switching to Import All).
         */
        hideVariants: function() {
            $('.variant_price, .hr').hide();
        },

        /**
         * Reset all variant-related state.
         * Called when switching to "Import All" to ensure clean state.
         */
        resetState: function() {
            // Reset pagination globals
            importifyVariantsPage = 0;
            importifyVariantsLoadPageCount = 0;

            // Reset saved options/map/images from first variants() call
            importifyProductOptions = [];
            importifyProductMap = [];
            importifyProductImages = [];

            // Reset variant value/name tracking
            maping_variant_values = [];
            maping_variant_names = [];

            // Reset accumulated variant images
            additional_images = [];

            // Clear the variant table HTML
            $('#var_price').html('');
        },

        /**
         * Get the post-build hook function (if registered).
         * Used by loadMoreVariants() to apply marketplace-specific post-processing
         * (e.g., Etsy price mapping) to newly loaded variant pages.
         *
         * @returns {Function|null}
         */
        getPostBuildHook: function() {
            return _postBuildHook;
        },

        /**
         * Check if a product has been registered.
         * @returns {boolean}
         */
        isRegistered: function() {
            return _product !== null && _optionsAndImages !== null;
        }
    };

})();
