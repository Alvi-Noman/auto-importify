/**
 * Importify CSV Standalone Product Import Page
 * Self-contained JS for views/csv-import.html
 *
 * Depends on:
 *   - jQuery (loaded via script tag)
 *   - PapaParse (loaded via script tag)
 *   - importify-csv-profiles.js (profiles, detection, mapping, helpers)
 *   - chrome.runtime.sendMessage for background.js communication
 */

(function () {
    'use strict';

    // ── Auth gate — check if user is logged in ──────────────────────────
    chrome.storage.sync.get(['token'], function (data) {
        if (!data.token || !data.token.length) {
            $('.csv-page').hide();
            $('#csv-auth-gate').show();
        }
    });

    // ── State ────────────────────────────────────────────────────────────
    var csvCurrentStep = 1;
    var csvProducts = [];           // Final product objects after mapping
    var csvSearchFilter = '';       // Search filter text
    var csvPage = 0;                // Current page (0-based)
    var csvPerPage = 50;            // Products per page
    var csvDetectedName = null;     // Name of auto-detected profile
    var csvAutoSkipped = false;     // true if Step 2 was auto-skipped
    var csvImportResults = [];      // [{title, status, message, handle}]
    var csvStoreUrl = '';            // Store URL for building product links
    var csvUrlModeCancelled = false; // true if user cancelled URL scraping
    var csvUrlModeActive = false;   // true while URL scraping is in progress

    // ── Toast notification ──────────────────────────────────────────────
    var csvToastTimer = null;
    function csvShowToast(msg, type) {
        var $toast = $('#csv-toast');
        $toast.text(msg).removeClass('show success error').addClass(type || 'success');
        $toast[0].offsetHeight; // force reflow
        $toast.addClass('show');
        clearTimeout(csvToastTimer);
        csvToastTimer = setTimeout(function () {
            $toast.removeClass('show');
        }, 4000);
    }

    // ── Step Navigation ─────────────────────────────────────────────────
    function csvGoToStep(step) {
        csvCurrentStep = step;

        $('.csv-step-item').each(function () {
            var s = parseInt($(this).attr('data-step'));
            $(this).removeClass('active completed');
            if (s === step) $(this).addClass('active');
            else if (s < step) $(this).addClass('completed');
        });

        $('.csv-step-connector').each(function (i) {
            $(this).toggleClass('completed', i < step - 1);
        });

        $('.csv-section').removeClass('active');
        $('#csv-step-' + step).addClass('active');
    }

    // ══════════════════════════════════════════════════════════════════════
    //  STEP 1: File Upload
    // ══════════════════════════════════════════════════════════════════════

    var $zone = $('#csv-upload-zone');

    $zone.on('dragover dragenter', function (e) {
        e.preventDefault();
        e.stopPropagation();
        $(this).addClass('dragover');
    });

    $zone.on('dragleave drop', function (e) {
        e.preventDefault();
        e.stopPropagation();
        $(this).removeClass('dragover');
    });

    $zone.on('drop', function (e) {
        var files = e.originalEvent.dataTransfer.files;
        if (files && files.length > 0) {
            csvHandleFile(files[0]);
        }
    });

    $zone.on('click', function () {
        $('#csv-file-input').val('').trigger('click');
    });

    $('#csv-file-input').on('change', function () {
        var file = this.files[0];
        if (file) csvHandleFile(file);
    });

    function csvHandleFile(file) {
        if (file.size > 50 * 1024 * 1024) {
            csvShowToast('This file is too large. Please use a file under 50MB.', 'error');
            return;
        }

        var validExts = ['.csv', '.tsv', '.txt'];
        var fileName = file.name.toLowerCase();
        var validExt = false;
        for (var i = 0; i < validExts.length; i++) {
            if (fileName.indexOf(validExts[i], fileName.length - validExts[i].length) !== -1) {
                validExt = true;
                break;
            }
        }
        if (!validExt) {
            csvShowToast('Unsupported file type. Please upload a .csv, .tsv, or .txt file.', 'error');
            return;
        }

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: false,
            complete: function (results) {
                if (results.errors.length > 0 && results.data.length === 0) {
                    csvShowToast('Could not read this file. Please check the format.', 'error');
                    return;
                }
                if (results.data.length === 0) {
                    csvShowToast('This file appears to be empty.', 'error');
                    return;
                }

                var headers = results.meta.fields || [];
                if (headers.length === 0) {
                    csvShowToast('No column headers found. Make sure the first row contains column names.', 'error');
                    return;
                }

                importifyCsvParsedData = results.data;
                importifyCsvHeaders = headers;

                var profile = importifyCsvDetectFormat(headers);
                var prefilled = {};
                var detectedProfileName = null;

                if (profile) {
                    prefilled = profile.mapping;
                    detectedProfileName = profile.name;
                } else {
                    var fuzzy = importifyCsvFuzzyDetect(headers);
                    if (fuzzy) {
                        prefilled = fuzzy.mapping;
                        detectedProfileName = fuzzy.name;
                    }
                }

                // Always build mapping step
                csvBuildMappingStep(headers, prefilled, detectedProfileName);

                // Auto-skip Step 2 if format was detected and title is mapped
                if (detectedProfileName && prefilled.title) {
                    csvAutoSkipped = true;
                    csvDetectedName = detectedProfileName;

                    // Silently apply the mapping
                    var mapping = csvReadMappingFromUI();
                    csvProducts = csvConvertToProducts(mapping);

                    if (csvProducts.length > 0) {
                        csvGoToStep(3);

                        // Show detected banner
                        var bannerHtml = '<div class="csv-detected-badge">';
                        bannerHtml += '&#10003; Auto-detected <b>' + detectedProfileName + '</b> format &mdash; ' + csvProducts.length + ' product' + (csvProducts.length !== 1 ? 's' : '') + ' found';
                        bannerHtml += '</div>';
                        $('#csv-detected-banner').html(bannerHtml).show();

                        // Show analysis panel (Phase 1)
                        csvAnalyzeProducts();
                        csvShowAnalysis();
                        return;
                    }
                }

                csvGoToStep(2);
                csvShowToast('File loaded — ' + results.data.length + ' rows found.', 'success');
            },
            error: function () {
                csvShowToast('Failed to parse the file. Please check the format.', 'error');
            }
        });
    }

    // ══════════════════════════════════════════════════════════════════════
    //  STEP 2: Column Mapping
    // ══════════════════════════════════════════════════════════════════════

    function csvBuildMappingStep(headers, prefilled, detectedProfileName) {
        prefilled = prefilled || {};
        $('#csv-row-count').text(importifyCsvParsedData.length);

        // Detected badge
        var $badge = $('#csv-detected-badge-container');
        $badge.empty();
        if (detectedProfileName) {
            $badge.html(
                '<div class="csv-detected-badge">' +
                '&#10003; Detected format: <b>' + detectedProfileName + '</b>' +
                '</div>'
            );
        }

        // Preview table (first 3 rows)
        var $preview = $('#csv-preview-table-container');
        $preview.empty();

        var previewRows = Math.min(importifyCsvParsedData.length, 3);
        if (previewRows > 0) {
            var html = '<div class="csv-preview-table-wrap"><table class="csv-preview-table"><thead><tr>';
            for (var h = 0; h < headers.length; h++) {
                html += '<th>' + csvEscape(headers[h]) + '</th>';
            }
            html += '</tr></thead><tbody>';
            for (var r = 0; r < previewRows; r++) {
                html += '<tr>';
                for (var c = 0; c < headers.length; c++) {
                    var val = importifyCsvParsedData[r][headers[c]] || '';
                    if (val.length > 60) val = val.substring(0, 60) + '...';
                    html += '<td>' + csvEscape(val) + '</td>';
                }
                html += '</tr>';
            }
            html += '</tbody></table></div>';
            $preview.html(html);
        }

        // Product mapping dropdowns
        var $grid = $('#csv-mapping-grid');
        $grid.empty();
        var productFields = IMPORTIFY_CSV_FIELDS.product;
        for (var f = 0; f < productFields.length; f++) {
            var field = productFields[f];
            var selectedCol = prefilled[field.key] || '';
            $grid.append(csvBuildDropdown(field, headers, selectedCol));
        }

        // Variant mapping dropdowns
        var $variantGrid = $('#csv-variant-fields');
        $variantGrid.empty();
        var variantFields = IMPORTIFY_CSV_FIELDS.variant;
        for (var v = 0; v < variantFields.length; v++) {
            var vfield = variantFields[v];
            var vselectedCol = prefilled[vfield.key] || '';
            $variantGrid.append(csvBuildDropdown(vfield, headers, vselectedCol));
        }
    }

    function csvBuildDropdown(field, headers, selectedCol) {
        var html = '<div class="csv-mapping-field">';
        html += '<label>' + field.label;
        if (field.required) html += ' <span class="required">*</span>';
        html += '</label>';
        html += '<select data-field="' + field.key + '">';
        html += '<option value="">— Skip —</option>';
        for (var i = 0; i < headers.length; i++) {
            var sel = '';
            if (selectedCol && headers[i] === selectedCol) sel = ' selected';
            // Also try case-insensitive match
            if (!sel && selectedCol && headers[i].toLowerCase() === selectedCol.toLowerCase()) sel = ' selected';
            html += '<option value="' + csvEscape(headers[i]) + '"' + sel + '>' + csvEscape(headers[i]) + '</option>';
        }
        html += '</select>';
        html += '</div>';
        return html;
    }

    // Variant toggle
    $('#csv-variant-toggle').on('click', function () {
        $(this).toggleClass('expanded');
        $('#csv-variant-fields').toggleClass('visible');
    });

    // Read mapping from UI dropdowns
    function csvReadMappingFromUI() {
        var mapping = {};
        $('#csv-mapping-grid select, #csv-variant-fields select').each(function () {
            var key = $(this).attr('data-field');
            var val = $(this).val();
            if (key && val) {
                mapping[key] = val;
            }
        });
        return mapping;
    }

    // Back to upload
    $('#csv-back-to-upload').on('click', function () {
        csvGoToStep(1);
    });

    // Confirm mapping → build products → go to preview
    $('#csv-confirm-mapping').on('click', function () {
        var mapping = csvReadMappingFromUI();

        if (!mapping.title) {
            csvShowToast('Please map at least the Product Title column.', 'error');
            return;
        }

        csvProducts = csvConvertToProducts(mapping);

        if (csvProducts.length === 0) {
            csvShowToast('No products could be extracted. Please check your column mapping.', 'error');
            return;
        }

        csvAutoSkipped = false;
        csvGoToStep(3);
        csvShowToast(csvProducts.length + ' product' + (csvProducts.length !== 1 ? 's' : '') + ' loaded.', 'success');

        // Show analysis panel (Phase 1)
        csvAnalyzeProducts();
        csvShowAnalysis();
    });

    // ══════════════════════════════════════════════════════════════════════
    //  CSV → Product Conversion
    // ══════════════════════════════════════════════════════════════════════

    function csvConvertToProducts(mapping) {
        var rows = importifyCsvParsedData;
        if (!rows || !rows.length) return [];

        // Determine if this is a multi-row (Shopify-style) format
        var isMultiRow = !!mapping.handle;
        var products = [];

        if (isMultiRow) {
            products = csvConvertMultiRow(rows, mapping);
        } else {
            products = csvConvertFlat(rows, mapping);
            csvExpandWooAttributes(products, rows, mapping);
        }

        // Mark all as selected by default
        for (var i = 0; i < products.length; i++) {
            products[i].selected = true;
            products[i]._index = i;
            delete products[i]._csvRowIndex;
        }

        return products;
    }

    /**
     * Multi-row conversion (Shopify-style):
     * Rows with the same Handle belong to the same product.
     * First row has the title + body_html, subsequent rows add variants/images.
     */
    function csvConvertMultiRow(rows, mapping) {
        var grouped = {};
        var order = [];

        for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            var handle = importifyCsvFindColumn(row, mapping.handle).trim();
            if (!handle) continue;

            if (!grouped[handle]) {
                grouped[handle] = [];
                order.push(handle);
            }
            grouped[handle].push(row);
        }

        var products = [];

        for (var h = 0; h < order.length; h++) {
            var handleRows = grouped[order[h]];
            var firstRow = handleRows[0];

            var title = mapping.title ? importifyCsvFindColumn(firstRow, mapping.title).trim() : '';
            if (!title) continue;

            var body_html = mapping.body_html ? importifyCsvSanitizeHtml(importifyCsvFindColumn(firstRow, mapping.body_html)) : '';
            var vendor = mapping.vendor ? importifyCsvFindColumn(firstRow, mapping.vendor).trim() : '';
            var product_type = mapping.product_type ? importifyCsvFindColumn(firstRow, mapping.product_type).trim() : '';
            var tags = mapping.tags ? importifyCsvFindColumn(firstRow, mapping.tags).trim() : '';
            var source_url = mapping.source_url ? importifyCsvFindColumn(firstRow, mapping.source_url).trim() : '';
            var sku = mapping.sku ? importifyCsvFindColumn(firstRow, mapping.sku).trim() : '';
            var published = mapping.published ? importifyCsvFindColumn(firstRow, mapping.published).trim() : 'true';

            // Collect all images from all rows
            var images = [];
            var variants = [];
            var optionNames = {};

            for (var r = 0; r < handleRows.length; r++) {
                var rowData = handleRows[r];

                // Images
                if (mapping.image_src) {
                    var imgUrl = importifyCsvFindColumn(rowData, mapping.image_src).trim();
                    if (imgUrl && importifyCsvIsValidUrl(imgUrl)) {
                        var imgAlt = mapping.image_alt ? importifyCsvFindColumn(rowData, mapping.image_alt).trim() : '';
                        var alreadyAdded = false;
                        for (var ai = 0; ai < images.length; ai++) {
                            if (images[ai].src === imgUrl) { alreadyAdded = true; break; }
                        }
                        if (!alreadyAdded) {
                            images.push({ src: imgUrl, alt: imgAlt });
                        }
                    }
                }

                // Variants
                var opt1val = mapping.option1_value ? importifyCsvFindColumn(rowData, mapping.option1_value).trim() : '';
                var opt2val = mapping.option2_value ? importifyCsvFindColumn(rowData, mapping.option2_value).trim() : '';
                var opt3val = mapping.option3_value ? importifyCsvFindColumn(rowData, mapping.option3_value).trim() : '';

                // Only add variant if there's at least one option value or it's the first row
                if (opt1val || opt2val || opt3val || r === 0) {
                    var variantObj = {
                        title: [opt1val, opt2val, opt3val].filter(Boolean).join(' / ') || 'Default Title',
                        option1: opt1val || 'Default Title',
                        option2: opt2val || null,
                        option3: opt3val || null,
                        sku: mapping.variant_sku ? importifyCsvFindColumn(rowData, mapping.variant_sku).trim() : '',
                        price: mapping.variant_price ? importifyCsvParsePrice(importifyCsvFindColumn(rowData, mapping.variant_price)) : 0,
                        compare_at_price: mapping.variant_compare_price ? importifyCsvParsePrice(importifyCsvFindColumn(rowData, mapping.variant_compare_price)) : null,
                        weight: mapping.variant_weight ? importifyCsvFindColumn(rowData, mapping.variant_weight).trim() : '',
                        barcode: mapping.variant_barcode ? importifyCsvFindColumn(rowData, mapping.variant_barcode).trim() : ''
                    };
                    variants.push(variantObj);
                }

                // Track option names
                if (mapping.option1_name) {
                    var on1 = importifyCsvFindColumn(rowData, mapping.option1_name).trim();
                    if (on1) optionNames['1'] = on1;
                }
                if (mapping.option2_name) {
                    var on2 = importifyCsvFindColumn(rowData, mapping.option2_name).trim();
                    if (on2) optionNames['2'] = on2;
                }
                if (mapping.option3_name) {
                    var on3 = importifyCsvFindColumn(rowData, mapping.option3_name).trim();
                    if (on3) optionNames['3'] = on3;
                }
            }

            // Build options array
            var options = [];
            if (optionNames['1']) options.push({ name: optionNames['1'] });
            else if (variants.length > 1 || (variants.length === 1 && variants[0].option1 !== 'Default Title')) {
                options.push({ name: 'Title' });
            }
            if (optionNames['2']) options.push({ name: optionNames['2'] });
            if (optionNames['3']) options.push({ name: optionNames['3'] });

            // If no variants, create a default one
            if (variants.length === 0) {
                variants.push({
                    title: 'Default Title',
                    option1: 'Default Title',
                    option2: null,
                    option3: null,
                    sku: sku,
                    price: 0,
                    compare_at_price: null,
                    weight: '',
                    barcode: ''
                });
            }

            // Use price from first variant if available
            var mainPrice = variants[0].price || 0;
            var mainCompare = variants[0].compare_at_price || null;

            products.push({
                title: importifyCsvDecodeHtml(title),
                body_html: body_html,
                vendor: vendor,
                product_type: product_type,
                tags: tags,
                published: (published.toLowerCase() === 'false') ? 'false' : 'true',
                sku: sku,
                images: images,
                variants: variants,
                options: options,
                price: mainPrice,
                compare_at_price: mainCompare,
                source_url: source_url,
                weight: variants[0].weight || ''
            });
        }

        return products;
    }

    /**
     * Flat conversion: one row = one product with a single "Default Title" variant.
     * Images come from comma-separated column.
     */
    function csvConvertFlat(rows, mapping) {
        var products = [];

        for (var i = 0; i < rows.length; i++) {
            var row = rows[i];
            var title = mapping.title ? importifyCsvFindColumn(row, mapping.title).trim() : '';
            if (!title) continue;

            var body_html = mapping.body_html ? importifyCsvSanitizeHtml(importifyCsvFindColumn(row, mapping.body_html)) : '';
            var vendor = mapping.vendor ? importifyCsvFindColumn(row, mapping.vendor).trim() : '';
            var product_type = mapping.product_type ? importifyCsvFindColumn(row, mapping.product_type).trim() : '';
            var tags = mapping.tags ? importifyCsvFindColumn(row, mapping.tags).trim() : '';
            var source_url = mapping.source_url ? importifyCsvFindColumn(row, mapping.source_url).trim() : '';
            var sku = mapping.sku ? importifyCsvFindColumn(row, mapping.sku).trim() : '';
            var published = mapping.published ? importifyCsvFindColumn(row, mapping.published).trim() : 'true';
            var weight = mapping.variant_weight ? importifyCsvFindColumn(row, mapping.variant_weight).trim() : '';

            var price = 0;
            if (mapping.variant_price) {
                price = importifyCsvParsePrice(importifyCsvFindColumn(row, mapping.variant_price));
            }
            var compare_at_price = null;
            if (mapping.variant_compare_price) {
                compare_at_price = importifyCsvParsePrice(importifyCsvFindColumn(row, mapping.variant_compare_price));
                if (compare_at_price === 0) compare_at_price = null;
            }

            // Images
            var images = [];
            if (mapping.image_src) {
                var imgRaw = importifyCsvFindColumn(row, mapping.image_src).trim();
                var imgUrls = importifyCsvParseImages(imgRaw);
                for (var img = 0; img < imgUrls.length; img++) {
                    images.push({ src: imgUrls[img], alt: '' });
                }
            }

            // Single default variant
            var variantSku = mapping.variant_sku ? importifyCsvFindColumn(row, mapping.variant_sku).trim() : (sku || '');
            var variantBarcode = mapping.variant_barcode ? importifyCsvFindColumn(row, mapping.variant_barcode).trim() : '';

            var variants = [{
                title: 'Default Title',
                option1: 'Default Title',
                option2: null,
                option3: null,
                sku: variantSku,
                price: price,
                compare_at_price: compare_at_price,
                weight: weight,
                barcode: variantBarcode
            }];

            products.push({
                title: importifyCsvDecodeHtml(title),
                body_html: body_html,
                vendor: vendor,
                product_type: product_type,
                tags: tags,
                published: (published.toLowerCase() === 'false') ? 'false' : 'true',
                sku: sku || variantSku,
                images: images,
                variants: variants,
                options: [],
                price: price,
                compare_at_price: compare_at_price,
                source_url: source_url,
                weight: weight,
                _csvRowIndex: i
            });
        }

        return products;
    }

    /**
     * WooCommerce attribute expansion: converts pipe-separated attribute values
     * (e.g. "Red|Blue|Green") into proper variant combinations.
     * Only runs when the mapping contains woo_attr_* keys.
     */
    function csvExpandWooAttributes(products, rows, mapping) {
        if (!mapping.woo_attr_1_name) return;

        for (var i = 0; i < products.length; i++) {
            var rowIdx = products[i]._csvRowIndex != null ? products[i]._csvRowIndex : i;
            var row = rows[rowIdx];
            var attrNames = [];
            var attrValues = [];

            for (var n = 1; n <= 3; n++) {
                var nameKey = mapping['woo_attr_' + n + '_name'];
                var valsKey = mapping['woo_attr_' + n + '_values'];
                if (!nameKey || !valsKey) continue;

                var name = importifyCsvFindColumn(row, nameKey).trim();
                var vals = importifyCsvFindColumn(row, valsKey).trim();
                if (!name || !vals) continue;

                attrNames.push(name);
                attrValues.push(vals.split('|').map(function(v) { return v.trim(); }).filter(Boolean));
            }

            if (attrNames.length === 0) continue;

            var combos = csvCartesian(attrValues);
            // Skip expansion for single-value single-attribute (no real variants)
            if (combos.length <= 1 && attrValues.length === 1 && attrValues[0].length <= 1) continue;

            var baseVariant = products[i].variants[0];
            var newVariants = [];
            for (var c = 0; c < combos.length; c++) {
                var combo = combos[c];
                newVariants.push({
                    title: combo.join(' / '),
                    option1: combo[0] || null,
                    option2: combo[1] || null,
                    option3: combo[2] || null,
                    sku: baseVariant.sku,
                    price: baseVariant.price,
                    compare_at_price: baseVariant.compare_at_price,
                    weight: baseVariant.weight,
                    barcode: baseVariant.barcode
                });
            }
            products[i].variants = newVariants;

            var options = [];
            for (var a = 0; a < attrNames.length; a++) {
                options.push({ name: attrNames[a] });
            }
            products[i].options = options;
        }
    }

    function csvCartesian(arrays) {
        if (arrays.length === 0) return [[]];
        return arrays.reduce(function(acc, arr) {
            var result = [];
            for (var a = 0; a < acc.length; a++) {
                for (var v = 0; v < arr.length; v++) {
                    result.push(acc[a].concat([arr[v]]));
                }
            }
            return result;
        }, [[]]);
    }

    // ══════════════════════════════════════════════════════════════════════
    //  STEP 3: CSV Analysis + Product Preview
    // ══════════════════════════════════════════════════════════════════════

    // ── Pricing State ────────────────────────────────────────────────────
    var csvMarkupUsed = false;         // true if user went through URL fetch with pricing
    var csvMarkupTypePrice = 1;        // 1=Multiplier, 2=Fixed%, 3=Fixed Amount
    var csvMarkupValuePrice = 150;
    var csvMarkupTypeCp = 1;
    var csvMarkupValueCp = 200;
    var csvMarkupCpEnabled = true;
    var csvMarkupCent = 'off';

    // ── Pricing Calculations ─────────────────────────────────────────────
    function csvCalcPrice(cost, type, value, cent) {
        cost = parseFloat(cost) || 0;
        value = parseFloat(value) || 0;
        if (cost <= 0) return 0;
        var result;
        if (type == 1) {
            result = cost * (value / 100);           // Multiplier
        } else if (type == 2) {
            result = cost + (cost * value / 100);    // Fixed %
        } else {
            result = cost + value;                    // Fixed Amount
        }
        if (cent !== 'off' && cent !== undefined) {
            result = Math.floor(result) + (parseInt(cent) * 0.01);
        }
        return parseFloat(result.toFixed(2));
    }

    function csvFormulaPreview(type, value, cent) {
        var sample = 10;
        var result = csvCalcPrice(sample, type, value, cent);
        var label = type == 1 ? '$' + sample.toFixed(2) + ' \u00d7 ' + value + '%' :
                    type == 2 ? '$' + sample.toFixed(2) + ' + ' + value + '%' :
                                '$' + sample.toFixed(2) + ' + $' + parseFloat(value || 0).toFixed(2);
        return label + ' = $' + result.toFixed(2);
    }

    function csvUpdatePricingPreviews() {
        var priceType = parseInt($('#csv-markupType-price').val()) || 1;
        var priceVal = $('#csv-markup-price-input').val();
        var cpType = parseInt($('#csv-markupType-cp').val()) || 1;
        var cpVal = $('#csv-markup-cp-input').val();
        var cent = $('#csv-price-cent').val() || 'off';

        $('#csv-price-formula-preview').text(csvFormulaPreview(priceType, priceVal, cent));
        if ($('#csv-compare-price-enabled').prop('checked')) {
            $('#csv-cp-formula-preview').text(csvFormulaPreview(cpType, cpVal, cent));
        } else {
            $('#csv-cp-formula-preview').text('');
        }

        // Update suffix
        $('#csv-price-suffix').text(priceType == 3 ? '$' : '%');
        $('#csv-cp-suffix').text(cpType == 3 ? '$' : '%');
    }

    // ── CSV Analysis ─────────────────────────────────────────────────────
    function csvAnalyzeProducts() {
        var total = csvProducts.length;
        var urlCount = 0;
        var supplierMap = {};
        var withImages = 0;
        var withVariants = 0;
        var withPrices = 0;
        var withDescriptions = 0;

        for (var i = 0; i < total; i++) {
            var p = csvProducts[i];

            // URLs
            if (p.source_url && csvIsSupportedUrl(p.source_url)) {
                urlCount++;
                // Extract supplier domain
                try {
                    var hostname = new URL(p.source_url).hostname.replace('www.', '').replace('th.', '').replace('m.', '');
                    // Simplify to base domain
                    var parts = hostname.split('.');
                    var domain = parts.length >= 2 ? parts[parts.length - 2] + '.' + parts[parts.length - 1] : hostname;
                    supplierMap[domain] = (supplierMap[domain] || 0) + 1;
                } catch (e) { }
            }

            // Images
            if (p.images && p.images.length > 0) withImages++;

            // Variants (more than default)
            if (p.variants && p.variants.length > 1) withVariants++;

            // Prices
            if (p.price > 0) withPrices++;

            // Descriptions
            if (p.body_html && p.body_html.trim().length > 10) withDescriptions++;
        }

        // Build supplier breakdown text
        var supplierBreakdown = '';
        var supplierEntries = Object.keys(supplierMap);
        if (supplierEntries.length > 0) {
            var supplierParts = [];
            supplierEntries.sort(function (a, b) { return supplierMap[b] - supplierMap[a]; });
            for (var s = 0; s < supplierEntries.length; s++) {
                supplierParts.push(supplierEntries[s] + ' (' + supplierMap[supplierEntries[s]] + ')');
            }
            supplierBreakdown = supplierParts.join(', ');
        }

        // Render analysis card
        var html = '<div class="csv-analysis-total"><span class="csv-analysis-total-count">' + total + '</span> product' + (total !== 1 ? 's' : '') + ' found</div>';
        html += '<div class="csv-analysis-stats">';

        // URLs
        html += csvAnalysisStatRow(urlCount, total, 'with product URLs', urlCount > 0);
        if (supplierBreakdown && urlCount > 0) {
            html += '<div class="csv-analysis-supplier-breakdown">' + csvEscape(supplierBreakdown) + '</div>';
        }

        // Images
        html += csvAnalysisStatRow(withImages, total, 'with images', withImages > 0);

        // Variants
        html += csvAnalysisStatRow(withVariants, total, 'with variants', withVariants > 0);

        // Prices
        html += csvAnalysisStatRow(withPrices, total, 'with prices', withPrices > 0);

        // Descriptions
        html += csvAnalysisStatRow(withDescriptions, total, 'with descriptions', withDescriptions > 0);

        html += '</div>';
        $('#csv-analysis-card').html(html);

        // Build action buttons
        var actionsHtml = '';
        if (urlCount > 0) {
            var missingParts = [];
            if (withImages < total) missingParts.push('images');
            if (withVariants < total) missingParts.push('variants');
            if (withPrices < total) missingParts.push('prices');
            if (withDescriptions < total) missingParts.push('descriptions');

            actionsHtml += '<div class="csv-analysis-actions-card">';
            if (missingParts.length > 0) {
                actionsHtml += '<div class="csv-analysis-actions-message">Your CSV has <strong>' + urlCount + ' product URL' + (urlCount !== 1 ? 's' : '') + '</strong> &mdash; we can fetch the missing ' + missingParts.join(', ') + ' automatically from supplier pages.</div>';
            } else {
                actionsHtml += '<div class="csv-analysis-actions-message">Your CSV has <strong>' + urlCount + ' product URL' + (urlCount !== 1 ? 's' : '') + '</strong> &mdash; you can fetch richer data (more images, variants, descriptions) directly from supplier pages.</div>';
            }
            actionsHtml += '<div class="csv-analysis-actions-buttons">';
            actionsHtml += '<button class="csv-btn csv-btn-primary" id="csv-use-url-mode">Fetch Full Data from URLs</button>';
            actionsHtml += '<button class="csv-btn csv-btn-secondary" id="csv-skip-url-mode">Use CSV Data Only &rarr;</button>';
            actionsHtml += '</div>';
            actionsHtml += '</div>';
        } else {
            actionsHtml += '<div class="csv-analysis-actions-card no-urls">';
            actionsHtml += '<div class="csv-analysis-actions-message">No supported product URLs found in your CSV. You\'ll import using the data from your file.</div>';
            actionsHtml += '<div class="csv-analysis-actions-buttons">';
            actionsHtml += '<button class="csv-btn csv-btn-primary" id="csv-skip-url-mode">Continue to Preview &rarr;</button>';
            actionsHtml += '</div>';
            actionsHtml += '</div>';
        }
        $('#csv-analysis-actions').html(actionsHtml);
    }

    function csvAnalysisStatRow(count, total, label, hasData) {
        var cls = hasData ? 'present' : 'missing';
        var icon = hasData ? '&#10003;' : '&#10007;';
        return '<div class="csv-analysis-stat ' + cls + '">' +
            '<div class="csv-analysis-stat-icon">' + icon + '</div>' +
            '<div class="csv-analysis-stat-text"><span class="csv-analysis-stat-count">' + count + '</span> ' + label + '</div>' +
            '</div>';
    }

    // ── Show/hide Step 3 panels ──────────────────────────────────────────
    function csvShowAnalysis() {
        $('#csv-analysis-panel').show();
        $('#csv-pricing-panel').hide();
        $('#csv-url-progress').hide();
        $('#csv-preview-panel').hide();
    }

    function csvShowPricing() {
        $('#csv-analysis-panel').hide();
        $('#csv-pricing-panel').show();
        $('#csv-url-progress').hide();
        $('#csv-preview-panel').hide();
        csvUpdatePricingPreviews();
        csvPopulateFetchSelectList();
    }

    function csvPopulateFetchSelectList() {
        var $list = $('#csv-fetch-select-list');
        $list.empty();
        for (var i = 0; i < csvProducts.length; i++) {
            var p = csvProducts[i];
            if (!p.source_url || !csvIsSupportedUrl(p.source_url)) continue;
            var domain = '';
            try { domain = new URL(p.source_url).hostname.replace('www.', '').replace('th.', '').replace('m.', ''); } catch(e) {}
            var imgSrc = (p.images && p.images.length > 0 && p.images[0].src) ? p.images[0].src : '';
            var imgHtml = imgSrc ? '<img class="csv-fetch-item-img" src="' + csvEscape(imgSrc) + '" alt="">' : '<div class="csv-fetch-item-img csv-fetch-item-noimg"></div>';
            $list.append(
                '<label class="csv-fetch-item" data-idx="' + i + '">' +
                '<input type="checkbox" class="csv-fetch-item-cb" data-idx="' + i + '" checked>' +
                imgHtml +
                '<div class="csv-fetch-item-info">' +
                '<span class="csv-fetch-item-title">' + csvEscape(p.title) + '</span>' +
                '<span class="csv-fetch-item-url">' + csvEscape(domain) + '</span>' +
                '</div>' +
                '</label>'
            );
        }
        csvUpdateFetchSelectCount();
    }

    function csvUpdateFetchSelectCount() {
        var total = $('#csv-fetch-select-list .csv-fetch-item-cb').length;
        var checked = $('#csv-fetch-select-list .csv-fetch-item-cb:checked').length;
        $('#csv-fetch-select-count').text(checked + ' of ' + total + ' selected');
        $('#csv-start-fetching').prop('disabled', checked === 0);
    }

    function csvShowPreview() {
        $('#csv-analysis-panel').hide();
        $('#csv-pricing-panel').hide();
        $('#csv-url-progress').hide();
        $('#csv-preview-panel').show();
        csvPage = 0;
        csvRenderProducts();
    }

    function csvShowProgress() {
        $('#csv-analysis-panel').hide();
        $('#csv-pricing-panel').hide();
        $('#csv-url-progress').show();
        $('#csv-preview-panel').hide();
    }

    function csvGetFilteredProducts() {
        if (!csvSearchFilter) return csvProducts;
        var q = csvSearchFilter.toLowerCase();
        return csvProducts.filter(function (p) {
            return (p.title && p.title.toLowerCase().indexOf(q) > -1) ||
                   (p.sku && p.sku.toLowerCase().indexOf(q) > -1) ||
                   (p.vendor && p.vendor.toLowerCase().indexOf(q) > -1) ||
                   (p.tags && p.tags.toLowerCase().indexOf(q) > -1);
        });
    }

    function csvRenderProducts() {
        var filtered = csvGetFilteredProducts();
        var totalPages = Math.ceil(filtered.length / csvPerPage);
        if (csvPage >= totalPages) csvPage = Math.max(0, totalPages - 1);

        var start = csvPage * csvPerPage;
        var end = Math.min(start + csvPerPage, filtered.length);
        var pageProducts = filtered.slice(start, end);

        var $container = $('#csv-products-container');
        $container.empty();

        if (pageProducts.length === 0) {
            $container.html('<p style="text-align:center;color:var(--csv-text-secondary);padding:30px 0;">No products found.</p>');
        } else {
            for (var i = 0; i < pageProducts.length; i++) {
                $container.append(csvBuildProductCard(pageProducts[i]));
            }
            // Auto-expand first product so user sees full details
            $container.find('.csv-product-card').first().addClass('expanded');
        }

        // Update count
        var selectedCount = 0;
        for (var s = 0; s < csvProducts.length; s++) {
            if (csvProducts[s].selected) selectedCount++;
        }
        $('#csv-product-count').text(selectedCount + ' of ' + csvProducts.length + ' selected');

        // Pagination
        csvRenderPagination(filtered.length, totalPages);
    }

    function csvBuildProductCard(product) {
        var idx = product._index;
        var checked = product.selected ? ' checked' : '';
        var selectedClass = product.selected ? ' selected' : '';

        var imgHtml = '';
        if (product.images && product.images.length > 0) {
            imgHtml = '<img class="csv-product-card-thumb" src="' + csvEscape(product.images[0].src) + '" alt="" onerror="this.style.display=\'none\'">';
        } else {
            imgHtml = '<div class="csv-product-card-thumb csv-no-image">No img</div>';
        }

        var priceHtml = '';
        if (product.price > 0) {
            priceHtml = '<span class="csv-product-card-price">$' + product.price.toFixed(2) + '</span>';
        }
        if (product.compare_at_price && product.compare_at_price > 0) {
            priceHtml += '<span class="csv-product-card-compare">$' + product.compare_at_price.toFixed(2) + '</span>';
        }

        var variantBadge = '';
        if (product.variants.length > 1) {
            variantBadge = '<span class="csv-product-card-variants">' + product.variants.length + ' variants</span>';
        }

        var tagsBadge = '';
        if (product.tags) {
            tagsBadge = '<span class="csv-product-card-tags">' + csvEscape(product.tags) + '</span>';
        }

        var imgCount = '';
        if (product.images && product.images.length > 1) {
            imgCount = '<span class="csv-product-card-images-count">' + product.images.length + ' images</span>';
        }

        // Expanded view (hidden by default) — full product details
        var expandedHtml = '<div class="csv-product-expanded">';

        // ── Images section ──
        expandedHtml += '<div class="csv-expanded-section">';
        expandedHtml += '<div class="csv-expanded-label">Images (' + (product.images ? product.images.length : 0) + ')</div>';
        if (product.images && product.images.length > 0) {
            expandedHtml += '<div class="csv-product-expanded-images">';
            for (var ei = 0; ei < product.images.length; ei++) {
                expandedHtml += '<img src="' + csvEscape(product.images[ei].src) + '" alt="" onerror="this.style.display=\'none\'">';
            }
            expandedHtml += '</div>';
        } else {
            expandedHtml += '<div class="csv-expanded-empty">No images found</div>';
        }
        expandedHtml += '</div>';

        // ── Description section ──
        expandedHtml += '<div class="csv-expanded-section">';
        expandedHtml += '<div class="csv-expanded-label">Description</div>';
        if (product.body_html && product.body_html.trim().length > 0) {
            var descText = product.body_html.replace(/<[^>]*>/g, '').trim();
            expandedHtml += '<div class="csv-product-expanded-desc">' + csvEscape(descText) + '</div>';
        } else {
            expandedHtml += '<div class="csv-expanded-empty">No description available</div>';
        }
        expandedHtml += '</div>';

        // ── Details row (vendor, sku, type, tags, weight) ──
        expandedHtml += '<div class="csv-expanded-section">';
        expandedHtml += '<div class="csv-expanded-label">Details</div>';
        expandedHtml += '<div class="csv-expanded-details">';
        expandedHtml += '<span><strong>Vendor:</strong> ' + csvEscape(product.vendor || '—') + '</span>';
        expandedHtml += '<span><strong>SKU:</strong> ' + csvEscape(product.sku || '—') + '</span>';
        expandedHtml += '<span><strong>Type:</strong> ' + csvEscape(product.product_type || '—') + '</span>';
        expandedHtml += '<span><strong>Price:</strong> ' + (product.price > 0 ? '$' + product.price.toFixed(2) : '—') + '</span>';
        if (product.weight) expandedHtml += '<span><strong>Weight:</strong> ' + csvEscape(product.weight) + '</span>';
        if (product.tags) expandedHtml += '<span><strong>Tags:</strong> ' + csvEscape(product.tags) + '</span>';
        expandedHtml += '</div>';
        expandedHtml += '</div>';

        // ── Variants table (always shown) ──
        expandedHtml += '<div class="csv-expanded-section">';
        expandedHtml += '<div class="csv-expanded-label">Variants (' + product.variants.length + ')</div>';
        expandedHtml += '<table class="csv-product-expanded-variants"><thead><tr>';
        expandedHtml += '<th>Variant</th><th>SKU</th><th>Price</th><th>Weight</th>';
        expandedHtml += '</tr></thead><tbody>';
        for (var vi = 0; vi < product.variants.length; vi++) {
            var v = product.variants[vi];
            expandedHtml += '<tr>';
            expandedHtml += '<td>' + csvEscape(v.title || 'Default Title') + '</td>';
            expandedHtml += '<td>' + csvEscape(v.sku || '—') + '</td>';
            expandedHtml += '<td>' + (v.price > 0 ? '$' + v.price.toFixed(2) : '—') + '</td>';
            expandedHtml += '<td>' + csvEscape(v.weight || '—') + '</td>';
            expandedHtml += '</tr>';
        }
        expandedHtml += '</tbody></table>';
        expandedHtml += '</div>';

        // ── Compare prompt (if product has source_url) ──
        if (product.source_url) {
            expandedHtml += '<div class="csv-expanded-compare">';
            expandedHtml += '&#128269; <a href="' + csvEscape(product.source_url) + '" target="_blank" rel="noopener" onclick="event.stopPropagation();">Open product page</a> and compare the data above. ';
            expandedHtml += 'If anything is missing or incorrect, import directly from the supplier page instead.';
            expandedHtml += '</div>';
        }

        expandedHtml += '</div>';

        // Quality assessment for URL-scraped products
        var qualityClass = '';
        var qualityLevel = '';
        if (product._urlScraped || product._urlScrapeFailed) {
            qualityLevel = product._quality || csvEvaluateQuality(product);
            qualityClass = ' csv-card-' + qualityLevel;
        }

        var html = '<div class="csv-product-card' + selectedClass + qualityClass + '" data-index="' + idx + '">';
        html += '<div class="csv-card-checkbox"><input type="checkbox" data-index="' + idx + '"' + checked + '></div>';
        html += imgHtml;
        html += '<div class="csv-product-card-body">';
        html += '<div class="csv-product-card-title">' + csvEscape(product.title) + '</div>';
        html += '<div class="csv-product-card-meta">';
        html += priceHtml;
        html += variantBadge;
        html += imgCount;
        html += tagsBadge;
        html += '</div>';

        // Source URL link (shown for all products with a URL)
        if (product.source_url) {
            var displayUrl = product.source_url;
            try {
                var urlObj = new URL(product.source_url);
                displayUrl = urlObj.hostname.replace('www.', '');
            } catch(e) {}
            html += '<div class="csv-product-source-url"><a href="' + csvEscape(product.source_url) + '" target="_blank" rel="noopener" onclick="event.stopPropagation();">&#128279; ' + csvEscape(displayUrl) + '</a></div>';
        }

        // Quality warning (only for URL-scraped products with incomplete data)
        if (qualityLevel === 'partial') {
            var missingParts = [];
            if (!product.images || product.images.length === 0) missingParts.push('images');
            if (!product.price || product.price === 0) missingParts.push('price');
            if (!product.body_html || product.body_html.trim().length === 0) missingParts.push('description');
            var missingText = missingParts.length > 0 ? 'Missing: ' + missingParts.join(', ') + '. ' : '';
            html += '<div class="csv-quality-warning partial">';
            html += '&#9888; ' + missingText + 'This marketplace may require login for full product details. ';
            if (product.source_url) {
                html += '<a href="' + csvEscape(product.source_url) + '" target="_blank" rel="noopener" onclick="event.stopPropagation();">Import directly from product page</a> for best results.';
            }
            html += '</div>';
        } else if (qualityLevel === 'failed') {
            html += '<div class="csv-quality-warning failed">';
            html += '&#10007; Could not extract product data from this URL. ';
            if (product.source_url) {
                html += '<a href="' + csvEscape(product.source_url) + '" target="_blank" rel="noopener" onclick="event.stopPropagation();">Open product page</a> to import directly with the Importify button.';
            }
            html += '</div>';
        }

        html += expandedHtml;
        html += '</div>';
        html += '</div>';

        return html;
    }

    function csvRenderPagination(totalItems, totalPages) {
        var $pag = $('#csv-pagination');
        $pag.empty();

        if (totalPages <= 1) return;

        var html = '';
        html += '<button id="csv-page-prev"' + (csvPage === 0 ? ' disabled' : '') + '>&#8592; Prev</button>';
        html += '<span class="csv-pagination-info">Page ' + (csvPage + 1) + ' of ' + totalPages + '</span>';
        html += '<button id="csv-page-next"' + (csvPage >= totalPages - 1 ? ' disabled' : '') + '>Next &#8594;</button>';

        $pag.html(html);
    }

    // Checkbox toggle
    $(document).on('change', '.csv-card-checkbox input[type="checkbox"]', function (e) {
        e.stopPropagation();
        var idx = parseInt($(this).attr('data-index'));
        if (csvProducts[idx]) {
            csvProducts[idx].selected = $(this).is(':checked');
            $(this).closest('.csv-product-card').toggleClass('selected', csvProducts[idx].selected);
            csvUpdateSelectedCount();
        }
    });

    // Click card to expand (accordion — only one open at a time)
    $(document).on('click', '.csv-product-card', function (e) {
        if ($(e.target).is('input[type="checkbox"]') || $(e.target).closest('.csv-card-checkbox').length) return;
        if ($(e.target).is('a') || $(e.target).closest('a').length) return;
        var $card = $(this);
        var wasExpanded = $card.hasClass('expanded');
        // Close all other cards
        $('.csv-product-card.expanded').not($card).removeClass('expanded');
        // Toggle this card
        $card.toggleClass('expanded', !wasExpanded);
    });

    // Select all / deselect all
    $('#csv-select-all').on('click', function () {
        for (var i = 0; i < csvProducts.length; i++) csvProducts[i].selected = true;
        csvRenderProducts();
    });

    $('#csv-deselect-all').on('click', function () {
        for (var i = 0; i < csvProducts.length; i++) csvProducts[i].selected = false;
        csvRenderProducts();
    });

    // Search
    var csvSearchTimer = null;
    $('#csv-product-search').on('input', function () {
        var val = $(this).val().trim();
        clearTimeout(csvSearchTimer);
        csvSearchTimer = setTimeout(function () {
            csvSearchFilter = val;
            csvPage = 0;
            csvRenderProducts();
        }, 300);
    });

    // Pagination clicks
    $(document).on('click', '#csv-page-prev', function () {
        if (csvPage > 0) { csvPage--; csvRenderProducts(); }
    });
    $(document).on('click', '#csv-page-next', function () {
        csvPage++;
        csvRenderProducts();
    });

    function csvUpdateSelectedCount() {
        var c = 0;
        for (var i = 0; i < csvProducts.length; i++) {
            if (csvProducts[i].selected) c++;
        }
        $('#csv-product-count').text(c + ' of ' + csvProducts.length + ' selected');
    }

    // Back to mapping
    $('#csv-back-to-mapping').on('click', function () {
        csvGoToStep(2);
    });

    // Proceed to import
    $('#csv-proceed-to-import').on('click', function () {
        var selected = csvProducts.filter(function (p) { return p.selected; });
        if (selected.length === 0) {
            csvShowToast('Please select at least one product to import.', 'error');
            return;
        }
        csvGoToStep(4);
        csvCheckStoreConnection();
    });

    // ══════════════════════════════════════════════════════════════════════
    //  STEP 4: Import to Store
    // ══════════════════════════════════════════════════════════════════════

    function csvCheckStoreConnection() {
        var $status = $('#csv-store-status');
        $status.removeClass('connected disconnected')
            .addClass('disconnected')
            .html('<span class="csv-spinner"></span> Connecting to your store...');

        $('#csv-start-import').prop('disabled', true);
        $('#csv-import-results').hide().empty();

        chrome.storage.sync.get(['token', 'store', 'store_platform', 'StoreUr'], function (data) {
            if (data.token && data.token.length) {
                var storeName = data.StoreUr || data.store || '';
                csvStoreUrl = storeName;
                if (storeName) {
                    $status.removeClass('disconnected').addClass('connected')
                        .html('&#10003; Connected to <b>' + csvEscape(storeName) + '</b>');
                    $('#csv-login-prompt').hide();
                    csvRenderImportSummary();
                    $('#csv-start-import').prop('disabled', false);
                } else {
                    // Try to fetch store from server
                    chrome.runtime.sendMessage({ command: 'getStore' }, function (result) {
                        if (result && result.trim()) {
                            $status.removeClass('disconnected').addClass('connected')
                                .html('&#10003; Connected to store');
                            $('#csv-login-prompt').hide();
                            csvRenderImportSummary();
                            $('#csv-start-import').prop('disabled', false);
                        } else {
                            $status.html('&#10007; Store not connected');
                            $('#csv-login-prompt').show();
                            $('#csv-import-summary').hide();
                        }
                    });
                }
            } else {
                $status.html('&#10007; Not logged in');
                $('#csv-login-prompt').show();
                $('#csv-import-summary').hide();
            }
        });
    }

    function csvRenderImportSummary() {
        var selected = csvProducts.filter(function (p) { return p.selected; });
        var totalVariants = 0;
        var totalImages = 0;
        var partialCount = 0;
        for (var i = 0; i < selected.length; i++) {
            totalVariants += selected[i].variants.length;
            totalImages += selected[i].images.length;
            if (selected[i]._quality === 'partial') partialCount++;
        }

        var html = '<div class="csv-import-summary-card">';
        html += '<h3>Import Summary</h3>';
        html += '<div class="csv-import-summary-stat"><span>Products</span><span>' + selected.length + '</span></div>';
        html += '<div class="csv-import-summary-stat"><span>Total Variants</span><span>' + totalVariants + '</span></div>';
        html += '<div class="csv-import-summary-stat"><span>Total Images</span><span>' + totalImages + '</span></div>';
        html += '</div>';

        // Warning about partial products
        if (partialCount > 0) {
            html += '<div class="csv-import-partial-warning">';
            html += '&#9888; <strong>' + partialCount + ' product' + (partialCount !== 1 ? 's have' : ' has') + ' incomplete data.</strong> ';
            html += 'Some marketplaces require login to access full product details. ';
            html += 'Products will be imported with available data — you can edit them in your store afterwards.';
            html += '</div>';
        }

        $('#csv-import-summary').html(html).show();
    }

    // Login button
    $(document).on('click', '#csv-login-btn', function () {
        chrome.tabs.create({ url: 'https://app.importify.net/dashboard/login' });
    });

    // Back to preview
    $('#csv-back-to-preview').on('click', function () {
        csvGoToStep(3);
    });

    // ══════════════════════════════════════════════════════════════════════
    //  Import to Store
    // ══════════════════════════════════════════════════════════════════════

    $('#csv-start-import').on('click', function () {
        var selected = csvProducts.filter(function (p) { return p.selected; });
        if (selected.length === 0) {
            csvShowToast('No products selected.', 'error');
            return;
        }

        var $btn = $(this);
        $btn.prop('disabled', true).html('<span class="csv-spinner"></span> Importing...');
        $('#csv-import-progress').addClass('visible');
        $('#csv-import-results').show().empty();
        $('#csv-back-to-preview').prop('disabled', true);

        csvImportResults = [];
        var completed = 0;
        var successCount = 0;
        var failCount = 0;
        var queueIndex = 0;

        function importNext() {
            if (queueIndex >= selected.length) {
                // All done
                $('#csv-progress-bar').css('width', '100%');
                $('#csv-progress-text').text('Complete!');
                setTimeout(function () {
                    csvShowSuccessScreen(successCount, failCount, csvImportResults);
                }, 600);
                return;
            }

            var product = selected[queueIndex];
            var pct = Math.round((queueIndex / selected.length) * 100);
            $('#csv-progress-bar').css('width', pct + '%');
            $('#csv-progress-text').text('Importing ' + (queueIndex + 1) + ' of ' + selected.length + '...');

            // Build product data structure matching addProduct expectations
            var productData = csvBuildProductData(product);

            var importResponded = false;
            var importTimeout = setTimeout(function () {
                if (importResponded) return;
                importResponded = true;
                csvRecordImportResult(product, false, 'Import timed out', '');
                completed++;
                failCount++;
                queueIndex++;
                setTimeout(importNext, 500);
            }, 60000);

            chrome.runtime.sendMessage({
                command: 'addProduct',
                data: productData,
                map: [],
                image_dropdown_chosed: [],
                maping_variants: {},
                link: product.source_url || 'csv-import',
                keep_images: false
            }, function (response) {
                if (importResponded) return;
                importResponded = true;
                clearTimeout(importTimeout);

                completed++;
                if (response && (response.status === 'ok' || (typeof response.id !== 'undefined' && response.id !== ''))) {
                    csvRecordImportResult(product, true, 'Imported successfully', response.handle || '');
                    successCount++;
                } else {
                    csvRecordImportResult(product, false, 'Failed to import', '');
                    failCount++;
                }

                queueIndex++;
                setTimeout(importNext, 500);
            });
        }

        importNext();
    });

    /**
     * Record and display an import result for a product
     */
    function csvRecordImportResult(product, isSuccess, message, handle) {
        var resultItem = { title: product.title, status: isSuccess ? 'success' : 'error', message: message, handle: handle || '' };
        csvImportResults.push(resultItem);
        var resultClass = isSuccess ? 'success' : 'error';
        var icon = isSuccess ? '&#10003;' : '&#10007;';
        $('#csv-import-results').append(
            '<div class="csv-import-result-item ' + resultClass + '">' +
            '<span>' + icon + '</span>' +
            '<span class="csv-import-result-title">' + csvEscape(product.title) + '</span>' +
            '<span>' + message + '</span>' +
            '</div>'
        );
        var $results = $('#csv-import-results');
        $results.scrollTop($results[0].scrollHeight);
    }

    /**
     * Build the product data object in the exact format expected by
     * background.js addProduct handler
     */
    function csvBuildProductData(product) {
        // Clone variants and apply markup if pricing was configured
        var variants = product.variants || [{
            title: 'Default Title',
            option1: 'Default Title',
            option2: null,
            option3: null,
            sku: '',
            price: 0,
            compare_at_price: null,
            weight: '',
            barcode: ''
        }];

        if (csvMarkupUsed) {
            variants = variants.map(function (v) {
                var clone = {};
                for (var k in v) { clone[k] = v[k]; }
                // Apply store price markup
                if (clone.price > 0) {
                    clone.price = csvCalcPrice(clone.price, csvMarkupTypePrice, csvMarkupValuePrice, csvMarkupCent);
                }
                // Apply compare-at price markup
                if (csvMarkupCpEnabled && clone.price > 0) {
                    var costPrice = v.price || product.price || 0;
                    if (costPrice > 0) {
                        clone.compare_at_price = csvCalcPrice(costPrice, csvMarkupTypeCp, csvMarkupValueCp, csvMarkupCent);
                    }
                }
                return clone;
            });
        }

        // Build main price from first variant
        var mainPrice = product.price || 0;
        var mainCp = product.compare_at_price || '';
        if (csvMarkupUsed && mainPrice > 0) {
            var originalCost = mainPrice;
            mainPrice = csvCalcPrice(mainPrice, csvMarkupTypePrice, csvMarkupValuePrice, csvMarkupCent);
            if (csvMarkupCpEnabled) {
                mainCp = csvCalcPrice(originalCost, csvMarkupTypeCp, csvMarkupValueCp, csvMarkupCent);
            }
        }

        // Ensure variant prices are strings matching Shopify API format
        for (var vi = 0; vi < variants.length; vi++) {
            if (variants[vi].price != null) {
                variants[vi].price = String(parseFloat(variants[vi].price).toFixed(2));
            }
            if (variants[vi].compare_at_price != null) {
                variants[vi].compare_at_price = String(parseFloat(variants[vi].compare_at_price).toFixed(2));
            }
        }

        // Build markup metadata matching the regular import format (strings from localStorage)
        var markupMeta = { markup_type_price: '1', pricePercentage: '100', fixed_price: '0', amountMarkupPrice: '0',
                           markupType_cp: '0', cp: '0', fixed_cp: '0', fixedAmountMarkupPrice: '0',
                           price_markup: '100', cent: '' };
        if (csvMarkupUsed) {
            markupMeta.markup_type_price = String(csvMarkupTypePrice);
            markupMeta.markupType_cp = csvMarkupCpEnabled ? String(csvMarkupTypeCp) : '0';
            markupMeta.cent = csvMarkupCent === 'off' ? '' : csvMarkupCent;
            if (csvMarkupTypePrice == 1) { markupMeta.pricePercentage = String(csvMarkupValuePrice); markupMeta.price_markup = String(csvMarkupValuePrice); }
            else if (csvMarkupTypePrice == 2) { markupMeta.fixed_price = String(csvMarkupValuePrice); markupMeta.price_markup = String(csvMarkupValuePrice); }
            else if (csvMarkupTypePrice == 3) { markupMeta.amountMarkupPrice = String(csvMarkupValuePrice); markupMeta.price_markup = String(csvMarkupValuePrice); }
            if (csvMarkupCpEnabled) {
                if (csvMarkupTypeCp == 1) markupMeta.cp = String(csvMarkupValueCp);
                else if (csvMarkupTypeCp == 2) markupMeta.fixed_cp = String(csvMarkupValueCp);
                else if (csvMarkupTypeCp == 3) markupMeta.fixedAmountMarkupPrice = String(csvMarkupValueCp);
            }
        }

        return {
            product: {
                title: product.title,
                body_html: product.body_html || '',
                vendor: product.vendor || '',
                product_type: product.product_type || '',
                tags: product.tags || '',
                sku: product.sku || '',
                weight: product.weight || '',
                published: product.published || 'true',
                images: product.images || [],
                variants: variants,
                options: product.options || [],
                price: mainPrice,
                compare_at_price: mainCp,
                collection: '',
                fixed_price: markupMeta.fixed_price,
                pricePercentage: markupMeta.pricePercentage,
                fixed_cp: markupMeta.fixed_cp,
                cp: markupMeta.cp,
                markup_type_price: markupMeta.markup_type_price,
                markupType_cp: markupMeta.markupType_cp,
                amountMarkupPrice: markupMeta.amountMarkupPrice,
                fixedAmountMarkupPrice: markupMeta.fixedAmountMarkupPrice,
                cent: markupMeta.cent,
                price_markup: markupMeta.price_markup,
                supplier: 'csv-import',
                shop_id: ''
            }
        };
    }

    // ══════════════════════════════════════════════════════════════════════
    //  Success Screen
    // ══════════════════════════════════════════════════════════════════════

    function csvShowSuccessScreen(successCount, failCount, results) {
        $('.csv-page').hide();
        $('#csv-step-success').show();

        var total = successCount + failCount;
        var subtitle = successCount + ' of ' + total + ' product' + (total !== 1 ? 's' : '') + ' imported successfully.';
        if (failCount > 0) {
            subtitle += ' ' + failCount + ' failed.';
        }
        $('#csv-success-subtitle').text(subtitle);

        // Show detail cards (max 20)
        var $details = $('#csv-success-details');
        $details.empty();
        var showCount = Math.min(results.length, 20);
        for (var i = 0; i < showCount; i++) {
            var r = results[i];
            var statusClass = r.status === 'success' ? 'ok' : 'fail';
            var statusText = r.status === 'success' ? 'Imported' : 'Failed';
            var icon = r.status === 'success' ? '&#10003;' : '&#10007;';

            var linkHtml = '';
            if (r.status === 'success' && r.handle && csvStoreUrl) {
                var productUrl = 'https://' + csvStoreUrl.replace(/^https?:\/\//, '') + '/products/' + r.handle;
                linkHtml = '<a href="' + productUrl + '" target="_blank" class="csv-success-product-link">View in Store &#8599;</a>';
            }

            $details.append(
                '<div class="csv-success-product">' +
                '<div class="csv-success-product-info">' +
                '<span class="csv-success-product-name">' + csvEscape(r.title) + '</span>' +
                '<span class="csv-success-product-status ' + statusClass + '">' + icon + ' ' + statusText + '</span>' +
                '</div>' +
                linkHtml +
                '</div>'
            );
        }
        if (results.length > 20) {
            $details.append('<p style="text-align:center;color:var(--csv-text-secondary);font-size:12px;margin-top:8px;">+ ' + (results.length - 20) + ' more</p>');
        }
    }

    // New import button
    $('#csv-success-new-import').on('click', function () {
        // Reset state
        csvProducts = [];
        csvImportResults = [];
        csvSearchFilter = '';
        csvPage = 0;
        csvDetectedName = null;
        csvAutoSkipped = false;
        csvMarkupUsed = false;
        csvUrlModeCancelled = false;
        csvUrlModeActive = false;
        importifyCsvParsedData = null;
        importifyCsvHeaders = null;

        $('#csv-step-success').hide();
        $('.csv-page').show();
        csvGoToStep(1);

        // Clear file input
        $('#csv-file-input').val('');
        $('#csv-detected-banner').hide().empty();
        $('#csv-import-progress').removeClass('visible');
        $('#csv-progress-bar').css('width', '0');
        $('#csv-import-results').hide().empty();
    });

    // Close button
    $('#csv-success-close').on('click', function () {
        window.close();
    });

    // ══════════════════════════════════════════════════════════════════════
    //  Utility
    // ══════════════════════════════════════════════════════════════════════

    function csvEscape(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ══════════════════════════════════════════════════════════════════════
    //  Data Quality Evaluation
    // ══════════════════════════════════════════════════════════════════════

    /**
     * Evaluate data quality of a product after URL scraping.
     * Returns 'good', 'partial', or 'failed'.
     */
    function csvEvaluateQuality(product) {
        var hasTitle = product.title && product.title.trim().length > 0;
        var hasImages = product.images && product.images.length > 0;
        var hasPrice = product.price > 0;
        if (!hasTitle) return 'failed';
        if (hasImages && hasPrice) return 'good';
        return 'partial';
    }

    // ══════════════════════════════════════════════════════════════════════
    //  URL MODE — Fetch full product data from supplier pages
    // ══════════════════════════════════════════════════════════════════════

    // Supported supplier URL patterns for URL mode
    var csvSupportedUrlPatterns = [
        'amazon.com', 'amazon.ca', 'amazon.co.uk', 'amazon.de', 'amazon.fr',
        'amazon.it', 'amazon.es', 'amazon.co.jp', 'amazon.com.au', 'amazon.in',
        'amazon.com.br', 'amazon.com.mx', 'amazon.nl', 'amazon.sg', 'amazon.ae',
        'aliexpress.com', 'aliexpress.ru', 'aliexpress.us',
        'shopee.', 'temu.com', 'shein.com', 'etsy.com',
        'dhgate.com', 'banggood.com', 'wish.com',
        'walmart.com', 'walmart.ca', 'wayfair.com',
        'alibaba.com', '1688.com', 'cjdropshipping.com',
        'lazada.', 'taobao.com', 'macys.com', 'nordstrom.com',
        'costco.com', 'kohls.com', 'overstock.com'
    ];

    function csvIsSupportedUrl(url) {
        if (!url) return false;
        url = url.toLowerCase();
        for (var i = 0; i < csvSupportedUrlPatterns.length; i++) {
            if (url.indexOf(csvSupportedUrlPatterns[i]) > -1) return true;
        }
        return false;
    }

    // ── Analysis action button handlers (delegated — buttons are dynamic) ──

    // "Fetch Full Data from URLs" → show pricing panel
    $(document).on('click', '#csv-use-url-mode', function () {
        csvShowPricing();
    });

    // "Use CSV Data Only" / "Continue to Preview" → show preview directly
    $(document).on('click', '#csv-skip-url-mode', function () {
        csvShowPreview();
    });

    // ── Pricing panel handlers ───────────────────────────────────────────

    // Back from pricing → analysis
    $('#csv-pricing-back').on('click', function () {
        csvShowAnalysis();
    });

    // Fetch select: select all / deselect all / individual change
    $('#csv-fetch-select-all').on('click', function () {
        $('#csv-fetch-select-list .csv-fetch-item-cb').prop('checked', true);
        csvUpdateFetchSelectCount();
    });
    $('#csv-fetch-deselect-all').on('click', function () {
        $('#csv-fetch-select-list .csv-fetch-item-cb').prop('checked', false);
        csvUpdateFetchSelectCount();
    });
    $(document).on('change', '.csv-fetch-item-cb', function () {
        csvUpdateFetchSelectCount();
    });

    // Start Fetching → save pricing state, start scraping
    $('#csv-start-fetching').on('click', function () {
        csvMarkupUsed = true;
        csvMarkupTypePrice = parseInt($('#csv-markupType-price').val()) || 1;
        csvMarkupValuePrice = parseFloat($('#csv-markup-price-input').val()) || 0;
        csvMarkupTypeCp = parseInt($('#csv-markupType-cp').val()) || 1;
        csvMarkupValueCp = parseFloat($('#csv-markup-cp-input').val()) || 0;
        csvMarkupCpEnabled = $('#csv-compare-price-enabled').prop('checked');
        csvMarkupCent = $('#csv-price-cent').val() || 'off';
        csvStartUrlScraping();
    });

    // Pricing input changes → update previews
    $('#csv-markupType-price, #csv-markup-price-input, #csv-markupType-cp, #csv-markup-cp-input, #csv-price-cent').on('change keyup', function () {
        csvUpdatePricingPreviews();
    });

    // Compare-at toggle
    $('#csv-compare-price-enabled').on('change', function () {
        var enabled = $(this).prop('checked');
        if (!enabled) {
            $('#csv-compare-price-controls').css('opacity', '0.4').find('select, input').prop('disabled', true);
            $('#csv-cp-formula-preview').text('');
        } else {
            $('#csv-compare-price-controls').css('opacity', '1').find('select, input').prop('disabled', false);
            csvUpdatePricingPreviews();
        }
    });

    // Markup type change → update suffix
    $('#csv-markupType-price').on('change', function () {
        $('#csv-price-suffix').text($(this).val() == 3 ? '$' : '%');
    });
    $('#csv-markupType-cp').on('change', function () {
        $('#csv-cp-suffix').text($(this).val() == 3 ? '$' : '%');
    });

    // ── Back from preview → analysis ─────────────────────────────────────
    $('#csv-back-to-analysis').on('click', function () {
        csvShowAnalysis();
    });

    // Cancel URL scraping
    $('#csv-url-cancel').on('click', function () {
        csvUrlModeCancelled = true;
    });

    /**
     * Start URL mode scraping — open each product URL, scrape data, update products
     */
    function csvStartUrlScraping() {
        csvUrlModeCancelled = false;
        csvUrlModeActive = true;

        csvShowProgress();
        $('#csv-url-progress-log').empty();

        // Only fetch products selected in the fetch selection list
        var selectedIdxSet = {};
        $('#csv-fetch-select-list .csv-fetch-item-cb:checked').each(function () {
            selectedIdxSet[$(this).data('idx')] = true;
        });

        // Deselect products not picked for fetching
        for (var si = 0; si < csvProducts.length; si++) {
            csvProducts[si].selected = !!selectedIdxSet[si];
        }

        var productsWithUrls = [];
        for (var i = 0; i < csvProducts.length; i++) {
            if (csvProducts[i].source_url && csvIsSupportedUrl(csvProducts[i].source_url) && selectedIdxSet[i]) {
                productsWithUrls.push(i);
            }
        }

        var queueIndex = 0;
        var scraped = 0;
        var failed = 0;

        function scrapeNext() {
            if (csvUrlModeCancelled || queueIndex >= productsWithUrls.length) {
                csvFinishUrlScraping(scraped, failed);
                return;
            }

            var idx = productsWithUrls[queueIndex];
            var product = csvProducts[idx];
            var pct = Math.round((queueIndex / productsWithUrls.length) * 100);
            $('#csv-url-progress-bar').css('width', pct + '%');
            $('#csv-url-progress-pct').text(pct + '%');
            $('#csv-url-progress-text').text('Fetching ' + (queueIndex + 1) + ' of ' + productsWithUrls.length + ': ' + csvEscape(product.title));

            // Add pending log entry
            var logId = 'csv-url-log-' + idx;
            $('#csv-url-progress-log').append(
                '<div class="csv-url-log-item pending" id="' + logId + '">' +
                '<span class="csv-spinner"></span>' +
                '<span class="csv-url-log-title">' + csvEscape(product.title) + '</span>' +
                '</div>'
            );

            // Scroll log to bottom
            var $log = $('#csv-url-progress-log');
            $log.scrollTop($log[0].scrollHeight);

            chrome.runtime.sendMessage({
                command: 'csv_scrape_url',
                url: product.source_url
            }, function (response) {
                if (response && response.success && response.data) {
                    // Merge scraped data into the product
                    var d = response.data;
                    if (d.title) csvProducts[idx].title = d.title;
                    if (d.body_html) csvProducts[idx].body_html = d.body_html;
                    if (d.images && d.images.length > 0) csvProducts[idx].images = d.images;
                    if (d.price > 0) {
                        csvProducts[idx].price = d.price;
                    }
                    // Always replace variants when scraper returns them — even a single
                    // variant carries the correct option1/option2 values that must match the
                    // scraped options.  The old "> 1" guard left CSV's "Default Title" variant
                    // in place while options were replaced, creating a mismatch that caused the
                    // backend to rebuild variants without prices.
                    if (d.variants && d.variants.length > 0) {
                        csvProducts[idx].variants = d.variants;
                    }
                    if (d.options && d.options.length > 0) csvProducts[idx].options = d.options;
                    // Ensure all variant prices are set (use scraped price, then product price as fallback)
                    var fallbackPrice = csvProducts[idx].price || 0;
                    if (fallbackPrice > 0 && csvProducts[idx].variants && csvProducts[idx].variants.length) {
                        for (var vi = 0; vi < csvProducts[idx].variants.length; vi++) {
                            if (!csvProducts[idx].variants[vi].price || csvProducts[idx].variants[vi].price === 0) {
                                csvProducts[idx].variants[vi].price = fallbackPrice;
                            }
                        }
                    }
                    if (d.vendor) csvProducts[idx].vendor = d.vendor;
                    if (d.sku) csvProducts[idx].sku = d.sku;
                    if (d.product_type) csvProducts[idx].product_type = d.product_type;
                    if (d.tags) csvProducts[idx].tags = d.tags;
                    if (d.weight) csvProducts[idx].weight = d.weight;

                    csvProducts[idx]._urlScraped = true;
                    scraped++;

                    // Quality-aware log entry
                    var scrapeQuality = csvEvaluateQuality(csvProducts[idx]);
                    csvProducts[idx]._quality = scrapeQuality;
                    var logClass = scrapeQuality === 'good' ? 'success' : 'partial';
                    var logIcon = scrapeQuality === 'good' ? '&#10003;' : '&#9888;';
                    $('#' + logId).removeClass('pending').addClass(logClass)
                        .html(logIcon + ' <span class="csv-url-log-title">' + csvEscape(csvProducts[idx].title) + '</span><span style="margin-left:auto;white-space:nowrap;">' + (d.images ? d.images.length : 0) + ' images, ' + (d.variants ? d.variants.length : 0) + ' variants</span>');
                } else {
                    csvProducts[idx]._urlScrapeFailed = true;
                    csvProducts[idx]._quality = csvEvaluateQuality(csvProducts[idx]);
                    failed++;
                    var errMsg = (response && response.message) ? response.message : 'No data found';
                    $('#' + logId).removeClass('pending').addClass('error')
                        .html('&#10007; <span class="csv-url-log-title">' + csvEscape(product.title) + '</span><span style="margin-left:auto;white-space:nowrap;">' + errMsg + '</span>');
                }

                queueIndex++;
                // Short delay between requests
                setTimeout(scrapeNext, 300);
            });
        }

        if (productsWithUrls.length === 0) {
            csvShowToast('No supported supplier URLs found.', 'error');
            csvFinishUrlScraping(0, 0);
            return;
        }

        scrapeNext();
    }

    function csvFinishUrlScraping(scraped, failed) {
        csvUrlModeActive = false;

        // Evaluate quality for all URL-scraped products and auto-deselect failures
        for (var qi = 0; qi < csvProducts.length; qi++) {
            if (csvProducts[qi]._urlScraped || csvProducts[qi]._urlScrapeFailed) {
                if (!csvProducts[qi]._quality) {
                    csvProducts[qi]._quality = csvEvaluateQuality(csvProducts[qi]);
                }
                // Auto-deselect failed products (no title at all)
                if (csvProducts[qi]._quality === 'failed') {
                    csvProducts[qi].selected = false;
                }
            }
        }

        // Update progress bar to 100%
        $('#csv-url-progress-bar').css('width', '100%');
        $('#csv-url-progress-pct').text('Done');
        $('#csv-url-progress-text').text(
            'Finished: ' + scraped + ' enriched' + (failed > 0 ? ', ' + failed + ' skipped' : '')
        );

        // After a short delay, show the product preview
        setTimeout(function () {
            csvShowPreview();

            // Show comparison banner above products
            if (!$('#csv-compare-banner').length) {
                var compareBanner = '<div id="csv-compare-banner" class="csv-compare-banner">';
                compareBanner += '&#128269; <strong>Verify before importing</strong> &mdash; ';
                compareBanner += 'Click each product to review its data. Compare with the product page &mdash; if data is missing or different, it\'s better to import directly from the supplier.';
                compareBanner += '</div>';
                $('#csv-products-container').before(compareBanner);
            }

            if (scraped > 0) {
                csvShowToast(scraped + ' product' + (scraped !== 1 ? 's' : '') + ' enriched with full data.', 'success');
            } else if (!csvUrlModeCancelled) {
                csvShowToast('Could not fetch data from any URLs. Using CSV data instead.', 'error');
            }
        }, 1000);
    }

})();
