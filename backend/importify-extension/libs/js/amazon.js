window.importifyAmazonVariants = [];
window.importifyAmazonProductData;
window.impotifyLogin;
window.importifyProduct;
window.importifyAmazonVariantAjax = false;

function startImportifyAmazon()  {
    if(href.indexOf('orderId=') > -1) 
    {
        $.urlParam = function(name){
            var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
            if(results)
                return results[1] || 0;
            return false;
        };
        if(window.location.href.indexOf('orderId=')>-1){
            var orderId = $.urlParam('orderId');
            if(!orderId){
                setTimeout(function () {
                    addMsgBox();
                    createMenu('upgrade', 'The semi automatic order fulfillment is available only for Gold subscribers, click here to Upgrade and unlock this feature')
                },5000)
            }
        }
        var orderId = $.urlParam('orderId');
        if(orderId) {
                chrome.runtime.sendMessage({
                    command : "getOrder",
                    link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
                },function (resultOrder) 
                {
                var order = JSON.parse(resultOrder);
                localStorage.setItem("importifyAutofill","true");
                setOrderAddresStorage(order);
                    chrome.storage.sync.set({amazonCart: true});
                });
        }
    } else if(href.indexOf('/cart/') > -1) 
    {
        if(href.indexOf('importifyCartAmazon=true') > -1) 
        {
            localStorage.setItem("importifyAmazonCart", "true");
            $(document).ready(function () {
                $url = 'https://'+window.location.host;
                $form = $('form[action="/gp/aws/cart/add.html"]');
                if($form.length && $form.find('tbody td.price').length) {
                    $form[0].submit();
                }else if($('form[action="/associates/addtocart"]').length) {
                    $('form[action="/associates/addtocart"]')[0].submit();
                } else {
                    $url+= '/gp/offer-listing/'+$form.find('input[name="ASIN.1"]').val();
                    // window.open($url+'#&notAdded=true', '_self');
                }
            })

        }
        else if($('input[name="proceedToRetailCheckout"]:visible').length && localStorage.getItem("importifyAmazonCart") != null)
        {
            localStorage.removeItem("importifyAmazonCart");
            $('input[name="proceedToRetailCheckout"]:visible').click();
        } 
        else if(href.indexOf('view.html') != -1 && localStorage.getItem("importifyAmazonCart") != null) 
        {

            var replaceHref = '';
            if($('#hlb-ptc-btn-native').length) {
                replaceHref = $('#hlb-ptc-btn-native').attr('href');
            }
            if(replaceHref !== undefined && replaceHref.length) {
                window.location.replace();
            }
        }else if($('input[name="proceedToCheckout"]:visible').length && localStorage.getItem("importifyAmazonCart") != null){
            $('input[name="proceedToCheckout"]:visible').click();
        }else if($('input[name="proceedToRetailCheckout"]:visible').length && localStorage.getItem("importifyAmazonCart") != null){
            $('input[name="proceedToRetailCheckout"]:visible').click();
        }
    }
    else if(href.indexOf('offer-listing') > -1 && href.indexOf('notAdded=true') > -1 ) {
        if($('form[action="/gp/item-dispatch/ref=olp_atc_new_1"]').length) {
            localStorage.setItem('importify-add-amazon-cart', true);
            $('form[action="/gp/item-dispatch/ref=olp_atc_new_1"]  input[name="submit.addToCart"]:first').click();
        }
    }else if(href.indexOf('huc/view.html') > -1 && localStorage.getItem('importify-add-amazon-cart')) {
        localStorage.setItem('importify-add-amazon-cart', false);
        window.open('https://'+window.location.host+'/gp/cart/view.html?ref=nav_cart', '_self');
    }
    else if(href.indexOf("gp/buy/spc/handlers/display.html") > -1 || href.indexOf("gp/buy/addressselect/handlers/display.html") > -1 || href.indexOf("gp/buy/primeinterstitial/handlers/display.html") > -1 || href.indexOf("gp/buy/payselect/handlers/display.html") > -1 || href.indexOf("gp/buy/kyc/xborder/handlers/display.html") > -1)
    {
        localStorage.removeItem("importifyAmazonCart");
        if(localStorage.getItem("importifyAutofill"))
        {
            if($("form[name='confirmPurchase']").length > 0)
            {
                if($("form[name='confirmPurchase'] span[data-action='page-transit-no-update-action']").length > 0)
                {
                    $("form[name='confirmPurchase'] span[data-action='page-transit-no-update-action']")[0].click();
                }
            }
            createMenu('unset','Edit address, auto-fill customer info, save and proceed to payment.');

            if($("#shipaddress #addressChangeLinkId").length > 0)
            {
                localStorage.removeItem("importifyAutofill");
                setTimeout(function(){importifyStartAmazonAddressAutofill("change")},3000);
            }
            else if($("#shipaddress #address-list").length > 0)
            {
                localStorage.removeItem("importifyAutofill");
                setTimeout(function(){importifyStartAmazonAddressAutofill("modify")},3000);
            }
            else
            {
                localStorage.removeItem("importifyAutofill");
            }
        }
    }
    else {
        $(document).ready(function () {
            var url = window.location.href.split('/');
            var ka = url[url.length - 1].split('.')[0];


            var dp = $("body#dp").length;
            var dp1 = $("body #dp").length;
            var dp2 = $("body #dp-container").length;

            if (dp > 0 || dp1 > 0 || dp2 > 0) {
                if ($("#title span#productTitle").length > 0 || $("#title span#ebooksProductTitle").length > 0 || $(".a-spacing-top-extra-large").length > 0 || $('#olpProductDetails').length > 0 || $('#mediaProductTitle').length > 0 || $('#mnbaProductTitleAndYear').length > 0 || $('#product-title').length > 0) {
                    addBtn();
                    addMsgBox();

                    $("body").on("click", "#addBtnCon", function () {
                       importifySwitchAddButtonLoader();
                        chrome.runtime.sendMessage({
                        command : "checkLogin",
                        product_url : window.location.href
                        },function (result) {

                            if(!result.login && typeof(result.message) == "undefined" && (result.plan > 0 || (result.plan == 0 && result.amazon_import == "yes")))
                            {
                                window.impotifyLogin = result;
                                importifyCheckAmazonPricingType();
                                startImportifyGui();

                            }
                            else if(result.plan == 0)
                            {
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                importifyShowAmazonUpgradeModal();
                            }
                            else
                            {
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                createMenu('unset', result.message)

                            }
                        }
                    );
                    });
                }
            }
        });
    }
    if (window.location.href.indexOf("addressselect") != -1 && 1==2) {
        chrome.storage.sync.get(['amazonCart', 'Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],function(order){
            if (order.amazonCart || href.indexOf('&importifyCartAmazon=true') > -1) {
                if(order.amazonCart) {
                    $edit = $('a[data-action="page-spinner-show"]');
                    if(!$edit.length) {
                        chrome.storage.sync.set({amazonCart: false});
                    }
                    window.history.pushState(null,"", href+'#&importifyCartAmazon=true');
                }
                addOrder();
                setTimeout(function () {
                    $('#addOrder').trigger('click');
                },1000)
                $('#addOrder').click(function () {
                    if($('#add-new-address-popover-link').length){
                        $('#add-new-address-popover-link')[0].click()
                    }
                    setTimeout(function () 
                    {
                        if($('#address-ui-widgets-countryCode .a-button-text.a-declarative').length)
                        {
                            $('#address-ui-widgets-countryCode .a-button-text.a-declarative')[0].click();
                            setTimeout(function () {
                                $('a:contains('+order.Country+')')[0].click();
                            }, 500);
                        }else{
                            $("#enterAddressCountryCode").val(order.Country);
                        }
                        
                        setTimeout(function()
                        {
                            if($('#address-ui-widgets-enterAddressLine1').length){
                                $('#address-ui-widgets-enterAddressLine1').val(order.Address1);
                            }else{
                                $('#enterAddressAddressLine1').val(order.Address1);
                            }
                            if($('#address-ui-widgets-enterAddressLine2').length){
                                $('#address-ui-widgets-enterAddressLine2').val(order.Address2);
                            }else{
                                $('#enterAddressAddressLine2').val(order.Address2);
                            }

                            if($('#address-ui-widgets-enterAddressFullName').length){
                                $('#address-ui-widgets-enterAddressFullName').val(order.First_name+' '+order.Last_name )
                            }else{
                                $('#enterAddressFullName').val(order.First_name+' '+order.Last_name);
                            }
                            if($('#address-ui-widgets-enterAddressPostalCode').length){
                                $('#address-ui-widgets-enterAddressPostalCode').val(order.Zip);
                            }else{
                                $('#enterAddressPostalCode').val(order.Zip);
                            }
                            if($('#address-ui-widgets-enterAddressPhoneNumber').length){
                                $('#address-ui-widgets-enterAddressPhoneNumber').val(order.Phone);
                            }else{
                                $('#enterAddressPhoneNumber').val(order.Phone);
                            }



                            if($('#address-ui-widgets-enterAddressStateOrRegion .a-button-text.a-declarative').length)
                            {
                                $('#address-ui-widgets-enterAddressStateOrRegion .a-button-text.a-declarative')[0].click();
                                setTimeout(function () {
                                    $('a:contains('+order.Province+')').last()[0].click();
                                }, 500);
                            }

                            if($('#address-ui-widgets-enterAddressCity').length){
                                $('#address-ui-widgets-enterAddressCity').val(order.City);
                            }else{
                                $('#enterAddressCity').val(order.City);
                            }

                            $('#enterAddressCity').val(order.City);
                        },1500);

                    },1500)
                    var phone_number = localStorage.getItem('FullFillNumber');
                    var override_number = localStorage.getItem('FullFillOverride');
                    var country_code = localStorage.getItem('FullFillCountrycode');

                    $('#enterAddressAddressLine1').val(order.Address1);
                    $('#enterAddressAddressLine2').val(order.Address2);
                    $('#enterAddressFullName').val()
                    $('#enterAddressCity').val(order.City);
                    $('#enterAddressStateOrRegion').val(order.Province);
                    $('#enterAddressPostalCode').val(order.Zip);
                    $('#enterAddressPhoneNumber').val(order.Phone);
                    $("#enterAddressCountryCode").val(order.Country);
                })
            }
        });
    }
}


function importifyStartAmazonAddressAutofill(start_type, reset_address = false)
{
    if(start_type == "change")
    {
        var state_element = $("#shipaddress")[0];
        var config = {childList: true, subtree: true, attributes: true};
        var mutation_cnt = 0;
        var state_callback = function(mutationsList, observer)
        {
            for (var i = 0; i < mutationsList.length; i++) 
            {
                if(mutationsList[i].target.id.indexOf("addressChangeLinkId") > -1)
                {
                    mutation_cnt += 1;
                }
            }

            if(mutation_cnt > 2)
            {
                setTimeout(
                    function()
                    {
                        if($("#shipaddress #addressChangeLinkId").length > 0 && !reset_address)
                        {
                            observer.disconnect();
                            setTimeout(
                                function()
                                {
                                    importifyStartAmazonAddressAutofill("change", true);

                                },
                                3000
                            );
                        }
                        else
                        {
                            setTimeout(
                                function()
                                {
                                    importifyAutofillAmazonAddressNew("change");
                                    observer.disconnect();
                                },
                                3000
                            );
                        }
                    },
                    2000
                );
            }
            
        }

        var observer = new MutationObserver(state_callback);
        observer.observe(state_element, config);

        $("#shipaddress #addressChangeLinkId")[0].click();
    }
    else if(start_type == "modify")
    {
        var state_element = $("#shipaddress")[0];
        var config = {childList: true, subtree: true, attributes: true};
        var mutation_cnt = 0;
        var state_callback = function(mutationsList, observer)
        {
            mutation_cnt += 1;
            
            if(mutation_cnt > 4)
            {
                observer.disconnect();

                setTimeout(
                    function()
                    {
                        importifyAutofillAmazonAddressNew_Step2();
                    },
                    3000
                );
            }
        }

        var observer = new MutationObserver(state_callback);
        observer.observe(state_element, config);

        if($("#shipaddress #address-list .address-edit-link").length > 0)
        {
            $("#shipaddress .address-edit-link").first().find("span[data-action='trigger-modal-dialog']")[0].click();
        }
        else if($("#shipaddress #address-list #add-new-address-popover-link").length > 0 )
        {
            $("#shipaddress #address-list #add-new-address-popover-link").parent()[0].click();
        }
    }

}

function importifyAutofillAmazonAddressNew(address_type = "")
{
    if(address_type == "change")
    {
        if($("#shipaddress #address-list .address-edit-link").length > 0)
        {
            $("#shipaddress .address-edit-link").first().find("span[data-action='trigger-modal-dialog']")[0].click();
        }
        else if($("#shipaddress #address-list #add-new-address-popover-link").length > 0 )
        {
            $("#shipaddress #address-list #add-new-address-popover-link").parent()[0].click();
        }
    }

    setTimeout(
        function()
        {
            importifyAutofillAmazonAddressNew_Step2();
        },
        3000
    );
}

function importifyAutofillAmazonAddressNew_Step2()
{
    chrome.storage.sync.get(['amazonCart', 'Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province', 'Country_name', 'Country_Code'],
        function(order)
        {
            if($(".select2-selection").length > 0)
            {
                importifyAutofillAmazonAddressCountrySelect2(order);
                return false;
            }

            let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-countryCode span[data-action='a-dropdown-button']")[0];
            var event = new Event("click",{bubbles:true});
            event.simulated = true;
            input.dispatchEvent(event);
            
            if(window.location.host.indexOf("amazon.co.uk") > -1)
            {
                order.Country = "GB";
            }

            setTimeout(
                function()
                {
                    if($(".a-popover-wrapper ul li a[data-value='{\"stringVal\":\""+order.Country+"\"}']").length > 0)
                    {
                        $(".a-popover-wrapper ul li a[data-value='{\"stringVal\":\""+order.Country+"\"}']")[0].click();
                    }

                    if(order.Country_Code.length > 0 && $(".a-popover-wrapper ul li a[data-value='{\"stringVal\":\""+order.Country_Code+"\"}']").length > 0)
                    {
                        $(".a-popover-wrapper ul li a[data-value='{\"stringVal\":\""+order.Country_Code+"\"}']")[0].click();
                    }

                    setTimeout(
                        function()
                        {
                           

                            if($(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").length > 0 && $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").get(0).tagName == "INPUT")
                            {
                                $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").val(order.Province);

                                let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-form-submit-button-announce")[0];
                                var event = new Event("click",{bubbles:true});
                                event.simulated = true;
                                input.dispatchEvent(event);
                            }
                            else if($(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressDistrictOrCounty").length > 0 && $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressDistrictOrCounty").get(0).tagName == "INPUT")
                            {
                                $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressDistrictOrCounty").val(order.Province);

                                let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-form-submit-button-announce")[0];
                                var event = new Event("click",{bubbles:true});
                                event.simulated = true;
                                input.dispatchEvent(event);
                            }
                            else if($(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").length > 0 && $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").get(0).tagName == "SPAN")
                            {
                                let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion span[data-action='a-dropdown-button']")[0];
                                var event = new Event("click",{bubbles:true});
                                event.simulated = true;
                                input.dispatchEvent(event);

                                setTimeout(
                                    function()
                                    {
                                        if($(".a-popover-wrapper ul li a:contains('"+order.Province+"')").length > 0)
                                        {
                                            $(".a-popover-wrapper ul li a:contains('"+order.Province+"')")[0].click();
                                        }
                                        else if($(".a-popover-wrapper ul li a:contains('"+order.Province.toUpperCase()+"')").length > 0)
                                        {
                                            $(".a-popover-wrapper ul li a:contains('"+order.Province.toUpperCase()+"')")[0].click();
                                        }
                                        

                                        // setTimeout(
                                        //     function()
                                        //     {
                                        //         let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-form-submit-button-announce")[0];
                                        //         var event = new Event("click",{bubbles:true});
                                        //         event.simulated = true;
                                        //         input.dispatchEvent(event);
                                        //     },
                                        //     1500

                                        // );
                                    },
                                    1000
                                );
                            }

                            setTimeout(
                                function()
                                {
                                    importifyAutofillAmazonInfo(order)
                                },
                                2000
                            );
                        },
                        1500
                        );
                    
                },
                1500
            );
        }
    );
}

function importifyAutofillAmazonAddressCountrySelect2(order)
{
    let enter_event = new KeyboardEvent('keydown', 
    {
        key: 'Enter',
        code: 'Enter',
        which: 13,
        keyCode: 13,
    });

    document.getElementsByClassName("select2-selection")[0].dispatchEvent(enter_event);

    $(".select2-results__option--highlighted").removeClass("select2-results__option--highlighted");
    $(".select2-results__option").each(
        function()
        {
            if($(this).text() == order.Country_name)
            {
                $(this).addClass("select2-results__option--highlighted");  
            }
        }
    );

    document.getElementsByClassName("select2-selection")[0].dispatchEvent(enter_event);

    setTimeout(
        function()
        {
            if(document.getElementsByClassName("select2-selection").length > 1)
            {
                document.getElementsByClassName("select2-selection")[1].dispatchEvent(enter_event);

                $(".select2-results__option--highlighted").removeClass("select2-results__option--highlighted");
                $(".select2-results__option").each(
                    function()
                    {
                        if($(this).text() == order.Province)
                        {
                            $(this).addClass("select2-results__option--highlighted");  
                        }
                    }
                );

                document.getElementsByClassName("select2-selection")[1].dispatchEvent(enter_event);
            }
            else
            {
                $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").val(order.Province);
            }

            setTimeout(
                function()
                {
                    importifyAutofillAmazonInfo(order)
                },
                2000
            );
        },
        3000
    );
}

function importifyAutofillAmazonInfo(order)
{
    $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressFullName").val(order.First_name+" "+order.Last_name);
    $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressLine1").val(order.Address1);
    $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressLine2").val(order.Address2);
    $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressCity").val(order.City);
    $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressPostalCode").val(order.Zip);
    $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressPhoneNumber").val(order.Phone);

    // setTimeout(function()
    //     {
    //         importifySubmitAmazonAddressForm();
    //     },1500);
}

function importifySubmitAmazonAddressForm()
{
    if($(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").length > 0 && $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").get(0).tagName == "INPUT")
    {

        let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-form-submit-button-announce")[0];
        var event = new Event("click",{bubbles:true});
        event.simulated = true;
        input.dispatchEvent(event);
    }
    else if($(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressDistrictOrCounty").length > 0 && $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressDistrictOrCounty").get(0).tagName == "INPUT")
    {
        

        let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-form-submit-button-announce")[0];
        var event = new Event("click",{bubbles:true});
        event.simulated = true;
        input.dispatchEvent(event);
    }
    else if($(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").length > 0 && $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-enterAddressStateOrRegion").get(0).tagName == "SPAN")
    {
       
        let input = $(".a-popover-wrapper #address-ui-checkout-form #address-ui-widgets-form-submit-button-announce")[0];
        var event = new Event("click",{bubbles:true});
        event.simulated = true;
        input.dispatchEvent(event);
       
    }
}

function startImportifyGui()
{
    $('html, body').animate({scrollTop:8000}, 4000);
    $('#addBtnCon').hide();
    $(".importify-processing-btn").remove();
    setTimeout(
        function () 
        {

            var name = getAmazonProductNameImprtify();

            var images = [];
            var mapData = [];
            var arr2 = [];
            var pImg = $("div #imgTagWrapperId img").prop("src");

            var images_from_script  = false;
            var images_are_tagged   = false;
            let image_get = importifyGetAmazonProductImages();

            if(image_get['images'].length > 0 && image_get['map'].length > 0)
            {
                images_from_script = true;
                images_are_tagged = true;
                images  = image_get['images'];
                mapData = image_get['map'];
            }

            if(!images_from_script)
            {
                try {
                    var imageData = [];
                    $('body script').each(function () {
                        var data = $(this).html();
                        if (data.indexOf('"colorImages":') > -1) {
                            data = data.slice(data.indexOf('"colorImages":') + '"colorImages":'.length);
                            if (data.indexOf('"heroImages":') > -1) {
                                data = data.slice(0, data.indexOf('"heroImages":') - 1);
                            }
                            data = JSON.parse(data);
                            if (data) {
                                var colorKeys = Object.keys(data);
                                var firstColorKey = colorKeys.length > 0 ? colorKeys[0] : null;
                                $.each(data, function (i, imagesScriptData) {
                                    var obj = {
                                        val: $.trim(i.replace('Colored', '').replace(/\\/gi, '')),
                                        img: ''
                                    };
                                    var isFirstColor = (i === firstColorKey);
                                    $.each(imagesScriptData, function (j, image) {
                                        if(colorKeys.length > 1)
                                        {
                                            if (image.hasOwnProperty('hiRes') && image.hiRes && imageData.indexOf(image.hiRes) < 0) {
                                                if (image.hasOwnProperty('variant') && image.variant == 'MAIN')
                                                {
                                                    if(imageData.indexOf(image.hiRes) < 0)
                                                    {
                                                        imageData.push(image.hiRes);
                                                        images.push({
                                                            src: image.hiRes
                                                        });
                                                    }
                                                    obj.img = image.hiRes;
                                                }
                                                // For the first/landing color, also capture non-MAIN gallery images (angles)
                                                else if (isFirstColor && image.hasOwnProperty('variant'))
                                                {
                                                    if(imageData.indexOf(image.hiRes) < 0)
                                                    {
                                                        imageData.push(image.hiRes);
                                                        images.push({
                                                            src: image.hiRes
                                                        });
                                                    }
                                                }
                                            }
                                            else if (image.hasOwnProperty('large') && image.large && imageData.indexOf(image.large) < 0) {
                                                if (image.hasOwnProperty('variant') && image.variant == 'MAIN') {
                                                    obj.img = image.large;
                                                    if(imageData.indexOf(image.large) < 0)
                                                    {
                                                        imageData.push(image.large);
                                                        images.push({
                                                            src: image.large
                                                        })
                                                    }
                                                }
                                                // For the first/landing color, also capture non-MAIN gallery images (angles)
                                                else if (isFirstColor && image.hasOwnProperty('variant'))
                                                {
                                                    if(imageData.indexOf(image.large) < 0)
                                                    {
                                                        imageData.push(image.large);
                                                        images.push({
                                                            src: image.large
                                                        })
                                                    }
                                                }
                                            }
                                        }
                                        else
                                        {
                                            if (image.hasOwnProperty('hiRes') && image.hiRes && imageData.indexOf(image.hiRes) < 0) {
                                                if (image.hasOwnProperty('variant')) {
                                                    obj.img = image.hiRes;
                                                    if(imageData.indexOf(image.hiRes) < 0)
                                                    {
                                                        imageData.push(image.hiRes);
                                                        images.push({
                                                            src: image.hiRes
                                                        })
                                                    }
                                                }
                                            }
                                            else if (image.hasOwnProperty('large') && image.large && imageData.indexOf(image.large) < 0) {
                                                if (image.hasOwnProperty('variant')) {
                                                    obj.img = image.large;
                                                    if(imageData.indexOf(image.large) < 0)
                                                    {
                                                        imageData.push(image.large);
                                                        images.push({
                                                            src: image.large
                                                        })
                                                    }
                                                }
                                            }
                                        }
                                    });
                                    mapData.push(obj);
                                })
                            }
                            return false;
                        }
                    });
                } catch (e) {
                    mapData = [];
                    images = [];
                }

                
                // Getting the images for product new
                if($("#imageBlockVariations_feature_div script").length)
                {
                    var tmp_string = $("#imageBlockVariations_feature_div script").text().trim();
                    var start_pos = tmp_string.indexOf("jQuery.parseJSON('");
                    var end_pos = tmp_string.indexOf("');");
                    var tmp_json_string = tmp_string.substring(start_pos+18, end_pos).replaceAll("\'","\\'");
                    var obj = JSON.parse(tmp_json_string);
                    
                    if(typeof(obj.landingAsinColor) !== "undefined" && typeof(obj.colorImages) !== "undefined")
                    {
                        if(typeof(obj.colorImages[obj.landingAsinColor]) !== "undefined")
                        {
                            for(let i=0; i< obj.colorImages[obj.landingAsinColor].length; i++)
                            {
                                if (obj.colorImages[obj.landingAsinColor][i].hasOwnProperty('hiRes') && obj.colorImages[obj.landingAsinColor][i].hiRes) {
                                    images.push({
                                        src: obj.colorImages[obj.landingAsinColor][i].hiRes
                                    });
                                    images_from_script = true;
                                }
                                else if (obj.colorImages[obj.landingAsinColor][i].hasOwnProperty('large') && obj.colorImages[obj.landingAsinColor][i].large) {
                                    images.push({
                                        src: obj.colorImages[obj.landingAsinColor][i].large
                                    });
                                    images_from_script = true;
                                }

                            }
                        }
                    }

                }
            }

            if (!images_from_script) 
            {
                if($("#imageBlock #main-image-container ul li").length)
                {
                    $("#imageBlock #altImages ul li.item.imageThumbnail").each(
                        function()
                        {
                            $(this).click();
                        }
                    );
                    $("#imageBlock #main-image-container ul li.item img").each(
                        function()
                        {
                            var imgSrc = $(this).prop("src") || '';
                            // Skip placeholder images (grey-pixel, transparent-pixel, 1x1 spacers)
                            if(imgSrc.indexOf('grey-pixel') > -1 || imgSrc.indexOf('transparent-pixel') > -1 || imgSrc.indexOf('spacer.gif') > -1) return;

                            var img = imgSrc.split('._')[0] + '.jpg';

                            if($(this).attr("data-old-hires"))
                            {
                                img = $(this).attr("data-old-hires");
                            }

                            // Dedup check — compare src strings, not objects
                            var isDup = false;
                            for(var di = 0; di < images.length; di++) {
                                if(images[di].src === img) { isDup = true; break; }
                            }
                            if(!isDup)
                            {
                                images.push({
                                    src: img
                                });
                            }
                        }
                    );
                }
                else if ($("#altImages").length) {
                    $("#altImages li:not(.360IngressTemplate) img").each(function () {
                        if ($(this).attr('src').indexOf('play-button') < 0 && $(this).attr('src').indexOf('transparent-pixel') < 0) {
                            var img = $(this).prop("src").split('._')[0];
                            if ($(this).prop("src").indexOf('.png') > -1) {
                                img = img + '._UL1500_.png';
                            } else {
                                img = img + '._UL1500_.jpg';
                            }
                            images.push({
                                src: img
                            });
                        }

                    });
                } else if ($("#image_block_thumbnail_toggle_group:first").length > 0) {
                    $("#image_block_thumbnail_toggle_group:first li.a-spacing-small img").each(function () {
                        if ($(this).attr('src').indexOf('play-button') < 0) {
                            var img = $(this).prop("src").replace('._US40_.', '.');
                            images.push({
                                src: img
                            });
                        }
                    });
                } else if ($("#fine-art-thumbs-list").length > 0) {
                    $("#fine-art-thumbs-list li img").each(function () {
                        if ($(this).attr('src').indexOf('play-button') < 0) {
                            var img = $(this).prop("src").split('._')[0] + '.jpg';
                            images.push({
                                src: img
                            });
                        }
                    });
                } else if ($("#imageBlockThumbs").length > 0) {
                    $("#imageBlockThumbs  img").each(function () {
                        if ($(this).attr('src').indexOf('play-button') < 0) {
                            var img = $(this).prop("src").split('._')[0] + '.jpg';
                            images.push({
                                src: img
                            });
                        }
                    });

                } else if ($("#mainImageContainer").length > 0) {
                    $("#mainImageContainer  img").each(function () {
                        if ($(this).attr('src').indexOf('play-button') < 0)
                        {

                            var img = $(this).prop("src").split('._')[0] + '.jpg';

                            if($(this).attr("data-old-hires"))
                            {
                                img = $(this).attr("data-old-hires");
                            }

                            if(!images.includes(img))
                            {
                                images.push({
                                    src: img
                                });
                            }
                        }
                    });

                } else $("#ebooksImageBlock  img").each(function () {
                    if ($(this).attr('src').indexOf('play-button') < 0) {
                        var img = $(this).prop("src").split('._')[0] + '.jpg';
                        images.push({
                            src: img
                        });
                    }
                });
            }

            // Last-resort fallback: use the main hero image if no images were found
            if(images.length === 0 && $("#imgTagWrapperId img").length > 0)
            {
                var heroSrc = $("#imgTagWrapperId img").attr("data-old-hires") || $("#imgTagWrapperId img").prop("src") || '';
                if(heroSrc && heroSrc.indexOf('grey-pixel') < 0 && heroSrc.indexOf('transparent-pixel') < 0)
                {
                    images.push({ src: heroSrc });
                }
            }

            var weight = '';
            var weight_block;
            if ($('#productDetails_detailBullets_sections1').length) {
                $('#productDetails_detailBullets_sections1').find('th').each(function () {
                    if ($(this).text().indexOf('Shipping Weight') > 0) {
                        $(this).closest('tr').find('td').text();
                        weight = $(this).closest('tr').find('td').text();
                        weight = weight.trim().split(' ')[0];
                    }
                })
            } else if ($('#detailBulletsWrapper_feature_div #detailBullets_feature_div').length &&
                (weight_block = $('#detailBulletsWrapper_feature_div #detailBullets_feature_div').find(".a-unordered-list.a-nostyle.a-vertical.a-spacing-none a")).length) {
                weight = weight_block.closest('span').text().trim();
                weight = weight.split(' ')
                if (weight.length) {
                    weight = weight[0];
                    weight = parseFloat(weight);
                } else {
                    weight = '';
                }
            }
            if (name && images.length > 0) {
                product = {
                    product: {
                        weight: weight,
                        title: name,
                        images: images,
                        variants: [],
                        product_type: "",
                        tags: "",
                        published: false
                    }
                };
                var store_platform = window.impotifyLogin.store_platform;
                var store_plan = window.impotifyLogin.plan;
                $.get(chrome.runtime.getURL('/views/gui.html'), function (data) {
                    $("body").append(data);
                    init_gui(store_plan);
                    importifyGuiFiledsDisplay(store_platform);
                    if(store_platform == "4")
                    {
                        $("#shadow #cap").hide();
                        $("#shadow #cap").parent().css("justify-content","left");
                        $("#shadow #cap").parent().css("padding-left","0px");
                        $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                        $("#shadow #compare-price-rule-row").hide();
                        $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                        $("#shadow #price-cent").prev().css("margin-left", "4px");
                        $("#shadow .hide_wix").hide();
                        $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                        $("#shadow #costInShop").parent().css("padding-right", "5px");
                    }
                    else if(store_platform == "1")
                    {
                        $("#shadow #cap").hide();
                        $("#shadow #cap").parent().css("justify-content","left");
                        $("#shadow #cap").parent().css("padding-left","0px");
                        $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                        $("#shadow #compare-price-rule-row").hide();
                        $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                        $("#shadow #price-cent").prev().css("margin-left", "4px");
                        
                        $("#shadow #costInShop").parent().css("padding-right", "5px");
                        $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;")
                    }
                    else if(store_platform == "2")
                    {
                        $("#shadow #cap").hide();
                        $("#shadow #cap").parent().css("justify-content","left");
                        $("#shadow #cap").parent().css("padding-left","0px");
                        $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                        $("#shadow #compare-price-rule-row").hide();
                        $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                        $("#shadow #price-cent").prev().css("margin-left", "4px");
                        $("#shadow .hide_wix").hide();
                        $("#shadow #typeIn").parent().show();
                        $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                        $("#shadow #weightIn").parent().attr("style","width: 48%!important;float: left; padding-right: 0px")
                        $("#shadow #costInShop").parent().css("padding-right", "5px");
                    }
                    
                    var div = '';
                    var main_image_select = "";
                    $.each(images, function (i, v) 
                    {
                        let image_checked = 'checked="checked"';
                        let selected_class = "selected";

                        if(images_are_tagged)
                        {
                            if(v.selected == "no")
                            {
                                image_checked = "";
                                selected_class = "";
                            }

                            delete images[i].selected;
                        }    

                        if(i == 0)
                        {
                            div += '<div style="" class = "'+i+' flexes main-image"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%; display:none;" class="'+i+'">  <input type="checkbox" '+image_checked+' class="'+i+'"></label>Click to change the main image</div>';
                        }
                        else
                        {
                            div += '<div style="" class = "'+i+' flexes video-selection '+selected_class+'"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" '+image_checked+'  class="'+i+'"></label></div>';
                        }
                            main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
                    });

                    $('#importify_images').append(div);
                    $('#shadow #select-main-img .modal-body').html(main_image_select);
                    try { imagesChecked(images, product); } catch(e) { console.error('Importify: imagesChecked error', e); }

                    $('#review_check').show();
                    // Price is set by getAmazonPrice() in gui_amazon() — just initialize cp
                    cp = 0;
                    val1 = $('.price-percentage').val() * 0.01 * cp;
                    $('#priceInputElm').val(val1);
                    val2 = $('.compare-price').val() * 0.01 * cp;
                    $('#oldPriceInputElm').val(val2);

                    try { addAmazonAffiliate(); } catch(e) { console.error('Importify: addAmazonAffiliate error', e); }
                    if(images.length > 0)
                    {
                        $("#shadow .mainImg img").attr("src",images[0].src);
                        $("#main_image_path").val(images[0].src);
                    }

                    if(store_platform != "4")
                    {
                        $("#shadow .video-tab").attr("style","");

                        if(store_plan == "0")
                        {


                    $('#videos').css('opacity', 0)
                                                            $("#shadow .video-tab .video-plan-limitation").attr("style","");

                            $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                        }
                        try { generateAmazonVideoList(); } catch(e) { console.error('Importify: generateAmazonVideoList error', e); }
                    }

                    $("#shadow #description").trumbowyg({btns: [
                            ['viewHTML'],
                            ['formatting'],
                            ['strong', 'em'],
                            ['superscript', 'subscript'],
                            ['link'],
                            ['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'],
                            ['unorderedList', 'orderedList'],
                            ['horizontalRule'],
                            ['removeformat'],
                            ['fullscreen']
                            ],
                            "svgPath":chrome.runtime.getURL('libs/editor/ui/icons.svg')});
                    try { gui_amazon(product, 0, mapData); } catch(e) { console.error('Importify: gui_amazon error', e); }
                });
            }
    }, 1000);
}

function getAmazonPrice () {
    var price = 0;
    var cp = 0;

    if($("#kindleALCAccordion_desktop_price_content").length > 0)
    {
        price = $("#kindleALCAccordion_desktop_price_content #priceBlock-outsideOfForm_feature_div #kindle-price").text().trim();
    }
    else if($("#apex_desktop .apexPriceToPay").length > 0)
    {
        price = $('#apex_desktop .apexPriceToPay span').first().text().trim();
    }
    else if($("#apex_desktop .priceToPay").length > 0)
    {
        price = $('#apex_desktop .priceToPay span').first().text().trim();

        if(price == '' || price == 0)
        {
            if($('#apex_desktop .priceToPay span').eq(1))
            {
                price = $('#apex_desktop .priceToPay span').eq(1).text().trim();
            }
        }
    }
    else if($('#apex_desktop .a-price').length)
    {
        price = $('#apex_desktop .a-price span').first().text();
    }
    else if($("#twisterContainer .twisterSwatchWrapper .a-color-price").length > 0)
    {
        var tmp_price = $("#twisterContainer .twisterSwatchWrapper .a-color-price").first().text().trim();

        if(tmp_price.indexOf(" ") > -1)
        {
            var split_data = tmp_price.split(" ");
            tmp_price = split_data[split_data.length-1];
        }

        tmp_price = importifyReplaceCurrency(tmp_price);
        tmp_price = importifyToFloat(tmp_price);

        return tmp_price;
    }
    else if($("#twister_feature_div .twister_swatch_price").length > 0)
    {
        var tmp_price = $("#twister_feature_div .twister_swatch_price").first().text().trim();

        if(tmp_price.indexOf(" ") > -1)
        {
            var split_data = tmp_price.split(" ");
            tmp_price = split_data[split_data.length-1];
        }

        tmp_price = importifyReplaceCurrency(tmp_price);
        tmp_price = importifyToFloat(tmp_price);

        return tmp_price;
    }
    else if($("#desktop_qualifiedBuyBox").length > 0)
    {
        if($("#desktop_qualifiedBuyBox .a-price").length > 0)
        {
            price = $('#desktop_qualifiedBuyBox .a-price').first().text();

            if(typeof(price) == "string")
            {
                price = importifyReplaceCurrency(price);
                price = importifyToFloat(price);
            }
            return price;
        }
    }
    else if($("#apex_offerDisplay_desktop #corePrice_feature_div").length > 0)
    {
        let tmp_price = $("#apex_offerDisplay_desktop #corePrice_feature_div .a-price").first().text().trim();

        if($("#apex_offerDisplay_desktop #corePrice_feature_div .a-price .a-offscreen").length > 0)
        {
            tmp_price = $("#apex_offerDisplay_desktop #corePrice_feature_div .a-offscreen").first().text().trim();
        }
                        
        tmp_price = importifyReplaceCurrency(tmp_price);
        tmp_price = importifyToFloat(tmp_price);

        return tmp_price;
    }

    if(typeof(price) != "undefined" && price !== 0 )
    {
        return importifyToFloat(importifyReplaceCurrency(price));
    }

    if(price == 0)
    {
        if(($('#snsOption').length && $('#ap-options').find('input[type=radio]:checked').closest('div').find('.buybox-price'))) {
            price = $.trim($('#ap-options').find('input[type=radio]:checked').closest('div').find('.buybox-price').text());
            price = price.replace(/[!"#$£CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            price = price.split('  ')[0].trim();
            price = price.replace(/[a-zA-Z$]/gi, '').replace(".","").trim();
            if(price !== undefined && price){
                return  price*0.01;
            }
        }
        if(price == 0 && $("#tmmSwatches .a-color-base .a-color-price").length > 0){
            price = $("#tmmSwatches .a-color-base .a-color-price").text();
            if(location.href.indexOf('.fr') == -1 && location.href.indexOf('.es') == -1 && location.href.indexOf('.de') == -1 && location.href.indexOf('.it') == -1){
                price = price.replace(/[!"#$£CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
                price=myarray[0].trim();
            } else {
                price = price.replace(/[a-zA-Z]/gi, '');
                var myarray = price.split('-');
                if(myarray[1]){
                    myarray[1] = myarray[1].replace(",",".");
                }
                myarray[0] = myarray[0].replace(",",".");
                price = myarray[0].replace(",",".").trim();
            }
            if(myarray[1]) {
                cp=myarray[1].trim();
            } else {
                cp=myarray[0].trim();
            }
        }
        if (price ==0 && $("#tmmSwatches .a-color-base").length >0){
            var prices =  $("#tmmSwatches .a-color-base").text().split('$')[1];
            if(typeof(prices) !== "undefined")
            {
                price = prices.split(' ')[0];
                cp = price;
            }
        } else if(price ==0 && $("#olp_feature_div").length>0){
            var prices =  $("#olp_feature_div a").text().replace('$', '').trim();
            price = prices.replace('Details', '');
            cp = price;
        }else if(price ==0 && $(".a-active .mediaTab_subtitle ").length >0){
            price = $(".a-active .mediaTab_subtitle").text();
            if(location.href.indexOf('.fr') == -1 && location.href.indexOf('.es') == -1 && location.href.indexOf('.de') == -1 && location.href.indexOf('.it') == -1){
                price = price.replace(/[!"#$£CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
            } else {
                price = price.replace(/[a-zA-Z]/gi, '');
                var myarray = price.split('-');
                if(myarray[1]){
                    myarray[1] = myarray[1].replace(",",".");
                }
                myarray[0] = myarray[0].replace(",",".");
                price = myarray[0].replace(",",".").trim();
            }
            var myarray = price.split('-');
            price=myarray[0].trim();
            if(myarray[1]) {
                cp=myarray[1].trim();
            } else {
                cp=myarray[0].trim();
            }
            price = cp;
        }else if (price ==0 && $('#olp_feature_div .a-color-price').length >0){
            price = $('#olp_feature_div .a-color-price').text().split(' ')[1].replace(',','.');
            price = price.replace('Details', '');
            cp = price;
        }
        if($('#addToCart').find('.a-color-price').length > 0 && !price)
        {
            // Simmilar options case
            if($("#addToCart").find("#unqualifiedBuyBox").length > 0)
            {
                if($("#centerCol #olp_feature_div").length > 0)
                {
                    price = $("#centerCol #olp_feature_div .a-color-price").text().trim();
                    price = price.replace(/[!"#£CDN$USAB₹EFGHIJKLMOPQRTVWXYZ+%&'()*\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                }
                else
                {
                    price = 0;
                }
                return price;
            }

            if($("#addToCart").find("#outOfStock").length > 0)
            {
                price = 0;
                return price;
            }
            
            price = $('#addToCart').find('.a-color-price').first().text();
            if(location.href.indexOf('.fr') == -1 && location.href.indexOf('.es') == -1 && location.href.indexOf('.de') == -1 && location.href.indexOf('.it') == -1){
                price = price.replace(/[!"#$£CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
            } else {
                price = price.replace(/[a-zA-Z]/gi, '');
                var myarray = price.split('-');
                if(myarray[1]){
                    myarray[1] = myarray[1].replace(",",".");
                }
                myarray[0] = myarray[0].replace(",",".");
                price = myarray[0].replace(",",".").trim();
            }
            if(myarray[1])
            {
                cp=myarray[1].trim();
            }
            else
            {
                cp=myarray[0].trim();
            }

        }
        price = cp;
        if(price != 0 && price.indexOf('￥') > -1) {
            price = price.replace('￥', '').trim();
        }
        if(!price &&  $('#olp_feature_div a').length) {

            var text =  $('#olp_feature_div a:first').text().split('$');
            if(text.length > 1) {
                price = text[1].replace(/[!"#$£CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            } else {
                price = text[0].replace(/[!"#$£CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            }
        }

    }

    if(typeof(price) !== "undefined" && price != 0)
    {
        return price.replace(/[!"#£CDN$USAB₹EFGHIJKLMOPQRTVWXYZ+%&'()*\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    }
    else
    {
        return 0;
    }
}

function getAmazonDescription() {
    var description = '';
    var desc = '';
    if($("#feature-bullets").length) {
        $("#feature-bullets").find('script').remove();
        desc =$("#feature-bullets").html();
    }else if($("#vehicle-key-features").length>0) {
        $('#vehicle-key-features').find('script').remove();
        desc = $('#vehicle-key-features').html();
    }
    else if($("#bookDesc_iframe").length>0) {
        desc = $('#bookDesc_iframe').contents().find('#iframeContent').html();
    }
    if ($('#descriptionAndDetails').length>0){
        $("#descriptionAndDetails a").closest('li').remove();
        $("#descriptionAndDetails ").find('script').remove();
        $("#descriptionAndDetails ").find('li:contains("Date first available")').remove();
        $("#descriptionAndDetails a").parent().closest('div').remove();
        description =$("#descriptionAndDetails").html()
    }else if ($('#productDetails_feature_div').length>0){
        $("#productDetails_feature_div a").closest('li').remove();
        $("#productDetails_feature_div ").find('script').remove();
        $("#productDetails_feature_div a").find('li:contains("Date first available")').remove();
        $("#productDetails_feature_div a").parent().closest('div').remove();
        $('#productDetails_feature_div').find('.edp-feature-declaration').remove();
        $('#productDetails_feature_div').find('.a-divider-normal').remove();
        $('#productDetails_feature_div').find('#prodDetails').remove();
        description =$("#productDetails_feature_div").html()
    }else if ($('#productDescription').length){
        $("#productDescription a").closest('li').remove();
        $("#productDescription a").find('script').remove();
        $("#productDescription a").find('li:contains("Date first available")').remove();
        $("#productDescription a").parent().closest('div').remove();
        description = $("#productDescription").html()
    }

    desc = description + desc;
    desc = desc.replace(/Amazon/g,'');
    desc = desc.replace(/amazon/g,'');
    desc = desc.replace(/Amazon.com/g,'');
    desc = desc.replace(/amazon.com/g,'');
    desc = desc.replace(/Product Description/g,'');
    desc = desc.replace(/Product description/g,'');
    desc = desc.replace('/Product information/g', '');
    desc = desc.replace('/Warranty & Support/g', '');
    desc = desc.replace('/Feedback/g', '');
    return desc;
}

function getAmazonOptions(product) {
    var map = [];
    var options = [];

    var count =0;

    if(typeof(window.importifyAmazonProductData) !== "undefined" && window.importifyAmazonProductData !== "")
    {
        if(typeof(window.importifyAmazonProductData.variationDisplayLabels) !== "undefined")
        {
            $.each(window.importifyAmazonProductData.variationDisplayLabels,
                function(key, value)
                {
                    var option = {
                        name: value,
                        values: []
                    }

                    if(typeof(window.importifyAmazonProductData.variationValues[key]) !== "undefined" && window.importifyAmazonProductData.variationValues[key].length > 0)
                    {
                        $.each(window.importifyAmazonProductData.variationValues[key],
                            function(key_variation, value_variation)
                            {
                                option.values.push(value_variation.replace("|","-"));
                            }
                        );
                    }

                    if(option.values.length > 0)
                    {
                        options.push(option);
                    }
                }
            );
        }

        if(options.length > 0)
        {
            return {
                options : options,
                map : map
            };
        }
    }
    

    if($("#tmmSwatches").length > 0)
    {
        var option = {
            name: "Type",
            values: []
        }

        $("#tmmSwatches div[id*='tmm-grid-swatch']").each(
            function()
            {
                if($(this).find("script").length > 0)
                {
                    $(this).find("script").remove();
                }

                if($(this).find("style").length > 0)
                {
                    $(this).find("style").remove();
                }

                option.values.push($(this).find(".slot-title").text().trim());
            }
        );

        if(option.values.length > 0)
        {
            options.push(option);

            return {
                options : options,
                map : map
            };
        }
    }

    if($("#twister-plus-inline-twister-card").length > 0)
    {
        if($("#twister-plus-inline-twister-card .inline-twister-singleton-header").length > 0)
        {
            var option = {
                        name : $("#twister-plus-inline-twister-card .inline-twister-singleton-header").find(".inline-twister-dim-title").text().trim().replace(":",""),
                        values : []
                    };

            option.values.push($("#twister-plus-inline-twister-card .inline-twister-singleton-header").find(".inline-twister-dim-title-value-truncate").text().trim().replace("|","-"));
            options.push(option);
        }

        $("#twister-plus-inline-twister-card ul").each(
            function()
            {
                if(typeof($(this).attr("data-a-button-group")) !== "undefined")
                {
                    var title_json = JSON.parse($(this).attr("data-a-button-group"));
                    var tmp_name = $(this).parents().find("#twister-plus-inline-twister-card #inline-twister-dim-title-"+title_json.name+" .a-size-base").first().text().trim();
                    var option = {
                        name : tmp_name,
                        values : []
                    };

                    $(this).find("li .swatch-image-container img").each(
                        function()
                        {
                            if(typeof($(this).attr("alt")) !== "undefined" && $(this).attr("alt") !== "")
                            {
                                option.values.push($(this).attr("alt").replace("|","-"));
                                var img_src = "";

                                if($(this).attr("data-a-image-source"))
                                {
                                    img_src = $(this).attr("data-a-image-source");
                                }

                                if($(this).attr("src") && img_src.length < 1)
                                {
                                    img_src = $(this).attr("src");
                                }
                                
                                var obj = {
                                    val : $(this).attr("alt").replace("|","-"),
                                    img : img_src
                                };
                                map.push(obj);
                            }
                        }
                    );

                    $(this).find("li.swatch-list-item-text span.swatch-title-text").each(
                        function()
                        {
                            if($(this).text().trim().length  > 0)
                            {
                                option.values.push($(this).text().trim().replace("|","-"));
                            }
                        }
                    );

                    options.push(option);
                }
            }
        );
    }

    $('.productVariant-module .variant-attr-group').each(function(inx){
        if(count<3){
            var option = {
                name : $(this).data('name').trim(),
                values : []
            };
            if($(this).find('ul li img').length){
                $(this).find('ul li img').each(function() {
                    var val = $(this).attr('title').trim().replace("|","-");
                    var img = $(this).data('primary-img');
                    var obj = {
                        val : val,
                        img : img
                    };
                    $.each(product.product.images, function(index) {
                        if (obj.img == this.src) {
                            obj.index = index;
                        }
                    });
                    if (obj.index === undefined) {
                        obj.index = product.product.images.push({
                                src : obj.img
                            }) - 1;
                    }
                    map.push(obj);
                    option.values.push(val)
                });
            } else if($(this).find('ul li').length){
                $(this).find('ul li').each(function() {
                    option.values.push($(this).text().trim().replace("|","-"))
                });
            }
            options.push(option);
        }
        count ++
    });
    $("div#twisterContainer form div.a-section ").each(function(inx){
        if($(this).find('.a-row').length && $(this).find('ul li').length){
            var option = {
                name : $(this).find('.a-row .a-form-label').text().replace(":","").trim(),
                values : []
            };
            $(this).find('ul li ').each(function () {
                if($(this).find('img').length){
                    option.values.push($(this).find('img').attr('alt').replace("|","-"));
                    var img_file = $(this).find('img').attr('src');
                    var split_image_file = img_file.split("/");
                    var split_data = split_image_file[split_image_file.length-1].split("_");
                    split_data = split_data[0]+split_data[split_data.length-1].replace(".","");
                    split_image_file[split_image_file.length-1] = split_data;
                    img_file = split_image_file.join("/");
                    
                    var obj = {
                        val : $(this).find('img').attr('alt').replace("|","-"),
                        img : img_file
                    };
                    map.push(obj);

                }else if($(this).find('.twisterTextDiv').length)
                {
                    if($(this).find('.twisterTextDiv span').text().length > 0)
                    {
                        option.values.push($(this).find('.twisterTextDiv span').text().replace("|","-"));
                    }
                    
                    if($(this).find('.twisterTextDiv.text').text().length > 0)
                    {
                        option.values.push($(this).find('.twisterTextDiv.text').text().trim().replace("|","-"));
                    }
                }

            });
            options.push(option)
        }
        // This is when the size is only 1 selection
        else if($(this).find('.a-row').length && $(this).find("span.selection").length)
        {
            var option = {
                name : $(this).find('.a-row .a-form-label').text(),
                values : []
            };

            if($(this).find("span.selection").length > 0)
            {
                option.values.push($(this).find("span.selection").text().trim().replace("|","-"));
                options.push(option)
            }
        }
        else
        {
            var data = {};
            try {
                $('body script').each(function () {
                    var content = $(this).html();
                    if(content.indexOf('data["colorImages"] = obj.colorImages;') > -1 && content.indexOf('var data = {};') >-1 ) {
                        content = content.slice(content.indexOf('"colorImages":{')+'"colorImages":'.length);
                        content = content.slice(0, content.indexOf(',"heroImages"'));
                        if(content.length>10){
                            data = JSON.parse(content)
                        }
                        return false;
                    } else if(content.indexOf('data["colorImages"] =') > -1 && content.indexOf('var data = {};') < 0) {
                        content = $('body').text().split('data["colorImages"] =')[1];
                        data = content.split('data["heroImage"]')[0];
                        if(data.length>10){
                            data = JSON.parse(data.replace(']};',']}'))
                        }
                        return false;
                    }
                });
            } catch(e) {}

            if($(this).find("label").length){
                var option = {
                    name : $(this).find("label").text().replace(":", "").trim(),
                    values : []
                };
                if($(this).find("label").text().replace(":", "").trim()=='Offer Type'){
                    option.name = $(this).find(".selection").text().replace(":", "").trim().replace("|","-")
                }
                if( $(this).find(".swatches li img").length) {
                    if(option.name.indexOf('Color') > -1) {
                        if($(this).find(".swatchAvailable").length){
                            if($(this).find(".swatchSelect").length) {
                                $(this).find('.swatchSelect').removeClass('swatchSelect').addClass('swatchAvailable');
                            }
                            $(this).find(".swatchAvailable").each(function () {
                                if ($(this).text() != '') {
                                    var option_value = $(this).find('.twisterTextDiv').text().replace(' / ','/').trim().replace("|","-");
                                    if(option_value.length) {
                                        option.values.push(option_value);
                                    }
                                }
                            })
                        } else {
                            $(this).find("ul li").each(function () {
                                if ($(this).text().length && $(this).text().replace(' / ','/').trim().length) {
                                    option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                                }
                            })
                        }
                    }  if(option.name == 'Special Size') {
                        option.values.push($(this).parent().find('span.selection').text().replace(' / ','/').trim().replace("|","-"));
                    }
                    if ($(this).find(".a-native-dropdown option").length > 0) {
                        $(this).find(".a-native-dropdown option").each(function(){
                            if ($(this).val()!=='-1') {
                                option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                            }
                        })
                    }

                    if($(this).find(".swatches li img").length){
                        $(this).find(".swatches li img").each(function() {
                            var img=$(this).attr("src");
                            if($(this).prop("src").indexOf('.png') > -1) {
                                img = img.replace('_.png', '');
                                img = img.split('.');
                                img = img.slice(0, img.length -1);
                                img = img.join('.')+'_Ul1500_.png';//  img = img+'.png';
                            } else {
                                img=$(this).attr("src").split('._')[0];
                                img = img+'.jpg';
                            }
                            var val=$(this).attr("alt").replace("|","-");
                            if(val !== undefined && val.length) {
                                var obj = {
                                    val : val,
                                    img : img
                                };
                                map.push(obj);
                                option.values.push(val.replace(' / ','/'));
                            }
                        });
                    } else if ( $(this).find(".a-native-dropdown option").length) {
                        $(this).find(".a-native-dropdown option").each(function() {
                            if ($(this).val()!=='-1') {
                                option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                            }
                        });
                    }
                }
                else if($(this).find(".a-native-dropdown option").length){
                    $(this).find(".a-native-dropdown option").each(function() {
                        if ($(this).val()!=='-1') {
                            var val = $(this).text().trim().replace("|"," ");
                            if( typeof data[val]!= 'undefined'){
                                var img =  data[val][0].large;
                                var obj = {
                                    val : val,
                                    img : img
                                };
                                map.push(obj);
                            }
                            option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                        }
                    });
                }
                else if($(this).find('#vodd-table-size_name > tbody > tr').length) {
                    $(this).find('#vodd-table-size_name tbody > tr').each(function () {
                        if($(this).attr('id').indexOf('-1') < 0){
                            if($(this).find(' > td:first > span').length) {
                                option.values.push($(this).find(' > td:first > span:first').text().trim().replace("|","-"));
                            }
                        }
                    });
                }
                else{
                    if($(this).find("ul li").length){
                        $(this).find("ul li").each(function() {
                            var val = $(this).find('.twisterTextDiv').text().trim().replace("|","-");
                            if( typeof data[val]!= 'undefined'){
                                var img = data[val][0].large;
                                var obj = {
                                    val : val,
                                    img : img
                                };
                                map.push(obj);
                            }
                            option.values.push($(this).find('.twisterTextDiv').text().replace(' / ','/').trim().replace("|","-"));
                        });
                    }
                }
                var empty = true;
                $.each(option.values, function(k, v) {
                    if (v && v.length) {
                        empty = false;
                        return false;
                    }
                });
                if (!empty) {
                    options.push(option);
                }
            }
            else if($(this).find(".twisterShelf_dimension_label").length){
                var option = {
                    name : $(this).find(".twisterShelf_dimension_label").clone()
                        .children()
                        .remove()
                        .end()
                        .text().trim(),
                    values : []
                };
                if( $(this).find(".twisterShelf_swatch img").length>0 ) {
                    $(this).find(".twisterShelf_swatch").each(function() {
                        var img=$(this).find('img').attr("src").split('._')[0]+ '.jpg';
                        var val=$(this).find('img').attr("alt").replace("|","-");
                        var obj = {
                            val : val,
                            img : img
                        };
                        map.push(obj);
                        option.values.push($(this).find('img').attr("alt").replace(' / ','/').replace("|","-"));
                    });

                } else if($('.twisterShelf_swatch').find(".twisterShelf_swatch_text").length>0){
                    $(this).find(".twisterShelf_swatch").each(function() {
                        option.values.push($(this).find(".twisterShelf_swatch_text").text().replace(' / ','/').trim().replace("|","-"))
                    })
                }
                var empty = true;
                $.each(option.values, function(k, v) {

                    if (v && v.length > 0) {
                        empty = false;
                        return false;
                    }
                });
                if (!empty) {

                    options.push(option);
                }
            }
            else if($(this).find("#counter-label-color_name .a-color-base").length){
                var option = {
                    name : 'Color',
                    values : []
                };
                $('body').find("#colorScenesCarouselContainer .sceneImageNamePlate").each(function () {
                    if ($(this).text() != '') {
                        option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                    }
                });
                var empty = true;

                $.each(option.values, function(k, v) {
                    if (v && v.length) {
                        empty = false;
                        return false;
                    }
                });
                if (!empty) {
                    options.push(option);
                }
            }
            else if($(this).find("#tmmSwatches").length>0){
                var option = {
                    name : 'Formats',
                    values : []
                }
                $('body').find("ul li").each(function () {
                    if ($(this).text() != '') {
                        option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                    }
                });
                var empty = true;

                $.each(option.values, function(k, v) {

                    if (v && v.length > 0) {
                        empty = false;
                        return false;
                    }
                });
                if (!empty) {

                    options.push(option);
                }

            }
        }

    });
    $('#automotive-buy-box-color-image-caption').remove();
    $('.a-box-inner div.variation-selector-container  div.a-section').each(function(i,v){
        if($(this).find('label').length){
            var option = {
                name : $(this).find("label").text().replace(":", "").trim(),
                values : []
            };
            if($(this).find('select option').length>0){
                $(this).find('select option').each(function(i){
                    if($(this).val()!= 'null'){
                        option.values.push($(this).text().replace(' / ','/').trim().replace("|","-"));
                    }
                })
            }
        }
        else if($(this).find('.vdp-variation-selector-color-name-container').length){
            var option = {
                name : $(this).find('.vdp-variation-selector-color-name-container span:first').text().replace(":", "").trim(),
                values : []
            };
            if($(v).find('ul li').length){
                $(v).find('ul li').not('li.vdp-variation-selector-swatch-expand-container').each(function(i){
                    var img=$(this).find('img').attr("src");
                    var val=$(this).find('img').attr("alt").replace('Swatch','').trim().replace("|","-");
                    var obj = {
                        val : val,
                        img : img
                    };
                    map.push(obj);
                    option.values.push($(this).find('img').attr("alt").replace('Swatch','').trim().replace("|","-"));
                })
            }
        }
        options.push(option)
    });
    if($("#MediaMatrix").length){
        $("div#MediaMatrix #formats #tmmSwatches ").each(function(inx){
            var option = {
                name : 'Formats',
                values : []
            };
            $('body').find("#tmmSwatches ul li").each(function () {
                var $this = $(this).find("a").find("span").eq(0);
                

                if($this.find('style').length) {
                    $this.find('span').remove();
                    $this.find('style').remove();
                }
                if ($this.text() != '') {
                    option.values.push($this.text().trim().replace("|","-"));
                }
            });
            var empty = true;

            $.each(option.values, function(k, v) {

                if (v && v.length > 0) {
                    empty = false;
                    return false;
                }
            });
            if (!empty) {

                options.push(option);
            }
        })
    }

    if($("#mediaTabsHeadings").length) {
        var option = {
            name : 'Formats',
            values : []
        };
        $("div#mediaTabsHeadings ul li .mediaTab_title").each(function(inx){
            if ($(this).text() != '') {
                option.values.push($(this).text().trim().replace("|","-"));
            }
        });
        options.push(option);
    }

    if(window.location.href.indexOf('.fr') != -1 || window.location.href.indexOf('.es') != -1 || window.location.href.indexOf('.de') != -1 || window.location.href.indexOf('.it') != -1){
        $.each(options, function (i, v) {
            v.values = v.values.filter(Boolean);
        })
    };

    return {
        options : options,
        map : map
    };
}

function returnAmazonAsin() {
    var data = $('body').not('#shadow').html();
    data = data.replace('"dimensionValuesDisplayData" : {}',' ').replace('"dimensionValuesDisplayData":{}',' ');
    var asin = '';
    var url = $('#tell-a-friend[data-close="Close"]').attr('data-dest');
    if(url !== undefined) {
        $.urlParam = function(name){
            var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(url);
            if(results)
                return results[1] || 0;
            return false;
        };
        return $.urlParam('parentASIN');
    }
    if(data.match('current_asin=')){
        asin = data.split('current_asin="')[1].split('"')[0];
    } else if (data.match('current_asin')){
        asin = data.split('current_asin"')[1].replace(/\\/g,"").split('"')[1];
    }
    else if(data.match('parentASIN'))
    {
        if(data.split('parentASIN=').length > 1)
        {
            asin = data.split('parentASIN=')[1].split('&')[0];
        }
    }
    if(asin.length > 0 && (asin.length<8 || asin.length>12) ){
        asin = data.split(';asin=')[1].replace('&',';').replace(/\\/g,"").split(';')[0];
    }
    return asin;
}

function getImportifyAmazonVariantsPrice(options, product) {
    var optionName = [];
    $.each(options, function (i, item) {
        optionName.push(item.name);
    });
    var region = href.split('amazon.');
    region = region[1].split('/')[0];
    var asin = returnAmazonAsin();
    chrome.runtime.sendMessage({
        command : "changevariantsPricce",
        data: JSON.stringify({region: region, variants:product.product.variants, asin: asin})
    },function (result) {
        if(result) {
            try {
                result = JSON.parse(result);
                if(!$.isEmptyObject(result)) {
                    product.product.variants = result;
                }
            } catch (e) {
            }
        }
    });
}

function gui_amazon(product, resultPrice, mapData)
{

    importifyAddAmazonDescriptionPictures(product.product.images);

    $('#full_description_check').parent().attr("style","");


    $('#sku_global').closest('label').html('Product ASIN <input id="sku_global" type="text">');

    // Set title early — before vendor/price extraction which could fail
    localStorage.removeItem('dsc');
    $("#shadow #nameAll").val(product.product.title);

    try {
    var supplier = $('#bylineInfo').text().trim();
     supplier = supplier.replace(/\s+/g, ' ');

    if($('#bylineInfo .author').length > 0 && $('#bylineInfo .author').length > 1)
    {
        supplier = $('#bylineInfo .author').first().text().trim();
    }

    if(supplier.indexOf('{')>-1){
         supplier = $('#bylineInfo').find('.a-link-normal.contributorNameID').text();
    }
    if(supplier){
        // Strip common Amazon vendor prefixes
        supplier = supplier.replace(/^Brand:\s*/i, '').replace(/^Visit the\s+/i, '').replace(/\s+Store$/i, '').replace(/^Visit\s+/i, '').trim();
        $('#vendorIn').val(supplier);
    } else if($('#brand').text()){
        supplier = $('#brand').text();
        supplier = supplier.replace(/^Brand:\s*/i, '').trim();
        $('#vendorIn').val(supplier.trim());
    }else{
       supplier =  $('#brand').attr('href');
       if(supplier){
           supplier = supplier.split('/')[1];
           supplier = supplier.replace('-', ' ');
           $('#vendorIn').val(supplier.trim());
       }
    }
    } catch(e) { console.error('Importify: vendor extraction error', e); }

    var price = getAmazonPrice();
    if(typeof price === 'string') {
        price = price.replace(/[!"#£qwertyuiop¥asdfghjklzxc₺vbnmCDN$USABEFGHIJKLMO₹PQRTVWXYZ+%&'()*\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    }

    // For unqualifiedBuyBox (no direct buy option), force price to 0 and show popup
    if($("#unqualifiedBuyBox").length > 0 && (!price || price == 0 || (typeof price === 'string' && !parseFloat(price))))
    {
        price = 0;
        $("#shadow #costInShop").val(0);
        addPriceMultipler();
    }
    else if(typeof price != 'number'){
        if(price && price.trim() !=0 && price.trim() != '0' && price.trim() !='.') {
            $("#shadow #costInShop").val(importifyToFloat(price));
            addPriceMultipler();
        }
        else
        {
            price = 0;
            $("#shadow #costInShop").val(0);
            addPriceMultipler();
        }
    }else{
        if(price)
        {
            if(typeof(price) != 'number')
            {
                $("#shadow #costInShop").val(importifyToFloat(price));
            }
            else
            {
                $("#shadow #costInShop").val(price);
            }
            addPriceMultipler();
        }
        else
        {
            price = 0;
            $("#shadow #costInShop").val(0);
            addPriceMultipler();
        }
    }

    if(localStorage.weightOption == 1 && product.product.weight > 0) {
        $("#shadow #weightIn").val(product.product.weight);
    }
    else if(product.product.weight < 0)
    {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    else {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }

    try { setDescription(); } catch(e) { console.error('Importify: setDescription error', e); }
    $('body').on('click', '#shadow #reload_description', function () {
        setDescription()
    });
    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag && localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes") {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }
    

    var show = true;
    var title = product.product.title;
    if(show==true) {
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );
        if(localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes")
        {
            $("#shadow #tagIn").val(importifyGetAmazonTags());
        }
        var optionsAndImages = {options: {}, map: []};
        try {
            optionsAndImages = getAmazonOptions(product);
            if($.isEmptyObject(optionsAndImages.options)) {
                optionsAndImages = getAliOptions(product);
            }
        } catch(e) { console.error('Importify: options extraction error', e); }
        if(optionsAndImages.map.length < 1 && mapData.length) {
            optionsAndImages.map = mapData;
        }
        if(optionsAndImages.hasOwnProperty('countMap')) {
            product.countMap =  optionsAndImages.countMap;
        }
        product.product.body_html = "";

        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);

        if(window.importifyAmazonVariants.length > 0 && window.importifyAmazonVariantAjax == false)
        {
            try { product.product.variants = importifyAmazonMapProductVariantsPrices(product.product.variants); } catch(e) { console.error('Importify: variant price mapping error', e); }
        }
        var map = optionsAndImages.map;

        if(mapData.length)
        {
            map = mapData;
        }

        var sku = '';
        $('#switch').click(function(){
            if($('#switch').is(':checked')){
                $('#global').hide();
                $.each(product.product.variants,function(i,v){
                    sku += '<div style="margin:1%" class = "sku_barcode sku_'+i+'"><h4 style="margin-bottom: 2%">Variant #'+ (i+1) +': '+v.title+'</h4><label style="float: left" class="'+i+'"> Variant SKU  <input type="text"  class="sku_'+i+'"></label><label style="float:right;" class="'+i+'"> Variant Barcode  <input type="text"  class="barcode_'+i+'"></label> </div><hr class="hr" style="margin-top:8%">';
                });
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
        var data = $('body').not('#shadow').html();
        data = data.replace('"dimensionValuesDisplayData" : {}',' ').replace('"dimensionValuesDisplayData":{}',' ');
        getAsin();
        var var_price = '';
        var variant_images = optionsAndImages.map;

        // Register with centralized variant handler (replaces duplicate #price_switch click binding)
        ImportifyVariantHandler.register(product, optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        $('#sku_global').val(localStorage.getItem('sku_asin'));
        importifyCheckProductOverride();
        $("body").on("click", "#shadow #addBtnSec", function() {
            if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset', 'Select at-least 1 variant to import')
                return  false;

            }
            if(!importRequaridParamsImportify()){
                return false;
            }
            var price = $("#shadow #priceInputElm").val();
            var collection = $("#collect").multipleSelect("getSelects");
            var oldPrice = $("#shadow #oldPriceInputElm").val();
            var single = $("#shadow #multipleRadio").prop("checked");
            var description = $("#shadow #description").val().replace(/\n/g, "");
            var type = $("#shadow #typeIn").val();
            var tag = $("#shadow #tagIn").val();
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
            var priceEnd = localStorage.getItem('PriceEnding');

            localStorage.pType = type;
            localStorage.pTag = tag;
            // localStorage.pWeight = weight;
            localStorage.dsc = $("#shadow #description").val();
            if($('#switch').is(':checked')){
                $.each(product.product.variants,function(i,v){

                    if($('input.sku_'+i).val().length>0){
                        v.sku= $('input.sku_'+i).val()
                    }if($('input.barcode_'+i).val().length>0){
                        v.barcode=$('input.barcode_'+i).val()
                    }
                })
            } else{
                $.each(product.product.variants,function(i,v){
                    if($('#sku_global').val().length>0){
                        v.sku= $('#sku_global').val()
                    }if($('#barcode_global').val().length>0){
                        v.barcode=$('#barcode_global').val()
                    }
                })
            }
            /* s */
            if($('#var_price input.include_variant').length>0) {
                if (!$('input.include_variant').is(':checked')) {
                    product.product.options = '';
                } else {
                    product.product.variants = $.grep(product.product.variants,function(el,i) {
                        if(!$('input.include_variant_'+i).is(':checked')) {
                            return false
                        }
                        return true;
                    })
                }
            };
            var sku_code = '';
            $.each(product.product.variants, function(k, v) {
                if(v.sku){
                    sku_code = v.sku;
                    return false;
                }
            });


            if($('#price_switch').is(':checked')){
                $.each(product.product.variants,function(i,v){
                    if($('input.variant_price_'+i).val().length>0){
                        v.price= $('input.variant_price_'+i).val()
                    } else{
                        v.price = price;
                    }

                    v.compare_at_price = importifyChangeCompareAtPrice(v.compare_at_price);
                })
            } else if(window.importifyAmazonVariants.length < 1){
                $.each(product.product.variants,function(i,v){
                    v.price= price
                    v.compare_at_price = oldPrice;
                });
            }
            if (!single) {
                var name = $("#shadow #nameAll").val();
               // product.product.images = getCheckedImages();
                product.product.title = name; product.product.collection = collection;
                product.product.body_html = description;
                product.product.product_type = type;
                product.product.published = published;
                product.product.tags = tag;product.product.vendor = $("#shadow #vendorIn").val();
                product.product.price_markup = price_val;
                product.product.cp = oldPrice_val;
                product.product.cent = priceEnd;
                product.product.weight = weight;
                product.product.sku = sku_code;
                product.product.main_image = $("#shadow #main_image_path").val();

                $.each(product.product.variants, function(k, v) {
                    //v.compare_at_price = oldPrice;
                    v.weight = weight;
                });
                addProduct(product, map);
            } else {
                var variants = product.product.variants;
                singles(variants, description, type, published, tag, weight, optionsAndImages);
            }
        });
    }
}

function addAmazonAffiliate() {
    if(importifyAffiliate && href.indexOf('amazon') > -1) {
        $('#shadow .importify-affiliate').fadeIn();
    } else {
        affiliate = '';
        aliexpressAffiliate  = '';
        $('#shadow .importify-affiliate').fadeOut();
        return false;
    }
    $('#maindiv .importify-amazon').show();

    var region = href.split('amazon.')[1];
    region = region.split('/')[0];
    chrome.runtime.sendMessage({
        command : "affiliate",
        region : region
    },function (result) {
        $('#maindiv .importify-amazon #default-added-product').prop('checked', true);
        if(result.length) {
            $('#maindiv .importify-amazon #amazon-affiliate').prop('disabled', false);
            affiliate = result;
        } else {
            $('#maindiv .importify-amazon #amazon-affiliate').prop('disabled', true);
        }
    });
}
function getAmazonProductNameImprtify() {
    var name = '';
    if ($("#title span#ebooksProductTitle").length) {
        name = $("#title span#ebooksProductTitle");
    } else if ($("#mediaProductTitle").length) {
        name = $("#mediaProductTitle");
    } else if ($("#mnbaProductTitleAndYear").length) {
        name = $("#mnbaProductTitleAndYear");
    } else if ($("#product-title h1.a-size-large").length) {
        name = $("#product-title h1.a-size-large");
    } else if ($("#productTitle").length) {
        name = $("#productTitle");
    } else  {
        name = $("#title span#productTitle");
    }
    if(name.length) {
        name = $.trim(name.text());
    }
    return name;
}
function  getAsin() {
    var url_data = '';
    if(window.location.href.indexOf('/ref=')>-1){
        url_data = window.location.href.split('/ref')[0];
    }else{
        url_data = window.location.href.split('?')[0];
    }
    var asin = url_data.split('/');
        asin = asin[asin.length - 1];
    if($('th:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('th:contains(ASIN)').first().closest('tr').find('td').first().text().trim())
    }else if($('tr:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('tr:contains(ASIN)').first().find('td').first().text().trim())
    }else if($('.a-text-bold:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('.a-text-bold:contains(ASIN)').first().closest('.a-list-item').text().split(':')[1].trim().replaceAll(" ",""))
    }else if($('li:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('li:contains(ASIN)').first().text().split(':')[1].trim())
    }else if($('.a-color-secondary.a-size-base.prodDetSectionEntry:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('.a-color-secondary.a-size-base.prodDetSectionEntry:contains(ASIN)').first().closest('tr').find('td').first().text().trim())
    }else if($('td:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('td:contains(ASIN)').first().closest('tr').find('.value').first().text().trim())
    }else if($('b:contains(ASIN)').length){
        localStorage.setItem('sku_asin',$('b:contains(ASIN)').first().closest('li').text().split(':')[1].trim())
    }else if(asin != undefined){
        localStorage.setItem('sku_asin',asin)
    }else{
        localStorage.setItem('sku_asin','')

    }


}
function  setDescription() {
    var desc = getProductDescriptionZonify();

    // Fallback: if getProductDescriptionZonify returned empty, try direct extraction
    if(!desc || !$.trim(desc).length)
    {
        if($("#feature-bullets").length > 0 && $("#feature-bullets").text().trim().length > 0)
        {
            var fbClone = $("#feature-bullets").clone();
            fbClone.find("script, style").remove();
            desc = fbClone.html();
        }
        else if($("#productDescription").length > 0 && $("#productDescription").text().trim().length > 0)
        {
            var pdClone = $("#productDescription").clone();
            pdClone.find("script, style").remove();
            desc = pdClone.html();
        }
    }

    localStorage.setItem("importify_default_description",desc);
    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
        $(".description_checkbox:checked").prop("checked", false);
        if(custom_desc_data.id == "default_desc")
        {
            //desc = setBanggoodSpecs(true);
            $("#shadow #default_description_check").prop("checked",true);
        }
        else if(custom_desc_data.id == "full_desc")
        {
            desc = getProductDescriptionZonify()+setAmazonOverview(true);
            $("#shadow #full_description_check").prop("checked",true);
        }
        else
        {
            desc = replaceCustomDesc(custom_desc_data);
            $("#shadow #custom_description_check").prop("checked",true);
        }
        var info = desc;
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        
        return;
    }
    else
    {
        var info = desc;
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        
    }
    
    localStorage.setItem('dsc',desc);
    var info = localStorage.dsc ;

    $("#shadow #description").val(getCheckedVideos()+desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    $("#shadow #description").find('li#replacementPartsFitmentBullet').remove();
    $("#shadow #description").find('div#hsx-rpp-bullet-fits-message').remove();

    $('#shadow #description').find('*').removeAttr('style');
    $('#shadow #description').find('*').removeAttr('id');
    $('#shadow #description').find('*').removeAttr('class');
    $('#shadow #description').css('color', 'black');
    if($('#shadow #description a').length){
        $('#shadow #description').find('span:contains("›")').remove();
        $('#shadow #description a').remove();
    }
    var html = $('#shadow #description').val();
    var html_div = document.createElement("div");
    $(html_div).append(html);

    if($(html_div).find("script"))
    {
        $(html_div).find("script").remove();
    }
    html = $(html_div).html();
    // try
                $('#shadow #description').val(getCheckedVideos()+html);
                localStorage.setItem("importify_default_description",html);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());


   

    localStorage.setItem("video_default_description", $("#shadow #description").val());
}


function generateAmazonVideoList()
{
    var tmp_video_content_html = "";

    // Method 1: Parse triggerVideoAjax embedded JSON (older Amazon pages)
    try {
        if($('script:contains(triggerVideoAjax)').length){
            let scriptData = $('script:contains(triggerVideoAjax)').text();
            let startMarker = "A.$.parseJSON('";
            let startIdx = scriptData.indexOf(startMarker);
            if(startIdx > -1) {
                let content = scriptData.slice(startIdx + startMarker.length);
                content = content.slice(0, content.indexOf("');"));
                // Fix escaped quotes for valid JSON — unescape \' to ' and \" to "
                content = content.replace(/\\'/g, "'").replace(/\\"/g, '"');
                let videoData = JSON.parse(content);
                if(videoData && videoData.hasOwnProperty('videos'))
                {
                    $.each(videoData.videos, function (key, value)
                    {
                        var tmp_video_image = value.slateUrl || '';
                        var tmp_video_link = value.url || '';
                        var tmp_video_width = "100%";
                        var tmp_video_height = "";

                        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                    });
                }
            }
        }
    } catch(e) {
    }

    // Method 2: Find DOM <video> elements with .mp4 sources (modern Amazon pages)
    if(!tmp_video_content_html.length) {
        try {
            var videoSeen = {};
            // Look for video elements or source elements with .mp4 URLs
            $('video source, video[src]').each(function() {
                var videoSrc = $(this).attr('src') || '';
                // Skip blob URLs and empty sources
                if(!videoSrc || videoSrc.indexOf('blob:') === 0) return;
                // Only grab .mp4 video files
                if(videoSrc.indexOf('.mp4') === -1) return;
                // Skip duplicates
                if(videoSeen[videoSrc]) return;
                videoSeen[videoSrc] = true;

                // Try to find a poster/thumbnail: check parent video element or nearby img
                var posterUrl = '';
                var parentVideo = $(this).closest('video');
                if(parentVideo.length) {
                    posterUrl = parentVideo.attr('poster') || '';
                }
                // Fallback: use the main product image as thumbnail
                if(!posterUrl) {
                    posterUrl = $('#landingImage').attr('src') || $('#imgBlkFront').attr('src') || '';
                }

                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+posterUrl+'" data-video-source="'+videoSrc+'" data-video-width="100%" data-video-height=""><br><input type="checkbox" ></label></div>';
            });
        } catch(e) {
        }
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);

        setVideoClick();
    }
}

function setAmazonDefaultDesc(output=false)
{
    var desc = getProductDescriptionZonify();

    if(output)
    {
        return desc;
    }

    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function setAmazonOverview(output=false)
{
    var tmp_desc = "";

    if($("#dpx-aplus-3p-product-description_feature_div").length > 0)
    {
        if($("#dpx-aplus-3p-product-description_feature_div #aplus3p_feature_div .aplus-v2.celwidget").length > 0)
        {
            $("#dpx-aplus-3p-product-description_feature_div #aplus3p_feature_div .aplus-v2.celwidget .celwidget").each(
                function()
                {
                    var tmp_content = "";

                    $(this).find("h3").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("p").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    tmp_desc +=tmp_content;
                }
            );
        }
    }

    if(tmp_desc.length < 1 && $("#dpx-aplus-product-description_feature_div").length > 0)
    {
         if($("#dpx-aplus-product-description_feature_div #aplus_feature_div .aplus-v2.celwidget").length > 0)
        {
            $("#dpx-aplus-product-description_feature_div #aplus_feature_div .aplus-v2.celwidget .celwidget").each(
                function()
                {
                    var tmp_content = "";

                    $(this).find("h3").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("p").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    tmp_desc +=tmp_content;
                }
            );
        }
    }

    if(tmp_desc.length < 1 && $("#aplus_feature_div").length > 0)
    {
         if($("#aplus_feature_div .aplus-v2.celwidget").length > 0)
        {
            $("#aplus_feature_div .aplus-v2.celwidget .celwidget").each(
                function()
                {
                    var tmp_content = "";

                    $(this).find("h3").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("p").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    tmp_desc +=tmp_content;
                }
            );
        }
    }

     if(tmp_desc.length < 1 && $("#aplus-2_feature_div").length > 0)
    {
         if($("#aplus-2_feature_div .aplus-v2.celwidget").length > 0)
        {
            $("#aplus-2_feature_div .aplus-v2.celwidget .celwidget").each(
                function()
                {
                    var tmp_content = "";

                    $(this).find("h3").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("p").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    tmp_desc +=tmp_content;
                }
            );
        }
    }

    if(tmp_desc.length < 1 && $("#aplus3p_feature_div").length > 0)
    {
        if($("#aplus3p_feature_div .aplus-v2.celwidget").length > 0)
        {
            $("#aplus3p_feature_div .aplus-v2.celwidget .celwidget").each(
                function()
                {
                    var tmp_content = "";

                    $(this).find("h3").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("p").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    tmp_desc +=tmp_content;
                }
            );
        }
    }

    if(tmp_desc.length < 1 && $("#aplus3p-2_feature_div").length > 0)
    {
        if($("#aplus3p-2_feature_div .aplus-v2.celwidget").length > 0)
        {
            $("#aplus3p-2_feature_div .aplus-v2.celwidget .celwidget").each(
                function()
                {
                    var tmp_content = "";

                    $(this).find("h3").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    $(this).find("p").each(
                        function()
                        {
                            tmp_content += this.outerHTML;
                        }
                    );

                    tmp_desc +=tmp_content;
                }
            );
        }
    }
    if(output)
    {
        return tmp_desc;
    }

    $("#shadow #description").val(tmp_desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function setAmazonOverviewSpecs()
{
    var desc = setAmazonDefaultDesc(true)+setAmazonOverview(true);
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function importifyGetAmazonTags()
{
    var output = "";

    if($("#wayfinding-breadcrumbs_container ul").length > 0)
    {
        $("#wayfinding-breadcrumbs_container ul li").each(
            function()
            {
                if(!$(this).hasClass("a-breadcrumb-divider"))
                {
                    if(typeof($(this).find("a").attr("id")) !== "undefined" && $(this).find("a").attr("id") == "breadcrumb-back-link")
                    {

                    }
                    else
                    {
                        output += $(this).find("a").text().trim()+",";
                    }
                }
            }
        );

        output= output.slice(0, -1);
        return output; 
    }
    return output;
}

function importifyCheckAmazonPricingType()
{
    var variant_pricing_type = "";

    $("script").each(
        function()
        {
            if($(this).text().indexOf("twister-js-init-dpx-data") > -1)
            {
                variant_pricing_type = "twister_js";
            }
        }
    );

    if(variant_pricing_type == "" && $("#centerCol #MediaMatrix").length > 0)
    {
        variant_pricing_type = "media_matrix";
    }

    if(variant_pricing_type == "" && $("#bookTwisterMessage_feature_div").length > 0)
    {
        variant_pricing_type = "tmm_swatch";
    }

    switch(variant_pricing_type) {
        case "twister_js":
            importifyGetAmazonTwisterData();
            break;
        case "media_matrix":
            importifyGetMediaMatrixData();
            break;
        case "tmm_swatch":
            importifyGetTmmSwatchData();
            break;
        default:
            // console.log("Normal");
            // setTimeout(
            //         function()
            //         {
            //             startImportifyGui();
            //         },1000
            //     );
    }
}

function importifyGetTmmSwatchData()
{
    var variant_list = [];

    if($("#tmmSwatches").length > 0)
    {
        $("#tmmSwatches div[id*='tmm-grid-swatch']").each(
            function()
            {
                let variant_sku = "";
                let variant_price = 0;
                let variant_name = "";

                if($(this).find("script").length > 0)
                {
                    $(this).find("script").remove();
                }

                if($(this).find("style").length > 0)
                {
                    $(this).find("style").remove();
                }

                variant_name = $(this).find(".slot-title").text().trim();

                if($(this).find(".slot-price").length > 0)
                {
                    variant_price =  $(this).find(".slot-price").text().trim();
                }

                if($(this).hasClass("selected"))
                {
                    if(window.location.pathname.indexOf("dp/") > -1)
                    {
                        variant_sku = window.location.pathname.split("dp/")[1].split("/")[0];
                    }
                    else if(window.location.pathname.indexOf("gp/") > -1)
                    {
                        variant_sku = window.location.pathname.split("/").pop();
                    }
                }
                else
                {
                    if($(this).find("a").length > 0 && $(this).find("a").attr("href").indexOf("/dp/")> -1)
                    {
                        variant_sku = $(this).find("a").attr("href").split("dp/")[1].split("/")[0];
                    }
                }

                var tmp_variant = [];
                tmp_variant["sku"] = variant_sku;
                tmp_variant["option_1"] = variant_name;
                tmp_variant["price"] = importifyToFloat(importifyReplaceCurrency(variant_price));

                variant_list.push(tmp_variant);
            }
        );
    }

    window.importifyAmazonVariants  = variant_list;
}

function importifyGetMediaMatrixData()
{
    var variant_list = [];

    $("#centerCol #MediaMatrix #tmmSwatches ul li").each(
        function()
        {
                let price = 0;

                if($(this).find(".a-color-secondary").length > 0)
                {
                    if($(this).find(".a-color-secondary").length > 1)
                    {
                        price = $(this).find(".a-color-secondary").eq(1).text().trim();
                    }
                    else
                    {
                        price = $(this).find(".a-color-secondary").eq(0).text().trim();
                    }
                }
                
                if(price == 0 && $(this).find(".a-color-price").length > 0)
                {
                    if($(this).find(".a-color-price").length > 1)
                    {
                        price = $(this).find(".a-color-price").eq(0).text().trim();
                    }
                    else
                    {
                        price = $(this).find(".a-color-price").text().trim();
                    }
                }

                var variant_name = $(this).find("a").find("span").eq(0).text().trim().replace("|","-");

                var sku = "";

                if($(this).hasClass("selected"))
                {
                   sku = window.location.pathname.split("dp/")[1].split("/")[0];
                }
                else
                {
                    sku = $(this).find("a").attr("href").split("dp/")[1].split("/")[0];
                }

                var tmp_variant = [];
                tmp_variant["sku"] = sku;
                tmp_variant["option_1"] = variant_name;
                tmp_variant["price"] = importifyToFloat(importifyReplaceCurrency(price));

                variant_list.push(tmp_variant);
        }
    );

    window.importifyAmazonVariants  = variant_list;
    
}

function importifyGetAmazonTwisterData()
{
    var json_object = "";

    $("script").each(
        function()
        {
            if($(this).text().indexOf("twister-js-init-dpx-data") > -1)
            {
                var start_pos = $(this).text().indexOf("var dataToReturn = ")+19;
                var end_pos = $(this).text().indexOf("return dataToReturn;");
                var json_text = $(this).text().substring(start_pos,end_pos);
                const regex_pattern = /,\n[\ ]+]/g;

                try{
                    json_object = jQuery.parseJSON(json_text.replace(regex_pattern,"\n]").replaceAll(",]","]").replace("};\n","}").replace('" + "',"").trim());
                    return false;
                }
                catch(error)
                {
                }

                try {

                    json_object = jQuery.parseJSON(json_text.replaceAll("\n","").replaceAll("             ","").replace("};","}").replaceAll(",]","]").replaceAll(",   ]","]").replace('" + "',"").replace("},   }","}}").trim());
                    return false;
                }
                catch(error)
                {
                }
            }
        }
    );

    if(json_object !== "")
    {
        window.importifyAmazonProductData = json_object;
        importifyGetAmazonTwisterVariantPrices(json_object);
    }
}

function importifyGetAmazonTwisterVariantPrices(product_json)
{
    var variant_list = [];
    var option_number = 0;

    if(typeof(product_json.dimensionValuesDisplayData) !== "undefined")
    {
        for(let variant_item in product_json.dimensionValuesDisplayData)
        {
            var tmp_variant = [];
            tmp_variant["sku"] = variant_item;

            option_number = product_json.dimensionValuesDisplayData[variant_item].length;

            for (var i = 0; i < product_json.dimensionValuesDisplayData[variant_item].length; i++) 
            {
                var option_number = i+1;
                tmp_variant["option_"+option_number] = product_json.dimensionValuesDisplayData[variant_item][i].replace("|","-");
            }

            variant_list.push(tmp_variant);
        }
    }

    switch(option_number)
    {
        case 1:
            window.importifyAmazonVariants = variant_list;
            variant_list = importifyGetSingleTwisterPrices(variant_list);
            break;
        case 2:
        case 3:
        case 4:
            window.importifyAmazonVariants = variant_list;
            window.importifyAmazonVariantAjax = true;
            $(".importify-processing-btn").remove();
            addBackgroundMsgBox();
            $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>0/"+window.importifyAmazonVariants.length);
            // Fire all AJAX requests in parallel for fast loading
            importifyGetAmazonVariantParallel();
            break;
    }

}

/**
 * Fire ALL variant AJAX requests in parallel instead of sequentially.
 * Uses a completion counter to know when all responses are back,
 * then runs the price mapping once.
 */
function importifyGetAmazonVariantParallel()
{
    var totalVariants = window.importifyAmazonVariants.length;
    var completedCount = 0;

    // Pre-compute shared AJAX params once (not per-request)
    var amazon_ajax_params = null;
    var immutableParams = null;

    $('body script[type="a-state"]').each(function() {
        if($(this).text().indexOf("pageRefreshUrlParams") > -1) {
            amazon_ajax_params = JSON.parse($(this).text());
        }
    });

    if(typeof(window.importifyAmazonProductData.twisterUpdateURLInfo) !== "undefined") {
        immutableParams = window.importifyAmazonProductData.twisterUpdateURLInfo.immutableParams;
    }

    function onVariantComplete() {
        completedCount++;
        $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>"+completedCount+"/"+totalVariants);
        if(completedCount >= totalVariants) {
            $("#importifyAmazonProcessMsgText").html("Mapping Variant Information");
            // product may not be built yet if parallel AJAX finishes before GUI init
            // Wait for product to be ready before mapping prices
            var waitForProduct = setInterval(function() {
                if(typeof product !== "undefined" && product && product.product && product.product.variants) {
                    clearInterval(waitForProduct);
                    product.product.variants = importifyAmazonMapProductVariantsPrices(product.product.variants);
                    $("#importifyAmazonProcessMsg").remove();
                }
            }, 200);
            // Safety timeout: stop waiting after 30 seconds
            setTimeout(function() { clearInterval(waitForProduct); }, 30000);
        }
    }

    for(var v = 0; v < totalVariants; v++)
    {
        (function(variant_data) {
            var asin = variant_data["sku"];
            var search_params = "";

            if(immutableParams) {
                search_params = new URLSearchParams(immutableParams).toString();
                search_params += "&acAsin="+asin+"&asinList="+asin+"&id="+asin;
            } else if(amazon_ajax_params) {
                // Clone params so parallel calls don't collide
                var params = JSON.parse(JSON.stringify(amazon_ajax_params.pageRefreshUrlParams));
                params.ppw = "";
                params.ppl = "";
                params.isFlushing = 2;
                params.dpEnvironment = "hardlines";
                params.acAsin = asin;
                params.asinList = asin;
                params.id = asin;
                params.mType = "full";
                params.psc = 1;
                search_params = new URLSearchParams(params).toString();
            }

            if(!search_params) {
                // No params available, count as done with no price
                onVariantComplete();
                return;
            }

            var request_url = "https://"+window.location.host+"/gp/twister/ajaxv2?"+search_params;

            $.ajax({
                url: request_url,
                complete: function(xhr, status) {
                    var request_asin = this.url.split("asinList=")[1].split("&")[0];
                    importifyParseAmazonAjaxResponseParallel(xhr.responseText, request_asin);
                    onVariantComplete();
                }
            });
        })(window.importifyAmazonVariants[v]);
    }
}

/**
 * Parse a single AJAX response and store the price — no chaining to next request.
 * This is the parallel-safe version of importifyParseAmazonAjaxResponse.
 */
function importifyParseAmazonAjaxResponseParallel(respose_text, request_asin)
{
    var content_array = respose_text.split("&&&");

    for (var i = 0; i < content_array.length; i++)
    {
        if(content_array[i].indexOf("apex_desktop") > -1)
        {
            try {
                var apex_object = JSON.parse(content_array[i]);
                var tmp_price_value = "0";

                if($(apex_object.Value.content.apex_desktop).find(".apexPriceToPay").length > 0)
                {
                    tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".apexPriceToPay").find("span").first().text().trim();
                    tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
                }

                if($(apex_object.Value.content.apex_desktop).find(".priceToPay").length > 0 && tmp_price_value == "0")
                {
                    tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".priceToPay").find("span").first().text().trim();
                    if(tmp_price_value == '' || tmp_price_value == 0)
                    {
                        if($(apex_object.Value.content.apex_desktop).find(".priceToPay").find("span").eq(1))
                        {
                            tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".priceToPay").find("span").eq(1).text().trim();
                        }
                    }
                    tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
                }

                if(tmp_price_value.length < 1 && $(apex_object.Value.content.apex_desktop).find(".twisterSwatchPrice").length > 0)
                {
                    tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".twisterSwatchPrice").find("span").first().text().trim();
                    tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
                }

                if(tmp_price_value.length < 1 && $(apex_object.Value.content.apex_desktop).find("#corePriceDisplay_desktop_feature_div .a-price-whole").length > 0)
                {
                    tmp_price_value = $(apex_object.Value.content.apex_desktop).find("#corePriceDisplay_desktop_feature_div .a-price-whole").text().trim();
                    tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
                }

                for (var j = 0; j < window.importifyAmazonVariants.length; j++)
                {
                    if(window.importifyAmazonVariants[j]["sku"] == request_asin)
                    {
                        window.importifyAmazonVariants[j]["price"] = tmp_price_value;
                        break;
                    }
                }
            } catch(e) {
            }
            return;
        }
    }

    // Fallback: try unifiedPrice_feature_div (older Amazon format)
    for (var i = 0; i < content_array.length; i++)
    {
        if(content_array[i].indexOf("unifiedPrice_feature_div") > 0)
        {
            try {
                var apex_object = JSON.parse(content_array[i]);
                var tmp_price_value = "0";

                if($(apex_object.Value.content.apex_desktop).find(".priceBlockBuyingPriceString").length > 0)
                {
                    tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".priceBlockBuyingPriceString").find("span").first().text().trim();
                    tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
                }
                else if($(apex_object.Value.content.unifiedPrice_feature_div).find(".priceBlockBuyingPriceString").length > 0)
                {
                    tmp_price_value = $(apex_object.Value.content.unifiedPrice_feature_div).find(".priceBlockBuyingPriceString").text().trim();
                    tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
                }

                for (var j = 0; j < window.importifyAmazonVariants.length; j++)
                {
                    if(window.importifyAmazonVariants[j]["sku"] == request_asin)
                    {
                        window.importifyAmazonVariants[j]["price"] = tmp_price_value;
                        break;
                    }
                }
            } catch(e) {
            }
            return;
        }
    }
}

function importifyMatchVariantPrice($elem, option_asin, variant_list)
{
    for (var i = 0; i < variant_list.length; i++)
    {
        if(variant_list[i].sku == option_asin)
        {
            if($elem.find(".twisterSwatchPrice").length > 0)
            {
                variant_list[i].price = importifyToFloat(importifyReplaceCurrency($elem.find(".twisterSwatchPrice").text().trim()));
            }

            if($elem.find(".olpWrapper").length > 0)
            {
                var tmp_price = $elem.find(".olpWrapper").text().trim().split(" ");
                tmp_price = tmp_price[tmp_price.length-1];

                variant_list[i].price = importifyToFloat(importifyReplaceCurrency(tmp_price));
                if(window.location.href.indexOf("amazon.com.tr") > -1)
                {
                    variant_list[i].price = importifyToFloat(importifyReplaceCurrency($elem.find(".olpWrapper").text().split("TL")[0].trim()));
                }
            }

            if(typeof(variant_list[i].price) == "undefined" && $elem.find(".olpMessageWrapper").length > 0)
            {
                if($elem.find(".olpMessageWrapper").html().indexOf("br") > 0)
                {
                    var tmp_price = $elem.find(".olpMessageWrapper").html().split("<br>");
                    tmp_price = tmp_price[tmp_price.length-1];

                    variant_list[i].price = importifyToFloat(importifyReplaceCurrency(tmp_price));
                }
                else
                {
                    variant_list[i].price = importifyToFloat(importifyReplaceCurrency($elem.find(".olpMessageWrapper").text().trim()));
                }
            }

            if(typeof(variant_list[i].price) == "undefined" && $elem.find(".a-color-secondary").length > 0)
            {
                variant_list[i].price = importifyToFloat(importifyReplaceCurrency($elem.find(".a-color-secondary").text().trim()));
                if(window.location.href.indexOf("amazon.com.tr") > -1)
                {
                    variant_list[i].price = importifyToFloat(importifyReplaceCurrency($elem.find(".a-color-secondary").text().split("TL")[0].trim()));
                }
            }
        }
    }
}

function importifyGetSingleTwisterPrices(variant_list)
{
    if($("#twister_feature_div").length > 0)
    {
        if($("#twister_feature_div ul li .twisterSwatchPrice").length < 1 && $("#twister_feature_div ul li .olpWrapper").length < 1 && $("#twister_feature_div ul li .olpMessageWrapper").length < 1)
        {
            window.importifyAmazonVariants = variant_list;
            $(".importify-processing-btn").remove();
            addBackgroundMsgBox();
            $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>0/"+window.importifyAmazonVariants.length);
            importifyGetAmazonVariantParallel();
            return variant_list;
        }
        else
        {
            var twisterSelectors = [
                { selector: "#twister_feature_div form#twister ul li", asinAttr: "data-defaultasin" },
                { selector: "#twister_feature_div #tp-inline-twister-dim-values-container ul li", asinAttr: "data-asin" }
            ];

            for (var s = 0; s < twisterSelectors.length; s++)
            {
                if($(twisterSelectors[s].selector).length > 0)
                {
                    $(twisterSelectors[s].selector).each(
                    function()
                    {
                        var option_asin = $(this).attr(twisterSelectors[s].asinAttr);
                        importifyMatchVariantPrice($(this), option_asin, variant_list);
                    }
                    );
                }
            }

            window.importifyAmazonVariants = variant_list;
            return variant_list;
        }
    }

    if($("#softlinesTwister_feature_div").length > 0 )
    {
        if($("#softlinesTwister_feature_div ul li .twisterSwatchPrice").length < 1 && $("#amazonGlobal_feature_div ul li .olpWrapper").length < 1 && $("#softlinesTwister_feature_div ul li .olpMessageWrapper").length < 1)
        {
            for (var i = 0; i < variant_list.length; i++) 
            {
                let tmp_price = getAmazonPrice();

                if(typeof(tmp_price) == "string")
                {
                    variant_list[i].price = importifyToFloat(importifyReplaceCurrency(tmp_price));
                }
                else
                {
                    variant_list[i].price = tmp_price;
                }
            }
        }
        else
        {
            $("#softlinesTwister_feature_div form#twister ul li").each(
            function()
            {
                var option_asin = $(this).attr("data-defaultasin");
                importifyMatchVariantPrice($(this), option_asin, variant_list);
            }
            );

            window.importifyAmazonVariants = variant_list;
            return variant_list;
        }
    }

    window.importifyAmazonVariants = variant_list;
    return variant_list;
}

function getImportifyAmazonVariantBatch(batch_start = 0)
{
    var batch_step = 5;

    if(window.importifyAmazonVariants.length > 30)
    {
        batch_step = 10;
    }

    if(window.importifyAmazonVariants.length > 100)
    {
        batch_step = 20;
    }

    var batch_end = batch_start+batch_step+1;
    for (var i = batch_start; i < batch_end; i++) 
    {
        getImportifyAmazonVariantAjax(window.importifyAmazonVariants[i], true);
    }

    var next_batch = batch_start+batch_step;
    if( (next_batch+batch_step) < (window.importifyAmazonVariants.length-1))
    {
        setTimeout(
            function()
            {
                $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>"+next_batch+"/"+window.importifyAmazonVariants.length);
                getImportifyAmazonVariantBatch(next_batch);
            },
            2000
        );
    }
    else
    {
        batch_end = batch_start + (window.importifyAmazonVariants.length-batch_start);

        for (var i = batch_start; i < batch_end; i++) 
        {
            $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>"+i+"/"+window.importifyAmazonVariants.length);
            getImportifyAmazonVariantAjax(window.importifyAmazonVariants[i], true);
        }

        setTimeout(
            function()
            {
                $("#importifyAmazonProcessMsgText").html("Mapping Variant Information");
                product.product.variants = importifyAmazonMapProductVariantsPrices(product.product.variants);
                $("#importifyAmazonProcessMsg").remove();
            },
            4000
        );
    }
}

function getImportifyAmazonVariantAjax(variant_data, batch = false)
{
    var amazon_asin_to_get = variant_data["sku"];
    var amazon_ajax_params;
    var search_params;

    $('body script[type="a-state"]').each(
        function()
        {
            if($(this).text().indexOf("pageRefreshUrlParams") > -1)
            {
                var tmp_json_string = $(this).text();
                amazon_ajax_params = JSON.parse(tmp_json_string);
                
            }
        }
    );

    // Setting Additional Params
    if(typeof(amazon_ajax_params) !== "undefined")
    {
        amazon_ajax_params.pageRefreshUrlParams.ppw = "";
        amazon_ajax_params.pageRefreshUrlParams.ppl = "";
        amazon_ajax_params.pageRefreshUrlParams.isFlushing = 2;
        amazon_ajax_params.pageRefreshUrlParams.dpEnvironment = "hardlines";
        amazon_ajax_params.pageRefreshUrlParams.acAsin = amazon_asin_to_get;
        amazon_ajax_params.pageRefreshUrlParams.asinList = amazon_asin_to_get;
        amazon_ajax_params.pageRefreshUrlParams.id = amazon_asin_to_get;
        amazon_ajax_params.pageRefreshUrlParams.mType = "full";
        amazon_ajax_params.pageRefreshUrlParams.psc = 1;

        search_params = new URLSearchParams(amazon_ajax_params.pageRefreshUrlParams).toString();
    }
    

    if(typeof(window.importifyAmazonProductData.twisterUpdateURLInfo) !== "undefined")
    {
        search_params = new URLSearchParams(window.importifyAmazonProductData.twisterUpdateURLInfo.immutableParams).toString();
        search_params +="&acAsin="+amazon_asin_to_get+"&asinList="+amazon_asin_to_get+"&id="+amazon_asin_to_get;
    }

    var request_url = "https://"+window.location.host+"/gp/twister/ajaxv2?"+search_params;

    $.ajax(
    {url: request_url, 
        complete: function(xhr,status){
            var request_asin = this.url.split("asinList=")[1].split("&")[0];
            importifyParseAmazonAjaxResponse(xhr.responseText, request_asin, batch);
        }
    });
}

function getImportifyAmazonVariantAjaxTest(variant_data)
{
    for (var i = 0; i < 6; i++) 
    {
        var amazon_asin_to_get = window.importifyAmazonVariants[i].sku;
        var amazon_ajax_params;

        $('body script[type="a-state"]').each(
            function()
            {
                if($(this).text().indexOf("pageRefreshUrlParams") > -1)
                {
                    var tmp_json_string = $(this).text();
                    amazon_ajax_params = JSON.parse(tmp_json_string);
                    
                }
            }
        );

        // Setting Additional Params
        amazon_ajax_params.pageRefreshUrlParams.ppw = "";
        amazon_ajax_params.pageRefreshUrlParams.ppl = "";
        amazon_ajax_params.pageRefreshUrlParams.isFlushing = 2;
        amazon_ajax_params.pageRefreshUrlParams.dpEnvironment = "hardlines";
        amazon_ajax_params.pageRefreshUrlParams.acAsin = amazon_asin_to_get;
        amazon_ajax_params.pageRefreshUrlParams.asinList = amazon_asin_to_get;
        amazon_ajax_params.pageRefreshUrlParams.id = amazon_asin_to_get;
        amazon_ajax_params.pageRefreshUrlParams.mType = "full";
        amazon_ajax_params.pageRefreshUrlParams.psc = 1;

        var search_params = new URLSearchParams(amazon_ajax_params.pageRefreshUrlParams).toString();

        var request_url = "https://"+window.location.host+"/gp/twister/ajaxv2?"+search_params;

        $.get(request_url,function(response)
                {
                }
                );
    }
}
function importifyParseAmazonAjaxResponse(respose_text, request_asin,  batch=false)
{
    var content_array = respose_text.split("&&&");

    for (var i = 0; i < content_array.length; i++) 
    {
        if(content_array[i].indexOf("apex_desktop") > -1)
        {
            var apex_object = JSON.parse(content_array[i]);
            var tmp_price_value = "0";

            if($(apex_object.Value.content.apex_desktop).find(".apexPriceToPay").length > 0)
            {
                tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".apexPriceToPay").find("span").first().text().trim();
                tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
            }

            if($(apex_object.Value.content.apex_desktop).find(".priceToPay").length > 0 && tmp_price_value == "0")
            {
                tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".priceToPay").find("span").first().text().trim();
                if(tmp_price_value == '' || tmp_price_value == 0)
                {
                    if($(apex_object.Value.content.apex_desktop).find(".priceToPay").find("span").eq(1))
                    {
                        tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".priceToPay").find("span").eq(1).text().trim();
                    }
                }
                tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
            }

            if(tmp_price_value.length < 1 && $(apex_object.Value.content.apex_desktop).find(".twisterSwatchPrice").length > 0)
            {
                tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".twisterSwatchPrice").find("span").first().text().trim();
                tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
            }

            if(tmp_price_value.length < 1 &&  $(apex_object.Value.content.apex_desktop).find("#corePriceDisplay_desktop_feature_div .a-price-whole").length > 0)
            {
                tmp_price_value = $(apex_object.Value.content.apex_desktop).find("#corePriceDisplay_desktop_feature_div .a-price-whole").text().trim();
                tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
            }

            
            var asin_index = 0;
            for (var j = 0; j < window.importifyAmazonVariants.length; j++) 
            {
                    if(window.importifyAmazonVariants[j]["sku"] == request_asin)
                    {
                        window.importifyAmazonVariants[j]["price"]  = tmp_price_value;
                        asin_index = j;
                        break;
                    }
            }

            if(!batch)
            {
                if((asin_index+1) < window.importifyAmazonVariants.length)
                {
                    asin_index += 1;
                    // setTimeout(
                    //     function()
                    //     {
                            $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>"+asin_index+"/"+window.importifyAmazonVariants.length);
                            getImportifyAmazonVariantAjax(window.importifyAmazonVariants[asin_index]);
                            return;
                    //     }
                    // ,1000);
                }
                else
                {
                    $("#importifyAmazonProcessMsgText").html("Mapping Variant Information");
                    product.product.variants = importifyAmazonMapProductVariantsPrices(product.product.variants);
                    $("#importifyAmazonProcessMsg").remove();
                    return;
                }
            }
            else if(typeof(window.importifyAmazonVariants[asin_index]["price"]) !== "undefined")
            {
                return;
            }
            break;
        }
    }

    for (var i = 0; i < content_array.length; i++) 
    {
        if(content_array[i].indexOf("unifiedPrice_feature_div") > 0)
        {
            var apex_object = JSON.parse(content_array[i]);

            var tmp_price_value = "0";

            if($(apex_object.Value.content.apex_desktop).find(".priceBlockBuyingPriceString").length > 0)
            {
                tmp_price_value = $(apex_object.Value.content.apex_desktop).find(".priceBlockBuyingPriceString").find("span").first().text().trim();
                tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
            }
            else if($(apex_object.Value.content.unifiedPrice_feature_div).find(".priceBlockBuyingPriceString").length > 0)
            {
                tmp_price_value = $(apex_object.Value.content.unifiedPrice_feature_div).find(".priceBlockBuyingPriceString").text().trim();
                tmp_price_value = importifyToFloat(importifyReplaceCurrency(tmp_price_value));
            }

            var asin_index = 0;
            for (var j = 0; j < window.importifyAmazonVariants.length; j++) 
            {
                    if(window.importifyAmazonVariants[j]["sku"] == request_asin)
                    {
                        window.importifyAmazonVariants[j]["price"]  = tmp_price_value;
                        asin_index = j;
                        break;
                    }
            }

            if(!batch)
            {
                if((asin_index+1) < window.importifyAmazonVariants.length)
                {
                    asin_index += 1;
                    // setTimeout(
                    //     function()
                    //     {
                            $("#importifyAmazonProcessMsgText").html("Gathering Variant Information<br>"+asin_index+"/"+window.importifyAmazonVariants.length);
                            getImportifyAmazonVariantAjax(window.importifyAmazonVariants[asin_index]);
                            return;
                    //     }
                    // ,1000);
                }
                else
                {
                    $("#importifyAmazonProcessMsgText").html("Mapping Variant Information");
                    product.product.variants = importifyAmazonMapProductVariantsPrices(product.product.variants);
                    $("#importifyAmazonProcessMsg").remove();
                    return;
                }
            }
            else if(typeof(window.importifyAmazonVariants[asin_index]["price"]) !== "undefined")
            {
                return;
            }
            break;
        }
    }
}

function importifyAmazonMapProductVariantsPrices(amazon_variants)
{
    var output = [];
    $.each(amazon_variants, function(k, v) 
    {
        var mapped_product = false;
        for(var i=0; i<window.importifyAmazonVariants.length; i++)
        {
            
            if(typeof(window.importifyAmazonVariants[i].price) == "undefined" || window.importifyAmazonVariants[i].price == '0')
            {
                var tmp_price = getAmazonPrice();
                if(typeof(tmp_price) !== "undefined" && tmp_price == "")
                {
                    tmp_price = 0;
                }
                window.importifyAmazonVariants[i].price = tmp_price;
            }

            if(window.importifyAmazonVariants[i].option_1 === v.option1)
            {
                if(typeof(window.importifyAmazonVariants[i].option_2) !== "undefined" && window.importifyAmazonVariants[i].option_2 === v.option2)
                {
                    if(typeof(window.importifyAmazonVariants[i].option_3) !== "undefined" && window.importifyAmazonVariants[i].option_3 === v.option3)
                    {
                        var tmp_item = v;
                        tmp_item.price = window.importifyAmazonVariants[i].price;
                        tmp_item.compare_at_price = window.importifyAmazonVariants[i].price;
                        output.push(tmp_item);
                        mapped_product = true;
                    }
                   else if(typeof(window.importifyAmazonVariants[i].option_3) == "undefined")
                    {
                        var tmp_item = v;
                        tmp_item.price = window.importifyAmazonVariants[i].price;
                        tmp_item.compare_at_price = window.importifyAmazonVariants[i].price;
                        output.push(tmp_item);
                        mapped_product = true;
                    }

                }
                
                if(typeof(window.importifyAmazonVariants[i].option_2) == "undefined")
                {
                    var tmp_item = v;
                    tmp_item.price = window.importifyAmazonVariants[i].price;
                    tmp_item.compare_at_price = window.importifyAmazonVariants[i].price;
                    output.push(tmp_item);
                    mapped_product = true;
                }
            }
        }

        if(!mapped_product)
        {
            for(var i=0; i<window.importifyAmazonVariants.length; i++)
            {
                var tmp_product_title = "";
                var tmp_product_title_1 = "";
                var tmp_product_title_2 = "";
                var tmp_product_title_3 = "";
                var tmp_product_title_4 = "";

                if(typeof(window.importifyAmazonVariants[i].option_1) !== "undefined" )
                {
                    tmp_product_title = window.importifyAmazonVariants[i].option_1+" | ";
                    tmp_product_title_1 = window.importifyAmazonVariants[i].option_1+" | ";
                }

                if(typeof(window.importifyAmazonVariants[i].option_2) !== "undefined" )
                {
                    tmp_product_title += window.importifyAmazonVariants[i].option_2+" | ";
                    tmp_product_title_1 = window.importifyAmazonVariants[i].option_2+" | "+tmp_product_title_1;
                }

                if(typeof(window.importifyAmazonVariants[i].option_3) !== "undefined" )
                {
                    tmp_product_title += window.importifyAmazonVariants[i].option_3+" | ";
                    tmp_product_title_1 = window.importifyAmazonVariants[i].option_3+" | "+tmp_product_title_1;
                }

                if(typeof(window.importifyAmazonVariants[i].option_1) !== "undefined" && typeof(window.importifyAmazonVariants[i].option_2) !== "undefined" && typeof(window.importifyAmazonVariants[i].option_3) !== "undefined" )
                {
                    tmp_product_title_2 = window.importifyAmazonVariants[i].option_3+" | "+window.importifyAmazonVariants[i].option_1+" | "+window.importifyAmazonVariants[i].option_2;
                    tmp_product_title_3 = window.importifyAmazonVariants[i].option_2+" | "+window.importifyAmazonVariants[i].option_1+" | "+window.importifyAmazonVariants[i].option_3;
                    tmp_product_title_4 = window.importifyAmazonVariants[i].option_1+" | "+window.importifyAmazonVariants[i].option_3+" | "+window.importifyAmazonVariants[i].option_2;
                }

                tmp_product_title = tmp_product_title.trim();
                tmp_product_title = tmp_product_title.substring(0,tmp_product_title.length-1);
                tmp_product_title = tmp_product_title.trim().replace("&amp;","&").replace('\\"','"');

                tmp_product_title_1 = tmp_product_title_1.trim();
                tmp_product_title_1 = tmp_product_title_1.substring(0,tmp_product_title_1.length-1);
                tmp_product_title_1 = tmp_product_title_1.trim().replace("&amp;","&").replace('\\"','"');

                tmp_product_title_2 = tmp_product_title_2.replaceAll("&amp;","&").replace('\\"','"');
                tmp_product_title_3 = tmp_product_title_3.replaceAll("&amp;","&").replace('\\"','"');
                tmp_product_title_4 = tmp_product_title_4.replaceAll("&amp;","&").replace('\\"','"');

                if(v.title.indexOf("&amp;") > 0)
                {
                    v.title = v.title.replaceAll("&amp;","&");
                }

                if(v.title.indexOf("&quot;") > 0)
                {
                    v.title = v.title.replaceAll("&quot;",'"');
                }
                if(tmp_product_title.toLowerCase() === v.title.toLowerCase() || tmp_product_title_1.toLowerCase() === v.title.toLowerCase() || tmp_product_title_2.toLowerCase() === v.title.toLowerCase() || tmp_product_title_3.toLowerCase() === v.title.toLowerCase() || tmp_product_title_4.toLowerCase() === v.title.toLowerCase())
                {
                    var tmp_item = v;
                    tmp_item.price = window.importifyAmazonVariants[i].price;
                    tmp_item.compare_at_price = window.importifyAmazonVariants[i].price;
                    output.push(tmp_item);
                    mapped_product = true;
                }
            }
        }
    }
    );

    return output;
}

function importifyAddAmazonDescriptionPictures(images)
{
    // Amazon A+ description images disabled — Shopify cannot fetch from
    // Amazon's aplus-media-library-service-media CDN, causing "Media
    // processing failed" errors on import.
    return true;
}

function importifyGetAmazonProductImages()
{
    var output          = [];
    output['images']    = [];
    output['map']       = [];

    var image_list                  = [];
    var image_base_list             = []; // base IDs (before ._) for dedup against DOM thumbnails
    var main_image_list             = [];
    var selected_prod_image_list    = [];
    var additional_image_list       = [];


    if($("#imageBlockVariations_feature_div script").length)
    {
        var tmp_string = $("#imageBlockVariations_feature_div script").text().trim();
        var start_pos = tmp_string.indexOf("jQuery.parseJSON('");
        var end_pos = tmp_string.indexOf("');");
        var tmp_json_string = tmp_string.substring(start_pos+18, end_pos).replaceAll("\'","\\'");
        var obj = JSON.parse(tmp_json_string);
        if(typeof(obj.colorImages) !== "undefined")
        {
            if(typeof(obj.colorImages[obj.landingAsinColor]) !== "undefined")
            {
                $.each(obj.colorImages[obj.landingAsinColor],
                    function(index, value)
                    {
                        // Track both hiRes and large base IDs for dedup against DOM thumbnails
                        if(value.hiRes) { var hBase = value.hiRes.split('._')[0]; if(hBase && image_base_list.indexOf(hBase) < 0) image_base_list.push(hBase); }
                        if(value.large) { var lBase = value.large.split('._')[0]; if(lBase && image_base_list.indexOf(lBase) < 0) image_base_list.push(lBase); }

                        if(typeof(value.hiRes) !== "undefined" && value.hiRes)
                        {
                            selected_prod_image_list.push({src: value.hiRes, selected:"yes"});
                            image_list.push(value.hiRes);
                        }
                        else if(typeof(value.large) !== "undefined" && value.large)
                        {
                            selected_prod_image_list.push({src: value.large, selected:"yes"});
                            image_list.push(value.large);
                        }

                    }
                );
            }


            $.each(obj.colorImages,
                function(index, value)
                {
                    if(value.length > 0)
                    {
                        $.each(value,
                            function(index_image, value_image)
                            {
                                if(value_image.variant == "MAIN")
                                {
                                    var map_obj = {};
                                    map_obj.val = index;

                                    if(typeof(value_image.hiRes) !== "undefined" && value_image.hiRes)
                                    {
                                        map_obj.img = value_image.hiRes;
                                    }
                                    else if(typeof(value_image.large) !== "undefined" && value_image.large)
                                    {
                                        map_obj.img = value_image.large;
                                    }

                                    if(typeof(obj.colorToAsin[index]) !== "undefined")
                                    {
                                        map_obj.asin = obj.colorToAsin[index].asin;
                                    }

                                    if(typeof(map_obj.img) !== "undefined")
                                    {
                                        output['map'].push(map_obj);
                                    }
                                }

                                if(typeof(value_image.hiRes) !== "undefined" && value_image.hiRes)
                                {
                                    if(image_list.indexOf(value_image.hiRes) < 0)
                                    {
                                        if(value_image.variant == "MAIN")
                                        {
                                            main_image_list.push({src: value_image.hiRes, selected:"yes"});
                                        }
                                        else
                                        {
                                            additional_image_list.push({src: value_image.hiRes, selected:"no"});
                                        }
                                        //output['images'].push({src: value_image.hiRes});
                                        image_list.push(value_image.hiRes);
                                    }
                                }
                                else if(typeof(value_image.large) !== "undefined" && value_image.large)
                                {
                                    if(image_list.indexOf(value_image.large) < 0)
                                    {
                                        if(value_image.variant == "MAIN")
                                        {
                                            main_image_list.push({src: value_image.large, selected:"yes"});
                                        }
                                        else
                                        {
                                            additional_image_list.push({src: value_image.large, selected:"no"});
                                        }
                                        // output['images'].push({src: value_image.large});
                                        image_list.push(value_image.large);
                                    }
                                }
                            }
                        );
                    }
                }
            );
        }

    }

    if(selected_prod_image_list.length > 0)
    {
        output['images'] = selected_prod_image_list;
    }

    if(main_image_list.length > 0)
    {
        output['images'] = output['images'].concat(main_image_list);
    }

    if(additional_image_list.length > 0)
    {
        output['images'] = output['images'].concat(additional_image_list);
    }

    // If the selected color only has a few images in colorImages script,
    // but #altImages DOM has more gallery thumbnails, supplement with DOM images.
    // Amazon sometimes only puts the MAIN image per color in colorImages
    // but has additional gallery angles (side, back, detail) only in the DOM.
    if(selected_prod_image_list.length < 3 && $("#altImages li img").length > 1)
    {
        try {
            var alt_images_list = [];
            var alt_bases = [];
            $("#altImages li img").each(function() {
                var src = $(this).prop("src");
                if(src && src.indexOf('play-button') < 0 && src.indexOf('transparent-pixel') < 0 && src.indexOf('360_icon') < 0)
                {
                    var base = src.split('._')[0];
                    if(base && alt_bases.indexOf(base) < 0)
                    {
                        alt_bases.push(base);
                        var img = base;
                        if(src.indexOf('.png') > -1) {
                            img = img + '._UL1500_.png';
                        } else {
                            img = img + '._UL1500_.jpg';
                        }
                        alt_images_list.push({src: img, selected:"yes"});
                    }
                }
            });
            // If DOM has more gallery images for the current color than the script,
            // add them to selected_prod_image_list so they appear alongside the script images
            if(alt_images_list.length > selected_prod_image_list.length)
            {
                $.each(alt_images_list, function(idx, altImg) {
                    var altBase = altImg.src.split('._')[0];
                    // Use image_base_list which tracks both hiRes and large base IDs
                    if(image_base_list.indexOf(altBase) < 0) {
                        image_base_list.push(altBase);
                        selected_prod_image_list.push(altImg);
                    }
                });
                // Rebuild output images: selected (now with DOM supplement) + main + additional
                output['images'] = selected_prod_image_list;
                if(main_image_list.length > 0) {
                    output['images'] = output['images'].concat(main_image_list);
                }
                if(additional_image_list.length > 0) {
                    output['images'] = output['images'].concat(additional_image_list);
                }
            }
        } catch(e) {}
    }

    return output;
}