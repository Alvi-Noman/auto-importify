/**
 * Created by User on 6/9/2018.
 */

if(href.indexOf('lazada') > -1 && href.indexOf('products') > -1) {
    var interval = setInterval(function () {

        if($('.pdp-product-title').length) {
            clearInterval(interval) 
            addBtn();
            addMsgBox();
            $("body").on("click", "#addBtnCon", function() {
                importifySwitchAddButtonLoader();
                if($("body").length > 0)
                {
                    $('html, body').animate({scrollTop:$("body")[0].offsetHeight}, 2000);
                }
                
                setTimeout(()=>{
                    chrome.runtime.sendMessage({
                            command : "checkLogin",
                        },
                        function (result) {

                            if(!result.login)
                            {
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                var _data = importifyExtractProductData();
                                var name= getLazadaName();
                                if(!name && _data.title) name = _data.title;
                                var images = getLazadaImages();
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
                                        var main_image_select = "";
                                        $.each(images,function(i,v)
                                        {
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
                                        imagesChecked(images, product);
                                        $('#shadow #select-main-img .modal-body').html(main_image_select);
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
                                        gui_lazada(product);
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
                },3000)

            });
        }

    },1000)
}

function getLazadaName() {
    var name = '';
    if($('.pdp-product-title').length) {
        name = $('.pdp-product-title').text()
    }
    return $.trim(name);
}
function getLazadaImages() {
    var images=[];

    // JSON-LD images are full-resolution originals — best quality source
    $("script[type='application/ld+json']").each(function() {
        try {
            var d = JSON.parse($(this).text());
            if(d['@type'] === 'Product' && Array.isArray(d.image) && d.image.length > 0) {
                $.each(d.image, function(i, url) {
                    if(url && url.length > 5) {
                        if(url.indexOf('//') === 0) url = 'https:' + url;
                        images.push({ src: url });
                    }
                });
            }
        } catch(e) {}
    });
    if(images.length > 0) return images;

    // Fallback: carousel thumbnails upscaled to 1200x1200
    var carousel = $(".next-slick-horizontal");
    if(carousel.length) {
       carousel.find('.next-slick-track img').each(function () {
            var img = $(this).attr("src");
            if(img !== undefined && img.length) {
                img = img.replace(/_\d+x\d+q\d+.*$/, '_1200x1200q80');
                images.push({
                    src: img
                });
            }
        });
    }
    return images;
}

function gui_lazada(product) {
    var _data = importifyExtractProductData();

    $("#shadow #nameAll").val(product.product.title);

    var desc = '';
    // New layout (2025+): expand height-limited description and use new selectors
    if($('.expand-button.expand-cursor').length > 0) {
        $('.expand-button.expand-cursor').click();
    }
    if($('.pdp-product-highlights').length > 0 || $('.detail-content').length > 0)
    {
        var descParts = '';
        if($('.pdp-product-highlights').length > 0) {
            var highlights = $('.pdp-product-highlights').clone();
            highlights.find('img, svg, iframe').remove();
            descParts += highlights.html();
        }
        if($('.detail-content').length > 0) {
            var detailContent = $('.detail-content').clone();
            detailContent.find('img, svg, iframe').remove();
            if(detailContent.html().trim().length > 0) {
                descParts += detailContent.html();
            }
        }
        desc = descParts;
    }
    else if($('.pdp-product-desc-v2').length > 0)
    {
        var descV2 = $('.pdp-product-desc-v2').clone();
        descV2.find('img, svg, iframe, .pdp-mod-specification, .pdp-mod-qualification, .pdp-product-report').remove();
        desc = descV2.html();
    }
    else if($('.pdp-product-desc').length > 0)
    {
        $('.pdp-product-desc img').remove();
        desc = $('.pdp-product-desc').html();
    }
    // Fallback: JSON-LD description
    if(!desc || desc.trim().length < 10)
    {
        if(_data.description) desc = _data.description;
    }
    /// Custom description code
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

    getLazadaVideo();

    /* ____price */
    var price =getLazadaPrice();
    if(!price) price = _data.price || 0;
    $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    addPriceMultipler();

    var sku_span =getLazadaSku();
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
    } else if (_data.vendor) {
        $("#shadow #vendorIn").val(_data.vendor);
    }

    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    var show = true;

    var new_images = Array.from(product.product.images);
    var title = product.product.title;
    if(show==true){

        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        var optionsAndImages = getLazadaOptions(product);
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
            var supplier = 'Store:' + ($("#shadow #vendorIn").val() || '');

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

function getLazadaPrice() {
    var price = 0;
    if($(".pdp-v2-product-price-content-salePrice-amount").length > 0)
    {
        price = $(".pdp-v2-product-price-content-salePrice-amount").text().trim();
    }
    else if(price == 0 &&  $(".pdp-v2-product-price-content-originalPrice-amount").length > 0)
    {
        price = $(".pdp-v2-product-price-content-originalPrice-amount").text().trim();
    }
    else if(price == 0 && $('.pdp-product-price > span:first').length > 0) {
        price = $('.pdp-product-price > span:first').text().trim();
    }
    
    if(typeof(price) == "string")
    {
        price = importifyReplaceCurrency(price);
        price = importifyToFloat(price);
    }

    return price;
}

function getLazadaSku() {
    var sku = '';
    $('.key-li').each(function () {
        if($(this).find('.key-title:contains(SKU)').length){
            sku = $(this).find('.html-content.key-value').text();
        }
    });

    if(sku == "")
    {
        $("body script").each(
        function()
        {
            if($(this).text().indexOf('"@type":"Product"') > -1)
            {
                let json_object = JSON.parse($(this).text().trim());
                if(typeof(json_object.sku) !== "undefined")
                {
                  sku = json_object.sku;  
                }
                
                return false;
            }   
        }
    );
    }
    return sku;
}



function getLazadaVideo() {
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

    $("script[type='application/ld+json']").each(function() {
        try {
            var d = JSON.parse($(this).text());
            if(d['@type'] === 'VideoObject' && d.contentUrl) {
                var videoUrl = d.contentUrl;
                var thumbnail = d.thumbnailUrl || '';
                if(thumbnail.indexOf('//') === 0) thumbnail = 'https:' + thumbnail;
                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+thumbnail+'" data-video-source="'+videoUrl+'" data-video-width="720" data-video-height="1280"><br><input type="checkbox" ></label></div>';
            }
        } catch(e) {}
    });

    if(tmp_video_content_html.length > 0) {
        $("#shadow #videos").html(tmp_video_content_html);
        setVideoClick();
    }
}

function getLazadaOptions() {
    var map = [];
    var options = [];
    var data = [];
    try {
        $('script').each(function () {
            var html = $(this).html();
            if(html.indexOf('{"properties":') > -1) {
                html = html.slice(html.indexOf('{"properties":')+'{"properties":'.length);
                html = html.slice(0, html.indexOf('],"skus":')+1);
                data = JSON.parse(html);
                return false;
            }
        }); 
    } catch (e) {
        data = [];
    }
    if(data.length) {
        $.each(data, function (i, dataVariant) {
            var option = {
                name: dataVariant.name,
                values: []
            };
            $.each(dataVariant.values, function (j, variant) {
                if(variant.hasOwnProperty('value')) {
                    $.each(variant.value, function (key, val) {
                        option.values.push(val.name);
                    })
                } else {
                    option.values.push(variant.name);
                    if(variant.hasOwnProperty('image')) {
                        var img = variant.image;
                        img = img.replace('_.webp', '').replace('80x80', '1200x1200');
                        var obj = {
                            val : variant.name,
                            img : img
                        };
                        map.push(obj);
                    }
                }

            });
            options.push(option);
        })
    } else
    if($('.sku-selector > div').length) {
        $('.sku-selector > div').each(function () {
            var name = $(this).find('.section-title');
            if(name.length) {
                var option = {
                    name: name.text(),
                    values: []
                };
                if($(this).find('.section-content >.sku-prop-content > span').length) {
                    $(this).find('.section-content > .sku-prop-content > span').each(function(i) {

                        if($(this).find('img').length) {
                            option.values.push(i);
                            var img = $(this).find('img').attr('src');
                            img = img.replace('_.webp', '').replace('80x80', '1200x1200');
                            var obj = {
                                val : i,
                                img : img
                            };
                            map.push(obj)
                        } else {
                            var val = $(this).attr('title');
                            if(val === undefined || !val.length) {
                                val = $(this).text();
                            }
                            option.values.push(val);
                        }
                    });
                }
                options.push(option);
            }
        });
    }
    return {
        options: options,
        map: map
    }
}