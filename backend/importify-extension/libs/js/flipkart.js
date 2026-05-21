/**
 * Created by User on 5/24/2018.
 */
if (href.indexOf("flipkart") != -1) {

var flipkartParsedData;

    $(document).ready(function() {
        var url = window.location.href.split('pid=')[1];
        if(url !== undefined){
            var ka = url.split('&')[0]
        }

        var dp=$("body.nsGi9O").length;
        var dp1 =$("body").length;
        if(dp>0 || ka){
            if ($("._33MqSN").length ||("._3eAQiD").length || $("#title span#ebooksProductTitle").length
                || $(".a-spacing-top-extra-large").length || $('#olpProductDetails').length) {
                addBtn();
                addMsgBox();
                $("body").on("click", "#addBtnCon", function() {
                    importifySwitchAddButtonLoader();
                    chrome.runtime.sendMessage({
                        command : "checkLogin",

                        },function (result) {

                            if(!result.login)
                            {
                                var store_platform = result.store_platform;
                               $.get(window.location.href, function (data) {
                                    if(data.indexOf("window.__INITIAL_STATE__ = ") > -1)
                                    {
                                        let json_start = data.indexOf("window.__INITIAL_STATE__ = ")+27;
                                        let json_end = data.indexOf("</script>", json_start)-1;
                                        let json_string = data.substring(json_start,json_end);
                                        let json_obj;
                                        try { json_obj = JSON.parse(json_string); } catch(e) { console.error('Importify: Failed to parse Flipkart JSON', e); return; }

                                        var flipkartData = {};
                                        if(typeof(json_obj.pageDataV4) !== "undefined")
                                        {
                                            flipkartData.page_data = json_obj.pageDataV4;
                                        }
                                        else if(typeof(json_obj.multiWidgetState) !== "undefined" && typeof(json_obj.multiWidgetState.pageDataResponse) !== "undefined")
                                        {
                                            flipkartParsedData = parseFlipkartJson(json_obj);
                                        }

                                        $('#addBtnCon').hide();
                                        $(".importify-processing-btn").remove();
                                        var _data = importifyExtractProductData();
                                        var name = "";
                                        var images = [];

                                        if(typeof(flipkartParsedData) !== "undefined")
                                        {
                                            name    = flipkartParsedData['name'];
                                            images  = flipkartParsedData['images'];

                                            // DOM fallback if JSON parsing found no images
                                            if(images.length < 1)
                                            {
                                                images = getFlipkartImages();
                                            }
                                        }
                                        else
                                        {
                                            name = flipkartData.page_data.page.pageData.pageContext.titles.title;
                                            images = getFlipkartImages();
                                        }

                                        if(images.length < 1 && typeof(flipkartData.page_data) !== "undefined" && typeof(flipkartData.page_data.page) !== "undefined")
                                        {
                                            if(typeof(flipkartData.page_data.page.pageData.pageContext.imageUrl) !== "undefined")
                                            {
                                                if(flipkartData.page_data.page.pageData.pageContext.imageUrl.length > 0)
                                                {
                                                    images.push({src : flipkartData.page_data.page.pageData.pageContext.imageUrl.replace("?q={@quality}","").replace("{@width}/{@height}/","").replace("http://rukmini1","https://rukminim1")});
                                                }
                                            }
                                        }
                                        if(!name) name = _data.title || '';
                                        if(!images.length && _data.images && _data.images.length) images = _data.images;
                                        if (name && images.length) {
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
                                                gui_flipkart(product, flipkartData.page_data);
                                            });
                                        }
                                    }
                                    else
                                    {
                                        $('#addBtnCon').hide();
                                        $(".importify-processing-btn").remove();
                                        createMenu('unset', result.message)

                                    }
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
    });
}

function gui_flipkart(product, page_data) {
    var _data = importifyExtractProductData();
    if(typeof(flipkartParsedData) !== "undefined")
    {
        var price = flipkartParsedData['price'];
    }
    else
    {
        var price = page_data.page.pageData.pageContext.pricing.finalPrice.decimalValue;
    }
    if(!price) price = _data.price || 0;

    $("#shadow #nameAll").val(product.product.title);
    var desc = "";

    if(typeof(flipkartParsedData) !== "undefined")
    {
        desc = flipkartParsedData['desc'];
    }

    if(desc.length < 1 && typeof(page_data) !== "undefined" && typeof(page_data.page) !== "undefined" && typeof(page_data.page.data) !== "undefined")
    {
        for(var data_item in page_data.page.data)
        {
            for(var j=0; j < page_data.page.data[data_item].length; j++)
            {
                if(page_data.page.data[data_item][j].slotType == "WIDGET" && page_data.page.data[data_item][j].widget.type == "PRODUCT_DETAILS")
                {
                    if(typeof(page_data.page.data[data_item][j].widget.data)!== "undefined" && typeof(page_data.page.data[data_item][j].widget.data.renderableComponent)!== "undefined" && typeof(page_data.page.data[data_item][j].widget.data.renderableComponent.value)!== "undefined" && typeof(page_data.page.data[data_item][j].widget.data.renderableComponent.value.details)!== "undefined")
                    {
                        if(typeof(page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification) !== "undefined" && page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification.length > 0 )
                        {
                            desc = "<ul>";
                            for (var k = 0; k< page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification.length; k++) 
                            {
                                desc += "<li><strong>"+page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification[k].name+"</strong>";

                                if(typeof(page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification[k].values) !== "undefined" && page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification[k].values.length > 0)
                                {
                                    desc += " "+page_data.page.data[data_item][j].widget.data.renderableComponent.value.specification[k].values[0];
                                }

                                desc += "<li>";
                            }

                            desc += "</ul><br>";
                        }

                        if(page_data.page.data[data_item][j].widget.data.renderableComponent.value.details)
                        {
                            desc += page_data.page.data[data_item][j].widget.data.renderableComponent.value.details;
                        }
                    }
                }

                if(desc.length < 1 && page_data.page.data[data_item][j].slotType == "WIDGET" && page_data.page.data[data_item][j].widget.type == "TEXT" && typeof(page_data.page.data[data_item][j].widget.viewType) !== "undefined" && page_data.page.data[data_item][j].widget.viewType == "description")
                {
                    if(typeof(page_data.page.data[data_item][j].widget.data)!== "undefined" && typeof(page_data.page.data[data_item][j].widget.data.renderableComponents)!== "undefined")
                    {
                        if(typeof(page_data.page.data[data_item][j].widget.data.renderableComponents[0])!== "undefined" && typeof(page_data.page.data[data_item][j].widget.data.renderableComponents[0].value)!== "undefined" && typeof(page_data.page.data[data_item][j].widget.data.renderableComponents[0].value.text)!== "undefined")
                        desc = page_data.page.data[data_item][j].widget.data.renderableComponents[0].value.text;
                    }
                }
            }
        }
    }

    
    if(desc.length < 1 && typeof(page_data) !== "undefined" && typeof(page_data.page) !== "undefined" && typeof(page_data.page.pageData) !== "undefined")
    {
        if(typeof(page_data.page.pageData.seoData) !== "undefined")
        {
            desc = page_data.page.pageData.seoData.seo.description;
        }
    }

    if($('._3dtsli').length){
        $('._2KpZ6l._1FH0tX').click()
        desc = $('._3dtsli').html()
    }
    var info = desc;
    if(typeof(price) == "string" && price.length)
    {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    else if(typeof(price) == "number")
    {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    addPriceMultipler();

    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        localStorage.setItem("importify_default_description",desc);
        try {
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            if(custom_desc_data.id != "default_desc")
            {
                desc = replaceCustomDesc(custom_desc_data);
            }
        } catch(e) { console.error('Importify: Failed to parse custom description', e); }
    }
    else
    {
        localStorage.setItem("importify_default_description",desc);
    }
    
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    // if($("#shadow #description").find('img').length){
    //     $("#shadow #description").find('img').each(function () {
    //         $(this).remove();
    //     })
    // }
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

    var title = product.product.title;
    if(show == true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        // var optionsAndImages = getAliOptions(product);
        if(typeof(flipkartParsedData) !== "undefined")
        {
            var optionsAndImages        = {};
            optionsAndImages.map        = flipkartParsedData['map'];
            optionsAndImages.options    = flipkartParsedData['options'];
        }
        else
        {
            var optionsAndImages = getFlipkartOptions(page_data);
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
        ImportifyVariantHandler.register(product, optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
        var url = window.location.href.split('pid=')[1];
        if(url) {
            $('#sku_global').val(url.split('&')[0]);
        }
        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);
        if(!$('#vendorIn').val() && _data.vendor) $('#vendorIn').val(_data.vendor);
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

function getFlipkartTitle() {
    var name = '';
    if($("#title span#ebooksProductTitle").length ) {
        name = $("#title span#ebooksProductTitle").text().trim();
    } else if($("._3eAQiD").length) {
        name = $("._3eAQiD").text().trim();
    }  else if($("._35KyD6").length) {
        name = $("._35KyD6").text().trim();
    }
    else if($("body h1").length > 0)
    {
        name = $("body h1").find("span").eq(1).text().trim();
    }
    return name;
}

function getFlipkartImages() {
    var images=[];

    if($(".productSmallPic  ul li").length) {
        $(".productSmallPic  ul li").each(function () {
            var img = '';
            if($(this).find('a').length) {
                img = $(this).find('a').attr('data-middleimg');
                if(img !== undefined && img.length) {
                    img = $(this).find('a').attr('href');
                }
            }
            if(img && img.length > 0) {
                img = img.replace('2000/2000/','');
                images.push({
                    src: img
                });
            }
        });
    }else if($("._3aYEat").length) {
        if($('._3aYEat ul li ._1kJJoT').length) {
            $("._3aYEat ul li ._1kJJoT").each(function () {
                var nkar = $(this).css("background-image").replace('128/128/','');
                var img = nkar.split('.jpeg')[0] + '.jpeg';
                img = img.replace('url("','').replace('")','');
                images.push({
                    src: img
                });
            });
        } else if($('._3aYEat ul li ._2_AcLJ').length) {
            $("._3aYEat ul li ._2_AcLJ").each(function () {
                var nkar = $(this).css("background-image").replace('128/128/','');
                var img = nkar.split('.jpeg')[0] + '.jpeg';
                img = img.replace('url("','').replace('")','');
                images.push({
                    src: img
                });
            });
        }
    } else if($(".sfescn").length) {
        $(".sfescn").each(function () {
            var img = $(this).attr('src');
            images.push({
                src: img
            });
        });
    }
    else if($("._3li7GG").length > 0)
    {
        if($("._3li7GG ul").length > 0)
        {
            $("._3li7GG ul li").each(
                function()
                {
                    if($(this).find("img").length > 0)
                    {
                        var nkar = $(this).find("img").attr("src").replace('128/128/','');
                        var img = nkar.split('.jpeg')[0] + '.jpeg';
                        images.push({
                            src: img
                        });
                    }
                }
            );
        }
        else
        {
            $("._3li7GG").find("div").each(
                function()
                {
                    if(typeof($(this).attr("style")) !== "undefined" && $(this).attr("style").indexOf("background-image") > -1)
                    {
                        var nkar = $(this).css("background-image").replace('128/128/','');
                        var img = nkar.split('.jpeg')[0] + '.jpeg';
                        img = img.replace('url("','').replace('")','');
                        images.push({
                            src: img
                        });
                    }
                }
            );
        }
    }
    else if($(".ZqtVYK li").length > 0)
    {
        $(".ZqtVYK li").each(
            function()
            {
                var img = $(this).find("img").attr('src').replace("128/128/","").split("?");
                images.push({
                    src: img[0]
                });
            }
        );
    }
    return images;
}

function getFlipkartPrice() {
    var price = 0;
    var cp=0;
    var myarray = [];

    if($("._37U4_g").length)
    {
        price = $("._37U4_g").text().replace(/[!"#$£₹CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

        var myarray = price.split('-');
        price=myarray[0].replace(",","").trim();

    }
    if($('.guild_priceblock_value').text()!=''){
        price = $(".guild_priceblock_value").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim()
        var myarray = price.split('-');
        price=myarray[0].replace(",","").trim()
    } else if($("#priceblock_dealprice").length>0)
    {
        price = $("#priceblock_dealprice").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

        var myarray = price.split('-');
        price=myarray[0].replace(",","").trim();
    }
    if(price == 0 && $("#tmmSwatches .a-color-base .a-color-price").length > 0){

        price = $("#tmmSwatches .a-color-base .a-color-price").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        var myarray = price.split('-');
        price=myarray[0].replace(",","").trim();
    }

    if(price == 0 && $("._3iZgFn ._3qQ9m1").length){
            price = $("._3iZgFn ._3qQ9m1").text().replace(/[^0-9.]/g, "").trim();
            var myarray = price.split('-');
            price=myarray[0].replace(",","").trim();
    }
    return price;
}

function getFlipkartOptions(pageData)
{
    var map = [];
    var options = [];

    $.each(pageData.page.data,
        function(index,element)
        {
            for(var i = 0; i< element.length; i++)
            {
                if(element[i].slotType == "WIDGET")
                {
                    if(element[i].widget.type == "COMPOSED_SWATCH")
                    {
                        if(element[i].widget.data.swatchComponent !== null)
                        {
                            // Getting the data for the element
                            if(element[i].widget.data.swatchComponent.value.attributes.length > 0)
                            {
                                for(var j=0; j<element[i].widget.data.swatchComponent.value.attributes.length; j++)
                                {
                                    if(element[i].widget.data.swatchComponent.value.attributes[j].text.toLowerCase() == "color")
                                    {
                                        var tmp_option = {
                                                name : element[i].widget.data.swatchComponent.value.attributes[j].text,
                                                values : []
                                            };

                                        if(typeof(element[i].widget.data.swatchComponent.value.attributeOptions[j]) !== "undefined")
                                        {
                                            for(var k = 0; k < element[i].widget.data.swatchComponent.value.attributeOptions[j].length; k++)
                                            {
                                                tmp_option.values.push(element[i].widget.data.swatchComponent.value.attributeOptions[j][k].value);

                                                if(typeof(element[i].widget.data.swatchComponent.value.attributeOptions[j][k].imageUrl) !== "undefined")
                                                {
                                                    var tmp_map = {
                                                        val : element[i].widget.data.swatchComponent.value.attributeOptions[j][k].value,
                                                        img : element[i].widget.data.swatchComponent.value.attributeOptions[j][k].imageUrl.replace("?q={@quality}","").replace("{@width}/{@height}/","").replace("http://rukmini1","https://rukminim1")
                                                    }
                                                    map.push(tmp_map);
                                                }
                                            }
                                        }

                                        if(tmp_option.values.length > 0)
                                        {
                                            options.push(tmp_option);
                                        }
                                    }

                                    if(element[i].widget.data.swatchComponent.value.attributes[j].text.toLowerCase() == "size" || element[i].widget.data.swatchComponent.value.attributes[j].text.toLowerCase().indexOf("size") > -1 || element[i].widget.data.swatchComponent.value.attributes[j].text.toLowerCase().indexOf("quantity") > -1)
                                    {
                                        var tmp_option = {
                                                name : element[i].widget.data.swatchComponent.value.attributes[j].text,
                                                values : []
                                            };

                                        if(typeof(element[i].widget.data.swatchComponent.value.attributeOptions[j]) !== "undefined")
                                        {
                                            for(var k = 0; k < element[i].widget.data.swatchComponent.value.attributeOptions[j].length; k++)
                                            {
                                                tmp_option.values.push(element[i].widget.data.swatchComponent.value.attributeOptions[j][k].value);
                                            }
                                        }

                                        if(tmp_option.values.length > 0)
                                        {
                                            options.push(tmp_option);
                                        }
                                    }
                                }
                            }
                            return true;
                        }

                        if(element[i].widget.data.singleAttributeSwatch !== null)
                        {
                            if(element[i].widget.data.singleAttributeSwatch.value.attributes[0].text.toLowerCase() == "color")
                            {
                                var tmp_option = {
                                        name : element[i].widget.data.singleAttributeSwatch.value.attributes[0].text,
                                        values : []
                                    };

                                if(typeof(element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0]) !== "undefined")
                                {
                                    for(var k = 0; k < element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0].length; k++)
                                    {
                                        tmp_option.values.push(element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].value);

                                        if(typeof(element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].imageUrl) !== "undefined")
                                        {
                                            var tmp_map = {
                                                val : element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].value,
                                                img : element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].imageUrl.replace("?q={@quality}","").replace("{@width}/{@height}/","").replace("http://rukmini1","https://rukminim1")
                                            }
                                            map.push(tmp_map);
                                        }
                                    }
                                }

                                if(tmp_option.values.length > 0)
                                {
                                    options.push(tmp_option);
                                }
                            }
                        }
                        else
                        {
                            var tmp_option = {
                                    name : element[i].widget.data.singleAttributeSwatch.value.attributes[0].text,
                                    values : []
                                };

                            if(typeof(element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0]) !== "undefined")
                            {
                                for(var k = 0; k < element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0].length; k++)
                                {
                                    tmp_option.values.push(element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].value);

                                    if(typeof(element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].imageUrl) !== "undefined")
                                    {
                                        var tmp_map = {
                                            val : element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].value,
                                            img : element[i].widget.data.singleAttributeSwatch.value.attributeOptions[0][k].imageUrl.replace("?q={@quality}","").replace("{@width}/{@height}/","").replace("http://rukmini1","https://rukminim1")
                                        }
                                        map.push(tmp_map);
                                    }
                                }
                            }

                            if(tmp_option.values.length > 0)
                            {
                                options.push(tmp_option);
                            }
                        }
                        
                    }
                }
            }
        }
    );

    return {
        options : options,
        map : map
    };
}

function parseFlipkartJson(json_obj)
{
    var output = [];
    output['images']    = [];
    output['name']      = "";
    output['price']     = 0;
    output['desc']      = "";
    output['options']   = [];
    output['map']       = [];

    if(typeof(json_obj.multiWidgetState) !== "undefined" && typeof(json_obj.multiWidgetState.pageDataResponse) !== "undefined")
    {
        output['name'] = json_obj.multiWidgetState.pageDataResponse.seoData.schema[0].name;
        output['price'] = json_obj.multiWidgetState.pageDataResponse.seoData.schema[0].offers.price;

        // Checking widgets
        if(typeof(json_obj.multiWidgetState.widgetsData) !== "undefined" && typeof(json_obj.multiWidgetState.widgetsData.slots) !== "undefined" && json_obj.multiWidgetState.widgetsData.slots.length > 0)
        {
            for (var i = 0; i < json_obj.multiWidgetState.widgetsData.slots.length; i++)
            {
                var slotWidget = json_obj.multiWidgetState.widgetsData.slots[i].slotData.widget;

                // Images: match any MULTIMEDIA widget
                if(json_obj.multiWidgetState.widgetsData.slots[i].slotData.slotType == "WIDGET" && typeof(slotWidget.widgetName) !== "undefined" && slotWidget.widgetName.indexOf("MULTIMEDIA") > -1)
                {
                    if(typeof(slotWidget.data) !== "undefined" && typeof(slotWidget.data.dlsData) !== "undefined" && typeof(slotWidget.data.dlsData.multiMediaViewData_0) !== "undefined")
                    {
                        $(slotWidget.data.dlsData.multiMediaViewData_0.value).each(
                            function(index, value)
                            {
                                if(typeof(value.value.image_0) !== "undefined" && typeof(value.value.image_0.value) !== "undefined" && typeof(value.value.image_0.value.selected) !== "undefined" && typeof(value.value.image_0.value.selected.value) !== "undefined" && typeof(value.value.image_0.value.selected.value.dynamicImageUrl) !== "undefined")
                                {
                                    output['images'].push({src : value.value.image_0.value.selected.value.dynamicImageUrl.replace("{@quality}","75").replace("{@width}/{@height}/","800/800/").replace("http://rukmini1","https://rukminim1")});
                                }
                            }
                        );
                    }
                }

                // Description
                if(json_obj.multiWidgetState.widgetsData.slots[i].slotData.slotType == "WIDGET" && slotWidget.widgetName == "ATLAS_RICH_PRODUCT_DETAILS_VERTICAL_LIST")
                {
                    if(typeof(slotWidget.data) !== "undefined" && typeof(slotWidget.data.dlsData) !== "undefined" && typeof(slotWidget.data.dlsData.rpd_tab_showcase_vertical_list_0) !== "undefined")
                    {
                        output['desc'] = "<ul>";

                        if(typeof(slotWidget.data.dlsData.rpd_tab_showcase_vertical_list_0.value.rpd_specifications_grid_layout_1) !== "undefined" && typeof(slotWidget.data.dlsData.rpd_tab_showcase_vertical_list_0.value.rpd_specifications_grid_layout_1.value.gridData_0) !== "undefined")
                        {
                            var gridData = slotWidget.data.dlsData.rpd_tab_showcase_vertical_list_0.value.rpd_specifications_grid_layout_1.value.gridData_0.value;

                            if(gridData.length > 1)
                            {
                                $(gridData).each(
                                    function(index_specs, value_specs)
                                    {
                                        if(typeof(value_specs.value.rpd_grid_0) !== "undefined" && typeof(value_specs.value.rpd_grid_0.value.gridData_0) !== "undefined")
                                        {
                                            $(value_specs.value.rpd_grid_0.value.gridData_0.value).each(
                                                function(index,value)
                                                {
                                                    if(typeof(value.value.label_0) !== "undefined" && typeof(value.value.label_1) !== "undefined")
                                                    {
                                                        output['desc'] += "<li><strong>"+value.value.label_0.value.text+"&nbsp;:</strong>"+value.value.label_1.value.text+"</li>";
                                                    }
                                                }
                                            );
                                        }
                                    }
                                );
                            }
                            else if(gridData.length == 1 && typeof(gridData[0].value.rpd_grid_0) !== "undefined")
                            {
                                $(gridData[0].value.rpd_grid_0.value.gridData_0.value).each(
                                    function(index,value)
                                    {
                                        if(typeof(value.value.label_0) !== "undefined" && typeof(value.value.label_1) !== "undefined")
                                        {
                                            output['desc'] += "<li><strong>"+value.value.label_0.value.text+"&nbsp;:</strong>"+value.value.label_1.value.text+"</li>";
                                        }
                                    }
                                );
                            }
                        }

                        output['desc'] += "</ul>";
                    }
                }

                // Size selector
                if(json_obj.multiWidgetState.widgetsData.slots[i].slotData.slotType == "WIDGET" && slotWidget.viewType == "size-selector-view-wrapper")
                {
                    if(typeof(slotWidget.data) !== "undefined" && typeof(slotWidget.data.dlsData) !== "undefined" && typeof(slotWidget.data.dlsData['size-selector-view_0']) !== "undefined")
                    {
                        var tmp_option = {
                            name : "Size",
                            values : []
                        };

                        $(slotWidget.data.dlsData['size-selector-view_0'].value.scrollToListData_0.value).each(
                            function(index, value)
                            {
                                tmp_option.values.push(value.value.label_0.value.text);
                            }
                        );

                        if(tmp_option.values.length > 0)
                        {
                            output['options'].push(tmp_option);
                        }
                    }
                }

                // Color selector
                if(json_obj.multiWidgetState.widgetsData.slots[i].slotData.slotType == "WIDGET" && slotWidget.viewType == "variant-selector-image-view-wrapper")
                {
                    if(typeof(slotWidget.data) !== "undefined" && typeof(slotWidget.data.dlsData) !== "undefined" && typeof(slotWidget.data.dlsData['variant-selector-image-view_0']) !== "undefined")
                    {
                        var tmp_option = {
                            name : "Color",
                            values : []
                        };

                        $(slotWidget.data.dlsData['variant-selector-image-view_0'].value.horizontalListData_0.value).each(
                            function(index, value)
                            {
                                tmp_option.values.push(value.value.trackerData_0.tracking.contentTitle);

                                if(typeof(value.value.image_0) !== "undefined")
                                {
                                    var tmp_map =
                                    {
                                        val : value.value.trackerData_0.tracking.contentTitle,
                                        img : value.value.image_0.value.dynamicImageUrl.replace("?q={@quality}","").replace("{@width}/{@height}/","").replace("http://rukmini1","https://rukminim1")
                                    }
                                    output['map'].push(tmp_map);
                                }
                            }
                        );

                        if(tmp_option.values.length > 0)
                        {
                            output['options'].push(tmp_option);
                        }
                    }
                }

                // Other variant selector
                if(json_obj.multiWidgetState.widgetsData.slots[i].slotData.slotType == "WIDGET" && slotWidget.viewType == "variant-selector-details-view-wrapper")
                {
                    if(typeof(slotWidget.data) !== "undefined" && typeof(slotWidget.data.dlsData) !== "undefined" && typeof(slotWidget.data.dlsData['variant-selector-details-view_0']) !== "undefined")
                    {
                        var tmp_option = {
                            name : slotWidget.data.dlsData['variant-selector-details-view_0'].value['selector-header_0'].value.label_0.value.text.replace(":","").trim(),
                            values : []
                        };

                        $(slotWidget.data.dlsData['variant-selector-details-view_0'].value.scrollToListData_0.value).each(
                            function(index, value)
                            {
                                tmp_option.values.push(value.value.label_0.value.text);
                            }
                        );

                        if(tmp_option.values.length > 0)
                        {
                            output['options'].push(tmp_option);
                        }
                    }
                }
            }
        }
    }

    // Fallback: get image from SEO schema data
    if(output['images'].length < 1 && typeof(json_obj.multiWidgetState) !== "undefined" && typeof(json_obj.multiWidgetState.pageDataResponse) !== "undefined" && typeof(json_obj.multiWidgetState.pageDataResponse.seoData) !== "undefined" && typeof(json_obj.multiWidgetState.pageDataResponse.seoData.schema) !== "undefined" && json_obj.multiWidgetState.pageDataResponse.seoData.schema.length > 0)
    {
        var schema = json_obj.multiWidgetState.pageDataResponse.seoData.schema[0];
        if(typeof(schema.image) !== "undefined")
        {
            if(Array.isArray(schema.image))
            {
                for(var si = 0; si < schema.image.length; si++)
                {
                    output['images'].push({src : schema.image[si].replace("{@quality}","75").replace("{@width}/{@height}/","800/800/").replace("http://rukmini1","https://rukminim1")});
                }
            }
            else if(typeof(schema.image) === "string" && schema.image.length > 0)
            {
                output['images'].push({src : schema.image.replace("{@quality}","75").replace("{@width}/{@height}/","800/800/").replace("http://rukmini1","https://rukminim1")});
            }
        }
    }

    return output;
}