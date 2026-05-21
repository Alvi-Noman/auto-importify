/**
 * Created by User on 4/14/2018.
 */
if (href.indexOf("costco") != -1) 
{
    var login_result;
    var url = href.split('.');
    var ka = url[url.length-2];

    var dp=$("body #product-page").length;

    // costco.co.uk
    if(!dp) {
        dp = $("body .page_container ").length;
    }
    if(!dp) {
        dp = $("body .product-page-container").length;
    }

    if(!dp)
    {
        dp = $("body").html().indexOf("ProductSchema");
    }

    if(dp>0){
        var body_element = $("body")[0];
        var config_body = {childList: true, subtree: true, attributes: true};
        var current_object = this;

        var body_callback = function(mutationsList, observer)
        {
            // console.log(mutationsList);

            for (var i = 0; i < mutationsList.length; i++) 
            {
                // For Page load
                if(typeof(mutationsList[i].target) !== "undefined" && mutationsList[i].target.id == "product-details-summary")
                {
                    observer_body.disconnect();
                    setTimeout(
                        function()
                        {
                            initCostco();
                            // Re-observe for image modal and SPA navigation
                            observer_body.observe(body_element, config_body);
                        },
                        1500
                    );
                    i = mutationsList.length+1;
                }

                // For Image Modal
                if(i < mutationsList.length && typeof(mutationsList[i].target) !== "undefined" && typeof(mutationsList[i].target.className) === "string" && mutationsList[i].target.className.indexOf("MuiDialog-container") > -1 && mutationsList[i].type == "attributes" && mutationsList[i].attributeName == "style")
                {
                    observer_body.disconnect();
                    startCostcoGui();
                    i = mutationsList.length+1;
                }
            }
        }

        var observer_body = new MutationObserver(body_callback);
        observer_body.observe(body_element, config_body);
    }
}

function initCostco()
{
    var name = getCostcoTitle();
        if (name.length) {
            addBtn();
            addMsgBox();
            $("body").off("click", "#addBtnCon").on("click", "#addBtnCon", function() {
                importifySwitchAddButtonLoader();

                chrome.runtime.sendMessage({
                    command : "checkLogin",
                    },function (result) {
                        if(!result) { importifySwitchAddButtonLoader(); return; }
                        if(!result.login)
                        {
                            login_result = result;
                            $('#addBtnCon').hide();
                            $(".importify-processing-btn").remove();
                            if($('button[data-testid="view-more-images-button"]').length > 0)
                            {
                                observer_body.observe(body_element, config_body);
                                $('button[data-testid="view-more-images-button"]')[0].click();
                            }
                            else
                            {
                                startCostcoGui();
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

function startCostcoGui(asyncImages)
{
    var name = getCostcoTitle();
    var images = asyncImages || getCostcoImages();
    if(images === null) {
        // Async path — getCostcoImagesCallback will continue
        return;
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
        if(!login_result) return;
        var store_platform = login_result.store_platform;
        var store_plan = login_result.plan;
        $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
            $("body").append(data);
            if(window.location.href.indexOf("costco.co.uk") > -1)
            {
                $("#shadow .modal").attr("style","display:none!important;");
            }

            init_gui(store_plan);
            importifyGuiFiledsDisplay(store_platform);
            if(store_platform == "4" || store_platform == "1" || store_platform == "2")
            {
                // Common platform styling
                $("#shadow #cap").hide();
                $("#shadow #cap").parent().css({"justify-content":"left", "padding-left":"0px"});
                $("#shadow #cap").parent().find(".ilblk").css("width", "33.33%");
                $("#shadow #compare-price-rule-row").hide();
                $("#shadow #price-cent").attr("style","padding: 5px 10px;margin-left:9px!important;");
                $("#shadow #price-cent").prev().css("margin-left", "4px");
                $("#shadow #costInShop").parent().css("padding-right", "5px");

                // Platform-specific styling
                if(store_platform == "4")
                {
                    $("#shadow .hide_wix").hide();
                    $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                }
                else if(store_platform == "1")
                {
                    $("#shadow .pricingRulesDiv").attr("style", "justify-content: left; padding-left: 0px;")
                }
                else if(store_platform == "2")
                {
                    $("#shadow .hide_wix").hide();
                    $("#shadow #typeIn").parent().show();
                    $("#shadow .wix_move_left").attr("style","width: 33.33%!important;float: left; padding-right: 0px");
                    $("#shadow #weightIn").parent().attr("style","width: 48%!important;float: left; padding-right: 0px")
                }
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
            });
            $('#importify_images').append(div);
            $('#shadow #select-main-img .modal-body').html(main_image_select);
            imagesChecked(images, product);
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
                            "svgPath":chrome.runtime.getURL('libs/editor/ui/icons.svg')});
            gui_costco(product);
        });
    }
}
function getCostcoTitle()
{
    let name = "";

    // Try JSON-LD Product schema first (most reliable)
    try {
        $('script[type="application/ld+json"]').each(function() {
            var data = JSON.parse($(this).text());
            if(data['@type'] === 'Product' && data.name) {
                name = data.name.trim();
                return false;
            }
        });
    } catch(e) {}
    if(name.length) return name;

    // DOM selectors — prioritize actual title over brand
    if($('h1[itemprop="name"]').length > 0) {
        name = $('h1[itemprop="name"]');
    } else if($('h1.product-name').length > 0) {
        name = $('h1.product-name');
    } else if($('div[data-testid="Text_brand-name"]').length > 0) {
        // Fallback: brand name if no dedicated title element
        name = $('div[data-testid="Text_brand-name"]');
    }

    if(name.length) {
        return $.trim(name.text());
    }
    return '';
}

function getCostcoVendor() {
    // Try brand-name element (new Costco)
    if($('div[data-testid="Text_brand-name"]').length > 0) {
        return $('div[data-testid="Text_brand-name"]').text().trim();
    }
    // Try JSON-LD Product schema
    try {
        var vendor = '';
        $('script[type="application/ld+json"]').each(function() {
            var data = JSON.parse($(this).text());
            if(data['@type'] === 'Product' && data.brand) {
                vendor = (typeof data.brand === 'string') ? data.brand : (data.brand.name || '');
                return false;
            }
        });
        if(vendor.length) return vendor;
    } catch(e) {}
    // Legacy selectors
    if($('.product-info .brand-link').length > 0) {
        return $('.product-info .brand-link').text().trim();
    }
    return '';
}

function getCostcoImages() 
{
    var images = [];

    // New costco version
    if($('button[data-testid="view-more-images-button"]').length > 0)
    {
        setTimeout(function() {
            var newImages = getCostcoImagesNew();
            setTimeout(function() {
                $(".MuiDialog-container").find('button[aria-label="Close"]').click();
            }, 1000);
            if(newImages.length > 0)
            {
                getCostcoImagesCallback(newImages);
                return;
            }
            // Fallback to other methods if new images empty
            getCostcoImagesCallback(getCostcoImagesFallback());
        }, 1500);
        return null; // Signal async — caller checks for null
    }
    else if($('div[data-testid="product-hero"]').length > 0)
    {
        $('div[data-testid="product-hero"]').find('button[data-testid="media-container"]').each(
            function()
            {
                let image_src = $(this).find("img").attr("src");
                let src_split = image_src.split("?");

                images.push({src: src_split[0]});
            }
        );

        if(images.length > 0)
        {
            return images;
        }
    }

    return getCostcoImagesFallback();
}

function getCostcoImagesNew()
{
    let images = [];

    if($(".MuiDialog-container").length > 0 && $(".MuiDialog-container").find('div[data-testid="VerticalThumbnail"]').length > 0)
    {
        $(".MuiDialog-container").find('div[data-testid="VerticalThumbnail"]').find('button[data-testid="image-gallery-thumbnail"]').each(
            function()
            {
                let img_src = $(this).find("img").attr("src");
                let src_split = img_src.split("?");

                images.push({src: src_split[0]});
            }
        );
    }

    return images;
}

function getCostcoImagesFallback() {
    var images = [];
    if($("#theViews a").length) {
        $("#theViews a img").each(function () {
            var img = $(this).prop("src").split('&rec')[0];
            images.push({ src: img });
        });
    } else if($("#productImage").length) {
        $("#productImage").each(function () {
            var img = $(this).prop("src").split('&rec')[0];
            images.push({ src: img });
        });
    } else if($(".product-gallery .gallery-image").length) {
        $(".product-gallery .image-gallery .gallery-image img").each(function () {
            var img = $(this).attr('data-zoom-image');
            if(img === undefined) { img = $(this).attr('data-src'); }
            if(img === undefined) { img = $(this).attr('src'); }
            if(img === undefined) return true; // skip this image
            if(img.length) {
                if(img[0] == '/') { img = 'https://'+window.location.host+img; }
            }
            images.push({ src: img });
        });
    } else if($(".primary-image").length > 0) {
        $(".primary-image").find(".item").each(function () {
            if($(this).find(".zoomed-image img").length > 0) {
                var img = $(this).find(".zoomed-image img").first().prop("src");
                images.push({ src: img });
            }
        });
    } else if($("#imageViewer").length > 0) {
        $("#imageViewer .slick-list .slick-slide").each(function () {
            if($(this).find("img").length > 0) {
                var img = $(this).find("img").first().prop("src");
                if(img.indexOf("?") > -1) {
                    img = img.split("?")[0];
                    images.push({ src: img });
                }
            }
        });
    }
    return images;
}

function getCostcoImagesCallback(images) {
    startCostcoGui(images);
}

function getCostcoPrice() {
    var price = 0;

    if($('span[data-testid="Text_single-price-whole-value"]').length > 0)
    {
        price = $('span[data-testid="Text_single-price-whole-value"]').parent().text().trim();
    }
    // if($('.merchandisingText').length){
    //     var prcieData  =  $('.merchandisingText').text();
    //     prcieData = prcieData.split('savings')[0]
    //     price = prcieData.split('$')
    //     price = price[price.length-1].replace(',', '').trim()
    // }
    if(!price || price == undefined){
        if($('meta[property="product:price:amount"]').length) {
            price = $('meta[property="product:price:amount"]').attr('content');
        }else if( $('.your-price .value').length) {
            price = $('.your-price .value').text();
        } else if ($('.product-price-amount').length) {
            price = $('.product-price-amount').text();
            price = price.replace('$', '').replace('£', '');
        }
    }

    if(price == 0 || price.length < 1)
    {
        price = $("span[automation-id='productPriceOutput']").text().trim();
    }


   return price.replace(/[^0-9.]/g, '');
}

function getCostcoDescription() {
    var desc = '';

    // New Costco: full Product Details accordion (Features, Content, Sizing, Care Instructions)
    if($('div[data-testid="Accordion_product_details"]').length > 0)
    {
        var cleanHtml = '';
        $('div[data-testid="Accordion_product_details"]').find("ul").each(function() {
            var items = '';
            $(this).find("li").each(function() {
                items += '<li>' + $(this).text().trim() + '</li>';
            });
            if(items.length > 0) {
                cleanHtml += '<ul>' + items + '</ul>';
            }
        });
        if(cleanHtml.length > 0) {
            return cleanHtml;
        }
    }

    // Fallback: brief features-list summary
    if($('div[data-testid="features-list"]').length > 0)
    {
        var featureItems = '';
        $('div[data-testid="features-list"]').find("li").each(function() {
            featureItems += '<li>' + $(this).text().trim() + '</li>';
        });
        if(featureItems.length > 0) {
            return '<ul>' + featureItems + '</ul>';
        }
    }
    if($(".features-container").length) {
        var featuresClone = $(".features-container").clone();
        featuresClone.find("a").remove();
        desc = featuresClone.html();
    }
    else if($("#bookDesc_iframe").length>0) {
        desc = $('#bookDesc_iframe').contents().find('#iframeContent').html();
    }
    else if ($('.product-details-content-wrapper').length){
        var detailsClone = $('.product-details-content-wrapper').clone();
        detailsClone.find('#CategoryBanner').remove();
        desc = detailsClone.html();
    } else if($("#productDescription").length){
        var descClone = $("#productDescription").clone();
        descClone.find('script').remove();
        desc = descClone.html().replace('P.when("ReplacementPartsBulletLoader").execute(function(module){ module.initializeDPX(); })','').replace($('#replacementPartsFitmentBullet').text(),'').trim();
    } else if($("table.product-delivery-refund").length){
        desc = $("table.product-delivery-refund").html();
    }
    return desc;
}

function getCostcoSku() {
    var globalSku = '';

    // Try JSON-LD Product schema first (most reliable)
    try {
        $('script[type="application/ld+json"]').each(function() {
            var data = JSON.parse($(this).text());
            if(data['@type'] === 'Product' && data.sku) {
                globalSku = data.sku.toString();
                return false;
            }
        });
    } catch(e) {}

    // Try legacy DOM selector
    if(!globalSku.length && $('#product-page .scProdId').length && $('#product-page .scProdId').attr('sc.prodId') !== undefined) {
        globalSku = $('#product-page .scProdId').attr('sc.prodId');
    }

    // Try numeric product ID from URL (e.g. /p/-/product-name/4000378144)
    if(!globalSku.length) {
        var urlMatch = href.match(/\/(\d{5,})(?:\?|$)/);
        if(urlMatch) {
            globalSku = urlMatch[1];
        }
    }

    if(!globalSku.length && $('meta[property="og:url"]').length) {
        var ogUrl = $('meta[property="og:url"]').attr('content');
        var ogParts = ogUrl.split('/');
        globalSku = ogParts[ogParts.length-1];
    }

    if(globalSku === undefined || !globalSku.length) {
        globalSku = '';
    }
    if(globalSku.length && globalSku.indexOf('.product') > -1) {
        globalSku = globalSku.slice(globalSku.indexOf('.product')+'.product'.length);
        globalSku = globalSku.replace(/\./g, '').replace('html', '');
    }
    return globalSku;
}

function getCostcoOptions() {
    var map = [];
    var options = [];

    if($('div[data-testid="variants-accordion-textVariant"]').length > 0)
    {
        $('div[data-testid="variants-accordion-textVariant"]').find("fieldset").each(
            function()
            {
                var option = {name: "", values: []};
                let clone_title = $(this).find('h2[data-testid="Text_variants-accordion-textVariant-attribute-label"]').clone();
                $(clone_title).find("span").remove();
                option.name = $(clone_title).text().trim().replace(":","").trim();

                $(this).find("button").each(
                    function()
                    {
                        option.values.push($(this).attr("aria-label"));
                    }
                );

                options.push(option);
            }
        );


    }
    else if($('div[data-testid="variants-accordion-colorSwatch"]').length > 0)
    {
        $('div[data-testid="variants-accordion-colorSwatch"]').find("fieldset").each(
            function()
            {
                var option = {name: "", values: []};
                let clone_title = $(this).find('h2').clone();
                $(clone_title).find("span").remove();
                option.name = $(clone_title).text().trim().replace(":","").trim();

                $(this).find("button").each(
                    function()
                    {
                        option.values.push($(this).attr("aria-label"));
                    }
                );

                options.push(option);
            }
        );
    }
    else
    {

        $('.product-variants-options > .variant-section').each(function () {
            var option = {
                name : 'variant',
                values : []
            };
            
            $(this).find('select > option').each(function () {
                if(!$(this).is(':disabled')) {
                   option.values.push($.trim($(this).text()));
                }
            });

            $(this).find("ul.variant-list li").each(
                function()
                {
                    if($(this).find("a").length > 0)
                    {
                        let variant_name = $(this).find("a").first().attr("name").split("/");
                        let last_element = variant_name.splice(-1);
                        let element_value = last_element[0];

                        if(last_element[0].indexOf("_") > -1)
                        {
                            element_value = last_element[0].split("_").splice(-1)[0];
                        }

                        option.values.push(element_value);
                    }
                }
            );

            options.push(option);
        });

        $("sip-variant-selector sip-variant-options").each(
            function()
            {
                var option = {
                    name : 'variant',
                    values : []
                };

                $(this).find("select > option").each(
                    function()
                    {
                        if($(this).attr("value") == "none")
                        {
                            option.name = $(this).text().replace("Select","").trim();
                        }
                        else
                        {
                            option.values.push($(this).text().trim());
                        }
                    }
                );

                options.push(option);
            }
        );
    }

    return {
        options: options,
        map: map
    };
}
function gui_costco(product)
{
    var _data = importifyExtractProductData();

    var price = getCostcoPrice();
    if(!price) price = _data.price || 0;
    if(price.toString().length) {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    addPriceMultipler();
    $("#shadow #nameAll").val(product.product.title);
    if(!$('#shadow #nameAll').val() && _data.title) $('#shadow #nameAll').val(_data.title);
    var desc = getCostcoDescription();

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
    
    var info = desc;
    localStorage.setItem('dsc',desc);
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    if (localStorage.dsc) {
        $("#shadow #description").val(desc);
    }

    //sku
    $('#sku_global').val(getCostcoSku());
    if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);

    //vendor
    var vendor = getCostcoVendor();
    if(vendor) { $('#shadow #vendorIn').val(vendor); }
    else if(!$('#shadow #vendorIn').val() && _data.vendor) { $('#shadow #vendorIn').val(_data.vendor); }

    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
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
    
    var info_const = info;
    var show = true;
    var new_images = Array.from(product.product.images);
    var const_price = price;
    var title = product.product.title;;
    if(show == true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        var optionsAndImages = getAliOptions(product);
        if($.isEmptyObject(optionsAndImages.options)) {
            optionsAndImages = getCostcoOptions();
        }
        product.product.body_html = "";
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
        var var_price = '';
        var variant_images = optionsAndImages.map;
        $.each(variant_images,function(i,v) {
            variant_images[v.val] = map[i];
        });
        // Register with centralized variant handler
        ImportifyVariantHandler.register(product, optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        importifyCheckProductOverride();
        $("body").off("click", "#shadow #addBtnSec").on("click", "#shadow #addBtnSec", function() {
            if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset', 'Select at-least 1 variant to import')
                return  false;

            }
            if(!importRequaridParamsImportify()){
                return false;
            }
            var price = $("#shadow #priceInputElm").val(); var collection = $("#collect").multipleSelect("getSelects");
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
            var oldPrice = $("#shadow #oldPriceInputElm").val();
            var single = $("#shadow #multipleRadio").prop("checked");
            var description = $("#shadow #description").val().replace(/\n/g, "");
            var type = $("#shadow #typeIn").val();
            var tag = $("#shadow #tagIn").val();
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();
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
                    if($('#sku_global').val().length>0){
                        v.sku= $('#sku_global').val()
                    }if($('#barcode_global').val().length>0){
                        v.barcode=$('#barcode_global').val()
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

            /* s */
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
}