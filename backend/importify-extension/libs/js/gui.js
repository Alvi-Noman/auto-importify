function init_gui(store_plan = -1){

    // Apply saved theme to the GUI
    chrome.storage.sync.get(['importifyTheme'], function(result) {
        var theme = result.importifyTheme || 'dark';
        document.documentElement.setAttribute('data-importify-theme', theme);
    });

    initializeButtons();
    if(store_plan > -1 && store_plan < 1)
    {
        $("#source_currency").addClass("limited_options");
        $("#currency_conversion_toggle").addClass("limited_options");
    }

    // --- AI Wizard: always show button ---
    var wizBtn = document.getElementById('importify-wizard-launch-btn');
    if (wizBtn) wizBtn.style.display = 'inline-flex';

    // Initialize the Currency dropdown with multipleSelect plugin
    // (must run after GUI HTML is in the DOM)
    if ($.fn.multipleSelect && $('#source_currency').length) {
        $('#source_currency').multipleSelect({
            single: true,
            filter: true,
            placeholder: 'USD ($) - US Dollar',
            maxHeight: 280,
            selectAll: false
        });
    }

    // Initialize currency conversion (load saved state + bind event handlers)
    if (typeof initCurrencyConversion === 'function') {
        initCurrencyConversion();
    }

    // --- Load Cost Currency Behavior setting ---
    var savedCostBehavior = localStorage.getItem('importify_cost_currency_behavior') || 'multiply';
    $('#cost_currency_behavior').val(savedCostBehavior);
    $('.cost-behavior-toggle .cost-behavior-pill').removeClass('selected');
    $('.cost-behavior-toggle .cost-behavior-pill[data-value="' + savedCostBehavior + '"]').addClass('selected');

    // --- Load AI Optimizer Settings ---
    const savedAiAction = localStorage.getItem('importifyAiAction');
    const savedAiGenerateFaq = localStorage.getItem('importifyAiGenerateFaq');
    const savedAiGenerateGuarantee = localStorage.getItem('importifyAiGenerateGuarantee');
    const savedFaqTopics = localStorage.getItem('importifyAiFaqTopics');
    const savedPolicyComponents = localStorage.getItem('importifyAiPolicyComponents');
    const savedRefundPeriod = localStorage.getItem('importifyAiRefundPeriod');
    const savedRefundTimeline = localStorage.getItem('importifyAiRefundTimeline');
    const savedShippingTime = localStorage.getItem('importifyAiShippingTime');
    const savedGuaranteeType = localStorage.getItem('importifyAiGuaranteeType');

    if (savedAiAction) {
        $(`input[name="ai_action"][value="${savedAiAction}"]`).prop('checked', true);
    }

    // Load shared AI settings and sync language to inline translate dropdown
    if (window.ImportifyAISettings) {
        ImportifyAISettings.load(function(data) {
            if (data.outputLanguage) {
                $('#ai-translate-language-select').val(data.outputLanguage);
            }
        });
    }
    // Load FAQ and Guarantee settings
    if (savedAiGenerateFaq === 'true') {
        $('#ai-generate-faq').prop('checked', true);
        // Show FAQ settings if checkbox is checked
        $('#faq-settings').show();
    }
    if (savedAiGenerateGuarantee === 'true') {
        $('#ai-generate-guarantee').prop('checked', true);
        // Show Guarantee settings if checkbox is checked
        $('#guarantee-settings').show();
    }
    
    // Load FAQ Topics
    if (savedFaqTopics) {
        try {
            const faqTopics = JSON.parse(savedFaqTopics);
            // First, uncheck all boxes
            $('input[name="faq-topics"]').prop('checked', false);
            // Then check only those saved in localStorage
            faqTopics.forEach(topic => {
                $(`input[name="faq-topics"][value="${topic}"]`).prop('checked', true);
            });
        } catch (e) {
        }
    }
    
    // Load Policy Components
    if (savedPolicyComponents) {
        try {
            const policyComponents = JSON.parse(savedPolicyComponents);
            // First, uncheck all boxes
            $('input[name="policy-components"]').prop('checked', false);
            // Then check only those saved in localStorage
            policyComponents.forEach(component => {
                $(`input[name="policy-components"][value="${component}"]`).prop('checked', true);
            });
        } catch (e) {
        }
    }
    
    // Load custom field values
    if (savedRefundPeriod) {
        $('#refund-policy-period').val(savedRefundPeriod.includes('Custom') ? 'Custom' : savedRefundPeriod);
        if (savedRefundPeriod.includes('Custom:')) {
            const customValue = savedRefundPeriod.split('Custom:')[1];
            $('#refund-policy-period-custom').val(customValue);
            $('#refund-policy-period-custom-container').show();
        }
    }
    
    if (savedRefundTimeline) {
        $('#refund-processing-timeline').val(savedRefundTimeline.includes('Custom') ? 'Custom' : savedRefundTimeline);
        if (savedRefundTimeline.includes('Custom:')) {
            const customValue = savedRefundTimeline.split('Custom:')[1];
            $('#refund-processing-timeline-custom').val(customValue);
            $('#refund-processing-timeline-custom-container').show();
        }
    }
    
    if (savedShippingTime) {
        $('#shipping-time').val(savedShippingTime.includes('Custom') ? 'Custom' : savedShippingTime);
        if (savedShippingTime.includes('Custom:')) {
            const customValue = savedShippingTime.split('Custom:')[1];
            $('#shipping-time-custom').val(customValue);
            $('#shipping-time-custom-container').show();
        }
    }
    
    if (savedGuaranteeType) {
        $('#guarantee-type').val(savedGuaranteeType);
    }

    // --- Handle Custom Fields in AI Trust Section Dropdowns ---
    function toggleCustomFieldDisplay(selectId, customContainerId) {
        const selectElement = document.getElementById(selectId);
        const customContainer = document.getElementById(customContainerId);
        
        if (selectElement && customContainer) {
            // Check initial state
            if (selectElement.value === 'Custom') {
                customContainer.style.display = 'block';
            } else {
                customContainer.style.display = 'none';
            }
            
            // Add change event listener
            selectElement.addEventListener('change', function() {
                if (this.value === 'Custom') {
                    customContainer.style.display = 'block';
                    
                    // If there's a custom input, focus it for immediate typing
                    const customInput = document.getElementById(`${selectId}-custom`);
                    if (customInput) {
                        setTimeout(() => customInput.focus(), 50);
                        
                        // Also ensure the custom input has a change event listener
                        if (!customInput.hasAttribute('data-change-handler-attached')) {
                            customInput.addEventListener('input', function() {
                                // Trigger a custom event that can be listened for elsewhere
                                const event = new CustomEvent('custom-value-change', {
                                    bubbles: true,
                                    detail: { value: this.value, sourceId: selectId }
                                });
                                selectElement.dispatchEvent(event);
                            });
                            customInput.setAttribute('data-change-handler-attached', 'true');
                        }
                    }
                } else {
                    customContainer.style.display = 'none';
                }
            });
        }
    }
    
    // Initialize custom fields toggle for each dropdown
    toggleCustomFieldDisplay('refund-policy-period', 'refund-policy-period-custom-container');
    toggleCustomFieldDisplay('refund-processing-timeline', 'refund-processing-timeline-custom-container');
    toggleCustomFieldDisplay('shipping-time', 'shipping-time-custom-container');
    
    // Update the getValue functions to use custom field when selected
    const originalSafeGetSelectValue = window.safeGetSelectValue || function() {};
    
    window.safeGetSelectValue = function(id, defaultValue = '') {
        const selectElement = document.getElementById(id);
        if (!selectElement) return defaultValue;
        
        // If Custom is selected and we have a custom input, use its value
        if (selectElement.value === 'Custom') {
            const customInput = document.getElementById(`${id}-custom`);
            if (customInput && customInput.value) {
                return customInput.value;
            }
        }
        
        return selectElement.value || defaultValue;
    };

    // Function to toggle inline language dropdown visibility based on selected action
    function toggleAiFieldsVisibility(selectedAction) {
        if (selectedAction === 'translate') {
            $('#ai-translate-language-inline').show();
            $('#ai-improve-language-inline').hide();
        } else if (selectedAction === 'optimize') {
            $('#ai-translate-language-inline').hide();
            $('#ai-improve-language-inline').show();
        } else {
            $('#ai-translate-language-inline').hide();
            $('#ai-improve-language-inline').hide();
        }
    }

    // Set initial visibility based on loaded action
    toggleAiFieldsVisibility(savedAiAction || $('input[name="ai_action"]:checked').val());

    // --- Save AI Optimizer Settings to localStorage on Change ---
    $('input[name="ai_action"]').on('change', function() {
        const selectedValue = $(this).val();
        localStorage.setItem('importifyAiAction', selectedValue);
        // Update visibility when action changes
        toggleAiFieldsVisibility(selectedValue);
    });
    
    // --- Handle card-style selection for AI action types ---
    $('.ai-action-card').on('click', function() {
        // Remove selected class from all cards
        $('.ai-action-card').removeClass('ai-action-selected');
        $('.ai-action-card').css({
            'background-color': '#242442',
            'border-color': '#3a3a52',
            'box-shadow': '0 1px 2px rgba(0,0,0,0.05)'
        });
        $('.ai-action-card svg.check-icon').css('opacity', '0');

        // Add selected class to clicked card
        $(this).addClass('ai-action-selected');
        $(this).css({
            'background-color': 'rgba(255, 140, 66, 0.05)',
            'border-color': '#FF8C42',
            'box-shadow': '0 0 0 4px rgba(255, 140, 66, 0.1)'
        });
        $(this).find('svg.check-icon').css('opacity', '1');
        
        // Check the hidden radio button
        const radio = $(this).find('input[type="radio"]');
        radio.prop('checked', true);
        
        // Trigger the change event manually
        radio.trigger('change');
        
        // Get the action value and update visibility
        const selectedAction = $(this).data('action');
        toggleAiFieldsVisibility(selectedAction);
        localStorage.setItem('importifyAiAction', selectedAction);
    });
    
    // Initialize the cards based on the saved action
    const initCardSelection = function() {
        const savedAction = localStorage.getItem('importifyAiAction') || 'optimize';
        $(`.ai-action-card[data-action="${savedAction}"]`).click();
    };
    
    // Call after initial load
    initCardSelection();
    
    // --- Sync translate language dropdown → shared settings storage ---
    $('#ai-translate-language-select').on('change', function() {
        var lang = $(this).val();
        if (window.ImportifyAISettings) {
            ImportifyAISettings.load(function(data) {
                data.outputLanguage = lang;
                ImportifyAISettings.save(data);
            });
        }
    });

    // --- Personalize button opens shared popup ---
    $(document).on('click', '#ai-personalize-btn', function() {
        if (window.ImportifyAISettings) {
            ImportifyAISettings.openPopup({
                showLanguage: true,
                onClose: function() {
                    // Sync language back to inline translate dropdown
                    ImportifyAISettings.load(function(data) {
                        if (data.outputLanguage) {
                            $('#ai-translate-language-select').val(data.outputLanguage);
                        }
                    });
                }
            });
        }
    });

    // --- AI Sub-Tab Switching (Improve/Translate | FAQ & Trust) ---
    $(document).on('click', '.ai-sub-tab', function() {
        var targetTab = $(this).data('ai-tab');

        // Update tab button styles
        $('.ai-sub-tab').css({ 'border-bottom-color': 'transparent', 'color': '#9ca3af', 'font-weight': '700' }).removeClass('ai-sub-tab-active');
        $(this).css({ 'border-bottom-color': '#FF8C42', 'color': '#ffffff', 'font-weight': '700' }).addClass('ai-sub-tab-active');

        // Show/hide tab content
        $('.ai-tab-content').hide();
        $('#ai-tab-' + targetTab).show();
    });

    // --- Two-way title sync between Product tab (#nameAll) and Description tab (#descTabTitle) ---
    var _importifySyncingTitle = false;

    // Sync: Product tab → Description tab
    $(document).on('input', '#nameAll', function() {
        if (_importifySyncingTitle) return;
        _importifySyncingTitle = true;
        $('#descTabTitle').val($(this).val());
        _importifySyncingTitle = false;
    });

    // Sync: Description tab → Product tab
    $(document).on('input', '#descTabTitle', function() {
        if (_importifySyncingTitle) return;
        _importifySyncingTitle = true;
        $('#nameAll').val($(this).val());
        _importifySyncingTitle = false;
    });

    // Initialize Description tab title from Product tab value when switching to Description tab
    $(document).on('click', '#description_tab_button', function() {
        var currentTitle = $('#nameAll').val();
        if (currentTitle !== undefined) {
            $('#descTabTitle').val(currentTitle);
        }
    });

    // Also sync on initial load (after product data is populated)
    setTimeout(function() {
        var initialTitle = $('#nameAll').val();
        if (initialTitle) {
            $('#descTabTitle').val(initialTitle);
        }
    }, 500);

    $("#importifyContainer .accordion-custom-tab").on('click', function()
    {
        var isOverrideOn = $('#shadow #override_check').is(':checked') || $('#shadow #override_check_tabbar').is(':checked');
        var buttonText = isOverrideOn ? 'Override' : 'Add to your Store';
        var button_html = '<button class="btn1 importify-button-design" id="addBtnSec">' + buttonText + '</button>';
        var tabId = $(this).attr('data-actab-id');

        if ($(this).attr('data-tab') && $(this).attr('data-tab') == "product")
        {
            $("#leftButtonImportify").html(button_html);
            $("#leftButtonImportify").removeClass("hide");
            $("#addType").addClass("hide");
            $("#bottomButtonImportify").html('');
            $(".override_label_tabbar").show();
        }
        else if (tabId === '3')
        {
            // Images tab — ensure main image is promoted
            var imgContainer = document.querySelector('#importifyContainer #importify_images');
            if (imgContainer) ensureMainImage(imgContainer);
        }
        else if (tabId === '5')
        {
            // Settings tab — hide both button locations
            $("#leftButtonImportify").html('');
            $("#leftButtonImportify").addClass("hide");
            $("#addType").addClass("hide");
            $("#bottomButtonImportify").html('');
            $(".override_label_tabbar").hide();
        }
        else
        {
            $("#leftButtonImportify").html('');
            $("#leftButtonImportify").addClass("hide");
            $("#addType").removeClass("hide");
            $("#bottomButtonImportify").html(button_html);
            $(".override_label_tabbar").hide();
        }
    });

    $('#importifyContainer .right-section-closed-collapse .section-title-expandable').on('click', function()
    {
        var parent = $(this).closest('.right-section-closed-collapse');

        if (parent.find('span.icon i').hasClass("fas-plus"))
        {
            parent.removeClass("closed");
            parent.find('span.icon i').attr('class', 'fas fas-minus');
            parent.find('span.icon i').html("-");
        }
        else
        {
            parent.addClass("closed");
            parent.find('span.icon i').attr('class', 'fas fas-plus');
            parent.find('span.icon i').html("+");
        }
    });

    // SEO meta description character counter
    $('#importifyContainer #gui-meta-description').on('input', function() {
        var len = ($(this).val() || '').length;
        $('#importifyContainer #gui-meta-desc-count').text(len);
    });

    $("#importifyContainer .active-product-toggle span").on('click', function()
    {
        var value = $(this).attr('data-value');
        $("#importifyContainer .active-product-toggle span").removeClass("selected");
        $("#publishedChkBox").val(value);
        $(this).addClass("selected");
    });

    // --- Cost Currency Behavior Toggle ---
    $('body').on('click', '.cost-behavior-toggle .cost-behavior-pill', function() {
        var value = $(this).attr('data-value');
        $('.cost-behavior-toggle .cost-behavior-pill').removeClass('selected');
        $(this).addClass('selected');
        $('#cost_currency_behavior').val(value);
        localStorage.setItem('importify_cost_currency_behavior', value);

        // Update example text
        updateCostBehaviorExample();

        // Re-apply currency conversion based on new setting
        if (typeof updateCurrencyConversionUI === 'function') {
            updateCurrencyConversionUI();
        }
    });

    // --- Image Selection Handlers (powered by ImportifyImageManager) ---

    // Hover effect on non-main images
    $('body').on('mouseover', '#importifyContainer .video-selection', function () {
        $('#importifyContainer .video-selection').removeClass("hovered");
        $(this).addClass("hovered");
    });

    // Click the select button on a non-main image to toggle checked state
    $('body').on('click', '#importifyContainer .video-selection .select-image-button', function () {
        var $card = $(this).closest('.video-selection');
        $card.removeClass("hovered");

        // Video cards: trigger checkbox click so setVideoClick() handler runs
        // (prop() alone doesn't fire the click event that setVideoClick() listens for)
        if ($card.closest('#videos').length > 0) {
            $card.find('input[type="checkbox"]').trigger('click');
            // Update selected class based on new checkbox state
            if ($card.find('input[type="checkbox"]').prop('checked')) {
                $card.addClass("selected");
            } else {
                $card.removeClass("selected");
            }
            return;
        }

        var isSelected = $card.hasClass("selected");

        if (isSelected) {
            $card.removeClass("selected");
            $card.find('input[type="checkbox"]').prop('checked', false);
        } else {
            $card.addClass("selected");
            $card.find('input[type="checkbox"]').prop('checked', true);
        }

        // Update data model
        if (window.ImportifyImageManager && ImportifyImageManager._images.length > 0) {
            var idx = $card.attr('data-img-index');
            if (typeof idx === 'undefined' || idx === null) {
                // Fallback: parse numeric class
                var classes = ($card.attr('class') || '').split(/\s+/);
                for (var c = 0; c < classes.length; c++) {
                    if (/^\d+$/.test(classes[c])) { idx = classes[c]; break; }
                }
            }
            if (typeof idx !== 'undefined' && idx !== null) {
                ImportifyImageManager.setChecked(parseInt(idx, 10), !isSelected);
            }
        }
    });

    // Select All / Deselect All checkbox
    $('body').on("click", "#importifyContainer #select_all_images", function () {
        var checked = $(this).prop('checked');

        $("#importifyContainer #importify_images .video-selection").each(function () {
            if (checked) {
                $(this).addClass("selected");
                $(this).find('input[type="checkbox"]').prop('checked', true);
            } else {
                $(this).removeClass("selected");
                $(this).find('input[type="checkbox"]').prop('checked', false);
            }
        });

        // Update data model
        if (window.ImportifyImageManager && ImportifyImageManager._images.length > 0) {
            ImportifyImageManager.setAllChecked(checked);
        }
    });

    // Promotes the first visible .flexes to .main-image if none exists.
    // Called by MutationObserver AND directly after images are already in the DOM.
    function ensureMainImage(container) {
        var $container = $(container);

        // Apply .selected class to checked images
        $container.find('input:checked').each(function() {
            $(this).closest('.video-selection').addClass("selected");
        });

        // Main-image fallback: if no .main-image exists, promote first .flexes
        var allImages = $container.find(".flexes").not(".hide");
        if (allImages.length > 0 && $container.find(".main-image").length === 0) {
            var firstImage = allImages.eq(0);
            firstImage.addClass("main-image").removeClass("video-selection");
            firstImage.find('.image-hover').remove();
            firstImage.find("input").css("display", "none");

            if (firstImage.text().indexOf("Click to change") === -1) {
                firstImage.append('<span class="click-main-image-text">Click to change the main image</span>');
            }

            var mainImgSrc = firstImage.find("img").attr("src");
            if (mainImgSrc && !$("#shadow .mainImg img").attr("src")) {
                $("#shadow .mainImg img").attr("src", mainImgSrc);
                $("#main_image_path").val(mainImgSrc);
            }
        }
    }

    // MutationObserver — fires when images are added to #importify_images.
    // Also runs an immediate check for images already in the DOM.
    function initImagesObserver() {
        var container = document.querySelector('#importifyContainer #importify_images');
        if (!container) return false; // return false so caller can retry

        var observer = new MutationObserver(function(mutations) {
            var hasNewNodes = false;
            for (var m = 0; m < mutations.length; m++) {
                if (mutations[m].addedNodes.length > 0) {
                    hasNewNodes = true;
                    break;
                }
            }
            if (!hasNewNodes) return;
            ensureMainImage(container);
        });

        observer.observe(container, { childList: true });

        // Immediately check for images already in the DOM (handles cases where
        // images were appended before the observer was set up)
        ensureMainImage(container);

        return true; // success
    }

    // Try to initialize immediately; if container isn't ready yet, retry a few times
    if (!initImagesObserver()) {
        var _retries = 0;
        var _retryInterval = setInterval(function() {
            _retries++;
            if (initImagesObserver() || _retries >= 20) {
                clearInterval(_retryInterval);
            }
        }, 150);
    }

    // it only does '%s', and return '' when arguments are undefined
    var sprintf = function (str) {
        var args = arguments,
            flag = true,
            i = 1;

        str = str.replace(/%s/g, function () {
            var arg = args[i++];

            if (typeof arg === 'undefined') {
                flag = false;
                return '';
            }
            return arg;
        });
        return flag ? str : '';
    };

    var removeDiacritics = function (str) {
        var defaultDiacriticsRemovalMap = [
            {'base':'A', 'letters':/[\u0041\u24B6\uFF21\u00C0\u00C1\u00C2\u1EA6\u1EA4\u1EAA\u1EA8\u00C3\u0100\u0102\u1EB0\u1EAE\u1EB4\u1EB2\u0226\u01E0\u00C4\u01DE\u1EA2\u00C5\u01FA\u01CD\u0200\u0202\u1EA0\u1EAC\u1EB6\u1E00\u0104\u023A\u2C6F]/g},
            {'base':'AA','letters':/[\uA732]/g},
            {'base':'AE','letters':/[\u00C6\u01FC\u01E2]/g},
            {'base':'AO','letters':/[\uA734]/g},
            {'base':'AU','letters':/[\uA736]/g},
            {'base':'AV','letters':/[\uA738\uA73A]/g},
            {'base':'AY','letters':/[\uA73C]/g},
            {'base':'B', 'letters':/[\u0042\u24B7\uFF22\u1E02\u1E04\u1E06\u0243\u0182\u0181]/g},
            {'base':'C', 'letters':/[\u0043\u24B8\uFF23\u0106\u0108\u010A\u010C\u00C7\u1E08\u0187\u023B\uA73E]/g},
            {'base':'D', 'letters':/[\u0044\u24B9\uFF24\u1E0A\u010E\u1E0C\u1E10\u1E12\u1E0E\u0110\u018B\u018A\u0189\uA779]/g},
            {'base':'DZ','letters':/[\u01F1\u01C4]/g},
            {'base':'Dz','letters':/[\u01F2\u01C5]/g},
            {'base':'E', 'letters':/[\u0045\u24BA\uFF25\u00C8\u00C9\u00CA\u1EC0\u1EBE\u1EC4\u1EC2\u1EBC\u0112\u1E14\u1E16\u0114\u0116\u00CB\u1EBA\u011A\u0204\u0206\u1EB8\u1EC6\u0228\u1E1C\u0118\u1E18\u1E1A\u0190\u018E]/g},
            {'base':'F', 'letters':/[\u0046\u24BB\uFF26\u1E1F\u0192\uA77B]/g},
            {'base':'G', 'letters':/[\u0047\u24BC\uFF27\u01F4\u011C\u1E20\u011E\u0120\u01E6\u0122\u01E4\u0193\uA7A0\uA77D\uA77E]/g},
            {'base':'H', 'letters':/[\u0048\u24BD\uFF28\u0124\u1E22\u1E26\u021E\u1E24\u1E28\u1E2A\u0126\u2C67\u2C75\uA78D]/g},
            {'base':'I', 'letters':/[\u0049\u24BE\uFF29\u00CC\u00CD\u00CE\u0128\u012A\u012C\u0130\u00CF\u1E2E\u1EC8\u01CF\u0208\u020A\u1ECA\u012E\u1E2C\u0197]/g},
            {'base':'J', 'letters':/[\u004A\u24BF\uFF2A\u0134\u0248]/g},
            {'base':'K', 'letters':/[\u004B\u24C0\uFF2B\u1E30\u01E8\u1E32\u0136\u1E34\u0198\u2C69\uA740\uA742\uA744\uA7A2]/g},
            {'base':'L', 'letters':/[\u004C\u24C1\uFF2C\u013F\u0139\u013D\u1E36\u1E38\u013B\u1E3C\u1E3A\u0141\u023D\u2C62\u2C60\uA748\uA746\uA780]/g},
            {'base':'LJ','letters':/[\u01C7]/g},
            {'base':'Lj','letters':/[\u01C8]/g},
            {'base':'M', 'letters':/[\u004D\u24C2\uFF2D\u1E3E\u1E40\u1E42\u2C6E\u019C]/g},
            {'base':'N', 'letters':/[\u004E\u24C3\uFF2E\u01F8\u0143\u00D1\u1E45\u0147\u1E46\u0145\u1E4A\u1E48\u0220\u019D\uA790\uA7A4]/g},
            {'base':'NJ','letters':/[\u01CA]/g},
            {'base':'Nj','letters':/[\u01CB]/g},
            {'base':'O', 'letters':/[\u004F\u24C4\uFF2F\u00D2\u00D3\u00D4\u1ED2\u1ED0\u1ED6\u1ED4\u00D5\u1E4C\u022C\u1E4E\u014C\u1E50\u1E52\u014E\u022E\u0230\u00D6\u022A\u1ECE\u0150\u01D1\u020C\u020E\u01A0\u1EDC\u1EDA\u1EE0\u1EDE\u1EE2\u1ECC\u1ED8\u01EA\u01EC\u00D8\u01FE\u0186\u019F\uA74A\uA74C]/g},
            {'base':'OI','letters':/[\u01A2]/g},
            {'base':'OO','letters':/[\uA74E]/g},
            {'base':'OU','letters':/[\u0222]/g},
            {'base':'P', 'letters':/[\u0050\u24C5\uFF30\u1E54\u1E56\u01A4\u2C63\uA750\uA752\uA754]/g},
            {'base':'Q', 'letters':/[\u0051\u24C6\uFF31\uA756\uA758\u024A]/g},
            {'base':'R', 'letters':/[\u0052\u24C7\uFF32\u0154\u1E58\u0158\u0210\u0212\u1E5A\u1E5C\u0156\u1E5E\u024C\u2C64\uA75A\uA7A6\uA782]/g},
            {'base':'S', 'letters':/[\u0053\u24C8\uFF33\u1E9E\u015A\u1E64\u015C\u1E60\u0160\u1E66\u1E62\u1E68\u0218\u015E\u2C7E\uA7A8\uA784]/g},
            {'base':'T', 'letters':/[\u0054\u24C9\uFF34\u1E6A\u0164\u1E6C\u021A\u0162\u1E70\u1E6E\u0166\u01AC\u01AE\u023E\uA786]/g},
            {'base':'TZ','letters':/[\uA728]/g},
            {'base':'U', 'letters':/[\u0055\u24CA\uFF35\u00D9\u00DA\u00DB\u0168\u1E78\u016A\u1E7A\u016C\u00DC\u01DB\u01D7\u01D5\u01D9\u1EE6\u016E\u0170\u01D3\u0214\u0216\u01AF\u1EEA\u1EE8\u1EEE\u1EEC\u1EF0\u1EE4\u1E72\u0172\u1E76\u1E74\u0244]/g},
            {'base':'V', 'letters':/[\u0056\u24CB\uFF36\u1E7C\u1E7E\u01B2\uA75E\u0245]/g},
            {'base':'VY','letters':/[\uA760]/g},
            {'base':'W', 'letters':/[\u0057\u24CC\uFF37\u1E80\u1E82\u0174\u1E86\u1E84\u1E88\u2C72]/g},
            {'base':'X', 'letters':/[\u0058\u24CD\uFF38\u1E8A\u1E8C]/g},
            {'base':'Y', 'letters':/[\u0059\u24CE\uFF39\u1EF2\u00DD\u0176\u1EF8\u0232\u1E8E\u0178\u1EF6\u1EF4\u01B3\u024E\u1EFE]/g},
            {'base':'Z', 'letters':/[\u005A\u24CF\uFF3A\u017A\u1E91\u017C\u017E\u1E93\u1E95\u01B6\u0225\u0240\u2C6C\uA763]/g}
        ];

        for (var i = 0; i < defaultDiacriticsRemovalMap.length; i++) {
            str = str.replace(defaultDiacriticsRemovalMap[i].letters, defaultDiacriticsRemovalMap[i].base);
        }

        return str;

    };

    function MultipleSelect($el, options) {
        var that = this,
            name = $el.attr('name') || options.name || '';

        this.options = options;

        // hide select element
        this.$el = $el.hide();

        // label element
        this.$label = this.$el.closest('label');
        if (this.$label.length === 0 && this.$el.attr('id')) {
            this.$label = $(sprintf('label[for="%s"]', this.$el.attr('id').replace(/:/g, '\\:')));
        }

        // restore class and title from select element
        this.$parent = $(sprintf(
            '<div class="ms-parent %s" %s/>',
            $el.attr('class') || '',
            sprintf('title="%s"', $el.attr('title'))));

        // add placeholder to choice button
        this.$choice = $(sprintf([
                '<button type="button" class="ms-choice">',
                '<span class="placeholder">%s</span>',
                '<div></div>',
                '</button>'
            ].join(''),
            this.options.placeholder));

        // default position is bottom
        this.$drop = $(sprintf('<div class="ms-drop %s"%s></div>',
            this.options.position,
            sprintf(' style="width: %s"', this.options.dropWidth)));

        this.$el.after(this.$parent);
        this.$parent.append(this.$choice);
        this.$parent.append(this.$drop);

        // Force appearance:none to prevent native button rendering from overriding CSS
        this.$choice.css({
            '-webkit-appearance': 'none',
            'appearance': 'none'
        });

        if (this.$el.prop('disabled')) {
            this.$choice.addClass('disabled');
        }

        this.selectAllName = 'data-name="selectAll' + name + '"';
        this.selectGroupName = 'data-name="selectGroup' + name + '"';
        this.selectItemName = 'data-name="selectItem' + name + '"';

        if (!this.options.keepOpen) {
            $(document).click(function (e) {
                if ($(e.target)[0] === that.$choice[0] ||
                    $(e.target).parents('.ms-choice')[0] === that.$choice[0]) {
                    return;
                }
                if (($(e.target)[0] === that.$drop[0] ||
                    $(e.target).parents('.ms-drop')[0] !== that.$drop[0] && e.target !== $el[0]) &&
                    that.options.isOpen) {
                    that.close();
                }
            });
        }
    }

    MultipleSelect.prototype = {
        constructor: MultipleSelect,

        init: function () {
            var that = this,
                $ul = $('<ul></ul>');

            this.$drop.html('');

            if (this.options.filter || this.options.ajaxfilter) {
                this.$drop.append([
                    '<div class="ms-search">',
                    '<input type="text" autocomplete="off" autocorrect="off" autocapitilize="off" spellcheck="false" placeholder="Type here to search for other categories">',
                    '</div>'].join('')
                );
            }

            if (this.options.selectAll && !this.options.single) {
                $ul.append([
                    '<li class="ms-select-all">',
                    '<label>',
                    sprintf('<input type="checkbox" %s /> ', this.selectAllName),
                    this.options.selectAllDelimiter[0],
                    this.options.selectAllText,
                    this.options.selectAllDelimiter[1],
                    '</label>',
                    '</li>'
                ].join(''));
            }

            $.each(this.$el.children(), function (i, elm) {
                $ul.append(that.optionToHtml(i, elm));
            });
            $ul.append(sprintf('<li class="ms-no-results">%s</li>', this.options.noMatchesFound));
            $ul.append('<li class="ms-ajax-search-loader"><div class="ms-loader"></div></li>');
            this.$drop.append($ul);

            this.$drop.find('ul').css('max-height', this.options.maxHeight + 'px');
            this.$drop.find('.multiple').css('width', this.options.multipleWidth + 'px');

            this.$searchInput = this.$drop.find('.ms-search input');
            this.$selectAll = this.$drop.find('input[' + this.selectAllName + ']');
            this.$selectGroups = this.$drop.find('input[' + this.selectGroupName + ']');
            this.$selectItems = this.$drop.find('input[' + this.selectItemName + ']:enabled');
            this.$disableItems = this.$drop.find('input[' + this.selectItemName + ']:disabled');
            this.$noResults = this.$drop.find('.ms-no-results');
            this.$ajaxSearchLoader = this.$drop.find('.ms-ajax-search-loader');

            this.events();
            this.updateSelectAll(true);
            this.update(true);

            if (this.options.isOpen) {
                this.open();
            }
        },

        optionToHtml: function (i, elm, group, groupDisabled) {
            var that = this,
                $elm = $(elm),
                classes = $elm.attr('class') || '',
                title = sprintf('title="%s"', $elm.attr('title')),
                multiple = this.options.multiple ? 'multiple' : '',
                disabled,
                type = this.options.single ? 'radio' : 'checkbox';

            if ($elm.is('option')) {
                var value = $elm.val(),
                    text = that.options.textTemplate($elm),
                    selected = $elm.prop('selected'),
                    style = sprintf('style="%s"', this.options.styler(value)),
                    $el;

                disabled = groupDisabled || $elm.prop('disabled');

                $el = $([
                    sprintf('<li class="%s %s" %s %s>', multiple, classes, title, style),
                    sprintf('<label class="%s">', disabled ? 'disabled' : ''),
                    sprintf('<input type="%s" %s%s%s%s>',
                        type, this.selectItemName,
                        selected ? ' checked="checked"' : '',
                        disabled ? ' disabled="disabled"' : '',
                        sprintf(' data-group="%s"', group)),
                    sprintf('<span>%s</span>', text),
                    '</label>',
                    '</li>'
                ].join(''));
                $el.find('input').val(value);
                return $el;
            }
            if ($elm.is('optgroup')) {
                var label = that.options.labelTemplate($elm),
                    $group = $('<div/>');

                group = 'group_' + i;
                disabled = $elm.prop('disabled');

                $group.append([
                    '<li class="group">',
                    sprintf('<label class="optgroup %s" data-group="%s">', disabled ? 'disabled' : '', group),
                    this.options.hideOptgroupCheckboxes || this.options.single ? '' :
                        sprintf('<input type="checkbox" %s %s>',
                            this.selectGroupName, disabled ? 'disabled="disabled"' : ''),
                    label,
                    '</label>',
                    '</li>'
                ].join(''));

                $.each($elm.children(), function (i, elm) {
                    $group.append(that.optionToHtml(i, elm, group, disabled));
                });
                return $group.html();
            }
        },

        events: function () {
            var that = this,
                toggleOpen = function (e) {
                    e.preventDefault();
                    that[that.options.isOpen ? 'close' : 'open']();
                };

            if (this.$label) {
                this.$label.off('click').on('click', function (e) {
                    if (e.target.nodeName.toLowerCase() !== 'label' || e.target !== this) {
                        return;
                    }
                    toggleOpen(e);
                    if (!that.options.filter || !that.options.isOpen) {
                        that.focus();
                    }
                    e.stopPropagation(); // Causes lost focus otherwise
                });
            }

            this.$choice.off('click').on('click', toggleOpen)
                .off('focus').on('focus', this.options.onFocus)
                .off('blur').on('blur', this.options.onBlur);

            this.$parent.off('keydown').on('keydown', function (e) {
                switch (e.which) {
                    case 27: // esc key
                        that.close();
                        that.$choice.focus();
                        break;
                }
            });

            this.$searchInput.off('keydown').on('keydown',function (e) {
                // Ensure shift-tab causes lost focus from filter as with clicking away
                if (e.keyCode === 9 && e.shiftKey) {
                    that.close();
                }
            }).off('keyup').on('keyup', function (e) {
                // enter or space
                // Avoid selecting/deselecting if no choices made
                if(that.options.ajaxfilter)
                {
                    if (that.options.filterAcceptOnEnter && (e.which === 13 || e.which == 32) && that.$searchInput.val()) {
                        that.$selectAll.click();
                        that.close();
                        that.focus();
                        return;
                    }
                    that.ajaxfilter();
                }
                else
                {
                    if (that.options.filterAcceptOnEnter && (e.which === 13 || e.which == 32) && that.$searchInput.val()) {
                        that.$selectAll.click();
                        that.close();
                        that.focus();
                        return;
                    }
                    that.filter();
                }
            });

            this.$selectAll.off('click').on('click', function () {
                var checked = $(this).prop('checked'),
                    $items = that.$selectItems.filter(':visible');

                if ($items.length === that.$selectItems.length) {
                    that[checked ? 'checkAll' : 'uncheckAll']();
                } else { // when the filter option is true
                    that.$selectGroups.prop('checked', checked);
                    $items.prop('checked', checked);
                    that.options[checked ? 'onCheckAll' : 'onUncheckAll']();
                    that.update();
                }
            });
            this.$selectGroups.off('click').on('click', function () {
                var group = $(this).parent().attr('data-group'),
                    $items = that.$selectItems.filter(':visible'),
                    $children = $items.filter(sprintf('[data-group="%s"]', group)),
                    checked = $children.length !== $children.filter(':checked').length;

                $children.prop('checked', checked);
                that.updateSelectAll();
                that.update();
                that.options.onOptgroupClick({
                    label: $(this).parent().text(),
                    checked: checked,
                    children: $children.get(),
                    instance: that
                });
            });
            this.$selectItems.off('click').on('click', function ()
            {
                that.updateSelectAll();
                that.update();
                that.updateOptGroupSelect();
                that.updateSelectedItemsCookie();
                that.options.onClick({
                    label: $(this).parent().text(),
                    value: $(this).val(),
                    checked: $(this).prop('checked'),
                    instance: that
                });

                if (that.options.single && that.options.isOpen && !that.options.keepOpen) {
                    that.close();
                }

                if (that.options.single) {
                    var clickedVal = $(this).val();
                    that.$selectItems.filter(function() {
                        return $(this).val() !== clickedVal;
                    }).each(function() {
                        $(this).prop('checked', false);
                    });
                    that.update();
                }
            });
        },

        open: function () {
            if (this.$choice.hasClass('disabled')) {
                return;
            }
            this.options.isOpen = true;
            this.$choice.find('>div').addClass('open');
            this.$drop[this.animateMethod('show')]();

            // fix filter bug: no results show
            this.$selectAll.parent().show();
            this.$noResults.hide();

            // Fix #77: 'All selected' when no options
            if (!this.$el.children().length) {
                this.$selectAll.parent().hide();
                this.$noResults.show();
            }

            if (this.options.container) {
                var offset = this.$drop.offset();
                this.$drop.appendTo($(this.options.container));
                this.$drop.offset({
                    top: offset.top,
                    left: offset.left
                });
            }

            if (this.options.filter) {
                this.$searchInput.val('');
                this.$searchInput.focus();
                this.filter();
            }
            this.options.onOpen();
        },

        close: function () {
            this.options.isOpen = false;
            this.$choice.find('>div').removeClass('open');
            this.$drop[this.animateMethod('hide')]();
            if (this.options.container) {
                this.$parent.append(this.$drop);
                this.$drop.css({
                    'top': 'auto',
                    'left': 'auto'
                });
            }
            this.options.onClose();
        },

        animateMethod: function (method) {
            var methods = {
                show: {
                    fade: 'fadeIn',
                    slide: 'slideDown'
                },
                hide: {
                    fade: 'fadeOut',
                    slide: 'slideUp'
                }
            };

            return methods[method][this.options.animate] || method;
        },

        update: function (isInit) {
            var selects = this.options.displayValues ? this.getSelects() : this.getSelects('text'),
                $span = this.$choice.find('>span'),
                sl = selects.length;

            if (sl === 0) {
                $span.addClass('placeholder').html(this.options.placeholder);
            } else if (this.options.allSelected && sl === this.$selectItems.length + this.$disableItems.length && this.$selectItems.length > 1)
            {

                $span.removeClass('placeholder').text(this.getSelects('text').join(this.options.delimiter));
            } else if (this.options.ellipsis && sl > this.options.minimumCountSelected) {
                $span.removeClass('placeholder').text(selects.slice(0, this.options.minimumCountSelected)
                    .join(this.options.delimiter) + '...');
            } else if (this.options.countSelected && sl > this.options.minimumCountSelected) {
                $span.removeClass('placeholder').text(this.getSelects('text').join(this.options.delimiter));
            } else {
                $span.removeClass('placeholder').text(selects.join(this.options.delimiter));
            }

            if (this.options.addTitle) {
                $span.prop('title', this.getSelects('text'));
            }

            // set selects to select
            this.$el.val(this.getSelects());

            // add selected class to selected li
            this.$drop.find('li').removeClass('selected');
            this.$drop.find('input:checked').each(function () {
                $(this).parents('li').first().addClass('selected');
            });

            // trigger <select> change event
            if (!isInit) {
                this.$el.trigger('change');
            }
        },

        updateSelectAll: function (isInit) {
            var $items = this.$selectItems;

            if (!isInit) {
                $items = $items.filter(':visible');
            }
            this.$selectAll.prop('checked', $items.length &&
                $items.length === $items.filter(':checked').length && $items.length > 1);
            if (!isInit && this.$selectAll.prop('checked')) {
                this.options.onCheckAll();
            }
        },

        updateOptGroupSelect: function () {
            var $items = this.$selectItems.filter(':visible');
            $.each(this.$selectGroups, function (i, val) {
                var group = $(val).parent().attr('data-group'),
                    $children = $items.filter(sprintf('[data-group="%s"]', group));
                $(val).prop('checked', $children.length &&
                    $children.length === $children.filter(':checked').length);
            });
        },

        updateSelectedItemsCookie: function()
        {
            var tmp_selected_list = [];

            this.$selectItems.each(
                function()
                {
                    var tmp_item = {};

                    if($(this).is(":checked"))
                    {
                        tmp_item.id = $(this).val();
                        tmp_item.title = $(this).parent().find("span").text();

                        tmp_selected_list.push(tmp_item);
                    }
                }
            );

            if(tmp_selected_list.length > 0)
            {
                chrome.storage.sync.get(
                    'token',function(rsp){
                        var tmp_token_data = {};
                        tmp_token_data.token = rsp.token.trim();
                        tmp_token_data.options = tmp_selected_list;

                        chrome.storage.sync.set({importify_selected_collections: JSON.stringify(tmp_token_data)});
                    });
            }
            else
            {
                chrome.storage.sync.remove('importify_selected_collections');
            }

        },

        //value or text, default: 'value'
        getSelects: function (type) {
            var that = this,
                texts = [],
                values = [];
            this.$drop.find(sprintf('input[%s]:checked', this.selectItemName)).each(function () {
                texts.push($(this).parents('li').first().text());
                values.push($(this).val());
            });

            if (type === 'text' && this.$selectGroups.length) {
                texts = [];
                this.$selectGroups.each(function () {
                    var html = [],
                        text = $.trim($(this).parent().text()),
                        group = $(this).parent().data('group'),
                        $children = that.$drop.find(sprintf('[%s][data-group="%s"]', that.selectItemName, group)),
                        $selected = $children.filter(':checked');

                    if (!$selected.length) {
                        return;
                    }

                    html.push('[');
                    html.push(text);
                    if ($children.length > $selected.length) {
                        var list = [];
                        $selected.each(function () {
                            list.push($(this).parent().text());
                        });
                        html.push(': ' + list.join(', '));
                    }
                    html.push(']');
                    texts.push(html.join(''));
                });
            }
            return type === 'text' ? texts : values;
        },

        setSelects: function (values) {
            var that = this;
            this.$selectItems.prop('checked', false);
            this.$disableItems.prop('checked', false);
            $.each(values, function (i, value) {
                that.$selectItems.filter(sprintf('[value="%s"]', value)).prop('checked', true);
                that.$disableItems.filter(sprintf('[value="%s"]', value)).prop('checked', true);
            });
            this.$selectAll.prop('checked', this.$selectItems.length ===
                this.$selectItems.filter(':checked').length + this.$disableItems.filter(':checked').length);

            $.each(that.$selectGroups, function (i, val) {
                var group = $(val).parent().attr('data-group'),
                    $children = that.$selectItems.filter('[data-group="' + group + '"]');
                $(val).prop('checked', $children.length &&
                    $children.length === $children.filter(':checked').length);
            });

            this.update();
        },

        enable: function () {
            this.$choice.removeClass('disabled');
        },

        disable: function () {
            this.$choice.addClass('disabled');
        },

        checkAll: function () {
            this.$selectItems.prop('checked', true);
            this.$selectGroups.prop('checked', true);
            this.$selectAll.prop('checked', true);
            this.update();
            this.options.onCheckAll();
        },

        uncheckAll: function () {
            this.$selectItems.prop('checked', false);
            this.$selectGroups.prop('checked', false);
            this.$selectAll.prop('checked', false);
            this.update();
            this.options.onUncheckAll();
        },

        focus: function () {
            this.$choice.focus();
            this.options.onFocus();
        },

        blur: function () {
            this.$choice.blur();
            this.options.onBlur();
        },

        refresh: function () {
            this.init();
        },

        filter: function () {
            var that = this,
                text = $.trim(this.$searchInput.val()).toLowerCase();

            if (text.length === 0) {
                this.$selectAll.parent().show();
                this.$selectItems.parent().show();
                this.$disableItems.parent().show();
                this.$selectGroups.parent().show();
                this.$noResults.hide();
            } else {
                this.$selectItems.each(function () {
                    var $parent = $(this).parent();
                    $parent[removeDiacritics($parent.text().toLowerCase()).indexOf(removeDiacritics(text)) < 0 ? 'hide' : 'show']();
                });
                this.$disableItems.parent().hide();
                this.$selectGroups.each(function () {
                    var $parent = $(this).parent();
                    var group = $parent.attr('data-group'),
                        $items = that.$selectItems.filter(':visible');
                    $parent[$items.filter(sprintf('[data-group="%s"]', group)).length ? 'show' : 'hide']();
                });

                //Check if no matches found
                if (this.$selectItems.parent().filter(':visible').length) {
                    this.$selectAll.parent().show();
                    this.$noResults.hide();
                } else {
                    this.$selectAll.parent().hide();
                    this.$noResults.show();
                }
            }
            this.updateOptGroupSelect();
            this.updateSelectAll();
            this.options.onFilter(text);
        },

        ajaxfilter: function()
        {
            var that = this,
                text = $.trim(this.$searchInput.val()).toLowerCase();
            if(typeof(this.options.$originalItems) == "undefined")
            {
                this.options.$originalItems = $("#collect").html();
            }

            if(text.length > 3)
            {
                this.$disableItems.parent().hide();
                this.$selectAll.parent().hide();
                this.$selectItems.parent().hide();
                this.$disableItems.parent().hide();
                this.$selectGroups.parent().hide();
                this.$ajaxSearchLoader.show();
                this.ajaxCallElements();
            }
            else
            {
                this.$selectAll.parent().show();
                this.$selectItems.parent().show();
                this.$disableItems.parent().show();
                this.$selectGroups.parent().show();
                this.$noResults.hide();
                this.$ajaxSearchLoader.hide();
            }

            this.updateOptGroupSelect();
            this.updateSelectAll();
            this.options.onFilter(text);
        },

        ajaxCallElements: function()
        {
            var that = this,
                text = $.trim(this.$searchInput.val()).toLowerCase();
            var response_list = [];

            chrome.storage.sync.get('importify_selected_collections', function(data) {
                var selected_options = "";

                if(data.importify_selected_collections)
                {
                    var tmp_storage_data = JSON.parse(data.importify_selected_collections);
                    selected_options = "&selected_options="+encodeURIComponent(JSON.stringify(tmp_storage_data.options));
                }
                chrome.runtime.sendMessage({
                    command : "filterCollections",
                    url: that.options.ajaxfilterUrl+text+selected_options,
                },function (result) {
                    that.ajaxUpdateSelect(result);

                })
            });
        },

        ajaxUpdateSelect: function(data)
        {
            var that = this,
                text = $.trim(this.$searchInput.val()).toLowerCase();

            var response = data;
            if(response.categories.length > 0)
            {
                $('#collect').html("");
                $.each(response.categories,function(i,v)
                {
                    var selected = "";
                    if(typeof(v.selected) !== "undefined" && v.selected == "yes")
                    {
                        selected = "selected";
                    }
                    $('#collect').append('<option value="' + v.id + '" '+selected+' >' + v.title + '</option>');
                });
                this.refresh();
                //this.uncheckAll();
                this.$selectItems.parent().show();
                this.$noResults.hide();
                this.$ajaxSearchLoader.hide();
                this.$searchInput.val(text);
            }
            else
            {
                $('#collect').html("");
                this.refresh();
                this.uncheckAll();
                this.$ajaxSearchLoader.hide();
                this.$noResults.show();
                this.$searchInput.val(text);
            }
        }
    };

    $.fn.multipleSelect = function () {
        var option = arguments[0],
            args = arguments,

            value,
            allowedMethods = [
                'getSelects', 'setSelects',
                'enable', 'disable',
                'open', 'close',
                'checkAll', 'uncheckAll',
                'focus', 'blur',
                'refresh', 'close'
            ];

        this.each(function () {
            var $this = $(this),
                data = $this.data('multipleSelect'),
                options = $.extend({}, $.fn.multipleSelect.defaults,
                    $this.data(), typeof option === 'object' && option);

            if (!data) {
                data = new MultipleSelect($this, options);
                $this.data('multipleSelect', data);
            }

            if (typeof option === 'string') {
                if ($.inArray(option, allowedMethods) < 0) {
                    throw 'Unknown method: ' + option;
                }
                value = data[option](args[1]);
            } else {
                data.init();
                if (args[1]) {
                    value = data[args[1]].apply(data, [].slice.call(args, 2));
                }
            }
        });

        return typeof value !== 'undefined' ? value : this;
    };

    $.fn.multipleSelect.defaults = {
        name: '',
        isOpen: false,
        placeholder: 'Select Collection',
        selectAll: true,
        selectAllDelimiter: ['[', ']'],
        minimumCountSelected: 3,
        ellipsis: false,
        multiple: false,
        multipleWidth: 80,
        single: false,
        filter: false,
        width: undefined,
        dropWidth: undefined,
        maxHeight: 250,
        container: null,
        position: 'bottom',
        keepOpen: false,
        animate: 'none', // 'none', 'fade', 'slide'
        displayValues: false,
        delimiter: ', ',
        addTitle: false,
        filterAcceptOnEnter: false,
        hideOptgroupCheckboxes: false,

        selectAllText: 'Select all',
        allSelected: 'All selected',
        countSelected: '# of % selected',
        noMatchesFound: 'No matches found',

        styler: function () {
            return false;
        },
        textTemplate: function ($elm) {
            return $elm.html();
        },
        labelTemplate: function ($elm) {
            return $elm.attr('label');
        },

        onOpen: function () {
            return false;
        },
        onClose: function () {
            return false;
        },
        onCheckAll: function () {
            return false;
        },
        onUncheckAll: function () {
            return false;
        },
        onFocus: function () {
            return false;
        },
        onBlur: function () {
            return false;
        },
        onOptgroupClick: function () {
            return false;
        },
        onClick: function () {
            return false;
        },
        onFilter: function () {
            return false;
        }
    };

    $('.tooltip-gui').find('img').attr('src', chrome.runtime.getURL("icons/tooltip.png"));
    var cent = localStorage.getItem('PriceEnding');

    if(cent == ''){
        $('#off').attr('selected', true);
    }
    for(var i=0; i<100; i++){

        if (!isNaN(parseInt(cent)) && cent== i) {
            if(i < 10){
                $('#price-cent').append("<option selected value='"+i+"'>0"+i+"</option>");
            }else {
                $('#price-cent').append("<option selected value='"+i+"'>"+i+"</option>");
            }
        } else {
            if(i<10){
                $('#price-cent').append("<option value='"+i+"'>0"+i+"</option>");
            } else {
                $('#price-cent').append("<option value='"+i+"'>"+i+"</option>");
            }
        }
    }
    // Force-select saved collections client-side after dropdown loads
    function importifyForceSelectSavedCollections() {
        chrome.storage.sync.get('importify_selected_collections', function(data) {
            if (!data.importify_selected_collections) return;
            try {
                var saved = JSON.parse(data.importify_selected_collections);
                if (!saved.options || !saved.options.length) return;
                var savedIds = saved.options.map(function(o) { return String(o.id); });
                $('#collect').multipleSelect('setSelects', savedIds);
            } catch(e) {}
        });
    }

    chrome.storage.sync.get(
        ['token', 'importify_selected_collections'],function(rsp){
            var selected_options = "";

            if(rsp.importify_selected_collections)
            {
                selected_options = JSON.parse(rsp.importify_selected_collections);

                if(typeof(selected_options.token) !== "undefined" && rsp.token.trim() == selected_options.token)
                {
                    selected_options = selected_options.options;
                }
                else
                {
                    selected_options = "";
                    chrome.storage.sync.remove("importify_selected_collections")
                }
            }

            chrome.runtime.sendMessage({
                command : "getCollections",
                url: 'https://app.importify.net/dashboard/products/get-collections',
                platform: 'new',
                token: rsp.token,
                selected_options: encodeURIComponent(JSON.stringify(selected_options))
            },
            function (result) 
            {
                $("button[data-action='a-popover-close']").click();
                    if(typeof(result.platform) !== "undefined" && (result.platform == "woo" || result.platform == "shopify" || result.platform == "wix"))
                    {
                        chrome.storage.sync.get(
                            'default_collection',function(collect)
                            {
                                $.each(result.categories,function(i,v)
                                {
                                    if(result.preselected_options == "yes")
                                    {

                                        if(typeof(v.selected) !== "undefined" && v.selected == "yes")
                                        {
                                            $('#collect').append('<option  selected  value="' + v.id + '">' + v.title + '</option>');
                                        }
                                        else
                                        {
                                            $('#collect').append('<option value="' + v.id + '">' + v.title + '</option>');
                                        }
                                    }
                                    else if(v.title == collect.default_collection && result.preselected_options == "no"){
                                        $('#collect').append('<option  selected  value="' + v.id + '">' + v.title + '</option>');
                                    } else {
                                        $('#collect').append('<option value="' + v.id + '">' + v.title + '</option>');
                                    }
                                });
                                $('#collect').multipleSelect({"ajaxfilter":true, "ajaxfilterUrl": "https://app.importify.net/dashboard/products/get-collections?token="+rsp.token.trim()+"&platform=new&search="});
                                importifyForceSelectSavedCollections();
                            })
                    }
                    else
                    {
                        chrome.storage.sync.get(
                            'default_collection',function(collect){
                                $.each(result,function(i,v){
                                    if(v.title == collect.default_collection){
                                        $('#collect').append('<option  selected  value="' + v.id + '">' + v.title + '</option>');
                                    } else {
                                        $('#collect').append('<option value="' + v.id + '">' + v.title + '</option>');
                                    }
                                });
                                $('#collect').multipleSelect();
                                importifyForceSelectSavedCollections();
                            });
                    }
            });
        }
    );

    $(document).ready(function()
    {
        chrome.storage.sync.get(['importifyDefaultProductStatus'], function(result) {
            var defaultStatus = result.importifyDefaultProductStatus || 'true';
            $("#shadow #publishedChkBox").val(defaultStatus);
            $("#shadow .active-product-toggle span").removeClass("selected");
            $("#shadow .active-product-toggle span[data-value='" + defaultStatus + "']").addClass("selected");
        });

        if(window.location.href.indexOf('amazon')<0 && window.location.href.indexOf('aliexpress')<0){
            $('#reload_description').remove();
        }
    })

    const labels = document.querySelectorAll(".accordion-item__label");
    const tabs = document.querySelectorAll(".accordion-tab");


    labels.forEach(function(label) {
        label.addEventListener("click", toggleShow);
    });

    tabs.forEach(function(tab) {
        tab.addEventListener("click", toggleShow);
    });

    function toggleShow() {

        const target = this;
        const item = target.classList.contains("accordion-tab")
            ? target
            : target.parentElement;
        const group = item.dataset.actabGroup;
        const id = item.dataset.actabId;

        tabs.forEach(function(tab) {
            if (tab.dataset.actabGroup === group) {
                if (tab.dataset.actabId === id) {
                    tab.classList.add("accordion-active");
                } else {
                    tab.classList.remove("accordion-active");
                }
            }
        });

        labels.forEach(function(label) {
            const tabItem = label.parentElement;

            if (tabItem.dataset.actabGroup === group) {
                if (tabItem.dataset.actabId === id) {
                    tabItem.classList.add("accordion-active");
                } else {
                    tabItem.classList.remove("accordion-active");
                }
            }
        });

    }

    // Initialize the GUI Settings tab
    if (typeof initGuiSettings === 'function') {
        initGuiSettings();
    }

    $('#desc_check').click(function(){
        if($(this).is(':checked')){
            $('div.title').show();
        }else{
            $('div.title').hide();
        }
    });


    $('#reviews_check').click(function(){
        if($(this).is(':checked')){
            $('div.reviews').show();
        }else{
            $('div.reviews').hide();
        }
    });
    $('#variants_check').click(function(){
        if($(this).is(':checked')){
            $('#price_check').click();
            $('#images_check').click();
            $('div.pricing').show();
        }else{
            $('div.pricing').hide();
            $('#price_check').click();
            $('#images_check').click();
        }
    });
    $('#weight_check').click(function(){
        if($(this).is(':checked')){
            $('div.weight').show();
        }else{
            $('div.weight').hide();
        }
    });
    $('#inventory_check').click(function(){
        if($(this).is(':checked')){
            $('div.inventory').show();
        }else{
            $('div.inventory').hide();
        }
    });
    $("body").on("click", "#multipleRadio", function() {
        if ($(this).prop('checked') == false) {
            // Switching away from split mode
            $('#var_price').show();
            $("#shadow #multipleBox, #shadow #multipleBoxBr").hide();
            $("#shadow #nameLabel").text("Title");
            $("#shadow #costPriceLabel").text("Cost price");
            $("#shadow #shopifyPriceLabel").text("Price on Store");
            $("#shadow #oldPriceLabel").text("Compare at price");
            if (typeof ImportifySplitHandler !== 'undefined') {
                ImportifySplitHandler.reset();
            }
        } else {
            // Switching to split mode
            $('#var_price').hide();
            $("#shadow #multipleBox").show();
            // Populate split UI if not already done
            if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
                ImportifySplitHandler.populate();
            }
        }
    });

    // Variant card selection toggling
    $("body").on("click", ".variant-card", function() {
        $(".variant-card").removeClass("variant-card-active");
        $(this).addClass("variant-card-active");
    });

    $("#shadow #nameAll").on("input paste keyup",
        function()
        {
            if($(".show_wix").attr("style") == "")
            {
                if($(this).val().length > 80)
                {
                    $(this).val($(this).val().substr(0,80));
                }
            }
        }
    );

    $("#shadow #description").on("input paste keyup",
        function()
        {
            if($(".show_wix").attr("style") == "")
            {
                if($(this).val().length > 8000)
                {
                    $(this).val($(this).val().substr(0,8000));
                }
            }
        }
    );
    $("body").on("keyup", "#shadow #nameAll", function() {
        // In split mode, split-handler.js handles title sync
        if ($("#shadow #multipleRadio").prop('checked')) return;
        var txt = $(this).val();
        $("#shadow .product input:text").each(function() {
            $(this).val((txt?txt:"")+ " " + ($(this).attr("suf")?$(this).attr("suf"):""));
        });
    });

    $("body").on( "keyup", "#shadow #priceInputElm, #shadow #oldPriceInputElm", function() {
        // In split mode, split-handler.js handles price sync
        if ($("#shadow #multipleRadio").prop('checked')) return;
        var id = ($(this).attr("id") == "priceInputElm") ? ".priceElm" : ".oldPriceElm";
        $("#shadow .product " + id).val($(this).val());
    });

    $("body").on("click", "#shadow #publishedComp .opt", function(e) {
        var o = $(this).parent().find("input");
        if(o.prop("checked")){
            o.prop("checked",false);
        }else{
            o.prop("checked",true);
        }
    });

    $("body").on("focus",".inInvisible",function(){
        $(this).css({"border": "solid 1px #FF6B35"});
        if($(this).val() == "--" || $(this).val() == 0){
            $(this).val("");
        }
        $(this).select();
    });

    $("body").on("blur",".inInvisible",function(){
        if($(this).parent().css("background-color") === "rgba(0, 0, 0, 0)" || $(this).parents("tr:first").find(":checkbox:first").prop("checked")){
            $(this).css({"border": "solid 1px transparent"});
        }else{
            $(this).css({"border": "solid 1px #3a3a52"});
        }
        if($(this).val().length == 0){
            if($(this).attr("type") === "number"){
                $(this).val("0.00");
            }else{
                $(this).val("--");
            }
        }
    });

    // Split table hover/select-all handlers removed — now handled by split-handler.js

    $('body').on('change', '#checked-variants-name', function () {
        if($(this).prop('checked')) {
            $('#variants-name').css('display', 'block');
            $('#variants-name').prop('disabled', true);
        } else {
            $('#variants-name').css('display', 'none');
            $('#variants-name').prop('disabled', false);
        }
    });

    function updateMarkupPreview() {
        var cost = parseFloat($("#costInShop").val()) || 0;
        var markupType = $("#markupType_price").val();
        var value = 0;
        var preview = '';
        var example = '';
        var finalPrice = parseFloat($("#priceInputElm").val()) || 0;

        // Read from hidden inputs (always synced by calculation functions)
        if (markupType == "1") value = parseFloat($(".price-percentage").val()) || 0;
        else if (markupType == "2") value = parseFloat($(".fixed_price").val()) || 0;
        else if (markupType == "3") value = parseFloat($(".amountMarkupPrice").val()) || 0;

        if (cost > 0 && (value > 0 || markupType == "3")) {
            if (markupType == "1") {
                preview = `${cost.toFixed(2)} USD × ${value}%`;
                example = `${cost.toFixed(2)} USD × ${value}% markup = ${finalPrice} USD`;
            } else if (markupType == "2") {
                preview = `${cost.toFixed(2)} USD + ${value}%`;
                example = `${cost.toFixed(2)} USD + ${value}% markup = ${finalPrice} USD`;
            } else if (markupType == "3") {
                preview = `${cost.toFixed(2)} USD + $${value}`;
                example = `${cost.toFixed(2)} USD + $${value} markup = ${finalPrice} USD`;
            }
        }
        $("#markup-preview").text(preview);
        // Show/hide tooltip icon based on whether there's preview content
        if (preview) {
            $(".markup-preview-tooltip").css('display', 'flex');
            $(".markup-preview-tooltip .tooltip-text").text(`This price is calculated based on your markup rule. For example: ${example}`);
        } else {
            $(".markup-preview-tooltip").hide();
        }
        // Also update the inline formula preview in pricing rules section
        if (typeof updatePriceFormulaPreview === 'function') {
            updatePriceFormulaPreview();
        }
    }

    function updateCompareAtPreview() {
        var cost = parseFloat($("#costInShop").val()) || 0;
        var compareType = $("#markupType_cp").val();
        var value = 0;
        var preview = '';
        var example = '';
        var finalPrice = parseFloat($("#oldPriceInputElm").val()) || 0;

        // Read from hidden inputs (always synced by calculation functions)
        if (compareType == "1") value = parseFloat($(".compare-price").val()) || 0;
        else if (compareType == "2") value = parseFloat($(".fixed_cp").val()) || 0;
        else if (compareType == "3") value = parseFloat($(".amountMarkupCp").val()) || 0;

        if (cost > 0 && (value > 0 || compareType == "3")) {
            if (compareType == "1") {
                preview = `${cost.toFixed(2)} USD × ${value}%`;
                example = `${cost.toFixed(2)} USD × ${value}% markup = ${finalPrice} USD`;
            } else if (compareType == "2") {
                preview = `${cost.toFixed(2)} USD + ${value}%`;
                example = `${cost.toFixed(2)} USD + ${value}% markup = ${finalPrice} USD`;
            } else if (compareType == "3") {
                preview = `${cost.toFixed(2)} USD + $${value}`;
                example = `${cost.toFixed(2)} USD + $${value} markup = ${finalPrice} USD`;
            }
        }
        $("#compareat-preview").text(preview);
        // Show/hide tooltip icon based on whether there's preview content
        if (preview) {
            $(".compareat-preview-tooltip").css('display', 'flex');
            $(".compareat-preview-tooltip .tooltip-text").text(`This price is calculated based on your markup rule. For example: ${example}`);
        } else {
            $(".compareat-preview-tooltip").hide();
        }
        // Also update the inline formula preview in pricing rules section
        if (typeof updateCpFormulaPreview === 'function') {
            updateCpFormulaPreview();
        }
    }

    // Attach live update listeners (user-driven input)
    $(document).on('input change', '#costInShop, #markupType_price, #markup_price_input, #markupType_cp, #markup_cp_input, #price-cent, #source_currency, #exchange_rate', function() {
        updateMarkupPreview();
        updateCompareAtPreview();
    });

    // Expose globally so change-price.js can call after price calculations
    window.importifyUpdateMarkupPreview = updateMarkupPreview;
    window.importifyUpdateCompareAtPreview = updateCompareAtPreview;

    // Add the AI Product Optimizer UI interaction handler
    function initAIOptimizerCheckboxes() {
        const faqCheckbox = document.getElementById('ai-generate-faq');
        const faqSettings = document.getElementById('faq-settings');
        const guaranteeCheckbox = document.getElementById('ai-generate-guarantee');
        const guaranteeSettings = document.getElementById('guarantee-settings');

        let setupComplete = true;

        if (faqCheckbox && faqSettings) {
            faqSettings.style.display = faqCheckbox.checked ? 'block' : 'none';
            // Remove any existing listener to prevent duplicates before adding a new one
            faqCheckbox.removeEventListener('click', toggleFaqSettingsDisplay);
            faqCheckbox.addEventListener('click', toggleFaqSettingsDisplay);
        } else {
            setupComplete = false;
        }

        if (guaranteeCheckbox && guaranteeSettings) {
            guaranteeSettings.style.display = guaranteeCheckbox.checked ? 'block' : 'none';
            // Remove any existing listener to prevent duplicates before adding a new one
            guaranteeCheckbox.removeEventListener('click', toggleGuaranteeSettingsDisplay);
            guaranteeCheckbox.addEventListener('click', toggleGuaranteeSettingsDisplay);
        } else {
            setupComplete = false;
        }
        return setupComplete;
    }

    function toggleFaqSettingsDisplay() {
        const faqSettings = document.getElementById('faq-settings');
        if (faqSettings) {
            faqSettings.style.display = this.checked ? 'block' : 'none';
        }
    }

    function toggleGuaranteeSettingsDisplay() {
        const guaranteeSettings = document.getElementById('guarantee-settings');
        if (guaranteeSettings) {
            guaranteeSettings.style.display = this.checked ? 'block' : 'none';
        }
    }

    // DOMContentLoaded might be too early or unreliable in some extension contexts.
    // We'll try a more robust approach to ensure elements are ready.
    let attempts = 0;
    const maxAttempts = 20; // Try for up to 5 seconds (20 * 250ms)
    function trySetupCheckboxes() {
        if (initAIOptimizerCheckboxes()) {
            // Attach listener for AI tools section toggle if setup was successful
            const aiToolsSectionTitle = document.querySelector('.ai-tools .section-title-expandable');
            if (aiToolsSectionTitle) {
                 // Remove existing listener before adding, to prevent multiple bindings if this function is called again
                aiToolsSectionTitle.removeEventListener('click', handleAiToolSectionToggle);
                aiToolsSectionTitle.addEventListener('click', handleAiToolSectionToggle);
            } else {
            }
        } else {
            attempts++;
            if (attempts < maxAttempts) {
                setTimeout(trySetupCheckboxes, 250);
            } else {
            }
        }
    }
    
    function handleAiToolSectionToggle() {
        setTimeout(initAIOptimizerCheckboxes, 300); // Give DOM a moment to update
    }

    // Start the process
    trySetupCheckboxes();

    // --- Handle custom styled checkboxes ---
    // Function to update custom checkbox visual state
    function updateCustomCheckbox(checkbox) {
        const checkboxContainer = $(checkbox).closest('.custom-checkbox');
        if (!checkboxContainer.length) return;
        
        const displayBox = checkboxContainer.find('.checkbox-display');
        const checkmark = checkboxContainer.find('.checkmark');
        
        if (checkbox.checked) {
            const color = $(checkbox).data('color') || '#FF6B35';
            displayBox.css({
                'backgroundColor': color,
                'borderColor': color
            });
            checkmark.css('opacity', '1');
        } else {
            displayBox.css({
                'backgroundColor': '#242442',
                'borderColor': '#3a3a52'
            });
            checkmark.css('opacity', '0');
        }
    }
    
    // Initialize custom checkboxes
    document.querySelectorAll('input[type="checkbox"]#ai-include-emojis, input[type="checkbox"]#ai-phonetic-brands, input[type="checkbox"]#ai-generate-faq, input[type="checkbox"]#ai-generate-guarantee').forEach(checkbox => {
        // Set initial state
        updateCustomCheckbox(checkbox);
        
        // Add change event listener
        checkbox.addEventListener('change', function() {
            updateCustomCheckbox(this);
        });
        
        // Add click handler for the container to toggle the checkbox
        const container = checkbox.closest('.custom-checkbox');
        if (container) {
            container.addEventListener('click', function(e) {
                // Prevent default only if clicking the visual element, not the actual input
                if (e.target !== checkbox) {
                    e.preventDefault();
                    checkbox.checked = !checkbox.checked;
                    
                    // Trigger the change event
                    const event = new Event('change', { bubbles: true });
                    checkbox.dispatchEvent(event);
                }
            });
        }
    });

    // --- FAQ and Guarantee settings visibility ---
    $('#ai-generate-faq').on('change', function() {
        const isChecked = $(this).is(':checked');
        localStorage.setItem('importifyAiGenerateFaq', isChecked);
        
        // Save FAQ topics whenever the main FAQ checkbox changes
        if (isChecked) {
            const faqTopics = Array.from(document.querySelectorAll('input[name="faq-topics"]:checked')).map(el => el.value);
            localStorage.setItem('importifyAiFaqTopics', JSON.stringify(faqTopics));
            $('#faq-settings').show();
        } else {
            $('#faq-settings').hide();
        }
    });
    
    $('#ai-generate-guarantee').on('change', function() {
        const isChecked = $(this).is(':checked');
        localStorage.setItem('importifyAiGenerateGuarantee', isChecked);
        
        // Save policy components whenever the main Guarantee checkbox changes
        if (isChecked) {
            const policyComponents = Array.from(document.querySelectorAll('input[name="policy-components"]:checked')).map(el => el.value);
            localStorage.setItem('importifyAiPolicyComponents', JSON.stringify(policyComponents));
            $('#guarantee-settings').show();
        } else {
            $('#guarantee-settings').hide();
        }
    });
    
    // Save FAQ topics when they change
    $('input[name="faq-topics"]').on('change', function() {
        const faqTopics = Array.from(document.querySelectorAll('input[name="faq-topics"]:checked')).map(el => el.value);
        localStorage.setItem('importifyAiFaqTopics', JSON.stringify(faqTopics));
    });
    
    // Save policy components when they change
    $('input[name="policy-components"]').on('change', function() {
        const policyComponents = Array.from(document.querySelectorAll('input[name="policy-components"]:checked')).map(el => el.value);
        localStorage.setItem('importifyAiPolicyComponents', JSON.stringify(policyComponents));
    });
    
    // Save trust section dropdown values when they change
    $('#refund-policy-period').on('change', function() {
        const value = $(this).val();
        if (value === 'Custom') {
            const customValue = $('#refund-policy-period-custom').val();
            localStorage.setItem('importifyAiRefundPeriod', `Custom:${customValue}`);
        } else {
            localStorage.setItem('importifyAiRefundPeriod', value);
        }
    });
    
    $('#refund-policy-period-custom').on('input change', function() {
        const customValue = $(this).val();
        localStorage.setItem('importifyAiRefundPeriod', `Custom:${customValue}`);
    });
    
    $('#refund-processing-timeline').on('change', function() {
        const value = $(this).val();
        if (value === 'Custom') {
            const customValue = $('#refund-processing-timeline-custom').val();
            localStorage.setItem('importifyAiRefundTimeline', `Custom:${customValue}`);
        } else {
            localStorage.setItem('importifyAiRefundTimeline', value);
        }
    });
    
    $('#refund-processing-timeline-custom').on('input change', function() {
        const customValue = $(this).val();
        localStorage.setItem('importifyAiRefundTimeline', `Custom:${customValue}`);
    });
    
    $('#shipping-time').on('change', function() {
        const value = $(this).val();
        if (value === 'Custom') {
            const customValue = $('#shipping-time-custom').val();
            localStorage.setItem('importifyAiShippingTime', `Custom:${customValue}`);
        } else {
            localStorage.setItem('importifyAiShippingTime', value);
        }
    });
    
    $('#shipping-time-custom').on('input change', function() {
        const customValue = $(this).val();
        localStorage.setItem('importifyAiShippingTime', `Custom:${customValue}`);
    });
    
    $('#guarantee-type').on('change', function() {
        localStorage.setItem('importifyAiGuaranteeType', $(this).val());
    });
}

function importifyGuiFiledsDisplay(platform)
{
    if(platform == "4")
    {
        $("#shadow .wix_title_limitation").removeClass("hidden_option");
    }
}