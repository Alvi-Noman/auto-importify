
if(href.indexOf('allstarhealth') > -1 && href.indexOf('.htm') > -1) {

    var allstarhealthProductDiv = $('.product_detail_cntr');
    var title = $('.product_detail_cntr .titl_txt')

    if(title.length && allstarhealthProductDiv.length) {
        addBtn();
        addMsgBox();
        $("body").on("click", "#addBtnCon", function() {
            importifySwitchAddButtonLoader();
            chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                if(!result.login)
                {
                    $(this).remove();
                    $(".importify-processing-btn").remove();
                    var store_platform = result.store_platform;
                    var store_plan = result.plan;
                    $.get(chrome.runtime.getURL('/views/gui.html'), function (data) {
                        var allstarhealthProductLeftDiv = allstarhealthProductDiv.find('.main_photo_wrap');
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
                        var images = getAllstarhealthProductImages(allstarhealthProductLeftDiv);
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
                        $('#review_check').show();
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
                        gui_allstarhealth(title, images, allstarhealthProductDiv, allstarhealthProductLeftDiv);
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
}

function getAllstarhealthProductImages(leftDiv) {
    var images = [];
    if($('.product_detail_cntr .prd_logo img').length) {
        $('.product_detail_cntr .prd_logo img').each(function () {
            images.push({src: $(this).attr('src')});
        })
    }
    return images;
}

function gui_allstarhealth(title, images, productDiv, productLeftDiv) {
    var _data = importifyExtractProductData();
    $.urlParam = function(name){
        var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
        if(results)
         return results[1] || 0;
        return '';
    };

    var productRightDiv = productDiv.find('.main_details');
    if(images === undefined) {
        images = getAllstarhealthProductImages(productLeftDiv);
    }
    var amount = $('meta[itemprop="price"]');
    var price = 0;
    if(amount.length) {
        price = amount.attr('content');
    }
    if(!price) price = _data.price || 0;
    $("#shadow #costInShop").val( parseFloat(price).toFixed(2));
    addPriceMultipler();

    $('#shadow #typeIn').val('');

    //description
    var desc =productDiv.find('.details_reviews .tab_content #details_tab_content');
    if(!desc.length){
        desc = $('#prodctDtal').html();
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
    //supplier
    var supplier = _data.vendor || '';
    $('#shadow #vendorIn').val(supplier);

    //tag
    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    //weight
    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    var name = '';
    if(title.length) {
        name = title.text();
    }
    if(!name) name = _data.title || '';
    $("#shadow #nameAll").val(name);

    //sku
    var urlParser = href.split('de_p/');
    if(urlParser.length) {
        var sku_split = urlParser[1];
        if(sku_split != undefined){
            sku_split = sku_split.split('/');
            var sku = sku_split[0];
            $("#shadow #sku_global").val(sku);
        }

    }
    if(!$("#shadow #sku_global").val() && _data.sku) $("#shadow #sku_global").val(_data.sku);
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
    imagesChecked(images, product);
    $('#inputs').hide();
    $('.blk').show();
    $('.reviews').hide();
    $('input.in1').prop( "checked", false );
    $('input.delete_button').prop( "checked", false );
    // var optionsAndImages = getAllstarhealthOptions(product, productRightDiv);
    var optionsAndImages = [];
    product.product.body_html = "";
    product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
    var map = optionsAndImages.map;
    // Populate split UI via centralized handler
    if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
        ImportifySplitHandler.populate();
    }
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
            product.product.title = name; product.product.collection = collection;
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

function getAllstarhealthOptions(product, productRightDiv) {
    var map = [];
    var options = [];
    var variantDiv = $('.othr_siz_sec');
    if(variantDiv.length){
        var div = variantDiv.find('.siz_prod_scrl');
        var name = $('.othr_siz_sec h4');
        if(name.length) {
            name = name.text().trim();
            var option = {
                name : name,
                values : []
            };
            if(div.find('ul > li').length) {
                div.find('ul > li').each(function () {
                    if($(this).find('.rit_txt a').length) {
                            option.values.push($(this).find('.rit_txt a').text().trim());
                            var prod_img_wrap = $(this).find('.prod_img_wrap');
                            if($(this).find('img').length){
                                var obj = {
                                    val : $(this).find('.rit_txt a').text().trim(),
                                    img : $(this).find('img').attr('src').replace('90x90', '300x300')
                                };
                                map.push(obj);
                            }
                    }
                });
                options.push(option);
            }
        }
    }
    return {
        options : options,
        map : map
    };
}