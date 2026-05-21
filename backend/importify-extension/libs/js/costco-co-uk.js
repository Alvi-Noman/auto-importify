if (location.href.indexOf("costco.co.uk") != -1) {

    $(document).ready(function() {
        var url = window.location.href.split('.');
        var ka = url[url.length-2];

        var dp= $("body .page_container ").length;


        if(dp>0 ){
            if ($('h1[itemprop="name"]')) {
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
                                var _data = importifyExtractProductData();
                                var name = $('h1[itemprop="name"]').text().trim();
                                if(!name) name = _data.title || '';
                                var images = [];
                                if($(".thumbs-cont ul").length>0) {
                                    $("#theViews a img").each(function () {
                                        var img = $(this).prop("src").split('&rec')[0];
                                        images.push({
                                            src: img
                                        });
                                    });
                                } else if($("#productImage").length>0) {
                                    $("#productImage").each(function () {
                                        var img = $(this).prop("src").split('&rec')[0];
                                        images.push({
                                            src: img
                                        });
                                    });
                                }
                                else if(images.length < 1 && $(".primary-image").length > 0)
                                {
                                    $(".primary-image").find(".item").each(
                                        function()
                                        {
                                            if($(this).find(".zoomed-image img").length > 0)
                                            {
                                                var img = $(this).find(".zoomed-image img").first().prop("src");
                                                images.push({
                                                    src: img
                                                }); 
                                            }
                                        }
                                    );
                                }

                                if(!images) {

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
                                        $.each(images,function(i,v){
                                            div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                                        })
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
                                        gui_costco_co_uk(product);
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

function gui_costco_co_uk(product) {
    var _data = importifyExtractProductData();


    var price = 0;
    var cp=0;
    var myarray = [];


    price = $('.your-price .value').text().split('.')[0];
    cp = price;
    if(!price) price = _data.price || 0;
    if(!product.product.title) product.product.title = _data.title || '';
    $("#shadow #nameAll").val(product.product.title);
    if($(".features-container").length>0) {
        $(".features-container a").remove();
        var desc = $(".features-container").html();
    }
    else if($("#bookDesc_iframe").length>0) {
        var desc = $('#bookDesc_iframe').contents().find('#iframeContent').html();
    }
    else {
        var desc= $("#productDescription").find('script').remove();
        desc = $("#productDescription").html().replace('P.when("ReplacementPartsBulletLoader").execute(function(module){ module.initializeDPX(); })','').replace($('#replacementPartsFitmentBullet').text(),'').trim();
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
    if(localStorage.getItem('PriceMarkup')){
        price1=parseInt(localStorage.getItem('PriceMarkup'))*0.01*price;
        $('#costInShop').val(price);
        price_percentage_val=localStorage.getItem('PriceMarkup')
    }else{
        price1=0.01*100*price
        price_percentage_val=100
    }
    if(localStorage.getItem('ComparePrice')){
        price2=parseInt(localStorage.getItem('ComparePrice'))*0.01*price;
        compare_price_val=localStorage.getItem('ComparePrice')
    }else {
        price2=0.01*150*price
        compare_price_val=150
    }
    if(localStorage.getItem('PriceEnding')){
        if(localStorage.getItem('PriceEnding')){
            cp2=price2.toString().split('.');
            price2=cp2[0]+'.'+localStorage.getItem('PriceEnding')
        }
        if(localStorage.getItem('PriceEnding')){
            cp1=price1.toString().split('.');
            price1=cp1[0]+'.'+localStorage.getItem('PriceEnding')
        }
        price3=localStorage.getItem('PriceEnding')
    }else{
        price3='0';
    }

    localStorage.setItem('dsc',desc);

    $(".price-ending").val(price3);
    $(".price-percentage").val(price_percentage_val);
    $(".compare-price").val(compare_price_val);
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    $("#shadow #oldPriceInputElm").val(parseFloat(price2).toFixed(2));
    $("#shadow #priceInputElm").val(parseFloat(price1).toFixed(2));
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
    if(!$('#shadow #vendorIn').val() && _data.vendor) $('#shadow #vendorIn').val(_data.vendor);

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

        var optionsAndImages = getAliOptions(product);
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
                })
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
        var url = window.location.href.split('.');
        $('#sku_global').val(url[url.length-2])
        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);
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

                //console.log(product.product.cp)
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