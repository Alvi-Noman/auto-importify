/* tmart */
var importifyAlibabaOptionMap = [];
var importifyAlibabaVariantMap = [];
var importifyAlibabaPriceMap = false;
var importifyAlibabaVersion2 = false;
var importifyAlibabaProductData = [];
var importifyAlibabaExtendedDescription;

if (window.location.href.indexOf("tmart") != -1) {

    function gui_tmart(product) {
        var _data = importifyExtractProductData();

        var price = 0;
        var cp=0;
        var myarray = [];

        if($(".J_pprice > .font-light-red").length>0)
        {
            price = $(".J_pprice > .font-light-red").text().replace(/[!"#$£CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

            myarray = price.split('  ');
            price=myarray[0].replace(",","").trim();
        }
        if($('.guild_priceblock_value').text()!=''){
            price = $(".guild_priceblock_value").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim()
            myarray = price.split('-');
            price=myarray[0].replace(",","").trim();

        } else if($("#priceblock_dealprice").length>0)
        {

            price = $("#priceblock_dealprice").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

            myarray = price.split('-');
            price=myarray[0].replace(",","").trim();
        }
        if(price == 0 && $("#tmmSwatches .a-color-base .a-color-price").length  > 0){

            price = $("#tmmSwatches .a-color-base .a-color-price").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            myarray = price.split('-');
            price=myarray[0].replace(",","").trim();
        }

        if(!product.product.title) product.product.title = _data.title || '';
        $("#shadow #nameAll").val(product.product.title);
        if($("#description").length >0)
        {
            $("#description a").remove();
            var desc = $("#description").html();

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

        var info = desc;
        if(!price) price = _data.price || 0;
        if(price.toString().length) {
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

        if (localStorage.pVendor) {
            $("#shadow #vendorIn").val(localStorage.pVendor);
        }
        if(!$('#shadow #vendorIn').val() && _data.vendor) $('#shadow #vendorIn').val(_data.vendor);

        if (localStorage.pWeight) {
            $("#shadow #weightIn").val(localStorage.pWeight);
        }
        var show = true;
        var new_images = Array.from(product.product.images);
        var const_price = price;
        var title = product.product.title;
        if(show==true){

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
            var url = window.location.href.split('_p');
            $('#sku_global').val(url[url.length-1].split('.')[0]);
            if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);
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
            ImportifyVariantHandler.register(product, optionsAndImages);
            if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
            importifyCheckProductOverride();
            $("body").on("click", "#shadow #addBtnSec", function() {
                if($('#price_switch:checked').length && !$('.include_variant:checked').length){
                createMenu('unset','Select at-least 1 variant to import');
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

    $(document).ready(function() {
        var url = window.location.href.split('_p');
        var ka = url[url.length-1].split('.')[0];

        var dp=$("body.J_prodcut_left").length;
        var dp1 =$("body .J_prodcut_left").length;
        if(dp>0 || dp1>0){
            if ($(".J_ppname").length  > 0 || $("#title span#ebooksProductTitle").length  > 0 || $(".a-spacing-top-extra-large").length  > 0 || $('#olpProductDetails').length >0) {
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
                            if($("#title span#ebooksProductTitle").length  > 0 ) {

                                var name = $("#title span#ebooksProductTitle").text().trim();

                            } else  name = $(".J_ppname").text().trim();
                            var images = [];
                            var arr2=[];
                            var pImg = $("div #imgTagWrapperId img").prop("src");

                            if($("#products_image_box").length >0) {
                                $("#products_image_box li:not('.hover') img").each(function () {
                                    var nkar =$(this).data("large").replace('//','');
                                    var url = nkar.split('._')[0];
                                    var img ='http://' + url.split('?')[0];
                                    images.push({
                                        src: img
                                    });
                                });
                            } else if($("#imageBlockThumbs").length >0) {
                                $("#imageBlockThumbs  img").each(function () {
                                    var img = $(this).prop("src").split('._')[0] + '.jpg';
                                    images.push({
                                        src: img
                                    });
                                });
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
                                }
                                //alert(product);
                                var store_platform = result.store_platform;
                                $.get(chrome.runtime.getURL('/views/gui.html'), function(data) {
                                    $("body").append(data);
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
                                    gui_tmart(product);
                                });
                            }
                        }
                        else
                        {
                            $('#addBtnCon').hide();
                            $(".importify-processing-btn").remove();
                            createMenu('unset',result.message);
                        }
                    }
                );

                });
            }
        }
    });
}

/* alibaba */
else if (window.location.href.indexOf("alibaba") != -1)  
{
    function  getAlibabaPrice() {
        // Legacy DOM fallback — only called when window.detailData is not available
        // All old selectors removed (dead on current Alibaba)
        var price = 0;

        if(typeof(price) == "string")
        {
            price = importifyReplaceCurrency(price);
            price = importifyToFloat(price);
        }

        return price;
    }
    function gui_alibaba(product)
    {
        var _data = importifyExtractProductData();
        if(window.location.href.indexOf("aliexpress") >-1 || window.location.href.indexOf("banggood") >-1 || window.location.href.indexOf("alibaba") >-1 || window.location.href.indexOf("dhgate") >-1 || window.location.href.indexOf("taobao") >-1 || window.location.href.indexOf("tmall") > -1)
        {
            $('#full_description_check').parent().attr("style","");

        }

        var price = 0;
        var cp = 0;
        var myarray = [];
        var  desc;
        if(!product.product.title) product.product.title = _data.title || '';
        $("#shadow #nameAll").val(product.product.title);
        var details_win = $('#richTextContainer');
        var details_table = $('#richTextContainer > table');

        if(window.importifyAlibabaVersion2)
        {
            desc = importifyAlibabaProductData["description"];
            price = importifyAlibabaProductData["price"];
        }
        else
        {
            desc = setAlibabaSpecs(true);
            price = getAlibabaPrice();
        }


        if(desc.length < 1)
        {
            if($('.aliDataTable').length) {
                desc = $('.aliDataTable').html()

            } else if($("#J-product-detail").length >0)  {
                //$("#J-product-detail .box-first .quick-detail a").remove();
                desc = $("#J-product-detail .box-first .quick-detail").html();
            }else if(details_win.length > 0) {
                desc = details_table.html();
            }else if($('.tab-body .tab-body-pane')) {
                //$('#J-rich-text-description img').remove();
                desc = $('.tab-body .tab-body-pane').html();
            }
        }
        if(!price) price = _data.price || 0;
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));

        addPriceMultipler();

        // Custom description code
        if(localStorage.getItem("importify_selected_custom_description"))
        {
            localStorage.setItem("importify_default_description",desc);
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            $(".description_checkbox:checked").prop("checked", false);
            if(custom_desc_data.id == "default_desc")
            {
                desc = setAlibabaSpecs(true);
                $("#shadow #default_description_check").prop("checked",true);
            }
            else if(custom_desc_data.id == "full_desc")
            {
                if(window.location.href.indexOf("1688.com") > -1) {
                    desc = set1688OverviewSpecs(true);
                } else {
                    desc = setAlibabaSpecs(true)+setAlibabaOverview(true);
                }
                $("#shadow #full_description_check").prop("checked",true);
            }
            else
            {
                desc = replaceCustomDesc(custom_desc_data);
                $("#shadow #custom_description_check").prop("checked",true);
            }

            $("#shadow #description").val(desc);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
        else
        {

            desc = setAlibabaSpecs(true);
            $("#shadow #description").val(desc);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            localStorage.setItem("importify_default_description",desc);
        }




        if (localStorage.pType != "undefined") {
            $("#shadow #typeIn").val(localStorage.pType).trigger('change');
        }

        if (localStorage.pTag != "undefined" && localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes") {
            $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
        }

        if (localStorage.pVendor != "undefined") {
            $("#shadow #vendorIn").val(localStorage.pVendor);
        }
        // Vendor — JSON seller.companyName first, then .company-name DOM, then generic fallback
        if(!$('#shadow #vendorIn').val()) {
            if(window.importifyAlibabaVersion2 && window.importifyAlibabaProductData["vendor"]) {
                $('#shadow #vendorIn').val(window.importifyAlibabaProductData["vendor"]);
            } else if($('.company-name').length > 0) {
                $('#shadow #vendorIn').val($('.company-name').text().trim());
            } else if(_data.vendor) {
                $('#shadow #vendorIn').val(_data.vendor);
            }
        }

        if (localStorage.pWeight != "undefined") {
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
            if(localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes")
            {
                $("#shadow #tagIn").val(importifyGetAlibabaTags());
            }
            var optionsAndImages = getAlibabaOptionsNew(product);
            if(optionsAndImages.options.length < 1)
            {
                optionsAndImages = getAliOptions(product);
            }
            product.product.body_html = "";
            product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);

            product.product.variants = importifyMapAlibabaPrices(product.product.variants, price);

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
            var url = window.location.href.split('.htm')[0];
            if(importifyAlibabaVersion2)
            {
                $('#sku_global').val(importifyAlibabaProductData["sku"]);
            }
            else
            {
                $('#sku_global').val(url.split('_')[1]);
            }
            $("head script[type='application/ld+json']").each(
                function()
                {
                    if($(this).text().indexOf('"@type": "Product"') > 0)
                    {
                        try
                        {
                            var json_obj = JSON.parse($(this).text());
                            if(typeof(json_obj[0]) !== "undefined")
                            {
                                $('#sku_global').val(json_obj[0].sku);
                            }

                            if(typeof(json_obj.sku) !== "undefined")
                            {
                                $('#sku_global').val(json_obj.sku);
                            }
                        }
                        catch(error)
                        {
                        }

                    }
                }
            );
            if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);

            ImportifyVariantHandler.register(product, optionsAndImages);
            if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(product, optionsAndImages); }
            importifyCheckProductOverride();
            $("body").on("click", "#shadow #addBtnSec", function() {

                imagesChecked(product.product.images, product);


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
                var supplier = 'Store:' + (window.importifyAlibabaProductData["vendor"] || '');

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
                        v.compare_at_price = importifyChangeCompareAtPrice(v.compare_at_price);
                    })
                } 
                // else if(!window.importifyAlibabaPriceMap)
                // {
                //     $.each(product.product.variants,function(i,v){
                //         v.price= price
                //     })
                // }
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
    $(document).ready(function() {
        var url = window.location.href.split('.htm')[0];
        var ka = url.split('_')[1];

        var dp = $("body.ls-grid-main").length;
        var dp1 = $("body .ls-grid-main").length;
        var body_win = $('body #page-container .content-body').length;
        var dp_win = $('#site_content').length;

        if (window.location.href.indexOf('/product/')>-1 || window.location.href.indexOf('product-detail')>-1 || window.location.href.indexOf('p-detail')>-1 || $("h1").length > 0) {
            addBtn();
            addMsgBox();
            $("body").on("click", "#addBtnCon", function() 
            {
                if($("div[data-module-name='module_product_specification']").find("iframe").length > 0)
                {
                    let tmp_iframe_content = $("div[data-module-name='module_product_specification']").find("iframe").contents();
                    importifyAlibabaExtendedDescription = $(tmp_iframe_content).find("#container").clone();
                }

                importifySwitchAddButtonLoader();
                if($("#module_feedback").length > 0)
                {
                     $('html, body').animate({scrollTop:$("#module_feedback")[0].offsetTop}, 2000);
                }
                chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result.login)
                    {
                        $(".importify-processing-btn").remove();

                        importifyGetAlibabaProductData();

                        if(window.importifyAlibabaVersion2)
                        {
                            var name = importifyAlibabaProductData["name"];
                            var images = importifyAlibabaProductData["images"];
                        }
                        else
                        {
                            // Legacy fallback (no window.detailData)
                            if($("#module_sku .sku-show-more").length > 0)
                            {
                               $("#module_sku .sku-show-more")[0].click();
                            }

                            $(this).remove();
                            $(".importify-processing-btn").remove();

                            // Title — h1 fallback
                            var name = $("h1").first().text().trim();

                            // Images — no reliable DOM selectors on current Alibaba
                            var images = [];
                        }

                        if (name && images.length > 0) {
                            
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
                                var tmp_images = [];
                                var main_image_select = "";
                                $.each(images,function(i,v){
                                    if(v.src.indexOf("jpg") > -1 || v.src.indexOf("jpeg") > -1 || v.src.indexOf("png") > -1)
                                    {
                                        tmp_images.push(images[i]);
                                    }
                                });

                                images = tmp_images;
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
                                    if(images[0].src.indexOf("jpg") > -1 || images[0].src.indexOf("jpeg") > -1 || images[0].src.indexOf("png") > -1)
                                    {
                                        $("#shadow .mainImg img").attr("src",images[0].src);
                                         $("#main_image_path").val(images[0].src);
                                    }
                                    else
                                    {
                                        if(images.length > 1)
                                        {
                                            $("#shadow .mainImg img").attr("src",images[1].src);
                                             $("#main_image_path").val(images[1].src);
                                        }
                                    }
                                }
                                
                                if(store_platform != "4")
                                {
                                    $("#shadow .video-tab").attr("style","");
                    
                                    if(store_plan == "0")
                                    {
                                        $('#videos').css('opacity', 0)
                                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                    }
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
                                if(localStorage.getItem("importify_selected_custom_description"))
                                {
                                    setTimeout(function(){generateAlibabaVideoList();gui_alibaba(product);},4000)
                                }
                                else
                                {
                                    generateAlibabaVideoList();gui_alibaba(product);
                                }
                            });
                        }
                    }
                    else
                    {
                        $('#addBtnCon').hide();
                        createMenu('unset', result.message)

                    }
                }
            );

            });
        }
    });
}

/* 1688 */
else if (window.location.href.indexOf("1688.com") != -1)  {

    function gui_1688(product)
    {

        set1688DescriptionImages(product.product.images);

        $('#full_description_check').parent().attr("style","");

        /* ___price */
        var url = window.location.href.split('.htm')[0];
        var skuNew = '';

        var data_obj_1688 = get1688JsonObject();
        var data_obj_1688_new = false;

        if(localStorage.getItem('importify_1688_json'))
        {
            data_obj_1688_new = JSON.parse(localStorage.getItem('importify_1688_json'));
        }

        // New Version Of 1688
        if(data_obj_1688_new)
        {
            skuNew = data_obj_1688_new.model.offerDetail.offerId;
        }
        else
        {
            skuNew = url.split('offer/')[1] || url.split('_')[1] || '';
        }
        
        $('#sku_global').val(skuNew);
        
        var price = cp = "";

        if(typeof(data_obj_1688) !== "undefined")
        {
            if(typeof(data_obj_1688.globalData) !== "undefined" && typeof(data_obj_1688.globalData.skuModel) !== "undefined")
            {
                if(typeof(data_obj_1688.globalData.processingModel) !== "undefined" && typeof(data_obj_1688.globalData.processingModel.priceDisplay) !== "undefined")
                {
                    let price_split = data_obj_1688.globalData.processingModel.priceDisplay.split("-");

                    price = price_split[price_split.length -1].trim();
                }
                else if(typeof(data_obj_1688.globalData.skuModel.skuPriceScaleOriginal) !== "undefined" && data_obj_1688.globalData.skuModel.skuPriceScaleOriginal !== "null")
                {
                    let price_split = data_obj_1688.globalData.skuModel.skuPriceScaleOriginal.split("-");

                    price = price_split[price_split.length -1].trim();
                }
                else if(typeof(data_obj_1688.globalData.skuModel.skuPriceScale) !== "undefined" && data_obj_1688.globalData.skuModel.skuPriceScale !== "null")
                {
                    let price_split = data_obj_1688.globalData.skuModel.skuPriceScale.split("-");

                    price = price_split[price_split.length -1].trim();
                }
            }
        }
        // New 1688 price
        else if(data_obj_1688_new)
        {
            if(typeof(data_obj_1688_new.model.tradeModel) !== "undefined")
            {
                if(typeof(data_obj_1688_new.model.tradeModel.minPrice))
                {
                    price = data_obj_1688_new.model.tradeModel.minPrice
                }
            }
        }

        if(typeof(price) == "undefined" || !price) price = "0";

        cp = price;

        $("#shadow #nameAll").val(product.product.title);
        

        var desc;

        // Get specs from JSON
        if(data_obj_1688_new)
        {
            if(typeof(data_obj_1688_new.model) !== "undefined" && typeof(data_obj_1688_new.model.offerDetail) !== "undefined" && typeof(data_obj_1688_new.model.offerDetail.featureAttributes) !== "undefined")
            {
                var tmp_html = "<p>";
                $.each(data_obj_1688_new.model.offerDetail.featureAttributes,
                    function(index, value)
                    {
                        tmp_html += "<strong>"+value.name+": </strong>"+value.value+"<br>";
                    }
                );

                tmp_html += "</p>";

                desc = tmp_html;
            }
        }

        if(price.length) {
            $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
        }
        addPriceMultipler();
        // Custom description code
        if(localStorage.getItem("importify_selected_custom_description"))
        {
            localStorage.setItem("importify_default_description",desc);
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            $(".description_checkbox:checked").prop("checked", false);
            
            if(custom_desc_data.id == "default_desc")
            {
                // desc = setBanggoodSpecs(true);
                $("#shadow #default_description_check").prop("checked",true);
            }
            else if(custom_desc_data.id == "full_desc")
            {

                desc = set1688OverviewSpecs(true);

                $("#shadow #full_description_check").prop("checked",true);
            }
            else
            {
                desc = replaceCustomDesc(custom_desc_data);
                $("#shadow #custom_description_check").prop("checked",true);
            }


            if(custom_desc_data.id == "default_desc")
            {
                
                desc = set1688Specs(true);
                localStorage.setItem("importify_default_description",desc);
            }

           

            $("#shadow #description").val(desc);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
        else
        {
            $("#shadow #description").val(desc);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            localStorage.setItem("importify_default_description",desc);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }

        
        if (localStorage.pType) {
            $("#shadow #typeIn").val(localStorage.pType).trigger('change');
        }

        if (localStorage.pTag) {
            $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
        }

        if (localStorage.pVendor) {
            $("#shadow #vendorIn").val(localStorage.pVendor);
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



            var optionsAndImages = get1688OptionsNew();
            if($.isEmptyObject(optionsAndImages.map) && $.isEmptyObject(optionsAndImages.options)) {
                optionsAndImages = getAliOptions(product);

            }
            product.product.body_html = "";
            product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
            var map = optionsAndImages.map;
            // Populate split UI via centralized handler
            if (typeof ImportifySplitHandler !== 'undefined' && !ImportifySplitHandler.isPopulated()) {
                ImportifySplitHandler.populate();
            }

            // 1688.com SKU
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
                var supplier = 'Store:' + (window.importifyAlibabaProductData["vendor"] || '');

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
    $(document).ready(function() 
    {
        setTimeout(
            function()
            {
                init1688();
            },
            1500
        );
    });

    function init1688()
    {
        var s = document.createElement('script');
        s.src = chrome.runtime.getURL('/libs/js/1688_js_get.js');
        s.onload = function() {
        };
        (document.head || document.documentElement).appendChild(s);

        if(window.location.href.indexOf("/offer/") > -1)
        {
            try{
                addBtn();
            }
            catch(err)
            {
                setTimeout(
                    function()
                    {
                        init1688();
                    },3000
                );

                return false;
            }

            addMsgBox();
            $("body").on("click", "#addBtnCon", function() {
                importifySwitchAddButtonLoader();
                chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result.login)
                    {
                        window.importifyLoginResult = result;
                        $('#addBtnCon').hide();

                        start1688();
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
}

/* target */
else if (window.location.href.indexOf("target") != -1) {
    function gui_target(product){
        var price = 0;
        if(resultprice !== undefined && resultprice.length) {
            price =  resultprice;
        } else {
            var cp=0;
            var myarray = [];

            if($(".text-primary").length>0)
            {
                price = $(".text-primary").text().replace(/[!"#$£CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();
                if(myarray[1])
                {
                    cp=myarray[1].trim();
                }
                else
                {
                    cp=myarray[0].replace(",","").trim();
                }

            }
            if($('meta[itemprop="price"]').length>0) {
                price = $('meta[itemprop="price"]').attr("content");
                cp = price
            }

            if($('.guild_priceblock_value').text()!=''){
                if(price.length == 0) {
                    price = $(".guild_priceblock_value").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                    price=myarray[0].replace(",","").trim();
                }
                var myarray = price.split('-');

                if(myarray[1])
                {
                    cp=myarray[1].trim();
                }
                else
                {
                    cp=myarray[0].replace(",","").trim();
                }

            } else if($("#priceblock_dealprice").length>0)
            {
                if(price.length == 0) {
                    price = $("#priceblock_dealprice").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g, "").trim();
                    price = myarray[0].replace(",", "").trim();
                }
                var myarray = price.split('-');
                if(myarray[1])
                {
                    cp=myarray[1].trim();
                }
                else
                {
                    cp=myarray[0].replace(",","").trim();
                }

            }
            if(price == 0 && $("#tmmSwatches .a-color-base .a-color-price").length  > 0){

                price = $("#tmmSwatches .a-color-base .a-color-price").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();
                if(myarray[1])
                {
                    cp=myarray[1].trim();
                }
                else
                {
                    cp=myarray[0].replace(",","").trim();
                }
            }
            price = cp;
        }

        $("#shadow #nameAll").val(product.product.title);
        if($("#product-overview").length >0)
        {
            $("[itemprop='description'] a").remove();
            var desc = $("[itemprop='description']").html();
        }else if($(".b-productInfo").length >0)
        {
            $(".b-productInfo a").remove();
            var desc = $(".b-productInfo").html();
        } else if($('.prd-description').length  > 0) {
            var desc = $('.prd-description').html();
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
        if(price.length) {
            $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
        }
        addPriceMultipler();
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');

        if (localStorage.pVendor != 'undefined') {
            $("#shadow #vendorIn").val(localStorage.pVendor);
        }

        if (localStorage.pWeight != 'undefined') {
            $("#shadow #weightIn").val(localStorage.pWeight);
        }
        var show = true;
        var new_images = Array.from(product.product.images);
        var title = product.product.title;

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
            var url = window.location.href.split('/');
            url = url.filter(function(n){ return n != "" });
            $('#sku_global').val(url[url.length-1].split('.')[0]);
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
    $(document).ready(function() {
        var dp=$("body#product-content").length;
        var dp1 =$("body #product-content").length;

        if(dp>0 || dp1>0){
            if ($("#product-title-heading").length  > 0 || $("#title span#ebooksProductTitle").length  > 0 || $(".a-spacing-top-extra-large").length  > 0 || $('#olpProductDetails').length >0) {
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
                            if($("#title span#ebooksProductTitle").length  > 0 ) {

                                var name = $("#title span#ebooksProductTitle").text().trim();

                            } else  name = $("#product-title-heading").text().trim();
                            var images = [];
                            var arr2=[];
                            var pImg = $("div #imgTagWrapperId img").prop("src");


                            if($("#thumb-img-container").length >0) {
                                $("#thumb-img-container  img").each(function () {
                                    var nkar = $(this).prop('src').replace('/75/','/450/');
                                    var img = nkar.split('._')[0];
                                    images.push({
                                        src: img
                                    });
                                });
                            } else if($("#imageBlockThumbs").length >0) {
                                $("#imageBlockThumbs  img").each(function () {
                                    var img = $(this).prop("src").split('._')[0] + '.jpg';
                                    images.push({
                                        src: img
                                    });
                                });
                            } else $("#ebooksImageBlock  img").each(function () {
                                var img = $(this).prop("src").split('._')[0] + '.jpg';
                                images.push({
                                    src: img
                                });
                            });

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
                                    gui_target(product);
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

/* www.sunfrog.com - */
else if (window.location.href.indexOf("sunfrog") != -1)  {
    function gui_frog(product) {

        /* ____price */
        var price = cp = $("select#shirtTypes option:selected").text().split('$')[1];


        /* SPECIFICATION____ */

        $("#shadow #nameAll").val(product.product.title);
        if($('.col-sm-7 .hidden-xs:eq(1)').length >0)
        {
            $('.col-sm-7 .hidden-xs:eq(1) div').first().remove();
            var desc = $('.col-sm-7 .hidden-xs:eq(1)').html();
        }


        if(localStorage.getItem('PriceMarkup')){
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

        var info = desc;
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

        if (localStorage.pWeight) {
            $("#shadow #weightIn").val(localStorage.pWeight);
        }
        if (price) {
            $("#shadow #costInShop").val(parseFloat(price).toFixed());
        }

        addPriceMultipler();

        var show = true;
        var const_price = price;
        var new_images = Array.from(product.product.images);
        var title = product.product.title;
        if(show==true){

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
            var url = window.location.href.split('.htm')[0];
            $('#sku_global').val(url.split('_')[1]);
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
                var supplier = 'Store:' + (window.importifyAlibabaProductData["vendor"] || '');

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
                    product.product.vendor = vendor;
                    product.product.price_markup = price_val;
                    product.product.cp = oldPrice_val;
                    product.product.cent = priceEnd;
                    product.product.sku = sku_code; product.product.weight = weight;
                    product.product.supplier = supplier;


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
    $(document).ready(function() {
        var dp = $("body.shellOff").length;        

        if(dp > 0) {            
            if ($(".top_title").length  > 0 || $("#title span#ebooksProductTitle").length  > 0 || $(".a-spacing-top-extra-large").length  > 0 || $('#olpProductDetails').length >0) {               
                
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
                            var name = $(".top_title").text().trim();
                            
                            var images = [];
                            var arr2=[];
                            var pImg = $("div #imgTagWrapperId img").prop("src");
                            var carousel = $(".js-carousel-slider ").length ;
                            
                            if($("#MainImgShow").length  > 0) {                        
                               
                                $("#MainImgShow").each(function () {
                                    var img = $(this).prop("src");
                                    //var img = nkar.split('_50x50')[0];                            
                                    images.push({
                                        src: img
                                    });
                                });

                            } if($("#dt-tab").length >0) {
                                $("#dt-tab ul li img").each(function () {
                                    var img = $(this).prop("src").replace('.60x60','');
                                    //console.log(img);
                                    images.push({
                                        src: img
                                    });
                                });

                            } else if($("#imageBlockThumbs").length >0) {
                                $("#imageBlockThumbs  img").each(function () {
                                    var img = $(this).prop("src").split('._')[0] + '.jpg';
                                    images.push({
                                        src: img
                                    });
                                });
                            } else $("#ebooksImageBlock  img").each(function () {
                                var img = $(this).prop("src").split('._')[0] + '.jpg';
                                images.push({
                                    src: img
                                });
                            });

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
                                    gui_frog(product);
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

else if (window.location.href.indexOf("sears") != -1) {

    function gui_sears(product) {
        var price = 0;
        var cp=0;
        var myarray = [];

        if($(".productPricePanel-page .product-price-regular").length > 0)
        {
            var tmmp_price = $(".productPricePanel-page .product-price-regular .price-wrapper").text().trim();
            price = importifyToFloat(importifyReplaceCurrency(tmmp_price));
            $("#shadow #costInShop").val(price);
        }
        else
        {
            if($(".product-price-big > h4> .price-wrapper").length>0)
            {
                price = $(".product-price-big > h4> .price-wrapper" ).text().replace(/[!"#$£CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();

            }
            if($('.guild_priceblock_value').text()!=''){
                price = $(".guild_priceblock_value").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim()
                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();

            } else if($("#priceblock_dealprice").length>0)
            {
                price = $("#priceblock_dealprice").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();
            }
            if(price == 0 && $("#tmmSwatches .a-color-base .a-color-price").length  > 0){

                price = $("#tmmSwatches .a-color-base .a-color-price").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();
            } 

            if(price.length) {
                $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
            }
        }
        $("#shadow #nameAll").val(product.product.title);
        if($(".longDescriptionPrint").length >0)
        {
            $(".goodsInfoWarp .conversionWrap").remove();
            $(".goodsInfoWarp a").remove();
            var desc = $(".longDescriptionPrint").html();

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
        

        addPriceMultipler();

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
            var res_sku = $('#description > header > h2 > small:nth-child(1)').text().split(' # ');
            var url = res_sku[1];

            if(url){
                $('#sku_global').val(url);
            }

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
                    product.product.title = name; product.product.collection = collection;
                    product.product.body_html = description;
                    product.product.product_type = type;
                    product.product.published = published;
                    product.product.tags = tag;product.product.vendor = $("#shadow #vendorIn").val();
                    product.product.vendor = $("#shadow #vendorIn").val();;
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
    $(document).ready(function() {
        var dp=$("#product").length;
        var dp1 =$("#product").length;
        if(dp>0 || dp1>0){
            if ($(".product-content > h1") || $('.main-image')) {
                setTimeout(addBtn, 3000);
                setTimeout(addMsgBox, 3000);
                setTimeout(function(){if($('.hyRuleVariantExpand').length>0){$('.hyRuleVariantExpand').get(0).click();}}, 3000);
                $("body").on("click", "#addBtnCon", function() {
                    importifySwitchAddButtonLoader();
                    chrome.runtime.sendMessage({
                    command : "checkLogin",
                    },function (result) {

                        if(!result.login)
                        {
                            $('#addBtnCon').hide();
                            $(".importify-processing-btn").remove();
                            if($(".product-content > h1").length  > 0 ) {
                                //$(this).remove();
                                var name = $(".product-content > h1").text().trim();

                            } else  name = $(".pro-title").text().trim();
                            var images = [];
                            var arr2=[];
                            var pImg = $("div #imgTagWrapperId img").prop("src");
                            if($(".main-image").length  > 0) {
                                var img1 = $(".main-image").attr("src").split('._')[0];
                                images.push({
                                    src: img1
                                });
                            } else if( $(".prod-img.product-image-main > img").length){
                                    var img1 = $(".prod-img.product-image-main > img").attr("src").split('._')[0];
                                    images.push({
                                        src: img1
                                    });
                            } else if ($('div[data-id="product-image-main"]').length){
                                var img = $('div[data-id="product-image-main"]').find('img');
                                var src = img.attr("src");

                                if(img.length) {
                                    images.push({
                                        src: src
                                    });
                                }
                            }
                            if($(".product-images").length >0) {
                                $(".product-images > li > img").each(function () {

                                    if(typeof $(this).attr("src") != "undefined") {
                                        var img = $(this).attr("src").split('._')[0];
                                    } else {
                                        var img = $(this).data("src").split('._')[0];
                                    }
                                    images.push({
                                        src: img
                                    });
                                });
                            } else if($("#imageBlockThumbs").length >0) {
                                $("#imageBlockThumbs  img").each(function () {
                                    var img = $(this).prop("src").split('._')[0] + '.jpg';
                                    images.push({
                                        src: img
                                    });
                                });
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
                                    gui_sears(product);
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

function getSammydressOrder(order, variants) {
    if(!isNaN(localStorage.getItem('sammydressSelectedCount')) || localStorage.getItem('sammydressSelectedCount') != null){
        var selected_count = localStorage.getItem('sammydressSelectedCount');
    }
    var clicked = false;
    $.each(variants,function(i,v) {
        var count = 0;
        setTimeout(function () {
            if(selected_count == 1 && !clicked){
                if($("#js_property_color .item a").length > 0){
                    $("#js_property_color .item a").each(function () {
                        if($(this).attr('title') != undefined){
                            if(v == $(this).attr('title').trim()){
                                $(this).attr('title')
                                selected_count++;
                                selected = 1;
                                $(this)[0].click()
                                localStorage.setItem('sammydressSelectedCount', selected_count)
                            }

                        }
                    })
                    return false;
                }
                count ++;
            }else if(localStorage.getItem('sammydressSelectedCount') == null || isNaN(localStorage.getItem('sammydressSelectedCount'))){
                if($("#js_property_size .item a").length){
                    $("#js_property_size .item a").each(function () {
                        if($(this).attr('title') != undefined){
                            if(v == $(this).attr('title').trim()){
                                $(this).attr('title')
                                selected_count++;
                                selected = 1;
                                localStorage.setItem('sammydressSelectedCount', selected_count)
                                clicked = true;
                                $(this)[0].click()
                            }
                        }
                    })
                    count++;
                }
            }
        },1000)

    });
    $('input#quantity[name="quantity"]').val(order.quantity);
    setOrderAddresStorage(order)
    setTimeout(function () {
        if(parseInt(localStorage.getItem('sammydressSelectedCount')) == variants.length) {
            if($('#new_addcart').length){
                $('#new_addcart')[0].click();
                setTimeout(function () {
                    localStorage.removeItem('sammydressSelectedCount')
                    window.open('https://cart.sammydress.com/m-flow-a-cart.htm')
                },1000)
            }else{
                createMenu('unset', 'This product already out of stock')
                return false;
            }
        } else {
            //is not Selected dhagate

        }
    },1500)

}

function setAlibabaSpecs(return_value = false)
{
    var desc = "";
    var details_win = $('#richTextContainer');
    var details_table = $('#richTextContainer > table');

    if(window.importifyAlibabaVersion2)
    {
        desc = importifyAlibabaProductData["description"];
    }
    else
    {
        if($('.aliDataTable').length) {
            desc = $('.aliDataTable').html()

        } else if($("#J-product-detail").length >0)  {
            //$("#J-product-detail .box-first .quick-detail a").remove();
            desc = $("#J-product-detail .box-first .quick-detail").html();
        }else if(details_win.length > 0) {
            desc = details_table.html();
        }else if($('.tab-body .tab-body-pane')) {
            //$('#J-rich-text-description img').remove();
            desc = $('.tab-body .tab-body-pane').html();
        }

        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        $("#shadow #description").find('td, div, span, img, p').removeAttr('style').removeAttr('class').removeAttr('id');
        $('#shadow #description').find('*').removeAttr('style');
        $('#shadow #description').find('*').removeAttr('id');
        $('#shadow #description').find('*').removeAttr('class');
        if($('#shadow #description').find('img').length){
            $('#shadow #description').find('img').remove();
        }
        $('#shadow #description').css('color', 'black');
        var html = $('#shadow #description').val();
        var newHtml = '<ul>';

        $(html).find('td, div, span, img, p').removeAttr('style').removeAttr('class').removeAttr('id');
        $(html).find('*').removeAttr('style');
        $(html).find('*').removeAttr('id');
        $(html).find('*').removeAttr('class');
        if($(html).find('img').length){
            $(html).find('img').remove();
        }

        $(html).find('dl').each(function () {
            if($(this).text().indexOf(':')> -1){
                var itemValue = $(this).text().trim().split(':');
                itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
                newHtml += $(this).html('<li>'+itemValue.join(':').trim()+'</li>').html();
            }else{
                newHtml += '<li>'+$(this).html()+'</li>';
            }
        });
        if(newHtml != ''){
            desc = newHtml+"</ul>";
            }
    }

    if(return_value)
    {
        return desc;
    }
    else
    {
        $("#shadow #description").val(getCheckedVideos()+desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
}

function setAlibabaOverview(return_value = false)
{
    output = "";

    // Version 2: rich description from window.detailData JSON
    if(window.importifyAlibabaVersion2 && window.importifyAlibabaProductData["extended_description"])
    {
        output = window.importifyAlibabaProductData["extended_description"];

        if(return_value)
        {
            return output;
        }
        else
        {
            $("#shadow #description").val(getCheckedVideos()+output);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
        return;
    }

    // Legacy DOM fallbacks
    if($("#module_product_specification").length > 0)
    {
        output = $("#module_product_specification").clone();

        $(output).find("img").each(
            function()
            {
                if($(this).attr("src").indexOf("img-placeholder.png") > -1 && typeof($(this).attr("data-src")) !== "undefined")
                {
                    $(this).attr("src", $(this).attr("data-src"));
                }
            }
        );
        $(output).find("style").remove();
        $(output).find('td, div, span, img, p').removeAttr('style').removeAttr('class').removeAttr('id').removeAttr("rowspan").removeAttr("colspan");
        $(output).find('*').removeAttr('style');
        $(output).find('*').removeAttr('id');
        $(output).find('*').removeAttr('class');
        $(output).find("noscript").remove();
        output = $(output).html();

        if(!return_value)
        {
            $("#shadow #description").val(getCheckedVideos()+output);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }
    else if($("div[data-module-name='module_product_specification']").length > 0)
    {
        if($("div[data-module-name='module_product_specification']").find("iframe").length > 0 && typeof(importifyAlibabaExtendedDescription) !== "undefined")
        {
            output = importifyAlibabaExtendedDescription;
        }
        else if($("div[data-module-name='module_product_specification']").find("iframe").length > 0 && typeof(importifyAlibabaExtendedDescription) == "undefined")
        {
            let tmp_data = $("div[data-module-name='module_product_specification']").find("iframe").contents();
            output = $(tmp_data).find("#container").clone();
        }
        else if($("div[data-module-name='module_product_specification']").find("#J-rich-text-description").length > 0)
        {
            output = $("div[data-module-name='module_product_specification']").find("#J-rich-text-description").clone();
        }
        else
        {
            output = $("div[data-module-name='module_product_specification']").clone();
        }

        if($(output).html() == undefined)
        {
            let tmp_data = $("div[data-module-name='module_product_specification']").find("iframe").contents();
            output = $(tmp_data).find("#container").find("#J-rich-text-description").clone();
        }
        else if($(output).find("#J-rich-text-description").length > 0)
        {
            if($(output).find("#J-rich-text-description").html().length < 1)
            {
                let tmp_data = $("div[data-module-name='module_product_specification']").find("iframe").contents();
                output = $(tmp_data).find("#container").find("#J-rich-text-description").clone();
            }
            else
            {
                output = $(output).find("#J-rich-text-description").clone();
            }
        }
        else if($(output).find("p").length > 1)
        {
            output = $(output).find("p").eq(1).clone();
        }

        $(output).find("img").each(
            function()
            {
                if($(this).attr("src").indexOf("img-placeholder.png") > -1 && typeof($(this).attr("data-src")) !== "undefined")
                {
                    $(this).attr("src", $(this).attr("data-src"));
                }
            }
        );
        $(output).find("style").remove();
        $(output).find('td, div, span, img, p').removeAttr('style').removeAttr('class').removeAttr('id').removeAttr("rowspan").removeAttr("colspan");
        $(output).find('*').removeAttr('style');
        $(output).find('*').removeAttr('id');
        $(output).find('*').removeAttr('class');
        $(output).find("noscript").remove();
        output = $(output).html();

        if(!return_value)
        {
            $("#shadow #description").val(getCheckedVideos()+output);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }

    if(return_value)
    {
        return output;
    }
}


function setAlibabaOverviewSpecs()
{
    $("#shadow #description").val(getCheckedVideos()+setAlibabaSpecs(true)+setAlibabaOverview(true));
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function generateAlibabaVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());
    if($(".bc-video-player").length > 0)
    {
        if($(".bc-video-player").length > 0)
        {
            $(".bc-video-player").each(
                function()
                {

                    if(tmp_video_content_html.length < 1)
                    {
                        var tmp_video_image = $(this).find("video").attr("poster");
                        
                        if(typeof($(this).find("video").attr("src")) !== "undefined" && $(this).find("video").attr("src").length > 1)
                        {
                            var tmp_video_link = $(this).find("video").attr("src");
                        }
                        else
                        {
                            var tmp_video_link = $(this).find("source").attr("src");
                        }

                        var tmp_video_width = "100%"
                        var tmp_video_height = "";
                        
                        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                    }
                   
                }
            );
        }
    }
    else if($(".detail-video-container").length > 0)
    {
        if($(".detail-video-container video").length > 0)
        {
            let video_element = $(".detail-video-container video");

            var tmp_video_image = $(video_element).attr("poster");
                        
            if(typeof($(video_element).attr("src")) !== "undefined" && $(video_element).attr("src").length > 1)
            {
                var tmp_video_link = $(video_element).attr("src");
            }
            else
            {
                var tmp_video_link = $(video_element).attr("src");
            }

            var tmp_video_width = "100%"
            var tmp_video_height = "";
            
            tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';

        }
    }


    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);

         setVideoClick();
    }
}

function get1688VideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

    var data_obj = false;

    try{
        if(localStorage.getItem('importify_1688_json'))
        {
            data_obj = JSON.parse(localStorage.getItem('importify_1688_json'));
        }
    }
    catch(err) {

    }

    if(data_obj)
    {
        if(typeof(data_obj.model) !== "undefined" && typeof(data_obj.model.offerDetail) !== "undefined" && typeof(data_obj.model.offerDetail.wirelessVideo) !== "undefined")
        {
            var tmp_video_image = data_obj.model.offerDetail.wirelessVideo.coverUrl;
            var tmp_video_link = "";
            var tmp_video_width = "100%"
            var tmp_video_height = "";

            if(typeof(data_obj.model.offerDetail.wirelessVideo.videoUrls) !== "undefined" && typeof(data_obj.model.offerDetail.wirelessVideo.videoUrls.android) !== "undefined")
            {
                tmp_video_link = data_obj.model.offerDetail.wirelessVideo.videoUrls.android;
            }
            else if(typeof(data_obj.model.offerDetail.wirelessVideo.videoUrls) !== "undefined" && typeof(data_obj.model.offerDetail.wirelessVideo.videoUrls.ios) !== "undefined")
            {
                tmp_video_link = data_obj.model.offerDetail.wirelessVideo.videoUrls.ios;
            }

            if(tmp_video_link.length > 0)
            {
                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
            }
        }
    }
    // DOM video fallback removed — JSON-only

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);

         setVideoClick();
    }
}

window.start1688 = function()
{
    var name = "";
    var images = [];
    var data_obj = false;

    try {
        if(localStorage.getItem('importify_1688_json')) {
            data_obj = JSON.parse(localStorage.getItem('importify_1688_json'));
        }
    } catch(err) {}

    if(data_obj) {
        // Title from JSON
        if(data_obj.model && data_obj.model.offerDetail && data_obj.model.offerDetail.subject) {
            name = data_obj.model.offerDetail.subject.trim();
        }

        // Images from JSON
        if(data_obj.model && data_obj.model.offerDetail && data_obj.model.offerDetail.imageList && data_obj.model.offerDetail.imageList.length > 0) {
            $.each(data_obj.model.offerDetail.imageList, function(i, imgObj) {
                var imgUrl = (imgObj && (imgObj.fullPathImageURI || imgObj.searchImageURI)) || '';
                if(imgUrl) {
                    if(imgUrl.indexOf('//') === 0) imgUrl = 'https:' + imgUrl;
                    images.push({ src: imgUrl });
                }
            });
        }
        // Images fallback: older format (string array)
        if(images.length === 0 && data_obj.model && data_obj.model.offerDetail && data_obj.model.offerDetail.images && data_obj.model.offerDetail.images.length > 0) {
            $.each(data_obj.model.offerDetail.images, function(i, imgStr) {
                if(typeof imgStr === 'string') {
                    if(imgStr.indexOf('//') === 0) imgStr = 'https:' + imgStr;
                    images.push({ src: imgStr });
                }
            });
        }
    }

    if(!name || images.length === 0) {
        console.log("[Importify] 1688: JSON data not available");
        importifySwitchAddButtonLoader();
        return;
    }

    console.log("[Importify] 1688: using JSON extraction");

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
        var store_platform = window.importifyLoginResult.store_platform;
        var store_plan = window.importifyLoginResult.plan;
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
            if(store_platform != "4")
            {
                $("#shadow .video-tab").attr("style","");
                    
                if(store_plan == "0")
                {
                           
                     
                    $('#videos').css('opacity', 0)
                                                            $("#shadow .video-tab .video-plan-limitation").attr("style","");
                    
                    $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                }
                get1688VideoList();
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
            gui_1688(product);
        });
    }
}

function set1688OverviewSpecs(output=false)
{
    var desc = "";

    desc = set1688Specs(true) || "";

    // Append the rich extended description captured by 1688_js_get.js (if present).
    // This is what makes "Extended Description" meaningfully different from
    // "Basic Description" — Basic stays as specs-only, Extended adds the seller's
    // marketing HTML (text + product images) below. Falls through silently if
    // ext desc isn't available (e.g. 1688_js_get.js fetch failed), so the
    // Extended tab still shows at least the spec table rather than going blank.
    try {
        var extDesc1688 = localStorage.getItem('importify_1688_ext_desc');
        if (extDesc1688 && extDesc1688.length > 0) {
            desc = desc + extDesc1688;
        }
    } catch (e) {}

    if(output)
    {
        return getCheckedVideos()+desc;
    }
    $("#shadow #description").val(getCheckedVideos()+desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function set1688Specs(output=false)
{
    var desc = "";
    var data_obj = false;

    try{
        if(localStorage.getItem('importify_1688_json'))
        {
            data_obj = JSON.parse(localStorage.getItem('importify_1688_json'));
        }
    }
    catch(err) {

    }

    if(data_obj)
    {  
        if(typeof(data_obj.model) !== "undefined" && typeof(data_obj.model.offerDetail) !== "undefined" && typeof(data_obj.model.offerDetail.featureAttributes) !== "undefined")
            {
                var tmp_html = "<p>";
                $.each(data_obj.model.offerDetail.featureAttributes,
                    function(index, value)
                    {
                        tmp_html += "<strong>"+value.name+": </strong>"+value.value+"<br>";
                    }
                );

                tmp_html += "</p>";

                desc = tmp_html;
            }

        if(output)
        {
            return desc;
        }
    }
    // DOM specs fallback removed — JSON-only

    $("#shadow #description").val(getCheckedVideos()+desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function reset1688()
{
    if (window.location.href.indexOf("/offer/") > -1) {
        addBtn();
        addMsgBox();
        $("body").on("click", "#addBtnCon", function() {
            importifySwitchAddButtonLoader();
            chrome.runtime.sendMessage({
            command : "checkLogin",
            },function (result) {

                if(!result.login)
                {
                    window.importifyLoginResult = result;
                    $('#addBtnCon').hide();

                    start1688();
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

function getAlibabaOptionsNew(product)
{
    var map = [];
    var options = [];
    let json_loaded = false;
    let json_obj = "";

    $("script").each(
        function()
        {
            if($(this).text().indexOf("window.detailData =") > -1)
            {
                let json_string_start = $(this).text().indexOf("window.detailData =")+20;
                let json_string_end = $(this).text().length;
                let json_obj_string = "";

                if($(this).text().indexOf("window.detailData.scVersion =") > -1)
                {
                    json_string_end = $(this).text().indexOf("window.detailData.scVersion =");
                }

                try {
                    json_obj_string = $(this).text().substring(json_string_start, json_string_end);

                    json_obj_string = json_obj_string.trim();

                    if(json_obj_string.slice(-1) == ";")
                    {
                        json_obj_string = json_obj_string.slice(0,-1);
                    }


                    json_obj = JSON.parse(json_obj_string);
                    json_loaded = true;
                }
                catch(err) {

                }
            }
        }   
    );

    if(json_loaded)
    {
        if(typeof(json_obj.globalData) !== "undefined" && typeof(json_obj.globalData.product) !== "undefined" && typeof(json_obj.globalData.product.sku) !== "undefined" && typeof(json_obj.globalData.product.sku.skuAttrs) !== "undefined")
        {
            for (var i = 0; i < json_obj.globalData.product.sku.skuAttrs.length; i++) 
            {
                var option = {
                    name : json_obj.globalData.product.sku.skuAttrs[i].name,
                    values : []
                }

                if(typeof(json_obj.globalData.product.sku.skuAttrs[i].values) !== "undefined" && json_obj.globalData.product.sku.skuAttrs[i].values.length > 0)
                {
                    for (var j = 0; j < json_obj.globalData.product.sku.skuAttrs[i].values.length; j++) 
                    {
                        let option_name = json_obj.globalData.product.sku.skuAttrs[i].values[j].name;
                        if(option.values.indexOf(json_obj.globalData.product.sku.skuAttrs[i].values[j].name) > -1)
                        {
                            option_name += "_"+option.values.length;
                        }

                        option.values.push(option_name);

                        importifyAlibabaOptionMap[json_obj.globalData.product.sku.skuAttrs[i].id+":"+json_obj.globalData.product.sku.skuAttrs[i].values[j].id] = option_name;

                        if(typeof(json_obj.globalData.product.sku.skuAttrs[i].values[j].originImage) !== "undefined")
                        {
                            var obj = {
                                    val : option_name,
                                    img : json_obj.globalData.product.sku.skuAttrs[i].values[j].originImage.replace("jpg_250x250.","").replace("png_250x250.")
                                };

                            map.push(obj);
                        }
                    }
                    
                }

                if(option.values.length > 0)
                {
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

    if($(".main-screen .main-attr .product-sku").length > 0)
    {
        $(".main-screen .main-attr .product-sku .sku-item").each(
            function()
            {
                var option = {
                    name : $(this).find('.item-title').text().replace(':', '').trim(),
                    values : []
                }

                if($(this).find(".item-list .detail-next-icon").length > 0)
                {
                    $(this).find(".item-list .detail-next-icon").parent()[0].click();
                }

                if(option.name.indexOf("Color") > -1)
                {
                    var color_counter = 1;
                    $(this).find(".item-list .detail-next-tag").each(
                        function()
                        {
                            option.values.push("color "+color_counter);
                            color_counter++;
                        }
                    );
                }
                else
                {
                    $(this).find(".item-list .detail-next-tag").each(
                        function()
                        {
                            option.values.push($(this).find(".detail-next-tag-body").text().trim());
                        }
                    );
                }

                options.push(option);
            }
        );
    }
    else if($("#block-mainscreen-center #module_sku").length > 0)
    {
        $("#block-mainscreen-center #module_sku .layout-sku .sku-item").each(
            function()
            {
                var option = {
                    name : $(this).find('label').eq(0).text().replace(':', '').trim(),
                    values : []
                }

                $(this).find(".item-size a").each(
                    function()
                    {
                        if($(this).find("span").length > 0)
                        {
                            if($(this).find("span").text().trim().length > 1)
                            {
                                option.values.push($(this).find("span").text().trim());
                            }
                            else
                            {
                                option.values.push(option.name+" "+option.values.length);
                            }
                        }
                        else if($(this).find("img").length > 0)
                        {
                            option.values.push(option.name+" "+option.values.length);
                        }
                    }
                );
                options.push(option);
            }
        );
    }
    else if($(".main-attr .layout-sku").length > 0)
    {
        $(".main-attr .layout-sku .sku-item").each(
            function()
            {
                var option = {
                    name : $(this).find('label').eq(0).text().replace(':', '').trim(),
                    values : []
                }
                if($(this).find(".item-size .sku-option img").length){
                    $(this).find(".item-size .sku-option img").each(
                        function()
                        {
                            var img = $(this).attr('src');
                            img = img.split('_')[0]
                            if($(this).closest('.sku-option').find('.txt').text().trim()){
                                option.values.push($(this).closest('.sku-option').find('.txt').text().trim());
                                var obj = {
                                    val :$(this).closest('.sku-option').find('.txt').text().trim(),
                                    img : img
                                };
                            }else{
                                option.values.push($(this).attr('title').trim());

                                var obj = {
                                    val :$(this).attr('title').trim(),
                                    img : img
                                };
                            }

                            $.each(product.product.images, function(index) {
                                if (obj.img == this.src) {
                                    obj.index = index;
                                }
                            });
                            if (obj.index === undefined) {
                                obj.index = product.product.images.push({
                                    src : obj.img
                                }) - 1;
                            }
                            map.push(obj);

                        }
                    );
                }else if($(this).find(".item-size .txt").length){
                    $(this).find(".item-size .txt").each(
                        function()
                        {
                            option.values.push($(this).text().trim());

                        }
                    );
                }else if($(this).find(".item-size a").length){
                    $(this).find(".item-size a").each(
                        function()
                        {
                            if($(this).find("span").length > 0)
                            {
                                if($(this).find("span").text().trim().length > 1)
                                {
                                    option.values.push($(this).find("span").text().trim());
                                }
                                else
                                {
                                    option.values.push(option.name+" "+option.values.length);
                                }
                            }
                            else if($(this).find("img").length > 0)
                            {
                                option.values.push(option.name+" "+option.values.length);
                            }
                        }
                    );
                }

                options.push(option);
            }
        );
    }

    return {
            options : options,
            map : map
        };
}

function importifyGetAlibabaVariantPrices()
{
    let variant_price_list = [];
    let json_loaded = false;

    $("script").each(
        function()
        {
            if($(this).text().indexOf("window.detailData =") > -1)
            {
                let json_string_start = $(this).text().indexOf("window.detailData =")+20;
                let json_string_end = $(this).text().length;
                let json_obj_string = "";

                if($(this).text().indexOf("window.detailData.scVersion =") > -1)
                {
                    json_string_end = $(this).text().indexOf("window.detailData.scVersion =");
                }

                try {
                    json_obj_string = $(this).text().substring(json_string_start, json_string_end);

                    json_obj_string = json_obj_string.trim();

                    if(json_obj_string.slice(-1) == ";")
                    {
                        json_obj_string = json_obj_string.slice(0,-1);
                    }
                    
                    json_obj = JSON.parse(json_obj_string);
                    json_loaded = true;
                }
                catch(err) {

                }
            }
        }   
    );

    if(json_loaded)
    {
        if(typeof(json_obj.globalData) !== "undefined" && typeof(json_obj.globalData.product) !== "undefined" && typeof(json_obj.globalData.product.sku) !== "undefined" && typeof(json_obj.globalData.product.sku.skuInfoMap) !== "undefined")
        {

            $.each(json_obj.globalData.product.sku.skuInfoMap,
                function(index, value)
                {
                    let tmp_variant = [];

                    tmp_variant["price"] = value.price;

                    if(typeof(value.promotionPrice) !== "undefined")
                    {
                        tmp_variant["price"] = value.promotionPrice;
                    }

                    if(typeof(tmp_variant["price"]) == "undefined" && typeof(json_obj.globalData.product.sku.skuSample) !== "undefined" && json_obj.globalData.product.sku.skuSample.length > 0)
                    {
                        $.each(json_obj.globalData.product.sku.skuSample,
                            function(index_sample, value_sample)
                            {
                                if(value_sample.id == value.id)
                                {
                                    tmp_variant["price"] = value_sample.price;
                                    return false;
                                }
                            }
                        );
                    }
                    

                    // Getting Variant Options from the Index
                    let index_split = index.split(";");

                    for (var i = 0; i < index_split.length; i++) 
                    {
                        let index_string = i+1;
                        let value_name = "";
                        let value_found = false;

                        if(index_split[i].length > 0)
                        {

                            if(typeof(importifyAlibabaOptionMap[index_split[i]]) !== "undefined")
                            {
                                value_name = importifyAlibabaOptionMap[index_split[i]]
                            }
                            else
                            {

                                let id_split = index_split[i].split(":");

                                $.each(json_obj.globalData.product.sku.skuAttrs,
                                    function(index_attr,value_attr)
                                    {
                                        if(value_attr.id == id_split[0])
                                        {
                                            $.each(value_attr.values,
                                                function(index_value, value_value)
                                                {
                                                    if(value_value.id == id_split[1])
                                                    {
                                                        value_found = true;
                                                        value_name = value_value.name;
                                                    }
                                                }
                                            );
                                        }
                                    }
                                );
                            }

                            tmp_variant["option_"+index_string] = value_name;
                        }    
                    }

                    variant_price_list.push(tmp_variant);
                }
            );
        }

    }

    return variant_price_list;
}

function importifyMapAlibabaPrices(product_variant_list, product_price)
{
    let variant_list_with_prices = importifyGetAlibabaVariantPrices();
    var tmp_variant_output = [];

    if(variant_list_with_prices.length < 1)
    {
        return product_variant_list;
    }

    importifyAlibabaPriceMap = true;

    for (var i = 0; i < product_variant_list.length; i++)
    {
        for (var j = 0; j < variant_list_with_prices.length; j++)
        {
            if(product_variant_list[i].option1 === variant_list_with_prices[j].option_1)
            {
                var variant_mapped = false;
                if(typeof(product_variant_list[i].option2) !== "undefined" && typeof(product_variant_list[i].option3) == "undefined" && product_variant_list[i].option2 == variant_list_with_prices[j].option_2)
                {
                    if(typeof(variant_list_with_prices[j].price) !== "undefined")
                    {
                        product_variant_list[i].price = variant_list_with_prices[j].price;
                        product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;
                    }
                    else
                    {
                        product_variant_list[i].price = product_price;
                        product_variant_list[i].compare_at_price = product_price;
                    }

                    tmp_variant_output.push(product_variant_list[i]);

                    variant_mapped = true;
                }

                if(typeof(product_variant_list[i].option2) !== "undefined" && typeof(product_variant_list[i].option3) !== "undefined" && product_variant_list[i].option2 == variant_list_with_prices[j].option_2 && product_variant_list[i].option3 == variant_list_with_prices[j].option_3)
                {
                    if(typeof(variant_list_with_prices[j].price) !== "undefined")
                    {
                        product_variant_list[i].price = variant_list_with_prices[j].price;
                        product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;
                    }
                    else
                    {
                        product_variant_list[i].price = product_price;
                        product_variant_list[i].compare_at_price = product_price;
                    }


                    tmp_variant_output.push(product_variant_list[i]);
                    variant_mapped = true;
                }

                if(typeof(product_variant_list[i].option2) == "undefined" && typeof(product_variant_list[i].option3) == "undefined")
                {
                     if(typeof(variant_list_with_prices[j].price) !== "undefined")
                    {
                        product_variant_list[i].price = variant_list_with_prices[j].price;
                        product_variant_list[i].compare_at_price = variant_list_with_prices[j].price;
                    }
                    else
                    {
                        product_variant_list[i].price = product_price;
                        product_variant_list[i].compare_at_price = product_price;
                    }


                    tmp_variant_output.push(product_variant_list[i]);
                    variant_mapped = true;
                }

                if(variant_mapped == false)
                {
                }
            }
        }
    }

    return tmp_variant_output;
}


function importifyGetAlibabaProductData()
{
    let json_loaded = false;
    let json_obj = "";

    $("script").each(
        function()
        {
            if($(this).text().indexOf("window.detailData =") > -1)
            {
                let json_string_start = $(this).text().indexOf("window.detailData =")+20;
                let json_string_end = $(this).text().length;
                let json_obj_string = "";

                if($(this).text().indexOf("window.detailData.scVersion =") > -1)
                {
                    json_string_end = $(this).text().indexOf("window.detailData.scVersion =");
                }

                try {
                    json_obj_string = $(this).text().substring(json_string_start, json_string_end);

                    json_obj_string = json_obj_string.trim();

                    if(json_obj_string.slice(-1) == ";")
                    {
                        json_obj_string = json_obj_string.slice(0,-1);
                    }

                    json_obj = JSON.parse(json_obj_string);
                    json_loaded = true;
                }
                catch(err) {

                }
            }
        }   
    );

    if(json_loaded)
    {
        window.importifyAlibabaVersion2 = true;

        if(typeof(json_obj.globalData) !== "undefined" && typeof(json_obj.globalData.product) !== "undefined")
        {
            window.importifyAlibabaProductData["name"] = json_obj.globalData.product.subject;
            window.importifyAlibabaProductData["sku"] = json_obj.globalData.product.productId;
            window.importifyAlibabaProductData["images"] = [];
            window.importifyAlibabaProductData["price"] = 0;
            window.importifyAlibabaProductData["description"] = "";
            window.importifyAlibabaProductData["options"] = [];
            window.importifyAlibabaProductData["map"] = [];

            if(typeof(json_obj.globalData.product.mediaItems) !== "undefined" && json_obj.globalData.product.mediaItems.length > 0)
            {
                $.each(json_obj.globalData.product.mediaItems,
                    function(index,value)
                    {
                        if(value.type == "image")
                        {
                            window.importifyAlibabaProductData["images"].push({src: value.imageUrl.big.replace("jpg_250x250.","").replace("png_250x250.").replace("jpg_120x120.","").replace("png_120x120.")});
                        }
                    }
                );
            }

            if(typeof(json_obj.globalData.product.price) !== "undefined")
            {
                if(typeof(json_obj.globalData.product.price.productLadderPrices) !== "undefined" && json_obj.globalData.product.price.productLadderPrices.length > 0)
                {
                    if(typeof(json_obj.globalData.product.price.productLadderPrices[0]) !== "undefined" && typeof(json_obj.globalData.product.price.productLadderPrices[0].promotionPrice) !== "undefined")
                    {
                        window.importifyAlibabaProductData["price"] = json_obj.globalData.product.price.productLadderPrices[0].promotionPrice;
                    }

                    if(window.importifyAlibabaProductData["price"] == 0 && typeof(json_obj.globalData.product.price.productLadderPrices[0]) !== "undefined" && typeof(json_obj.globalData.product.price.productLadderPrices[0].price) !== "undefined")
                    {
                        window.importifyAlibabaProductData["price"] = json_obj.globalData.product.price.productLadderPrices[0].price;
                    }


                    
                } 

                if(window.importifyAlibabaProductData["price"] == 0 && typeof(json_obj.globalData.product.price.productRangePrices) !== "undefined")
                {
                     window.importifyAlibabaProductData["price"] = json_obj.globalData.product.price.productRangePrices.priceRangeLow;
                }   

                if(window.importifyAlibabaProductData["price"] == 0 && typeof(json_obj.globalData.product.price.fixedPrice) !== "undefined")
                {
                     window.importifyAlibabaProductData["price"] = json_obj.globalData.product.price.fixedPrice;
                }  
            }


            if(typeof(json_obj.globalData.product.productBasicProperties) !== "undefined" && json_obj.globalData.product.productBasicProperties.length > 0)
            {
                window.importifyAlibabaProductData["description"] = "<ul>";

                $.each(json_obj.globalData.product.productBasicProperties,
                    function(index,value)
                    {
                        window.importifyAlibabaProductData["description"] += "<li><strong>"+value.attrName+" : </strong> "+value.attrValue+"</li>";
                    }
                );

                window.importifyAlibabaProductData["description"] += "</ul>";
            }

            // Vendor from seller data
            if(typeof(json_obj.globalData.seller) !== "undefined" && typeof(json_obj.globalData.seller.companyName) !== "undefined")
            {
                window.importifyAlibabaProductData["vendor"] = json_obj.globalData.seller.companyName;
            }

            // Extended description — rich content with images from productDescription
            try {
                if(typeof(json_obj.nodeMap) !== "undefined" && typeof(json_obj.nodeMap.module_description) !== "undefined" && typeof(json_obj.nodeMap.module_description.privateData) !== "undefined" && typeof(json_obj.nodeMap.module_description.privateData.productDescription) !== "undefined")
                {
                    var descDetails = json_obj.nodeMap.module_description.privateData.productDescription.details;
                    if(descDetails && descDetails.length > 0)
                    {
                        var extDesc = "";
                        for(var d = 0; d < descDetails.length; d++)
                        {
                            if(descDetails[d].type === "text" && descDetails[d].text)
                            {
                                extDesc += "<p>" + descDetails[d].text + "</p>";
                            }
                            else if(descDetails[d].type === "image" && descDetails[d].url)
                            {
                                var imgUrl = descDetails[d].url;
                                if(imgUrl.indexOf("//") === 0) imgUrl = "https:" + imgUrl;
                                extDesc += '<img src="' + imgUrl + '" style="max-width:100%">';
                            }
                        }
                        if(extDesc.length > 0)
                        {
                            window.importifyAlibabaProductData["extended_description"] = extDesc;
                        }
                    }
                }
            } catch(e) {}
        }

        if(typeof(json_obj.globalData) !== "undefined" && typeof(json_obj.globalData.product) !== "undefined" && typeof(json_obj.globalData.product.sku) !== "undefined" && typeof(json_obj.globalData.product.sku.skuAttrs) !== "undefined")
        {
            for (var i = 0; i < json_obj.globalData.product.sku.skuAttrs.length; i++) 
            {
                var option = {
                    name : json_obj.globalData.product.sku.skuAttrs[i].name,
                    values : []
                }

                if(typeof(json_obj.globalData.product.sku.skuAttrs[i].values) !== "undefined" && json_obj.globalData.product.sku.skuAttrs[i].values.length > 0)
                {
                    for (var j = 0; j < json_obj.globalData.product.sku.skuAttrs[i].values.length; j++) {
                        option.values.push(json_obj.globalData.product.sku.skuAttrs[i].values[j].name);

                        importifyAlibabaOptionMap[json_obj.globalData.product.sku.skuAttrs[i].id+":"+json_obj.globalData.product.sku.skuAttrs[i].values[j].id] = json_obj.globalData.product.sku.skuAttrs[i].values[j].name;

                        if(typeof(json_obj.globalData.product.sku.skuAttrs[i].values[j].originImage) !== "undefined")
                        {
                            var obj = {
                                    val :json_obj.globalData.product.sku.skuAttrs[i].values[j].name,
                                    img : json_obj.globalData.product.sku.skuAttrs[i].values[j].originImage.replace("jpg_250x250.","").replace("png_250x250.")
                                };

                            window.importifyAlibabaProductData["map"].push(obj);
                        }
                    }
                    
                }

                if(option.values.length > 0)
                {
                    window.importifyAlibabaProductData["options"].push(option);
                }
            }
        }

    }

}

function importifyGetAlibabaTags()
{
    var output = "";

    $("head script[type='application/ld+json']").each(
        function()
        {
            if($(this).text().indexOf('"@type": "BreadcrumbList"') > -1)
            {
                var json_obj = JSON.parse($(this).text());

                if(typeof(json_obj.itemListElement) !== "undefined")
                {
                    for(var i=1; i<json_obj.itemListElement.length; i++)
                    {
                        output += json_obj.itemListElement[i].item.name+","
                    }
                }
                output= output.slice(0, -1);
                return output; 
            }
        }
    );
    return output;
}

function get1688JsonObject()
{
    let data_obj;

    $("body script").each(
        function()
        {
            if($(this).text().indexOf("window.__INIT_DATA=") > -1)
            {
                let json_start = $(this).text().indexOf("window.__INIT_DATA=")+19;
                let json_end = $(this).text().length;
                let json_string = $(this).text().substring(json_start,json_end);
                data_obj = JSON.parse(json_string);
            }
        }
    );
    return data_obj;
}

function set1688DescriptionImages(images)
{
    let main_image = "";
    let dividerAdded = false;

    function addDescDivider() {
        if (!dividerAdded && $('#shadow #importify_images .description-images-divider').length === 0) {
            $('#shadow #importify_images').append('<div class="description-images-divider"><div class="desc-divider-line"><span class="desc-divider-title">Description Images</span></div><div class="desc-divider-hint">These images below are extracted from the product description and may include unrelated content. They are unselected by default.</div></div>');
            dividerAdded = true;
        }
    }

    // Try localStorage first (has resolved image URLs from 1688_js_get.js)
    var extDesc = localStorage.getItem("importify_1688_ext_desc");
    if(extDesc && extDesc.indexOf("<img") > -1)
    {
        var tmpDiv = document.createElement("div");
        tmpDiv.innerHTML = extDesc;
        var descImgs = tmpDiv.querySelectorAll("img");
        descImgs.forEach(function(img) {
            var src = img.getAttribute("src") || "";
            if(src.length > 10 && $('#shadow #importify_images img[src="'+src+'"]').length < 1)
            {
                var div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                addDescDivider();
                $('#shadow #importify_images').append(div);
                main_image += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";
                images.push({src:src});
            }
        });

        if(main_image.length > 0)
        {
            $('#shadow #select-main-img .modal-body').append(main_image);
            return true;
        }
    }

    // Fallback: read from page DOM
    if($("div.od-pc-detail-description").length > 0)
    {
        $("div.od-pc-detail-description").find("img").each
        (
            function()
            {
                let src = "";

                if(typeof($(this).attr("data-ks-lazyload")) !== "undefined")
                {
                    src = $(this).attr("data-ks-lazyload");
                }
                else if(typeof($(this).attr("data-src")) !== "undefined")
                {
                    src = $(this).attr("data-src");
                }
                else if(typeof($(this).attr("data-lazyload-src")) !== "undefined")
                {
                    src = $(this).attr("data-lazyload-src");
                }
                else
                {
                   src = $(this).attr("src");
                }

                if(src && src.length > 10 && $('#shadow #importify_images img[src="'+src+'"]').length < 1)
                {
                    let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);

                    main_image += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";

                    images.push({src:src});
                }
            }
        );

        if(main_image.length > 0)
        {
            $('#shadow #select-main-img .modal-body').append(main_image);

            return true;
        }
    }
}