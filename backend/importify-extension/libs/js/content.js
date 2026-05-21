// Aliexpress Cart
if(window.location.href.indexOf('aliexpress.')>-1 && (window.location.href.indexOf('shopcart/shopcartDetail.htm')>-1 || window.location.href.indexOf('shoppingcart/index.html') > -1))
{
    chrome.storage.sync.get(["aliexpressCart","importifyAliexpressProductId"],
        function(result)
        {
            if(result.aliexpressCart && result.importifyAliexpressProductId.length > 0)
            {
                createMenu('unset','Select variants and proceed to checkout.')
                if(window.location.href.indexOf('shoppingcart/index.html') > -1)
                {
                    setTimeout(
                        function()
                        {

                            var country_element = $(".cart-side .cart-summary")[0];
                            var config = {childList: true, subtree: true, attributes: true};
                            var country_callback = function(mutationsList, observer)
                            {
                                setTimeout(function(){importifyCheckoutPageRedirect()},2000);
                                observer.disconnect();
                            }

                            var observer = new MutationObserver(country_callback);
                            observer.observe(country_element, config);

                            $(".cart-main .cart-list .cart-store-block").each(
                                function()
                                {
                                    if($(this).find(".cart-product-body a").attr("href").indexOf(result.importifyAliexpressProductId) > -1)
                                    {
                                        if($(this).find(".cart-product-body input[type='checkbox']").first().attr("checked") !== "checked")
                                        {
                                            $(this).find(".cart-product-body input[type='checkbox']")[0].click();
                                        }
                                        else
                                        {
                                            setTimeout(function(){importifyCheckoutPageRedirect()},2000);
                                            observer.disconnect();
                                        }
                                    }
                                }
                            );
                        },
                        2000
                    );
                }
                else
                {
                    setTimeout(
                        function()
                        {

                            var country_element = $("#price-overview")[0];
                            var config = {childList: true, subtree: true, attributes: true};
                            var country_callback = function(mutationsList, observer)
                            {
                                setTimeout(function(){importifyCheckoutPageRedirect()},2000);
                                observer.disconnect();
                            }

                            var observer = new MutationObserver(country_callback);
                            observer.observe(country_element, config);

                            $(".shopping-cart-list .shopping-cart-product .product-container").each(
                                function()
                                {
                                    if(typeof($(this).attr("exp_attribute")) !== "undefined" && $(this).attr("exp_attribute").indexOf("productId="+result.importifyAliexpressProductId) > -1)
                                    {
                                        $(this).find("input[type='checkbox']")[0].click();
                                    }
                                }
                            );
                        },
                        2000
                    );
                }
            }
        }

    );
}

// Aliexpress Checkout
if(window.location.href.indexOf('aliexpress.')>-1 && (window.location.href.indexOf('orders.htm')>-1 || window.location.href.indexOf('p/trade/confirm.html') > -1))
{
    chrome.storage.sync.get(["aliexpressCart","importifyAliexpressProductId"],
        function(result)
        {
            if(result.aliexpressCart && result.importifyAliexpressProductId.length > 0)
            {
                createMenu('unset','Edit address, auto-fill customer info, save and proceed to payment.')

                chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],
                    function(address){
                        localStorage.setItem("importify_aliexpress_address", JSON.stringify(address));
                    }
                );

                var jquery_s = document.createElement('script');
                jquery_s.src = chrome.runtime.getURL('/libs/js/jquery.js');
                jquery_s.onload = function() {
                };
                (document.head || document.documentElement).appendChild(jquery_s);
                var s = document.createElement('script');
                s.src = chrome.runtime.getURL('/libs/js/orderAutofillAliexpress.js');
                s.onload = function() {
                };
                (document.head || document.documentElement).appendChild(s);
            }
        }
    );
}

var optAndImages = [];
var importifyImportInProgress = false;
$(document).on('change', '#typeIn', function () {
    if($(this).val().trim() == 'undefined')
        $(this).val('')
})
$(document).on('change', '#tagIn', function () {
    if($(this).val().trim() == 'undefined')
        $(this).val('')

})
var multiVariantsNames = [];
var successData = [];
var responseCunt = 0;
var single = true;


var descriptionInterval = setInterval(function () {
    if(window.location.href.indexOf('banggood')>-1 || window.location.href.indexOf('dhgate')>-1){
        if($('#shadow #description').length) {
            clearInterval(descriptionInterval);
        }
    }else{
        if($('#shadow #description').length){
            clearInterval(descriptionInterval);
            $('#shadow #description').find('*').removeAttr('style');
            $('#shadow #description').find('*').removeAttr('id');
            $('#shadow #description').find('*').removeAttr('class');
            if($('#shadow #description').find('ul').length){
                $('#shadow #description').find('ul').css('list-style', 'none');
                $('#shadow #description').find('ul').css('margin', '0px');
            }
            if($('#shadow #description').find('li').length){
                $('#shadow #description').find('li').each(function () {
                    $(this).css('list-style', 'none');
                })
            }
            if($('#shadow #description').find('a').length){
                $('#shadow #description').find('a').remove();
            }
            if($('#shadow #description').find('button').length){
                $('#shadow #description').find('button').remove();
            }
            if($('#shadow #description').find('input').length){
                $('#shadow #description').find('input').closest('div').closest('div').closest('div').remove();
                $('#shadow #description').find('button').closest('div').closest('div').closest('div').remove();
                $('#shadow #description div:contains(Please enter)').closest('div').remove();
            }
            if(window.location.href.indexOf('wish')>-1){
                $('#shadow #description').html($('#shadow #description').html().replace(/(?:\r\n|\r|\n)/g, '<br>'));
            }
            if(window.location.href.indexOf('libaba')>-1){
                $('#shadow #description').find('dt').css('float', 'left');
                // $('#shadow #description').find('dl').html($('#shadow #description').find('dl').html().replace('dt','span').replace('dd', 'span').replace('div', 'span'))
            }
        }
    }
},1000);
$('body').on('click', '#shadow #clear', function () {
    $('#shadow #description').html('');
})
$('body').on('click', '#addBtnCon', function () {
    appendCustomDescription();
})

function importifyIsValidSku(sku)
{
    if(!sku || typeof sku !== 'string') return false;
    sku = sku.trim();
    // Must be at least 3 characters
    if(sku.length < 3) return false;
    // Must not exceed 100 characters (filters out URLs or broken data)
    if(sku.length > 100) return false;
    // Must contain at least one letter or digit
    if(!/[a-zA-Z0-9]/.test(sku)) return false;
    // Must not be a URL
    if(/^https?:\/\//i.test(sku)) return false;
    // Filter out common placeholder/invalid values
    var invalid = ['n/a', 'na', 'none', 'null', 'undefined', '-', '--', '---'];
    if(invalid.indexOf(sku.toLowerCase()) > -1) return false;
    return true;
}

function importifyCheckProductOverride()
{
    var url = window.location.href;
    var storeName = localStorage.getItem('StoreUrl');
    var sku = $('#sku_global').val();

    if(importifyIsValidSku(sku))
    {
        chrome.runtime.sendMessage(
        {
            command : "getOverrideProduct",
            storeName :storeName,
            productUrl:url,
            sku:sku,
        },
        function (result)
        {
            if(!result) return;
            let response;
            try { response = (typeof result === 'string') ? JSON.parse(result) : result; } catch(e) { return; }
            if(!response) return;
            if(response.success == true && response.exist == true && !importifyImportInProgress)
            {
                $('#msg').remove();
                createMenu('override','This product is already in your store, what would you like to do?')
                $('body').on('click','#overridde-existing-product', function () {
                    $(this).closest('.importify-menu-wrapper').remove();
                    // Store best match for the card panel to auto-select
                    window._importifyBestMatch = {
                        productId: response.productId,
                        productTitle: response.productTitle,
                        productHandle: response.productHandle,
                        storeName: storeName
                    };
                    handleOverrideToggle(true);
                });
            }

        });
    }
}

$('body').on('click', '#add-existin-product', function () {
    $(this).closest('.importify-menu-wrapper').remove()
    addMsgBox();
});

$('body').on('click', '#cancel-product', function () {
    $(this).closest('.importify-menu-wrapper').remove()
    $('#boxclose').trigger('click')
})

$.urlParam = function(name){
    var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
    if(results)
        return results[1] || 0;
    return '';
};
if(window.location.href.indexOf('orderId=')>-1){
    var orderId = $.urlParam('orderId');
    if(!orderId){
        setTimeout(function () {
            addMsgBox();
            createMenu('upgrade','The semi automatic order fulfillment is available only for Gold subscribers, click here to Upgrade and unlock this feature\', \'https://app.importify.net/dashboard/subscribe')
            $("#msg #general_block a").each(function () {
                $(this).remove();
            });
            $("#msg #general_block").append("<a href='https://app.importify.net/dashboard/subscribe' target='_blank' style='font-size: 12px'>Upgrade</a>")
        },1000)
    }
}
var btnStyle = "display: inline-block;padding: 6px 12px;margin-bottom: 0;font-size: 14px;font-weight: 400;line-height: 1.42857143;text-align: center;white-space: nowrap;vertical-align: middle;-ms-touch-action: manipulation;touch-action: manipulation;cursor: pointer;-webkit-user-select: none;-moz-user-select: none;-ms-user-select: none;user-select: none;background-image: none;border: 1px solid transparent;border-radius: 4px;color: #fff;background-color: #337ab7;border-color: #2e6da4;";
var spanStyle = "background-image:url(ICON_PLACEHOLDER);background-position:left;background-repeat: no-repeat;padding-left: 36px;padding-top: 5px;line-height: 30px;padding-bottom: 5px;font-weight: bold;";
var spanStyle1 = "background-image:url(ICON_PLACEHOLDER);background-position:left;background-repeat: no-repeat;padding-top: 5px;line-height: 30px;padding-bottom: 5px;font-weight: bold;";
var smallSpanStyle = "background-image: url(ICON_PLACEHOLDER); background-position: left; background-repeat: no-repeat; padding-left: 25px; padding-top: 5px; line-height: 15px; padding-bottom: 5px; font-weight: bold; background-size: 20px 20px;"
var btnImg = "";
var indexes = '';
var pictures = '';
var affiliate = '';
var aliexpressAffiliate  = '';
var obj = {};
var shopifyProductId = '';
var productDataShopify = {};
var productDataSupplier = {};
var importifyVariantsLoadPageCount = 0;
if(href.indexOf('conectProductId') > -1) {
    shopifyProductId = '';
    if($.urlParam('conectProductId').length) {
        shopifyProductId = $.urlParam('conectProductId');
        var conectInterval  = setInterval(function () {
            if($('#addBtnCon').length) {
                clearInterval(conectInterval);
                $('#addBtnCon').trigger('click');
                setTimeout(function () {
                    // Enter override mode — CSS class handles hiding tabs/accordion
                    $('#shadow').addClass('override-mode');
                    var main = document.getElementById('override_check');
                    var tb = document.getElementById('override_check_tabbar');
                    if (main) main.checked = true;
                    if (tb) tb.checked = true;
                    $('#shadow #addBtnSec').addClass('product-button');
                    addProductDataSupplier();
                    getOverride(shopifyProductId);
                    // Wait for card panel to render, then auto-select + auto-confirm
                    setTimeout(function () {
                        var $match = $('#shadow .override-result-item[data-product-id="' + shopifyProductId + '"]');
                        if ($match.length) {
                            $match.find('.override-result-select-btn').trigger('click');
                            setTimeout(function() {
                                $('#shadow .override-btn-confirm').trigger('click');
                            }, 300);
                        }
                    }, 1500);
                }, 1000);
            }
        }, 1000);
    }
}

$(document).ready(function() {
    chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
        if (request.command == "addFromPopup") {
            $('#addBtnCon').click();
        }
        sendResponse(true);

        return true;
    });

    if(window.location.href.indexOf('ebay')!= -1) {
        if($('body').html().indexOf('menuItemPictureIndexMap":null')<1 && $('body').html().indexOf('menuItemPictureIndexMap"')!= -1 ){
            indexes = $('body').html().split('menuItemPictureIndexMap":')[1].split('}')[0] + '}';
            pictures = $('body').html().split("fsImgList':")[1].split('}]})')[0] + '}]';
            indexes = JSON.parse(indexes);
            pictures = JSON.parse(pictures);
        }
    }
    geImportifyParams();

    $('body').on('change','#collect',function (e) {
        var optionSelected = $("option:selected", this);
        var valueSelected = $(this).find('option:selected').text();
        chrome.storage.sync.set({'default_collection': valueSelected});
    });
});

if(window.location.href.indexOf('icashier') != -1){
    $(document).ready(function () {
        var order_no=$('span.order-no').text();
        chrome.storage.sync.get('order_id',function (id) {
            var x = id.order_id;
            obj[x]=order_no;
            chrome.storage.local.set(obj);
        });
    })
}

function epacket_show() {
    if(window.location.href.indexOf("category") != -1 ||  window.location.href.indexOf("af/jewlery.html") !=-1  || window.location.href.indexOf('w/wholesale-jewlery') != -1){
        chrome.storage.sync.get("epacket", function(rsp) {
            if(rsp.epacket){
                var shipTo = $('#shipCountry').val();
                var curr =  $('.currency').text();
                if($("#list-items li").length){
                    $("#list-items li").each(function(key, val) {
                        var attr = $(this).attr('data-item-type');
                        if (typeof attr !== typeof undefined && attr !== false) {
                            if(attr == 'album'){
                                return true;
                            }
                        }
                        else{
                            var myLi = $(this);
                            var itemIdSrc = $(this).attr('qrdata');
                            var makeBordered = $(this).find('.picRind ');
                            var itemId = itemIdSrc.split('|');
                            var scoreIconEziGlux=$(this).find('.score-icon').attr('src');
                            var link = 'https://freight.aliexpress.com/ajaxFreightCalculateService.htm?productid='+itemId[1]+'&count=1&currencyCode='+curr+'&sendGoodsCountry=&country='+shipTo+'&province=&city=&abVersion=1&_=1476094251556';
                            chrome.runtime.sendMessage({
                                command : "sendAliRequest",
                                link: link,
                            },function (data) {

                                    //data.find("[data-full-name='ePacket']");
                                    //var source = $('' + data + '');
                                    var newData = data.slice(1, -1);
                                    var newDataObj = $.parseJSON(newData);
                                    var count=0;
                                    $.each(newDataObj, function(index, value) {

                                        $.each(value, function(key, val) {
                                            if(val.companyDisplayName != 'ePacket'){
                                                count++;
                                            }
                                            if(val.companyDisplayName == 'ePacket'){
                                                name = val.companyDisplayName;
                                                price = val.localPriceFormatStr;


                                                if(val.price == 0){
                                                    price = val.status ;
                                                }
                                                time = val.time;
                                            }
                                            if(key==value.length-1){
                                                if(count == value.length ){
                                                    if($('#gallery-item').length == 0){
                                                        myLi.prepend('<div class="expressfy-noepacket"><span>No ePacket</span></div>');
                                                        return false;
                                                    }else {
                                                        myLi.prepend('<div class="expressfy-noepacket "><span class="lot" id="lot2">No ePacket</span><span style="height: 24px;">'+ ( ( typeof scoreIconEziGlux !='undefined')  ? ('<img src="'+scoreIconEziGlux+'" class="scoreIconN">') : '' ) +'</span></div>');
                                                        return false;
                                                    }
                                                }else{
                                                    if($('#gallery-item').length == 0){
                                                        myLi.prepend('<div class="expressfy-epacket "><span class="width" style="background:rgba(17, 188, 87, 0.901961);">ePacket</span><span class="width-min">'+price+'</span></div>')
                                                        // myLi.prepend('<div class="expressfy-dil"><span>Estimated delivery time </spanstyle><span>'+time+' days</span></div>')
                                                        return false;
                                                    }else{
                                                        myLi.prepend('<div class="expressfy-epacket lot"><span style="background:rgba(17, 188, 87, 0.901961);">ePacket '+price+' </span><span>'+ ( ( typeof scoreIconEziGlux !='undefined')  ? ('<img src="'+scoreIconEziGlux+'" class="scoreIcon">') : '' ) +'</span></div>');
                                                        // makeBordered.append('<div class="expressfy-dil" style="width: 100%;"><span>Est. delivery time </spanstyle><span>'+time+' days</span></div>')
                                                        return false;
                                                    }
                                                }
                                            }

                                        })
                                    });
                            });
                        }

                    });
                }else if($("#hs-list-items li").length){
                    $("#hs-list-items li").each(function(key, val) {
                        var attr = $(this).attr('data-item-type');
                        if (typeof attr !== typeof undefined && attr !== false) {
                            if(attr == 'album'){
                                return true;
                            }
                        }
                        else{
                            var myLi = $(this);
                            var itemIdSrc = $(this).attr('qrdata');
                            var makeBordered = $(this).find('.picRind ');
                            var itemId = itemIdSrc.split('|');
                            var scoreIconEziGlux=$(this).find('.score-icon').attr('src');
                            var link ='https://freight.aliexpress.com/ajaxFreightCalculateService.htm?productid='+itemId[1]+'&count=1&currencyCode='+curr+'&sendGoodsCountry=&country='+shipTo+'&province=&city=&abVersion=1&_=1476094251556';
                                chrome.runtime.sendMessage({
                                    command : "sendAliRequest",
                                    link: link,
                                },function (data) {
                                    //data.find("[data-full-name='ePacket']");
                                    //var source = $('' + data + '');
                                    var newData = data.slice(1, -1);
                                    var newDataObj = $.parseJSON(newData);
                                    var count=0;
                                    $.each(newDataObj, function(index, value) {

                                        $.each(value, function(key, val) {
                                            if(val.companyDisplayName != 'ePacket'){
                                                count++;
                                            }
                                            if(val.companyDisplayName == 'ePacket'){
                                                name = val.companyDisplayName;
                                                price = val.localPriceFormatStr;


                                                if(val.price == 0){
                                                    price = val.status ;
                                                }
                                                time = val.time;
                                            }
                                            if(key==value.length-1){
                                                if(count == value.length ){
                                                    if($('#gallery-item').length == 0){
                                                        myLi.prepend('<div class="expressfy-noepacket"><span>No ePacket</span></div>');
                                                        return false;
                                                    }else {
                                                        myLi.prepend('<div class="expressfy-noepacket "><span class="lot" id="lot2">No ePacket</span><span style="height: 24px;">'+ ( ( typeof scoreIconEziGlux !='undefined')  ? ('<img src="'+scoreIconEziGlux+'" class="scoreIconN">') : '' ) +'</span></div>');
                                                        return false;
                                                    }
                                                }else{
                                                    if($('#gallery-item').length == 0){
                                                        myLi.prepend('<div class="expressfy-epacket "><span class="width" style="background:rgba(17, 188, 87, 0.901961);">ePacket</span><span class="width-min">'+price+'</span></div>')
                                                        // myLi.prepend('<div class="expressfy-dil"><span>Estimated delivery time </spanstyle><span>'+time+' days</span></div>')
                                                        return false;
                                                    }else{
                                                        myLi.prepend('<div class="expressfy-epacket lot"><span style="background:rgba(17, 188, 87, 0.901961);">ePacket '+price+' </span><span>'+ ( ( typeof scoreIconEziGlux !='undefined')  ? ('<img src="'+scoreIconEziGlux+'" class="scoreIcon">') : '' ) +'</span></div>');
                                                        // makeBordered.append('<div class="expressfy-dil" style="width: 100%;"><span>Est. delivery time </spanstyle><span>'+time+' days</span></div>')
                                                        return false;
                                                    }
                                                }
                                            }

                                        })
                                    });


                            });
                        }

                    })
                }

            }
        });

    } else if(window.location.href.indexOf("SearchText") != -1){
        chrome.storage.sync.get("epacket", function(rsp) {
            if(rsp.epacket){
                var shipToS = $('#shipCountry').val();
                var currS =  $('.currency').text();

                $("#hs-list-items li").each(function() {
                    var attr = $(this).attr('data-item-type');
                    if (typeof attr !== typeof undefined && attr !== false) {
                        if(attr == 'album'){
                            return true;
                        }
                    }
                    else{
                        var myLi = $(this);
                        var itemIdSrc = $(this).attr('qrdata');
                        var makeBordered = $(this).find('.picRind ');
                        var itemId = itemIdSrc.split('|');
                        var scoreIconEsh=$(this).find('.score-icon-new').css('background-image').replace(/^url|[\(\)]/g, '');
                        var scoreIconWidth=$(this).find('.score-icon-new').css('width');
                        var link = 'https://freight.aliexpress.com/ajaxFreightCalculateService.htm?productid='+itemId[1]+'&count=1&currencyCode='+currS+'&sendGoodsCountry=&country='+shipToS+'&province=&city=&abVersion=1&_=1476094251556';
                        chrome.runtime.sendMessage({
                            command : "sendAliRequest",
                            link: link,
                        },function (data) {
                                var newData = data.slice(1, -1);
                                var newDataObj = $.parseJSON(newData);
                                var count=0;
                                $.each(newDataObj, function(index, value) {
                                    $.each(value, function(key, val) {
                                        if(val.companyDisplayName != 'ePacket'){
                                            count++;
                                        }
                                        if(val.companyDisplayName == 'ePacket'){
                                            var name = val.companyDisplayName;
                                            price = val.localPriceFormatStr;
                                            if(val.price == 0){
                                                price = val.status;
                                            }
                                            time = val.time;
                                        }
                                        if(key==value.length-1){
                                            if(count == value.length ){
                                                if($('#hs-list-items').length == 0){
                                                    myLi.prepend('<div class="expressfy-noepacket"><span>No ePacket</span></div>');
                                                    return false;
                                                }else {
                                                    myLi.prepend('<div class="expressfy-noepacket "><span class="lot" id="lot2">No ePacket </span><span class="img-span-par"><span class="img-span no-pc-sp" style="width:'+scoreIconWidth+' "><img src='+scoreIconEsh+' class="scoreIconN" ></span></span></div>');
                                                    return false;
                                                }
                                            }else{
                                                if($('#hs-list-items').length == 0){
                                                    myLi.prepend('<div class="expressfy-epacket "><span class="width" >ePacket</span><span class="width-min">'+price+'</span></div>')
                                                    // myLi.prepend('<div class="expressfy-dil"><span>Est. delivery time </spanstyle><span>'+time+' days</span></div>')
                                                    return false;
                                                }else{
                                                    myLi.prepend('<span class="expressfy-epacket lot"><span style="background:rgba(17, 188, 87, 0.901961)">ePacket '+price+'</span><span class="img-span-par"><span class="img-span" style="width:'+scoreIconWidth+' ">'+ ( ( typeof scoreIconEsh !='undefined')  ? ('<img src='+scoreIconEsh+' class="scoreIcon" >') : '' ) +'</span></span></div>');
                                                    // makeBordered.append('<div class="expressfy-dil" style="width: 100%;"><span>Est. delivery time </spanstyle><span>'+time+' days</span></div>');
                                                    return false;
                                                }
                                            }
                                        }
                                    });
                                });
                        });
                    }

                });
            }
        });
    }
}

if(window.location.href.indexOf('dashboard/order')!=-1) {
    $(document).ready(function(){
        chrome.storage.local.get(null, function(items) {
            $('body .items').each(function (i,v) {
                var order = $(this).find('.shopify_id').text() + '_' + $(this).find('.title').text()
                if(items[order]){
                    localStorage.setItem(order,items[order]);
                    var data = {
                        'shopify_id' : $(this).find('.shopify_id').text(),
                        'order_id' : items[order],
                        'variant' : $(this).find('.title').text(),
                    };
                    $(this).find('.fulfill').text(items[order]);
                    $(this).find('.track').show();
                    $(this).find('.track').click(function(){
                        var button = $(this)
                        var link = 'https://trade.aliexpress.com/order_detail.htm?orderId='+items[order]
                        chrome.runtime.sendMessage({
                            command : "sendAliRequest",
                            link: link,
                        },function (data) {
                                var track_id = $(data).find('#logistic-item1 .no').text().trim();
                                if(track_id.length<4){
                                    track_id = 'No Track ID yet'
                                }
                                button.replaceWith(track_id);

                        });
                    })
                }else if(localStorage.getItem(order)){
                    $(this).find('.fulfill').text(localStorage.getItem(order));
                    $(this).find('.track').show();
                    $(this).find('.track').click(function(){
                        var button = $(this);
                        var link = 'https://trade.aliexpress.com/order_detail.htm?orderId='+localStorage.getItem(order)

                        chrome.runtime.sendMessage({
                            command : "sendAliRequest",
                            link: link,
                        },function (data) {
                                var track_id = $(data).find('#logistic-item1 .no').text().trim();
                                if(track_id.length<4){
                                    track_id = 'No Track ID yet'
                                }
                                button.replaceWith(track_id);
                        });
                    })
                }
            })
        });
    })
}

if(window.location.href.indexOf('fulfill_and_ship#track_id') != -1){
    $(document).ready(function () {
        var track_id = location.hash.split('=')[1];
        $('input.js-tracking-number-input').change(function(){
            $('button.has-loading').click()
        });
        $('input.js-tracking-number-input').val(track_id).change();
    })
}

else if(window.location.href.indexOf('fulfill_and_ship#auto') != -1){
    $(document).ready(function () {
        $('button.has-loading').click();
    })
}

if(window.location.href.indexOf("aliexpress") != -1 || window.location.href.indexOf("ebay") != -1 || window.location.href.indexOf("amazon") != -1)
{
    // Plan Check
    chrome.runtime.sendMessage({
        command : "getStoreData",
    },function (result) {
            if (result.plan >= 1 || !result.plan){
                if (window.location.href.indexOf("ebay") != -1) {
                    if(window.location.href.indexOf('ebay')!=-1 && location.hash){
                        $(window).load(function(){
                            var order = JSON.parse(window.location.href.split('orderr=')[1]);
                            setOrderAddresStorage(order);
                            var x = location.hash.split('&')[0].replace('#',"").split(' / ');
                            $.each(x,function(i,v){
                                $(".nonActPanel .vi-msku-cntr").each(function(inx){
                                    if($(this).find("label").length > 0){
                                        if($(this).find("select").length > 0){
                                            $(this).find("select option").each(function() {
                                                if($(this).text() == v){
                                                    $(this).parent().val($(this).val())
                                                    $(this).parent().change();
                                                    var id = $(this).parent().attr('id');
                                                    var element = document.getElementById(id);
                                                    var event = new Event('change');
                                                    element.dispatchEvent(event);
                                                }
                                            })
                                        }
                                    }
                                });
                            });
                            $('#isCartBtn_btn')[0].click();
                        })
                    }
                    if(window.location.href.indexOf('pay.ebay')!=-1){
                        $(document).ready(function(){
                            addOrder();
                            $('div#sa-change-link a')[0].click();
                            setTimeout(function(){
                                $('div.sa-add-adr a')[0].click();
                            },1000)
                            $('#addOrder').click(function(){
                                chrome.storage.sync.get(['Address1','Address2','Name','City','Province','Zip','Phone','Country','Province_code'],function(order){
                                    $('#af-country').val(order.Country).change();
                                    var element = document.getElementById('af-country');
                                    var evt = document.createEvent('HTMLEvents');
                                    var element1 = document.getElementById('af-state');
                                    evt.initEvent('change', true, true);
                                    element.dispatchEvent(evt);
                                    setTimeout(function(){
                                        $('label').addClass('floated-always');
                                        $('#af-state').val(order.Province_code).change();
                                        var evt = document.createEvent('HTMLEvents');
                                        var element1 = document.getElementById('af-state');
                                        evt.initEvent('change', true, true);
                                        element1.dispatchEvent(evt);
                                        $('#af-state-button .ui-selectmenu-status').text(order.Province);
                                        $('#af-first-name').val(order.Name.split(' ')[0]).change();
                                        $('#af-last-name').val(order.Name.split(' ')[1]).change();
                                        $('#af-address1').val(order.Address1).change();
                                        $('#af-address2').val(order.Address2).change();
                                        $('#af-city').val(order.City).change();
                                        $('#af-zip').val(order.Zip).change();
                                        $('.ipt-phone').val(order.Phone).change();
                                    },2000);
                                });
                            })
                        })
                    }
                    if(window.location.href.indexOf('ebay')!=-1 && window.location.href.indexOf('cart')!=-1){
                        $(document).ready(function(){
                            if($('#ptcBtnRight').length>0){
                                $('#ptcBtnRight')[0].click();
                            }
                        })
                    }
                    $(document).ready(function() {
                        var ka =$('#descItemNumber').text()

                        var dp=$("body").length;
                        if(dp>0){
                            if ($("#CenterPanelInternal h1.it-ttl").length > 0 || $("#vi_main_img_fs_slider").length > 0 || $('#olpProductDetails').length>0 || $("#CenterPanel h1.it-ttl").length > 0) {
                                addBtn();
                                addMsgBox();
                                $("body").on("click","#newShopCon",function(){
                                    createMenu('unset',"Ebay-to-shopify  not linked with your store.Please click the 'Ebay-to-shopify icon', and add your store URL")
                                })
                                $("body").on("click", "#addBtnCon", function() 
                                {
                                    importifySwitchAddButtonLoader();
                                    chrome.runtime.sendMessage({
                                    command : "checkLogin",
                                    },function (result) {

                                        if(!result.login)
                                        {
                                            $('#addBtnCon').hide();
                                            $(".importify-processing-btn").remove();
                                            var name = $("#CenterPanelInternal h1.it-ttl").text().replace('Details about','').trim() ||$("#CenterPanel h1.ttl").text().replace('Details about','').trim();
                                            var images = [];
                                            var arr2=[];
                                            var pImg = $("#icImg").prop("src");
                                            var imgBig = pImg.split('/').pop();
                                            if($("#vi_main_img_fs_slider li").length > 0){
                                                $("#vi_main_img_fs_slider li").each(function() {
                                                    var img = $(this).find('img').prop("src").split('._')[0];

                                                    var arr = img.split('/');
                                                    if(arr[2] == 'i.ebayimg.com'){
                                                        arr[arr.length-1] = imgBig ;
                                                        img = arr.join('/');
                                                    }

                                                    images.push({
                                                        src : img
                                                    });
                                                });
                                            }else{
                                                images.push({
                                                    src : pImg
                                                });
                                            }

                                            if (name && images.length > 0) {
                                                product = {
                                                    product : {
                                                        title : name,
                                                        images : images,
                                                        variants : [],
                                                        product_type : "",
                                                        tags : "",
                                                        published : false
                                                    }
                                                };
                                                var store_platform = result.store_platform;
                                                var store_plan = result.plan;
                                                $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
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

                                                    var div ='';
                                                    if(images.length > 0)
                                                    {
                                                        $("#shadow .mainImg img").attr("src",images[0].src);
                                                    }

                                                    $.each(images,function(i,v){
                                                        div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'" checked="checked" ></label></div>';
                                                    })
                                                    $('#importify_images').append(div);
                                                    imagesChecked(images, product);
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
                                                    gui_ebay(product);
                                                });
                                            }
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
                if(href.indexOf('&importifyCart=true') > -1 || href.indexOf("confirm_order") != -1 && href.indexOf("aliexpress") != -1){
                    chrome.storage.sync.get('aliexpressCart', function (data) {
                        if(data.aliexpressCart) {

                            if(data.aliexpressCart && !$('#alibaba-login-box').length) {
                                chrome.storage.sync.set({aliexpressCart: false});
                                window.history.pushState(null,"", href+'&importifyCart=true');
                            }
                            if(!$('#alibaba-login-box').length) {
                                addOrder();
                                setTimeout(function () {
                                    $('#addOrder').trigger('click')
                                },2000)
                                $('#addOrder').click(function() {
                                    chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],function(address){
                                        if($('#address-main').length){
                                            setAliexpressAddressOld(address)
                                            setTimeout(function () {
                                                if($('.sa-error-tips').length) {
                                                    setAliexpressAddressOld(address);
                                                }
                                            }, 4000)
                                        }else{
                                            // $(window).load(function()
                                            // {
                                                setTimeout(function () {autofillAliexpressAddressNew(address)},3000);
                                                setTimeout(function () {
                                                    if($('.sa-error-tips').length) {
                                                        autofillAliexpressAddressNew(address);
                                                    }
                                                }, 6000)
                                            // });
                                        }
                                    });
                                });
                            }
                        }
                    });
                }
                else if (window.location.href.indexOf("aliexpress") != -1) {
                    $.urlParam = function(name){
                        var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(window.location.href);
                        if(results)
                            return results[1] || 0;
                        return null;
                    };
                    var order = [];
                    if(window.location.href.indexOf("&orderId=") != -1){
                        var orderId = $.urlParam('orderId');
                        if(orderId !== undefined && orderId.length) {
                            chrome.storage.sync.set({'catchKey':orderId});
                            chrome.runtime.sendMessage({
                                command : "getOrder",
                                link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
                            },function (resultOrder) {
                                try {
                                    order = JSON.parse(resultOrder);
                                    setOrderAddresStorage(order);
                                    setTimeout(function(){getAliexpressOrder(order)},2000);
                                }catch (e){}
                            })
                        }

                    } else if(window.location.href.indexOf("&orderr=") != -1) {
                        var resultOrder = $.urlParam('orderr');
                        if (!$.isEmptyObject(resultOrder)) {
                            order = JSON.parse(resultOrder);
                            setOrderAddresStorage(order);
                            setTimeout(function(){getAliexpressOrder(order)},2000);
                        }
                    }
                    $(document).ready(function() {
                        var url = window.location.href.split('/');
                        var ka =url[url.length-1].split('.')[0];
                        //$('*[data-trigger="feedback"]').click();
                        if (($('meta[property="og:type"]').attr('content')=='product' && (window.location.href.indexOf('/item/')>-1 || window.location.href.indexOf('/i/')>-1)) || ($('meta[property="og:type"]').attr('content')=='product.item' && (window.location.href.indexOf('/item/')>-1 || window.location.href.indexOf('/i/')>-1)) ||($(".product-name[itemprop=name]").length > 0 && $(".ui-image-viewer-thumb-wrap").length > 0) || (window.location.href.indexOf("aliexpress.us") > -1 && (window.location.href.indexOf('/item/')>-1 || window.location.href.indexOf('/i/')>-1)) || (window.location.href.indexOf("aliexpress.ru") > -1 && window.location.href.indexOf('/item/')>-1)) {
                            addBtn();
                            // addMsgBox();
                            $("body").on("click", "#addBtnCon", function()
                            {
                                importifySwitchAddButtonLoader();
                                chrome.runtime.sendMessage({
                                    command : "checkLogin",
                                    product_url : window.location.href
                                    },function (result) {

                                        if(!result.login && typeof(result.message) == "undefined")
                                        {
                                            
                                            

                                            // Aliexpress Api Process
                                            importifyAliexpressObj = new importifyAliexpress();
                                            importifyAliexpressObj.getUserSettings();
                                            let ali_api_request_url = "https://app.importify.net/dashboard/ali/get-product-info?token="+token+"&product_id="+importifyAliexpressObj.product_id+"&ship_to="+encodeURIComponent(importifyAliexpressObj.user_country)+"&currency="+importifyAliexpressObj.user_currency+"&language="+importifyAliexpressObj.user_lang;
                                            $.get(ali_api_request_url,
                                                function(data)
                                                {
                                                    $('#addBtnCon').hide();
                                                    $(".importify-processing-btn").remove();

                                                    let response = JSON.parse(data);

                                                    // In Case The product Was Found In the api
                                                    if(typeof(response.product) !== "undefined")
                                                    {
                                                        importifyAliexpressObj.parseApiResult(response.product.result);
                                                        importifyStartAliexpressProcess(true, importifyAliexpressObj.api_parse_result, result.store_platform, result.plan);
                                                    }
                                                    else if(typeof(response.api_not_connected) !== "undefined")
                                                    {
                                                        createMenu("connect_ali","");
                                                    }
                                                    else
                                                    {
                                                        createMenu("ali_product_not_found","");
                                                    }
                                                }
                                            );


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
                        } else {
                            epacket_show();
                        }
                    });
                }
                else if (href.indexOf("amazon") != -1) {
                    startImportifyAmazon();
                }
            } else if (result.plan == "0" &&  href.indexOf("amazon") != -1){
                if (href.indexOf("amazon") != -1) {
                    startImportifyAmazon();
                }
            } else if (result.plan == "0" && result.aliexpress_import == "yes") {
                if(href.indexOf('&importifyCart=true') > -1 || href.indexOf("confirm_order") != -1 && href.indexOf("aliexpress") != -1){
                    chrome.storage.sync.get('aliexpressCart', function (data) {
                        if(data.aliexpressCart) {

                            if(data.aliexpressCart && !$('#alibaba-login-box').length) {
                                chrome.storage.sync.set({aliexpressCart: false});
                                window.history.pushState(null,"", href+'&importifyCart=true');
                            }
                            if(!$('#alibaba-login-box').length) {
                                addOrder();
                                setTimeout(function () {
                                    $('#addOrder').trigger('click')
                                },2000)
                                $('#addOrder').click(function() {
                                    chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],function(address){
                                        if($('#address-main').length){
                                            setAliexpressAddressOld(address)
                                            setTimeout(function () {
                                                if($('.sa-error-tips').length) {
                                                    setAliexpressAddressOld(address);
                                                }
                                            }, 4000)
                                        }else{
                                            // $(window).load(function()
                                            // {
                                                setTimeout(function () {autofillAliexpressAddressNew(address)},3000);
                                                setTimeout(function () {
                                                    if($('.sa-error-tips').length) {
                                                        autofillAliexpressAddressNew(address);
                                                    }
                                                }, 6000)
                                            // });
                                        }
                                    });
                                });
                            }
                        }
                    });
                }
                else if (window.location.href.indexOf("aliexpress") != -1) {
                    $.urlParam = function(name){
                        var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(window.location.href);
                        if(results)
                            return results[1] || 0;
                        return null;
                    };
                    var order = [];
                    if(window.location.href.indexOf("&orderId=") != -1){
                        var orderId = $.urlParam('orderId');
                        if(orderId !== undefined && orderId.length) {
                            chrome.storage.sync.set({'catchKey':orderId});
                            chrome.runtime.sendMessage({
                                command : "getOrder",
                                link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
                            },function (resultOrder) {
                                try {
                                    order = JSON.parse(resultOrder);
                                    setOrderAddresStorage(order);
                                    setTimeout(function(){getAliexpressOrder(order)},2000);
                                }catch (e){}
                            })
                        }

                    } else if(window.location.href.indexOf("&orderr=") != -1) {
                        var resultOrder = $.urlParam('orderr');
                        if (!$.isEmptyObject(resultOrder)) {
                            order = JSON.parse(resultOrder);
                            setOrderAddresStorage(order);
                            setTimeout(function(){getAliexpressOrder(order)},2000);
                        }
                    }
                    $(document).ready(function() {
                        var url = window.location.href.split('/');
                        var ka =url[url.length-1].split('.')[0];
                        //$('*[data-trigger="feedback"]').click();
                        if (($('meta[property="og:type"]').attr('content')=='product' &&(window.location.href.indexOf('/item/')>-1 || window.location.href.indexOf('/i/')>-1)) || ($(".product-name[itemprop=name]").length > 0 && $(".ui-image-viewer-thumb-wrap").length > 0) || ($('meta[property="og:type"]').attr('content')=='product.item' && (window.location.href.indexOf('/item/')>-1 || window.location.href.indexOf('/i/')>-1)) || (window.location.href.indexOf("aliexpress.us") > -1 && (window.location.href.indexOf('/item/')>-1 || window.location.href.indexOf('/i/')>-1)) || (window.location.href.indexOf("aliexpress.ru") > -1 && window.location.href.indexOf('/item/')>-1)) {
                            addBtn();
                            // addMsgBox();
                            $("body").on("click", "#addBtnCon", function() 
                            {
                                importifySwitchAddButtonLoader();
                                chrome.runtime.sendMessage({
                                    command : "checkLogin",
                                    product_url : window.location.href
                                    },function (result) {

                                        if(!result.login && typeof(result.message) == "undefined" && (result.plan > 0 || (result.plan == 0 && result.aliexpress_import == "yes")))
                                        {
                                            // Aliexpress Api Process
                                            importifyAliexpressObj = new importifyAliexpress();
                                            importifyAliexpressObj.getUserSettings();
                                            let ali_api_request_url = "https://app.importify.net/dashboard/ali/get-product-info?token="+token+"&product_id="+importifyAliexpressObj.product_id+"&ship_to="+encodeURIComponent(importifyAliexpressObj.user_country)+"&currency="+importifyAliexpressObj.user_currency+"&language="+importifyAliexpressObj.user_lang;
                                            $.get(ali_api_request_url,
                                                function(data)
                                                {
                                                    $('#addBtnCon').hide();
                                                    $(".importify-processing-btn").remove();
                                                    
                                                    let response = JSON.parse(data);

                                                    // In Case The product Was Found In the api
                                                    if(typeof(response.product) !== "undefined")
                                                    {
                                                        importifyAliexpressObj.parseApiResult(response.product.result);
                                                        importifyStartAliexpressProcess(true, importifyAliexpressObj.api_parse_result, result.store_platform, result.plan);
                                                    }
                                                    else if(typeof(response.api_not_connected) !== "undefined")
                                                    {
                                                        createMenu("connect_ali","");
                                                    }
                                                    else
                                                    {
                                                        createMenu("ali_product_not_found","");
                                                    }
                                                }
                                            );

                                        }
                                        // else if(result.plan == 0)
                                        // {
                                        //     $('#addBtnCon').hide();
                                        //     $(".importify-processing-btn").remove();
                                        //     createMenu('unset',"Your current plan does not permit to import form the current website!")

                                        // }
                                        else
                                        {
                                            $('#addBtnCon').hide();
                                            $(".importify-processing-btn").remove();
                                            createMenu('unset', result.message)

                                        }
                                    }
                                );
                            });
                        } else {
                            epacket_show();
                        }
                    });
                }
            } else {
                if(result.plan == '0') {
                    epacket_show();
                }
            }
        }
    );
}
if(window.location.href.indexOf("importify.net/go") != -1){
    chrome.runtime.sendMessage({command : "getShopifyToken"});
}
if(window.location.href.indexOf("app.importify.net/") != -1){
    chrome.runtime.sendMessage({command : "getShopifyToken"});
}
if(window.location.href.indexOf("app.importify.net/dashboard/") != -1 && window.location.href.indexOf("login") == -1)
{
    chrome.runtime.sendMessage({command : "updateStoreData"});
}

if(window.location.href.indexOf("app.importify.net/dashboard/site/logout") != -1)
{
    chrome.runtime.sendMessage({command : "logoutStore"});
}

if (window.location.href.indexOf("app.importify.net") != -1  ) {
    $(document).ready(function() {
        var token = $("#token").text();
        //var store = $("storeURL").text();
        if (token && token.length > 0) {
            chrome.runtime.sendMessage({
                command : "setShopifyToken",
                token : token
            }, function(){
                window.location.href = "https://importify.net/support";//"http://expressfy.com/start-here" + (store?("#" + store):"");
            });
        } else {
            $("#tp").text("Unsuccessful").removeClass("green").addClass("red");
            $("#sm").text("Please try again. You can do that by opening the extension's options page.");
        }
    });
}
$('body').on('click','#msg-close',function () {
    $("#msg").fadeOut(1000);
});
//click variants
$('body').on('change', '.change_variant_value', function () {
    var key = $(this).attr('data-oldvalue');
    var data_option_key = $(this).attr('data-optionkey');
    var option = 'option'+data_option_key;
    var value = $(this).val();
    if(value.length) {
        $('.change_variant_value[data-oldvalue="'+key+'"]').val(value);
        maping_variant_values[option][key] = value;
    } else {
        $(this).val(key);
    }
});
//click variants name
$('body').on('change', '.variant-name', function () 
{
    let modified_variant_name = [];
    modified_variant_name["id"] = $(this).attr("data-optionkey");
    modified_variant_name["value"] = $(this).val();
    
    maping_variant_names.push(modified_variant_name);
});


$('body').on('change', '#shadow #unselect', ipmportifyUnselect);

$('body').on('change', '#shadow .include_variant ', importifyIncludeVariant);

$('body').on('change', '#importify-aliexpress-affiliate', function () {
    if($(this).prop('checked')) {
        $('input[name="importify-affiliate-aliexpress-link"]').fadeIn();
        $('input[name="importify-affiliate-aliexpress-link"]').closest('label').fadeIn();
        chrome.runtime.sendMessage({
            command: 'aliexpressAffiliate',
            data: 'get-affiliate'
        } ,function (result) {
            aliexpressAffiliate = result;
            $('input[name="importify-affiliate-aliexpress-link"]').attr('value', aliexpressAffiliate);
        });
    } else {
        $('input[name="importify-affiliate-aliexpress-link"]').fadeOut();
        $('input[name="importify-affiliate-aliexpress-link"]').closest('label').fadeOut();
        aliexpressAffiliate = '';
    }
});

$('body').on('keyup', 'input[name="importify-affiliate-aliexpress-link"]', function () {
    if(href.indexOf('aliexpress') > -1) {
        aliexpressAffiliate = $(this).attr('value');
    }
});

$('body').on('change', '#maindiv .importify-amazon #importify-amazon-affiliate', function () {
    var affiliate_input = $('#maindiv #descriptionCon  #affiliate');
    var href = window.location.href;
    href = href.split('amazon.');
    href = href[1].split('/');
    if($(this).prop('checked')) {
        $('#importify-affiliate-text').val(affiliate);
        $('#importify-affiliate-text').removeClass();
        $('#importify-affiliate-text').fadeIn();
        $('#importify-affiliate-text').closest('label').fadeIn();
        var region = href[0];
        var sku = $('#shadow #sku_global').val();
        if(sku === undefined || sku.length === 0)
            sku = '';
        if(affiliate_input.length) {
            affiliate_input.val(affiliate);
            affiliate_input.attr('data-region', region);
            affiliate_input.prop('disabled', true);
            affiliate_input.hide();
        } else
            $('#maindiv #descriptionCon ul').append('<input data-sku="'+sku+'" data-region = "'+region+'" hidden disabled id="affiliate" value="'+affiliate+'">')

    } else {
        $('#importify-affiliate-text').fadeOut().val('');
        $('#importify-affiliate-text').closest('label').fadeOut();
        if(affiliate_input.length) {
            affiliate_input.remove();
        }
    }
});

$('body').on('keyup', '#importify-affiliate-text', function () {
    if($('#shadow .importify-amazon #importify-amazon-affiliate').prop('checked')) {
        var affiliate_input = $('#shadow #descriptionCon  #affiliate');
        affiliate_input.attr('value',$(this).val());
        affiliate_input.prop('disabled', true);
        affiliate_input.hide();
        affiliate = $(this).val();
    }
});

/** @closed all product import */
$("body").on("click", "#shadow #boxclose", function() {
    $("#shadow").remove();
});

$('body').on('click', '#shadow input[name="importifyGetData"]', function () {
    $('.data-source-pill').removeClass('data-source-active');
    $(this).closest('.data-source-pill').addClass('data-source-active');
    var productData = [];
    if($(this).val() == 0) {
        productData = productDataSupplier;

    } else if($(this).val() == 1) {
        productData = productDataShopify;
    }
    $('#shadow #description').val(productData.body_html);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    $('#shadow #nameAll').val(productData.title);
    $('#shadow #tagIn').val(productData.tags);
    $('#shadow #vendorIn').val(productData.vendor);
    $('#shadow #weightIn').val(productData.weight);
    $('#shadow #priceInputElm').val(productData.price);
    $('#shadow #oldPriceInputElm').val(productData.compare_price);
    $('#shadow #vendorIn').val(productData.vendor);
    $('#shadow #weightIn').val(productData.weight);

    // Checking If We need to keep the images or not
    if(!$("#keep_images").is("checked"))
    {
        
    }
    if($(this).val() == 0) {
        setTimeout(function () {
            addPriceMultipler();

        },500)

    }
});

$('body').on('click', '#shadow #importify-variants-load-page-count', loadMoreVariants);

$('body').on('click', '#shadow #price_switch', function(){
    if($('.unselect_option').length>3){
        for(var i =3; i<$('.unselect_option').length; i++){
            $($('.unselect_option')[i]).prop('checked', false)
        }
    }
    if ($(this).prop('checked')) {
        // Use centralized handler if a marketplace has registered
        if (typeof ImportifyVariantHandler !== 'undefined' && ImportifyVariantHandler.isRegistered()) {
            ImportifyVariantHandler.showVariants();
        } else {
            $('#var_price').show();
        }
        $('#multipleBox').hide();
        if (typeof ImportifySplitHandler !== 'undefined') {
            ImportifySplitHandler.reset();
        }
    }
});

$('body').on('click', '#shadow #all_variants', function () {
    if ($(this).prop('checked')) {
        // Use centralized handler for proper state reset (pagination, globals, etc.)
        if (typeof ImportifyVariantHandler !== 'undefined') {
            ImportifyVariantHandler.resetState();
        } else {
            $('#var_price').html('');
        }
        $('#multipleBox').hide();
        if (typeof ImportifySplitHandler !== 'undefined') {
            ImportifySplitHandler.reset();
        }
    }
});

var oldDescription = '';
$('body').on('focus', '#shadow #importify-custom-description', function () {
    $(this).attr('old-value', $(this).val());
}).on('change', '#shadow #importify-custom-description', function () {
    var oldValue = $(this).attr('old-value');
    if(oldValue !== undefined && oldValue === 'custom' && !oldDescription.length) {
        $(this).attr('old-value', '');
        oldDescription = $('#shadow #description').html();
    }
    $id = parseInt($(this).val());
    $script = $('head #importify-description-data');
    if(!isNaN($id) && $script.length) {
        try {
            var data = JSON.parse($script.html());
            if(data.hasOwnProperty($id) && !$.isEmptyObject(data[$id])) 
            {
                data = data[$id];
                localStorage.setItem("importify_selected_custom_description",JSON.stringify(data));
                data = data.description;
                $affiliateTag = $('#shadow #description #affiliate');
                var description = $('#shadow #description');
                if($affiliateTag.length) {
                    description = description.remove('#affiliate');
                    data = data+'<input data-sku="'+$affiliateTag.attr('data-sku')+'" data-region="'+$affiliateTag.attr('data-region')+'" hidden="" disabled="" id="affiliate" value="'+$affiliateTag.val()+'">';
                }
                $('head #importify-custom-description-template').html(data);
                var source_msg = $('head #importify-custom-description-template').html();
                var custome_desc = localStorage.getItem("importify_default_description");
                var html = source_msg.replaceAll("{{title}}", $('#shadow #nameAll').val()).replaceAll("{{price}}", $('#shadow #priceInputElm').val()).replaceAll("{{compire_at_price}}", $('#shadow #oldPriceInputElm').val()).replaceAll("{{description}}", custome_desc).replaceAll("{{type}}", $('#shadow #typeIn').val()).replaceAll("{{weight}}", $('#shadow #weightIn').val()).replaceAll("{{tag}}", $('#shadow #tagIn').val()).replaceAll("{{vendor}}", $('#shadow #vendorIn').val());
                html = html.replaceAll("|title|", $('#shadow #nameAll').val()).replaceAll("|price|", $('#shadow #priceInputElm').val()).replaceAll("|compire_at_price|", $('#shadow #oldPriceInputElm').val()).replaceAll("|compare_at_price|", $('#shadow #oldPriceInputElm').val()).replaceAll("|description|", custome_desc).replaceAll("|type|", $('#shadow #typeIn').val()).replaceAll("|weight|", $('#shadow #weightIn').val()).replaceAll("|tag|", $('#shadow #tagIn').val()).replaceAll("|vendor|", $('#shadow #vendorIn').val());
                $('#shadow #description').val(html);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            }
        }catch (e) {}
    } 
    else 
    {
        if($(this).val() == "overview_tab")
        {
            if(window.location.href.indexOf("aliexpress") > -1)
            {
                setAliexpressOverview();
            }

            if(window.location.href.indexOf("banggood") > -1)
            {
                setBanggoodOverview();
            }

            if(window.location.href.indexOf("alibaba") > -1)
            {
                setAlibabaOverview();
            }

            if(window.location.href.indexOf("dhgate") > -1)
            {
                setDhgateOverview();
            }

            if(window.location.href.indexOf("amazon.") > -1)
            {
                setAmazonOverview();
            }

            if(window.location.href.indexOf("taobao") > -1 || window.location.href.indexOf("tmall") > -1)
            {
                setTaobaoOverview();
            }

            var tmp_data = {};
            tmp_data.id = "overview_tab";
            localStorage.setItem("importify_selected_custom_description",JSON.stringify(tmp_data));
        }
        else if($(this).val() == "overiview_specs")
        {
            if(window.location.href.indexOf("aliexpress") > -1)
            {
                setOverviewSpecs();
            }

            if(window.location.href.indexOf("banggood") > -1)
            {
                setBanggoodOverviewSpecs();
            }
            
            if(window.location.href.indexOf("alibaba") > -1)
            {
                setAlibabaOverviewSpecs();
            }

            if(window.location.href.indexOf("dhgate") > -1)
            {
                setDhgateOverviewSpecs();
            }

            if(window.location.href.indexOf("amazon.") > -1)
            {
                setAmazonOverviewSpecs();
            }

            if(window.location.href.indexOf("taobao") > -1 || window.location.href.indexOf("tmall") > -1)
            {
                setTaobaoOverviewSpecs();
            }
            var tmp_data = {};
            tmp_data.id = "overiview_specs";
            localStorage.setItem("importify_selected_custom_description",JSON.stringify(tmp_data));
        }
        else
        {
            localStorage.removeItem("importify_selected_custom_description");
            if(window.location.href.indexOf("aliexpress") > -1)
            {
                resetAliexpressSpecs();
            }
            else
            {
                if(oldDescription.length < 1 || window.location.href.indexOf("banggood"))
                {
                    var tmp_description = localStorage.getItem("importify_default_description");
                    $('#shadow #description').val(tmp_description);
                    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                }
                else
                {
                    $('#shadow #description').val(oldDescription);
                    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                }
            }
        }
    }
});

$("body").on("click", "#shadow .show-custom-description", function() {
    // Initialize and open the templates manager
    window.templatesManager.init();
    return false;
});

// Handle "+ New Template" option inside the dropdown
$("body").on("change", "#shadow #importify-custom-description", function() {
    if ($(this).val() === '__new_template__') {
        // Reset select to previous value (first non-new option)
        var $firstOption = $(this).find('option').not('[value="__new_template__"]').first();
        $(this).val($firstOption.val());
        // Trigger the template manager
        window.templatesManager.init();
    }
});
$('body').on('click', '.unselect_option', function () {
    if($('.unselect_option:checked').length>3){
        createMenu('unset',"Select up to 3 options. To choose different ones, deselect an option first.")
        $(this).prop('checked', false)
        return false;
    }
    if($(this).prop('checked') == false){
        var key = $(this).attr('data-optionkey')
        $('input[data-optionkey='+key+']').closest('td').css('background-color', '#1e1e36')
        $(this).closest('th').css('background-color', '#1e1e36')
        $('input[data-optionkey='+key+']').css('background-color', '#1e1e36')
        $('input[data-optionkey='+key+']').attr('disabled', true)
        $(this).attr('disabled', false)
    }else {
        var key = $(this).attr('data-optionkey')
        $('input[data-optionkey='+key+']').css('background-color', '#242442')
        $('input[data-optionkey='+key+']').closest('td').css('background-color', '#242442')
        $('input[data-optionkey='+key+']').attr('disabled', false);
        $(this).closest('th').css('background-color', '#242442')

        $(this).attr('disabled', false)
    }

    if($('.unselect_option:checked').length > 0)
    {
        window.importify_single_select = false;
    }
    else
    {
        window.importify_single_select = true;
    }
    
    importifyIncludeVariant(null, $('#shadow .include_variant '));

})

function importifyReplaceCurrency(price_string)
{
    price_string = price_string.replace(/(US$)|(\$)|(€)|(£)|(AU$)|(CA$)|(руб.)|(R$)|(SFr)|(Dkr)|(₱)|(S$)|(Kč)|(Ft)|(Mex$)|(Kr)|(NZD$)|(zł)|(฿)|(HK$)|(₪)|(Kr)|(R)|(₩)|($)|(TRY)|(₹)|(円)|(AED)|(RM)|(Rp)|(₴)|(K.D.)|(QR.)|(BD.)|(S.R.)|(PEN)|(L)|(E£)|(RO.)|(J.D.)|(￡L)|(₫)/g,"").trim();
    return price_string;
}

function importifyToFloat(num) {
  const cleanStr = String(num).replace(/[^0-9.,]/g, '');
  let dotPos = cleanStr.indexOf('.');
  let commaPos = cleanStr.indexOf(',');

  if (dotPos < 0) dotPos = 0;

  if (commaPos < 0) commaPos = 0;

  const dotSplit = cleanStr.split('.');
  const commaSplit = cleanStr.split(',');
  var isDecimalDot = false;

    if(window.href.indexOf("dhgate.com") > -1 || window.href.indexOf("alibaba.com") > -1)
    {
        isDecimalDot = dotPos
        && (
          (commaPos && dotPos > commaPos)
          || (!commaPos && dotSplit[dotSplit.length - 1].length === 2 || !commaPos && dotSplit[dotSplit.length - 1].length === 1)
        );
    }
    else
    {
        isDecimalDot = dotPos
        && (
          (commaPos && dotPos > commaPos)
          || (!commaPos && dotSplit[dotSplit.length - 1].length === 2)
        );
    }
  

  const isDecimalComma = commaPos
    && (
      (dotPos && dotPos < commaPos)
      || (!dotPos && commaSplit[commaSplit.length - 1].length === 2)
    );

  let integerPart = cleanStr;
  let decimalPart = '0';
  if (isDecimalComma) {
    integerPart = commaSplit[0];
    decimalPart = commaSplit[1];
  }
  if (isDecimalDot) {
    integerPart = dotSplit[0];
    decimalPart = dotSplit[1];
  }

  return parseFloat(
    `${integerPart.replace(/[^0-9]/g, '')}.${decimalPart.replace(/[^0-9]/g, '')}`,
  );
}

function replaceCustomDesc(data)
{
    if(data.id !== "custom_desc")
    {
        if(!data.description) { return localStorage.getItem("importify_default_description") || ""; }
        if(data.description.indexOf("{{{description}}}") === -1)
        {
            data = data.description.replaceAll("{{description}}","{{{description}}}");
        }
        else
        {
            data = data.description;
        }
        
        $affiliateTag = $('#shadow #description #affiliate');
        var custome_desc = localStorage.getItem("importify_default_description");

        if($affiliateTag.length) {
            description = description.remove('#affiliate');
            data = data+'<input data-sku="'+$affiliateTag.attr('data-sku')+'" data-region="'+$affiliateTag.attr('data-region')+'" hidden="" disabled="" id="affiliate" value="'+$affiliateTag.val()+'">';
        }
        $('head #importify-custom-description-template').html(data);
        var source_msg = $('head #importify-custom-description-template').html();
        var html = source_msg.replaceAll("{{title}}", $('#shadow #nameAll').val()).replaceAll("{{price}}", $('#shadow #priceInputElm').val()).replaceAll("{{compire_at_price}}", $('#shadow #oldPriceInputElm').val()).replaceAll("{{{description}}}", custome_desc).replaceAll("{{type}}", $('#shadow #typeIn').val()).replaceAll("{{weight}}", $('#shadow #weightIn').val()).replaceAll("{{tag}}", $('#shadow #tagIn').val()).replaceAll("{{vendor}}", $('#shadow #vendorIn').val());
        html = html.replaceAll("|title|", $('#shadow #nameAll').val()).replaceAll("|price|", $('#shadow #priceInputElm').val()).replaceAll("|compire_at_price|", $('#shadow #oldPriceInputElm').val()).replaceAll("|compare_at_price|", $('#shadow #oldPriceInputElm').val()).replaceAll("|description|", custome_desc).replaceAll("|type|", $('#shadow #typeIn').val()).replaceAll("|weight|", $('#shadow #weightIn').val()).replaceAll("|tag|", $('#shadow #tagIn').val()).replaceAll("|vendor|", $('#shadow #vendorIn').val());
        //$('#shadow #description').html(html);
        return html;
    }

    return "";
}

$('body').on('click', '#shadow .description_checkbox',
    function()
    {
        descriptionCheckClick(this,event);
        // Update pill active state
        updateDescPillState();
    }
);

function updateDescPillState() {
    $('.desc-pill').removeClass('desc-pill-active');
    $('.description_checkbox:checked').closest('.desc-pill').addClass('desc-pill-active');
}

// Watch for programmatic checkbox changes from supplier scripts
setInterval(function() {
    var checkedPill = $('.description_checkbox:checked').closest('.desc-pill');
    if (checkedPill.length && !checkedPill.hasClass('desc-pill-active')) {
        updateDescPillState();
    }
}, 500);

// Add event handler for the custom description dropdown change
$('body').on('change', '#shadow #importify-custom-description', 
    function() {
        // Call setCustomDesc to apply the selected template immediately
        setCustomDesc();
    }
);

function descriptionCheckClick(element,event)
{
    var selected_option = $(element).val();
    $(".description_checkbox:checked").not(element).prop("checked", false);

    // Reset the Include Video switch when switching description types
    // because switching rebuilds the description content and removes the video
    $("#shadow #add_first_video_checkbox").prop("checked", false);

    if(selected_option == "full_desc")
    {
        setFullDescription();
    }
    else if (selected_option == "custom_desc")
    {
        // Make the custom description dropdown visible
        $("#shadow .custom_description_select_container").attr("style","");
        
        // Force a refresh of the templates before setting the custom description
        // This ensures templates are loaded properly after extension reinstallation
        chrome.runtime.sendMessage({
            command: "DescriptionsTitle"
        }, function(result) {
            try {
                // Add the result to the page for later use
                AddScript("importify-description-data", result);
                // Now call setCustomDesc to apply the selected template
                setCustomDesc();
            } catch(e) {
                setCustomDesc();
            }
        });
    }
    else
    {
        setDefaultDesc();
    }
}

function setFullDescription()
{
    $("#shadow .custom_description_select_container").attr("style","display:none;");
    if(window.location.href.indexOf("aliexpress") > -1)
    {
        setOverviewSpecs();
    }

    if(window.location.href.indexOf("banggood") > -1)
    {
        setBanggoodOverviewSpecs();
    }

    if(window.location.href.indexOf("alibaba") > -1)
    {
        setAlibabaOverviewSpecs();
    }

    if(window.location.href.indexOf("dhgate") > -1)
    {
        setDhgateOverviewSpecs();
    }

    if(window.location.href.indexOf("taobao") > -1 || window.location.href.indexOf("tmall") > -1)
    {
        setTaobaoOverviewSpecs();
    }

    if(window.location.href.indexOf("1688.com") > -1)
    {
        set1688OverviewSpecs();
    }

    if(window.location.href.indexOf("amazon.") > -1)
    {
        setAmazonOverviewSpecs();
    }

    if(window.location.href.indexOf("jdropshipping.com") > -1)
    {
        $("#shadow #description").val(getCheckedVideos()+ImportifygetCJDFullDescription());
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }

    if(window.location.href.indexOf("temu") > -1)
    {
        $("#shadow #description").val(temuObject.getTemuDescription(temuProductData)+temuObject.getTemuExtDescription());
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }

    var tmp_data = {};
    tmp_data.id = "full_desc";
    localStorage.setItem("importify_selected_custom_description",JSON.stringify(tmp_data));

}

function setDefaultDesc()
{
    $("#shadow .custom_description_select_container").attr("style","display:none;");
    if(window.location.href.indexOf("aliexpress") > -1)
    {
        resetAliexpressSpecs();
    }
    else if(window.location.href.indexOf("banggood") > -1)
    {
        setBanggoodSpecs();
    }
    else if(window.location.href.indexOf("alibaba") > -1)
    {
        setAlibabaSpecs();
    }
    else if(window.location.href.indexOf("dhgate") > -1)
    {
        setDhgateSpecs();
    }
    else if(window.location.href.indexOf("taobao") > -1 || window.location.href.indexOf("tmall") > -1)
    {
        setTaobaoSpecs();
    }
    else if(window.location.href.indexOf("1688.com") > -1)
    {
        set1688Specs();
    }
    else if(window.location.href.indexOf("amazon.") > -1)
    {
        setAmazonDefaultDesc();
    }
    else if(window.location.href.indexOf("jdropshipping.com") > -1)
    {
         $("#shadow #description").val(getCheckedVideos()+ImportifygetCJDStandardDescripton());
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
    else
    {
        oldDescription = "";

        if(window.location.href.indexOf("aliexpress") > -1)
        {
            resetAliexpressSpecs();
        }
        else
        {
            if(oldDescription.length < 1)
            {
                var tmp_description = localStorage.getItem("importify_default_description");
                $('#shadow #description').val(getCheckedVideos()+tmp_description);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            }
            else
            {
                $('#shadow #description').val(getCheckedVideos()+oldDescription);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            }
        }
    }

    var tmp_data = {};
    tmp_data.id = "default_desc";
    localStorage.setItem("importify_selected_custom_description",JSON.stringify(tmp_data));

}

function setCustomDesc()
{
    var script = $('head #importify-description-data');
    var id = parseInt($('#shadow #importify-custom-description').val());
    $("#shadow .custom_description_select_container").attr("style","");
                    

    if(!isNaN(id)) {
        try {
            var data = JSON.parse(script.html());
            if(data.hasOwnProperty(id) && !$.isEmptyObject(data[id])) 
            {
                data = data[id];
                localStorage.setItem("importify_selected_custom_description",JSON.stringify(data));

                if(data.description.indexOf("{{{description}}}") === -1)
                {
                    data = data.description.replaceAll("{{description}}","{{{description}}}");
                }
                else
                {
                    data = data.description;
                }

                $affiliateTag = $('#shadow #description #affiliate');
                var custome_desc = localStorage.getItem("importify_default_description");
                if($affiliateTag.length) {
                    description = description.remove('#affiliate');
                    data = data+'<input data-sku="'+$affiliateTag.attr('data-sku')+'" data-region="'+$affiliateTag.attr('data-region')+'" hidden="" disabled="" id="affiliate" value="'+$affiliateTag.val()+'">';
                }
                $('head #importify-custom-description-template').html(data);
                var source_msg = $('head #importify-custom-description-template').html();
                var html = source_msg.replaceAll("{{title}}", $('#shadow #nameAll').val()).replaceAll("{{price}}", $('#shadow #priceInputElm').val()).replaceAll("{{compire_at_price}}", $('#shadow #oldPriceInputElm').val()).replaceAll("{{{description}}}", custome_desc).replaceAll("{{type}}", $('#shadow #typeIn').val()).replaceAll("{{weight}}", $('#shadow #weightIn').val()).replaceAll("{{tag}}", $('#shadow #tagIn').val()).replaceAll("{{vendor}}", $('#shadow #vendorIn').val());
                 html = html.replaceAll("|title|", $('#shadow #nameAll').val()).replaceAll("|price|", $('#shadow #priceInputElm').val()).replaceAll("|compire_at_price|", $('#shadow #oldPriceInputElm').val()).replaceAll("|compare_at_price|", $('#shadow #oldPriceInputElm').val()).replaceAll("|description|", custome_desc).replaceAll("|type|", $('#shadow #typeIn').val()).replaceAll("|weight|", $('#shadow #weightIn').val()).replaceAll("|tag|", $('#shadow #tagIn').val()).replaceAll("|vendor|", $('#shadow #vendorIn').val());
                $('#shadow #description').val(getCheckedVideos()+html);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            }
        }catch (e) {}
    }
    else
    {
        $('#shadow #description').val(getCheckedVideos()+"");
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

        var tmp_data = {};
        tmp_data.id = "custom_desc";
        localStorage.setItem("importify_selected_custom_description",JSON.stringify(tmp_data));
    }
}

function setVideoClick()
{
    $("#shadow #videos input[type='checkbox']").click(
            function()
            {
                if($(this).is(":checked"))
                {
                     if($("#shadow #videos input[type='checkbox']").index(this) == 0)
                    {
                        $("#shadow #add_first_video_checkbox").attr("checked",true);
                        $("#shadow #add_first_video_checkbox").prop("checked",true);
                    }

                    if($(this).prev().prev().attr("data-video-source").indexOf('youtube') > -1)
                    {
                        var tmp_video_html = '<iframe width="100%" height="528" src="'+$(this).prev().prev().attr("data-video-source")+'" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                        var tmp_description_html = tmp_video_html+"<br>"+$("#shadow #description").val();
                    }
                    else if($(this).prev().prev().attr("data-video-source").indexOf('player.vimeo') > -1)
                    {
                        var tmp_video_html = '<iframe width="100%" height="528" src="'+$(this).prev().prev().attr("data-video-source")+'" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                        var tmp_description_html = tmp_video_html+"<br>"+$("#shadow #description").val();
                    }
                    else
                    {
                        var tmp_video_html = '<video src="'+$(this).prev().prev().attr("data-video-source")+'" poster="'+$(this).prev().prev().attr("src")+'" controls width="'+$(this).prev().prev().attr("data-video-width")+'" height="'+$(this).prev().prev().attr("data-video-height")+'"></video>';
                        var tmp_description_html = tmp_video_html+"<br>"+$("#shadow #description").val();
                    }

                    $("#shadow #description").val(tmp_description_html );
                    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

                }
                else
                {
                    if($("#shadow #videos input[type='checkbox']").index(this) == 0)
                    {
                        $("#shadow #add_first_video_checkbox").attr("checked",false);
                        $("#shadow #add_first_video_checkbox").prop("checked",false);
                    }
                    var tmp_video_html = "";
                    if(typeof($(this).prev().prev().attr("data-video-type")) !== "undefined" && $(this).prev().prev().attr("data-video-type") == "youtube")
                    {
                        tmp_video_html = '<iframe width="100%" height="528" src="'+$(this).prev().prev().attr("data-video-source")+'" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                    }
                    else if($(this).prev().prev().attr("data-video-source").indexOf('player.vimeo') > -1)
                    {
                        tmp_video_html = '<iframe width="100%" height="528" src="'+$(this).prev().prev().attr("data-video-source")+'" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                    }
                    else
                    {
                        tmp_video_html = '<video src="'+$(this).prev().prev().attr("data-video-source")+'" poster="'+$(this).prev().prev().attr("src")+'" controls width="'+$(this).prev().prev().attr("data-video-width")+'" height="'+$(this).prev().prev().attr("data-video-height")+'"></video>';
                    }

                    
                    var tmp_description_html = $("#shadow #description").val().replace(tmp_video_html,"");

                    $("#shadow #description").val(tmp_description_html);
                    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
                }
            }
        );

    if($("#shadow #videos input[type='checkbox']").length > 0)
    {
        $("#shadow .desc_include_video").css("display","initial");
        $("#shadow .desc-include-video-toggle").css("display","flex");
    }

    $("#shadow #add_first_video_checkbox").click(
        function()
        {
            if(typeof($(this).attr("data-plan-limited")) !== "undefined" && $(this).attr("data-plan-limited") == "true")
            {
                $(this).attr("checked","");
                $(this).prop("checked","");
                createMenu('upgrade','This option is available only on the premium and gold plan')
            }
            else
            {

                $("#shadow #videos input[type='checkbox']").first().trigger("click");
                if($("#shadow #videos input[type='checkbox']").first().prop('checked')){
                    $("#shadow #videos .flexes.video-selection").first().addClass("selected");
                }else{
                    $("#shadow #videos .flexes.video-selection").first().removeClass("selected");

                }
            }
        }
    );
}

function getCheckedVideos()
{
    var tmp_description_html = "";
    if( $("#shadow #add_first_video_checkbox").is(":checked"))
    {
        var first_video = $("#shadow #videos input[type='checkbox']").first();
        var tmp_video_html = "";
        if(typeof($(first_video).prev().prev().attr("data-video-type")) !== "undefined" && $(first_video).prev().prev().attr("data-video-type") == "youtube")
        {
            tmp_video_html = '<iframe width="100%" height="528" src="'+$(first_video).prev().prev().attr("data-video-source")+'" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
        }
        else
        {
            tmp_video_html = '<video src="'+$(first_video).prev().prev().attr("data-video-source")+'" poster="'+$(first_video).prev().prev().attr("src")+'" controls width="'+$(first_video).prev().prev().attr("data-video-width")+'" height="'+$(first_video).prev().prev().attr("data-video-height")+'"></video>';
        }

        return tmp_video_html;
    }
    else
    {
        if($("#shadow #videos input[type='checkbox']:checked").length > 0)
        {
            
            $("#shadow #videos input[type='checkbox']:checked").each(
            function()
            {
                var tmp_video_html = "";

                if(typeof($(this).prev().prev().attr("data-video-type")) !== "undefined" && $(this).prev().prev().attr("data-video-type") == "youtube")
                {
                tmp_video_html = '<iframe width="100%" height="528" src="'+$(this).prev().prev().attr("data-video-source")+'" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
                }
                else
                {
                tmp_video_html = '<video src="'+$(this).prev().prev().attr("data-video-source")+'" poster="'+$(this).prev().prev().attr("src")+'" controls width="'+$(this).prev().prev().attr("data-video-width")+'" height="'+$(this).prev().prev().attr("data-video-height")+'"></video>';
                }

                tmp_description_html += tmp_video_html;
                }
            );
        }
    }

    return tmp_description_html;
}

function applyDefaultDescriptionType() {
    chrome.storage.sync.get(['importifyDefaultDescType'], function(result) {
        var defaultType = result.importifyDefaultDescType || 'default_desc';

        // Only apply if the current selection is still the HTML default (default_desc checked)
        var currentChecked = $('#shadow .description_checkbox:checked').val();
        if (currentChecked && currentChecked !== 'default_desc') return;

        if (defaultType === 'default_desc') return; // Already the default

        if (defaultType === 'full_desc') {
            var fullDescPill = $('#shadow #full_description_check').closest('.desc-pill');
            // Only apply if Extended Description pill is visible (supplier supports it)
            if (fullDescPill.is(':visible')) {
                $('#shadow #full_description_check').prop('checked', true);
                $('#shadow #default_description_check').prop('checked', false);
                updateDescPillState();
                setFullDescription();
            }
        } else if (defaultType === 'custom_desc') {
            $('#shadow #custom_description_check').prop('checked', true);
            $('#shadow #default_description_check').prop('checked', false);
            updateDescPillState();
            descriptionCheckClick($('#shadow #custom_description_check')[0]);
        }
    });
}