/**
 * Variant Toolbar — Badge + column toggle buttons + deduplication
 *
 * Builds toggle buttons from existing .unselect_option checkboxes in thead.
 * Clicking a toggle triggers .click() on the real .unselect_option so the
 * existing content.js handler runs (disables inputs, sets importify_single_select).
 * After a column is toggled off, duplicate rows are unchecked automatically.
 */
(function($) {

    var _toolbarReady = false;

    function waitForGui() {
        var bodyObserver = new MutationObserver(function() {
            var $toolbar = $('#shadow .variant-toolbar');
            var $varPrice = $('#shadow #var_price');
            if ($toolbar.length && $varPrice.length && !_toolbarReady) {
                _toolbarReady = true;
                bodyObserver.disconnect();
                initToolbar($toolbar, $varPrice);
            }
        });
        bodyObserver.observe(document.body, { childList: true, subtree: true });
    }

    function initToolbar($toolbar, $varPrice) {
        var $badge = $toolbar.find('.variant-count-badge');
        var $toggles = $toolbar.find('.variant-toolbar-toggles');

        function updateBadge() {
            var total = $('#shadow #var_price .include_variant').length;
            var checked = $('#shadow #var_price .include_variant:checked').length;
            $badge.text(checked + ' / ' + total + ' variants');
        }

        function buildToggles() {
            $toggles.empty();
            var $opts = $varPrice.find('table thead .unselect_option');
            if ($opts.length === 0) return;

            $opts.each(function() {
                var $opt = $(this);
                var key = $opt.attr('data-optionkey');
                var $nameInput = $opt.siblings('.form-control').find('.variant-name');
                var name = $nameInput.val() || 'Option ' + key;
                var isChecked = $opt.prop('checked');

                var $btn = $('<button type="button" class="variant-col-btn' + (isChecked ? ' active' : '') + '" data-optionkey="' + key + '">' + name + '</button>');
                $toggles.append($btn);
            });
        }

        /**
         * After a column is toggled off, uncheck duplicate rows.
         * Keeps only the first row for each unique combination of active option values.
         * When a column is toggled back on, re-check all rows.
         */
        function deduplicateRows() {
            var $rows = $varPrice.find('table tbody tr').has('.include_variant');
            if ($rows.length === 0) return;

            // Get active (checked) option keys
            var activeKeys = [];
            $varPrice.find('table thead .unselect_option:checked').each(function() {
                activeKeys.push($(this).attr('data-optionkey'));
            });

            // If all options are active, re-check and show all rows
            var totalOptions = $varPrice.find('table thead .unselect_option').length;
            if (activeKeys.length === totalOptions) {
                $rows.css('display', '');
                importifyIncludeVariant(null, $('#shadow .include_variant'));
                updateBadge();
                return;
            }

            // Build unique key per row from active option values only
            var seen = {};
            $rows.each(function() {
                var $row = $(this);
                var $checkbox = $row.find('.include_variant');
                var $inputs = $row.find('.change_variant_value');
                var rowKey = '';

                for (var i = 0; i < activeKeys.length; i++) {
                    var val = $inputs.filter('[data-optionkey="' + activeKeys[i] + '"]').val();
                    rowKey += (i > 0 ? '|' : '') + (val || '');
                }

                if (!seen[rowKey]) {
                    seen[rowKey] = true;
                    $checkbox.prop('checked', true);
                    $row.css('display', '');
                } else {
                    $checkbox.prop('checked', false);
                    $row.css('display', 'none');
                }
            });

            importifyIncludeVariant(null, $('#shadow .include_variant'));
            updateBadge();
        }

        // Expose deduplicateRows globally so variant-handler can trigger it after initial render
        window.importifyDeduplicateVariantRows = deduplicateRows;

        // Toggle button click → trigger the real .unselect_option, then deduplicate
        $('body').on('click', '#shadow .variant-col-btn', function() {
            var key = $(this).attr('data-optionkey');
            var $opt = $varPrice.find('table thead .unselect_option[data-optionkey="' + key + '"]');
            if ($opt.length) {
                $opt.click();
                var self = this;
                setTimeout(function() {
                    var isNowChecked = $opt.prop('checked');
                    $(self).toggleClass('active', isNowChecked);
                    deduplicateRows();
                }, 300);
            }
        });

        function checkToolbarVisibility() {
            var hasTable = $varPrice.find('table').length > 0;
            var hasVariant = $varPrice.find('.variant_price').length > 0;
            var isVisible = $varPrice.is(':visible');

            if ((hasTable || hasVariant) && isVisible) {
                $toolbar.css('display', 'flex');
                buildToggles();
                updateBadge();
            } else {
                $toolbar.hide();
            }
        }

        var observer = new MutationObserver(function() {
            checkToolbarVisibility();
        });
        observer.observe($varPrice[0], { childList: true, subtree: false });

        $('body').on('change', '#shadow .include_variant', function() {
            setTimeout(updateBadge, 50);
        });
        $('body').on('click', '#shadow #unselect', function() {
            setTimeout(updateBadge, 100);
        });

        $('body').on('click', '#shadow #price_switch', function() {
            setTimeout(checkToolbarVisibility, 200);
        });
        $('body').on('click', '#shadow #all_variants', function() {
            $toolbar.hide();
        });
        $('body').on('click', '#shadow #multipleRadio', function() {
            $toolbar.hide();
        });

        checkToolbarVisibility();
    }

    waitForGui();

})(jQuery);
