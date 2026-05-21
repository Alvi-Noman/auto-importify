
var is_first_time = true;
var btn_clicked = false;
href = window.location.href;
if (window.location.hostname.indexOf("wish") > -1) {
    setInterval(function () {
        if(href == window.location.href && !is_first_time ) {
            return false;
        }
        href = window.location.href;
        is_first_time = false;

        var popUp = true;
        if(href.indexOf('/feed/') > -1 || href.indexOf('/search/') > -1) {
            if(href.indexOf('/product/') > -1) {
                popUp = true;
                addBtn();
            } else {
                popUp = false;
                $('#addBtnCon').hide();
            }
        }else if(href.indexOf('#cid=') > -1) {
            popUp = true;
            addBtn();
        } else if(href.indexOf('/product/') > -1) {


            popUp = false;
            $id = getWishProductId(false);


            $productContent = $('div[class*=ProductItem__Wrapper-]');
            if(!$productContent.length) {
                $productContent = $('div[class*=ProductContainer__ProductMainSection-]');
            }
            addMsgBox();
            if(localStorage.getItem('importifyWishPopupProduct') == $id) 
            {

               // alert($id);
                //$(window).load(function () {
                    $productContentLeft = $productContent.find('div[class*=ProductItem__LeftColumnOuter-]');
                    if(!$productContentLeft.length) {
                        $productContentLeft = $('div[class*=ProductContainer__LeftColumn-]');
                    }
                    $productContentRight = $productContent.find('div[class*=ProductItem__RightColumn-]');
                    if(!$productContentRight.length) {
                        $productContentRight = $('div[class*=ProductContainer__RightColumn-]');
                    }
                    if($productContentLeft.length && $productContentRight.length && $productContent.length) {
                        setTimeout(function () 
                        {
                            appendCustomDescription();
                            addProductWish();
                            localStorage.setItem('importifyWishPopupProduct', '');
                        }, 4000)

                    }
                //});
            } else {


                if ($productContent.length) {
                    addBtn();
                }
            }
        }
        $(window).on('hashchange', function(e){
            e.preventDefault();
            $(document).ready(function () {
                if(window.location.href.indexOf('/#cid=') > -1) {
                    setTimeout(function () {
                        $productContent = $('.product-popup #product-content');
                        if (!$productContent.length) {
                            $productContent = $('.product-popup .product-content');
                        }
                        if ($productContent.length) {
                            addBtn();
                            addMsgBox();
                        }
                    }, 1000);
                } else {
                    $('#addBtnCon').hide();
                    $('#main_msg').closest('#msg').fadeOut().remove();
                }
            });
        });
        // $('body').off("click", "#addBtnCon");
        $("body").on("click", "#addBtnCon", function (e) {
            importifySwitchAddButtonLoader();
            chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result.login)
                    {
                        e.preventDefault();
                        $id =  getWishProductId(true);
                        if(localStorage.getItem('importifyWishPopupProduct') != $id && window.location.href.indexOf("wish.com/product/") < 0) 
                        {
                            localStorage.setItem('importifyWishPopupProduct', $id);
                            window.open('https://www.wish.com/product/'+$id, '_self');
                        } 
                        else 
                        {
                            $productContent = $('div[class*=ProductItem__Wrapper-]');
                            if(!$productContent.length) {
                                $productContent = $('div[class*=ProductContainer__ProductMainSection-]');
                            }
                            $productContentLeft = $productContent.find('div[class*=ProductItem__LeftColumnOuter-]');
                            if(!$productContentLeft.length) {
                                $productContentLeft = $('div[class*=ProductContainer__LeftColumn-]');
                            }
                            $productContentRight = $productContent.find('div[class*=ProductItem__RightColumn-]');
                            if(!$productContentRight.length) {
                                $productContentRight = $('div[class*=ProductContainer__RightColumn-]');
                            }
                            if(!$productContentLeft.length || !$productContentRight.length || !$productContent.length) {
                                return false;
                            }
                            $('#addBtnCon').hide();
                            $(".importify-processing-btn").remove();
                            var store_platform = result.store_platform;
                            setTimeout(function () {
                                appendCustomDescription();
                                addProductWish(store_platform);
                                localStorage.setItem('importifyWishPopupProduct', '');
                            }, 1000)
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
}, 1000);
}

function gui_wish(product) {
    var _data = importifyExtractProductData();

    var price = 0;
    var desc = '';
    $price = $productContentRight.find('.actual-price .price');
    if(!$price.length) {
        $price = $productContentRight.find('div[class*=ProductItem__ActualPrice-]');
    }
    if(!$price.length) {
        $price = $productContentRight.find('div[class*=PurchaseContainer__ActualPrice-]');
    }
    if(!$price.length) {
        $price = $productContentRight.find('div[class*=PurchaseContainer__CrossedPrice-]');
    }
    price =  $price.text().replace(/[^0-9\.]/g, '');
    if(!price) price = _data.price || 0;
    $("#shadow #nameAll").val(product.product.title);
        $('script').each(function () {
            if ($(this).attr('type') == 'application/ld+json' && !desc.length) {
                var descData = JSON.parse($(this).text().trim());
                if(typeof(descData.description) !== "undefined" && descData.description !== null)
                {
                    desc = descData.description.split("\n").join("<br />");
                }
            }
        })

    if(desc.length < 1)
    {
        if($("div[class*=ProductDescriptionContainer__InlineWrapper]").length > 0)
        {
            desc = $("div[class*=ProductDescriptionContainer__InlineWrapper]").eq(0).find("div[class*=ProductDescriptionContainer__DescriptionContainer-]").text().trim().replaceAll("\n","<br />");
        }
    }
    if(!desc.length)
    {
        if($('div[class*=ProductDescriptionContainer__DetailText-]').length) {
            $('div[class*=ProductDescriptionContainer__DetailText-]').trigger('click');
            desc = $('div[class*=BaseModal__PlainBackDrop-] div[class*=InformationModal__Content-]').html();
            setTimeout(function () {
                $('.BaseModal__CloseButton-ENKWE').trigger('click');
            },2000)
        } else if($(".description-text").length) {
            $(".description-text a").remove();
            desc = $(".description-text").html();
        } else if ($('div[class*=ProductDescription__Wrapper-]').length) {
            desc = $('div[class*=ProductDescription__Wrapper-]').html();
        } else if ($('div[class*=ProductShippingContainer__Wrapper-]').length) {
            desc = $('div[class*=ProductShippingContainer__Wrapper-]').html();
        }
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
    var info = desc;
    localStorage.setItem('dsc',desc);
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    $('#shadow #description').html($('#shadow #description').html().replace(/(?:\r\n|\r|\n)/g, '<br>'));
    $('#shadow #description').html($('#shadow #description').html().replace('<br><br>', '<br>'));
    $('#shadow #description').find('*').removeAttr('style');
    $('#shadow #description').find('*').removeAttr('id');
    $('#shadow #description').find('*').removeAttr('class');
    $('#shadow #description').css('color', 'black');
    var html = $('#shadow #description').val();
    var newHtml = '';
    html = html.split('<br>');
    $.each(html, function (key, value) {
        if(value.indexOf(':')> -1){
            var itemValue = value.trim().split(':');
            itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
            newHtml += '<li>'+itemValue.join(':').trim()+'</li>';
        }else{
            newHtml += '<li>'+value+'</li>';
        }
    });
    // $('#shadow #description').val(newHtml);
    // $("#shadow #description").trumbowyg("html",$("#shadow #description").val());


    if(price.length) {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    addPriceMultipler();
    if (localStorage.dsc) {
        $("#shadow #description").val(localStorage.dsc);
    }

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
    var title = product.product.title;
    if(show == true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        //var optionsAndImages = getAliOptions(product);
        //console.log(optionsAndImages.options);
        // console.log('esi tvara');
        //if($.isEmptyObject(optionsAndImages.options)){
        var optionsAndImages = getWishOptions();
        //}

        // console.log(optionsAndImages);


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
        var url = window.location.href.split('/');
        var sku = url[url.length-1];
        if(sku.indexOf('=') > -1) 
        {
            var tmp_split = sku.split("?");
            sku = tmp_split[0];
        }
        $('#sku_global').val(sku);
        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);

        //vendor
        if(!$('#shadow #vendorIn').val() && _data.vendor) $('#shadow #vendorIn').val(_data.vendor);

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
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
            var oldPrice = $("#shadow #oldPriceInputElm").val();
            var single = $("#shadow #multipleRadio").prop("checked");
            var description = $("#shadow #description").val();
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
                    if($('#sku_global').length){
                        v.sku= $('#sku_global').val()
                    }if($('#barcode_global').length){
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

            /** *@edit  variants
             * remove unchecked variants
             * */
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

function addProductWishPopUp () 
{
    var name = $productContentRight.find('#product-name').text().trim();
    var images = getWishImages($productContentLeft);



    if (name) {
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
        $('#product-tab-menu .tab-description').click();
        $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
            $("body").append(data);
            init_gui();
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
            gui_wish(product);
        });
    }

}

function getWishImages (data) {
    var images = [];
    $images = data.find('#contest-photostrip  img');
    if(!$images.length) {
        $images = data.find('div[class*=ProductItem__PhotoStripInner-]  img');
    }
    if(!$images.length) {
        $images = data.find('img');
    }

    $images.each(function () {
        var src = $(this).attr('src');

        if(src.indexOf('jpg?') > -1) {
            src = src.slice(0, src.indexOf('jpg?'))+"jpg";
        }
        src = src.replace('-small', '-larg').replace('-tiny', '-larg');
        images.push({
            src: src
        });
    });
    return images;
}

function addProductWish (store_platform) {
    
    $productContentLeft = $productContent.find('div[class*=ProductItem__LeftColumnOuter-]');
    if(!$productContentLeft.length) {
        $productContentLeft = $('div[class*=ProductContainer__LeftColumn-]');
    }
    $productContentRight = $productContent.find('div[class*=ProductItem__RightColumn-]');
    if(!$productContentRight.length) {
        $productContentRight = $('div[class*=ProductContainer__RightColumn-]');
    }

    var name = getWishName($productContentRight)
    var images = getWishImages($productContentLeft);


    if($("#contest-photostrip").length) {
        $("#contest-photostrip .picture-wrapper img").each(function (i) {
            var img = $(this).attr("src").split('-')[0]+'-' +i;
            images.push({
                src: img
            });
        });
    }
    if (name) {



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




        if($('#product-tab-menu .tab-description').length) {
            $('#product-tab-menu .tab-description')[0].click();
        } else if($('div[class*=ProductTabSection__Wrapper-] div[class*="ProductTabSection__Tab-"][data-id="2"]').length) {
            $('div[class*=ProductTabSection__Wrapper-] div[class*="ProductTabSection__Tab-"][data-id="2"]')[0].click();
        }
        $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
            $('#shadow').remove();
            $("body").append(data);
            init_gui();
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
            $.each(images,function(i,v){
                div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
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
            gui_wish(product);
        });
    }

}

function getWishOptions() {

    var options = [];
    var map = [];

    var size = [];
    var color = [];



    /** anasun*/

    $productContent = $('div[class*=ProductItem__Wrapper-]');
    if(!$productContent.length) {
        $productContent = $('div[class*=ProductContainer__ProductMainSection-]');
    }

    $productContentRight = $productContent.find('div[class*=ProductItem__RightColumn-]');
    if(!$productContentRight.length) {
        $productContentRight = $('div[class*=ProductContainer__RightColumn-]');
    }

    // New Variant Retrieve Code
    let product_data = "";

    $("body script").each(
        function()
        {
            if($(this).text().indexOf("window.__PRELOADED_STATE__") > -1)
            {
                let start_pos = $(this).text().indexOf("window.__PRELOADED_STATE__ = ") + 29;
                let end_pos = $(this).text().length;
                let json_string = $(this).text().substring(start_pos,end_pos);

                try
                {
                    let json_object = JSON.parse(json_string);

                    if(typeof(json_object.data) !== "undefined" && typeof(json_object.data.product) !== "undefined")
                    {
                        let object_keys = Object.keys(json_object.data.product);

                        if(object_keys.length > 0)
                        {
                            if(typeof(json_object.data.product[object_keys[0]]) !== "undefined")
                            {
                                product_data = json_object.data.product[object_keys[0]];

                                
                            }
                        }
                    }
                }
                catch (e) {}
            }
        }
    );

    if(product_data !== "")
    {
        if(typeof(product_data.staticFields) !== "undefined" && typeof(product_data.staticFields.commerceProductInfo) !== "undefined" && typeof(product_data.staticFields.commerceProductInfo.variations) !== "undefined")
        {
            let product_variations = product_data.staticFields.commerceProductInfo.variations;

            $.each(product_variations, function (i, variant) {
                if(variant.hasOwnProperty('size')) {
                    if(size.indexOf(variant.size) < 0 && variant.size !== null) {
                        size.push(variant.size);
                    }
                }
                if(variant.hasOwnProperty('color')) {
                    if(color.indexOf(variant.color) < 0 && variant.color !== null) {
                        color.push(variant.color);
                    }
                }
            });
        }


        if(size.length) {
            // console.log('size', size);
            options.push({
                name: 'size',
                values: size
            });
        }
        if(color.length) {
            // console.log('color', color);
            options.push({
                name: 'color',
                values: color
            });
        }

        if(options.length > 0)
        {
            return {
                options: options,
                map: map
            };
        }
    }



    // Getting Interface Values in case there is nothing in preload
    if($("div[class*='ProductContainer__RightColumn']").length > 0)
    {
        $("div[class*='ProductContainer__RightColumn'] div[class*='DimensionSelectionContainer__Wrapper'] div[class*='DimensionSection__DimensionWrapper'] ").each(
            function()
            {
                let tmp_option = {
                    name: "",
                    values: []
                };
                if($(this).find("div[class*='DimensionSection__DimensionType']").text().indexOf("Size") > -1)
                {
                    $(this).find("div[class*='DropdownSelectInput__SelectBoxDropdownItem']").each(
                        function()
                        {
                            let option_name = $(this).find("div[class*='DimensionSection__DimensionText']").text().trim();
                            size.push(option_name);
                        }
                    );
                }

                if($(this).find("div[class*='DimensionSection__DimensionType']").text().indexOf("Color") > -1)
                {
                    $(this).find("div[class*='DropdownSelectInput__SelectBoxDropdownItem']").each(
                        function()
                        {
                            let option_name = $(this).find("div[class*='DimensionSection__DimensionText']").text().trim();
                            color.push(option_name);
                        }
                    );
                }

                if($(this).find("div[class*='DimensionSection__DimensionType']").text().indexOf("Option") > -1)
                {
                    let option_name_cnt = "";

                    tmp_option.name = $(this).find("div[class*='DimensionSection__DimensionType']").text().trim().replace(":","");

                    if(options.length > 0)
                    {
                        tmp_option.name = tmp_option.name+" "+options.length;
                    }

                    $(this).find("div[class*='DropdownSelectInput__SelectBoxDropdownItem']").each(
                        function()
                        {
                            let option_name = $(this).find("div[class*='DimensionSection__DimensionText']").text().trim();

                             tmp_option.values.push(option_name);
                        }
                    );

                    if(tmp_option.values.length > 0)
                    {
                        options.push(tmp_option);
                    }
                }
            }
        );

        if(size.length) {
            // console.log('size', size);
            options.push({
                name: 'size',
                values: size
            });
        }
        
        if(color.length) {
            // console.log('color', color);
            options.push({
                name: 'color',
                values: color
            });
        }


        return {
            options: options,
            map: map
        };
    }

    // console.log('xxz');
    $body = $('body').text();
    // console.log($body);
    // console.log('xxv');


    var $variations = $body.slice($body.indexOf('"variations":')+'"variations":'.length);

    if($variations.indexOf(', "has_misleading_price":') > -1) {
        $variations = $variations.slice(0, $variations.indexOf(', "has_misleading_price":'));
    } else if($variations.indexOf('], "can_ship_to_location"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('], "can_ship_to_location"')+1);
    }else if($variations.indexOf('],"can_ship_to_location"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('],"can_ship_to_location"')+1);
    }else if($variations.indexOf('],"shipping_price_country_code"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('],"shipping_price_country_code"')+1);
    }else if($variations.indexOf('], "shipping_price_country_code"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('], "shipping_price_country_code"')+1);
    }else if($variations.indexOf('],"total_inventory"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('],"total_inventory"')+1);
    }else if($variations.indexOf('], "total_inventory"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('], "total_inventory"')+1);
    }else if($variations.indexOf('],"sensitive_order_count"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('],"sensitive_order_count"')+1);
    }else if($variations.indexOf('], "sensitive_order_count"') > -1){
        $variations = $variations.slice(0, $variations.indexOf('], "sensitive_order_count"')+1);
    }else{
    }


    if($variations.length) {
        if($variations.indexOf('"can_ship_to_location"')>-1){
            $variations = $variations.slice(0, $variations.indexOf('"can_ship_to_location"')),
            $variations = $variations.substr(0, $variations.length-1).trim();
            $variations = $variations.slice(0,-1);
        }
        try {
            $variations = JSON.parse($variations);
            if(!$.isEmptyObject($variations)) {
                $.each($variations, function (i, variant) {
                    if(variant.hasOwnProperty('size')) {
                        if(size.indexOf(variant.size) < 0 && variant.size !== null) {
                            size.push(variant.size);
                        }
                    }
                    if(variant.hasOwnProperty('color')) {
                        if(color.indexOf(variant.color) < 0 && variant.color !== null) {
                            color.push(variant.color);
                        }
                    }
                });
            }
        } catch (e) {}
    }
    if(size.length) {
        // console.log('size', size);
        options.push({
            name: 'size',
            values: size
        });
    }
    if(color.length) {
        // console.log('color', color);
        options.push({
            name: 'color',
            values: color
        });
    }
    return {
        options: options,
        map: map
    };
}

function getWishProductId(popup) {
    var href_new = window.location.href;
    $id = '';
    if(popup === undefined) {
        popup = false
    }
    if(!popup) {
        $id= href_new.split('/product/')[1];
        if($id.indexOf('?') > -1) {
            $id = $id.slice(0, $id.indexOf('?'));
        }
    } else {
        if(href_new.indexOf('feed') > -1 || href_new.indexOf('search') > -1) {
            $id= href_new.split('/product/')[1];
            if($id.indexOf('?') > -1) {
                $id = $id.slice(0, $id.indexOf('?'));
            }
        }

        else {
            $id = window.location.href.slice(href_new.indexOf('cid=')+4);
        }
    }
    $id = $.trim($id);
    if($id.indexOf('/product/') > -1) {
        $id = $id.split('/product/')[1];
        if($id.indexOf('?') > -1) {
            $id = $id.slice(0, $id.indexOf('?'));
        }
    }
    return $.trim($id);
}

function getWishName(data) {
    var name = '';


    if(data.find('div[class*=ProductItem__ProductName-]').length) {
        return data.find('div[class*=ProductItem__ProductName-]').text().trim();
    }
    if(data.find('h1[class*=ProductItem__ProductName-]').length) {
        return data.find('h1[class*=ProductItem__ProductName-]').text().trim();
    }
    if(data.find('div[class*=PurchaseContainer__Name-]').length) {
        return data.find('div[class*=PurchaseContainer__Name-]').text().trim();
    }
    if(data.find('h1[class*=PurchaseContainer__Name-]').length) {
        return data.find('h1[class*=PurchaseContainer__Name-]').text().trim();
    }
    return name;
}