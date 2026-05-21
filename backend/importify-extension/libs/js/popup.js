$(document).ready(function () {
    // Ping content script to detect if we're on a supported site
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
        if (!tabs || !tabs[0]) {
            // No active tab — show unsupported UI
            $('html').css('opacity', 1).css('display', 'block');
            $('.importify-menu-wrapper').not('.importify-menu-wrapper-message').show();
            return;
        }
        var activeTabId = tabs[0].id;

        chrome.tabs.sendMessage(activeTabId, {
            action: "importify_ping"
        }, function (response) {
        if (chrome.runtime.lastError || !response || !response.loaded) {
            // Content script not loaded = unsupported site — show popup UI
            $('html').css('opacity', 1).css('display', 'block');
            $('.importify-menu-wrapper').not('.importify-menu-wrapper-message').show();

            // Load pricing settings for the Settings tab
            chrome.runtime.sendMessage({ command: "getParams" }, function (data) {
                if (data) {
                    setPricingSettingsValues(data);
                    initPricingSettings();
                }
            });
            return false;
        } else {
            // Content script loaded = supported site — open the in-page menu
            chrome.tabs.sendMessage(activeTabId, {
                action: "show_menu_popup"
            }, function (result) {
                if (result == 'opened') {
                    // Menu already exists — show full popup with Session Active on Home tab
                    $('html').css('opacity', 1).css('display', 'block');
                    $('.importify-menu-wrapper').not('.importify-menu-wrapper-message').show();

                    // Replace home content with Session Active message
                    $('.home-content').html(
                        '<div class="importify-info-icon">' +
                            '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="url(#warnGrad)" stroke-width="1.5">' +
                                '<defs><linearGradient id="warnGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FF8C42"/><stop offset="100%" stop-color="#F44336"/></linearGradient></defs>' +
                                '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>' +
                                '<line x1="12" y1="9" x2="12" y2="13"/>' +
                                '<line x1="12" y1="17" x2="12.01" y2="17"/>' +
                            '</svg>' +
                        '</div>' +
                        '<p class="title">Session Active</p>' +
                        '<p class="subtitle">Importify is already open on this page. Do you want to close the current session?</p>' +
                        '<div class="importify-session-buttons">' +
                            '<button class="greenButton close-session">Close Session</button>' +
                            '<button class="greenButton close-message">Cancel</button>' +
                        '</div>'
                    );

                    // Load pricing settings for the Settings tab
                    chrome.runtime.sendMessage({ command: "getParams" }, function (data) {
                        if (data) {
                            setPricingSettingsValues(data);
                            initPricingSettings();
                        }
                    });
                } else {
                    // Menu was just created — close popup
                    window.close();
                }
            });
        }
    });
    }); // end chrome.tabs.query

    // Handles FAQ accordion functionality
    $('.faq-question').click(function() {
        $(this).parent('.faq-item').toggleClass('active');

        // Update toggle icon
        if($(this).parent('.faq-item').hasClass('active')) {
            $(this).find('.faq-toggle').text('-');
        } else {
            $(this).find('.faq-toggle').text('+');
        }
    });
});
$(document).on('click', '.greenButton.open_support', function () {
    chrome.tabs.create({url: 'https://importify.com/suppliers'});
})

$(document).on('click', '.greenButton.contactUsButton-importify', function () {
    chrome.tabs.create({url: 'https://importify.com/contact'});
})

$(document).on('click', '.greenButton.helpCenterButton-importify',function () {
    chrome.tabs.create({url: 'https://help.importify.com/'});
})
$(document).on('click', '.greenButton.visit', function () {
    chrome.tabs.create({url: 'https://importify.com'});
})

$(document).on('click', '#importify-open-csv-import', function () {
    chrome.runtime.sendMessage({ command: 'open_csv_import' });
    window.close();
})


$(document).on('click', '#importify-tabmenu div', function (){


    $('#importify-tabmenu div').removeClass("active");
    $(this).addClass('active');
    var activeWidth = $(this).innerWidth();
    var itemPos = $(this).position();
    $("#importify-tabmenu .selector").css({
        "left": ($(this).index() == 0 ? "0px" : (($(this).index() - 1) * 25)+"%"),
        "width": activeWidth + "px"
    });
    $(this).addClass('active')
    $('.textcontainer').slideUp()
    if($(this).attr('title') == 'Home'){
        $('.home-content').slideDown()
    }else if($(this).attr('title') == 'Instructions'){
        $('.instruction-content').slideDown()
    }else if($(this).attr('title') == 'Importbutton'){
        $('.importbutton-content').slideDown()
    }else if($(this).attr('title') == 'Support'){
        $('.support-content').slideDown()
    }else if($(this).attr('title') == 'About Us'){
        $('.about-us-content').slideDown()
    }
})
$(document).on('click', '#close-menu', function (){
    window.close()
})

// Session Active — close session button
$(document).on('click', '.close-session', function () {
    chrome.runtime.sendMessage({ command: "close_menu" }, function () {
        window.close();
    });
});
$(document).on('click', '.close-message', function () {
    window.close();
});

$(document).on("click", ".importify-settings-tabs li",
    function()
    {
        $(".importify-settings-tabs li.active").removeClass("active");
        $(this).addClass("active");
        $(".importify-settings-tab-content-active").removeClass("importify-settings-tab-content-active");
        $("."+$(this).attr("data-target")).addClass("importify-settings-tab-content-active");

    }
);

function setPricingSettingsValues(data)
{
    // Setting dropdown values
    $("#importify-price-markup-type").val(data.markup_type_price);
    $("#importify-price-compare-type").val(data.markup_type_cp);
    $("#importify-price-cents").val(data.cent);

    // Setting Input Values
    $("input[name='importify-price-markup-multiplier-value']").val(data.price);
    $("input[name='importify-price-markup-fixed-value']").val(data.fixed_price);
    $("input[name='importify-price-markup-amount-value']").val(data.amountMarkupPrice);

    $("input[name='importify-price-compare-multiplier-value']").val(data.cp);
    $("input[name='importify-price-compare-fixed-value']").val(data.fixed_cp);
    $("input[name='importify-price-compare-amount-value']").val(data.fixedAmountMarkupPrice);
}

function savePricingSettings()
{
    let settings_data = {};
    settings_data.price                 = $("input[name='importify-price-markup-multiplier-value']").val();
    settings_data.cp                    = $("input[name='importify-price-compare-multiplier-value']").val();
    settings_data.cent                  = $("#importify-price-cents").val();
    settings_data.markup_type_price     = $("#importify-price-markup-type").val();
    settings_data.markup_type_cp        = $("#importify-price-compare-type").val();
    settings_data.fixed_price           = $("input[name='importify-price-markup-fixed-value']").val();
    settings_data.fixed_cp              = $("input[name='importify-price-compare-fixed-value']").val();
    settings_data.amountMarkupPrice     = $("input[name='importify-price-markup-amount-value']").val();
    settings_data.fixedAmountMarkupPrice        =$("input[name='importify-price-compare-amount-value']").val();

    chrome.runtime.sendMessage(
    {
        command: "updatePricingSettings",
        data: JSON.stringify(settings_data)
    },
    function(data)
    {
    });
}

function initPricingSettings()
{
    $(document).on("change", "#importify-price-markup-type",
        function()
        {
            switch ($(this).val())
            {
                case "1":
                    $("input[name='importify-price-markup-multiplier-value']").removeClass("hidden-markup-value");
                    $("input[name='importify-price-markup-fixed-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-markup-amount-value']").addClass("hidden-markup-value");
                    break;
                case "2":
                    $("input[name='importify-price-markup-multiplier-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-markup-fixed-value']").removeClass("hidden-markup-value");
                    $("input[name='importify-price-markup-amount-value']").addClass("hidden-markup-value");
                    break;
                case "3":
                    $("input[name='importify-price-markup-multiplier-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-markup-fixed-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-markup-amount-value']").removeClass("hidden-markup-value");
                    break;
            }

            savePricingSettings();
        }
    );

    $(document).on("change", "#importify-price-compare-type",
        function()
        {
            switch ($(this).val())
            {
                case "1":
                    $("input[name='importify-price-compare-multiplier-value']").removeClass("hidden-markup-value");
                    $("input[name='importify-price-compare-fixed-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-compare-amount-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-compare-multiplier-value']").prop("disabled", false);
                    $("input[name='importify-price-compare-fixed-value']").prop("disabled", false);
                    $("input[name='importify-price-compare-amount-value']").prop("disabled", false);
                    break;
                case "2":
                    $("input[name='importify-price-compare-multiplier-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-compare-fixed-value']").removeClass("hidden-markup-value");
                    $("input[name='importify-price-compare-amount-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-compare-multiplier-value']").prop("disabled", false);
                    $("input[name='importify-price-compare-fixed-value']").prop("disabled", false);
                    $("input[name='importify-price-compare-amount-value']").prop("disabled", false);
                    break;
                case "3":
                    $("input[name='importify-price-compare-multiplier-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-compare-fixed-value']").addClass("hidden-markup-value");
                    $("input[name='importify-price-compare-amount-value']").removeClass("hidden-markup-value");
                    $("input[name='importify-price-compare-multiplier-value']").prop("disabled", false);
                    $("input[name='importify-price-compare-fixed-value']").prop("disabled", false);
                    $("input[name='importify-price-compare-amount-value']").prop("disabled", false);
                    break;
                case "0":
                    $("input[name='importify-price-compare-multiplier-value']").prop("disabled", true);
                    $("input[name='importify-price-compare-fixed-value']").prop("disabled", true);
                    $("input[name='importify-price-compare-amount-value']").prop("disabled", true);
                    break;

            }
            savePricingSettings();
        }
    );

    $(document).on("change", "#importify-price-cents",
        function()
        {
            savePricingSettings();
        }
    );

    $(document).on("change", "input[name='importify-price-compare-multiplier-value']",
        function()
        {
            savePricingSettings();
        }
    );

    $(document).on("change", "input[name='importify-price-compare-fixed-value']",
        function()
        {
            savePricingSettings();
        }
    );

    $(document).on("change", "input[name='importify-price-compare-amount-value']",
        function()
        {
            savePricingSettings();
        }
    );

    $(document).on("change", "input[name='importify-price-markup-multiplier-value']",
        function()
        {
            savePricingSettings();
        }
    );

    $(document).on("change", "input[name='importify-price-markup-fixed-value']",
        function()
        {
            savePricingSettings();
        }
    );

    $(document).on("change", "input[name='importify-price-markup-amount-value']",
        function()
        {
            savePricingSettings();
        }
    );
}

// Handle settings tab switching
$('.importify-settings-tabs li').on('click', function() {
    var target = $(this).data('target');
    $('.importify-settings-tabs li').removeClass('active');
    $(this).addClass('active');
    $('.importify-settings-tab-content').removeClass('importify-settings-tab-content-active');
    $('.' + target).addClass('importify-settings-tab-content-active');
});

// --- START AI Prompt Management ---

// Define default prompts
const defaultPrompts = {
    translateSystem: 'You are a precise eCommerce translator. Your job is to translate the given text word-for-word into the target language, without changing or rewriting it. Keep the structure, formatting, and meaning exactly as in the original text.',
    translateUser: `Translate the following text into {targetLang}, exactly as written.  \n- Do not add, remove, or rewrite anything.  \n- Preserve HTML, line breaks, and formatting.  \n- Return only the translated text — no quotation marks, colons, or extra output.\n\nOriginal text:\n"{text}"`,
    improveTitleSystem: `You are an expert in eCommerce product titles. Your job is to rewrite product titles to make them short, clear, professional, and optimized for online shopping.\n\nFocus on accuracy, readability, and appeal. Avoid false claims or keyword stuffing.\n\nDo not include quotation marks, colons, labels, or any extra formatting — return only the improved title as plain text.`,
    improveTitleUser: `Rewrite the following product title to make it short (max 80 characters), clear, and appealing for online shoppers.\n\nKeep only the essential features and benefits.  \nDo not exaggerate or include brand claims.  \nReturn only the improved title as plain text — no quotation marks, colons, or labels.\n\nOriginal title:\n"{text}"`,
    improveDescSystem: `You are a professional eCommerce copywriter.\n\nYour task is to generate clear, engaging, and benefit-driven product descriptions using valid HTML. The descriptions will be displayed inside a WYSIWYG editor, so the HTML structure must be clean and minimal.\n\nUse the following formatting:\n- <p> for paragraphs\n- <strong> for bold headlines or key phrases\n- <ul> and <li> for bullet points\n\nUse only basic emojis inside <li> elements if appropriate.  \nDo not use markdown, do not wrap anything in triple backticks (\\\`\\\`\\\`), and do not include any explanations or extra text.\n\nReturn only the final HTML output — ready to be rendered as-is.`,
    improveDescUser: `Rewrite the following product description into a clear, professional, and persuasive version, formatted as clean HTML.\n\nFormatting requirements:\n- Wrap the headline in <strong> inside a <p> tag\n- Use <p> tags for body paragraphs\n- Use <ul><li> tags for feature lists (4–5 features max)\n- Use only these emojis (max 5 total): ✅ 📦 💡 📏 🔒 ⏱️ 🛒 ❌ ⚠️ 🧼 — one emoji per bullet\n- Do NOT use markdown or triple backticks (\\\`\\\`\\\`)\n- Do NOT include any explanation or labels — return only the final HTML\n\nReturn valid, minimal HTML that renders correctly in a WYSIWYG editor.\n\nProduct details:\n"{text}"`
};

// Function to load prompts
function loadPrompts() {
    chrome.storage.local.get('customPrompts', function(data) {
        const prompts = data.customPrompts || {};
        
        for (const key in defaultPrompts) {
            const elementId = `prompt-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
            const textarea = document.getElementById(elementId);
            if (textarea) {
                textarea.value = prompts[key] || defaultPrompts[key];
            }
        }
    });
}

// Function to save prompts
function savePrompts() {
    const customPrompts = {};
    let changed = false;
    
    for (const key in defaultPrompts) {
        const elementId = `prompt-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        const textarea = document.getElementById(elementId);
        if (textarea && textarea.value !== defaultPrompts[key]) {
            customPrompts[key] = textarea.value;
            changed = true;
        }
    }
    
    chrome.storage.local.set({ customPrompts: customPrompts }, function() {
        showPromptStatus('Prompts saved successfully!', true);
    });
}

// Function to restore a default prompt
function restoreDefaultPrompt(key) {
    const elementId = `prompt-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    const textarea = document.getElementById(elementId);
    if (textarea) {
        textarea.value = defaultPrompts[key];
        showPromptStatus(`Restored default for ${key}. Click 'Save Prompts' to apply.`, true);
    } else {
    }
}

// Function to show status messages for prompts
function showPromptStatus(message, isSuccess) {
    const statusMessage = document.getElementById('prompt-status-message') || document.getElementById('status-message');
    if (statusMessage) {
        statusMessage.textContent = message;
        statusMessage.className = `importify-status-message ${isSuccess ? 'success' : 'error'}`;
        statusMessage.style.display = 'block';
        
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }
}

// Function to save a single prompt
function saveSinglePrompt(key) {
    const elementId = `prompt-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    const textarea = document.getElementById(elementId);
    const promptSection = textarea.closest('.prompt-section');
    const inlineButtons = promptSection.querySelector('.inline-prompt-buttons');

    if (textarea) {
        const customPrompts = {};
        const currentValue = textarea.value;
        
        // Get current saved prompts
        chrome.storage.local.get('customPrompts', function(data) {
            const savedPrompts = data.customPrompts || {};
            
            if (currentValue !== defaultPrompts[key] && currentValue.trim() !== '') {
                 savedPrompts[key] = currentValue;
            } else {
                // If value is default or empty, remove it from saved prompts
                delete savedPrompts[key]; 
            }
            
            // Save the updated prompts object
            chrome.storage.local.set({ customPrompts: savedPrompts }, function() {
                showPromptStatus(`Prompt for ${key} saved successfully!`, true);
                if (inlineButtons) inlineButtons.classList.add('hidden'); // Hide buttons after save
            });
        });
    } else {
    }
}

// Function to restore a single prompt to default (used by inline button)
function restoreSinglePrompt(key) {
    const elementId = `prompt-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
    const textarea = document.getElementById(elementId);
    const promptSection = textarea.closest('.prompt-section');
    const inlineButtons = promptSection.querySelector('.inline-prompt-buttons');
    
    if (textarea) {
        textarea.value = defaultPrompts[key];
        if (inlineButtons) inlineButtons.classList.add('hidden'); // Hide buttons after restore
        showPromptStatus(`Prompt for ${key} restored to default. Changes will apply on next use.`, true);
        // Optionally save immediately after restore:
        // saveSinglePrompt(key); 
    }
}

// --- END AI Prompt Management ---

$(document).ready(function() {
    // ... existing ready function code ...

    // Add event listeners for textareas to show inline buttons
    const promptTextareas = document.querySelectorAll('.prompt-textarea');
    promptTextareas.forEach(textarea => {
        textarea.addEventListener('input', function() {
            const promptSection = this.closest('.prompt-section');
            const inlineButtons = promptSection.querySelector('.inline-prompt-buttons');
            if (inlineButtons) {
                inlineButtons.classList.remove('hidden');
            }
        });
    });

    // Add event listeners for inline save buttons
    const inlineSaveButtons = document.querySelectorAll('.inline-save-btn');
    inlineSaveButtons.forEach(button => {
        button.addEventListener('click', function() {
            const promptSection = this.closest('.prompt-section');
            const key = promptSection.getAttribute('data-prompt-key');
            if (key) {
                saveSinglePrompt(key);
            }
        });
    });

    // Add event listeners for inline restore buttons
    const inlineRestoreButtons = document.querySelectorAll('.inline-restore-btn');
    inlineRestoreButtons.forEach(button => {
        button.addEventListener('click', function() {
            const promptSection = this.closest('.prompt-section');
            const key = promptSection.getAttribute('data-prompt-key');
            if (key) {
                restoreSinglePrompt(key);
            }
        });
    });

    // Loading logic remains the same, handled by settings.js

});