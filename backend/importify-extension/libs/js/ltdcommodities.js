if (window.location.href.indexOf("ltdcommodities") != -1) {
    $(document).ready(function() {

        // LTD Commodities migrated to Shopify — detect and let shopifySites.js handle it
        var isShopifyLtd = document.getElementsByTagName("head")[0].innerHTML.indexOf("cdn.shopify") > 0 ||
                           document.getElementsByTagName("body")[0].innerHTML.indexOf("cdn/shop/") > 0;
        if(isShopifyLtd) {
            // Shopify version: shopifySites.js will handle product scraping via .json API
            return;
        }

        // Legacy LTD format below (.jmp URLs, embedded jProductDet / window.state)
        var url = window.location.href.split('/');
        var ka = url[url.length-1].split('.')[0];

        /**/
        // $('#ctab-productReviews').click();
        var sku = window.location.href.slice(window.location.href.indexOf('prod'), window.location.href.indexOf('.jmp')).trim();
        if(sku != undefined && sku.length){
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
                                    var productid = 'prod'+sku;
                                    var script =$('script:contains("var jProductDet")').text();
                                    
                                    if(script.length > 0)
                                    {
                                        try {
                                            var scriptData =JSON.parse( script.slice(script.indexOf('{"prod')))
                                        }catch (e){

                                        }
                                    }


                                    // New Script Tag
                                    script = $("body script:contains('window.state = JSON.parse')").text();

                                    if(script.length > 0)
                                    {
                                        //console.log(script);
                                        var script_start_pos = script.indexOf("JSON.parse(decodeURI(")+22;
                                        var script_end_po = script.indexOf('"))');

                                        let data_json_string = script.substring(script_start_pos,script_end_po);
                                        
                                        try
                                        {
                                            var scriptData = JSON.parse(decodeURI(data_json_string));
                                            let tmp_url_split = window.location.pathname.split("/");
                                            sku = tmp_url_split[tmp_url_split.length-1];
                                            productid = 'prod'+sku;
                                        }
                                        catch (e)
                                        {
                                            // JSON parse error handled silently
                                        }

                                        
                                    }

                                    var _data = importifyExtractProductData();
                                    var name = '';
                                    var images = [];

                                    if(scriptData)
                                    {
                                        if(typeof(scriptData.catalogRepository) !== "undefined")
                                        {
                                            name = scriptData.catalogRepository.products[sku].displayName;

                                        }
                                        else
                                        {
                                            name = scriptData[sku].displayName;
                                        }
                                    }

                                    if(!name && _data.title) { name = _data.title; }

                                    if(scriptData && typeof(scriptData.catalogRepository) !== "undefined")
                                    {
                                        if(typeof(scriptData.catalogRepository.products[sku].fullImageURLs) !== "undefined" && scriptData.catalogRepository.products[sku].fullImageURLs.length > 0)
                                        {
                                            $.each(scriptData.catalogRepository.products[sku].fullImageURLs,
                                                function(index,element)
                                                {
                                                    if(element.indexOf("no-image") < 0)
                                                    {
                                                        images.push({
                                                            src: 'https://www.ltdcommodities.com'+element
                                                        });
                                                    }
                                                }
                                            );
                                        }
                                    }
                                    else
                                    {
                                        $('#js-productdetail__cont--id .thumb-nav__link img').each(function () {
                                            images.push({
                                                src: 'https://www.ltdcommodities.com'+$(this).attr('src')
                                            });
                                        })
                                    }

                                if(images.length < 1 && _data.images && _data.images.length > 0) {
                                    images = _data.images;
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
                                        var cp = 0;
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
                                        gui_ltdcommodities(product, scriptData, sku);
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
    });
}

/* gui- dhgate */
function gui_ltdcommodities(product, productData, sku){
    var _data = importifyExtractProductData();
    var price
    if(!$.isEmptyObject(productData)) 
    {
        if(typeof(productData.priceRepository) !== "undefined")
        {
            if(typeof(productData.priceRepository.products[sku]) !== "undefined")
            {
                if(typeof(productData.priceRepository.products[sku].priceMin) !== "undefined")
                {
                    price = productData.priceRepository.products[sku].priceMin;
                }
                else if(typeof(productData.priceRepository.products[sku].list) !== "undefined")
                {
                    price = productData.priceRepository.products[sku].list;
                }
            }
        }
        else
        {
            price = productData[sku].listPriceRange.replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        }
    }

    if(!price) price = _data.price || 0;

    $("#shadow #nameAll").val(product.product.title);


    var desc = "";

    if(typeof(productData.catalogRepository) !== "undefined")
    {
        if(typeof(productData.catalogRepository.products[sku]) !== "undefined" && typeof(productData.catalogRepository.products[sku].longDescription) !== "undefined")
        {
            desc = productData.catalogRepository.products[sku].longDescription;
        }
    }
    else
    {
        desc = productData[sku].detailDescription;
    }

    if(!desc) desc = _data.description || '';

    if(typeof(price) == "string" && price.length) {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    else
    {
        $("#shadow #costInShop").val(price);
    }

    addPriceMultipler();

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

    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if (localStorage.pVendor) {
        $("#shadow #vendorIn").val(localStorage.pVendor);
    }

    if(!$('#vendorIn').val() && _data.vendor) $('#vendorIn').val(_data.vendor);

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
    var show = true;
    var title = product.product.title;
    if(show == true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );
        if(typeof(productData.catalogRepository) !== "undefined")
        {
            if(typeof(productData.priceRepository.skus) !== "undefined")
            {
                var optionsAndImages = getltdcommoditiesOption(product, productData.catalogRepository.products[sku]);
            }
        }
        else
        {
            var optionsAndImages = getltdcommoditiesOption(product, productData[sku]);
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
        if(!$.isEmptyObject(productData)) {
            $('#sku_global').val(productData.baseSku);
        } else {
            var url = window.location.href.split('/');
            url = url.filter(function(n){ return n != "" });
            $('#sku_global').val(url[url.length-1].split('.')[0]);
        }

        if($('#sku_global').val().length < 1)
        {
            $("body script").each(
                function()
                {
                    if($(this).html().indexOf("jProductDet") > -1)
                    {
                        var start_pos = $(this).html().indexOf("jProductDet = ")+14;
                        var end_pos = $(this).html().length;
                        var json_object = JSON.parse($(this).html().substring(start_pos,end_pos).trim());
                        sku = json_object[Object.keys(json_object)[0]].childSkus[0].key;
                        return true;
                    }
                }
            );

            $('#sku_global').val(sku);
        }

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
            if($('#seller-contact>.ellipsis').length  > 0){
                var supplier = $('#seller-contact>.ellipsis').html().replace('Sold By','Store')
            } else {
                var supplier = '';
            }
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
            /* s */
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
                product.product.title = name;
                product.product.collection = collection;
                product.product.body_html = description;
                product.product.product_type = type;
                product.product.published = published;
                product.product.tags = tag;
                product.product.vendor = $("#shadow #vendorIn").val();
                product.product.vendor = vendor;
                product.product.price_markup = price_val;
                product.product.cp = oldPrice_val;
                product.product.cent = priceEnd;
                product.product.sku = sku_code;
                product.product.weight = weight;
                product.product.supplier = supplier;
                product.product.main_image = $("#shadow #main_image_path").val();
                
                $.each(product.product.variants, function(k, v) {
                    v.compare_at_price = oldPrice;
                    v.weight = weight;
                });
                var images = getCheckedImages()
                addProduct(product, map);
            } else {

                var variants = product.product.variants;
                singles(variants, description, type, published, tag, weight, optionsAndImages);
            }
        });
    }
}


function getltdcommoditiesOption(product, productData) {
    var map = [];
    var options = [];
    var selectionCount = 0;
    
    if(typeof(productData.productVariantOptions) !== "undefined")
    {
        if(Object.keys(productData.productVariantOptions[0].optionValueMap).length > 1)
        {
            $.each(productData.productVariantOptions[0].optionValueMap,
                function(index, element)
                {
                    if(index.indexOf("dummy") < 0)
                    {
                        let index_split = index.split("#");

                        if(options.length < 1)
                        {
                            for (var i = 0; i < index_split.length; i++) 
                            {
                                let option_index = i+1;
                                let tmp_option = {
                                    name: "Option "+option_index,
                                    values: []
                                }

                                options[i] = tmp_option;
                            }
                        }

                        for (var i = 0; i < index_split.length; i++) 
                        {
                            if(options[i].values.find(element => element === index_split[i]) == undefined)
                            {
                                options[i].values.push(index_split[i]);
                            }
                        }
                    }
                }
            );
        }

        return {
            options : options,
            map : map
        };
    }

    if(!$.isEmptyObject(productData.childSkus)) {
        productData = productData.childSkus;
        var count = 0;

        for(let i = 1; i<4; i++) {
           if (productData[0].value[`picker${i}Title`]) {
               let option = {
                   name : productData[0].value[`picker${i}Title`].replace('Select ', ''),
                   values : []
               };
               let valueSet = new Set();
               for(let childSku of productData) {
                   valueSet.add(childSku.value[`picker${i}Value`]);
                   if(option.name.trim() == 'color'){
                       var obj = {
                           val : childSku.value[`picker${i}Value`],
                           img : 'https://www.ltdcommodities.com/'+childSku.value.largeImageUrl
                       };
                       map.push(obj);
                   }
               }
               option.values = Array.from(valueSet);

               options.push(option);
           }
        }


    }

    return {
        options : options,
        map : map
    };
}
