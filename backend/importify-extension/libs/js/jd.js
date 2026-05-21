if((href.indexOf('jd.com') > -1  && href.indexOf('.html') > -1 ) || (href.indexOf('joybuy.com') > -1  && href.indexOf('.html') > -1 )) {
    var jdProductDiv = $('.product-intro');
    if(!jdProductDiv.length) {
        jdProductDiv = $('#product-intro');
    }
    if(!jdProductDiv.length) {
        jdProductDiv = $('.product-main-floors');
    }
    if(jdProductDiv.length) {
        setTimeout(function () {
            addBtn();
            addMsgBox();
        }, 1000);

        $("body").on("click", "#addBtnCon", function() {
            importifySwitchAddButtonLoader();
            chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result.login)
                    {
                        window.importifyLoginResult = result;
                        $('#addBtnCon').hide();
                        
                        
                        startJd();
                        $(".importify-processing-btn").remove();
                         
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

window.startJd = function()
{
    var store_platform = window.importifyLoginResult.store_platform;
    $.get(chrome.runtime.getURL('/views/gui.html'), function (data) {
        var jdProductLeftDiv = jdProductDiv.find('.preview-wrap:first');
        if(!jdProductLeftDiv.length) {
            jdProductLeftDiv = jdProductDiv.find('#preview');
        }
        var store_plan = window.importifyLoginResult.plan;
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
        var images = getJdProductImages(jdProductLeftDiv);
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
        
        gui_jd(images, jdProductDiv, jdProductLeftDiv);
    });
}

function getJdProductImages(leftDiv) {
    var images = [];
    if(leftDiv.length) {
        var imgDiv = leftDiv.find('.spec-list ul > li');
        if(!imgDiv.length ) {
            imgDiv = leftDiv.find('#spec-list ul > li');
        }
        imgDiv.each(function () {
            var img = $(this).find('img');
            if(img.length ) {
                var src = img.attr('src');
                src = src.replace('s54x54_jfs','s1000x1000_jfs')
                src = src.replace('/jfs/','/s1000x1000_jfs/')
                src = src.replace('.avif','')
                images.push({
                    src : src
                });
            }
        });
    }else{
        if($('.swiper-silder .kaImage .kaImage-content').length){
            $('.swiper-silder .kaImage .kaImage-content').each(function () {
                var src = $(this).attr('src');
                if(src){
                    src = src.replace('s56x56_','')
                    src = src.replace('!q70.webp','')
                    images.push({
                        src : src
                    });
                }

            })
        }
    }
    return images;
}

function getJdName(div) {
    var nameSpan = div.find('.sku-name');
    if(!nameSpan.length) {
        nameSpan = div.find('#name h1');
    }
    if(nameSpan.length) {
        return nameSpan.text().trim();
    }else{
        return $('.product-name h1').text()
    }
    return '';
}

function getJdSku() {
    var urlParse = href.slice(0, href.indexOf('.html'));
    urlParse =  urlParse.split('/');
    return urlParse[urlParse.length -1];
}

function getJdType() {
    var typA = $('.crumb-wrap .item:last ');
    if($('.hi-breadcrumb.crumb').length){
        typA = $('.hi-breadcrumb.crumb a').last().text();
        return typA.trim()
    }
    if(typA.length) {
       return typA.text().trim();
    } else {
        typA = $('.breadcrumb span:last');
        return typA.text().trim();
    }

    return '';
}

function gui_jd(images, jdProductDiv, productLeftDiv) {
    var _data = importifyExtractProductData();
    var productRightDiv = jdProductDiv.find('.itemInfo-wrap');
    if(!productRightDiv.length) {
        productRightDiv =  jdProductDiv.find('#itemInfo');
    }
    if(images === undefined) {
        images = getJdProductImages(productLeftDiv);
    }
    var amount = productRightDiv.find('.p-price .price');
    var price = 0;
    if(amount.length) {
        price = amount.text();
    }else if($('.price-item').length) {
        price = $('.price-item:eq(1) .value').text();
    } else {
        price = productRightDiv.find('.p-price');
        price = price.text().slice(1);
    }
    price = importifyToFloat(price)
    if(!price) price = _data.price || 0;
    $("#shadow #costInShop").val( parseFloat(price).toFixed(2));
    addPriceMultipler();

    $('#shadow #typeIn').val(getJdType());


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
    var name = getJdName(productRightDiv);
    if(!name) name = _data.title || '';
    $("#shadow #nameAll").val(name);

    //sku
    var sku = getJdSku();
    $("#shadow #sku_global").val(sku);
    if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);
    var product = {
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

    var desc = '';
    if($('.p-parameter').length){
         desc =$('.p-parameter').html();

    }else if($('#details').length){
         desc = $('#details').html();

    }else{
         desc = $('.spec-card-content .ppa-wrapper').html();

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
    var optionsAndImages = getJdOptions(productRightDiv);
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

function getJdOptions(productRightDiv) {
    var map = [];
    var options = [];

    /** item.jd.com */
    if($('#choose-attrs').length) {
        $('#choose-attrs > div').each(function () {
            var name = $(this).find('.dt');
            if(name.length) {
                name = name.text().trim();

                var option = {
                    name : name,
                    values : []
                };
                if($(this).find('.dd .item').length){
                    $(this).find('.dd .item').each(function () {
                        var val = $(this).attr('title');
                        if(val === undefined) {
                            val = $(this).attr('data-value').trim();
                        }
                        val = val.replaceAll('"',"");
                        if(val) {
                            option.values.push(val);
                        }
                        if($(this).find('img').length) {
                            var img = $(this).find('img').attr('src').replace(".avif","");
                            var imgStart = img.split('/n')[0];
                            var imgEnd = img.split('_jfs')[1];
                            if(imgEnd === undefined) {
                                img = img.replace('s40x40', 's1000x1000')
                            } else {
                                img = imgStart+'/n1/'+'jfs'+imgEnd;
                            }
                            var obj = {
                                val : val,
                                img : img
                            };
                            map.push(obj);
                        }
                    });
                }
            }
            if(!$.isEmptyObject(option.values)) {
                options.push(option);
            }
        });
    }
    else if($('.specs-item').length){
        $('.specs-item').each(function (){
            var name = $(this).find('.label');

            if($(this).hasClass('types')){
                if(name.length) {
                    name = name.text().trim();
                    var option = {
                        name : name,
                        values : []
                    };
                    if($('.specs-item.types .value .ka-tag.b-btn').length) {
                        $('.specs-item.types .value .ka-tag.b-btn').each(function () {
                            var val = $(this).text();
                            if(val) {
                                option.values.push(val);
                            }
                        });
                        options.push(option);
                    }
                }
            }else if($(this).find('.color-item').length){
                if(name.length) {
                    name = name.text().trim();
                    var option = {
                        name : name,
                        values : []
                    };
                    var key = 1;
                    if($(this).find('.color-item').length) {
                        $(this).find('.color-item').each(function () {
                            var val = 'color -'+key;
                            if(!$(this).find('img').length) {
                                val = $(this).find('.color_img .b-text').text()
                            }
                            if(val) {
                                option.values.push(val);
                            }

                            if($(this).find('img').length && $(this).find('img').attr('src')) {
                                var img = $(this).find('img').attr('src').replace("s60x60_","");
                                img = img.replace("!q70.webp","");
                                var obj = {
                                    val : val,
                                    img : img
                                };
                                map.push(obj);
                            }
                            key++
                        });
                        options.push(option);
                    }
                }

            }
        })

    }


    return {
        options : options,
        map : map
    };
}