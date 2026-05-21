var importifyShopifyProductObj;
var importifySkuValidate = "false";

function importifyApplyPlatformStyling(store_platform, extended) {
    if(store_platform == "4" || store_platform == "1" || store_platform == "2") {
        $("#shadow #cap").hide();
        $("#shadow #cap").parent().css("justify-content","left");
        $("#shadow #compare-price-rule-row").hide();
        if(extended) {
            $("#shadow #cap").parent().css("padding-left","0px");
            $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
            $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
            $("#shadow #price-cent").prev().css("margin-left", "4px");
            $("#shadow #costInShop").parent().css("padding-right", "5px");
        }
        if(store_platform == "4") {
            $("#shadow .hide_wix").hide();
            $("#shadow .wix_move_left").css("float","left");
            if(extended) { $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px"); }
        } else if(store_platform == "1") {
            $("#shadow .wix_move_left").css("float","left");
            if(extended) {
                $("#shadow .wix_move_left").attr("style","width: 45%!important;float: right;");
                $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;");
            }
        } else if(store_platform == "2") {
            $("#shadow .hide_wix").hide();
            $("#shadow .wix_move_left").css("float","left");
            if(extended) {
                $("#shadow #typeIn").parent().show();
                $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                $("#shadow #weightIn").parent().attr("style","width: 48%!important;float: left; padding-right: 0px");
            }
        }
    }
}

if(localStorage.getItem('StoreUrl') !== window.location.host && window.location.href.indexOf("emmacloth") < 0 && (document.getElementsByTagName("head")[0].innerHTML.indexOf("cdn.shopify") > 0 || document.getElementsByTagName("body")[0].innerHTML.indexOf("shopify/assets/storefront") > 0))
{
    let current_link = window.location.href+".json";

    if(window.location.href.indexOf('?') > -1)
    {
        current_link = window.location.href.slice(0, window.location.href.indexOf("?"));
        current_link = current_link+".json";
    }

    $.get(current_link,function(data)
    {
        importifyShopifyProductObj = data;
        importifyStartShopify();
    }
    );
}

function importifyStartShopify()
{
setTimeout(
    function()
    {
            var shopify = $('body').html().match('cdn.shopify');
            var script = '';
            var link = '';
            $('script').each(function () {
                var src = $(this).attr('src');
                if(src && src.length > 1) {
                    script =  src.split('.')[1];
                }
            });

            if(!script) {
                $('link').each(function () {
                    var href = $(this).attr('href');
                    if(href && href.length> 1) {
                        link =  href.split('.')[1];
                    }
                });
            }

            var html  = $('html').text();
            var shopDomain = '';
            if(html.indexOf('Shopify.shop = "') > -1) {
                html = html.slice(html.indexOf('Shopify.shop = "')+'Shopify.shop = "'.length);
                if(html.indexOf('";') > 5) {
                    shopDomain = html.slice(0, html.indexOf('";'));
                }
            }
            if(shopDomain.length > 0) {
                /** *@product site */
                $.urlParam = function (name) {
                    var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
                    if(results)
                        return results[1] || 0;
                    return false;
                };
                var interval = '';
                if( window.location.href.indexOf('collections/') > -1 && window.location.href.indexOf('products') < 0) {
                    interval = setInterval(function () {
                        if(window.location.href.indexOf('collections') > -1 && window.location.href.indexOf('product') > -1
                        && window.location.href.indexOf('admin/product') < 0) {
                            importifyShopifySitesProdutc(window.location.href, true);
                            clearInterval(interval);
                        }
                    }, 2000);
                }
                if(window.location.href.indexOf('orderId=') > -1 && (shopify || script == 'shopify' || link =='shopify')){
                    var orderId = $.urlParam('orderId');
                    chrome.runtime.sendMessage({
                        command : "getOrder",
                        link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
                    },function (resultOrder) {
                        if(resultOrder) {
                            var order = JSON.parse(resultOrder);

                            if(href.indexOf('?') > -1) {
                                href = href.slice(0, href.indexOf('?'));
                            }  else {
                                href = href.slice(0, href.indexOf('#&orderId'));
                            }
                            var url = href + '.json';
                            setOrderAddresStorage(order);
                            if(!order.title.length) {
                                window.location.href = href+'?variant=&importifyOrder=true';
                                return false;
                            }
                            $.getJSON(url, function(data) {
                                $.each(data.product.variants, function (i, variant) {
                                    if(variant.title == order.title) {
                                        window.location.href = href+'?variant='+variant.id+'&importifyOrder=true';
                                    }
                                });
                            });
                        }  else {

                        }

                    })
                }
                else if(window.location.href.indexOf('importifyOrder') > -1 && $.urlParam('importifyOrder')) {
                    $('form[action="/cart/add"]:first').attr('action', '/cart/add#&importifyProdactCheckout=true').submit();
                }
                else if(window.location.href.indexOf('cart#&importifyProdactCheckout') > -1 && $.urlParam('importifyProdactCheckout')) {
                    $script = $('script#apple-pay-shop-capabilities');
                    var importifyShopID = '';
                    if($script.length) {
                        $dataAddress = JSON.parse($script.html());
                        importifyShopID = $dataAddress.shopId;
                    } else {
                        var meta = $('#in-context-paypal-metadata');
                        if(meta.length) {
                            importifyShopID =  meta.attr('data-shop-id');
                        }
                    }

                    chrome.storage.sync.set({importifyShopID: importifyShopID, checkoutsImportify: true});



                    if($('.add_to_cart').length){
                        $('.add_to_cart').trigger('click');
                    }
                    // $('form[action="/cart"]:first').attr('action', '/cart/add#&importifyProdactCheckout=true').submit();




                }
                if(window.location.href.indexOf('/checkouts/') > -1 || window.location.href.indexOf('importifyCheckouts=true') > -1) {

                    chrome.storage.sync.get(['checkoutsImportify', 'importifyShopID', 'Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],
                    function(order){

                        if(!$.isEmptyObject(order) && order.checkoutsImportify === true || window.location.href.indexOf('importifyCheckouts=true') > -1) {
                               if( order.checkoutsImportify === true) {
                                if(href.indexOf('?') < 0) {
                                    window.history.pushState(null,"",href+'?importifyCheckouts=true');
                                } else {
                                    window.history.pushState(null,"",href+'&importifyCheckouts=true');
                                }
                            }
                            chrome.storage.sync.set({checkoutsImportify: false});
                            var action = href.slice( href.indexOf(order.importifyShopID));
                            if(action.indexOf('?') > -1 ) {
                               action = action.slice(0, action.indexOf('?'));
                            }
                            $form = $('form[action="/'+action+'"]');
                            if($form.length) {
                               addOrder();
                               setTimeout(function () {
                                   $('#addOrder').trigger('click')
                               },1000)
                               $('#addOrder').click(function(){
                                   if(!order.Province){
                                       order.Province = 'None';
                                   }
                                   if($form.find('input#checkout_email_or_phone').length)
                                        $form.find('input#checkout_email_or_phone').attr('value', order.Phone);
                                   if($form.find('input#checkout_phone').length)
                                        $form.find('input#checkout_phone').attr('value', order.Phone);
                               /*    if($form.find('input#checkout_email').length)
                                        $form.find('input#checkout_email').attr('value', order.Phone);*/
                                   $form.find('input[name="checkout[shipping_address][last_name]"]').attr('value', order.Last_name);
                                   $form.find('input[name="checkout[shipping_address][first_name]"]').attr('value', order.First_name);
                                   $form.find('input[name="checkout[shipping_address][company]"]').attr('value', order.Address1);
                                   $form.find('input[name="checkout[shipping_address][address1]"]').attr('value', order.Address1);
                                   $form.find('input[name="checkout[shipping_address][address2]"]').attr('value', order.Address1);
                                   $form.find('input[name="checkout[shipping_address][zip]"]').attr('value', order.Zip);
                                   $form.find('input[name="checkout[shipping_address][phone]"]').attr('value', order.Phone);
                                   $form.find('input[name="checkout[shipping_address][city]"]').attr('value', order.City);
                                   setTimeout(function () {
                                       $form.find('select[name="checkout[shipping_address][country]"]').prop('selected', false);
                                       $form.find('select[name="checkout[shipping_address][country]"]').find('>option[data-code="'+order.Country+'"]').prop('selected', true);
                                       setTimeout(function () {
                                           $form.find('select[name="checkout[shipping_address][country]"]').prop('selected', false);
                                           $form.find('select[name="checkout[shipping_address][province]"]').find('>option[value="'+order.Province+'"]').prop('selected', true);
                                       }, 800);
                                   }, 1600);
                               });
                            }
                       }
                    });
                }
                // else if(shopify && href.indexOf('product') > -1 && href.indexOf('admin/product') < 0){
                //     importifyShopifySitesProdutc(href, false);
                // }
                else if(window.location.href.indexOf('product') > -1 && window.location.href.indexOf('admin/product') < 0){
                    $(document).ready(function() {
                        var dp=$("body").length;
                        if(dp>0){
                                addBtn();
                                addMsgBox();
                                $("body").on("click", "#addBtnCon", function() {
                                   importifySwitchAddButtonLoader();
                                    chrome.runtime.sendMessage({
                                        command : "checkLogin",
                                        },function (result) {

                                            if(!result.login)
                                            {
                                                $("#addBtnCon").remove();
                                                $(".importify-processing-btn").remove();
                                                var name = "";

                                                if(typeof(window.importifyShopifyProductObj) !== "undefined")
                                                {
                                                    name = window.importifyShopifyProductObj.product.title;
                                                }

                                                if(name.length < 1 && $(".product_name").length > 0 ) {

                                                    name = $(".product_name").text().trim();

                                                }
                                                else if(name.length < 1 && $(".product-single__title").length > 0 )
                                                {
                                                    name = $(".product-single__title").text().trim();
                                                }
                                                else if(name.length < 1 && $(".product__title").length > 0 )
                                                {
                                                    name = $(".product__title").text().trim();
                                                }
                                                else  if(name.length < 1)
                                                {  
                                                    name = $(".title").text().trim();
                                                }

                                                var images = [];
                                                var arr2=[];
                                                var pImg = $("div #imgTagWrapperId img").prop("src");

                                                if(typeof(window.importifyShopifyProductObj) !== "undefined")
                                                {
                                                    if(typeof(window.importifyShopifyProductObj.product.images) !== "undefined" && window.importifyShopifyProductObj.product.images.length > 0)
                                                    {
                                                        for (var i = 0; i < window.importifyShopifyProductObj.product.images.length; i++)
                                                        {
                                                            var img =window.importifyShopifyProductObj.product.images[i].src;
                                                            images.push({
                                                                src: img
                                                            });
                                                        }
                                                    }
                                                }

                                                if(images.length < 1 && $(".thumbnails").length>0) {
                                                    $(".thumbnails a").each(function () {
                                                        var img ="https://" + $(this).attr("href").split('?v')[0].split('//')[1];
                                                        images.push({
                                                            src: img
                                                        });
                                                    });
                                                } else if(images.length < 1 && $(".thumbs").length>0) {
                                                    $(".thumbs a").each(function () {
                                                        var img ="https://" + $(this).attr("href").split('?v')[0].split('//')[1];
                                                        images.push({
                                                            src: img
                                                        });
                                                    });
                                                }
                                                else if(images.length < 1 && $(".product_gallery_nav .gallery-cell img").length > 0)
                                                {
                                                    $(".product_gallery_nav .gallery-cell img").each(function () {
                                                        var img ="https://" + $(this).attr("src").split('?v')[0].split('//')[1];
                                                            images.push({
                                                                src: img
                                                            });
                                                    });
                                                }
                                                else if(images.length < 1 && $(".product-single__photos").length > 0)
                                                {
                                                    $(".product-single__photos").each(
                                                        function()
                                                        {
                                                            var img ="https://" + $(this).find("img").attr("src").split('?v')[0].split('//')[1];
                                                            images.push({
                                                                src: img
                                                            });
                                                        }
                                                    );
                                                }
                                                else if(images.length < 1 && $(".product__media").length > 0)
                                                {
                                                    $(".product__media").each(
                                                        function()
                                                        {
                                                            var img ="https://" + $(this).find("img").attr("src").split('?v')[0].split('//')[1];
                                                            images.push({
                                                                src: img
                                                            });
                                                        }
                                                    );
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
                                                    $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
                                                        $("body").append(data);
                                                        init_gui();
                                                        importifyGuiFiledsDisplay(store_platform);
                                                        importifyApplyPlatformStyling(store_platform, true);

                                                        var div ='';
                                                        $.each(images,function(i,v){
                                                            div += '<div style="" class = "'+i+' flexes"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label></div>';
                                                        })
                                                        $('#importify_images').append(div);
                                                        imagesChecked(images, product);
                                                        if(price == 0 && $(".price").length > 0){
                                                            var price = 0;
                                                            var cp =0;
                                                            price = $(".price").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                                                            var myarray = price.split(' ');
                                                            price=myarray[1].replace(",","").trim();
                                                            if(myarray[3])
                                                            {
                                                                cp=myarray[3].trim();
                                                            }
                                                            else
                                                            {
                                                                cp=myarray[1].replace(",","").trim();
                                                            }
                                                        } else price = cp = 0;
                                                        cp = price;
                                                        val1=$('.price-percentage').val()*0.01 *cp;
                                                        $('#priceInputElm').val(val1);
                                                        val2=$('.compare-price').val()*0.01*cp;
                                                        $('#oldPriceInputElm').val(val2);
                                                        if(images.length > 0)
                                                        {
                                                            $("#shadow .mainImg img").attr("src",images[0].src);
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
                                                        gui_shopify(product);
                                                    });
                                                }
                                            }
                                            else
                                            {
                                                $("#addBtnCon").remove();
                                                $(".importify-processing-btn").remove();
                                                addMsgBox();
                                                showMsg("#FF0000",result.message,'unset');
                                            }
                                        }
                                    );
                                });
                        }
                    });
                }
                // REMOVED: Dead code block — condition `1 == 2` is always false
                else if(false && href.indexOf('product') > -1 && href.indexOf('admin/product') < 0){
                    $(document).ready(function() {
                        var dp=$("body").length;
                        if(dp>0 || dp1>0){
                            if ($(".product-title ").length > 0 || $(".title ").length > 0) {
                                addBtn();
                                addMsgBox();
                                $("body").on("click", "#addBtnCon", function() {
                                    importifySwitchAddButtonLoader();
                                    var name ="";
                                    if(typeof(window.importifyShopifyProductObj) !== "undefined")
                                    {
                                        name = window.importifyShopifyProductObj.product.title;
                                    }

                                    if(name.length < 1 &&$(".product-title").length > 0 ) {

                                        name = $(".product-title").text().trim();

                                    }

                                    if(name.length < 1 && $(".product-single__title").length > 0 )
                                    {
                                        name = $(".product-single__title").text().trim();
                                    }
                                    else if(name.length < 1 && $(".product__title").length > 0 )
                                    {
                                        name = $(".product__title").text().trim();
                                    }

                                    if(name.length < 1)
                                    {
                                        name = $(".title").text().trim();
                                    }

                                    var images = [];
                                    var arr2=[];
                                    var pImg = $("div #imgTagWrapperId img").prop("src");

                                    if(typeof(window.importifyShopifyProductObj) !== "undefined")
                                    {
                                        if(typeof(window.importifyShopifyProductObj.product.images) !== "undefined" && window.importifyShopifyProductObj.product.images.length > 0)
                                        {
                                            for (var i = 0; i < window.importifyShopifyProductObj.product.images.length; i++)
                                            {
                                                var img =window.importifyShopifyProductObj.product.images[i].src;
                                                images.push({
                                                    src: img
                                                });
                                            }
                                        }
                                    }

                                    if(images.length < 1 &&$(".thumbnails").length>0) {
                                        $(".thumbnails a").each(function () {
                                            var img ="https://" + $(this).attr("href").split('?v')[0].split('//')[1];
                                            images.push({
                                                src: img
                                            });
                                        });
                                    } else if(images.length < 1 &&$(".thumbs").length>0) {
                                        $(".thumbs a").each(function () {
                                            var img ="https://" + $(this).attr("href").split('?v')[0].split('//')[1];
                                            images.push({
                                                src: img
                                            });
                                        });
                                    }
                                    else if(images.length < 1 &&$(".product-single__photos").length > 0)
                                    {
                                        $(".product-single__photos").each(
                                            function()
                                            {
                                                var img ="https://" + $(this).find("img").attr("src").split('?v')[0].split('//')[1];
                                                images.push({
                                                    src: img
                                                });
                                            }
                                        );
                                    }
                                    else if(images.length < 1 && $(".product__media").length > 0)
                                    {
                                        $(".product__media").each(
                                            function()
                                            {
                                                var img ="https://" + $(this).find("img").attr("src").split('?v')[0].split('//')[1];
                                                images.push({
                                                    src: img
                                                });
                                            }
                                        );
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
                                        $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
                                            $("body").append(data);
                                            init_gui();
                                            importifyApplyPlatformStyling(store_platform, false);

                                            var div ='';
                                            $.each(images,function(i,v){
                                                div += '<div style="" class = "'+i+' flexes"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label></div>';
                                            });
                                            $('#importify_images').append(div);
                                            imagesChecked(images, product);
                                            if(price == 0 && $(".price").length > 0){
                                                var price = 0;
                                                var cp =0;
                                                price = $(".price").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                                                var myarray = price.split(' ');
                                                price=myarray[1].replace(",","").trim();
                                                if(myarray[3])
                                                {
                                                    cp=myarray[3].trim();
                                                }
                                                else
                                                {
                                                    cp=myarray[1].replace(",","").trim();
                                                }
                                            } else price = cp = 0;
                                            cp = price;
                                            val1=$('.price-percentage').val()*0.01 *cp;
                                            $('#priceInputElm').val(val1);
                                            val2=$('.compare-price').val()*0.01*cp;
                                            $('#oldPriceInputElm').val(val2);
                                            if(images.length > 0)
                                            {
                                                $("#shadow .mainImg img").attr("src",images[0].src);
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
                                            gui_shopify(product);
                                        });
                                    }

                                });
                            }
                        }
                    });
                }
            }


},2000);
}
function importifyShopifySitesProdutc(href, reload) {
    if(href.indexOf('?') > -1) {
        href = href.slice(0, href.indexOf('?'));
    }
    $(document).ready(function() {
        var url = href + '.json';
        $.getJSON(url, function(data) {
            var dp=$("body").length;
            if(dp>0 && data.hasOwnProperty('product') && !$.isEmptyObject(data.product)){
                var datas = data.product;
                if ($("title").length) {
                    addMsgBox();
                    if(window.location.href.indexOf('reloadImportify=true') > -1) {
                        var  name = datas.title;
                        var images = Array.from(datas.images);
                        var arr2=[];
                        var pImg = $("div #imgTagWrapperId img").prop("src");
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
                            $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
                                $("body").append(data);
                                init_gui();
                                importifyGuiFiledsDisplay(store_platform);
                                importifyApplyPlatformStyling(store_platform, false);

                                var div ='';
                                $.each(images,function(i,v){
                                    div += '<div style="" class = "'+i+' flexes"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label></div>';
                                });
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
                                gui_shopify(product);
                            });
                        }
                    } else {
                        addBtn();
                        $("body").on("click", "#addBtnCon", function() {
                            if(reload) {
                                window.location.href = window.location.href+'#reloadImportify=true';
                                window.location.reload();
                                $('#addBtnCon').remove();
                                return false;
                            }

                            var  name = datas.title;
                            var images = Array.from(datas.images);
                            var arr2=[];
                            var pImg = $("div #imgTagWrapperId img").prop("src");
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
                                $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
                                    $("body").append(data);
                                    init_gui();
                                    importifyGuiFiledsDisplay(store_platform);
                                    importifyApplyPlatformStyling(store_platform, false);
                                    
                                    var div ='';
                                    $.each(images,function(i,v){
                                        div += '<div style="" class = "'+i+' flexes"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label></div>';
                                    });
                                    $('#importify_images').append(div);
                                    imagesChecked(images, product);
                                    if(images.length > 0)
                                    {
                                        $("#shadow .mainImg img").attr("src",images[0].src);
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
                                    gui_shopify(product);
                                });
                            }

                        });
                    }
                }
            }
        });
    });
}

function gui_shopify(product) {

    //$('#shadow  .imjustmakingsurethisclasswontrepeat input').attr('style', '');
    //$('#shadow  .imjustmakingsurethisclasswontrepeat select').attr('style', '');
    //$('#shadow  .imjustmakingsurethisclasswontrepeat .price-percentage').attr('style', 'display:inline-block');

    var price = 0;
    var cp=0;
    var myarray = [];
    var desc = 0;
    var url = href + '.json';

     if(href.indexOf("?") > -1)
    {
        url = href.slice(href,href.indexOf("?"));
        url = url+".json";
    }

    $.getJSON(url, function(data) {
        var datas = data.product;
        if( datas.variants[0]['compare_at_price'] && datas.variants[0]['compare_at_price'] > 0){

            price = importifyToFloat(datas.variants[0]['compare_at_price']);
        } 
        else
        { 
            price = cp = importifyToFloat(datas.variants[0]['price']);
        }
        cp = price;
        desc = datas.body_html;

        $("#shadow #nameAll").val(product.product.title);
        cp = price;

        $("#shadow #costInShop").val(price);

        addPriceMultipler();

        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

        if (localStorage.pType) {
            $("#shadow #typeIn").val(localStorage.pType).trigger('change');
        }

        if (localStorage.pTag) {
            $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
        }

        if (localStorage.pWeight) {
            $("#shadow #weightIn").val(localStorage.pWeight);
        }
        $('#shadow #sku_global').val(data.product.variants[0].sku);



        product.product.body_html = "";
        var optionsAndImages = getAliOptions(data);
        setTimeout(function () {
            product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
            var map = optionsAndImages.map;
            // Populate split UI via centralized handler
            if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
                ImportifySplitHandler.populate();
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
            var var_price = ''
            var variant_images = optionsAndImages.map;
            $.each(variant_images,function(i,v) {
                variant_images[v.val] = map[i];
            });
            // Register with centralized variant handler
            ImportifyVariantHandler.register(product, optionsAndImages);
            if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
            importifyCheckProductOverride();
            $("body").on("click", "#shadow #addBtnSec", function() {
                if($('#price_switch:checked').length && !$('.include_variant:checked').length){
    addMsgBox()
                showMsg('red', 'Select at-least 1 variant to import');setTimeout(function () {
                        $('#general_block a').remove();
                        $('#general_block span').remove();
                    },100)
                    return  false;

                }
                if(!importRequaridParamsImportify()){
                    return false;
                }
                var price = $("#shadow #priceInputElm").val(); var collection = $("#collect").multipleSelect("getSelects");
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
                localStorage.pWeight = weight;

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
                        if($('#sku_global').val().length){
                            v.sku = $('#sku_global').val()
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
                }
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
                    })
                } else{
                    $.each(product.product.variants,function(i,v){
                        v.price= price
                    })
                }
                if (!single) {
                    var name = $("#shadow #nameAll").val();
                    product.product.title = name; product.product.collection = collection;
                    product.product.body_html = description;
                    product.product.product_type = type;
                    product.product.published = published;
                    product.product.tags = tag;product.product.vendor = $("#shadow #vendorIn").val();
                    product.product.price_markup = price_val;
                    product.product.cp = oldPrice_val;
                    product.product.cent = priceEnd;
                    product.product.sku = sku_code; product.product.weight = weight;

                    $.each(product.product.variants, function(k, v) {
                        v.compare_at_price = oldPrice;
                        v.weight = weight;
                    });
                    addProduct(product, optionsAndImages.map);
                } else {
                    var variants = product.product.variants;
                    singles(variants, description, type, published, tag, weight, optionsAndImages);
                }
            });
        });

    }, 6000);






}



function getShopifySitesOrder(order, variants) {

    var selected_count = 0;
    $.each(variants,function(i,v) {
        var count = 0;
        $(".js-attribute-wrap .key-info-line").each(function() {
            var selected = 0
            if($(this).parent().find(".optionlf-tit").length > 0 && selected == 0){
                var option = {
                    name : $(this).parent().find(".optionlf-tit").eq(count).text().replace(":", "").trim(),
                    values : []
                };

                if( $("#listBuy_1 li img").length>0  && selected === 0) {
                    if(option.name == 'Size' ) {
                        $(this).find("ul li").each(function () {
                            if ($(this).text() != '' && $(this).attr('title').trim()==v) {
                                selected_count++;
                                selected = 1;
                                $(this).click();
                                return false;
                            }
                        })
                    }
                }

                if ($(this).find(".options-list").length > 0 && option.values=='' && selected == 0) {
                    $(this).find(".options-list ul li").each(function(){
                        if ($(this).val()!=='-1'&& $(this).attr('title').trim()==v) {
                            selected = 1;
                            selected_count++;
                            $(this).click();
                            return false;
                        }
                    })
                }
                if ($(this).find("ul li span .word").length > 0 && option.values=='' && selected == 0) {
                    $(this).find("ul li span .word").each(function(){
                        if ($(this).val()!=='-1' && $(this).text().trim()==v) {
                            selected = 1;
                            selected_count++;
                            $(this).click();
                            return false;
                        }
                    })
                }
                if(selected == 0) {
                    $(this).find("ul li img").each(function() {
                        if ($(this).val()!=='-1' && $(this).attr('title').trim()==v) {
                            selected = 1;
                            selected_count++;
                            $(this).click();
                            return false;
                        }
                    });
                }
            }
            count ++;
        });
    });

    if(parseInt(selected_count) === variants.length) {
        window.location.href = window.location.href.split('orderr=')[0];
        $('#buyItNow').click();
    } else {

        //is not Selected dhagate

    }
}

