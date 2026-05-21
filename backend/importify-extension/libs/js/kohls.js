if(href.indexOf('kohls') > -1 ) {
    addBtn();
    addMsgBox();
    $("body").on("click", "#addBtnCon", function() {
        importifySwitchAddButtonLoader();
        chrome.runtime.sendMessage({
            command : "checkLogin",
            },function (result) {

                if(!result.login)
                {
                    $('#addBtnCon').hide();
                    $(".importify-processing-btn").remove();
                    // try {
                        var productData = $('head').html();
                        productData = productData.slice(productData.indexOf('productV2JsonData =')+'productV2JsonData ='.length);
                        productData = productData.slice(0, productData.indexOf('</script>'));
                        productData = productData.substring(0, productData.length - 1)
                        productData = JSON.parse(productData);
                        if(!$.isEmptyObject(productData)) {
                            var store_platform = result.store_platform;
                            var store_plan = result.plan;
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
                                var images = getKohlsProductImages(productData);
                                images = images.slice(0,12);
                               var main_image_select = "";
                                $.each(images, function (i, img) {
                                    if(i == 0)
                                    {
                                        div += '<div style="" class = "'+i+' flexes main-image"><img class="'+i+'"src="'+img.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%; display:none;" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label>Click to change the main image</div>';
                                    }
                                    else
                                    {
                                        div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ img.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                                    }
                                    main_image_select += "<img class='modal-images-importify main-image-variants' src='"+img.src+"' />";
                                });
                                $('#importify_images').append(div);
                                $('#shadow #select-main-img .modal-body').html(main_image_select);
                                $('#review_check').show();
                                $('#shadow .row').css('float', 'unset');
                                $('#shadow .gui-variants[for="price_switch"]').closest('.row').css('margin-top', '0');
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
                                
                                gui_kohls(images, productData);
                            });
                        }
                        return false;
                    // } catch (err) {
                    //     // console.log('catch=> ', err.message);
                    // }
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


function getKohlsProductImages(productData) {
    var images = [];
    var pushed = [];

    function addImg(src) {
        if(src && pushed.indexOf(src) === -1) {
            pushed.push(src);
            images.push({ src: src });
        }
    }

    function isPlaceholder(url) {
        if(!url) return true;
        var lower = url.toLowerCase();
        return lower.indexOf('image_coming_soon') !== -1 || lower.indexOf('imagecomingsoon') !== -1;
    }

    // 1. Legacy carousel (old layout)
    if($('.pdp_ver_carousel li a').length){
        $('.pdp_ver_carousel li a').each(function () {
            addImg($(this).attr('rel'));
        });
    }
    // 2. Legacy slider (old layout)
    else if($(".pdp-slider .slides").length > 0)
    {
        $(".pdp-slider .slides .slider-image-box img").each(function() {
            var src = ($(this).attr("src") || '').split("?")[0];
            if(!isPlaceholder(src)) addImg(src);
        });
    }
    // 3. Current Kohl's layout — hero + alt product images
    else if($('.pdp-large-hero-image img').length || $('.pdp-large-alt-images img, .large-alt-image img').length)
    {
        $('.pdp-large-hero-image img').each(function() {
            var src = ($(this).attr('src') || $(this).attr('data-src') || '').split('?')[0];
            if(!isPlaceholder(src)) addImg(src);
        });
        $('.pdp-large-alt-images img, .large-alt-image img').each(function() {
            var src = ($(this).attr('src') || $(this).attr('data-src') || '').split('?')[0];
            if(!isPlaceholder(src)) addImg(src);
        });
    }

    // 4. SKUS images — only non-placeholder, try all images in each SKU
    if(images.length === 0 && productData.hasOwnProperty('SKUS') && !$.isEmptyObject(productData.SKUS)) {
        for(var i in productData.SKUS) {
            var data = productData.SKUS[i];
            if(data.images && data.images.length > 0) {
                for(var imgIdx = 0; imgIdx < data.images.length; imgIdx++) {
                    var src = data.images[imgIdx].url || '';
                    if(src) {
                        src = src.slice(0, src.indexOf('?wid') !== -1 ? src.indexOf('?wid') : src.length);
                        if(!isPlaceholder(src)) {
                            addImg(src);
                            break; // one good image per SKU
                        }
                    }
                }
            }
        }
    }

    // 5. Build from product ID + color names (Kohl's CDN URL pattern)
    if(images.length === 0 && productData.hasOwnProperty('SKUS') && !$.isEmptyObject(productData.SKUS)) {
        var productId = productData.webID || '';
        if(!productId) {
            var urlMatch = window.location.href.match(/prd-(\d+)/);
            if(urlMatch) productId = urlMatch[1];
        }
        if(productId) {
            var addedColors = [];
            for(var j in productData.SKUS) {
                var skuData = productData.SKUS[j];
                if(skuData.color && addedColors.indexOf(skuData.color) === -1) {
                    addedColors.push(skuData.color);
                    var colorSlug = skuData.color.replace(/\s+/g, '_');
                    addImg('https://media.kohlsimg.com/is/image/kohls/' + productId + '_' + colorSlug);
                }
            }
        }
    }

    // 6. OG image fallback
    if(images.length === 0) {
        var ogImg = $('meta[property="og:image"]').attr('content');
        if(ogImg) {
            ogImg = ogImg.split('?')[0];
            if(!isPlaceholder(ogImg)) addImg(ogImg);
        }
    }

    return images;
}


function gui_kohls(images, productDiv) {
    var _data = importifyExtractProductData();

    if(images === undefined) {
        images = getKohlsProductImages(productDiv);
    }

    var price = productDiv.lowestApplicablePrice;
    if($('.main-price.red-font:visible').length){
        price = $('.main-price.red-font').text().replace(/[!"#£CDN$U₣€SAB฿₪EFG¥円HIJKLMOPQRTVWXYZ+%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    }

    if(typeof(price) == "undefined")
    {
        price = productDiv.priceSet[0];
    }
    if(!price) price = _data.price || 0;

    $("#shadow #costInShop").val( parseFloat(price).toFixed(2));
    addPriceMultipler();

    $('#shadow #typeIn').val('');


    //sku
    var sku = productDiv.webID;
    $("#shadow #sku_global").val(sku);
    if(!$('#shadow #sku_global').val() && _data.sku) $('#shadow #sku_global').val(_data.sku);

    //supplier
    $('#shadow #vendorIn').val(_data.vendor || '');

    //tag
    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    //weight
    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }

    //name
   var name = productDiv.productTitle;
    if(!name) name = _data.title || '';
    $("#shadow #nameAll").val(name);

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

    //description
    var desc = productDiv.description.shortDescription;
    if(desc === null) {
        desc = productDiv.description.longDescription;
    }
    if(desc === null) {
        desc = $('#'+sku+'_productDetails');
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
    
    imagesChecked(images, product);
    $('#inputs').hide();
    $('.blk').show();
    $('.reviews').hide();
    $('input.in1').prop( "checked", false );
    $('input.delete_button').prop( "checked", false );
    var optionsAndImages = getKohlsOptions(productDiv);
    product.product.body_html = "";
    product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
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
    // Register with centralized variant handler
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
        var price = $("#shadow #priceInputElm").val();
        var collection = $("#collect").multipleSelect("getSelects");
        var oldPrice = $("#shadow #oldPriceInputElm").val();
        var single = $("#shadow #multipleRadio").prop("checked");
        var description = $("#shadow #description").val().replace(/\n/g, "");
        var type = $("#shadow #typeIn").val();
        var tag = $("#shadow #tagIn").val();
        var weight = $("#shadow #weightIn").val();
        var published = $("#shadow #publishedChkBox").val();
        var supplier = '';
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
                if($('#sku_global').val().length){
                    v.sku= $('#sku_global').val();
                }if($('#barcode_global').val().length){
                    v.barcode=$('#barcode_global').val();
                }
            })
        }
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
                    v.price= $('input.variant_price_'+i).val();
                } else{
                    v.price = price;
                }
            })
        } else{
            $.each(product.product.variants,function(i,v){
                v.price= price;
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
            product.product.title = name;
            product.product.collection = collection;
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

function getKohlsOptions(productData) {
    var map = [];
    var optionsData = [];

    if(productData.hasOwnProperty('SKUS') && !$.isEmptyObject(productData.SKUS)) {
        optionsData = [
            { name : 'color', values : []},
            {name : 'size', values : []}
        ];

        // Extract product ID for building image URLs from color names
        var productId = productData.webID || '';
        if(!productId) {
            var urlMatch = window.location.href.match(/prd-(\d+)/);
            if(urlMatch) productId = urlMatch[1];
        }

        for(var i in productData.SKUS) {
            var data = productData.SKUS[i];
            var val = '';
            var colorName = '';
            if(data.hasOwnProperty('color') && !$.isEmptyObject(data.color)) {
                val = data.color;
                colorName = data.color;
                if(optionsData[0].values.indexOf(data.color) < 0) {
                    optionsData[0].values.push(data.color);
                }
            }
            if(data.hasOwnProperty('size') && !$.isEmptyObject(data.size)) {
                if(!val.length) {
                    val = data.size;
                }
                if( optionsData[1].values.indexOf(data.size) < 0) {
                    optionsData[1].values.push(data.size);
                }
            }
            if(val.length) {
                var src = '';

                // Try to find a non-placeholder image from this SKU's images array
                if(data.images && data.images.length > 0) {
                    for(var imgIdx = 0; imgIdx < data.images.length; imgIdx++) {
                        var candidateUrl = data.images[imgIdx].url || '';
                        if(candidateUrl && candidateUrl.toLowerCase().indexOf('image_coming_soon') === -1) {
                            src = candidateUrl;
                            var widIdx = src.indexOf('?wid');
                            if(widIdx !== -1) src = src.slice(0, widIdx);
                            break;
                        }
                    }
                }

                // If all SKU images are placeholders, build URL from product ID + color name
                // Kohl's pattern: https://media.kohlsimg.com/is/image/kohls/{productId}_{Color_Name}
                if(!src && productId && colorName) {
                    var colorSlug = colorName.replace(/\s+/g, '_');
                    src = 'https://media.kohlsimg.com/is/image/kohls/' + productId + '_' + colorSlug;
                }

                if(src.length) {
                    var obj = {
                        val : val,
                        img : src
                    };
                    if(typeof(map.find(element=>element.val==obj.val)) == "undefined")
                    {
                        map.push(obj);
                    }
                }
            }
        }
    }
    var options = [];
    for(var i in optionsData) {
        if(!$.isEmptyObject(optionsData[i].values)) {
            options.push(optionsData[i]);
        }
    }
    return {
        options : options,
        map : map
    };
}