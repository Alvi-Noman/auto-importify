/*@var href location href*/


$(document).ready(function () 
{
    if(href.indexOf('.shein.') > -1) 
    {
        if(!sheinProductPage(href)) return false;
        
        addBtn();
        addMsgBox();
        $("body").on("click", "#addBtnCon", function() 
        {
            importifySwitchAddButtonLoader();
            var s = document.createElement('script');
            s.src = chrome.runtime.getURL('/libs/js/shein_js_get.js');
            s.onload = function() {
            };
            (document.head || document.documentElement).appendChild(s);
            
           
            chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result.login)
                    {
                        $(this).remove();
                        $('#addBtnCon').hide();
                        $(".importify-processing-btn").remove();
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
                            var main_image_select = "";
                            var productIntroData = getSheinJsonData();
                            var images = getProductImages(productIntroData);
                            importifyGetSheinVideos(productIntroData);
                            
                            if($(".product-intro__size-guide").length > 0)
                            {
                                $(".product-intro__size-guide").click();
                            }

                            $.each(images,function(i,img){
                                if(i == 0)
                                {
                                    div += '<div style="" class = "'+i+' flexes main-image"><img class="'+i+'"src="'+img.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%; display:none;" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label>Click to change the main image</div>';
                                }
                                else
                                {
                                    div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ img.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'" checked="checked" ></label></div>';
                                }
                                main_image_select += "<img class='modal-images-importify main-image-variants' src='"+img.src+"' />";
                            });
                            $('#importify_images').append(div);
                            $('#shadow #select-main-img .modal-body').html(main_image_select);
                            $('#review_check').show();
                            if(images.length > 0)
                            {
                                $("#shadow .mainImg img").attr("src",images[0].src);
                                $("#main_image_path").val(images[0].src);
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
                                                    "svgPath":chrome.runtime.getURL('libs/editor/ui/icons.svg')
                            });

                            if(store_platform != "4")
                            {
                                $("#shadow .video-tab").attr("style","");

                                if(store_plan == "0")
                                {
                                    $('#videos').css('opacity', 0)
                                    $("#shadow .video-tab .video-plan-limitation").attr("style","");
                                    $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                }
                            }



                        });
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
});

function gui_shein(images,productIntroData) 
{
    $('.j-sa-description').click();

    if(images === undefined) {
      images = getProductImages();
    }
    
    var price = getPrice(productIntroData);
    // price = price.replace('..',  '')
    if(typeof(price) == "string")
    {
        price = importifyToFloat(importifyReplaceCurrency(price));
    }

    $("#shadow #costInShop").val(price);
    addPriceMultipler();

    var desc =  getDeskription(productIntroData);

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



    $('#shadow #typeIn').val(getType().trim());
    //supplier
    var supplier = '';
    try {
        if(typeof(productIntroData) !== "undefined" && productIntroData) {
            if(typeof(productIntroData.storeInfo) !== "undefined" && productIntroData.storeInfo && productIntroData.storeInfo.title) {
                supplier = productIntroData.storeInfo.title;
            }
            else if(typeof(productIntroData.productInfo) !== "undefined" && productIntroData.productInfo && typeof(productIntroData.productInfo.storeInfo) !== "undefined" && productIntroData.productInfo.storeInfo && productIntroData.productInfo.storeInfo.title) {
                supplier = productIntroData.productInfo.storeInfo.title;
            }
        }
    } catch(e) {}
    $('#shadow #vendorIn').val(supplier);
    //tag
    if (localStorage.pTag != 'undefined' && localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes") {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }
    //weight
    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    var name = getSheinName(productIntroData);
    $("#shadow #nameAll").val(name);
    //sku
    var sku = getSku(productIntroData);
    var barcode = getBarcode();
    $("#shadow #sku_global").val(sku);
    $("#shadow #barcode_global").val("");
    product = {
        product: {
            title: name,
            images: images,
            variants: [],
            product_type: "",
            tags: "",
            published: false
        }
    };
    {
        $('.blk').show();
        $('.reviews').hide();
        $('input.delete_button').prop("checked", false);
        if(localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes")
        {
            $("#shadow #tagIn").val(importifyGetSheinTags());
        }
        var optionsAndImages =getSheinOptionsAndImages(product,productIntroData)

        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);

        // Apply per-variant prices from sku_list if available
        if(optionsAndImages.priceMap && optionsAndImages.priceMap.length > 0)
        {
            $.each(product.product.variants, function(vi, variant) {
                for(var pi = 0; pi < optionsAndImages.priceMap.length; pi++)
                {
                    var pm = optionsAndImages.priceMap[pi];
                    var allMatch = true;
                    for(var ai = 0; ai < pm.attrs.length; ai++)
                    {
                        var found = false;
                        if(variant.option1 && variant.option1 == pm.attrs[ai]) found = true;
                        if(!found && variant.option2 && variant.option2 == pm.attrs[ai]) found = true;
                        if(!found && variant.option3 && variant.option3 == pm.attrs[ai]) found = true;
                        if(!found) { allMatch = false; break; }
                    }
                    if(allMatch && pm.price > 0)
                    {
                        variant.price = pm.price;
                        // Store the original cost price so it survives overwriting by variant table renderer
                        variant._importifyCostPrice = pm.price;
                        break;
                    }
                }
            });
        }


    }
    // Register with centralized variant handler
    ImportifyVariantHandler.register(product, optionsAndImages);
    if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
    importifyCheckProductOverride();
    $("body").on("click", "#shadow #addBtnSec", function() {
``
        if($('#price_switch:checked').length && !$('.include_variant:checked').length){
            createMenu('unset', 'Select at-least 1 variant to import')
            return  false;

        }
        if(!importRequaridParamsImportify()){
            return false;
        }
        var price = $("#shadow #priceInputElm").val();
        var collection = $("#shadow #collect").multipleSelect("getSelects");
        var oldPrice = $("#shadow #oldPriceInputElm").val();
        var single = $("#shadow #multipleRadio").prop("checked");
        var description = $("#shadow #description").val().replace(/\n/g, "");
        var type = $("#shadow #typeIn").val();
        var tag = $("#shadow #tagIn").val();
        var weight = $("#shadow #weightIn").val();
        var published = $("#shadow #publishedChkBox").val();
        var supplier = $('#shadow #vendorIn').val();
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
                    v.sku= $('input.sku_'+i).val();

                }if($('input.barcode_'+i).val().length>0){
                    v.barcode=$('input.barcode_'+i).val()
                }
            })
        } else{
            $.each(product.product.variants,function(i,v){
                var skuGlobal = $('#shadow #sku_global').val();
                if(skuGlobal.length){
                    v.sku= skuGlobal;
                }

                var barcode_global =  $('#shadow #barcode_global').val();
                if(barcode_global.length){
                    v.barcode= barcode_global;
                }
            })
        }
        /* s */
        if($('#var_price input.include_variant').length) {
            if (!$('input.include_variant').is(':checked')) {
                product.product.options = '';
            } else {
                product.product.variants = $.grep(product.product.variants,function(el,i) {
                    if(!$('#shadow input.include_variant_'+i).is(':checked')) {
                        return false
                    }
                    return true;
                })
            }
        }

        if($('#shadow #price_switch').is(':checked')){
            $.each(product.product.variants,function(i,v){
                var variantPrice = $('#shadow input.variant_price_'+i).val();
                if(variantPrice.length>0){
                    v.price= variantPrice;
                } else{
                    v.price = price;
                }
            })
        } else{
            $.each(product.product.variants,function(i,v){
                // Use per-variant prices from variant table if available (supports cross-color pricing)
                var variantPrice = $('#shadow input.variant_price_'+i).val();
                if(variantPrice && variantPrice.length > 0){
                    v.price = variantPrice;
                } else if(v._importifyCostPrice && v._importifyCostPrice != price) {
                    // Variant has a different cost price (e.g., different color) — apply markup
                    v.price = importifyChangePrice(v._importifyCostPrice);
                } else {
                    v.price = price;
                }
            })
        }
        var sku_code = '';
        $.each(product.product.variants, function(k, v) {
            if(v.sku){
                sku_code = v.sku;
                return false;
            }
        });

        if (!single) {
            var name = $("#shadow #nameAll").val();
            product.product.title = name; product.product.collection = collection;
         //   product.product.images = getCheckedImages();
            product.product.body_html = description;
            product.product.product_type = type;
            product.product.published = published;
            product.product.tags = tag;
            product.product.vendor = $("#shadow #vendorIn").val();
            product.product.sku = sku_code;
            product.product.weight = weight;
            product.product.supplier = supplier;
            product.product.price_markup = price_val;
            product.product.cp = oldPrice_val;
            product.product.cent = priceEnd;
            product.product.main_image = $("#shadow #main_image_path").val();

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

function  sheinProductPage(href) 
{
    if($('.j-schema-product').length){
        return true
    }

    let product_page = false;
    $('head').each(
        function()
        {
            if($(this).text().indexOf('"@type":"Product"') > -1)
            {
                product_page = true;
                return false;
            }
            
            if($(this).text().indexOf("page_name: 'page_goods_detail'") > -1)
            {
                product_page = true;
                return false;
            }
            
        }
    );

    if(product_page)
    {

        return true;
    }

    if(href.indexOf('shein.com/')>-1){
        var productLink = href.split('shein.com/')[1];
    }else if(href.indexOf('shein.in/')>-1){
        var productLink = href.split('shein.in/')[1];
    }else if(href.indexOf('shein.co.uk/')>-1){
        var productLink = href.split('shein.co.uk/')[1];
    }else if(href.indexOf('shein.se/')>-1){
        var productLink = href.split('shein.se/')[1];
    }else if(href.indexOf('shein.com.hk/')>-1){
        var productLink = href.split('shein.com.hk/')[1];
    }else if(href.indexOf('us.shein.com/')>-1){
        var productLink = href.split('us.shein.com/')[1];
    }

    if(productLink.indexOf('.html') === -1) return false;
    if($('.c-goodsdc .goodsd-right h4.name').length) {
        return true;
    }
    if($('.product-intro__head-name').length) {
        return true;
    }
    var meta = $('meta[property="og:type"]');
    if(meta === undefined) return false;
    if(meta.attr('content') != 'product') return false;
    return true;
}

function getSheinName(productIntroData) {
   // Prefer JSON data
   try {
       if(typeof(productIntroData) !== "undefined" && productIntroData) {
           if(typeof(productIntroData.detail) !== "undefined" && productIntroData.detail && productIntroData.detail.goods_name) {
               return productIntroData.detail.goods_name.trim();
           }
           if(typeof(productIntroData.productInfo) !== "undefined" && productIntroData.productInfo && productIntroData.productInfo.goods_name) {
               return productIntroData.productInfo.goods_name.trim();
           }
       }
   } catch(e) {}

   // DOM fallback
   var name = $('h4.name').text();
   if($('h1.name').length){
       name = $('h1.name').text();
   }
   if($('.product-intro__head-name').length){
       name = $('.product-intro__head-name').text();
   }
    if(name !== undefined && name.length) {
        return name.trim();
    }
    return '';
}

function getProductImages(productIntroData) {
    var images = [];
    
    // Shein V3 image retrieve
    if(typeof(productIntroData) !== "undefined" && typeof(productIntroData.productInfo) !== "undefined")
    {
        let tmp_image_list = importifySheinImagesVersion3(productIntroData.productInfo);
        if(tmp_image_list.length > 0)
        {
            images = tmp_image_list;
            setTimeout(function()
            {
                startShineGui(images, productIntroData);
            }, 2000);

            return images;
        }
    }

    if($('.vertical-wrap img').length){
        $('.vertical-wrap img').each(function () {
            var img = $(this).attr('data-src');
            if(img === undefined || !img.length) {
                img = $(this).attr('src');
            }
            var oldImg = img;
            if(img.indexOf('_thumbnail_') > -1) {
                try {
                    data = img.split('_thumbnail_');
                    img = data[0]+'.';
                    data = data[1].split('.');
                    img+=data[1];
                } catch (e) {
                    img = oldImg;
                }
            }else if(img.indexOf('_im')>-1){
                img = img.split('_i')[0]+'.jpg';
            }
            if(img.indexOf('.jpg')>-1){
                images.push({
                    src: img
                });
            }
        });
    }
    
    else if(productIntroData != undefined)
    {
        images.push({
            src: "https:"+productIntroData.goods_imgs.main_image.origin_image
        });
        $.each(productIntroData.goods_imgs.detail_image, function (key, value) {
            images.push({
                src: "https:"+value.origin_image
            });
        });

        // Getting Variant Images

        window.variant_images = [];
        window.variant_count = 0;
        window.processed_variant_count = 0;

        if(productIntroData.relation_color.length > 0)
        {
            for(variant_index in productIntroData.relation_color)
            {
                if(localStorage.getItem("importify_shein_image_fetch") !== null && localStorage.getItem("importify_shein_image_fetch") == "false" )
                {
                    let image_src = productIntroData.relation_color[variant_index].goods_img.replace("405x552", "");
                    window. variant_images.push({
                        src: image_src
                    });
                }
                else
                {
                    $.when(getVariantImages(productIntroData.relation_color[variant_index].goods_id)).done(
                        function(request_data)
                        {
                           $.each(request_data.info.goods.goods_imgs.detail_image, function (key, value) {
                               window. variant_images.push({
                                    src: "https:"+value.origin_image
                                });
                            });

                           if(productIntroData.relation_color[variant_index].goods_id == request_data.info.goods.detail.goods_id)
                            {
                                setTimeout(function()
                                {
                                    startShineGui(images, productIntroData, window.variant_images);
                                }, 2000);
                            }
                        }
                    ).fail(
                    function()
                    {
                    });
                }
            }

            if(localStorage.getItem("importify_shein_image_fetch") !== null && localStorage.getItem("importify_shein_image_fetch") == "false" )
            {

                startShineGui(images, productIntroData, window.variant_images);
            }
        }
        else
        {
            setTimeout(function()
            {
                gui_shein(images,productIntroData);
            }, 2000);
        } 
    }

    if(productIntroData == "undefined")
    {
        setTimeout(function()
            {
                gui_shein(images,productIntroData);
            }, 1000);
    }
    return images;
    // if($('.opt-color').length){
    //     $('.opt-color a').each(function () {
    //         var src = $(this).attr('data-src').replace('_im_100x100', '');
    //         images.push({
    //             src: src
    //         });
    //     })
    // }

    
}

function importifySheinImagesVersion3(productInfo)
{
    var tmp_images = [];

    if($(".main-picture ul.thumbs-picture").length > 0)
    {
        $(".main-picture ul.thumbs-picture li").each(
            function()
            {
                if($(this).find(".crop-image-container").length > 0)
                {
                    let tmp_image_file = $(this).find(".crop-image-container").attr("data-before-crop-src");
                    tmp_image_file = tmp_image_file.replace("_thumbnail_220x293","");

                    tmp_images.push({src:"https:"+tmp_image_file});
                }
            }
        );

        if(tmp_images.length > 0)
        {
            return tmp_images;
        }
    }


    if(typeof(productInfo.goods_id) !== "undefined" && typeof(productInfo.allColorDetailImages) !== "undefined")
    {
        if(typeof(productInfo.allColorDetailImages[productInfo.goods_id]) !== "undefined")
        {
            let tmp_image_list = productInfo.allColorDetailImages[productInfo.goods_id];

            $.each(tmp_image_list,
                function(index,value)
                {
                    let tmp_image_name = "https://"+value.origin_image;
                    tmp_image_name = tmp_image_name.replace("_thumbnail_900x","");

                    tmp_images.push({src:tmp_image_name});
                }
            );
        }
    }

    return tmp_images;
}
function getVariantImages(variant_id)
{
    var variant_url = window.location.origin+"/product-itemv2-"+variant_id+".html?_lang=en";
    return  $.ajax({
        url: variant_url,
        success: function(result){
        }
    });
}

function startShineGui(images, productIntroData, variant_images=[])
{
    var div ='';
    $.each(variant_images,function (key, value) {
        if(images.indexOf(value) > -1)
        {
        }
        else
        {
            images.push(value);
            var i = images.length -1;
            div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ value.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'" checked></label></div>';

        }
    });
    $('#importify_images').append(div);
    
    gui_shein(images,productIntroData);
}

function getPrice(productInfo) 
{
    var price = 0;
    //var span = $('.goodsd-right .price .goodPrice_good .goodPrice .good_spantotal');

    if(typeof(productInfo) !== "undefined" && typeof(productInfo.priceInfo) !== "undefined")
    {
        if(typeof(productInfo.priceInfo.salePrice) !== "undefined")
        {
            price = productInfo.priceInfo.salePrice.amount;
        }
        else if(typeof(productInfo.priceInfo.retailPrice) !== "undefined")
        {
            price = productInfo.priceInfo.retailPrice.amount;
        }

        if(price != 0)
        {
            return price;
        }
    }

    if($(".ProductIntroHeadPrice__head-mainprice").length > 0)
    {
        price = $(".ProductIntroHeadPrice__head-mainprice").find(".original").attr("aria-label");

        return price;
    }

    if($(".price-estimated-percent__container").length > 0)
    {
        price = $(".price-estimated-percent__container").find("span.price-estimated-percent__price").text().trim();

        return price;
    }

    var span = $('.goodsd-right .price > div div:first');
    if(!span.length){
        span = $('.product-intro__head-price span')
    }

    if(span.length < 1)
    {
        span = $(".product-intro__PriceBannerType span.price-estimated-percent__price");
    }

    if(span === undefined || !span.text().length){
        return 0;
    }

    if(span.text().indexOf('$') >-1 ){
        price =  span.text().split('$')[1];
    }else{
        price =  span.text().replace(/[!"€#£CDN$US+%&ABCDEFG฿HIJKLMNOPQRSTUVWXYZ'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim().replace(',', '.');
    }

    price = price.replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    price = price.replace('..','');
    return price
}

function getDeskription(productInfo) 
{
    if(typeof(productInfo) !== "undefined" && typeof(productInfo.productInfo) !== "undefined")
    {
        if(typeof(productInfo.productInfo.productDescriptionInfo) !== "undefined" && typeof(productInfo.productInfo.productDescriptionInfo.productDetails) !== "undefined" && productInfo.productInfo.productDescriptionInfo.productDetails.length > 0)
        {
            var tmp_description = "<p>";
            $.each(productInfo.productInfo.productDescriptionInfo.productDetails,
                function(index,value)
                {
                    tmp_description += "<strong>"+value.attr_name+" : </strong>"+value.attr_value+"<br>";
                }
            );

            tmp_description += "</p>";
            tmp_description += getSizingChart();
            return tmp_description;
        }
    }

    var deskription = $('.goodsd-right .desc-wrap-default');
    if(!deskription.length){
        if($('.product-intro__attr-wrap').length)
        {
            let html = $('.product-intro__attr-wrap').clone();
            html = $(html).html();

            let newHtml = '';
            if($(html).find('.kv-row').length){
                $(html).find('.kv-row').each(function () {
                    if($(this).text().indexOf(':')> -1 ){
                        var itemValue = $(this).text().trim().split(':');
                        itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
                        if(itemValue[1] != ''){
                            newHtml += $(this).html('<li>'+itemValue.join(':').trim()+'</li>').html();
                        }
                    }else{
                        if(newHtml.indexOf($(this).html().trim())<0){
                            newHtml += '<li>'+$(this).html()+'</li>';
                        }
                    }
                });
            }
            else if($(html).find('.product-intro__description-table-item').length){
                $(html).find('.product-intro__description-table-item').each(function () {
                    if($(this).text().indexOf(':')> -1 ){
                        var itemValue = $(this).text().trim().split(':');
                        itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
                        if(itemValue[1] != ''){
                            newHtml += $(this).html('<li>'+itemValue.join(':').trim()+'</li>').html();
                        }
                    }else{
                        if(newHtml.indexOf($(this).html().trim())<0){
                            newHtml += '<li>'+$(this).html()+'</li>';
                        }
                    }
                });
            }
            else{
                $(html).find('div div').each(function () {
                    if($(this).text().indexOf(':')> -1 ){
                        var itemValue = $(this).text().trim().split(':');
                        itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
                        if(itemValue[1] != ''){
                            newHtml += $(this).html('<li>'+itemValue.join(':').trim()+'</li>').html();
                        }
                    }else{
                        if(newHtml.indexOf($(this).html().trim())<0){
                            newHtml += '<li>'+$(this).html()+'</li>';
                        }
                    }
                });
            }
            return  newHtml+getSizingChart();
        }else{
            deskription = $('.product-intro__description-table').clone();
            $(deskription).find(".product-intro__description-table-item").each(
                function()
                {
                    var tmp_html = "<p>"+$(this).find(".key").text()+" "+$(this).find(".val").text()+"</p>";
                    $(tmp_html).insertBefore(this);
                    $(this).remove();
                }
            );
        }

    }
    var desc = deskription.html()+getSizingChart();


    return desc;

}

function getSizingChart()
{
    var output_html = "";

    if($(".product-intro__sizeguide").length > 0)
    {
        $(".product-intro__sizeguide .common-sizetable .common-sizetable__guide .common-sizetable__button-item").each(
            function()
            {
                $(this)[0].click();

                output_html += "<br><p>"+$(".product-intro__sizeguide .common-sizetable__baszGuide").text()+" in "+$(this).attr("data-unit").toLowerCase()+" :";

                var tmp_table_data = $(".product-intro__sizeguide .common-sizetable__table table").clone(false);
                $(tmp_table_data).attr("class","");
                $(tmp_table_data).find("tr").attr("class","");
                output_html += tmp_table_data[0].outerHTML;
                return false;
            }
        );
    }
    else if($(".product-intro__size-guide").length > 0)
    {
        $(".product-intro__size-guide").click();

        if($(".bsc-size-guide__feature").length > 0)
        {
            var tmp_table_data = $(".bsc-size-guide__feature .bsc-common-size-table__content table").clone(false);
            output_html += tmp_table_data[0].outerHTML;
        }
    }

    return output_html;
}

function getType() {
    //var type = $('.container-fluid > .m-productd > .she-breadcrumb li');
    var type = $('.c-breadcrumb > li');
    if(type === undefined) return '';
    var li = type.eq(type.length - 2);
    if(li.find('.bc-dropdown-title')) {
        return li.find('.bc-dropdown-title').text();
    }
    return li.text().trim();
}

function getSku(productInfo) 
{

    if(typeof(productInfo) !== "undefined" && typeof(productInfo.productInfo) !== "undefined")
    {
        if(typeof(productInfo.productInfo.goods_sn) !== "undefined")
        {
            let sku = productInfo.productInfo.goods_sn;
            return sku;
        }
        else
        {
            let sku = productInfo.productInfo.goods_id;
            return sku;
        }
    }

    var sku = '';
    if($('span.sku').length) {
        sku = $('span.sku').text().replace('SKU: ', '').trim();
        return sku;
    }

    if($(".product-intro__head-sku").length > 0)
    {
        sku = $('.product-intro__head-sku').text().replace('SKU: ', '').trim();
        return sku;
    }


    var url = href.split('.html');

    var goodsId = $('input[name="goods_id"]').val();
    if(goodsId !== undefined && goodsId.length)
    return goodsId;
    if(url[0]) {
        url = url[0].split('/');
        url = url[url.length-1];
        url = url.split('p-');

        url = url[url.length-1].split('-');
        if(url.length)
        sku = url[0];
    }
    return sku
}

/**
 * Fetch pricing data for a Shein color variant by its goods_id.
 * Fetches the product page HTML and parses window.gbRawData to extract
 * sku_list prices for that color.
 * @param {string} goodsId - The goods_id to fetch
 * @returns {Array} Array of {size, price} or empty array on failure
 */
function importifyFetchSheinColorPrice(goodsId)
{
    try {
        var xhr = new XMLHttpRequest();
        // Build URL from current location to keep the same domain
        var baseUrl = window.location.origin + window.location.pathname.replace(/p-\d+\.html/, 'p-' + goodsId + '.html');
        xhr.open('GET', baseUrl, false); // synchronous
        xhr.send();
        if(xhr.status !== 200) return [];

        var html = xhr.responseText;
        var marker = 'window.gbRawData = ';
        var startIdx = html.indexOf(marker);
        if(startIdx < 0) return [];

        startIdx += marker.length;
        // Parse the JSON by finding the matching closing brace
        var depth = 0;
        var inStr = false;
        var esc = false;
        var endIdx = -1;
        for(var i = startIdx; i < html.length && i < startIdx + 500000; i++)
        {
            var c = html.charAt(i);
            if(esc) { esc = false; continue; }
            if(c === '\\') { esc = true; continue; }
            if(c === '"') { inStr = !inStr; continue; }
            if(inStr) continue;
            if(c === '{') depth++;
            if(c === '}') { depth--; if(depth === 0) { endIdx = i + 1; break; } }
        }
        if(endIdx < 0) return [];

        var data = JSON.parse(html.slice(startIdx, endIdx));
        var skuList = data.modules && data.modules.saleAttr && data.modules.saleAttr.multiLevelSaleAttribute && data.modules.saleAttr.multiLevelSaleAttribute.sku_list;
        if(!skuList || !skuList.length) {
            // No sku_list — use module-level price
            var modulePrice = data.modules && data.modules.priceInfo && data.modules.priceInfo.salePrice && data.modules.priceInfo.salePrice.amount;
            if(modulePrice) return [{ size: null, price: parseFloat(modulePrice) }];
            return [];
        }

        var result = [];
        for(var s = 0; s < skuList.length; s++)
        {
            var sku = skuList[s];
            if(sku.priceInfo && sku.priceInfo.salePrice && sku.sku_sale_attr && sku.sku_sale_attr.length > 0)
            {
                var sizeNames = [];
                for(var a = 0; a < sku.sku_sale_attr.length; a++) {
                    sizeNames.push(sku.sku_sale_attr[a].attr_value_name);
                }
                result.push({
                    attrs: sizeNames,
                    price: parseFloat(sku.priceInfo.salePrice.amount) || 0
                });
            }
        }
        return result;
    } catch(e) {
        console.error('Importify: fetchSheinColorPrice error', e);
        return [];
    }
}

function getSheinOptionsAndImages(product,productIntroData){
    var importify_options = [];
    var importify_map = [];
    // New Options Version 3
    if(typeof(productIntroData) !== "undefined" && typeof(productIntroData.saleAttr) !== "undefined")
    {
        if(typeof(productIntroData.saleAttr.mainSaleAttribute) !== "undefined")
        {
            var option = {
                        name : productIntroData.saleAttr.mainSaleAttribute.info[0].attr_name,
                        values : []
                    };
            $.each(productIntroData.saleAttr.mainSaleAttribute.info,
                function(index,value)
                {
                    option.values.push(value.attr_value);

                    if(typeof(value.goods_color_image) !== "undefined")
                    {
                         var obj = {
                            val : value.attr_value,
                            img : 'https:'+value.goods_image.replace("_thumbnail_405x552","")
                        };
                        importify_map.push(obj);
                    }
                }
            );

            if(option.values.length > 0)
            {
                importify_options.push(option);
            }
        }

        if(typeof(productIntroData.saleAttr.multiLevelSaleAttribute) !== "undefined" && typeof(productIntroData.saleAttr.multiLevelSaleAttribute.skc_sale_attr) !== "undefined" && productIntroData.saleAttr.multiLevelSaleAttribute.skc_sale_attr.length > 0)
        {
            $.each(productIntroData.saleAttr.multiLevelSaleAttribute.skc_sale_attr,
                function(index_attr, value_attr)
                {
                    let tmp_option = {
                        name : value_attr.attr_name,
                        values : []
                    };

                    if(typeof(value_attr.attr_value_list) !== "undefined" && value_attr.attr_value_list.length > 0)
                    {
                        $.each(value_attr.attr_value_list,
                            function(index_attr_val, value_attr_val)
                            {
                                tmp_option.values.push(value_attr_val.attr_value_name);
                            }
                        );

                        if(tmp_option.values.length > 0)
                        {
                            importify_options.push(tmp_option);
                        }
                    }
                }
            );
        }
        else if(typeof(productIntroData.saleAttr.sizeInfo) !== "undefined" && typeof(productIntroData.saleAttr.sizeInfo.sizeInfo) !== "undefined" && productIntroData.saleAttr.sizeInfo.sizeInfo.length > 0 && typeof(productIntroData.saleAttr.sizeInfo.sizeInfo[0].attr_name) !== "undefined")
        {
            var option = {
                        name : productIntroData.saleAttr.sizeInfo.sizeInfo[0].attr_name,
                        values : []
                    };
            $.each(productIntroData.saleAttr.sizeInfo.sizeInfo,
                function(index,value)
                {
                    option.values.push(value.attr_value_name);
                }
            );

            if(option.values.length > 0)
            {
                importify_options.push(option);
            }
        }

        if(importify_options.length > 0)
        {
            // Build per-variant price map from sku_list
            var skuPriceMap = [];
            try {
                // Determine current color name and goods_id for cross-color pricing
                var currentColorName = null;
                var currentGoodsId = null;
                var hasMultipleColors = false;
                var colorInfoList = [];

                if(productIntroData.saleAttr.mainSaleAttribute && productIntroData.saleAttr.mainSaleAttribute.info && productIntroData.saleAttr.mainSaleAttribute.info.length > 1)
                {
                    hasMultipleColors = true;
                    currentGoodsId = productIntroData.saleAttr.multiLevelSaleAttribute && productIntroData.saleAttr.multiLevelSaleAttribute.goods_id;
                    $.each(productIntroData.saleAttr.mainSaleAttribute.info, function(ci, colorInfo) {
                        colorInfoList.push({ name: colorInfo.attr_value, goods_id: colorInfo.goods_id });
                        if(colorInfo.goods_id == currentGoodsId) {
                            currentColorName = colorInfo.attr_value;
                        }
                    });
                }

                // Build price map for current color's SKUs (with color name if multi-color)
                if(productIntroData.saleAttr.multiLevelSaleAttribute && productIntroData.saleAttr.multiLevelSaleAttribute.sku_list && productIntroData.saleAttr.multiLevelSaleAttribute.sku_list.length > 0)
                {
                    $.each(productIntroData.saleAttr.multiLevelSaleAttribute.sku_list, function(idx, skuItem) {
                        if(skuItem.priceInfo && skuItem.priceInfo.salePrice && skuItem.sku_sale_attr && skuItem.sku_sale_attr.length > 0)
                        {
                            var attrValues = [];
                            // Include color name first if this is a multi-color product
                            if(hasMultipleColors && currentColorName) {
                                attrValues.push(currentColorName);
                            }
                            $.each(skuItem.sku_sale_attr, function(ai, av) {
                                attrValues.push(av.attr_value_name);
                            });
                            skuPriceMap.push({
                                attrs: attrValues,
                                price: parseFloat(skuItem.priceInfo.salePrice.amount) || 0
                            });
                        }
                    });
                }

                // Fetch other colors' prices if multi-color product
                if(hasMultipleColors && colorInfoList.length > 1)
                {
                    $.each(colorInfoList, function(ci, colorInfo) {
                        if(colorInfo.goods_id == currentGoodsId) return; // skip current color

                        var otherPrices = importifyFetchSheinColorPrice(colorInfo.goods_id);
                        if(otherPrices.length > 0)
                        {
                            $.each(otherPrices, function(pi, priceItem) {
                                var attrValues = [colorInfo.name];
                                if(priceItem.attrs) {
                                    attrValues = attrValues.concat(priceItem.attrs);
                                }
                                skuPriceMap.push({
                                    attrs: attrValues,
                                    price: priceItem.price
                                });
                            });
                        }
                    });
                }
            } catch(e) { console.error('Importify: skuPriceMap build error', e); }

            return {
                options : importify_options,
                map : importify_map,
                priceMap : skuPriceMap
            };
        }
    }


    if($('.c-opt').length)
    {
        $('.c-opt').each(function () {
            if($(this).find('.opt-color').length) {
                var option = {
                    name : 'color',
                    values : []
                };
                var i = 1;
                $(this).find('.opt-color').each(function () {
                    var sku = $(this).find('a').attr('sku');
                    setTimeout(function () {
                        $('a[sku='+ sku+']')[0].click();
                        var color = $('.desc-accordion .key:contains(Color)').first().closest('.kv-row').find('.val');
                        if(!color.length){
                            color = $('.desc-accordion .key:contains(Couleur)').first().closest('.kv-row').find('.val')
                            if(!color.length){
                                color = $('.kv-row').first().find('.val')
                            }
                        }
                        var obj = {
                            val : color.text().trim(),
                            img : $('.j-lazy-dpr-img.j-change-main_image').first().attr('data-src')
                        };
                        importify_map.push(obj);
                        option.values.push(color.text().trim());
                    },300)
                })
                importify_options.push(option)
            }else if($(this).find('label').length){
                if($(this).find('label')[0].hasAttribute('size')){
                    var option = {
                        name : 'size',
                        values : []
                    };
                    $(this).find('label').each(function () {
                        option.values.push($(this).attr('size'))
                    })
                    importify_options.push(option)
                }

            }

        })

        if(importify_options.length > 0)
        {
            return {
                options : importify_options,
                map : importify_map
            };
        }

    }
    
    if(!importify_options.length)
    {
        if(productIntroData != undefined)
        {
            // Getting product size type
            var size_type = false;
            
            if($(".product-intro__size").length > 0)
            {
                let tmp_size_text = $(".product-intro__size .common-local-size__country").text().trim();

                if(tmp_size_text.indexOf(" ") > -1)
                {
                    tmp_size_text = tmp_size_text.split(" ");
                    size_type = tmp_size_text[0];
                }
            }

            if(typeof(productIntroData.attrSizeList) != undefined && typeof(productIntroData.attrSizeList.attrSize) != undefined && productIntroData.attrSizeList.attrSize.length > 0){
                    var option = {
                        name : 'size',
                        values : []
                    };
                    $.each(productIntroData.attrSizeList.attrSize ,function (key,value) {
                        if(value){
                            if(value.attr_value.length > 0)
                            {
                                option.values.push(value.attr_value);
                            }
                        }
                    });
                if(option.values.length > 0)
                {
                    importify_options.push(option);
                }
            }
            else if(typeof(productIntroData.attrSizeList) !== "undefined" && typeof(productIntroData.attrSizeList.sale_attr_list) !== "undefined" )
            {
                if(typeof(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id]) !== "undefined" && typeof(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr) !== "undefined" && productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr.length > 0)
                {
                    for (var i = 0; i < productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr.length; i++) 
                    {
                        if(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_name.toLowerCase() == "size")
                        {
                            var option = {
                                name : 'size',
                                values : []
                            };

                            for (var j = 0; j < productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list.length; j++) 
                            {
                                if(size_type)
                                {
                                    if(typeof(productIntroData.multiLocalSize) !== "undefined" && typeof(productIntroData.multiLocalSize.size_rule_list) !== "undefined" && typeof(productIntroData.multiLocalSize.size_rule_list[size_type]) !== "undefined")
                                    {

                                        for (var size_index = 0; size_index < productIntroData.multiLocalSize.size_rule_list[size_type].length; size_index++) 
                                        {
                                           if(productIntroData.multiLocalSize.size_rule_list[size_type][size_index].name == productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name)
                                            {   
                                                option.values.push(productIntroData.multiLocalSize.size_rule_list[size_type][size_index].correspond);
                                            }
                                        }
                                    }
                                    else
                                    {
                                        option.values.push(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name);
                                    }
                                }
                                else
                                {
                                    option.values.push(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name);
                                }
                            }
                        }

                        if(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_name.toLowerCase() == "尺寸")
                        {
                            var option = {
                                name : '尺寸',
                                values : []
                            };

                            for (var j = 0; j < productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list.length; j++) 
                            {
                                option.values.push(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name);
                            }
                        }

                        if(typeof(option) == "undefined" && productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list.length > 0)                            
                        {
                            var option = {
                                name : productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_name,
                                values : []
                            };

                            for (var j = 0; j < productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list.length; j++) 
                            {
                                if(size_type)
                                {
                                    if(typeof(productIntroData.multiLocalSize) !== "undefined" && typeof(productIntroData.multiLocalSize.size_rule_list) !== "undefined" && typeof(productIntroData.multiLocalSize.size_rule_list[size_type]) !== "undefined")
                                    {

                                        for (var size_index = 0; size_index < productIntroData.multiLocalSize.size_rule_list[size_type].length; size_index++) 
                                        {
                                           if(productIntroData.multiLocalSize.size_rule_list[size_type][size_index].name == productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name)
                                            {   
                                                option.values.push(productIntroData.multiLocalSize.size_rule_list[size_type][size_index].correspond);
                                            }
                                        }
                                    }
                                    else
                                    {
                                        option.values.push(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name);
                                    }
                                }
                                else
                                {
                                    option.values.push(productIntroData.attrSizeList.sale_attr_list[productIntroData.detail.goods_id].skc_sale_attr[i].attr_value_list[j].attr_value_name);
                                }
                            }
                        }
                    }
                }

                if(typeof(option) != "undefined" && option.values.length > 0)
                {
                    importify_options.push(option);
                }

            }
            else if(typeof(productIntroData.sizeInfoDes) != undefined && typeof(productIntroData.sizeInfoDes.sizeInfo) != undefined && productIntroData.sizeInfoDes.sizeInfo.length > 0){
                var option = {
                    name : 'size',
                    values : []
                };
                $.each(productIntroData.sizeInfoDes.sizeInfo ,function (key,value) {
                    if(value && typeof(value.attr_value_name) !== "undefined")
                    {
                        if(value.attr_value_name.length > 0)
                        {
                            option.values.push(value.attr_value_name);
                        }
                    }
                })
                 if(option.values.length > 0)
                {
                    importify_options.push(option);
                }
            }
            else if(typeof(productIntroData.sizeInfoDes) !== "undefined" && typeof(productIntroData.sizeInfoDes.multiPartInfo) !== "undefined" && productIntroData.sizeInfoDes.multiPartInfo.length > 0)
            {
                if(typeof(productIntroData.sizeInfoDes.multiPartInfo[0]) !== "undefined" && typeof(productIntroData.sizeInfoDes.multiPartInfo[0].multiPartSizeInfo) !== "undefined" && productIntroData.sizeInfoDes.multiPartInfo[0].multiPartSizeInfo.length > 0)
                {
                    var option = {
                        name : 'size',
                        values : []
                    };
                    $.each(productIntroData.sizeInfoDes.multiPartInfo[0].multiPartSizeInfo ,function (key,value) {
                        if(value)
                        {
                            if(value.attr_value_name.length > 0)
                            {
                                option.values.push(value.attr_value_name);
                            }
                        }
                    })
                     if(option.values.length > 0)
                    {
                        importify_options.push(option);
                    }
                }
            }
            

            if(productIntroData.relation_color.length > 0){
                var option = {
                    name : 'color',
                    values : []
                };
                $.each(productIntroData.relation_color, function (key, value) {
                    if(value.productDetails.length > 0)
                    {
                        for(var i=0;i<value.productDetails.length; i++)
                        {
                            if( value.productDetails[i].attr_name_en == "Color" || value.productDetails[i].attr_name_en.toLowerCase().indexOf("color") > -1 )
                            {
                                let option_value = value.productDetails[i].attr_value;
                                if(option.values.includes(option_value))
                                {
                                    option_value = option.name+" "+option.values.length;
                                }

                                option.values.push(option_value);


                                var obj = {
                                    val : option_value,
                                    img : 'https:'+value.original_img
                                };
                                importify_map.push(obj);
                            }
                        }
                    }

                })
                if(productIntroData.detail.productDetails.length > 0){

                    for(var i=0;i<productIntroData.detail.productDetails.length; i++)
                    {
                        if( productIntroData.detail.productDetails[i].attr_name_en == "Color" || productIntroData.detail.productDetails[i].attr_name_en.toLowerCase().indexOf("color") > -1 )
                        {
                            let option_value = productIntroData.detail.productDetails[i].attr_value;
                            if(option.values.includes(option_value))
                            {
                                option_value = option.name+" "+option.values.length;
                            }
                                
                            option.values.push(option_value)
                            var obj = {
                                val : option_value,
                                img :'https:'+productIntroData.detail.original_img
                            };
                        }
                    }

                }
                importify_options.push(option)
                importify_map.push(obj);

            }
        }

        return {
            options : importify_options,
            map : importify_map
        };
    }





return true;

}
function getSheinJsonData()
{
    var productIntroData;

    if(localStorage.getItem("importify_shein_json") !== "undefined")
    {
        let json = JSON.parse(localStorage.getItem("importify_shein_json"));

        if(typeof(json.productIntroData) !== "undefined")
        {
            productIntroData = json.productIntroData;
        }
        else if(typeof(json.modules) !== "undefined")
        {
            productIntroData = json.modules;
        }
    }
    else
    {
        var scriptData = $('script:contains(productIntroData)').text()
        productIntroData = scriptData.split('productIntroData"')
        productIntroData = productIntroData[productIntroData.length-1].trim().split('abt:')[0].trim()
        productIntroData = JSON.parse(productIntroData.substring(0, productIntroData.length - 1))
    }
    return productIntroData;
}

function getSheinOption(product) {
    var options = [];
    var map = [];
    var productOptions = $('.goodsd-right .goodsd-opt > div');
    if(productOptions === undefined || !productOptions.length) {
        return {
            options : options,
            map : map
        };
    }
    for(var optionKey in productOptions) {
        if(isNaN(parseInt(optionKey))) {
            continue;
        }
        var productOption = productOptions.eq(parseInt(optionKey));
        if(productOption.attr('class').indexOf('qty') > -1)
        {
            continue;
        }
        var option = {
            name : productOption.find('span.opt-title').text().trim(),
            values : []
        };
        var labels = productOption.find('.c-opt > label');
        if(labels === undefined || !labels.length) {
            labels = productOption.find('.c-opt > div');
        }
        if(labels === undefined || !labels.length) {
            continue;
        }

        var i = 1;
        for(var labelKey in labels) {
            if(isNaN(parseInt(labelKey))) {
                continue;
            }
            var val = '';
            var img = '';
            var label = labels.eq(parseInt(labelKey));
            var valueCaption = label.find('label').attr('value-caption');
            if(label.find('label').length){
                var size = label.find('label').attr('size');
            }
            size = label.attr('size');
            if(size == '' || size == undefined) {
                size = label.text();
            }

            var a = label.find('a');
            if(valueCaption !== undefined && valueCaption.length){
                val = valueCaption;
            } else if(size !== undefined && size.length){
                val = size;
            }
            if(a !== undefined && a.length) {
                val = i++;
                var backgroundImage = a.css('background-image');
                img = backgroundImage.replace('url("', '').replace('")', '');
                if(img.indexOf('_im_100x100')>-1){
                    img = img.replace('_im_100x100', '_im_600x799');
                }
            }
            var oldImg = img;
            if(img.indexOf('_thumbnail_') > -1) {
                try {
                    var data = img.split('_thumbnail_');
                    img = data[0]+'.';
                    data = data[1].split('.');
                    img+=data[1];
                } catch (e) {
                    img = oldImg;
                }
            }

            if(val != ''){
                var obj = {
                    val: val,
                    img: img
                };
                $.each(product.product.images, function(index) {
                    if (obj.img == this.src) {
                        obj.index = index;
                    }
                });
                map.push(obj);
                option.values.push(val);

            }

        }
        options.push(option);
    }
    return {
        options : options,
        map : map
    };
}

function getBarcode(){
    var url = window.location.href;
    var parseUrl = url.split('p-');
    var barcode = parseUrl[parseUrl.length-1].split('-cat')[0];
    return barcode;



}

function importifyGetSheinTags()
{
    var output = "";

    $("head script[type='application/ld+json']").each(
        function()
        {
            if($(this).text().indexOf('"@type":"BreadcrumbList"') > -1)
            {
                var json_obj = JSON.parse($(this).text());

                if(typeof(json_obj.itemListElement) !== "undefined")
                {
                    for(var i=0; i<json_obj.itemListElement.length-1; i++)
                    {
                        output += json_obj.itemListElement[i].name+","
                    }
                }
                output= output.slice(0, -1);
                return output; 
            }
        }
    );
    return output;
}

function importifyGetSheinVideos(productIntroData)
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

    if(typeof(productIntroData) !== "undefined")
    {
        var tmp_video_image = "";
        var tmp_video_link = "";

        // Old format: productIntroData.goods_imgs.video_url (goodsDetailV3SsrData)
        if(typeof(productIntroData.goods_imgs) !== "undefined" && typeof(productIntroData.goods_imgs.main_image) !== "undefined" && typeof(productIntroData.goods_imgs.video_url) !== "undefined" && productIntroData.goods_imgs.video_url.length > 0)
        {
            tmp_video_image = productIntroData.goods_imgs.main_image.origin_image;
            tmp_video_link = productIntroData.goods_imgs.video_url;
        }
        // New format: productIntroData.productInfo.video_url (gbRawData.modules)
        else if(typeof(productIntroData.productInfo) !== "undefined" && typeof(productIntroData.productInfo.video_url) !== "undefined" && productIntroData.productInfo.video_url.length > 0)
        {
            // Use direct MP4 URL from videoInfo if available, otherwise use the proxy URL
            if(typeof(productIntroData.productInfo.videoInfo) !== "undefined" && typeof(productIntroData.productInfo.videoInfo.videoUrl) !== "undefined" && productIntroData.productInfo.videoInfo.videoUrl.length > 0)
            {
                tmp_video_link = productIntroData.productInfo.videoInfo.videoUrl;
            }
            else
            {
                tmp_video_link = productIntroData.productInfo.video_url;
            }
            // Use goods_img as thumbnail
            if(typeof(productIntroData.productInfo.goods_img) !== "undefined" && productIntroData.productInfo.goods_img.length > 0)
            {
                tmp_video_image = productIntroData.productInfo.goods_img;
                if(tmp_video_image.indexOf("http") < 0) { tmp_video_image = "https:" + tmp_video_image; }
            }
        }

        if(tmp_video_link.length > 0)
        {
            let tmp_video_width = "100%";
            let tmp_video_height = "";

            if(tmp_video_image.length < 1) { tmp_video_image = ""; }

            tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
        }
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);
        setVideoClick();
    }
}