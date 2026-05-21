window.importifyEtsyVariantList = [];
window.importifyEtsyLocale = "";
window.importifyEtsyPageId = "";
window.importifyEtsyLogin;
if (href.indexOf("etsy") != -1) {
    if($(this).find("label").text().replace(":", "").trim()=='Offer Type'){
        option.name = $(this).find(".selection").text().replace(":", "").trim()
    }
    $.urlParam = function (name) {
        var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
        if(results)
            return results[1] || 0;
        return false;
    };
    if(href.indexOf('orderId=') >-1)
    {
        var orderId = $.urlParam('orderId');
        chrome.runtime.sendMessage({
            command : "getOrder",
            link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
        },function (resultOrder) {
            var order = JSON.parse(resultOrder);
            var variants = order.title ? order.title.split(' / ') : [];
            if(localStorage.getItem("importifyVariantsSet"))
            {
                importifyBuyEstyCartProduct();
            }
            else
            {
                selectedEtsyOrder(order, variants);
            }
        })
    }else if(href.indexOf("orderr=") != -1){
        var y = href.split('#');
        var x = y[y.length -1].split('&')[0].replace('#',"").split(' / ');
        var order = JSON.parse(href.split('orderr=')[1]);
        selectedEtsyOrder(order, x);
    }
    if(href.indexOf('cart/?show_cart=')!=-1)
    {
        setTimeout(
            function()
            {
                $('.enter-checkout-form button[type="submit"]').click();
            },1500
        );
    }
    if(href.indexOf('/cart/')!= -1 && href.indexOf('/review/shipping')!= -1){
        $(document).ready(function () {
            localStorage.removeItem("importifyVariantsSet");
            addOrder();
            setTimeout(function () {
                $('#addOrder').click();
            },1000)
            $('#addOrder').click(function(){
                importifyEtsyAddOrder();
            });
        })
    }
    else {
        var url = href.split('/');
        var ka = url[url.length-2];
        $(document).ready(function() {

            $('ul li[aria-controls="listing-content-reviews"]').click()
            var dp=$("body.content-wrap").length;
            var dp1 =$("body .content-wrap").length;
            var dp2 =$("body #content").length;

            if(dp>0 || dp1>0 || dp2>0) {
                var hasProductMeta = false;
                var productMeta = $('meta[property="og:type"]');
                if(productMeta.length) {
                    if(productMeta.attr('content') == 'product') {
                        hasProductMeta = true;
                    }
                }

                if (hasProductMeta || $("#listing-page-cart-inner > h1 > span").length || $('.override-listing-title').length ||  $(".listing-title").length || $("#title span#ebooksProductTitle").length || $(".a-spacing-top-extra-large").length || $('#olpProductDetails').length>0 || $(".listing-page-content #listing-page-cart").length > 0) {
                    addBtn();
                    if(href.indexOf('orderId=') <0)
                    {
                        addMsgBox();
                    }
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

                                    window.importifyEtsyLogin = result;

                                    // Check to see if we need to reset options
                                    if(window.location.search.indexOf("variation") > -1)
                                    {
                                        importifyResetEstyVariants();
                                    }
                                    else
                                    {
                                        importifyGetEtsyVariantPrices();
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
}

function startEtsyGui(result)
{
    $("#msg").attr("style","");
                    

    // Title — ld+json first, then DOM fallbacks
    var name = '';
    try {
        var etsyLdScripts = $('script[type="application/ld+json"]');
        etsyLdScripts.each(function() {
            try {
                var ld = JSON.parse($(this).text());
                if (ld && ld['@type'] === 'Product' && ld.name) { name = ld.name.trim(); return false; }
            } catch(e) {}
        });
    } catch(e) {}
    if(!name.length && $("h1").length > 0) {
        name = $("h1").first().text().trim();
    }
    if(!name.length) {
        name = $("h2:visible").text().trim();
    }

    var images = [];
    var arr2=[];
    var pImg = $("div #imgTagWrapperId img").prop("src");

    // images.push({
    //  src : pImg
    // });
    /*$("#altImages li.item img").each(function() {
     var img = $(this).prop("src").replace(",50_.jpg", ".jpg");
     images.push({
     src : img
     });

     });
     /*$.each(images, function (index, value) {
     if(arr2.indexOf(value.src) == -1){
     arr2.push(value.src);
     }
     });*/
    if($(".listing-page__carousel .carousel .carousel-pane").length>0) {
        $(".listing-page__carousel .carousel .carousel-pane img").each(function () {
            var img = $(this).prop("src");
            images.push({
                src: img,
            });
        });
    }else if($("#image-main ul li").length>0) {
        $("#image-main ul li").each(function () {
            var img = $(this).attr("data-full-image-href");
            if(img != undefined){
                images.push({
                    src: img,
                });
            }else{
                images.push({
                    src: $(this).attr("src"),

                });
            }

        });
    } else if($("#imageBlockThumbs").length>0) {
        $("#imageBlockThumbs  img").each(function () {
            var img = $(this).prop("src").split('._')[0] + '.jpg';
            images.push({
                src: img,

            });
        });
    } else $("#ebooksImageBlock  img").each(function () {
        var img = $(this).prop("src").split('._')[0] + '.jpg';
        images.push({
            src: img,

        });
    });

    if(!images.length && $('div[data-component="listing-page-image-carousel"] .carousel-pane').length) {
        $('div[data-component="listing-page-image-carousel"] .carousel-pane img').each(function () {
            var img = $(this).prop("src");
            if($(this).attr("data-src-zoom-image"))
            {
                img = $(this).attr("data-src-zoom-image");
            }
            if(img.length){
                images.push({
                    src: img,
                });
            }

        });
    }

    if (name) {
        product = {
            product : {
                title : name.replace(/[\/]/g,"").trim(),
                images : images,
                variants :[],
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
            var main_image_select = "";
            $.each(images,function(i,v){
                if(i == 0)
                    {
                        div += '<div style="" class = "'+i+' flexes main-image"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%; display:none;" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label>Click to change the main image</div>';
                    }
                    else
                    {
                        div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                    }
                    main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
            })

            try {$('#importify_images').append(div);
                $('#importify_images').append('<div style="width: 100%; margin-top: 20px;"><button id="add-description-images-importify" class="btn importify-button-design">Load extra images</button></div>')
            }catch (e) {

            }
            imagesChecked(images, product);
            $('#shadow #select-main-img .modal-body').html(main_image_select);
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
                getEtsyVideoList();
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
            gui_etsy(product);
        });
    }
}

/** @function etsy order select */
function selectedEtsyOrder(order, variants) {

    var count = 0;
    var link_additional_string = "";
    $.each(variants,function(i,v)
    {
        $("#listing-page-cart #variations select").each(
            function()
            {
                $(this).find("option").each(
                    function()
                    {
                        var tmp_option_text = $(this).text().toLowerCase().trim();
                        if(tmp_option_text.indexOf("(") > -1)
                        {
                            tmp_option_text = tmp_option_text.split("(")[0].trim();
                        }

                        if(tmp_option_text == v.toLowerCase())
                        {
                            var tmp_element = $(this);
                            // $(tmp_element).parent().val($(tmp_element).attr("value"));
                            // var event = new Event("change",{bubbles:true});
                            // event.simulated = true;
                            // $(tmp_element).parent()[0].dispatchEvent(event);
                            // $(tmp_element).parent()[0].dispatchEvent(new Event("blur"));
                            // sleepForEtsy(2000);
                            link_additional_string += "&variation"+$(tmp_element).parent().attr("data-buy-box-select")+"="+$(tmp_element).attr("value");
                            count++;
                        }
                    }
                );
            }
        );
    });
    if(count == variants.length) 
    {
        setOrderAddresStorage(order);
        localStorage.setItem("importifyVariantsSet","true");
        window.location.href = window.location.href+link_additional_string;
    } else {

    }

}

/** @import product etsy */
function gui_etsy(product) {
    // Vendor — ld+json brand first, then DOM fallbacks
    var supplier = '';
    try {
        $('script[type="application/ld+json"]').each(function() {
            try {
                var ld = JSON.parse($(this).text());
                if (ld && ld['@type'] === 'Product' && ld.brand && ld.brand.name) { supplier = ld.brand.name.trim(); return false; }
            } catch(e) {}
        });
    } catch(e) {}
    if(!supplier.length) {
        supplier = $('a[href*="/shop/"]').first().text().trim();
    }
    $('#vendorIn').val(supplier);
    var price = getEtsyPrice();
    
    $('body').on('click', '#shadow #add-description-images-importify', function () {
        $(this).remove();
        $(window).scrollTop(10000, 'slow');
        setTimeout(function(){ addEtsyExtraImages(product.product.images); }, 1500);
    });

    if(!isNaN(price) && price != 0) {
        $("#shadow #costInShop").val(price);
    }
    addPriceMultipler();

    $("#shadow #nameAll").val(product.product.title.replace(/[\/]/g,"").trim());
    if($("#product-description-content-toggle").length > 0)
    {
        var desc = "";

        if($("#product-details-content-toggle").length > 0)
        {
            desc = $("#product-details-content-toggle").find("div").html()+"<p>&nbsp;</p>";
        }

        if($("#product-description-content-toggle").find("#wt-content-toggle-product-details-read-more").length > 0)
        {
            desc += $("#product-description-content-toggle").find("#wt-content-toggle-product-details-read-more").html();
        }
        else
        {
            desc += $("#product-description-content-toggle").find("div[data-id='description-text']").html();
        }
    }
    else if($("#wt-content-toggle-product-details-read-more").length > 0)
    {
        var desc = $("#wt-content-toggle-product-details-read-more").html();

        if($("#wt-content-toggle-product-details-read-more p ").length > 0)
        {
            desc = $("#wt-content-toggle-product-details-read-more p ").first().html();
        }
    }
    else if($(".description").length>0)
    {
        $(".description a ").remove();
        var desc = $(".description").html();

    } else if($('#description-text').length>0){
        $("#description-text a").remove();
        var desc = $("#description-text").html();
    }else if($('#listing-content-details').length>0){
        $("#listing-content-details a").remove();
        var desc = $("#listing-content-details").html();
    }
    else if($('div[data-id="description-text"]').length>0)
    {
        var desc = $('div[data-id="description-text"]').html();

        if($('div[data-id="description-text"]').find("#content-toggle-product-details-read-more").length > 0)
        {
            desc = $('div[data-id="description-text"]').find("#content-toggle-product-details-read-more").html();
        }
    } 
    else {
        $("#description-text > div > div > div > a ").remove();
        var desc = $('#description-text > div > div > div').html();
    }

    if(desc.length > 0 && typeof(desc) !== "string")
    {
        var tmp_html = $(desc).clone();

        $(tmp_html).find("span.etsy-icon").remove();
        $(tmp_html).find("span.wt-icon").remove();
        $(tmp_html).find("button.wt-btn").remove();
        desc = "";
        $(tmp_html).each(
            function()
            {
                if(typeof($(this).html()) !== "undefined")
                {
                    desc += $(this).html();
                }
            }
        );
    }

    if(desc.length > 0 && typeof(desc) == "string")
    {
        let tmp_div = document.createElement("div");
        tmp_div.innerHTML = desc;

        $(tmp_div).find("span.etsy-icon").remove();
        $(tmp_div).find("span.wt-icon").remove();
        $(tmp_div).find("button.wt-btn").remove();
        desc = "";
        $(tmp_div).each(
            function()
            {
                if(typeof($(this).html()) !== "undefined")
                {
                    desc += $(this).html();
                }
            }
        );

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

    localStorage.setItem('dsc',desc);
    var info = desc;

    if (localStorage.pType != undefined && localStorage.pType != "undefined") {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag != undefined && localStorage.pType != "undefined" && localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes") {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if (!product.product.weight && localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }else if(product.product.weight){
        $("#shadow #weightIn").val(product.product.weight);
    }
    var info_const = info;

    var show = true;
    var new_images = Array.from(product.product.images);

    var title = product.product.title.replace(/[\/]/g,"").trim();
    if(show==true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );
        if(localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes")
        {
            $("#shadow #tagIn").val(importifyGetEtsyTags());
        }
        var optionsAndImages = getEtsyOptions();
        if(optionsAndImages.options.length < 1)
        {
            optionsAndImages = getAliOptions(product);
        }
        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
        var map = optionsAndImages.map;
        if(map.length < 1)
        {
            map = getEtsyMap();
            optionsAndImages.map = map;
        }

        if(window.importifyEtsyVariantList.length > 0)
        {
            product.product.variants = importifyEtsyMapProductVariantsPrices(product.product.variants);
        }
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
                })
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
        var url = window.location.href.split('/');
        $('#sku_global').val(url[url.length-2]);
        // Register with centralized variant handler (replaces duplicate #price_switch click binding)
        // Post-build hook applies Etsy per-variant price mapping after table is built
        ImportifyVariantHandler.register(product, optionsAndImages, function(variantList) {
            if (window.importifyEtsyVariantList && window.importifyEtsyVariantList.length > 0) {
                return importifyEtsyMapProductVariantsPrices(variantList);
            }
            return variantList;
        });
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        importifyCheckProductOverride();
        
        $("body").on("click", "#shadow #addBtnSec", function() {
            if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset', 'Select at-least 1 variant to import')
                return  false;

            }
            imagesChecked(product.product.images, product);

            importifyCheckProductOverride();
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
            var supplier = 'Store:' + $('#shop-info .shop-name').html();

            localStorage.pType = type;
            localStorage.pTag = tag;
            localStorage.pWeight = weight;
            localStorage.dsc =$("#shadow #description").val();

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

            if($('#var_price input.include_variant').length) {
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
                    var price_val = $('input.variant_price_'+i).val();
                    if(price_val !== undefined && price_val.length){
                        v.price= price_val;
                    } else{
                        v.price = price;
                    }

                    v.compare_at_price = importifyChangeCompareAtPrice(v.compare_at_price);
                })
            } else if(window.importifyEtsyVariantList.length < 1){
                $.each(product.product.variants,function(i,v){
                    v.price= price
                    v.compare_at_price = oldPrice;
                });
            }
            if (!single) {
                var name = $("#shadow #nameAll").val();
                product.product.title = name.replace(/[\/]/g,"").trim();
                product.product.collection = collection;
                product.product.body_html = description;
                product.product.product_type = type;
                product.product.published = published;
                product.product.tags = tag;product.product.vendor = $("#shadow #vendorIn").val();
                product.product.price_markup = price_val;
                product.product.cp = oldPrice_val;
                product.product.cent = priceEnd;
                product.product.sku = sku_code; product.product.weight = weight;
                product.product.supplier = supplier;
                product.product.main_image = $("#shadow #main_image_path").val();


                $.each(product.product.variants, function(k, v) {
                    //v.compare_at_price = oldPrice;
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

function getEtsyPrice() {
    var cp=0;
    var myarray = [];
    var price = 0;
    
    if($("div[data-buy-box-region='price']").length > 0 && $("div[data-buy-box-region='price'] div[data-selector='price-only']").length > 0)
    {
        price = $("div[data-buy-box-region='price'] div[data-selector='price-only']").find("p").first().text().trim().replace("Price:","").trim();
    }
    
    if(price === 0 )
    {
        // New Version Of Esty Design
        if($("div[data-buy-box-region='price']").length)
        {
            if($("div[data-buy-box-region='price']").find("p").length > 1)
            {
                price = $("div[data-buy-box-region='price']").find("p").first().text().replace("Price:","").trim();
            }
            else
            {
                price = $("div[data-buy-box-region='price']").text().trim();
            }
        }
    }

    if(price == 0 && $('#listing-price meta[itemprop="price"]').length){
        price = $('#listing-price meta[itemprop="price"]').attr('content').trim();
        price =  price.match( /[.,0-9]/g).toString().replace(/,/gi, '');
        myarray = price.split('-');
        price=myarray[0].trim();

    }else if(price == 0 && $("#listing-price").length){
        price = $("#listing-price").text().trim();
    }else if(price == 0 && $('.override-listing-price').length){
        price = $('.override-listing-price').text().trim();
    } else if(price == 0 &&  $('meta[property="product:price:amount"]').length ) {
        price = $('meta[property="product:price:amount"]').attr("content").trim();
    } else if(price == 0 &&  $('meta[property="etsymarketplace:price_value"]').length ){
        price = $('meta[property="etsymarketplace:price_value"]').attr("content");
    }
    price = price.trim();

    if(price !== undefined && price.length) {
        myarray = price.split('-');
        price=myarray[0].trim();
        
        if(typeof(price) == "string")
        {
            price = importifyReplaceCurrency(price);
            price = importifyToFloat(price);
        }

        return parseFloat(price).toFixed(2);
    }
    return 0;
}
function getEtsyOptions()
{
    var output = {};
    output.options = [];
    output.map = [];
    var etsy_currency = importifyGetStoreCurrency();

    var product_data = "";
    $("script").each(
        function()
        {
            if($(this).text().indexOf("window.Etsy") > -1 && $(this).text().indexOf("Etsy.Context=") > -1 && $(this).text().indexOf("Etsy.Context.data=") < 0 && $(this).text().indexOf('"is_mobile":') > 0)
            {
                var start_pos = $(this).text().indexOf("Etsy.Context=")+13;
                var json_string = $(this).text().substring(start_pos, $(this).text().length);
                product_data = json_string.substring(0,json_string.length-1);
                if(json_string.indexOf('\\\"') > -1)
                {
                    product_data = json_string.substring(0,json_string.length); 
                    if(product_data.substr(-1) == ";")
                    {
                       product_data = json_string.substring(0,json_string.length-1);  
                    }
                    product_data = product_data.replaceAll("\"",'"').replaceAll('\\"','\"');
                }
                
            }
            else if($(this).text().indexOf("window.Etsy") > -1 && $(this).text().indexOf("Etsy.Context=") > -1 && $(this).text().indexOf("Etsy.Context.data=") > -1 && $(this).text().indexOf('"is_mobile":') > 0)
            {
                var start_pos = $(this).text().indexOf("Etsy.Context.data : {},")+24;
                var end_pos = $(this).text().indexOf("});",start_pos)+1;
                var json_string = $(this).text().substring(start_pos, end_pos);
                if(json_string.substr(-1) == ";")
                {
                    product_data = json_string.substring(0,json_string.length-1);
                }
                else
                {
                    product_data = json_string;
                }
                if(json_string.indexOf('\\\"') > -1)
                {
                    product_data = json_string.substring(0,json_string.length); 
                    if(product_data.substr(-1) == ";")
                    {
                       product_data = json_string.substring(0,json_string.length-1);  
                    }
                    product_data = product_data.replaceAll("\"",'"').replaceAll('\\"','\"');
                }
            }
        }
    );

    if(product_data.length < 1 && $("#rawContextData").length > 0)
    {
        product_data = $("#rawContextData").text().trim();
    }

    if(product_data.length > 0)
    {
        try {
            product_data = JSON.parse(product_data);
        } catch(e) {
            console.warn('Importify: Could not parse Etsy context data', e.message);
            product_data = {};
        }
        if(typeof(product_data.data)!== "undefined" && typeof(product_data.data.buyBoxAppData)!== "undefined" && typeof(product_data.data.buyBoxAppData.variations)!== "undefined" && typeof(product_data.data.buyBoxAppData.variations.apiResourcePublicUISelects)!== "undefined")
        {
            for(var variation_index in product_data.data.buyBoxAppData.variations.apiResourcePublicUISelects)
            {
                var tmp_option = {
                    name:product_data.data.buyBoxAppData.variations.apiResourcePublicUISelects[variation_index].label,
                    values: []
                };

                for(var option_index in product_data.data.buyBoxAppData.variations.apiResourcePublicUISelects[variation_index].options)
                {
                    tmp_option.values.push(product_data.data.buyBoxAppData.variations.apiResourcePublicUISelects[variation_index].options[option_index].display_value.replaceAll("|","-"));
                }

                output.options.push(tmp_option);
            }
        }
        else
        {
            if($("#variations select.variation-selector").length > 0)
            {
                $("#variations div[data-buy-box-region='variation']").each(
                    function()
                    {
                        var tmp_option = {
                            name:$(this).find(".wt-text-caption").text().trim(),
                            values: []
                        };

                        $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();

                                if(option_text.indexOf("[") > -1)
                                {
                                    option_text = option_text.split("[")[0].trim();
                                }

                                if(option_text.indexOf("("+etsy_currency) > -1)
                                {
                                    option_text = option_text.split("("+etsy_currency)[0].trim();
                                }

                                if(option_text.indexOf(etsy_currency+")") > -1)
                                {
                                    let tmp_option_text = option_text.split("(");
                                    tmp_option_text.pop();

                                    option_text = tmp_option_text.join("(").trim();
                                }

                                tmp_option.values.push(option_text.replaceAll("|","-"));
                            }
                        });

                        output.options.push(tmp_option);
                    }
                );
            }

            if(output.options.length < 1)
            {
                if($("#listing-page-cart div[data-selector='listing-page-variations']").length > 0)
                {
                    $("#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation").each(
                        function()
                        {
                            var tmp_option = {
                                name:$(this).find(".wt-text-caption").text().trim(),
                                values: []
                            };

                            if(tmp_option.name.length < 1)
                            {
                                if($(this).find("label.wt-label").length > 0)
                                {
                                    tmp_option.name = $(this).find("label.wt-label").text().trim();
                                }
                            }

                            $(this).find("select option").each(
                            function()
                            {
                                if($(this).val().length > 0)
                                {
                                    var option_text = $(this).text().trim();

                                    if(option_text.indexOf("[") > -1)
                                    {
                                        option_text = option_text.split("[")[0].trim();
                                    }

                                    if(option_text.indexOf("("+etsy_currency) > -1)
                                    {
                                        option_text = option_text.split("("+etsy_currency)[0].trim();
                                    }

                                    if(option_text.indexOf(etsy_currency+")") > -1)
                                    {
                                        let tmp_option_text = option_text.split("(");
                                        tmp_option_text.pop();

                                        option_text = tmp_option_text.join("(").trim();
                                    }

                                    tmp_option.values.push(option_text.replaceAll("|","-"));
                                }
                            });

                            output.options.push(tmp_option);
                        }
                    );
                }
            }

            if(output.options.length < 1)
            {
                if($("#listing-page-cart .wt-validation").length> 0)
                {
                    $("#listing-page-cart .wt-validation").each(function()
                    {
                        if(!$(this).attr("data-buy-box-region") && $(this).find("select").length >0 )
                        {
                            var tmp_option = {
                                name:$(this).find(".wt-text-caption").text().trim(),
                                values: []
                            };

                            $(this).find("select option").each(
                            function()
                            {
                                if($(this).val().length > 0)
                                {
                                    var option_text = $(this).text().trim();

                                    if(option_text.indexOf("[") > -1)
                                    {
                                        option_text = option_text.split("[")[0].trim();
                                    }

                                    if(option_text.indexOf("("+etsy_currency) > -1)
                                    {
                                        option_text = option_text.split("("+etsy_currency)[0].trim();
                                    }

                                    if(option_text.indexOf(etsy_currency+")") > -1)
                                    {
                                        let tmp_option_text = option_text.split("(");
                                        tmp_option_text.pop();

                                        option_text = tmp_option_text.join("(").trim();
                                    }

                                    tmp_option.values.push(option_text.replaceAll("|","-"));
                                }
                            });

                            output.options.push(tmp_option);
                        }

                    });
                }
            }
        }
    }

    return output;
}
function getEtsyMap()
{
    // Getting New Version Of Map
    var etsy_settings_obj;
    var map = [];

    $("body script").each(
        function()
        {
            if($(this).text().indexOf("Etsy.Context.data=assign") > -1 && $(this).text().indexOf('"is_mobile":') > 0)
            {
                var start_pos = $(this).text().indexOf("Etsy.Context.data=assign");
                start_pos = $(this).text().indexOf('{"',start_pos);
                var end_pos = $(this).text().indexOf("});",start_pos)+1;

                try{
                    etsy_settings_obj = JSON.parse($(this).text().substring(start_pos,end_pos).trim());
                } catch (error) {
                }
            }
        }
    );

    if(typeof(etsy_settings_obj) == "undefined" && $("#rawContextData").length > 0)
    {
        etsy_settings_obj = JSON.parse($("#rawContextData").text().trim());
    }

    if(typeof(etsy_settings_obj) == "object")
    {
        if(typeof(etsy_settings_obj.image_ids_by_listing_variation_ids) !== "undefined")
        {
            $.each(etsy_settings_obj.image_ids_by_listing_variation_ids, 
                function( index, value ) 
                {
                    if($("#listing-page-cart option[value='"+index+"']").length > 0)
                    {
                        let tmp_obj = {};

                        tmp_obj.val = $("#listing-page-cart option[value='"+index+"']").text().trim();

                        if($(".listing-page-image-carousel-component li[data-image-id='"+value+"']").length > 0)
                        {
                            let tmp_image = ""; 
                            if(typeof($(".listing-page-image-carousel-component ul.carousel-pane-list li[data-image-id='"+value+"']").find("img").attr("data-src-zoom-image")) !== "undefined")
                            {
                                tmp_image = $(".listing-page-image-carousel-component ul.carousel-pane-list li[data-image-id='"+value+"']").find("img").attr("data-src-zoom-image");
                            }

                            if(typeof($(".listing-page-image-carousel-component ul.carousel-pane-list li[data-image-id='"+value+"']").find("img").attr("src")) !== "undefined")
                            {
                                tmp_image = $(".listing-page-image-carousel-component ul.carousel-pane-list li[data-image-id='"+value+"']").find("img").attr("src");
                            }

                            tmp_obj.img = tmp_image;

                            map.push(tmp_obj);
                        }
                    }
                    
                }
            );
        }
    }
    if(map.length > 0)
    {
        return map;
    }
    // New Version Map End


    var product_title = $("div [data-component='listing-page-title-component'] h1").text().trim().toLowerCase();
    var alternate_title = $("head title").text().trim().split("|")[0].trim().toLowerCase();
    if(product_title == ''){
        product_title = alternate_title.split('-')[0]
    }


    // Remove unwanted characters
    if(product_title.indexOf("|") > -1)
    {
        var tmp_split = product_title.split("|");

        // for(var i=0; i<tmp_split.length; i++)
        // {
        //     tmp_split[i] = tmp_split[i].trim();
        // }
        product_title = tmp_split.join(" ");
    }

    if($("#variations select.variation-selector").length > 0)
    {
        $("#variations div[data-buy-box-region='variation']").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("color") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }

                                if(option_text.indexOf("[") > -1)
                                {
                                    option_text = option_text.split("[")[0].trim();
                                }

                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == product_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var obj = {
                                                val : val,
                                                img : img
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );

        if(map.length < 1)
        {
            $("#variations div[data-buy-box-region='variation']").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("style") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }
                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == product_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );
        }
        if(map.length < 1)
        {
            $("#variations div[data-buy-box-region='variation']").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("style") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }
                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == alternate_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );
        }

         if(map.length < 1)
        {
            $("#variations div[data-buy-box-region='variation']").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("color") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }
                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == alternate_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                        else if($(this).attr("alt").toLowerCase() == alternate_title+"  "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );
        }
    }

    if(map.length < 1)
    {
         $("#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation").each(
            function()
            {

                if($(this).text().toLowerCase().indexOf("color") > -1 || $(this).text().toLowerCase().indexOf("colour") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }

                                if(option_text.indexOf("[") > -1)
                                {
                                    option_text = option_text.split("[")[0].trim();
                                }

                                // Checking the images
                                var key = 1
                                $(".carousel-pane-list img").each(
                                    function()
                                    {


                                        if($(this).attr("alt").toLowerCase() == product_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var obj = {
                                                val : val,
                                                img : img
                                            };

                                            map.push(obj);
                                            return true;
                                        }else if($(this).attr("alt").toLowerCase() == product_title.trim() +" image "+key){
                                            key++;
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var obj = {
                                                val : val,
                                                img : img
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );

        if(map.length < 1)
        {
            $("#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("style") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }
                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == product_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );
        }
        if(map.length < 1)
        {
            $("#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("style") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }
                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == alternate_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );
        }

         if(map.length < 1)
        {
            $("#listing-page-cart div[data-selector='listing-page-variations'] .wt-validation").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("color") > -1)
                {
                    $(this).find("select option").each(
                        function()
                        {
                            if($(this).val().length > 0)
                            {
                                var option_text = $(this).text().trim();
                                if(option_text.indexOf("(") > -1)
                                {
                                    option_text = option_text.split("(")[0].trim();
                                }
                                // Checking the images
                                $(".carousel-pane-list img").each(
                                    function()
                                    {
                                        if($(this).attr("alt").toLowerCase() == alternate_title+" "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                        else if($(this).attr("alt").toLowerCase() == alternate_title+"  "+option_text.toLowerCase())
                                        {
                                            var val = option_text.replaceAll("|","-");
                                            var img = $(this).attr('src');
                                            var index = map.length;
                                            if(index< 1)
                                            {
                                                index = 1;
                                            }
                                            var obj = {
                                                val : val,
                                                img : img,
                                                index: index
                                            };

                                            map.push(obj);
                                            return true;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }
            }
        );
        }
    }
    return map;
}

function getEtsyVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

    if($(".listing-page-image-carousel-component ul.carousel-pane-list").length > 0)
    {
        $(".listing-page-image-carousel-component ul.carousel-pane-list li video").each(
            function()
            {
                var item_index = $(this).parent().parent().attr("data-index");
                var tmp_video_image = $(".listing-page-image-carousel-component ul.carousel-pane-list li").first().find("img").attr("src");
                var tmp_video_link = $(this).find("source").attr("src");
                var tmp_video_width = "100%";
                var tmp_video_height = "";

                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
            }
        );
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);
        setVideoClick();
    }
}

function importifyGetEtsyTags()
{
    var output = "";

    $("head script[type='application/ld+json']").each(
        function()
        {
            if($(this).text().indexOf('"@type":"Product"') > -1)
            {
                var json_obj = JSON.parse($(this).text());

                if(typeof(json_obj.category) !== "undefined")
                {
                    output = json_obj.category.replaceAll(" < ",",");
                }

                return output; 
            }
        }
    );
    return output;
}

function importifyBuyEstyCartProduct()
{
    if($("#listing-page-cart form.add-to-cart-form button[type='submit']").length > 0)
    {
       $("#listing-page-cart form.add-to-cart-form button[type='submit']").click();
    }
}

function importifyEtsyAddOrder()
{
    if($(".address_list_shipping_inline ul li").length > 0)
    {
        $(".address_list_shipping_inline ul li").first().find("button.edit_btn").click();

        setTimeout(
            function(){
                if($("#shipping-address-form").length > 0)
                {
                    chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],
                        function(order){
                                if(!order.Province){
                                    order.Province = 'None';
                                }
                                var val = $('#address_edit_shipping_inline select[name="country_id"] option:contains('+getCountryName(order.Country)+')').val();
                                importifyAutofillElement($('#address_edit_shipping_inline select[name="country_id"]')[0],val);
                                importifyAutofillElement($('#address_edit_shipping_inline input[name="name"]:visible')[0],order.First_name + ' ' + order.Last_name);
                                importifyAutofillElement($('#address_edit_shipping_inline input[name="first_line"]')[0],order.Address1);
                                importifyAutofillElement($('#address_edit_shipping_inline input[name="city"]')[0],order.City);
                                importifyAutofillElement($('#address_edit_shipping_inline input[name="zip"]')[0],order.Zip);

                                setTimeout(
                                    function()
                                    {
                                        $("#address_edit_shipping_inline button.address-save-clicked").click();
                                    },
                                    1500
                                );
                        });
                }
            },
            2000
        );
    }
    else
    {
        if($("#shipping-address-form").length > 0)
        {
            chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],
                function(order){
                        if(!order.Province){
                            order.Province = 'None';
                        }
                        var val = $('select[name="country_id"] option:contains('+getCountryName(order.Country)+')').val();
                        importifyAutofillElement($('select[name="country_id"]')[0],val);
                        importifyAutofillElement($('input[name="name"]:visible')[0],order.First_name + ' ' + order.Last_name);
                        importifyAutofillElement($('input[name="first_line"]')[0],order.Address1);
                        importifyAutofillElement($('input[name="city"]')[0],order.City);
                        importifyAutofillElement($('input[name="zip"]')[0],order.Zip);
                });
        }
    }

}



function importifyGetEtsyVariantPrices()
{
    var output = [];

    var variant_price_type = importifyCheckEtsyVariantType();
    var variant_list = impotrifyGetEtsyVariantList();

    if(variant_list.length < 1)
    {
        window.importifyEtsyVariantList = output;
        setTimeout(function(){startEtsyGui(window.importifyEtsyLogin)},1000);
        return;
    }

    // If the product has a fixed price
    if(variant_price_type["fixed_price"] == true && variant_price_type["ajax_price"] == false)
    {
        var etsy_product_price = getEtsyPrice();
        for (var i = 0; i < variant_list[0]["variants"].length; i++) 
        {
            if( typeof(variant_list[1]) !== "undefined")
            {
                for (var j = 0; j < variant_list[1]["variants"].length; j++) 
                {
                    var tmp_variant_data = [];
                    tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name;
                    tmp_variant_data["option_2"] = variant_list[1]["variants"][j].name;
                    tmp_variant_data["price"] = etsy_product_price;

                    output.push(tmp_variant_data);
                }
            }
            else
            {
                var tmp_variant_data = [];
                tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name;
                tmp_variant_data["price"] = etsy_product_price;

                output.push(tmp_variant_data);
            }
        }
        window.importifyEtsyVariantList = output;
        setTimeout(function(){startEtsyGui(window.importifyEtsyLogin)},1000);
        return;
    }

    // If the product has variable price but with no ajax price
    if(variant_price_type["fixed_price"] == false && variant_price_type["ajax_price"] == false)
    {
        var store_currency = importifyGetStoreCurrency();
        var etsy_product_price = getEtsyPrice();
        for (var i = 0; i < variant_list[0]["variants"].length; i++) 
        {
            if( typeof(variant_list[1]) !== "undefined")
            {
                for (var j = 0; j < variant_list[1]["variants"].length; j++) 
                { 
                    var tmp_variant_data = [];
                    tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name;
                    tmp_variant_data["option_2"] = variant_list[1]["variants"][j].name;
                    if(variant_list[1]["variants"][j].original_name.indexOf("("+store_currency) > -1)
                    {
                        tmp_variant_data["price"] = variant_list[1]["variants"][j].original_name.split("("+store_currency)[1].split(")")[0].replace(store_currency,"").trim();
                    }
                    else if(variant_list[1]["variants"][j].original_name.indexOf(store_currency+")") > -1)
                    {

                        let tmp_price_split = variant_list[1]["variants"][j].original_name.split(store_currency+")");
                        tmp_price_split = tmp_price_split[0].split("(");
                        tmp_variant_data["price"] = tmp_price_split[tmp_price_split.length-1].trim();
                    }
                    else
                    {
                        if(variant_list[0]["variants"][i].original_name.indexOf("("+store_currency) > -1)
                        {
                            tmp_variant_data["price"] = variant_list[0]["variants"][i].original_name.split("("+store_currency)[1].split(")")[0].replace(store_currency,"").trim();
                        }
                        else if(variant_list[0]["variants"][i].original_name.indexOf(store_currency+")") > -1)
                        {

                            let tmp_price_split = variant_list[0]["variants"][i].original_name.split(store_currency+")");
                            tmp_price_split = tmp_price_split[0].split("(");
                            tmp_variant_data["price"] = tmp_price_split[tmp_price_split.length-1].trim();
                        }
                        else
                        {
                           tmp_variant_data["price"] = etsy_product_price; 
                        }
                    }

                    if(typeof(tmp_variant_data["price"]) == "string" && tmp_variant_data["price"].indexOf(",") > 0 && tmp_variant_data["price"].indexOf(".") > 0)
                    {
                        if(store_currency == "SEK")
                        {
                            tmp_variant_data["price"] = parseFloat(tmp_variant_data['price'].replaceAll(",","")).toFixed(2);
                        }
                        else
                        {
                            tmp_variant_data["price"] =  importifyToFloat(tmp_variant_data["price"]);
                        }
                    }

                    output.push(tmp_variant_data);
                }
            }
            else
            {
                var tmp_variant_data = [];
                tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name;
                
                if(variant_list[0]["variants"][i].original_name.indexOf("("+store_currency) > -1)
                {
                    tmp_variant_data["price"] = importifyToFloat(variant_list[0]["variants"][i].original_name.split("("+store_currency)[1].split(")")[0].replace(store_currency,"").trim());
                }
                else if(variant_list[0]["variants"][i].original_name.indexOf(store_currency+")") > -1)
                {
                    let tmp_price_split = variant_list[0]["variants"][i].original_name.split(store_currency+")");
                    tmp_price_split = tmp_price_split[0].split("(");
                    tmp_variant_data["price"] = tmp_price_split[tmp_price_split.length-1].trim();
                }

                if(typeof(tmp_variant_data["price"]) == "string" && tmp_variant_data["price"].indexOf(",") > 0 && tmp_variant_data["price"].indexOf(".") > 0)
                {
                    if(store_currency == "SEK")
                    {
                        tmp_variant_data["price"] = parseFloat(tmp_variant_data['price'].replaceAll(",","")).toFixed(2);
                    }
                    else
                    {
                        tmp_variant_data["price"] =  importifyToFloat(tmp_variant_data["price"]);
                    }
                }

                output.push(tmp_variant_data);
            }
        }
        window.importifyEtsyVariantList = output;
        setTimeout(function(){startEtsyGui(window.importifyEtsyLogin)},1000);
        return;
    }

    

    // If the product has variable price with ajax price (both dropdowns show currency symbols)
    if(variant_price_type["fixed_price"] == false && variant_price_type["ajax_price"] == true)
    {
        var store_currency = importifyGetStoreCurrency();
        var etsy_product_price = getEtsyPrice();

        // OPTIMIZATION: Extract prices from first dropdown's inline text instead of
        // clicking through each option with 1.5s delays (which can take 20-30+ seconds).
        // For exact prices like "(THB 2,078.59)" — use directly.
        // For ranges like "(THB 2,338.41 - THB 2,513.80)" — use the lower bound.
        // Only fall back to slow click-through if an option has no price at all.
        var can_use_fast_path = true;
        for (var i = 0; i < variant_list[0]["variants"].length; i++)
        {
            var orig = variant_list[0]["variants"][i].original_name;
            if (orig.indexOf("(" + store_currency) < 0 && orig.indexOf(store_currency + ")") < 0)
            {
                can_use_fast_path = false;
                break;
            }
        }

        // If first dropdown has range prices (e.g. "S (THB 473.04 - THB 784.50)") and there's
        // a second dropdown, prices vary per second-option (e.g. per color) — fast path can't
        // capture those differences, so fall back to the slow click-through method.
        if (can_use_fast_path && typeof(variant_list[1]) !== "undefined")
        {
            for (var i = 0; i < variant_list[0]["variants"].length; i++)
            {
                var orig = variant_list[0]["variants"][i].original_name;
                var price_text = "";
                if (orig.indexOf("(" + store_currency) > -1)
                {
                    price_text = orig.split("(" + store_currency)[1].split(")")[0].replace(store_currency, "").trim();
                }
                else if (orig.indexOf(store_currency + ")") > -1)
                {
                    var tmp_split = orig.split(store_currency + ")")[0].split("(");
                    price_text = tmp_split[tmp_split.length - 1].trim();
                }
                if (price_text.indexOf(" - ") > -1)
                {
                    can_use_fast_path = false;
                    break;
                }
            }
        }

        if (can_use_fast_path)
        {
            // Fast path: extract prices from first dropdown text, assign to all second-option combos
            for (var i = 0; i < variant_list[0]["variants"].length; i++)
            {
                var tmp_price = etsy_product_price;
                var orig = variant_list[0]["variants"][i].original_name;

                if (orig.indexOf("(" + store_currency) > -1)
                {
                    var price_section = orig.split("(" + store_currency)[1].split(")")[0].replace(store_currency, "").trim();
                    // If it's a range like "2,338.41 - THB 2,513.80", take the lower bound
                    if (price_section.indexOf(" - ") > -1)
                    {
                        tmp_price = price_section.split(" - ")[0].trim();
                    }
                    else
                    {
                        tmp_price = price_section;
                    }
                }
                else if (orig.indexOf(store_currency + ")") > -1)
                {
                    var tmp_price_split = orig.split(store_currency + ")");
                    tmp_price_split = tmp_price_split[0].split("(");
                    tmp_price = tmp_price_split[tmp_price_split.length - 1].trim();
                    // If it's a range, take the lower bound
                    if (tmp_price.indexOf(" - ") > -1)
                    {
                        tmp_price = tmp_price.split(" - ")[0].trim();
                    }
                }

                if (typeof(tmp_price) == "string" && tmp_price.indexOf(",") > 0 && tmp_price.indexOf(".") > 0)
                {
                    if (store_currency == "SEK")
                    {
                        tmp_price = parseFloat(tmp_price.replaceAll(",", "")).toFixed(2);
                    }
                    else
                    {
                        tmp_price = importifyToFloat(tmp_price);
                    }
                }

                if (typeof(variant_list[1]) !== "undefined")
                {
                    for (var j = 0; j < variant_list[1]["variants"].length; j++)
                    {
                        var tmp_variant_data = [];
                        tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name.replaceAll("|", "-");
                        tmp_variant_data["option_2"] = variant_list[1]["variants"][j].name.replaceAll("|", "-");
                        tmp_variant_data["price"] = tmp_price;
                        output.push(tmp_variant_data);
                    }
                }
                else
                {
                    var tmp_variant_data = [];
                    tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name.replaceAll("|", "-");
                    tmp_variant_data["price"] = tmp_price;
                    output.push(tmp_variant_data);
                }
            }

            window.importifyEtsyVariantList = output;
            setTimeout(function(){startEtsyGui(window.importifyEtsyLogin)}, 1000);
            return;
        }

        // Slow fallback: click through each first-option and read DOM-updated prices
        for (var i = 0; i < variant_list[0]["variants"].length; i++)
        {
            if( typeof(variant_list[1]) !== "undefined")
            {
                for (var j = 0; j < variant_list[1]["variants"].length; j++)
                {
                    var tmp_variant_data = [];
                    tmp_variant_data["option_1"] = variant_list[0]["variants"][i].name.replaceAll("|","-");
                    tmp_variant_data["option_2"] = variant_list[1]["variants"][j].name.replaceAll("|","-");

                    tmp_variant_data["option_1_id"] = variant_list[0]["variants"][i].id;
                    tmp_variant_data["option_2_id"] = variant_list[1]["variants"][j].id;
                    window.importifyEtsyVariantList.push(tmp_variant_data);
                }
            }
        }

        importifyChangeEtsyVariant(variant_list[0]["variants"][0].id);
    }
}

function importifyCheckEtsyVariantType()
{
    var output = [];
    var store_currency = importifyGetStoreCurrency();
    output["fixed_price"] = true;
    output["ajax_price"] = false;

    var counter = 0;
    if($("#listing-page-cart .wt-select__element").length> 0)
    {
        $("#listing-page-cart .wt-select__element").each(function()
        {

            $(this).find("option").each(
                function()
                {
                    if($(this).text().trim().indexOf("("+store_currency) > -1 || $(this).text().trim().indexOf(store_currency+")") > -1)
                    {
                        output["fixed_price"] = false;
                        counter++;
                        return false;
                    }

                }
            );
            
        }
        );
    }

    if(counter > 1)
    {
        output["ajax_price"] = true;
    }

    return output;
}

function impotrifyGetEtsyVariantList()
{
    var output = [];
    var store_currency = importifyGetStoreCurrency();

    if($("#listing-page-cart .wt-select__element").length> 0)
    {
        $("#listing-page-cart .wt-select__element").each(function()
        {
            if(typeof($(this).attr("id")) !== "undefined" && $(this).attr("id") != "listing-page-quantity-select")
            {
                var tmp_options = [];
                tmp_options["name"] = $(this).parent().parent().find("label.wt-text-caption").text().trim();
                tmp_options["variants"] = [];

                $(this).find("option").each(
                    function()
                    {
                        if($(this).attr("value") !== "")
                        {
                            var tmp_option = [];
                            tmp_option["name"] = $(this).text().trim();
                            tmp_option["original_name"] = $(this).text();
                            tmp_option["id"] = $(this).attr("value");

                            if($(this).text().trim().indexOf("("+store_currency) > -1)
                            {
                                tmp_option["name"] = $(this).text().split("("+store_currency)[0].trim().replaceAll("|","-");
                            }
                            else if($(this).text().trim().indexOf(store_currency+")") > -1)
                            {
                                let tmp_option_name = $(this).text().trim().split("(");
                                tmp_option_name.pop();

                                tmp_option["name"] = tmp_option_name.join("(").trim().replaceAll("|","-");
                            }

                            tmp_options["variants"].push(tmp_option);
                        }
                    }
                );

                output.push(tmp_options);
            }
        });

    }

    return output;
}

function importifyGetStoreCurrency()
{
    var output = "";
    let etsy_settings_obj = false;

    $("body script").each(
        function()
        {
            if($(this).text().indexOf("Etsy.Context.data=assign") > -1 && $(this).text().indexOf('"is_mobile":') > 0)
            {
                var start_pos = $(this).text().indexOf("Etsy.Context.data=assign");
                start_pos = $(this).text().indexOf('{"',start_pos);
                var end_pos = $(this).text().indexOf("});",start_pos)+1;

                etsy_settings_obj = JSON.parse($(this).text().substring(start_pos,end_pos).trim());

                return false;
            }
        }
    );

    if(etsy_settings_obj == false && $("#rawContextData").length > 0)
    {
        etsy_settings_obj = JSON.parse($("#rawContextData").text().trim());
    }


    if(etsy_settings_obj)
    {
        if(typeof(etsy_settings_obj.locale_settings) !== "undefined" && typeof(etsy_settings_obj.locale_settings.currency) !== "undefined" )
        {
            if(typeof(etsy_settings_obj.locale_settings.currency.symbol) !== "undefined" )
            {
                if($("div[data-buy-box-region='price']").text().indexOf(etsy_settings_obj.locale_settings.currency.symbol) > -1)
                {
                    output = etsy_settings_obj.locale_settings.currency.symbol;
                }
            }

            if(typeof(etsy_settings_obj.locale_settings.currency.code) !== "undefined" )
            {
                if($("div[data-buy-box-region='price']").text().indexOf(etsy_settings_obj.locale_settings.currency.code) > -1)
                {
                    output = etsy_settings_obj.locale_settings.currency.code;
                }
            }
        }
    }

    if(output.length > 0)
    {
        return output;
    }
    
    $("head script").each(
        function()
        {
            if($(this).text().indexOf('"@type":"Product"') > -1)
            {
                var json_obj = JSON.parse($(this).text());
                output = json_obj.offers.priceCurrency;
                if(output == "USD")
                {
                    output = "$";
                }
            }
        }
    );

    return output;
}

function importifyChangeEtsyVariant(variant_value)
{
    if($("#listing-page-cart div[data-selector='listing-page-variations']").length > 0)
    {
         var targetNode = $("#listing-page-cart div[data-selector='listing-page-variations']").parent().parent()[0];
    }
    else
    {
        var targetNode = $("#listing-page-cart #variations").parent().parent()[0];
    }

    var config = {childList: true, subtree: true };
    var callback = function(mutationsList, observer)
    {
        setTimeout(function(){importifyMapEtsyVariantPrices()},1500);
        observer.disconnect();
    }
    var observer = new MutationObserver(callback);
    observer.observe(targetNode, config);

    $("#listing-page-cart .wt-select__element").first().val(variant_value);
    var event = new Event("change",{bubbles:true});
    event.simulated = true;

    $("#listing-page-cart .wt-select__element").first()[0].dispatchEvent(event);
    $("#listing-page-cart .wt-select__element").first()[0].dispatchEvent(new Event("blur"));
}

function importifyMapEtsyVariantPrices()
{
    var tmp_first_option_id = $("#listing-page-cart .wt-select__element").first().val();
    var tmp_store_currency = importifyGetStoreCurrency(); 

    $("#listing-page-cart .wt-select__element").eq(1).find("option").each(
        function()
        {
            if($(this).attr("value") !== "")
            {
                for(var i=0; i< window.importifyEtsyVariantList.length; i++)
                {
                    if(window.importifyEtsyVariantList[i].option_1_id == tmp_first_option_id && window.importifyEtsyVariantList[i].option_2_id == $(this).attr("value"))
                    {
                        if($(this).text().indexOf("("+tmp_store_currency) > -1)
                        {
                            window.importifyEtsyVariantList[i].price = importifyToFloat($(this).text().split("("+tmp_store_currency)[1].split(")")[0].replace(tmp_store_currency,"").trim());
                        }
                        else if($(this).text().indexOf(tmp_store_currency+")") > -1)
                        {
                            let tmp_price_split = $(this).text().split(tmp_store_currency+")");
                            tmp_price_split = tmp_price_split[0].split("(");
                            window.importifyEtsyVariantList[i].price = tmp_price_split[tmp_price_split.length-1].trim();
                        }
                        else
                        {
                            window.importifyEtsyVariantList[i].price = getEtsyPrice();
                        }
                    }
                }
            }
        }
    );

    if($("#listing-page-cart .wt-select__element").first().find("option:selected").next().length > 0)
    {
        importifyChangeEtsyVariant($("#listing-page-cart .wt-select__element").first().find("option:selected").next().attr("value"));
    }
    else
    {
        importifyResetEstyVariants()
        setTimeout(function(){startEtsyGui(window.importifyEtsyLogin)},1000);
    }
}

function importifyEtsyMapProductVariantsPrices(etsy_variant_list)
{
    var output = [];
    $.each(etsy_variant_list, function(k, v) 
    {

        for(var i=0; i<window.importifyEtsyVariantList.length; i++)
        {
            var opt1 = window.importifyEtsyVariantList[i].option_1
            if(opt1.indexOf('-') < 0 && v.option1.indexOf('-') > -1){
                opt1 = opt1.replaceAll('|', '-')
            }

            if(opt1 === v.option1)
            {
                if(typeof(window.importifyEtsyVariantList[i].option_2) !== "undefined" && window.importifyEtsyVariantList[i].option_2 === v.option2)
                {
                    var tmp_item = v;
                    if(typeof(window.importifyEtsyVariantList[i].price) == "string")
                    {
                        tmp_item.price = importifyToFloat(window.importifyEtsyVariantList[i].price);
                        tmp_item.compare_at_price = importifyToFloat(window.importifyEtsyVariantList[i].price);
                    }
                    else
                    {
                        tmp_item.price = window.importifyEtsyVariantList[i].price;
                        tmp_item.compare_at_price = window.importifyEtsyVariantList[i].price;
                    }
                    output.push(tmp_item);
                }
                
                if(typeof(window.importifyEtsyVariantList[i].option_2) == "undefined")
                {
                    var tmp_item = v;
                    if(typeof(window.importifyEtsyVariantList[i].price) == "string")
                    {
                        tmp_item.price = importifyToFloat(window.importifyEtsyVariantList[i].price);
                        tmp_item.compare_at_price = importifyToFloat(window.importifyEtsyVariantList[i].price);
                    }
                    else
                    {
                        tmp_item.price = window.importifyEtsyVariantList[i].price;
                        tmp_item.compare_at_price = window.importifyEtsyVariantList[i].price;
                    }
                    
                    output.push(tmp_item);
                }
            }
        }
    }
    );

    return output;
}

function importifyEtsyFilterCombinations(combinations)
{
    output = [];

    for(var i=0; i< combinations.length; i++)
    {
        for(var j=0; j<window.importifyEtsyVariantList.length; j++)
        {
            var etsy_variant_title = window.importifyEtsyVariantList[j].option_1;
            if(etsy_variant_title.indexOf('-') < 0 && combinations[i].indexOf('-') > -1){
                etsy_variant_title = etsy_variant_title.replaceAll('|', '-')
            }
            if(typeof(window.importifyEtsyVariantList[j].option_2) !== "undefined")
            {
                etsy_variant_title += " | "+window.importifyEtsyVariantList[j].option_2;
            }

            if(combinations[i] == etsy_variant_title && typeof(window.importifyEtsyVariantList[j].price) !== "undefined")
            {
                output.push(combinations[i]);
            }
        }
    }
    return output;
}

function importifyResetEstyVariants()
{
    var target_element;

    $("#listing-page-cart .wt-select__element").each(
        function()
        {
            if($(this).val() !== "" && $(this).attr("id").indexOf("quantity") < 0)
            {
                target_element = $(this)[0];
                return false;
            }
        }
    );

    if(typeof(target_element) !== "undefined")
    {
        importifyResetEtsyVariant(target_element);
    }
    else
    {
        importifyGetEtsyVariantPrices();
    }
}

function importifyResetEtsyVariant(target_element)
{
    if($("#listing-page-cart div[data-selector='listing-page-variations']").length > 0)
    {
         var targetNode = $("#listing-page-cart div[data-selector='listing-page-variations']").parent().parent()[0];
    }
    else
    {
        var targetNode = $("#listing-page-cart #variations").parent().parent()[0];
    }
    var config = {childList: true, subtree: true };
    var callback = function(mutationsList, observer)
    {
        if(window.importifyEtsyVariantList.length < 1)
        {
            setTimeout(function(){importifyResetEstyVariants()},1500);
        }

        observer.disconnect();
    }
    var observer = new MutationObserver(callback);
    observer.observe(targetNode, config);

    $(target_element).val("");
    var event = new Event("change",{bubbles:true});
    event.simulated = true;

    $(target_element)[0].dispatchEvent(event);
    $(target_element)[0].dispatchEvent(new Event("blur"));
}