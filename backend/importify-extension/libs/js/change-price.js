//change
var importifyProductoriginalPrice = 0;
var importifyProductPriceDifference = 0;
var $variantsPrices, $key, $variantPrice;

$('body').on('keyup, change', '#shadow #oldPriceInputElm, #shadow #markupType_cp, #shadow #price-cent, #shadow #markup_cp_input', function () {
    $('#shadow #oldPriceInputElm').attr('style', '');
});

$('body').on('keyup, change', '#shadow #priceInputElm, #shadow #markupType_price, #shadow #price-cent, #shadow #markup_price_input', function () {
    $('#shadow #priceInputElm').attr('style', '');
});


$('body').on('change', '#shadow #nameAll', function () {
   $(this).attr('style', '');
});



// Old direct handlers removed - now handled via #markup_price_input / #markup_cp_input sync

$('body').on('change', '#shadow #price-cent', function () {
    var cost = parseFloat($('#costInShop').val());
    var price_cent = $(this).val();
    importifyPriceCent = price_cent;
    // Persist cross-origin so cents setting survives site changes & backend overwrites
    localStorage.setItem('PriceEnding', price_cent === 'off' ? '' : price_cent);
    syncPricingToBackend();
    if(price_cent == 'off'){
        if($('#markupType_price').val() == 1){
            var multiplePrice = parseFloat($('#shadow .price-percentage').val());
            var multiplePriceCalc = parseFloat(cost*0.01*multiplePrice).toFixed(2);

            var multipleCp = parseFloat($('#shadow .compare-price').val());
            var multipleCpCalc = parseFloat(cost*0.01*multipleCp).toFixed(2);

            $('#priceInputElm').val(multiplePriceCalc);
            $('#oldPriceInputElm').val(multipleCpCalc);
        } else if($('#markupType_price').val() == 2){
            var fixedPrice = parseFloat($('#shadow .fixed_price').val());
            var fixedPriceCalc = parseFloat(cost/100*fixedPrice+cost).toFixed(2);

            var fixedCp = parseFloat($('#shadow .fixed_cp').val());
            var fixedCpCalc = parseFloat(cost/100*fixedCp+cost).toFixed(2);

            $('#shadow #priceInputElm').val(fixedPriceCalc);
            $('#shadow #oldPriceInputElm').val(fixedCpCalc);

        }
        else
        {
            var standard_price = $("#costInShop").val().split(".");
            var price_on_store = $("#priceInputElm").val().split(".");
            var price_on_compare = $("#oldPriceInputElm").val().split(".");
            var decimals = standard_price.length > 1 ? standard_price[1] : "00";
            var new_price_on_store = price_on_store[0]+"."+decimals;
            var new_price_on_compare = price_on_compare[0]+"."+decimals;
            $("#priceInputElm").val(parseFloat(new_price_on_store));
            $("#oldPriceInputElm").val(parseFloat(new_price_on_compare));
        }
    }
    else {
        price_cent = parseInt(price_cent);
        var start_price = parseInt($('#priceInputElm').val());
        var start_cp = parseInt($('#oldPriceInputElm').val());

        var change_val = start_price+price_cent*0.01;
        change_val = parseFloat(change_val).toFixed(2);
        var change_cp = start_cp+price_cent*0.01;
        change_cp = parseFloat(change_cp).toFixed(2);

        $('#priceInputElm').val(change_val);
        $('#oldPriceInputElm').val(change_cp);

        if($('#shadow #price_switch').prop('checked')) {
            $variantsPrices = $('#shadow #var_price table > tbody > tr.variant_price');
            if(!$variantsPrices.length) {
                $variantsPrices = $('#shadow #var_price div.variant_price');
            }
            $variantsPrices.each(function () {
                $key = $(this).attr('data-key');
                if($(this).find('label').length) {
                    $key = $(this).find('label').attr('class');
                }

                if($key !== undefined) {
                    $variantPrice = $(this).find('.variant_price_'+$key);
                    if($variantPrice.length) {
                        var variant_starting_val = $variantPrice.attr('variant-price');
                        if(variant_starting_val == undefined || !variant_starting_val.length) {
                            variant_starting_val = $variantPrice.val()
                        }
                        var change_variant_price = parseInt(variant_starting_val)+price_cent*0.01;
                        $variantPrice.val(parseFloat(change_variant_price).toFixed(2));
                    }
                }
            });
        }
    }

    // Recalculate using new sync functions
    syncPriceMarkup();
    if ($('#shadow #compare_price_enabled').length && $('#shadow #compare_price_enabled').prop('checked')) {
        syncCpMarkup();
    }
});

$('body').on('click', "#shadow .input-disabled-click",
    function()
    {
        if($("#shadow #costInShop").hasClass("input-disabled"))
        {
            chrome.runtime.sendMessage({
                command: "remeberEditBox",
                action: "get"
                }, 
                function (result) 
                {
                    if(result.show_box)
                    {
                        $("#shadow #price_edit_modal").attr("style","display:inline-flex;");
                    }
                    else
                    {
                        $("#shadow #costInShop").removeClass("input-disabled");
                        $("#shadow .input-disabled-click").remove();
                    }
                }
            );
        }
    }
);

$('body').on('change', "#shadow #costInShop",
    function()
    {
            if(importifyProductoriginalPrice > parseFloat($(this).val()))
            {
                importifyProductPriceDifference = (importifyProductoriginalPrice - parseFloat($(this).val()))*-1;
            }
            else
            {
                importifyProductPriceDifference = parseFloat($(this).val()) - importifyProductoriginalPrice;
            }

            importifyProductoriginalPrice = parseFloat($(this).val());

            if(iOfferClassLoaded)
            {
                for (var i = 0; i < iOfferClass.product.product.variants.length; i++) 
                {
                    if(typeof(iOfferClass.product.product.variants[i].price) == "string")
                    {
                        iOfferClass.product.product.variants[i].price = parseFloat(iOfferClass.product.product.variants[i].price);
                    }

                    if(typeof(iOfferClass.product.product.variants[i].compare_at_price) == "string")
                    {
                        iOfferClass.product.product.variants[i].compare_at_price = parseFloat(iOfferClass.product.product.variants[i].compare_at_price);
                    }
                    
                    iOfferClass.product.product.variants[i].price += parseFloat(importifyProductPriceDifference.toFixed(2));
                    iOfferClass.product.product.variants[i].compare_at_price += parseFloat(importifyProductPriceDifference.toFixed(2));
                }
            }
            else
            {
                for (var i = 0; i < product.product.variants.length; i++) 
                {
                    if(typeof(product.product.variants[i].price) == "string")
                    {
                        product.product.variants[i].price = parseFloat(product.product.variants[i].price);
                    }

                    if(typeof(product.product.variants[i].compare_at_price) == "string")
                    {
                        product.product.variants[i].compare_at_price = parseFloat(product.product.variants[i].compare_at_price);
                    }
                    
                    product.product.variants[i].price += parseFloat(importifyProductPriceDifference.toFixed(2));
                    product.product.variants[i].compare_at_price += parseFloat(importifyProductPriceDifference.toFixed(2));
                }
            }

            if($("#price_switch").is(":checked"))
            {
                $('#shadow #var_price table > tbody > tr.variant_price').each(
                    function()
                    {
                        if($(this).find("input[class*='variant_price_']").length > 0)
                        {
                            let tmp_variant_price = parseFloat($(this).find("input[class*='variant_price_']").attr("variant-price"));
                            tmp_variant_price += parseFloat(importifyProductPriceDifference.toFixed(2));
                            $(this).find("input[class*='variant_price_']").attr("variant-price",tmp_variant_price);

                        }
                    }
                );
            }

            manualPriceUpdate();
    }
);

function importifyUpdateVariantPrices()
{
    priceInputElmUpdate = false;
    inputKeyup = false;
    var price = parseFloat($('#shadow #costInShop').val());
    importifyPriceInputElmValue = parseFloat($('#shadow #priceInputElm').val());
    if(!isNaN(price) && !isNaN(importifyPriceInputElmValue)) {
        var fixedPrice = 0;
        if(importifyPriceInputElmValue-price > 0 && price > 0) {
            fixedPrice = (importifyPriceInputElmValue-price)*100/price;
        }
        else
        {
            fixedPrice = importifyPriceInputElmValue;
        }

        if($('#shadow #markupType_price').val() == 1 ) {
            $('#shadow .price-percentage').val(parseFloat(importifyPriceInputElmValue*100/price).toFixed(2));
            pricePercentage(null, $('#shadow .price-percentage'));
        } else if($('#shadow #markupType_price').val() == 2) {
            $('#shadow .fixed_price').val(parseFloat(fixedPrice).toFixed(2));
            fixedPriceKeyup(null, $('#shadow .fixed_price'));
        }
        else if($('#shadow #markupType_price').val() == 3)
        {
             amountPrice(null, $('#shadow .amountMarkupPrice'));
        }
    }
}

// --- NEW: Unified pricing rules handlers ---

// Price markup type change
$('body').on('change', '#shadow #markupType_price', function() {
    var type = $(this).val();
    importifyMarkupTypePrice = type;
    localStorage.setItem('MarkupTypePrice', type);
    syncPricingToBackend();

    // Update suffix ($ for Fixed Amount, % for others)
    $('#shadow #markup_price_input').closest('.pricing-rule-input-wrap')
        .find('.pricing-rule-suffix').text(type == 3 ? '$' : '%');

    // Load saved value for this type
    var savedValue = getSavedMarkupValue('price', type);
    $('#shadow #markup_price_input').val(savedValue);

    // Sync to hidden input and recalculate
    syncPriceMarkup();
});

// Compare-at markup type change
$('body').on('change', '#shadow #markupType_cp', function() {
    var type = $(this).val();
    localStorage.setItem('markup_type_cp', type);

    // Update suffix
    $('#shadow #markup_cp_input').closest('.pricing-rule-input-wrap')
        .find('.pricing-rule-suffix').text(type == 3 ? '$' : '%');

    // Load saved value for this type
    var savedValue = getSavedMarkupValue('cp', type);
    $('#shadow #markup_cp_input').val(savedValue);

    // Sync to hidden input and recalculate
    syncCpMarkup();
});

// Single input handler for price
$('body').on('keyup change', '#shadow #markup_price_input', function() {
    priceInputElmUpdate = true;
    syncPriceMarkup();
});

// Single input handler for compare-at
$('body').on('keyup change', '#shadow #markup_cp_input', function() {
    oldPriceInputElmUpdate = true;
    syncCpMarkup();
});

// Compare-at toggle (enable/disable)
$('body').on('change', '#shadow #compare_price_enabled', function() {
    var enabled = $(this).prop('checked');
    if (!enabled) {
        $('#shadow #compare-price-controls').css('opacity', '0.4');
        $('#shadow #compare-price-controls').find('select, input').prop('disabled', true);
        $('#shadow #oldPriceInputElm').prop('disabled', true);
        $('#shadow #oldPriceInputElm').val('');
        $('#shadow #cp-formula-preview').text('');
        // Hide compare-at field in Pricing & Currency section
        $('#shadow #cap').hide();
        localStorage.setItem('markup_type_cp', '0');
        syncPricingToBackend();
    } else {
        $('#shadow #compare-price-controls').css('opacity', '1');
        $('#shadow #compare-price-controls').find('select, input').prop('disabled', false);
        $('#shadow #oldPriceInputElm').prop('disabled', false);
        // Show compare-at field in Pricing & Currency section
        $('#shadow #cap').show();
        // Restore type and value if fields are empty (e.g. first toggle-on)
        var cpType = validMarkupType($('#shadow #markupType_cp').val());
        $('#shadow #markupType_cp').val(cpType);
        if (!$('#shadow #markup_cp_input').val()) {
            $('#shadow #markup_cp_input').val(getSavedMarkupValue('cp', cpType));
            $('#shadow #markup_cp_input').closest('.pricing-rule-input-wrap')
                .find('.pricing-rule-suffix').text(cpType == 3 ? '$' : '%');
        }
        syncCpMarkup();
        localStorage.setItem('markup_type_cp', cpType);
        syncPricingToBackend();
    }
});

$('body').on('keyup, change', '#shadow #oldPriceInputElm', oldPriceInputElm);

$('body').on('keyup, change', '#shadow #priceInputElm', priceInputElm);

/** @functions start */

var inputKeyup = true;

function pricePercentage(e , $self) {
    if(!$self) {
        priceInputElmUpdate = true;
        $self = $(this);
    }
    var starting_val = parseFloat($('#costInShop').val());
    var value = $self.val();
    importifyPricePercentage = $self.val();
    if($('#shadow #price_switch').prop('checked')) {
        $variantsPrices = $('#shadow #var_price table > tbody > tr.variant_price');
        if(!$variantsPrices.length) {
            $variantsPrices = $('#shadow #var_price div.variant_price');
        }
        $variantsPrices.each(function () {
            $key = $(this).attr('data-key');
            if($(this).find('label').length) {
                $key = $(this).find('label').attr('class');
            }

            if($key !== undefined) {
                $variantPrice = $(this).find('.variant_price_'+$key);
                if($variantPrice.length) {
                    // if(!isNaN(parseFloat(importifyPriceInputElmValue))) {
                    //     $variantPrice.val(parseFloat(importifyPriceInputElmValue).toFixed(2))
                    // } else {
                        var variant_starting_val = $variantPrice.attr('variant-price');
                        if($("#shadow #currency_conversion_toggle").is(":checked"))
                        {
                            variant_starting_val = calculateCurrencyPrice($variantPrice.attr('variant-price'));
                        }
                        else
                        {
                            if(variant_starting_val == undefined || !variant_starting_val.length) {
                                variant_starting_val = $variantPrice.val()
                            }
                        }

                        $variantPrice.val(parseFloat(changePricePercentageResult(value, variant_starting_val)).toFixed(2));
                    // }
                }
            }
        });
    }
    if(inputKeyup) {
        importifyPriceInputElmValue = ''
        $('#priceInputElm').val(parseFloat(changePricePercentageResult(value, starting_val)).toFixed(2));
        if($('.priceElm').length){
            $('.priceElm').each(function () {
                $(this).val(parseFloat(changePricePercentageResult(value, starting_val)).toFixed(2));
            })

        }
    } else {
        inputKeyup = true;
    }
    var pmVal = $('.price-percentage').val();
    if(pmVal != null && pmVal !== '') localStorage.setItem('PriceMarkup', pmVal);
}




function amountPrice(e , $self) {
    if(!$self) {
        priceInputElmUpdate = true;
        $self = $(this);
    }
    var starting_val = parseFloat($('#costInShop').val());
    var value = $self.val();
    importifyPricePercentage = $self.val();
    if($('#shadow #price_switch').prop('checked')) {
        $variantsPrices = $('#shadow #var_price table > tbody > tr.variant_price');
        if(!$variantsPrices.length) {
            $variantsPrices = $('#shadow #var_price div.variant_price');
        }
        $variantsPrices.each(function () {
            $key = $(this).attr('data-key');
            if($(this).find('label').length) {
                $key = $(this).find('label').attr('class');
            }

            if($key !== undefined) {
                $variantPrice = $(this).find('.variant_price_'+$key);
                if($variantPrice.length) {
                    // if(!isNaN(parseFloat(importifyPriceInputElmValue))) {
                    //     $variantPrice.val(parseFloat(importifyPriceInputElmValue).toFixed(2))
                    // } else {
                        var variant_starting_val = $variantPrice.attr('variant-price');
                        if($("#shadow #currency_conversion_toggle").is(":checked"))
                        {
                            variant_starting_val = calculateCurrencyPrice($variantPrice.attr('variant-price'));
                        }
                        else
                        {
                            if(variant_starting_val == undefined || !variant_starting_val.length) {
                                variant_starting_val = $variantPrice.val()
                            }
                        }
                        $variantPrice.val(parseFloat(changePriceAmountResult(value, variant_starting_val)).toFixed(2));
                    // }
                }
            }
        });
    }


    if(inputKeyup) {
        importifyPriceInputElmValue = ''
        $('#priceInputElm').val(parseFloat(changePriceAmountResult(value, starting_val)).toFixed(2));
        if($('.priceElm').length){
            $('.priceElm').each(function () {
                $(this).val(parseFloat(changePriceAmountResult(value, starting_val)).toFixed(2));
            })

        }
    } else {
        inputKeyup = true;
    }


   /* if(inputKeyup) {
        importifyPriceInputElmValue = '';
        let val = parseFloat($('#costInShop').val());

        if(value){
            $('#priceInputElm').val(parseFloat(value) + val);
        }else{
            $('#priceInputElm').val(val);

        }

    } else {
        inputKeyup = true;
    }*/
    //lhazma
    localStorage.setItem('amountMarkupPrice', $('#shadow .amountMarkupPrice').val());
}

function comparePrice(e, $self) {
    if(!$self) {
        oldPriceInputElmUpdate = true;
        $self = $(this);
    }
    var value = $self.val();
    var price = $('#shadow #costInShop').val();

    if(value != null && value !== '') localStorage.setItem('ComparePrice',value);

    if($('#shadow #price_switch').prop('checked')) {
        $variantsPrices = $('#shadow #var_price table > tbody > tr.variant_price');
        if(!$variantsPrices.length) {
            $variantsPrices = $('#shadow #var_price div.variant_price');
        }
        $variantsPrices.each(function () {
            $key = $(this).attr('data-key');
            if($(this).find('label').length) {
                $key = $(this).find('label').attr('class');
            }

            if($key !== undefined) {
                $variantPrice = $(this).find('.variant_price_'+$key);
                if($variantPrice.length) {
                    // if(!isNaN(parseFloat(importifyOldPriceInputElmValue)))   {
                    //     $variantPrice.attr('compare_at_price',(parseFloat(importifyOldPriceInputElmValue).toFixed(2)));
                    // } else {
                        var variant_starting_val = $variantPrice.attr('variant-price');
                        if($("#shadow #currency_conversion_toggle").is(":checked"))
                        {
                            variant_starting_val = calculateCurrencyPrice($variantPrice.attr('variant-price'));
                        }
                        else
                        {
                            if(variant_starting_val == undefined || !variant_starting_val.length) {
                                variant_starting_val = $variantPrice.val()
                            }
                        }
                        
                        $variantPrice.attr('compare_at_price',(parseFloat(comparePriceResult(value, variant_starting_val)).toFixed(2)));
                    // }

                }
            }
        });
    }
    if(inputKeyup) {
        $('#shadow #oldPriceInputElm').val(parseFloat(comparePriceResult(value , price)).toFixed(2));
        if($('.oldPriceElm').length){
            $('.oldPriceElm').each(function () {
                $(this).val(parseFloat(comparePriceResult(value , price)).toFixed(2));
            })
        }
        importifyOldPriceInputElmValue = '';
    } else {
        inputKeyup = true;
    }
}

function comparePriceResult(value, cp) {
    cp = parseFloat(cp).toFixed(2);
    var percent = value * 0.01;
    var val = cp * percent;
    var ending = importifyPriceCent;
    if($('#shadow #price-cent').length) {
        ending = $('#shadow #price-cent').val();
        importifyPriceCent = ending;
    }
    if(ending != 'off'){
        return parseInt(val)+ending*0.01;
    } else {
        return val;
    }
}

function fixedPriceKeyup(e) {
    var value = parseInt($("#shadow .fixed_price").val());
    importifyFixedPrice = $("#shadow .fixed_price").val();
    var starting_val = parseFloat($('#shadow #costInShop').val());

    if($('#shadow #price_switch').prop('checked')) 
    {
        if($('#shadow #var_price table > tbody > tr.variant_price').length > 0)
        {
            $('#shadow #var_price table > tbody > tr.variant_price').each(
                function()
                {
                    let key = $(this).attr('data-key');
                    if($(this).find('label').length) {
                        key = $(this).find('label').attr('class');
                    }

                    if(key !== undefined) {
                        if($(this).find('.variant_price_'+key).length > 0)
                        {
                            let variant_starting_val = $(this).find('.variant_price_'+key).attr("variant-price");
                            if($("#shadow #currency_conversion_toggle").is(":checked"))
                            {
                                variant_starting_val = calculateCurrencyPrice($(this).find('.variant_price_'+key).attr("variant-price"));
                            }
                            else
                            {
                                if(variant_starting_val == undefined || !variant_starting_val.length) {
                                    variant_starting_val = $(this).find('.variant_price_'+key).val();
                                }
                            }

                            if(variant_starting_val === $('#shadow #costInShop').val())
                            {
                                $(this).find('.variant_price_'+key).val($("#shadow #priceInputElm").val());
                            }
                            else
                            {
                                $(this).find('.variant_price_'+key).val( parseFloat(changeFixedCpKeyupResult($("#shadow .fixed_price").val(), variant_starting_val)).toFixed(2));
                            }
                        }
                    }
                }
            );
        }
        else if($('#shadow #var_price div.variant_price').length > 0)
        {
            $variantsPrices = $('#shadow #var_price div.variant_price');
            $variantsPrices.each(function () {
                $key = $(this).attr('data-key');
                if($(this).find('label').length) {
                    $key = $(this).find('label').attr('class');
                }
                if($key !== undefined) {
                    $variantPrice = $(this).find('.variant_price_'+$key);
                    if($variantPrice.length) {
                        // if(!isNaN(parseFloat(importifyPriceInputElmValue))) {
                        //     $variantPrice.attr('value', parseFloat(importifyPriceInputElmValue).toFixed(2));
                        // } else {
                            var variant_starting_val = $variantPrice.attr('variant-price');
                            if(variant_starting_val == undefined || !variant_starting_val.length) {
                                variant_starting_val = $variantPrice.val()
                            }
                            $variantPrice.attr('value', parseFloat(changeFixedCpKeyupResult(value, variant_starting_val)).toFixed(2));
                        // }
                    }
                }
            });
        }
    }

    if(inputKeyup) {
        priceInputElmUpdate = true;
        $('#priceInputElm').val( parseFloat(changeFixedCpKeyupResult(value, starting_val)).toFixed(2));
        localStorage.setItem('FixedPrice', $('#shadow .fixed_price').val());
        if($('.priceElm').length){
            $('.priceElm').each(function () {
                $(this).val( parseFloat(changeFixedCpKeyupResult(value, starting_val)).toFixed(2));
            })

        }
        importifyPriceInputElmValue = '';
    } else {
        inputKeyup = true;
    }
}

function changeFixedCpKeyupResult (value, starting_val) {
    starting_val = parseFloat(starting_val);
    var ending = importifyPriceCent;
    if($('#price-cent').length) {
        ending = $('#price-cent').val();
        importifyPriceCent = ending;
    }
    if(isNaN(value)) {
        if(ending == 'off') {
            return starting_val
        } else {
            ending = parseInt(ending);
            return parseInt($('#priceInputElm').val())+ending*0.01;
        }
    } else {
        if(ending == 'off') 
        {
            if($("#priceInputElm").val().indexOf(".") < 0)
            {
                return parseInt((starting_val*0.01*value) + starting_val).toFixed(2);
            }
            else
            {
                return parseFloat((starting_val*0.01*value) + starting_val).toFixed(2);
            }
        } else {

            ending = parseInt(ending);
            var k = (starting_val*0.01*value) + starting_val;
            if(value < 100)
            {
                return  parseInt(Math.round(k))+ending*0.01;
            }
            else
            {
                return  parseInt(Math.round(k))+ending*0.01;
            }
        }
    }
}

function fixedCp(e, $self) {
    if(!$self) {
        $self = $(this);
        oldPriceInputElmUpdate = true;
    }
    var  value = $self.val();
    var starting_val = parseFloat($('#shadow #costInShop').val());

    if($('#shadow #price_switch').prop('checked')) {
        $variantsPrices = $('#shadow #var_price table > tbody > tr.variant_price');
        if(!$variantsPrices.length) {
            $variantsPrices = $('#shadow #var_price div.variant_price');
        }
        $variantsPrices.each(function () {
            $key = $(this).attr('data-key');
            if($(this).find('label').length) {
                $key = $(this).find('label').attr('class');
            }
            if($key !== undefined) {
                $variantPrice = $(this).find('.variant_price_'+$key);
                if($variantPrice.length) {
                    // if(!isNaN(parseFloat(importifyOldPriceInputElmValue))) {
                    //     $variantPrice.attr('compare_at_price', parseFloat(importifyOldPriceInputElmValue).toFixed(2));
                    // } else {
                        var variant_starting_val = $variantPrice.attr('variant-price');
                        if($("#shadow #currency_conversion_toggle").is(":checked"))
                        {
                            variant_starting_val = calculateCurrencyPrice($variantPrice.attr('variant-price'));
                        }
                        else
                        {
                            if(importifyOldPriceInputElmValue || importifyOldPriceInputElmValue == 0)   {
                                variant_starting_val = $variantPrice.val()
                            }
                        }

                        if($variantPrice.length) 
                        {
                            if(variant_starting_val == $("#shadow #costInShop").val())
                            {
                                $variantPrice.attr('compare_at_price', $("#shadow #oldPriceInputElm").val());
                            }
                            else
                            {
                                $variantPrice.attr('compare_at_price', parseFloat(fixedCpResult(value, variant_starting_val)).toFixed(2));
                            }
                        }
                    // }
                }
            }
        });
    }
    if(inputKeyup) {
        $('#oldPriceInputElm').val( parseFloat(fixedCpResult(value, starting_val)).toFixed(2));
        localStorage.setItem('FixedCp', $('#shadow .fixed_cp').val());
        if($('.oldPriceElm').length){
            $('.oldPriceElm').each(function () {
                $(this).val( parseFloat(fixedCpResult(value, starting_val)).toFixed(2));
            })

        }
        importifyOldPriceInputElmValue = '';
    } else {
        inputKeyup = true;
    }
}


function amountMarkupCp(e, $self) {

    //lhazmik
    if(!$self) {
        $self = $(this);
        oldPriceInputElmUpdate = true;
    }
    var  value = $self.val();
    var starting_val = parseFloat($('#shadow #costInShop').val());

    if($('#shadow #price_switch').prop('checked')) {
        $variantsPrices = $('#shadow #var_price table > tbody > tr.variant_price');
        if(!$variantsPrices.length) {
            $variantsPrices = $('#shadow #var_price div.variant_price');
        }
        $variantsPrices.each(function () {
            $key = $(this).attr('data-key');
            if($(this).find('label').length) {
                $key = $(this).find('label').attr('class');
            }
            if($key !== undefined) {
                $variantPrice = $(this).find('.variant_price_'+$key);
                if($variantPrice.length) {
                    // if(!isNaN(parseFloat(importifyOldPriceInputElmValue))) {
                    //     $variantPrice.attr('compare_at_price', parseFloat(importifyOldPriceInputElmValue).toFixed(2));
                    // } else {
                        var variant_starting_val = $variantPrice.attr('variant-price');
                        if($("#shadow #currency_conversion_toggle").is(":checked"))
                        {
                            variant_starting_val = calculateCurrencyPrice($variantPrice.attr('variant-price'));
                        }
                        else
                        {
                            if(importifyOldPriceInputElmValue || importifyOldPriceInputElmValue == 0)   {
                                variant_starting_val = $variantPrice.val()
                            }
                        }
                        if($variantPrice.length) {
                            $variantPrice.attr('compare_at_price', parseFloat(fixedCpAmount(value, variant_starting_val)).toFixed(2));
                        }
                    // }
                }
            }
        });
    }
    if(inputKeyup) {
        $('#oldPriceInputElm').val( parseFloat(fixedCpAmount(value, starting_val)).toFixed(2));
        if($('.oldPriceElm').length){
            $('.oldPriceElm').each(function () {
                $(this).val(parseFloat(fixedCpAmount(value, starting_val)).toFixed(2));
            })
        }
        localStorage.setItem('fixedAmountMarkupPrice', $('#shadow .amountMarkupCp').val());
        importifyOldPriceInputElmValue = '';
    } else {
        inputKeyup = true;
    }
}

function fixedCpResult(value, starting_val) {
    starting_val = parseFloat(starting_val);
    var ending = importifyPriceCent;
    if($('#price-cent').length) {
        ending = $('#price-cent').val();
    }

    value = parseInt(value);
    if(isNaN(value)) {
        if(ending == 'off') {
            return starting_val;
        } else {

            return  parseInt(starting_val)+ending*0.01;
        }
    } else {
        if(ending == 'off') {
            return  (starting_val/100*value) + starting_val;
        } 
        else 
        {
            if(starting_val == 0)
            {
                var k = value;
                return  parseFloat(k)+ending*0.01;
            }
            else
            {
                var k = (starting_val/100*value) + starting_val;
                return  parseInt(k)+ending*0.01;
            }
        }
    }
}

function fixedCpAmount(value, starting_val) {
    starting_val = parseFloat(starting_val);
    var ending = importifyPriceCent;
    if($('#price-cent').length) {
        ending = $('#price-cent').val();
    }

    value = parseInt(value);
    if(isNaN(value)) {
        if(ending == 'off') {
            return starting_val;
        } else {

            return  parseInt(starting_val)+ending*0.01;
        }
    } else {
        if(ending == 'off') {
            return  parseFloat(starting_val) + parseFloat(value);
        } else {
            var k = parseFloat(starting_val) + parseFloat(value);
            return  parseInt(k)+ending*0.01;
        }
    }
}

// --- NEW: Simplified pricing rules helper functions ---

// Validate markup type — must be '1', '2', or '3'; default to '1' (Multiplier)
function validMarkupType(type) {
    return (type === '1' || type === '2' || type === '3') ? type : '1';
}

// Get saved value for a specific markup type
function getSavedMarkupValue(section, type) {
    function validVal(v, fallback) {
        return (v && v !== 'undefined' && v !== 'NaN') ? v : fallback;
    }
    if (section === 'price') {
        if (type == 1) return validVal(localStorage.getItem('PriceMarkup'), '100');
        if (type == 2) return validVal(localStorage.getItem('FixedPrice'), '100');
        if (type == 3) return validVal(localStorage.getItem('amountMarkupPrice'), '0');
    } else {
        if (type == 1) return validVal(localStorage.getItem('ComparePrice'), '150');
        if (type == 2) return validVal(localStorage.getItem('FixedCp'), '150');
        if (type == 3) return validVal(localStorage.getItem('fixedAmountMarkupPrice'), '0');
    }
    return section === 'price' ? '100' : '150';
}

// Save value to correct localStorage key based on type, then sync to backend DB
function saveMarkupValue(section, type, value) {
    if (value == null || value === '' || value === 'undefined' || value === 'NaN') return;
    if (section === 'price') {
        if (type == 1) localStorage.setItem('PriceMarkup', value);
        else if (type == 2) localStorage.setItem('FixedPrice', value);
        else if (type == 3) localStorage.setItem('amountMarkupPrice', value);
    } else {
        if (type == 1) localStorage.setItem('ComparePrice', value);
        else if (type == 2) localStorage.setItem('FixedCp', value);
        else if (type == 3) localStorage.setItem('fixedAmountMarkupPrice', value);
    }
    // Sync all pricing to backend DB (debounced via caller)
    syncPricingToBackend();
}

// Debounced sync of all pricing settings to backend DB
var _pricingSyncTimer = null;
function syncPricingToBackend() {
    clearTimeout(_pricingSyncTimer);
    _pricingSyncTimer = setTimeout(function() {
        var settings = {
            markup_type_price: localStorage.getItem('MarkupTypePrice') || '1',
            price: localStorage.getItem('PriceMarkup') || '0',
            fixed_price: localStorage.getItem('FixedPrice') || '0',
            amountMarkupPrice: localStorage.getItem('amountMarkupPrice') || '0',
            markup_type_cp: localStorage.getItem('markup_type_cp') || '0',
            cp: localStorage.getItem('ComparePrice') || '0',
            fixed_cp: localStorage.getItem('FixedCp') || '0',
            fixedAmountMarkupPrice: localStorage.getItem('fixedAmountMarkupPrice') || '0',
            cent: localStorage.getItem('PriceEnding') || '0'
        };
        chrome.runtime.sendMessage({
            command: "updatePricingSettings",
            data: JSON.stringify(settings)
        });
    }, 1000);
}

// Sync visible price input → correct hidden input + trigger calculation
function syncPriceMarkup() {
    var type = $('#shadow #markupType_price').val() || '1';
    var value = $('#shadow #markup_price_input').val();

    // Save to localStorage
    saveMarkupValue('price', type, value);

    // Sync to correct hidden input and call existing calculation function
    if (type == 1) {
        $('#shadow .price-percentage').val(value);
        pricePercentage(null, $('#shadow .price-percentage'));
    } else if (type == 2) {
        $('#shadow .fixed_price').val(value);
        fixedPriceKeyup(null, $('#shadow .fixed_price'));
    } else if (type == 3) {
        $('#shadow .amountMarkupPrice').val(value);
        amountPrice(null, $('#shadow .amountMarkupPrice'));
    }

    // Update previews (inline formula + Pricing & Currency section)
    updatePriceFormulaPreview();
    if (typeof window.importifyUpdateMarkupPreview === 'function') window.importifyUpdateMarkupPreview();
}

// Sync visible compare-at input → correct hidden input + trigger calculation
function syncCpMarkup() {
    var type = $('#shadow #markupType_cp').val() || '1';
    var value = $('#shadow #markup_cp_input').val();

    // Save to localStorage
    saveMarkupValue('cp', type, value);

    // Sync to correct hidden input and call existing calculation function
    if (type == 1) {
        $('#shadow .compare-price').val(value);
        comparePrice(null, $('#shadow .compare-price'));
    } else if (type == 2) {
        $('#shadow .fixed_cp').val(value);
        fixedCp(null, $('#shadow .fixed_cp'));
    } else if (type == 3) {
        $('#shadow .amountMarkupCp').val(value);
        amountMarkupCp(null, $('#shadow .amountMarkupCp'));
    }

    // Update previews
    updateCpFormulaPreview();
    if (typeof window.importifyUpdateCompareAtPreview === 'function') window.importifyUpdateCompareAtPreview();
}

// Live formula preview for price
function updatePriceFormulaPreview() {
    var cost = parseFloat($('#shadow #costInShop').val());
    var type = $('#shadow #markupType_price').val();
    var value = parseFloat($('#shadow #markup_price_input').val());
    var result = parseFloat($('#shadow #priceInputElm').val());

    if (isNaN(cost) || isNaN(value) || isNaN(result)) {
        $('#shadow #price-formula-preview').text('');
        return;
    }

    var formula = '';
    if (type == 1) formula = '$' + cost.toFixed(2) + ' \u00d7 ' + value + '%';
    else if (type == 2) formula = '$' + cost.toFixed(2) + ' + ' + value + '%';
    else if (type == 3) formula = '$' + cost.toFixed(2) + ' + $' + parseFloat(value).toFixed(2);

    formula += ' = $' + result;
    $('#shadow #price-formula-preview').text(formula);
}

// Live formula preview for compare-at
function updateCpFormulaPreview() {
    var cost = parseFloat($('#shadow #costInShop').val());
    var type = $('#shadow #markupType_cp').val();
    var value = parseFloat($('#shadow #markup_cp_input').val());
    var result = parseFloat($('#shadow #oldPriceInputElm').val());

    if (isNaN(cost) || isNaN(value) || isNaN(result)) {
        $('#shadow #cp-formula-preview').text('');
        return;
    }

    var formula = '';
    if (type == 1) formula = '$' + cost.toFixed(2) + ' \u00d7 ' + value + '%';
    else if (type == 2) formula = '$' + cost.toFixed(2) + ' + ' + value + '%';
    else if (type == 3) formula = '$' + cost.toFixed(2) + ' + $' + parseFloat(value).toFixed(2);

    formula += ' = $' + result;
    $('#shadow #cp-formula-preview').text(formula);
}

function changePricePercentageResult(value, starting_val) {
    value = parseFloat(value);
    var ending = importifyPriceCent;
    if($('#price-cent').length) {
        ending = $('#price-cent').val();
        importifyPriceCent = ending;
    }
    if(isNaN(value)) {
        if(ending == 'off') {
            return starting_val;
        } else {
            return parseInt($('#priceInputElm').val())+ending*0.01;
        }
    } else {
        value = value  * 0.01;
        if(ending == 'off') {
            return parseFloat(value * starting_val).toFixed(2);
        } else {
            return parseInt( value * starting_val)+ending*0.01;
        }
    }
}

function changePriceAmountResult(value, starting_val) {
    value = parseFloat(value);
    var ending = importifyPriceCent;
    if($('#price-cent').length) {
        ending = $('#price-cent').val();
        importifyPriceCent = ending;
    }
    if(isNaN(value)) {
        if(ending == 'off') {
            return starting_val;
        } else {
            return parseInt($('#priceInputElm').val())+ending*0.01;
        }
    } else {
        if(ending == 'off') {
            return (parseFloat(value) + parseFloat(starting_val)).toFixed(2);
        } else {
            return parseInt( parseFloat(value) + parseFloat(starting_val))+ending*0.01;
        }
    }
}

function addPriceMultipler()
{
    // Check if we need to show price popup
    var tmp_price = $("#shadow #costInShop").val();

    if(tmp_price == 0 || tmp_price.length < 1)
    {
        importifyShowPriceIssuePopup();
        $("#shadow #costInShop").removeAttr("disabled");
        window.importifyParsePrice = false;
    }

    importifyProductoriginalPrice = parseFloat(tmp_price);

    // Restore price markup type
    var savedPriceType = validMarkupType(localStorage.getItem('MarkupTypePrice'));
    $('#shadow #markupType_price').val(savedPriceType);
    importifyMarkupTypePrice = savedPriceType;

    // Update suffix and load saved value
    $('#shadow #markup_price_input').closest('.pricing-rule-input-wrap')
        .find('.pricing-rule-suffix').text(savedPriceType == 3 ? '$' : '%');
    $('#shadow #markup_price_input').val(getSavedMarkupValue('price', savedPriceType));
    syncPriceMarkup();

    // Restore compare-at type ('0' means disabled)
    var savedCpType = localStorage.getItem('markup_type_cp');
    if (savedCpType !== '0') savedCpType = validMarkupType(savedCpType);
    if (savedCpType == '0') {
        // Was disabled — uncheck toggle
        $('#shadow #compare_price_enabled').prop('checked', false).trigger('change');
    } else {
        $('#shadow #markupType_cp').val(savedCpType);
        $('#shadow #markup_cp_input').closest('.pricing-rule-input-wrap')
            .find('.pricing-rule-suffix').text(savedCpType == 3 ? '$' : '%');
        $('#shadow #markup_cp_input').val(getSavedMarkupValue('cp', savedCpType));
        syncCpMarkup();
    }

    // Async safety net: chrome.storage.sync is the source of truth for pricing prefs
    // (localStorage may have been overwritten by geImportifyParams before we got here)
    chrome.storage.sync.get([
        'importifyMarkupTypePrice', 'importifyPriceMarkup', 'importifyFixedPrice', 'importifyAmountMarkupPrice',
        'comparePriceDisabled', 'importifyPriceEnding'
    ], function(s) {
        // Price markup type + value
        if (s.importifyMarkupTypePrice) {
            var syncType = s.importifyMarkupTypePrice;
            var currentType = $('#shadow #markupType_price').val();
            if (syncType !== currentType) {
                $('#shadow #markupType_price').val(syncType);
                importifyMarkupTypePrice = syncType;
                $('#shadow #markup_price_input').closest('.pricing-rule-input-wrap')
                    .find('.pricing-rule-suffix').text(syncType == 3 ? '$' : '%');
                $('#shadow #markup_price_input').val(getSavedMarkupValue('price', syncType));
                syncPriceMarkup();
            }
        }
        // Compare-at toggle
        if (s.comparePriceDisabled && $('#shadow #compare_price_enabled').prop('checked')) {
            $('#shadow #compare_price_enabled').prop('checked', false).trigger('change');
        } else if (s.comparePriceDisabled === false && !$('#shadow #compare_price_enabled').prop('checked')) {
            $('#shadow #compare_price_enabled').prop('checked', true).trigger('change');
        }
        // Cents adjustment
        if (s.importifyPriceEnding !== undefined && s.importifyPriceEnding !== null) {
            var centVal = s.importifyPriceEnding;
            var currentCent = $('#shadow #price-cent').val();
            var expectedCent = (centVal === '' || centVal === 'off') ? 'off' : centVal;
            if (currentCent !== expectedCent && currentCent !== String(expectedCent)) {
                $('#shadow #price-cent').val(expectedCent).trigger('change');
            }
        }
    });
}

function manualPriceUpdate()
{
    syncPriceMarkup();
    if ($('#shadow #compare_price_enabled').length && $('#shadow #compare_price_enabled').prop('checked')) {
        syncCpMarkup();
    }
}
var importifyOldPriceInputElmValue = '';

function oldPriceInputElm()
{
    if($(this).val() < $("#shadow #priceInputElm").val())
    {
        importifyShowComparePricePopup();
        return false;
    }
    oldPriceInputElmUpdate = false;
    inputKeyup = false;
    var price = parseFloat($('#shadow #costInShop').val());
    importifyOldPriceInputElmValue = parseFloat($(this).val());
    if(!isNaN(price) && !isNaN(importifyOldPriceInputElmValue)) {
        var pricePercentage = importifyOldPriceInputElmValue*100/price;
        var fixedPrice = 0;
        if(importifyOldPriceInputElmValue-price > 0 && price > 0) {
            fixedPrice = (importifyOldPriceInputElmValue-price)*100/price;
        }
        else
        {
            fixedPrice = importifyOldPriceInputElmValue;
        }
        if($('#shadow #markupType_cp').val() == 1 ) {
            $('#shadow .compare-price').val(parseFloat(pricePercentage).toFixed(2));
            comparePrice(null, $('#shadow .compare-price'));
        } else if($('#shadow #markupType_cp').val() == 2) {

            $('#shadow .fixed_cp').val(parseFloat(fixedPrice).toFixed(2));
            fixedCp(null, $('#shadow .fixed_cp'));
        } else if($('#shadow #markupType_cp').val() == 3) {
            var amountMarkup = importifyOldPriceInputElmValue - price;
            $('#shadow .amountMarkupCp').val(parseFloat(amountMarkup).toFixed(2));
            amountMarkupCp(null, $('#shadow .amountMarkupCp'));
        }
    }
}

var importifyPriceInputElmValue = '';

function priceInputElm(){
    priceInputElmUpdate = false;
    inputKeyup = false;
    var price = parseFloat($('#shadow #costInShop').val());
    importifyPriceInputElmValue = parseFloat($(this).val());
    if(!isNaN(price) && !isNaN(importifyPriceInputElmValue)) {
        var fixedPrice = 0;
        if(importifyPriceInputElmValue-price > 0 && price > 0) {
            fixedPrice = (importifyPriceInputElmValue-price)*100/price;
        }
        else if(price > importifyPriceInputElmValue && price > 0)
        {
            fixedPrice = (price-importifyPriceInputElmValue)*100/price;
            fixedPrice *=-1;
        }
        else
        {
            fixedPrice = importifyPriceInputElmValue;
        }

        if($('#shadow #markupType_price').val() == 1 ) {
            $('#shadow .price-percentage').val(parseFloat(importifyPriceInputElmValue*100/price).toFixed(2));
            pricePercentage(null, $('#shadow .price-percentage'));
        } else if($('#shadow #markupType_price').val() == 2) {

            let string_value = parseFloat(fixedPrice).toFixed(2).toString();
            let percent_decimals = "";

            if(string_value.indexOf(".") > -1)
            {
                let percent_decimals_split = string_value.split(".");
                percent_decimals = parseInt(percent_decimals_split[1]);
                if(percent_decimals > 10)
                {
                    let decimal_string_split = (percent_decimals/10).toString().split(".");

                    if(parseInt(decimal_string_split[1]) > 0)
                    {
                        if(parseInt(decimal_string_split[0]) < 9)
                        {
                            let decimal_end = parseInt(decimal_string_split[0])+1;
                            fixedPrice = parseFloat(fixedPrice).toFixed(2).toString().split(".")[0]+"."+decimal_end.toString();
                        }
                        else
                        {
                            let decimal_start = parseInt(parseFloat(fixedPrice).toFixed(2).toString().split(".")[0])+1;
                            fixedPrice = decimal_start.toString()+".00";
                        }
                    }
                }
                else
                {
                    if(percent_decimals_split[1].substring(0,1) == 0)
                    {
                        if(parseInt(percent_decimals_split[1].substring(1,2)) < 9)
                        {
                            fixedPrice = percent_decimals_split[0]+".20";
                        }
                        else
                        {
                            fixedPrice = percent_decimals_split[0]+".10";
                        }
                    }
                }
            }

            // if(Math.floor(price) === price)
            // {
            //     $('#shadow .fixed_price').val(parseFloat(fixedPrice).toFixed(2));
            // }
            // else
            // {
                $('#shadow .fixed_price').val(parseFloat(fixedPrice).toFixed(2));
            // }
            
            fixedPriceKeyup(null, $('#shadow .fixed_price'));
        }
        else if($('#shadow #markupType_price').val() == 3)
        {
            var amountMarkup = importifyPriceInputElmValue - price;
            $('#shadow .amountMarkupPrice').val(parseFloat(amountMarkup).toFixed(2));
            amountPrice(null, $('#shadow .amountMarkupPrice'));
        }
    }
}

/** @functions end */