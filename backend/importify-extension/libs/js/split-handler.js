/**
 * ImportifySplitHandler — Color-based split-into-products logic
 *
 * Detects the Color option from optionsAndImages, builds card-list UI
 * in #multipleBox, enforces max-5 selection, and provides sequential
 * import via importSequentially().
 *
 * Pattern matches variant-toolbar.js: IIFE with body-delegated events.
 */
var ImportifySplitHandler = (function($) {

    // ---- Constants ----
    var MAX_CHECKED = 5;

    // Multi-language color name detection
    var COLOR_NAMES = [
        'color', 'colour', 'colors', 'colours',
        'colore', 'colori',
        'farbe', 'farben',
        'couleur', 'couleurs',
        'cor', 'cores',
        'цвет', 'цвета',
        'renk',
        'kolor',
        'kleur',
        'barva',
        'szín',
        'färg',
        'farge',
        'väri',
        '色', '颜色', '色彩',
        '색', '색상',
        'สี',
        'màu', 'màu sắc',
        'warna'
    ];

    // ---- Private state ----
    var _product = null;
    var _optionsAndImages = null;
    var _colorOptionIndex = -1;
    var _colorOptionName = '';
    var _colorEntries = [];  // [{val, img, mapIndex}, ...]
    var _isPopulated = false;
    var _isImporting = false;

    // ---- Color detection ----
    function detectColorOption() {
        _colorOptionIndex = -1;
        _colorOptionName = '';
        _colorEntries = [];

        if (!_optionsAndImages || !_optionsAndImages.options || !_optionsAndImages.options.length) {
            return false;
        }

        // Search options by name
        for (var i = 0; i < _optionsAndImages.options.length; i++) {
            var optName = (_optionsAndImages.options[i].name || '').toLowerCase().trim();
            for (var j = 0; j < COLOR_NAMES.length; j++) {
                if (optName === COLOR_NAMES[j]) {
                    _colorOptionIndex = i;
                    _colorOptionName = _optionsAndImages.options[i].name;
                    break;
                }
            }
            if (_colorOptionIndex !== -1) break;
        }

        if (_colorOptionIndex === -1) {
            return false;
        }

        // Build color entries from map (which ties option values to images)
        var colorValues = _optionsAndImages.options[_colorOptionIndex].values;

        if (_optionsAndImages.map && _optionsAndImages.map.length) {
            $.each(_optionsAndImages.map, function(idx, entry) {
                if (entry && colorValues.indexOf(entry.val) !== -1) {
                    _colorEntries.push({
                        val: entry.val,
                        img: entry.img || '',
                        mapIndex: idx
                    });
                }
            });
        }

        // Add remaining color values that weren't in the map (no image)
        $.each(colorValues, function(_, val) {
            var found = false;
            for (var k = 0; k < _colorEntries.length; k++) {
                if (_colorEntries[k].val === val) { found = true; break; }
            }
            if (!found) {
                _colorEntries.push({ val: val, img: '', mapIndex: -1 });
            }
        });

        return _colorEntries.length > 0;
    }

    // ---- Helper ----
    function escapeAttr(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    // ---- UI building ----
    function buildSplitUI() {
        var $box = $('#shadow #multipleBox');
        $box.empty();

        if (!detectColorOption()) {
            // Show "no color" message
            $box.html(
                '<div class="split-no-color-msg">' +
                    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2">' +
                        '<circle cx="12" cy="12" r="10"/>' +
                        '<line x1="12" y1="8" x2="12" y2="12"/>' +
                        '<line x1="12" y1="16" x2="12.01" y2="16"/>' +
                    '</svg>' +
                    '<span>Split works with color variants. We couldn\'t find colors for this product.</span>' +
                '</div>'
            );
            _isPopulated = true;
            return;
        }

        var baseTitle = (_product && _product.product && _product.product.title) ? _product.product.title : '';
        var price = $('#shadow #priceInputElm').val() || '';
        var oldPrice = $('#shadow #oldPriceInputElm').val() || '';

        // Build toolbar
        var toolbarHtml =
            '<div class="split-toolbar">' +
                '<span class="split-count-badge">0 / ' + _colorEntries.length + ' selected</span>' +
                '<div class="split-toolbar-actions">' +
                    '<label class="split-select-all-label">' +
                        '<input type="checkbox" id="split-select-all"> Select All' +
                    '</label>' +
                    '<label class="split-import-images-label">' +
                        '<input type="checkbox" id="import-split-images"> Import All Images' +
                        '<span class="split-tooltip">&#9432;' +
                            '<span class="split-tooltip-text">If enabled, all product images (not just the variant image) will be imported for each split product.</span>' +
                        '</span>' +
                    '</label>' +
                '</div>' +
            '</div>';

        // Build card list
        var cardsHtml = '<div class="split-card-list">';

        for (var i = 0; i < _colorEntries.length; i++) {
            var entry = _colorEntries[i];
            var isChecked = (i < MAX_CHECKED);
            var checkedAttr = isChecked ? ' checked' : '';
            var dimClass = isChecked ? '' : ' split-card-unchecked';

            cardsHtml +=
                '<div class="split-card' + dimClass + '" data-split-index="' + i + '">' +
                    '<input type="checkbox" class="split-chk"' + checkedAttr + '>' +
                    '<div class="split-card-img">' +
                        (entry.img
                            ? '<img src="' + escapeAttr(entry.img) + '" alt="' + escapeAttr(entry.val) + '">'
                            : '<div class="split-card-no-img"></div>') +
                    '</div>' +
                    '<div class="split-card-fields">' +
                        '<input type="text" class="split-title-input" value="' +
                            escapeAttr(baseTitle + ' ' + entry.val) + '" data-color="' + escapeAttr(entry.val) + '">' +
                        '<div class="split-card-prices">' +
                            '<div class="split-price-group">' +
                                '<label>Price</label>' +
                                '<input type="number" step="0.01" class="split-price-input" value="' + escapeAttr(price) + '">' +
                            '</div>' +
                            '<div class="split-price-group">' +
                                '<label>Compare at</label>' +
                                '<input type="number" step="0.01" class="split-compare-input" value="' + escapeAttr(oldPrice) + '">' +
                            '</div>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }
        cardsHtml += '</div>';

        // Progress bar (hidden until import starts)
        var progressHtml =
            '<div class="split-progress" style="display:none;">' +
                '<div class="split-progress-text">Importing 0 / 0...</div>' +
                '<div class="split-progress-bar-container">' +
                    '<div class="split-progress-bar"></div>' +
                '</div>' +
            '</div>';

        $box.html(toolbarHtml + cardsHtml + progressHtml);

        // Set Select All state based on initial checks
        var initialChecked = Math.min(_colorEntries.length, MAX_CHECKED);
        $('#shadow #split-select-all').prop('checked', initialChecked > 0);

        updateBadge();
        _isPopulated = true;
    }

    // ---- Badge & state ----
    function updateBadge() {
        var checked = $('#shadow .split-chk:checked').length;
        var total = $('#shadow .split-chk').length;
        $('#shadow .split-count-badge').text(checked + ' / ' + total + ' selected');
    }

    function updateSelectAllState() {
        var total = $('#shadow .split-chk').length;
        var checked = $('#shadow .split-chk:checked').length;
        $('#shadow #split-select-all').prop('checked', checked > 0 && (checked === total || checked === MAX_CHECKED));
    }

    function showMaxWarning() {
        var $toolbar = $('#shadow .split-toolbar');
        if ($toolbar.find('.split-max-warn').length) return;
        var $warn = $('<span class="split-max-warn">Max ' + MAX_CHECKED + ' at a time</span>');
        $toolbar.find('.split-count-badge').after($warn);
        setTimeout(function() { $warn.fadeOut(300, function() { $warn.remove(); }); }, 3000);
    }

    // ---- Max enforcement ----
    function enforceMaxChecked(changedEl) {
        var checked = $('#shadow .split-chk:checked').length;
        if (checked > MAX_CHECKED) {
            changedEl.checked = false;
            $(changedEl).closest('.split-card').addClass('split-card-unchecked');
            showMaxWarning();
            return true;
        }
        return false;
    }

    // ---- Sequential import ----
    function updateProgress(current, total, colorName) {
        var pct = total > 0 ? Math.round((current / total) * 100) : 0;
        var text = 'Importing ' + current + ' / ' + total;
        if (colorName) {
            text += ' — ' + colorName + '...';
        } else if (current === total) {
            text = 'All ' + total + ' products imported!';
        }
        $('#shadow .split-progress-text').text(text);
        $('#shadow .split-progress-bar').css('width', pct + '%');
    }

    function importSequentially(buildProductFn, onComplete) {
        var $checked = $('#shadow .split-card').has('.split-chk:checked');
        var queue = [];
        $checked.each(function() {
            queue.push($(this));
        });

        if (queue.length === 0) {
            onComplete([]);
            return;
        }

        _isImporting = true;
        var results = [];
        var total = queue.length;
        var current = 0;

        // Show progress
        var $progress = $('#shadow .split-progress');
        $progress.show();
        updateProgress(0, total);

        function processNext() {
            if (current >= total) {
                _isImporting = false;
                onComplete(results);
                return;
            }

            var $card = queue[current];
            var index = parseInt($card.attr('data-split-index'));
            var entry = _colorEntries[index];

            updateProgress(current, total, entry.val);

            // Highlight the card being imported
            $card.addClass('split-card-importing');

            var productObj = buildProductFn(entry, $card);

            // Use addProduct which handles the chrome.runtime.sendMessage internally
            // But we need to intercept the response. Since addProduct uses sendMessage
            // directly, we'll call sendMessage ourselves for split mode.
            var sendData = {
                command: "addProduct",
                data: productObj,
                map: productObj._splitMap || [],
                image_dropdown_chosed: [],
                maping_variants: {},
                link: location.href,
                keep_images: false
            };

            // Clean up the internal _splitMap key
            if (productObj._splitMap) {
                delete productObj._splitMap;
            }

            chrome.runtime.sendMessage(sendData, function(response) {
                $card.removeClass('split-card-importing');

                if (response && (response.status === 'ok' || (typeof response.id !== 'undefined' && response.id !== ''))) {
                    $card.addClass('split-card-done');
                    results.push({ entry: entry, success: true, response: response });
                } else {
                    $card.addClass('split-card-error');
                    results.push({ entry: entry, success: false, response: response });
                }

                current++;
                updateProgress(current, total);

                // Small delay between imports to avoid rate limiting
                setTimeout(processNext, 500);
            });
        }

        processNext();
    }

    // ---- Event handlers (body-delegated) ----

    // Checkbox change -> enforce max, update badge, toggle dimming
    $('body').on('change', '#shadow .split-chk', function() {
        enforceMaxChecked(this);
        updateBadge();
        updateSelectAllState();
        var $card = $(this).closest('.split-card');
        $card.toggleClass('split-card-unchecked', !this.checked);
    });

    // Select All toggle
    $('body').on('change', '#shadow #split-select-all', function() {
        var shouldCheck = this.checked;
        var count = 0;
        $('#shadow .split-chk').each(function() {
            if (shouldCheck && count >= MAX_CHECKED) {
                this.checked = false;
                $(this).closest('.split-card').addClass('split-card-unchecked');
            } else {
                this.checked = shouldCheck;
                if (shouldCheck) count++;
                $(this).closest('.split-card').toggleClass('split-card-unchecked', !shouldCheck);
            }
        });
        updateBadge();
        if (shouldCheck && _colorEntries.length > MAX_CHECKED) {
            showMaxWarning();
        }
    });

    // Global title change -> update all split card titles
    $('body').on('keyup input', '#shadow #nameAll', function() {
        if (!$('#shadow #multipleRadio').prop('checked')) return;
        var baseTitle = $(this).val();
        $('#shadow .split-title-input').each(function() {
            var color = $(this).attr('data-color');
            $(this).val((baseTitle || '') + ' ' + (color || ''));
        });
    });

    // Global price change -> update all split card prices
    $('body').on('keyup input', '#shadow #priceInputElm', function() {
        if (!$('#shadow #multipleRadio').prop('checked')) return;
        $('#shadow .split-price-input').val($(this).val());
    });
    $('body').on('keyup input', '#shadow #oldPriceInputElm', function() {
        if (!$('#shadow #multipleRadio').prop('checked')) return;
        $('#shadow .split-compare-input').val($(this).val());
    });

    // ---- Public API ----
    return {

        /**
         * Register product and options data.
         * Called alongside ImportifyVariantHandler.register().
         */
        register: function(product, optionsAndImages) {
            _product = product;
            _optionsAndImages = optionsAndImages;
        },

        /**
         * Detect color option and build the split card-list UI in #multipleBox.
         */
        populate: function() {
            if (_isPopulated) return;
            if (!_product || !_optionsAndImages) return;
            buildSplitUI();
        },

        /**
         * Reset all state (when switching away from split mode).
         */
        reset: function() {
            _colorOptionIndex = -1;
            _colorOptionName = '';
            _colorEntries = [];
            _isPopulated = false;
            _isImporting = false;
            $('#shadow #multipleBox').empty();
        },

        /**
         * Check if the split UI has been built.
         */
        isPopulated: function() {
            return _isPopulated;
        },

        /**
         * Check if a color option was detected.
         */
        isColorDetected: function() {
            return _colorOptionIndex !== -1 && _colorEntries.length > 0;
        },

        /**
         * Check if sequential import is in progress.
         */
        isImporting: function() {
            return _isImporting;
        },

        /**
         * Get detected color entries.
         */
        getColorEntries: function() {
            return _colorEntries;
        },

        /**
         * Get the color option name.
         */
        getColorOptionName: function() {
            return _colorOptionName;
        },

        /**
         * Import checked split products one at a time.
         * @param {Function} buildProductFn(entry, $card) -> product object
         * @param {Function} onComplete(results) -> called when all done
         */
        importSequentially: importSequentially
    };

})(jQuery);
