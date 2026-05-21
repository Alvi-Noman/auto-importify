if (window.location.href.indexOf("overstock") != -1) {
    var url = window.location.href.split('/');
    var ka = url[url.length-2];
    window.importifyOverstockProductData = "";
    $(document).ready(function() {

        var dp=$("body#product-page").length;
        var dp1 =$("body #product-page").length;
        var dp2 = $('h1[data-testid="product-name"]').length;
        if(dp>0 || dp1>0 || dp2 > 0){
            if ($(".product-title").length > 0 || $('h3[data-cy="product-title"]').length > 0 || $('h1[data-cy="product-title"]').length > 0 ||  $(".a-spacing-top-extra-large").length > 0 || $('#olpProductDetails').length>0 || $('h1[data-test="product-title"]').length > 0 || $('h1[data-testid="product-name"]').length > 0) {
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
                                name = $(".product-title >h1").text().trim();
                                if(!name){
                                    name = $('h3[data-cy="product-title"]').text()

                                }
                                if(!name){
                                    name = $('h1[data-cy="product-title"]').text()

                                }
                                if(!name){
                                    name = $('h1[data-test="product-title"]').text()

                                }
                                if(!name){
                                    name = $('h1[data-testid="product-name"]').text()

                                }

                                if(!name && _data.title) { name = _data.title; }

                                var images = [];
                                var arr2=[];
                                var pImg = $("div #imgTagWrapperId img").prop("src");
                                var page_data = "";

                                if($("#page script").length > 0)
                                {
                                    page_data = JSON.parse($("#page script").html());

                                    if(typeof(page_data[0].image) !== "undefined" && page_data[0].image.length > 0)
                                    {
                                        for(var i=0; i<page_data[0].image.length; i++)
                                        {
                                            images.push({
                                                   src: page_data[0].image[i]
                                               });
                                        }
                                    }
                                }

                                if(images.length < 1)
                                {
                                    $("body script[type='application/ld+json']").each(
                                        function()
                                        {
                                            if($(this).text().indexOf('"@type":"BreadcrumbList"') > -1)
                                            {
                                                var json_obj = JSON.parse($(this).text().trim());

                                                if(typeof(json_obj[1]) !== "undefined" && typeof(json_obj[1].image) !== "undefined")
                                                {
                                                    window.importifyOverstockProductData = json_obj;
                                                    for(var i=0; i< json_obj[1].image.length; i++)
                                                    {
                                                        images.push({
                                                           src: json_obj[1].image[i]
                                                        });
                                                    }
                                                }
                                            }
                                        }
                                    );
                                }

                                if(images.length < 1)
                                {
                                    if($(".thumb-frame").length>0) {
                                        $(".thumb-frame ul li ").each(function () {
                                            var img = $(this).data("zoom-image");
                                           if(img !== undefined && img.length) {
                                               images.push({
                                                   src: img
                                               });
                                           }
                                        });
                                    } else if($("#imageBlockThumbs").length>0) {
                                        $("#imageBlockThumbs  img").each(function () {
                                            var img = $(this).prop("src").split('._')[0] + '.jpg';
                                            images.push({
                                                src: img
                                            });
                                        });
                                    }else if($('#breadcrumbSection').next().find(">:first-child").length){
                                        $('#breadcrumbSection').next().find(">:first-child button img").each(function () {
                                            var img = $(this).prop("src");
                                            if(img.indexOf("_80.") > -1)
                                            {
                                                img = img.replace('_80', '_1000')

                                                images.push({
                                                    src: img
                                                });
                                            }
                                        });

                                    }

                                }

                                if(images.length < 1 && $("ul[data-testid='product-image-carousel-desktop']").length > 0)
                                {
                                    $("script[type='application/ld+json']").each(
                                        function()
                                        {
                                            if($(this).text().indexOf('"@type": "Product"') > -1 || $(this).text().indexOf('"@type":"Product"') > -1)
                                            {
                                                let json_obj = JSON.parse($(this).text().trim());
                                                window.importifyOverstockProductData = json_obj;

                                                if(typeof(json_obj.image) !== "undefined")
                                                {
                                                    if(json_obj.image.length > 0)
                                                    {
                                                        for (var i = 0; i < json_obj.image.length; i++)
                                                        {
                                                            images.push({
                                                                src: json_obj.image[i]
                                                            });
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    );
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

                                        var div = "";
                                        var main_image_select = "";
                                        $.each(images,function(i,v){
                                            if(typeof v.src != 'undefined') {
                                                if(i == 0)
                                                {
                                                    div += '<div style="" class = "'+i+' flexes main-image"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%; display:none;" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label>Click to change the main image</div>';
                                                }
                                                else
                                                {
                                                    div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                                                }
                                                main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
                                            }
                                        })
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
                                        gui_overstock(product,page_data);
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

function gui_overstock(product, product_data = "") {
    var _data = importifyExtractProductData();
    var supplier = $('#brand-name > a').text() || _data.vendor || '';
    $('#vendorIn').val(supplier);
    var price = 0;
    var cp=0;
    var myarray = [];

    if($(".monetary-price-value").length>0)
    {
        price = $(".monetary-price-value").attr('content');
        var myarray = price.split(' ');
        price=myarray[0].trim();
    }

    if(price == 0)
    {
        if($("span#product-price-price-container").length > 0)
        {
            price = $("span#product-price-price-container").text();
        }
    }

    if(price == 0 && window.importifyOverstockProductData !== "")
    {
        var pData = window.importifyOverstockProductData;

        // Old format: array with Product at index 1 (from BreadcrumbList JSON-LD)
        if(typeof(pData[1]) !== "undefined" && typeof(pData[1].offers) !== "undefined")
        {
            if(typeof(pData[1].offers.price) !== "undefined") { price = pData[1].offers.price; }
            if(typeof(pData[1].offers.lowPrice) !== "undefined") { price = pData[1].offers.lowPrice; }
        }

        // New format: direct Product object (from @type: "Product" JSON-LD)
        if(price == 0 && typeof(pData.offers) !== "undefined")
        {
            if(typeof(pData.offers.price) !== "undefined") { price = pData.offers.price; }
            if(typeof(pData.offers.lowPrice) !== "undefined") { price = pData.offers.lowPrice; }
        }
    }

    if(price == 0 && $("div[data-testid='product-selection-container']").length > 0)
    {
        price = $("div[data-testid='product-selection-container'] div[data-testid='product-price-container']").find("div[data-testid='product-price-amount']").text();
    }

    // Fallback: try __NEXT_DATA__ for price
    if(price == 0 && $("script#__NEXT_DATA__").length > 0)
    {
        try {
            var nextData = JSON.parse($("script#__NEXT_DATA__").text().trim());
            if(nextData.props && nextData.props.pageProps && nextData.props.pageProps.product && nextData.props.pageProps.product.pricing)
            {
                var pricing = nextData.props.pageProps.product.pricing;
                if(pricing.salePrice) { price = pricing.salePrice; }
                else if(pricing.currentPrice) { price = pricing.currentPrice; }
                else if(pricing.price) { price = pricing.price; }
            }
            // Alternative pageProps structure
            if(price == 0 && nextData.props && nextData.props.pageProps && nextData.props.pageProps.pricing)
            {
                var pricing = nextData.props.pageProps.pricing;
                if(pricing.salePrice) { price = pricing.salePrice; }
                else if(pricing.currentPrice) { price = pricing.currentPrice; }
                else if(pricing.price) { price = pricing.price; }
            }
        } catch(e) {}
    }

    // Fallback: scan all JSON-LD for Product with offers
    if(price == 0)
    {
        $("script[type='application/ld+json']").each(function() {
            if(price != 0) return;
            try {
                var jsonData = JSON.parse($(this).text().trim());
                // Could be array or single object
                var items = Array.isArray(jsonData) ? jsonData : [jsonData];
                for(var i = 0; i < items.length; i++) {
                    if(items[i]["@type"] === "Product" && items[i].offers) {
                        if(items[i].offers.price) { price = items[i].offers.price; break; }
                        if(items[i].offers.lowPrice) { price = items[i].offers.lowPrice; break; }
                    }
                }
            } catch(e) {}
        });
    }

    if(typeof(price) == "string")
    {
        price = importifyReplaceCurrency(price);
        price = importifyToFloat(price);
    }

    if(price == 0)
    {
        if(typeof(product_data) !== "string")
        {
            try { price = product_data[0].offers.price; } catch(e) {}
        }
    }

    if(!price) price = _data.price || 0;

    $("#shadow #nameAll").val(product.product.title);
    if($(".description").length>0)
    {
        $(".description a").remove();
        var desc = $(".description").html();
    }else if($('div[data-cy="description-details"]').length > 0){
        var desc = $('div[data-cy="description-details"]').html()
    }
    else if($("#description-height").length > 0)
    {
        let desc_html = $("#description-height").find("div").eq(1).find("div").eq(1).clone();
        var desc = $(desc_html).html();
    }
    else if($('button[data-testid="accordion-title-product-details"]').length > 0)
    {
        let desc_html = $('button[data-testid="accordion-title-product-details"]').parent().find('div[data-testid="side-by-side-container-left-content"]').find("div").eq(1).clone();
        var desc = $(desc_html).html();
    }


    if($("#accordion-product-overview").length > 0)
    {
        var tmp_element = $("#accordion-product-overview").clone();
        $(tmp_element).find("button[type='button']").remove();
        var desc = $(tmp_element).text().replaceAll("\n","<br>").trim();
    }

    if(!desc) desc = _data.description || '';

    if(localStorage.getItem('PriceMarkup')){
        price1=parseInt(localStorage.getItem('PriceMarkup'))*0.01*price;
        $('#costInShop').val(price);


        price_percentage_val=localStorage.getItem('PriceMarkup')
    }else{
        price_percentage_val=100
    }
    if(localStorage.getItem('ComparePrice')){
        compare_price_val=localStorage.getItem('ComparePrice')
    }else {
        compare_price_val=150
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
    if(price !== undefined && price.length) {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    addPriceMultipler();

    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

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
        if($.isEmptyObject(optionsAndImages.options)) {
            optionsAndImages = getOverstockOptions();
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
                })
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
        var var_price = '';
        var url = window.location.href.split('/');
        $('#sku_global').val(url[url.length-2]);

        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);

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
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
            var priceEnd = localStorage.getItem('PriceEnding');
            var supplier = '';
            if( $('#brand-name').length>0){
             supplier = $('#brand-name').html().replace('by','Store:');
            }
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

function  getOverstockOptions() {
    var map = [];
    var options = [];

    var utag_data = "";
    var product_details = "";

    // New Version for US
    if($("script#__NEXT_DATA__").length > 0)
    {
        var tmp_json_object = JSON.parse($("script#__NEXT_DATA__").text().trim());

        if(typeof(tmp_json_object.props) !== "undefined" && typeof(tmp_json_object.props.pageProps) !== "undefined" && typeof(tmp_json_object.props.pageProps.product) !== "undefined")
        {
            if(typeof(tmp_json_object.props.pageProps.product.facetGroups) !== "undefined" && tmp_json_object.props.pageProps.product.facetGroups.length > 0)
            {
                for(var i=0; i < tmp_json_object.props.pageProps.product.facetGroups.length; i++)
                {
                    var option = {
                        name: tmp_json_object.props.pageProps.product.facetGroups[i].groupDisplayName,
                        values: []
                    };

                    for(var k=0; k < tmp_json_object.props.pageProps.product.facets.length; k++)
                    {
                        if(tmp_json_object.props.pageProps.product.facetGroups[i].facetGroupId == tmp_json_object.props.pageProps.product.facets[k].groupId)
                        {
                            option.values.push(tmp_json_object.props.pageProps.product.facets[k].facetDisplayName);
                        }

                        if(tmp_json_object.props.pageProps.product.facetGroups[i].selectableByImage)
                        {
                            for(var j=0; j < tmp_json_object.props.pageProps.product.oViewerImages.length; j++)
                            {
                                if(tmp_json_object.props.pageProps.product.facets[k].oViewerImageId == tmp_json_object.props.pageProps.product.oViewerImages[j].id)
                                {
                                    var obj = {
                                        val: tmp_json_object.props.pageProps.product.facets[k].facetDisplayName,
                                        img: tmp_json_object.props.pageProps.config.cdnUrl+"/images/products/"+tmp_json_object.props.pageProps.product.oViewerImages[j].cdnPath
                                    };
                                    map.push(obj);
                                }
                            }
                        }
                    }

                    options.push(option);
                }
            }
        }
        else if(typeof(tmp_json_object.props) !== "undefined" && typeof(tmp_json_object.props.pageProps) !== "undefined" && typeof(tmp_json_object.props.pageProps.facetGroups) !== "undefined")
        {
            if(typeof(tmp_json_object.props.pageProps.facetGroups) !== "undefined" && tmp_json_object.props.pageProps.facetGroups.length > 0)
            {
                for(var i=0; i < tmp_json_object.props.pageProps.facetGroups.length; i++)
                {
                    var option = {
                        name: tmp_json_object.props.pageProps.facetGroups[i].displayName,
                        values: []
                    };

                    for (var j = 0; j < tmp_json_object.props.pageProps.facetGroups[i].facetOptions.length; j++)
                    {
                        option.values.push(tmp_json_object.props.pageProps.facetGroups[i].facetOptions[j].facetName);

                        // If there is an image we add it to the map
                        if(typeof(tmp_json_object.props.pageProps.facetGroups[i].facetOptions[j].facetImage) !== "undefined")
                        {
                            var obj = {
                                        val: tmp_json_object.props.pageProps.facetGroups[i].facetOptions[j].facetName,
                                        img: tmp_json_object.props.pageProps.facetGroups[i].facetOptions[j].facetImage
                                    };
                                    map.push(obj);
                        }
                    }

                    options.push(option);
                }
            }
        }
    }


    if(options.length > 0)
    {
        return {
            options : options,
            map : map
        };
    }


    $("#bd script").each(
        function()
        {
            if($(this).text().indexOf("var utag_data") > -1)
            {
                let start_pos = $(this).text().indexOf("{");
                utag_data = JSON.parse($(this).text().substring(start_pos));
            }

            if($(this).text().indexOf("window['product-details'].__data=") > -1)
            {
                let start_pos = $(this).text().indexOf("window['product-details'].__data=")+33;
                let end_pos = $(this).text().indexOf("const isProdRunLocally");
                let json_text = $(this).text().substring(start_pos,end_pos).trim().replaceAll(":undefined",':"undefined"');
                product_details = JSON.parse(json_text.substring(0,json_text.length-1));
            }
        }
    );

    if(typeof(utag_data) !=="string" && typeof(product_details) !== "string")
    {
        if(typeof(product_details.entities)!== "undefined" && typeof(product_details.entities.products[utag_data.product_id[0]])!== "undefined" && typeof(product_details.entities.optionBreakout)!== "undefined")
        {
            if(typeof(product_details.entities.optionBreakout.facetGroups)!== "undefined" )
            {
                for(const facet_item in product_details.entities.optionBreakout.facetGroups)
                {
                     var option = {
                        name: product_details.entities.optionBreakout.facetGroups[facet_item].groupDisplayName,
                        values: []
                    };

                    // Checking if we have Values for it
                    for(const facet_option in product_details.entities.optionBreakout.facets)
                    {
                        if(product_details.entities.optionBreakout.facetGroups[facet_item].facetGroupId == product_details.entities.optionBreakout.facets[facet_option].groupId)
                        {
                            option.values.push(product_details.entities.optionBreakout.facets[facet_option].facetDisplayName);



                            // Checking if For the Current Option we can assign an image for mapping
                            if(typeof(product_details.entities.products[utag_data.product_id[0]].options) !== "undefined" && product_details.entities.optionBreakout.facetGroups[facet_item].selectableByImage)
                            {
                                for(const product_option in product_details.entities.products[utag_data.product_id[0]].options)
                                {
                                    if(product_details.entities.products[utag_data.product_id[0]].options[product_option].decription.indexOf(product_details.entities.optionBreakout.facets[facet_option].facetDisplayName) > -1)
                                    {
                                        if(typeof(product_details.entities.products[utag_data.product_id[0]].options[product_option].oViewerImagesIds) !== "undefined")
                                        {
                                            for(const image_item in product_details.entities.products[utag_data.product_id[0]].images)
                                            {
                                                if(product_details.entities.products[utag_data.product_id[0]].images[image_item].id == product_details.entities.products[utag_data.product_id[0]].options[product_option].oViewerImagesIds)
                                                {
                                                    var obj = {
                                                        val: product_details.entities.optionBreakout.facets[facet_option].facetDisplayName,
                                                        img: product_details.entities.products[utag_data.product_id[0]].images[image_item].large.imageUrl
                                                    };
                                                    map.push(obj);
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    options.push(option);
                }
            }
        }
    }

    if(options.length > 0)
    {
        return {
            options : options,
            map : map
        };
    }

    if($('#optbreakout .facets.tabs .facet.tab ').length){
        var option = {
            name: 'size',
            values: []
        };
        $('#optbreakout .facets.tabs .facet.tab').each(function () {
            if($(this).find('.name').length) {
                option.values.push($(this).find('.name').text().trim());
            }
        });
        options.push(option);
    }

    if($('.facets.thumbnails .facet.thumbnail').length){
        var option = {
            name: 'color',
            values: []
        };
        $('.facets.thumbnails .facet.thumbnail').each(function () {
            if($(this).find('img').length) {
                option.values.push($(this).find('img').attr('alt'));
                var obj = {
                    val: $(this).find('img').attr('alt'),
                    img: $(this).find('img').attr('src').replace('_80','')
                };
                map.push(obj);
            }
        })
        options.push(option);
    }
    if(!options.length){
        if($('.controls-section div[data-cy="facets"] button img').length){
            var option = {
                name: 'color',
                values: []
            };
            $('.controls-section div[data-cy="facets"] button img').each(function () {
                option.values.push($(this).attr('alt'));
                var obj = {
                    val: $(this).attr('alt'),
                    img: $(this).attr('src').replace('_80','')
                };
                map.push(obj);


            })
            options.push(option)


        }else if($('.controls-section div[data-cy="facets"] button').length){

            var option = {
                name: 'size',
                values: []
            };
            $('.controls-section div[data-cy="facets"] button').each(function () {
                if(!$(this).find('img').length){
                    option.values.push($(this).text());
                }
            })
            options.push(option)
        }


    }

    return {
        options : options,
        map : map
    };
}
