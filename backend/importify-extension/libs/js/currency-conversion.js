// Currency Conversion functionality for Importify
// Exchange rates last updated: March 31, 2025

// Default exchange rates
const DEFAULT_EXCHANGE_RATES = {
    'AED': 3.67,
    'ARS': 1177.0,
    'AUD': 1.56,
    'BGN': 1.72,
    'BHD': 0.38,
    'BRL': 5.68,
    'CAD': 1.38,
    'CHF': 0.82,
    'CLP': 926.8,
    'CNY': 7.19,
    'COP': 3975.0,
    'CZK': 21.98,
    'DKK': 6.58,
    'EGP': 15.70,
    'EUR': 0.88,
    'GBP': 0.74,
    'HKD': 7.84,
    'HUF': 355.9,
    'IDR': 16333.0,
    'ILS': 3.51,
    'INR': 85.56,
    'ISK': 127.2,
    'JOD': 0.71,
    'JPY': 143.7,
    'KRW': 1378.5,
    'KWD': 0.31,
    'LBP': 1500.0,
    'MAD': 9.57,
    'MXN': 19.29,
    'MYR': 4.26,
    'NOK': 10.18,
    'NZD': 1.68,
    'PEN': 3.78,
    'PHP': 55.74,
    'PKR': 281.2,
    'PLN': 3.75,
    'QAR': 3.64,
    'RON': 4.46,
    'SAR': 3.75,
    'SEK': 9.59,
    'SGD': 1.29,
    'THB': 32.84,
    'TRY': 39.24,
    'TWD': 32.55,
    'VND': 24000.0,
    'ZAR': 17.90
};

// Currency symbols mapping
const CURRENCY_SYMBOLS = {
    'EUR': '€',
    'GBP': '£',
    'CAD': 'C$',
    'AUD': 'A$',
    'JPY': '¥',
    'CNY': '¥',
    'INR': '₹',
    'THB': '฿',
    'ILS': '₪',
    'USD': '$',
    'CHF': 'Fr',
    'HKD': 'HK$',
    'SGD': 'S$',
    'VND': '₫',
    'SAR': 'SR',
    'AED': 'د.إ',
    'QAR': 'QR',
    'KWD': 'KD',
    'BHD': 'BD',
    'EGP': 'E£',
    'JOD': 'JD',
    'LBP': 'L£',
    'MAD': 'MAD'
};

// Currency names
const CURRENCY_NAMES = {
    'EUR': 'Euro',
    'GBP': 'British Pound',
    'CAD': 'Canadian Dollar',
    'AUD': 'Australian Dollar',
    'JPY': 'Japanese Yen',
    'CNY': 'Chinese Yuan',
    'INR': 'Indian Rupee',
    'THB': 'Thai Baht',
    'ILS': 'Israeli Shekel',
    'USD': 'US Dollar',
    'CHF': 'Swiss Franc',
    'HKD': 'Hong Kong Dollar',
    'SGD': 'Singapore Dollar',
    'VND': 'Vietnamese Dong',
    'SAR': 'Saudi Riyal',
    'AED': 'UAE Dirham',
    'QAR': 'Qatari Riyal',
    'KWD': 'Kuwaiti Dinar',
    'BHD': 'Bahraini Dinar',
    'EGP': 'Egyptian Pound',
    'JOD': 'Jordanian Dinar',
    'LBP': 'Lebanese Pound',
    'MAD': 'Moroccan Dirham'
};

// Symbol to currency code mapping (for detection)
const SYMBOL_TO_CURRENCY = {
    '€': 'EUR',
    '£': 'GBP',
    'C$': 'CAD',
    'CA$': 'CAD',
    'A$': 'AUD',
    'AU$': 'AUD',
    '¥': 'JPY', // Note: This could be JPY or CNY
    'JP¥': 'JPY',
    '円': 'JPY',
    'CN¥': 'CNY',
    '₹': 'INR',
    '฿': 'THB',
    '₪': 'ILS',
    '$': 'USD',
    'Fr': 'CHF',
    'HK$': 'HKD',
    'S$': 'SGD',
    '₫': 'VND',
    'SR': 'SAR',
    'د.إ': 'AED',
    'QR': 'QAR',
    'KD': 'KWD',
    'BD': 'BHD',
    'E£': 'EGP',
    'JD': 'JOD',
    'L£': 'LBP',
    'MAD': 'MAD'
};

// Initialize state variables
let importifyCurrencyConversionEnabled = false;
let importifyOriginalCost = 0;
let importifyCurrentExchangeRate = 1.0000;
let importifyCurrentSourceCurrency = 'USD';

// Load saved exchange rates from localStorage or use defaults
function loadExchangeRates() {
    const savedRates = localStorage.getItem('importify_exchange_rates');
    
    // If saved rates exist, merge them with the default rates
    // This ensures that new currencies in the default rates are always available
    if (savedRates) {
        const savedRatesObj = JSON.parse(savedRates);
        // Create a new object with default rates
        const mergedRates = {...DEFAULT_EXCHANGE_RATES};
        
        // Only use saved rates if they exist
        for (const currency in savedRatesObj) {
            if (savedRatesObj[currency]) {
                mergedRates[currency] = savedRatesObj[currency];
            }
        }
        
        return mergedRates;
    }
    
    // If no saved rates, return the default rates
    return {...DEFAULT_EXCHANGE_RATES};
}

// Save exchange rates to localStorage
function saveExchangeRates(rates) {
    localStorage.setItem('importify_exchange_rates', JSON.stringify(rates));
}

// Detect currency from price string
function detectCurrencyFromPrice(priceString) {
    if (!priceString) return null;
    
    for (const symbol in SYMBOL_TO_CURRENCY) {
        if (priceString.includes(symbol)) {
            return SYMBOL_TO_CURRENCY[symbol];
        }
    }
    
    // Check for USD variants
    if (priceString.includes('$') || priceString.includes('USD')) {
        return 'USD'; // Default to USD if $ is found
    }
    
    return null;
}

// Load currency conversion state — always starts with USD (no conversion)
function loadCurrencyConversionState() {
    var $currencySelect = $('#source_currency');
    var hasMultipleSelect = $currencySelect.data('multipleSelect');

    // Always default to USD on load — user selects currency per session
    importifyCurrentSourceCurrency = 'USD';
    if (hasMultipleSelect) {
        $currencySelect.multipleSelect('setSelects', ['USD']);
    } else {
        $currencySelect.val('USD');
    }
    importifyCurrencyConversionEnabled = false;
    $('#currency_conversion_toggle').prop('checked', false);

    // Load exchange rates (for when user selects a non-USD currency)
    const rates = loadExchangeRates();
    importifyCurrentExchangeRate = rates[importifyCurrentSourceCurrency] || 1.0;

    // Update the UI (hides exchange rate, no conversion)
    updateCurrencyConversionUI();
}

// Detect currency from the current page
function detectCurrencyFromPage() {
    // Try to get the original price element from the page
    let priceElements = document.querySelectorAll('.price, .product-price, [itemprop="price"]');
    
    if (priceElements.length === 0) {
        // Fallback to any element that might contain price
        priceElements = document.querySelectorAll('[class*="price"]');
    }
    
    for (const el of priceElements) {
        const currency = detectCurrencyFromPrice(el.textContent);
        if (currency) return currency;
    }
    
    return null;
}

// Currency state is not persisted — resets to USD on each new product
function saveCurrencyConversionState() {
    // No-op: currency selection should not persist between products
}

// Update the currency symbol in the input field
function updateCurrencySymbol() {
    if (importifyCurrencyConversionEnabled && importifyCurrentSourceCurrency) {
        // No longer showing the currency symbol in the input field
        $('.currency-symbol').text('');
        
        // Only update the source currency text in the explanation if not USD
        // For USD, we display a different message entirely
        if (importifyCurrentSourceCurrency !== 'USD') {
            const currencyName = CURRENCY_NAMES[importifyCurrentSourceCurrency] || importifyCurrentSourceCurrency;
            $('#source-currency-text').text(currencyName);
        }
    } else {
        $('.currency-symbol').text('');
    }
}

// Update the converted cost display
function updateConvertedCostDisplay() {
    if (importifyCurrencyConversionEnabled && importifyCurrentSourceCurrency !== 'USD') {
        var currentCost = parseFloat($('#costInShop').val());
        if (importifyOriginalCost > 0 && importifyCurrentExchangeRate > 0 && currentCost > 0) {
            var direction = getCostConversionDirection();
            var rate = Number(importifyCurrentExchangeRate);
            var original = Number(importifyOriginalCost);
            var formula;

            if (direction === 'multiply') {
                // originalCost (USD) × rate = convertedCost (foreign)
                formula = `$${original} × ${rate} = ${currentCost.toFixed(2)}`;
            } else {
                // originalCost (foreign) ÷ rate = convertedCost (USD)
                formula = `${original} ÷ ${rate} = ${currentCost.toFixed(2)}`;
            }

            $('#converted-cost-value').html(formula);
            $('#converted-cost-container').show();
            $('#converted-cost-container div').html('');
        } else {
            $('#converted-cost-container').hide();
        }
    } else {
        $('#converted-cost-container').hide();
    }
}


// Update the UI based on the current state
function updateCurrencyConversionUI() {
    if (importifyCurrentSourceCurrency !== 'USD') {
        // Non-USD: show exchange rate
        $('#exchange_rate_container').show();
        $('#exchange_rate').val(Number(importifyCurrentExchangeRate).toFixed(4));

        // Restore original cost before re-applying with new direction
        if (importifyOriginalCost > 0) {
            $('#costInShop').val(Number(importifyOriginalCost).toFixed(2));
        }
        // Apply conversion based on multiply/divide setting
        applyExchangeRateToProductCost();
        updateConvertedCostDisplay();
        updateCurrencySymbol();
        updateCostBehaviorExample();
    } else {
        // USD: hide exchange rate, no conversion
        $('#exchange_rate_container').hide();
        $('#converted-cost-container').hide();
        $('.currency-symbol').text('');

        // If we had previously applied a conversion, revert to original cost
        if (importifyOriginalCost > 0) {
            restoreOriginalProductCost();
        }
        updateCostBehaviorExample();
    }
}

// Get the conversion direction: 'multiply' or 'divide'
function getCostConversionDirection() {
    return $('#cost_currency_behavior').val() || 'multiply';
}

// Update the example text below the toggle in Settings
function updateCostBehaviorExample() {
    var direction = getCostConversionDirection();
    var rate = importifyCurrentExchangeRate || 0;
    var cur = importifyCurrentSourceCurrency || 'USD';
    var cost = importifyOriginalCost || parseFloat($('#costInShop').val()) || 0;
    var el = $('#cost_behavior_example');
    if (!el.length) return;

    if (cur === 'USD' || rate === 0 || cost === 0) {
        el.text('Select a currency on the Product tab to see a preview.');
        return;
    }

    if (direction === 'multiply') {
        var result = (cost * rate).toFixed(2);
        el.html(cost + ' × ' + rate + ' = <strong>' + result + ' ' + cur + '</strong> — Marketplace price is in USD, converting to ' + cur);
    } else {
        var result = (cost / rate).toFixed(2);
        el.html(cost + ' ÷ ' + rate + ' = <strong>' + result + ' USD</strong> — Marketplace price is in ' + cur + ', converting to USD');
    }
}

// Apply the exchange rate to the product cost
function applyExchangeRateToProductCost() {
    // Only apply conversion if a real currency is selected (not the placeholder USD)
    if (!importifyCurrencyConversionEnabled || importifyCurrentSourceCurrency === 'USD') {
        return;
    }

    const costInShop = $('#costInShop');
    const currentCost = parseFloat(costInShop.val());

    // Store original cost if we haven't already
    if (importifyOriginalCost === 0 && currentCost > 0) {
        importifyOriginalCost = currentCost;
    }

    // Calculate and set the converted cost based on direction
    if (importifyOriginalCost > 0 && importifyCurrentExchangeRate > 0) {
        var direction = getCostConversionDirection();
        var convertedCost;

        if (direction === 'multiply') {
            // Cost × Rate: marketplace price is USD, convert to target currency
            convertedCost = (Number(importifyOriginalCost) * Number(importifyCurrentExchangeRate)).toFixed(2);
        } else {
            // Cost ÷ Rate: marketplace price is in foreign currency, convert to USD
            convertedCost = (Number(importifyOriginalCost) / Number(importifyCurrentExchangeRate)).toFixed(2);
        }

        costInShop.val(convertedCost);
        updateConvertedCostDisplay();
        addPriceMultipler();
    }
}

// Restore the original product cost
function restoreOriginalProductCost() {
    if (importifyOriginalCost > 0) {
        $('#costInShop').val(Number(importifyOriginalCost).toFixed(2));
        importifyOriginalCost = 0;
        
        // Update the pricing based on the original cost
        addPriceMultipler();
    }
}

// Update the exchange rate
function updateExchangeRate() {
    const newRate = parseFloat($('#exchange_rate').val());
    
    if (newRate > 0) {
        // Update the current rate
        importifyCurrentExchangeRate = newRate;
        
        // Save the updated rate to localStorage
        const rates = loadExchangeRates();
        rates[importifyCurrentSourceCurrency] = newRate;
        saveExchangeRates(rates);
        
        // Apply the new rate to the product cost
        applyExchangeRateToProductCost();
    }
}

// Automatically update exchange rate when currency changes
function updateExchangeRateFromSelection() {
    const rates = loadExchangeRates();
    importifyCurrentExchangeRate = rates[importifyCurrentSourceCurrency] || 1.0;
    $('#exchange_rate').val(Number(importifyCurrentExchangeRate).toFixed(4));
    
    // Update symbol and apply the conversion
    updateCurrencySymbol();
    applyExchangeRateToProductCost();
}

// Get the converted cost in USD (for use in pricing calculations)
function getConvertedCostUSD() {
    if (importifyCurrencyConversionEnabled && importifyOriginalCost > 0 && importifyCurrentExchangeRate > 0) {
        if (importifyCurrentSourceCurrency === 'USD') {
            return importifyOriginalCost;
        }
        var direction = getCostConversionDirection();
        if (direction === 'multiply') {
            // We multiplied to get foreign currency — original cost is already USD
            return importifyOriginalCost;
        } else {
            // We divided to get USD — original was in foreign currency
            return importifyOriginalCost / importifyCurrentExchangeRate;
        }
    } else {
        return parseFloat($('#costInShop').val());
    }
}

// Show notification message
function showSaveNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'save-notification';
    notification.textContent = message;
    notification.style.position = 'fixed';
    notification.style.bottom = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.backgroundColor = type === 'success' ? 'rgba(76, 175, 80, 0.9)' : 'rgba(244, 67, 54, 0.9)';
    notification.style.color = 'white';
    notification.style.padding = '12px 24px';
    notification.style.borderRadius = '4px';
    notification.style.fontSize = '14px';
    notification.style.fontWeight = 'bold';
    notification.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
    notification.style.transition = 'opacity 0.3s ease-in-out';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Auto-fetch rates if stale (older than 24 hours or never fetched)
function autoFetchRatesIfNeeded() {
    const lastUpdate = localStorage.getItem('importify_last_rate_update');
    const now = Date.now();
    const ONE_DAY = 24 * 60 * 60 * 1000;

    if (!lastUpdate || (now - parseInt(lastUpdate)) >= ONE_DAY) {
        // Fetch silently in the background
        fetchLatestRates().then(success => {
            if (success) {
                localStorage.setItem('importify_last_rate_update', now.toString());

                // If currency conversion is active, refresh the displayed rate
                if (importifyCurrencyConversionEnabled && importifyCurrentSourceCurrency !== 'USD') {
                    const rates = loadExchangeRates();
                    const currentRate = rates[importifyCurrentSourceCurrency] || 1.0;
                    importifyCurrentExchangeRate = currentRate;
                    $('#exchange_rate').val(Number(currentRate).toFixed(4));
                    applyExchangeRateToProductCost();
                }
            }
        });
    }
}

// Initialize event listeners for currency conversion
function initCurrencyConversion() {
    // Force an update of stored rates to ensure latest defaults are used
    updateStoredRatesWithLatestDefaults();

    // Load saved state (multipleSelect plugin is already initialized in init_gui)
    loadCurrencyConversionState();

    // Auto-fetch fresh rates if stale (daily)
    autoFetchRatesIfNeeded();

    // Change source currency — the single control for currency conversion
    $('body').on('change', '#source_currency', function() {
        // Plan gate: if dropdown has limited_options class, block non-USD selection
        if ($(this).hasClass('limited_options')) {
            const selectedCurrency = $(this).val();
            if (selectedCurrency !== 'USD') {
                // Revert to USD and show upgrade modal
                var $sel = $(this);
                if ($sel.data('multipleSelect')) {
                    $sel.multipleSelect('setSelects', ['USD']);
                } else {
                    $sel.val('USD');
                }
                createMenu('upgrade', 'This option is available only on the premium and gold plan');
                return false;
            }
        }

        const selectedCurrency = $(this).val();
        const previousCurrency = importifyCurrentSourceCurrency;
        importifyCurrentSourceCurrency = selectedCurrency;

        if (selectedCurrency !== 'USD') {
            // Non-USD: enable conversion, auto-check hidden toggle
            importifyCurrencyConversionEnabled = true;
            $('#currency_conversion_toggle').prop('checked', true);

            // Capture original cost when switching from USD to a real currency
            if (previousCurrency === 'USD') {
                const currentCost = parseFloat($('#costInShop').val());
                if (currentCost > 0) {
                    importifyOriginalCost = currentCost;
                }
            }
        } else {
            // USD: disable conversion, uncheck hidden toggle
            importifyCurrencyConversionEnabled = false;
            $('#currency_conversion_toggle').prop('checked', false);
        }

        // Save state
        saveCurrencyConversionState();

        // Update UI
        if (selectedCurrency !== 'USD') {
            // Load the correct exchange rate for the selected currency, then update UI
            var rates = loadExchangeRates();
            importifyCurrentExchangeRate = rates[selectedCurrency] || 1.0;
            $('#exchange_rate').val(Number(importifyCurrentExchangeRate).toFixed(4));
            updateCurrencyConversionUI();
        } else {
            // Switching to USD — just update UI (hides rate, restores cost)
            updateCurrencyConversionUI();
        }
    });

    // Handle product cost changes
    $('body').on('change', '#costInShop', function() {
        if (importifyCurrencyConversionEnabled) {
            const newCost = parseFloat($(this).val());
            if (newCost > 0 && importifyCurrentExchangeRate > 0) {
                if (importifyCurrentSourceCurrency === 'USD') {
                    importifyOriginalCost = newCost;
                } else {
                    // Convert from USD back to supplier currency
                    importifyOriginalCost = (newCost * Number(importifyCurrentExchangeRate)).toFixed(2);
                }
                updateConvertedCostDisplay();
            }
        }
    });

}

// Ensure stored rates are updated with the latest defaults
function updateStoredRatesWithLatestDefaults() {
    const savedRatesStr = localStorage.getItem('importify_exchange_rates');
    
    let ratesToSave = {...DEFAULT_EXCHANGE_RATES}; // Start with defaults
    let needsSave = false;

    if (savedRatesStr) {
        const savedRates = JSON.parse(savedRatesStr);
        // Merge saved rates into the defaults, overwriting defaults with saved values
        ratesToSave = {...ratesToSave, ...savedRates};
        
        // Check if any new currency was added from defaults that wasn't saved
        for (const currency in DEFAULT_EXCHANGE_RATES) {
            if (savedRates[currency] === undefined) {
                needsSave = true; // Need to save if a new default currency was added
                break;
            }
        }
        // Optional: Add more sophisticated checks here if needed to force updates 
        // for specific default rate changes, but avoid simple !== comparison 
        // that might trigger overwrites unnecessarily.

    } else {
        // No saved rates exist, so we definitely need to save the defaults.
        needsSave = true;
    }
    
    // If we determined a save is needed (either first time or new defaults added)
    if (needsSave) {
        saveExchangeRates(ratesToSave); // Save the potentially merged rates
    }
}

// Add this CSS to the top of the file
const style = document.createElement('style');
style.textContent = `
    .spin {
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// initCurrencyConversion() is called from importifyCreateAddButton() in new_gui_functions.js
// Removed duplicate $(document).ready call that caused double event binding

// Fetch latest rates from Frankfurter API
async function fetchLatestRates() {
    try {
        const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Store rates directly without inverting (USD -> other currency)
        const newRates = {};
        for (const [currency, rate] of Object.entries(data.rates)) {
            // Use rates as they are - USD to other currency
            newRates[currency] = Number(rate).toFixed(4);
        }
        // Add USD rate
        newRates['USD'] = 1.0000;
        
        // Save the new rates
        saveExchangeRates(newRates);
        
        // Update the UI if needed
        if (importifyCurrencyConversionEnabled) {
            updateCurrencyConversionUI();
        }
        
        return true;
    } catch (error) {
        showSaveNotification(`Error: ${error.message}`, 'error');
        return false;
    }
} 