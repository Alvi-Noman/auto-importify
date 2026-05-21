/* www.wayfair.com  */
if (href.indexOf("wayfair") != -1)  {
    $(document).ready(function() {
        var dp = $("body.yui3-skin-sam").length;
        var dp2 = $("#js-pdp-section-product-overview").length;
        var dp3 = $("body").text().indexOf("ProductDetails");
        if(( dp>0 || dp2 > 0 || dp3 > 0) && window.location.href.indexOf('/cat/') == -1) {
            if ($(".ProductDetailInfoBlock-header-title , .js-product-title-name").length  > 0
                || $('.pl-PageTitle-header').length  > 0 || $("#title span#ebooksProductTitle").length  > 0
                || $(".a-spacing-top-extra-large").length  > 0 || $('#olpProductDetails').length >0
                || $('meta[property="og:type"]').attr('content') == 'wayfairus:product' || $("h1[data-rtl-id='listingHeaderNameHeading']").length > 0
            ) {
                addBtn();
                addMsgBox();
                $("body").on("click", "#addBtnCon", function() {
                    importifySwitchAddButtonLoader();
                    chrome.runtime.sendMessage({
                        command : "checkLogin",
                        },function (result) {

                            if(!result.login)
                            {
                                var _data = importifyExtractProductData();
                                var wayifairProductData = getWayfairProductData();
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                var name= getWayfairName(wayifairProductData);
                                var images = getWayfairImages();
                                if(!name) name = _data.title || '';
                                if(!images.length && _data.images && _data.images.length) images = _data.images;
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
                                        var main_image_select = '';
                                        $.each(images,function(i,v) {
                                            div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                                            main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
                                        });
                                        $('#importify_images').append(div);
                                        $('#shadow #select-main-img .modal-body').html(main_image_select);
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
                                        gui_wayfair(product, wayifairProductData);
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

function gui_wayfair(product, data) {
    var _data = importifyExtractProductData();

    var information = $('#information').html();
    $("#shadow #nameAll").val(product.product.title);

    var desc = '';
    if($('.ProductOverviewInformation-content').length >0)
    {
        $('.ProductOverviewInformation-content img').remove();
        desc = $('.ProductOverviewInformation-content').html();
    }

    if(desc == "" && $("div[data-overly='Features_RomanceCopy']").length)
    {
        desc = $("div[data-overly='Features_RomanceCopy']").html();
    }

    // New layout (2025+): Description is inside a div next to the "Description" h2 heading
    if(desc == "")
    {
        $("h2").each(function() {
            if($(this).text().trim() === "Description") {
                var descDiv = $(this).next("div");
                if(descDiv.length > 0) {
                    descDiv.find("img, svg").remove();
                    desc = descDiv.html();
                }
                return false;
            }
        });
    }

    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        localStorage.setItem("importify_default_description",desc);
        var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
        if(custom_desc_data.id != "default_desc")
        {
            desc = replaceCustomDesc(custom_desc_data);
        }
    }
    else
    {
        localStorage.setItem("importify_default_description",desc);
    }
        
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

    if($("#shadow #description").find('img').length){
        $("#shadow #description").find('img').each(function () {
            $(this).remove();
        })
    }
    if($("#shadow #description").find('svg').length){
        $("#shadow #description").find('svg').each(function () {
            $(this).remove();
        })
    }

    /* ____price */
    var price =getWayfairPrice(data);
    if(!price) price = _data.price || 0;
    if(typeof(price) == "string")
    {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    else
    {
        $("#shadow #costInShop").val(price);
    }
    
    addPriceMultipler();

    var sku_span =getWayfairSku(data);
    $('#sku_global').val(sku_span);
    if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);

    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if (localStorage.pVendor) {
        $("#shadow #vendorIn").val(localStorage.pVendor);
    }

    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }

    if($("p.ProductDetailInfoBlock-header-manu a[data-click-location='manufacturer_link']").length > 0)
    {
        $("#shadow #vendorIn").val($("p.ProductDetailInfoBlock-header-manu a[data-click-location='manufacturer_link']").text().trim());
    }

    // New layout (2025+): vendor/brand link near the "By" text
    if(!$("#shadow #vendorIn").val() || $("#shadow #vendorIn").val() === '')
    {
        var vendorFound = false;
        $("h1[data-rtl-id='listingHeaderNameHeading']").parent().find("a").each(function() {
            var href = $(this).attr("href") || '';
            if(href.indexOf('/brand/') > -1) {
                $("#shadow #vendorIn").val($(this).text().trim());
                vendorFound = true;
                return false;
            }
        });
    }

    if(!$('#vendorIn').val() && _data.vendor) $('#vendorIn').val(_data.vendor);

    var show = true;

    var new_images = Array.from(product.product.images);
    var title = product.product.title;
    if(show==true){

        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        var optionsAndImages = getWayfairOptions(product);
        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
        var map = optionsAndImages.map;
        // Populate split UI via centralized handler
        if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
            ImportifySplitHandler.populate();
        }

        /* wayfair-sku */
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
        ImportifyVariantHandler.register(product, optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        importifyCheckProductOverride();
        $("body").on("click", "#shadow #addBtnSec", function() {
            if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset', 'Select at-least 1 variant to import')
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
            var vendor = $("#shadow #vendorIn").val();
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
            var priceEnd = localStorage.getItem('PriceEnding');
            var supplier = 'Store:' + $('.card-supplier .company-name').html();
            localStorage.pType = type;
            localStorage.pTag = tag;
            localStorage.pVendor = vendor;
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
                    if($('#sku_global').val().length>0){
                        v.sku= $('#sku_global').val()
                    }if($('#barcode_global').val().length>0){
                        v.barcode=$('#barcode_global').val()
                    }
                })
            }
            /**/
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
                product.product.vendor = vendor;
                product.product.price_markup = price_val;
                product.product.cp = oldPrice_val;
                product.product.cent = priceEnd;
                product.product.sku = sku_code; product.product.weight = weight;
                product.product.supplier = supplier;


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
    }
}

function getWayfairName(data) {
    var name = '';
    if(data.length && data.hasOwnProperty('name') && !$.isEmptyObject(data.name)) {
        return data.name;
    }else if($("h1[data-rtl-id='listingHeaderNameHeading']").length > 0){
        name = $("h1[data-rtl-id='listingHeaderNameHeading']").text().trim();
    }else if($('.pl-PageTitle-header').length) {
        name = $('.pl-PageTitle-header').text();
    }else if($(" .ProductDetailInfoBlock-header-title , .js-product-title-name").length >0){
        name=$(" .ProductDetailInfoBlock-header-title , .js-product-title-name").text();
    } else if( $('.PageTitle-header').length >0){
        name=$('.PageTitle-header').text();
    }else{
        name = $('meta[property="og:title"]').attr('content');
    }
    return $.trim(name);
}

function getWayfairImages() {
    var images=[];

    // New layout (2025+): main image carousel has all full-res images
    if($("div[data-test-id='pdp-mt-d-mainImageCarousel']").length > 0)
    {
        $("div[data-test-id='pdp-mt-d-mainImageCarousel']").find("img").each(
            function()
            {
                var img_src = $(this).attr("src");
                if(img_src && img_src.indexOf('assets.wfcdn.com') > -1)
                {
                    // Ensure high-res
                    img_src = img_src.replace(/resize-h\d+-w\d+/, "resize-h800-w800").replace(/compr-r\d+/, "compr-r85");
                    images.push({
                        src: img_src
                    });
                }
            }
        );
        if(images.length > 0) return images;
    }

    // Thumbnail fallback: pdp-mt-thumbnails (may only show partial set)
    if($("div[data-test-id='pdp-mt-thumbnails']").length > 0)
    {
        $("div[data-test-id='pdp-mt-thumbnails']").find("button").each(
            function()
            {
                if($(this).find("img").length > 0)
                {
                    let img_src = $(this).find("img").attr("src");
                    img_src = img_src.replace(/resize-h\d+-w\d+/, "resize-h800-w800").replace(/compr-r\d+/, "compr-r85");
                    images.push({
                        src: img_src
                    });
                }
            }
        );
        if(images.length > 0) return images;
    }

    var carousel = $(".InertiaCarouselComponent-wrapper");

    if(carousel.length) {
        $(".InertiaCarouselComponent-heroThumbnailWrapper > .InertiaCarouselComponent-wrapper ul li  img").each(function () {
            var img = $(this).attr("src").replace('/42','/50');
            images.push({
                src: img
            });
        });
    }

    if($("ul.ProductDetailImageCarousel-carousel").length > 0)
    {
        $("ul.ProductDetailImageCarousel-carousel li").each(
            function()
            {
                if($(this).find("img").length > 0)
                {
                    let img_src = $(this).find("img").attr("src");
                    img_src = img_src.replace("resize-h56-w56","resize-h800-w800").replace("compr-r50","compr-r85");
                    images.push({
                        src: img_src
                    });
                }
            }
        );

        return images;
    }

    if($("#dt-tab").length) {
        $("#dt-tab ul li img").each(function () {
            var img = $(this).prop("src").replace('.60x60','');
            images.push({
                src: img
            });
        });
    }

    if($('.ProductDetailImageCarouselV2-thumbnailItem').length){
        $('.ProductDetailImageCarouselV2-thumbnailItem').each(function () {
            var img = $(this).find('img').attr('src');
            img = img.replace('resize-h60-w60%', 'resize-h800%')
            images.push({
                src: img
            });
        })
    }

    if($('.ProductDetailImageCarouselVariantB-carousel .ProductDetailImageCarouselVariantB-carouselItem').length){
        $('.ProductDetailImageCarouselVariantB-carousel .ProductDetailImageCarouselVariantB-carouselItem').each(function () {
            if($(this).find('img').length){
                images.push({
                    src: $(this).find('img').attr('src')
                });
            }
        })
    }

    if(images.length < 1 && $(".ProductDetailImageCarousel .ProductDetailImageCarousel-top").length > 0)
    {
        $(".ProductDetailImageCarousel .ProductDetailImageCarousel-top .ProductDetailImageCarousel-carouselItem").each(
            function()
            {
                if($(this).find('img').length){
                    images.push({
                        src: $(this).find('img').attr('src')
                    });
                }
            }
        )
    }
    return images;
}


function getWayfairProductData() {
    var data = [];
    $('head').find('script[type="application/ld+json"]').each (function () {
        data = $(this).html();
        if(data.indexOf('"@type":"Product"') > -1) {
            return false;
        }
    });
    if(!$.isEmptyObject(data)) {
        data = JSON.parse(data);
    }
    return data
}
function getWayfairPrice(data) {
    var price = 0;
    if(typeof(data)!== "undefined" && typeof(data.offers) !== "undefined") 
    {
        if(typeof(data.offers.price) !== "undefined")
        {
            price = data.offers.price;

            return price;
        }
    }

    if(price == 0 && $("span[data-name-id='PriceDisplay']").length > 0)
    {
        price = importifyReplaceCurrency($("span[data-name-id='PriceDisplay']").first().text().trim());

        return importifyToFloat(price);
    }

    if($('.ProductPricing-amount.ProductPricing-amount--sale').first().length) {
        price = $('.ProductPricing-amount.ProductPricing-amount--sale').first().text().replace('$','');
    }

    if(isNaN(price) || price === undefined || !price.length ) {
        var newPrice = $('.ProductPricing').find('section .ProductPricing-amount');
        if(newPrice !== undefined && newPrice.length) {
            newPrice = newPrice.text();
            if (newPrice.length) {
                price = newPrice.replace("$", "");
            }
        }
    }
    if(isNaN(price) || price === undefined || !price.length ) {
        if( $('.BasePriceBlock.BasePriceBlock--highlight').length){
        price =    $('.BasePriceBlock.BasePriceBlock--highlight').text();
        price = price.replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        }
    }

    if(isNaN(price) || price === undefined || !price.length ) {
        if( $('.StandardPriceBlock .BasePriceBlock').length){
        price =    $('.StandardPriceBlock .BasePriceBlock').text();
        price = price.replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        }
    }
    return parseFloat(price);
}

function getWayfairSku(data) {
    var sku = '';
    if(data.length && data.hasOwnProperty('sku') && !$.isEmptyObject(data.sku)) {
        sku = data.sku;
    }else if($('input[name="sku"]').length > 0){ 
        sku = $('input[name="sku"]').val();
    }else if($('.ProductDetailBreadcrumbs-item--product').length) {
        sku =  $('.ProductDetailBreadcrumbs-item--product').text().replace('SKU:','').trim();
    } else if($('.Breadcrumbs-item').length) {
        sku =  $('.Breadcrumbs-item').text().replace('SKU:','').trim();
    }

    return sku;
}

function getWayfairOptions() {
    var map = [];
    var options = [];

    $('script').each(function () {
        if($(this).html().indexOf('"standardOptions"')> -1) {
            var data = $(this).html()
            data = data.slice(data.indexOf('"standardOptions"'));
            $key = 0;
            if(data.indexOf('"customOption":') > -1) {
                $key = data.indexOf('"customOption":');
            }else if(data.indexOf('"exceptions":') > -1) {
                $key = data.indexOf('"exceptions":');
            }
            if($key) {
                data = data.slice('"standardOptions"'.length+1, $key-1);
            } else {
                data = [];
            }

            if(data.length) {
                data = JSON.parse(data);
                if(!$.isEmptyObject(data)) {
                    $.each(data, function (i, item) {
                        if(!$.isEmptyObject(item.category_name)) {
                            var option = {
                                name: item.category_name,
                                values: []
                            };
                            if(!$.isEmptyObject(item.options)) {
                                $.each(item.options, function (j, optionItem) {
                                    option.values.push(optionItem.name);
                                    if(optionItem.hasOwnProperty('thumbnail') && !$.isEmptyObject(optionItem.thumbnail)) {
                                        var imgData =  optionItem.thumbnail;
                                        imgData = imgData.split('/resize');
                                        imgData[1] = imgData[1].slice(imgData[1].indexOf('/'));
                                        var src = imgData[0]+'/resize-h800%5Ecompr-r85'+imgData[1];

                                        var obj = {
                                            val: optionItem.name,
                                            img:src
                                        };
                                        map.push(obj);
                                    }
                                });
                            }
                            options.push(option);
                        }
                    });
                }
            }
            return false;
        }
    });

    // New Version Of Options
    if($("div[data-overly='Externals_ChoicesContainer']").length > 0)
    {
        $("div[data-overly='Externals_ChoicesContainer'] div[data-overly='Features_Choices']").children().first().children().first().children().each(
            function()
            {
                var option = {
                    name: $(this).find("p[data-hb-id='Text']").first().text().trim().replace(":",""),
                    values: []
                };

                if($(this).children().eq(1).find("button").length > 0)
                {
                    $(this).children().eq(1).find("button").each(
                        function()
                        {
                            if($(this).find("img").length > 0)
                            {
                                let value_name = $(this).find("img").attr("alt").replace("selected","");
                                option.values.push(value_name);

                                let image_src = $(this).find("img").attr("src").replace("resize-h49-w49","resize-h800-w800").replace("compr-r50","compr-r85");

                                var obj = {
                                    val: value_name,
                                    img:image_src
                                };
                                map.push(obj);

                            }
                            else if($(this).find("p").length > 0)
                            {
                                let value_name = $(this).find("p").attr("aria-label").replace("selected","");
                                option.values.push(value_name);
                            }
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

    // Newest Version Of Options (2025+): data-test-id based selectors
    if(options.length === 0 && $("[data-test-id='pdp-ch-categoryComponent']").length > 0)
    {
        $("[data-test-id='pdp-ch-categoryComponent']").each(
            function()
            {
                // Get option name from the label text (e.g. "Color:", "Size:")
                var optionName = '';
                $(this).find("p, span").each(function() {
                    var text = $(this).text().trim();
                    if(text.match(/^(Color|Size|Style|Material|Finish|Pattern|Shape|Type|Width|Height|Length|Depth|Configuration|Quantity|Pack Size):/i))
                    {
                        optionName = text.replace(":","").replace(/:.*/,"").trim();
                        return false;
                    }
                });

                if(!optionName) return true; // continue to next

                var option = {
                    name: optionName,
                    values: []
                };

                $(this).find("[data-test-id='pdp-ch-selectableComponent']").each(
                    function()
                    {
                        if($(this).find("img").length > 0)
                        {
                            let value_name = $(this).find("img").attr("alt").replace(/\s*selected\s*/i,"").trim();
                            option.values.push(value_name);

                            let image_src = $(this).find("img").attr("src");
                            image_src = image_src.replace(/resize-h\d+-w\d+/, "resize-h800-w800").replace(/compr-r\d+/, "compr-r85");

                            var obj = {
                                val: value_name,
                                img: image_src
                            };
                            map.push(obj);
                        }
                        else
                        {
                            // Text-only options (e.g. size chips)
                            var valueEl = $(this).find("p[aria-label], span[aria-label]");
                            if(valueEl.length > 0)
                            {
                                let value_name = valueEl.attr("aria-label").replace(/\s*selected\s*/i,"").trim();
                                option.values.push(value_name);
                            }
                            else
                            {
                                // Fallback: use button text
                                let value_name = $(this).text().trim().replace(/\s*selected\s*/i,"").trim();
                                if(value_name) option.values.push(value_name);
                            }
                        }
                    }
                );

                if(option.values.length > 0)
                {
                    options.push(option);
                }
            }
        );
    }

    return {
        options: options,
        map: map
    }
}