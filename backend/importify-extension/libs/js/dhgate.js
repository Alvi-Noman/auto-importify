window.importifyDhgateProductData;
window.importifyDhgateVariantList = [];
window.importifyDhgateProductJsonObj;
window.importifyLoginData;
window.importifyDhgateProductOptions;

if (window.location.href.indexOf("dhgate") != -1) 
{
    $(document).ready(
        function()
        {
            getDhgateOptionsCall();
        }
    );

    if(href.indexOf('orderId=') >-1){
        $.urlParam = function (name) {
            var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
            if(results)
                return results[1] || 0;
            return false;
        };
        var orderId = $.urlParam('orderId');
        chrome.runtime.sendMessage({
            command : "getOrder",
            link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
        },function (resultOrder) {
            try {
                var order = JSON.parse(resultOrder);
                setOrderAddresStorage(order)
                var variants = order.title.split(' / ');
                getDagateOrder(order, variants);
            } catch(e) { }
        })
    }

    if(location.href.indexOf('order/pageload.do')!= -1) {
        $(document).ready(function () {
            addOrder();
            setTimeout(function () {
                $('#addOrder').click()
            },1000)
            $('#addOrder').click(function(){
                chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],
                    function(order)
                    {
                        if($('.fr.j-change-address').length)
                        {
                           $('.fr.j-change-address')[0].click();
                        }
                        else if($('.fr.j-add-address').length)
                        {
                            $('.fr.j-add-address')[0].click();
                        }

                        setTimeout(function () 
                        {
                            $("#country").click();
                            $("li[data-countrycode='"+order.Country.toLowerCase()+"']").click();


                            if($("#stateList").length > 0)
                            {
                                setTimeout(
                                    function()
                                    {
                                        $("#stateList li").each(
                                            function()
                                            {
                                                if($(this).text().toLowerCase().indexOf(order.Province.toLowerCase()) > -1)
                                                {
                                                   $(this).click(); 
                                                }
                                            }
                                        );
                                    },
                                    1000
                                );
                            }
                            else
                            {
                                 $('.j-state-select').val(order.Province).change();
                            }

                            if($(".j-fullname").length > 0)
                            {
                                $('.j-fullname').val(order.First_name+" "+order.Last_name).change();
                            }
                            else
                            {
                                $('.j-firstname').val(order.First_name).change();
                                $('.j-lastname').val(order.Last_name).change();
                            }

                            $('.j-address1').val(order.Address1).change();

                            if($("#citySelector").length > 0)
                            {
                                $('#citySelector').val(order.City).change();
                            }
                            else
                            {
                                $('.j-city-input').val(order.City).change();
                            }

                            if($("#postalSelector").length > 0)
                            {
                                $("#postalSelector").val(order.Zip).change();
                            }
                            else
                            {
                               $('.j-postalcode').val(order.Zip).change(); 
                            }
                            
                            let country_prefix = "";

                            if(typeof(dhgate_country_prefix[order.Country]) !== "undefined")
                            {
                                country_prefix = dhgate_country_prefix[order.Country];
                            }

                            $('.j-phonenumber').val(order.Phone.replace(country_prefix,"")).change();
                            chrome.storage.sync.remove(['orderId'], function () {});

                            setTimeout(function(){$(".address-form-wrap .j-save-address")[0].click()},3000);
                        },3000);

                });
            })
        })
    }

    $(document).ready(function() {
        var url = window.location.href.split('/');
        var ka = url[url.length-1].split('.')[0];

        /**/
        $('#ctab-productReviews').click();
        var dp=$("body.body-space").length;
        var dp1 =$("body .body-space").length;

        if(dp < 1)
        {
            dp = $("div[class*='productMain']").length;
        }

        if(dp < 1)
        {
            dp = $('div[spm-c="product_main"]').length;
        }

        if(dp>0 || dp1>0){
            if ($(".key-info .hinfo >h1").length > 0 || $(".key-info .fn").length > 0 || $(".a-spacing-top-extra-large").length > 0 || $('#olpProductDetails').length>0 || $("div[class*='productMain_productMain']").length > 0 || $('div[spm-c="product_main"]').length > 0) {
                addBtn();
                if(href.indexOf('orderId=') <0)
                {
                    addMsgBox();
                }
                $("body").on("click", "#addBtnCon", function() {
                    importifySwitchAddButtonLoader();
                    chrome.runtime.sendMessage({
                            command : "checkLogin",
                            },function (result) {

                                if(!result.login)
                                {
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    window.importifyLoginData = result;
                                    startDhgateGui();
                                }
                                else
                                {
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    createMenu('unset', result.message);
                                }
                    });
                });
            }
        }
    });
}


/* Start Gui */
function startDhgateGui()
{
    $("#msg").attr("style","");

    // --- Title: ld+json first, then DOM fallbacks ---
    var name = '';
    try {
        var ldScript = $('script[type="application/ld+json"]').first();
        if(ldScript.length > 0) {
            var ldArr = JSON.parse(ldScript.text());
            var ldProd = (Array.isArray(ldArr) ? ldArr.find(function(d){ return d['@type'] === 'Product'; }) : ldArr) || {};
            if(ldProd.name) name = ldProd.name.replace(/\s*From\s+\w+,.*$/i, '').replace(/\s*\|.*$/, '').trim();
        }
    } catch(e) {}

    if(name.length < 1) name = $("div[data-section='SectionProductTitle'] h1").text().trim();
    if(name.length < 1) name = $("h1").first().text().trim();

    // --- Images: spm-c attribute selector (stable) ---
    var images = [];

    if($("ul[spm-c='imagelist']").length > 0)
    {
        $("ul[spm-c='imagelist'] li img").each(
            function()
            {
                var img = $(this).prop("src").replace('100x100','0x0');
                images.push({
                    src: img
                });
            }
        );
    }



    if (name && images.length > 0) 
    {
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
        var store_platform = window.importifyLoginData.store_platform;
        var store_plan = window.importifyLoginData.plan;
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

            
            $('#review_check').show();
            var div ='';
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
            
            if(store_platform != "4")
            {
                $("#shadow .video-tab").attr("style","");
                    
                if(store_plan == "0")
                {
                    
                     
                    $('#videos').css('opacity', 0)
                                                            $("#shadow .video-tab .video-plan-limitation").attr("style","");
                    
                    $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                }
                getDhgateVideoList();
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
            gui(product);
        });
    }
}

/* gui- dhgate */
function gui(product) {
    
    if(window.location.href.indexOf("aliexpress") >-1 || window.location.href.indexOf("banggood") >-1 || window.location.href.indexOf("alibaba") >-1 || window.location.href.indexOf("dhgate") >-1 || window.location.href.indexOf("taobao") >-1 || window.location.href.indexOf("tmall") > -1)
    {
        $('#full_description_check').parent().attr("style","");
                    
    }
    // --- Vendor: ld+json first, then DOM fallbacks ---
    var supplier = '';
    try {
        var ldScriptV = $('script[type="application/ld+json"]').first();
        if(ldScriptV.length > 0) {
            var ldArrV = JSON.parse(ldScriptV.text());
            var ldProdV = (Array.isArray(ldArrV) ? ldArrV.find(function(d){ return d['@type'] === 'Product'; }) : ldArrV) || {};
            if(ldProdV.offers && ldProdV.offers.seller && ldProdV.offers.seller.name) {
                supplier = ldProdV.offers.seller.name.trim();
            }
        }
    } catch(e) {}

    if(!supplier) supplier = $("a[class*='storeNavagation_storeName']").text().trim();
    if(!supplier) supplier = $('.seller-information > .selle-name > a').text().trim();
    if(!supplier) supplier = $('.byseller > a').text().trim();

    if(supplier) {
        $('#vendorIn').val(supplier);
    }


    var price = 0;
    var cp=0;
    var myarray = [];

    // --- ld+json structured data (most reliable) ---
    try {
        var ldJsonScript = $('script[type="application/ld+json"]').first();
        if(ldJsonScript.length > 0) {
            var ldData = JSON.parse(ldJsonScript.text());
            var ldProduct = Array.isArray(ldData) ? ldData[0] : ldData;
            if(ldProduct && ldProduct.offers && ldProduct.offers.price) {
                price = parseFloat(ldProduct.offers.price);
            }
        }
    } catch(e) {}

    if($("head").text().indexOf("window.__DATAINFO") > -1)
    {
        $("head").find("script").each(
            function()
            {
                if($(this).text().indexOf("window.__DATAINFO") > -1)
                {
                    let start_pos = $(this).text().indexOf("window.__DATAINFO = ")+20;
                    let end_pos = $(this).text().indexOf('"};')+2;
                    let json_string = $(this).text().substring(start_pos,end_pos);
                    try{

                        let json_obj = JSON.parse(json_string);
                        if(typeof(json_obj.data) !== "undefined")
                        {
                            if(typeof(json_obj.data.prodPrice) !== "undefined")
                            {
                                

                                if(typeof(json_obj.data.prodPrice.itemWholesaleRangeVos) !== "undefined" && json_obj.data.prodPrice.itemWholesaleRangeVos.length > 0)
                                {
                                    if(json_obj.data.prodPrice.itemWholesaleRangeVos[0].isHasPromtion)
                                    {
                                        price = json_obj.data.prodPrice.itemWholesaleRangeVos[0].taxPromDiscountPrice;
                                    }
                                    else
                                    {
                                        price = json_obj.data.prodPrice.itemWholesaleRangeVos[0].taxOriginalPrice;
                                    }
                                     
                                }

                                if((price == 0 || typeof(price) == "undefined") && typeof(json_obj.data.prodPrice.firstPrice) !== "undefined")
                                {
                                    price = json_obj.data.prodPrice.firstPrice;
                                }
                            }
                        }
                    }
                    catch(error)
                    {
                    }
                }
            }
        );
    }
    

    if(price == 0 && $("#bulkSavingList").length > 0)
    {
        if($("#bulkSavingList .slick-list .slick-slide").length > 0)
        {
            let tmp_slide = $("#bulkSavingList .slick-list .slick-slide").eq(0);
            let tmp_price_value = $(tmp_slide).children().eq(0).children().eq(0).children().eq(0).children().eq(0).text().trim();
            price = tmp_price_value;
        }
        else if($("#bulkSavingList [spm-index]").length > 0)
        {
            let tmp_price_value = $("#bulkSavingList [spm-index]").eq(0).find("span").first().text().trim();
            price = tmp_price_value;
        }
    }

    // Legacy DOM price selectors removed — ld+json and bulkSavingList cover all current layouts


    if(typeof(price) == "string")
    {
        price = importifyReplaceCurrency(price);
        price = importifyToFloat(price);
    }

    $("#shadow #nameAll").val(product.product.title);

    if($("section[data-section='SectionProductSpecifications']").length > 0)
    {
        var desc = $("section[data-section='SectionProductSpecifications']").children().eq(1).html();
    }
    else if($("#cur-contont-desc .div-specifications ul").length>0) {
        // $(".description a").closest('li').remove();
        var desc = $("#cur-contont-desc .div-specifications").clone();
        if($(desc).find("ul").length > 0)
        {
            $(desc).find("ul").each(
                function()
                {
                    var ul_replace_html = "<p>";
                    $(this).find("li").each(
                        function()
                        {
                            ul_replace_html += "<strong>"+$(this).find("strong").text()+"</strong> "+$(this).find(".des-wrap").text()+"<br>";
                        }
                    );
                    ul_replace_html += "</p>";
                    $(ul_replace_html).insertBefore(this);
                    $(this).remove();
                }
            );
        }
        $(desc).find(".show-more").remove();
        desc = desc.html().replace(/h2/g,'p');
    }else if($(".description").length>0) {
        $(".description a").closest('li').remove();
        $(".description a").remove();
        var desc = $(".description").html().replace(/h2/g,'p');
    }
    else if($("div[class*='prodSpecifications_prodSpecifications']").length > 0)
    {   
        var tmp_desc_string = "";

        $("div[class*='prodSpecifications_prodSpecifications']").find("ul li").each(
            function()
            {
                tmp_desc_string += "<li>";
                tmp_desc_string += "<strong>"+$(this).find('span').text().trim()+"&nbsp;</strong>";
                tmp_desc_string += $(this).find('div').text().trim();
                tmp_desc_string += "</li>";
            }
        );

        if(tmp_desc_string.length > 0)
        {
            desc = "<ul>"+tmp_desc_string+"</ul>";
        }
    }

    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        localStorage.setItem("importify_default_description",desc);
        try { var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description")); } catch(e) { var custom_desc_data = {}; }
        $(".description_checkbox:checked").prop("checked", false);
        if(custom_desc_data.id == "default_desc")
        {
            desc = setDhgateSpecs(true);
            $("#shadow #default_description_check").prop("checked",true);
        }
        else if(custom_desc_data.id == "full_desc")
        {
            desc = setDhgateSpecs(true)+setDhgateOverview(true);
            $("#shadow #full_description_check").prop("checked",true);
        }
        else
        {
            desc = replaceCustomDesc(custom_desc_data);
            $("#shadow #custom_description_check").prop("checked",true);
        }

        var info = desc;

        localStorage.setItem('dsc',desc);
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
    else
    {
    
        var info = desc;

        localStorage.setItem('dsc',desc);
        $("#shadow #description").val(desc);
        localStorage.setItem("importify_default_description",desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        var html = $('#shadow #description').html();
        var newHtml = '';
        $("#shadow #description").find('td, div, span, img, p').removeAttr('style').removeAttr('class').removeAttr('id');
        $('#shadow #description').find('*').removeAttr('style');
        $('#shadow #description').find('*').removeAttr('id');
        $('#shadow #description').find('*').removeAttr('class');
        if($('#shadow #description').find('img').length){
            $('#shadow #description').find('img').remove();
        }
        $('#shadow #description').css('color', 'black');

        $(html).find('li').each(function () {
            if($(this).text().indexOf(':')> -1){
                var itemValue = $(this).text().trim().split(':');
                itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
                newHtml += $(this).html('<li>'+itemValue.join(':').trim()+'</li>').html();
            }else{
                newHtml += '<li>'+$(this).html()+'</li>';
            }
        });
        setTimeout(function () {
            if(newHtml != ''){
                $('#shadow #description').val(newHtml);
                localStorage.setItem("importify_default_description",newHtml);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            }
        },1000)
    }


    $("#shadow #costInShop").val(parseFloat(price).toFixed(2));

    addPriceMultipler();
    if (localStorage.dsc) {
        $("#shadow #description").val(localStorage.dsc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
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
    var title = product.product.title;
    if(show == true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );
        var optionsAndImages = getAliOptions(product);
        if($.isEmptyObject(optionsAndImages.options)){
            optionsAndImages = getDhgateOptions()
        }
        product.product.body_html = "";
        // dhgate get variants
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
        var map = optionsAndImages.map;

        if(window.importifyDhgateVariantList.length > 0)
        {
            product.product.variants = importifyMapDhgateVariantPrices(product.product.variants);
        }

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
        var var_price = ''
        var url = window.location.href.split('/');
        $('#sku_global').val(url[url.length-1].split('.')[0]);

        /* variant images */
        // var variant_images = optionsAndImages.map;
        // $.each(variant_images,function(i,v) {
        //     variant_images[v.val] = map[i];
        // });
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
            $('.selle-name span').remove()
            var supplier ='Store:' +  $('.selle-name').html();

            localStorage.pType = type;
            localStorage.pTag = tag;
            localStorage.pWeight = weight;
            localStorage.dsc =$("#shadow #description").val();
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
            } else if(window.importifyDhgateVariantList.length < 1){

                $.each(product.product.variants,function(i,v){
                    v.price= price
                    v.compare_at_price = oldPrice;
                })
            }
            if (!single) {
                var name = $("#shadow #nameAll").val();
                product.product.title = name;
                product.product.collection = collection;
                product.product.body_html = description;
                product.product.product_type = type;
                product.product.published = published;
                product.product.tags = tag;product.product.vendor = $("#shadow #vendorIn").val();
                product.product.price_markup = price_val;
                product.product.cp = oldPrice_val;
                product.product.cent = priceEnd;
                product.product.sku = sku_code; product.product.weight = weight;
                product.product.main_image = $("#shadow #main_image_path").val();
                product.product.supplier = supplier;
                $.each(product.product.variants, function(k, v) {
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

function getDagateOrder(order, variants) {

    variants = variants.filter(variant => variant != "");
    var selected_count = 0;

    $.each(variants,function(i,v) {
        var count = 0;
        if($(".key-info-line")){
            if($('.key-info-line .j-sku-options').length){
                $('.key-info-line .j-sku-options').each(function () {
                    if($(this).find('.j-list-sku img[title="'+v+'"]').length){
                        selected_count++;
                        $(this).find('.j-list-sku img[title="'+v+'"]').click();
                    }else if($(this).find('.j-list-sku li[data-attrvalname="'+v+'"]').length){
                        selected_count++;
                        $(this).find('.j-select-ul li[data-attrvalname="'+v+'"]').click()
                        $(this).find('.j-select-ul li[data-attrvalname="'+v+'"]').addClass('on')
                    }
                    else if($(this).find('.j-list-sku li[title="'+v+'"]').length){
                        selected_count++;
                        $(this).find('.j-select-ul li[title="'+v+'"]').click()
                        $(this).find('.j-select-ul li[title="'+v+'"]').addClass('on')
                    }else if($(this).find('li.j-list-sku[data-attrvalname="'+v+'"]').length){
                        selected_count++;
                        $(this).find('li.j-list-sku[data-attrvalname="'+v+'"]').click()
                        $(this).find('li.j-list-sku[data-attrvalname="'+v+'"]').addClass('on')
                    }
                })
            }
            else if($('.key-info-line ul[id*="listBuy"]').length){
                $('.key-info-line ul[id*="listBuy"]').each(function () {
                    if($(this).find('.j-list-sku img[title="'+v+'"]').length){
                        selected_count++;
                        $(this).find('.j-list-sku img[title="'+v+'"]').click();
                    }else if($(this).find('.j-list-sku li[data-attrvalname="'+v+'"]').length){
                        selected_count++;
                        $(this).find('.j-select-ul li[data-attrvalname="'+v+'"]').click()
                        $(this).find('.j-select-ul li[data-attrvalname="'+v+'"]').addClass('on')
                    }else if($(this).find('.j-list-sku li[title="'+v+'"]').length){
                        selected_count++;
                        $(this).find('.js-selection li[title="'+v+'"]').click()
                        $(this).find('.js-selection li[title="'+v+'"]').addClass('on')
                    }else if($(this).find(' li[title="'+v+'"]').length){
                        selected_count++;
                        $(this).find('li[title="'+v+'"]').click()
                        $(this).find('li[title="'+v+'"]').addClass('on')
                    }
                })
            }
        }else{
            $(".key-info-line").each(function() {
                var selected = 0
                if($(this).parent().find(".optionlf-tit").length && selected == 0){
                    var option = {
                        name : $(this).parent().find(".optionlf-tit").eq(count).text().replace(":", "").trim(),
                        values : []
                    };

                    if( $("#listBuy_1 li img").length  && selected === 0) {
                        if(option.name == 'Size' ) {
                            $(this).find("ul li").each(function () {
                                if ($(this).text() != '' && $(this).attr('title').trim()==v) {
                                    selected_count++;
                                    selected = 1;
                                    $(this).click();
                                    return false;
                                }
                            })
                        }
                    }
                    if ($(this).find(".options-list").length > 0 && option.values=='' && selected == 0) {

                        $(this).find(".options-list ul li").each(function(){
                            if ($(this).val()!=='-1'&& $(this).attr('title').trim()==v) {
                                selected = 1;
                                selected_count++;
                                $(this).click();
                                return false;
                            }
                        })
                    }
                    if ($(this).find("ul li span .word").length > 0 && option.values=='' && selected == 0) {

                        $(this).find("ul li span .word").each(function(){
                            if ($(this).val()!=='-1' && $(this).text().trim()==v) {
                                selected = 1;
                                selected_count++;
                                $(this).click();
                                return false;
                            }
                        })
                    }
                    if(selected == 0) {
                        $(this).find("ul li img").each(function() {
                            if ($(this).val()!=='-1' && $(this).attr('title').trim()==v) {
                                selected = 1;
                                selected_count++;
                                $(this).click();
                                return false;
                            }
                        });
                    }
                }
                count ++;
            });
        }
    });
    $('input#quantity[name="quantity"]').val(order.quantity);
    setTimeout(function () {
        if((parseInt(selected_count) === variants.length ) || !variants.length) {
            if($('#BuyItNow').length){
                $('#BuyItNow').click()
            }else{
                $('#buyItNow').click();
            }
        }
    },1000)

}


function getDhgateOptionsCall()
{
    if($("#itemCode").length > 0)
    {
        let itemId = $("#itemCode").val();
        $.ajax({url: "https://www.dhgate.com/prod/ajax/pcsku.do?client=pc&lang=en&language=en&itemCode="+itemId+"&url_f=&url_r=", 
            success: function(result){
                        if(typeof(result.data) !== "undefined")
                        {
                            window.importifyDhgateProductOptions = result.data;
                        }
                    },
            error: function()
                    {
                    }

        });
    }
}

function  getDhgateOptions() 
{
    
    var options = [];
    var map = [];

    if(typeof(window.importifyDhgateProductOptions) !== "undefined")
    {
        if(typeof(window.importifyDhgateProductOptions.itemAttrList) !== "undefined")
        {
            $.each(window.importifyDhgateProductOptions.itemAttrList,
                function(index, value)
                {
                    var option = {
                        name:value.attrName,
                        values:[]
                    }

                    $.each(value.itemAttrvalList,
                        function(index_attr, value_attr)
                        {
                            option.values.push(value_attr.attrValName);

                            if(typeof(value_attr.pic0x0Url) !== "undefined" && value_attr.pic0x0Url != null)
                            {
                                var obj = {
                                    val : value_attr.attrValName,
                                    img : value_attr.pic0x0Url
                                };
                                map.push(obj);
                            }
                            else if(typeof(value_attr.picUrl) !== "undefined" && value_attr.picUrl != null)
                            {
                                var obj = {
                                    val : value_attr.attrValName,
                                    img : value_attr.picUrl.replace("200x200","0x0")
                                };
                                map.push(obj);
                            }
                        }
                    )

                    if(option.values.length > 0)
                    {
                        options.push(option);
                    }
                }
            )
        }
    }

    if(options.length > 0)
    {
        return {
            options:options,
            map:map,
        };
    }

    if($("div[spm-c='sku']").length > 0 && $("div[spm-c='sku']").find("p[class*='_skuCurrent']").length > 0)
    {
        $("div[spm-c='sku']").find("p[class*='_skuCurrent']").each(
            function()
            {
                var option = {
                    name:$(this).text().trim().replace(':','') ,
                    values:[]
                }

                if($(this).next().attr("class").indexOf("skuImageType") > -1)
                {
                    $(this).next().find("div[class*='skuImageType_imageTypeItem']").each(
                        function()
                        {
                            option.values.push($(this).attr('spm-index'));
                            var obj = {
                                val : $(this).attr('spm-index'),
                                img : $(this).find('img').attr('src').replace("m/200x200","m/0x0")
                            };
                            map.push(obj);
                        }
                    );
                }
                else if($(this).next().attr("class").indexOf("skuTextType") > -1)
                {
                    if($(this).next().find("div[class*='skuTextType_textItem']").length > 0)
                    {
                        $(this).next().find("div[class*='skuTextType_textItem']").each(
                            function()
                            {
                                option.values.push($(this).attr('spm-index'));
                            }
                        );
                    }
                    else if($(this).next().find(".ant-select-selection-search-input").length > 0)
                    {
                        $(this).next().find(".ant-select-selection-search-input").first().click();
                    }
                }

                if(option.values.length > 0)
                {
                    options.push(option);
                }
            }
        );
    }
    else if($("div[spm-c='sku']").length > 0 && $("div[spm-c='sku']").find("p[class*='_skuCurrent']").length  < 1)
    {
        $("div[spm-c='sku']").children().each(
            function()
            {
                var option = {
                    name:$(this).find("p span").text().trim().replace(':',''),
                    values:[]
                }

                $(this).find("[spam-index]").each(
                    function()
                    {
                        option.values.push($(this).attr('spm-index'));

                        if($(this).find("img").length > 0)
                        {
                            var obj = {
                                val : $(this).attr('spm-index'),
                                img : $(this).find('img').attr('src').replace("m/200x200","m/0x0")
                            };
                            map.push(obj);
                        }
                    }
                );

                if(option.values.length > 0)
                {
                    options.push(option);
                }
            }
        );
    }
    else if($('ul[id*=listBuy_]').length){
        $('ul[id*=listBuy_]').each(function () {
            var optId = '#'+$(this).attr('attrid')
            var optName =$(optId).text();
            var option = {
                name:optName.replace(':','') ,
                values:[]
            }
            if($(this).find('.js-selection li').length){
                $(this).find('.js-selection li').each(function () {
                    option.values.push($(this).attr('title'))
                })

            }else{
                $(this).find('li').each(function () {
                    if($(this).find('img').length){
                        var obj = {
                            val : $(this).attr('title'),
                            img : $(this).find('img').attr('src').replace("100x100/","")
                        };
                        map.push(obj);

                    }
                    option.values.push($(this).attr('title'))
                })

            }
            options.push(option);

        })
    }else if($('.key-info-line .j-options.j-sku-options').length){
        $('.key-info-line .j-options.j-sku-options').each(function (key, value) {
            var option = {
                name:$($('.key-info-lt')[key]).text(),
                values:[]
            }
            if($(value).find('ul li').length){
                $(value).find('ul li').each(function () {
                    if($(this).find('img').length){
                        var obj = {
                            val : $(this).find('img').attr('alt'),
                            img : $(this).find('img').attr('src').replace("100x100/","")
                        };
                        map.push(obj);

                        option.values.push($(this).find('img').attr('alt'))

                    }else{
                        if($(this).find("label").length > 0)
                        {
                            option.values.push($(this).find("label").text().trim());
                        }
                        else if(typeof($(this).attr("data-attrvalname")) !== "undefined")
                        {
                            option.values.push($(this).attr("data-attrvalname"));
                        }
                        else
                        {
                            option.values.push($(this).text().trim());
                        }

                    }
                })

            }else if($(value).find('.j-sku-click label').length){
                $(value).find('.j-sku-click label').each(function () {
                    option.values.push($(this).text())

                })
            }
            options.push(option);

        })
    }
    return {
        options:options,
        map:map,
    };

}

function  addEvent(id) {
    var element = document.getElementById(id);
    var evt = document.createEvent('HTMLEvents');
    evt.initEvent('change', true, true);
    element.dispatchEvent(evt);

}

function setDhgateOverview(return_value = false)
{
    if($(".description-wrap .div-description").length > 0)
    {
        $('html, body').animate({scrollTop:$(".description-wrap .div-description")[0].offsetTop}, 500);
    }

    var output = "";
    
    if($("div[class*='prodDesc_descrptionCon']").length > 0)
    {
        output = $("div[class*='prodDesc_descrptionCon'] div[class*='prodDesc_decHtml']").clone();
    }

    if(output.length < 1 && $(".description-wrap .div-description").length > 0)
    {
        output = $(".description-wrap .div-description").clone();

        if($(output).find(".show-more ").length > 0)
        {
            $(output).find(".show-more ").remove();
        }

        $(output).find("*").attr("style","");
                    
        $(output).find("style").each(
            function()
            {
                $(this).remove();
            }
        );
        
        $(output).find(".related-produc-box").each(
            function()
            {
                $(this).remove();
            }
        );
        $(output).find(".moreBg").each(
            function()
            {
                $(this).remove();
            }
        );
        if($(output).find(".detailmodule_html").length > 0)
        {
            output = $(output).find(".detailmodule_html").clone();

            $(output).find("p").each(
                function()
                {
                    if($(this).find("img").length > 0)
                    {
                        $($(this).find("img")[0]).insertBefore($(this));
                        $(this).remove();
                    }
                    else if($(this).text().trim().length < 1)
                    {
                        $(this).remove();
                    }
                    else if($(this).text().trim().length > 1)
                    {
                        var tmp_text = "<p>"+$(this).text().trim()+"</p>";
                        $(tmp_text).insertBefore($(this));
                        $(this).remove();
                    }
                }
            );

            output = $(output).find(".detailmodule_html").clone();
        }

        if($(output).find(".dec-img-list").length > 0)
        {
            $(output).find(".dec-img-list p").each(
                function()
                {
                    if($(this).find("img").length > 0)
                    {
                        $($(this).find("img")[0]).insertBefore($(this));
                        $(this).remove();
                    }
                    else if($(this).text().trim().length < 1)
                    {
                        $(this).remove();
                    }
                    else if($(this).text().trim().length > 1)
                    {
                        var tmp_text = "<p>"+$(this).text().trim()+"</p>";
                        $(tmp_text).insertBefore($(this));
                        $(this).remove();
                    }
                }
            );

            $(output).find(".pd-titlebox").each(
                function()
                {
                    var tmp_html = "<p>"+$(this).text().trim()+"</p>";
                    $(tmp_html).insertBefore($(this));
                    $(this).remove();
                }
            );
            $(output).find(".pd-content").each(
                function()
                {
                    var currrent_content = this;
                    $(this).find("p").each(
                        function()
                        {
                            var tmp_html = "<p>"+$(this).text().trim()+"</p>";
                            $(tmp_html).insertBefore($(currrent_content));
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            $(this).insertBefore($(currrent_content));
                        }
                    );
                    
                    $(this).remove();
                }
            );
        }

        if(!return_value)
        {
            $("#shadow #description").val(getCheckedVideos()+output.html().replaceAll("<h2","<p").replaceAll("</h2>","</p>"));
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }

    if(output.length < 1 && $("#descWrap").length > 0)
    {
        output = $("#descWrap").children().eq(1).children().eq(0).clone();

        if($(output).find('span[spm-c="seeall_discription"]').length > 0)
        {
            $("#descWrap").children().eq(1).children().eq(0).find('span[spm-c="seeall_discription"]').click();
            output = $("#descWrap").children().eq(1).children().eq(0).clone();
            $(output).find('span[spm-c="seeless_discription"]').remove();
        }

        $(output).find("*").attr("style","");
                    
        $(output).find("style").each(
            function()
            {
                $(this).remove();
            }
        );
        
        $(output).find(".related-produc-box").each(
            function()
            {
                $(this).remove();
            }
        );
        $(output).find(".moreBg").each(
            function()
            {
                $(this).remove();
            }
        );
        if($(output).find(".detailmodule_html").length > 0)
        {
            output = $(output).find(".detailmodule_html").clone();

            $(output).find("p").each(
                function()
                {
                    if($(this).find("img").length > 0)
                    {
                        $($(this).find("img")[0]).insertBefore($(this));
                        $(this).remove();
                    }
                    else if($(this).text().trim().length < 1)
                    {
                        $(this).remove();
                    }
                    else if($(this).text().trim().length > 1)
                    {
                        var tmp_text = "<p>"+$(this).text().trim()+"</p>";
                        $(tmp_text).insertBefore($(this));
                        $(this).remove();
                    }
                }
            );

            output = $(output).find(".detailmodule_html").clone();
        }

        if($(output).find(".dec-img-list").length > 0)
        {
            $(output).find(".dec-img-list p").each(
                function()
                {
                    if($(this).find("img").length > 0)
                    {
                        $($(this).find("img")[0]).insertBefore($(this));
                        $(this).remove();
                    }
                    else if($(this).text().trim().length < 1)
                    {
                        $(this).remove();
                    }
                    else if($(this).text().trim().length > 1)
                    {
                        var tmp_text = "<p>"+$(this).text().trim()+"</p>";
                        $(tmp_text).insertBefore($(this));
                        $(this).remove();
                    }
                }
            );

            $(output).find(".pd-titlebox").each(
                function()
                {
                    var tmp_html = "<p>"+$(this).text().trim()+"</p>";
                    $(tmp_html).insertBefore($(this));
                    $(this).remove();
                }
            );
            $(output).find(".pd-content").each(
                function()
                {
                    var currrent_content = this;
                    $(this).find("p").each(
                        function()
                        {
                            var tmp_html = "<p>"+$(this).text().trim()+"</p>";
                            $(tmp_html).insertBefore($(currrent_content));
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            $(this).insertBefore($(currrent_content));
                        }
                    );
                    
                    $(this).remove();
                }
            );
        }

        if(!return_value)
        {
            $("#shadow #description").val(getCheckedVideos()+output.html().replaceAll("<h2","<p").replaceAll("</h2>","</p>"));
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }
    if(return_value)
    {
        if(output.length > 0)
        {
            return output.html().replaceAll("<h2","<p").replaceAll("</h2>","</p>");
        }
        else
        {
            return "";
        }
    }
}


function setDhgateSpecs(return_value = false)
{
    if($(".description-wrap .div-description").length > 0)
    {
        $('html, body').animate({scrollTop:$(".description-wrap .div-specifications")[0].offsetTop}, 500);
    }

    var output = "";

    if($("div[class*='prodSpecifications_prodSpecifications']").length > 0)
    {   
        var tmp_desc_string = "";

        $("div[class*='prodSpecifications_prodSpecifications']").find("ul li").each(
            function()
            {
                tmp_desc_string += "<li>";
                tmp_desc_string += "<strong>"+$(this).find('span').text().trim()+"&nbsp;</strong>";
                tmp_desc_string += $(this).find('div').text().trim();
                tmp_desc_string += "</li>";
            }
        );

        if(tmp_desc_string.length > 0)
        {
            output = "<ul>"+tmp_desc_string+"</ul>";
        }

        if(!return_value)
        {
            $("#shadow #description").val(getCheckedVideos()+output);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }
    else if($("section[data-section='SectionProductSpecifications']").length > 0)
    {
        output = $("section[data-section='SectionProductSpecifications']").children().eq(1).html();

        if(!return_value)
        {
            $("#shadow #description").val(getCheckedVideos()+output);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }
    if(output.length < 1 &&$(".description-wrap .div-specifications").length > 0)
    {   
        var tmp_desc = $(".description-wrap .div-specifications").clone();
        if($(tmp_desc).find("ul").length > 0)
        {
            $(tmp_desc).find("ul").each(
                function()
                {
                    var ul_replace_html = "<p>";
                    $(this).find("li").each(
                        function()
                        {
                            ul_replace_html += "<strong>"+$(this).find("strong").text()+"</strong> "+$(this).find(".des-wrap").text()+"<br>";
                        }
                    );
                    ul_replace_html += "</p>";
                    $(ul_replace_html).insertBefore(this);
                    $(this).remove();
                }
            );
        }
        $(tmp_desc).find(".show-more").remove();
        output = $(tmp_desc).html().replace(/h2/g,'p');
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

function setDhgateOverviewSpecs()
{
    $("#shadow #description").val(getCheckedVideos()+setDhgateSpecs(true)+setDhgateOverview(true));
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}


function getDhgateVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());
    if($(".col-main .photo-tour").length > 0)
    {
        if($(".col-main .photo-tour .bimg-inner").length > 0)
        {
            $(".col-main .photo-tour .bimg-inner[data-video='1']").each(
                function()
                {
                    var tmp_video_image = $(this).find("img").attr("src");
                    var tmp_video_link = $(this).attr("data-videourl");
                    var tmp_video_width = "100%";
                    var tmp_video_height = "";

                      tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                                            
                }
            );
        }
    }
    else if($("ul[class*='masterMap_smallMapList__']").length > 0)
    {
        if($("ul[class*='masterMap_smallMapList__']").find("i[class*='masterMap_videoIcon__']").length > 0)
        {
            $("ul[class*='masterMap_smallMapList__']").find("i[class*='masterMap_videoIcon__']").parent().trigger("mouseenter");

            if($("div[class*='masterMap_bigMapWarp__']").find("video").length > 0)
            {
                var tmp_video_image = $("div[class*='masterMap_bigMapWarp__']").find("video").attr("poster");
                var tmp_video_link = $("div[class*='masterMap_bigMapWarp__']").find("video").attr("src");
                var tmp_video_width = "100%";
                var tmp_video_height = "";

                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                
            }
        }
    }
    else if($('ul[spm-c="imagelist"]').length > 0)
    {
        // New layout: check for <video> element in DOM first
        var dhgVideo = $('div[spm-c="product_main"] video');
        if(dhgVideo.length > 0)
        {
            var tmp_video_image = dhgVideo.attr("poster") || "";
            var tmp_video_link = dhgVideo.attr("src") || "";
            if(!tmp_video_link) { var dhgSrc = dhgVideo.find("source"); if(dhgSrc.length) tmp_video_link = dhgSrc.attr("src") || ""; }
            if(tmp_video_link)
            {
                var tmp_video_width = "100%";
                var tmp_video_height = "";
                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
            }
        }

        // Fallback: ld+json VideoObject
        if(tmp_video_content_html.length === 0)
        {
            let json_string = $("script[type='application/ld+json']").text();
            let json_obj;
            try { json_obj = JSON.parse(json_string); } catch(e) { json_obj = []; }

            for (var i = 0; i < json_obj.length; i++)
            {
                if(typeof(json_obj[i].duration) !== "undefined")
                {
                    var tmp_video_image2 = json_obj[i].thumbnailUrl;
                    var tmp_video_link2 = json_obj[i].contentUrl;
                    var tmp_video_width2 = "100%";
                    var tmp_video_height2 = "";

                    tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image2+'" data-video-source="'+tmp_video_link2+'" data-video-width="'+tmp_video_width2+'" data-video-height="'+tmp_video_height2+'"><br><input type="checkbox" ></label></div>';
                }
            }
        }
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);

         setVideoClick();
    }
}

function importifyGetDhgateProductData()
{
    // Use pcsku data already fetched by getDhgateOptionsCall() if available
    if(typeof(window.importifyDhgateProductOptions) !== "undefined" && window.importifyDhgateProductOptions)
    {
        window.importifyDhgateProductData = { data: window.importifyDhgateProductOptions };
        importifyGetDhgateOptionsData();
        return;
    }

    // Fallback: fetch pcsku API using #itemCode from DOM
    var itemId = $("#itemCode").val();
    if(!itemId) return;

    var url = "https://www.dhgate.com/prod/ajax/pcsku.do?client=pc&language=en&version=0.1&itemCode="+itemId;

    $.get(url,
        function(data)
        {
            window.importifyDhgateProductData = data;
            importifyGetDhgateOptionsData();
        }
    );
}

function importifyGetDhgateOptionsData()
{
    var importify_product_options = [];

    if(typeof(window.importifyDhgateProductData.data.itemAttrList) == "undefined" || window.importifyDhgateProductData.data.itemAttrList.length > 3)
    {
        setTimeout(function(){startDhgateGui();},2000);
        return;
    }

    for (var i = 0; i < window.importifyDhgateProductData.data.itemAttrList.length; i++) 
    {
        var tmp_option = [];
        tmp_option["name"] = window.importifyDhgateProductData.data.itemAttrList[i].attrName;
        tmp_option["values"] = [];

        if(typeof(window.importifyDhgateProductData.data.itemAttrList[i].itemAttrvalList) !== "undefined")
        {
            for (var j = 0; j < window.importifyDhgateProductData.data.itemAttrList[i].itemAttrvalList.length; j++) 
            {
                var tmp_option_value = [];

                if(importifyCheckOptionValueExists(tmp_option["values"], window.importifyDhgateProductData.data.itemAttrList[i].itemAttrvalList[j].attrValName))
                {
                    tmp_option_value["name"] = tmp_option["name"]+": "+j;
                }
                else
                {
                    tmp_option_value["name"] = window.importifyDhgateProductData.data.itemAttrList[i].itemAttrvalList[j].attrValName;
                }

                tmp_option_value["id"] = window.importifyDhgateProductData.data.itemAttrList[i].itemAttrvalList[j].attrValueId;

                tmp_option["values"].push(tmp_option_value);
            }
        }

        if(tmp_option["values"].length > 0)
        {
            importify_product_options.push(tmp_option);
        }
    }   

    let visible_options = getDhgateOptions();

    importifyGetDhGateVariantData(importify_product_options)
    return importify_product_options;
}
function importifyCheckOptionValueExists(value_list, value)
{
    for(var i=0; i< value_list.length; i++)
    {
        if(value_list[i]["name"] == value)
        {
            return true;
        }
    }

    return false;
}
function importifyGetDhGateVariantData(product_options_list)
{
    var tmp_variant_list = [];

    for(var i=0;i<product_options_list[0].values.length; i++)
    {
        if(typeof(product_options_list[1]) !== "undefined")
        {
            for(var j=0;j<product_options_list[1].values.length; j++)
            {
                if(typeof(product_options_list[2]) !== "undefined")
                {
                    for(var k=0;k<product_options_list[2].values.length; k++)
                    {
                        var tmp_variant_data = [];
                        tmp_variant_data["option_1"] = product_options_list[0].values[i]["name"];
                        tmp_variant_data["option_1_id"] = product_options_list[0].values[i]["id"];
                        tmp_variant_data["option_2"] = product_options_list[1].values[j]["name"];
                        tmp_variant_data["option_2_id"] = product_options_list[1].values[j]["id"];
                        tmp_variant_data["option_3"] = product_options_list[2].values[k]["name"];
                        tmp_variant_data["option_3_id"] = product_options_list[2].values[k]["id"];
                        tmp_variant_data["variant_id"] = product_options_list[0].values[i]["id"]+"_"+product_options_list[1].values[j]["id"]+"_"+product_options_list[2].values[k]["id"];


                        tmp_variant_list.push(tmp_variant_data);
                    }
                }
                else
                {
                    var tmp_variant_data = [];
                    tmp_variant_data["option_1"] = product_options_list[0].values[i]["name"];
                    tmp_variant_data["option_1_id"] = product_options_list[0].values[i]["id"];
                    tmp_variant_data["option_2"] = product_options_list[1].values[j]["name"];
                    tmp_variant_data["option_2_id"] = product_options_list[1].values[j]["id"];
                    tmp_variant_data["variant_id"] = product_options_list[0].values[i]["id"]+"_"+product_options_list[1].values[j]["id"];

                    tmp_variant_list.push(tmp_variant_data);
                }
            }
        }
        else
        {
            var tmp_variant_data = [];
            tmp_variant_data["option_1"] = product_options_list[0].values[i]["name"];
            tmp_variant_data["option_1_id"] = product_options_list[0].values[i]["id"];
            tmp_variant_data["variant_id"] = product_options_list[0].values[i]["id"];

            tmp_variant_list.push(tmp_variant_data);
        }
    }

    window.importifyDhgateVariantList = tmp_variant_list;
    let end_length = tmp_variant_list.length;
    let visible_options = getDhgateOptions();
    let tmp_product = {};
    tmp_product.product = {};

    let tmp_variants = getVariants(visible_options.options, 0, 0, tmp_product, visible_options.map);
    if(tmp_variant_list.length > 100)
    {
        end_length = 100;
    }

    for(var i=0; i<end_length; i++)
    {
        for(var k=0; k<window.importifyDhgateProductData.data.itemSkuRelAttr.length; k++)
        {
            
                if(tmp_variant_list[i]["variant_id"] == window.importifyDhgateProductData.data.itemSkuRelAttr[k].skuAttrVals || tmp_variant_list[i]["variant_id_1"] == window.importifyDhgateProductData.data.itemSkuRelAttr[k].skuAttrVals)
                {
                    tmp_variant_list[i]["item_sku"] = window.importifyDhgateProductData.data.itemSkuRelAttr[k].skuId;
                    var tmp_item_code = 0;

                    if(typeof(window.importifyDhgateProductData.data.itemSkuRelAttr[k].promoInfo) !== "undefined" && typeof(window.importifyDhgateProductData.data.itemSkuRelAttr[k].promoInfo.itemcode) !== "undefined")
                    {
                       tmp_item_code = window.importifyDhgateProductData.data.itemSkuRelAttr[k].promoInfo.itemcode;
                    }

                    if(typeof(window.importifyDhgateProductData.data.itemcode) !== "undefined" )
                    {
                       tmp_item_code = window.importifyDhgateProductData.data.itemcode;
                    }

                    var url = "https://www.dhgate.com/prod/ajax/pcskuprice.do?itemCode="+tmp_item_code+"&skuId="+window.importifyDhgateProductData.data.itemSkuRelAttr[k].skuId+"&language=en&client=pc"+(window.importifyDhgateProductData.data.itemSkuRelAttr[k].inventoryLocation ? "&stockCountry="+window.importifyDhgateProductData.data.itemSkuRelAttr[k].inventoryLocation : "");
                    
                    setTimeout(
                        function(url,end_length)
                        {
                            importifyRequestVariantData(url,end_length);
                        },
                        (i+1)*150, url, end_length
                    );

                }
            
                
            

        }
    }

}

function importifyRequestVariantData(variant_url, end_length)
{
    $.get(variant_url, 
        function(data)
        {
            var url_params = new URL(this.url);

            for (var i = 0; i < end_length; i++) 
            {
                if(window.importifyDhgateVariantList[i].item_sku == url_params.searchParams.get("skuId"))
                {
                    if(typeof(data.data.rangeList[0].taxDisInternationalPrice) !== "undefined")
                    {
                        window.importifyDhgateVariantList[i].price = data.data.rangeList[0].taxDisInternationalPrice.toFixed(2);
                    }

                    if(typeof(data.data.rangeList[0].taxDisInternationalPrice) == "undefined" && typeof(data.data.rangeList[0].taxOrgInternationalPrice) !== "undefined")
                    {
                        window.importifyDhgateVariantList[i].price = data.data.rangeList[0].taxOrgInternationalPrice.toFixed(2);
                    }
                    
                    if(i == end_length -1)
                    {
                        setTimeout(function(){startDhgateGui();},2000);
                    }
                }
            }
        }
    );
}

function importifyMapDhgateVariantPrices(dhgate_variant_list)
{
    var output = [];
    $.each(dhgate_variant_list, function(k, v) 
    {
        for(var i=0; i<window.importifyDhgateVariantList.length; i++)
        {
            if(window.importifyDhgateVariantList[i].option_1 === v.option1)
            {
                if(typeof(window.importifyDhgateVariantList[i].option_2) !== "undefined" && typeof(window.importifyDhgateVariantList[i].option_3) == "undefined" && window.importifyDhgateVariantList[i].option_2 === v.option2)
                {
                    var tmp_item = v;
                    tmp_item.price = window.importifyDhgateVariantList[i].price;
                    tmp_item.compare_at_price = window.importifyDhgateVariantList[i].price;
                    output.push(tmp_item);
                }
                
                if(typeof(window.importifyDhgateVariantList[i].option_2) !== "undefined" && window.importifyDhgateVariantList[i].option_2 === v.option2 && typeof(window.importifyDhgateVariantList[i].option_3) !== "undefined" && window.importifyDhgateVariantList[i].option_3 === v.option3)
                {
                    var tmp_item = v;
                    tmp_item.price = window.importifyDhgateVariantList[i].price;
                    tmp_item.compare_at_price = window.importifyDhgateVariantList[i].price;
                    output.push(tmp_item);
                }

                if(typeof(window.importifyDhgateVariantList[i].option_2) == "undefined" && typeof(window.importifyDhgateVariantList[i].option_3) == "undefined")
                {
                    var tmp_item = v;
                    tmp_item.price = window.importifyDhgateVariantList[i].price;
                    tmp_item.compare_at_price = window.importifyDhgateVariantList[i].price;
                    output.push(tmp_item);
                }
            }
        }
    }
    );

    return output;
}

var dhgate_country_prefix = {
    "AC": "+247",
    "AD": "+376",
    "AE": "+971",
    "AF": "+93",
    "AG": "+1-268",
    "AI": "+1-264",
    "AL": "+355",
    "AM": "+374",
    "AN": "+599",
    "AO": "+244",
    "AR": "+54",
    "AS": "+1-684",
    "AT": "+43",
    "AU": "+61",
    "AW": "+297",
    "AX": "+358-18",
    "AZ": "+374-97",
    "AZ": "+994",
    "BA": "+387",
    "BB": "+1-246",
    "BD": "+880",
    "BE": "+32",
    "BF": "+226",
    "BG": "+359",
    "BH": "+973",
    "BI": "+257",
    "BJ": "+229",
    "BM": "+1-441",
    "BN": "+673",
    "BO": "+591",
    "BR": "+55",
    "BS": "+1-242",
    "BT": "+975",
    "BW": "+267",
    "BY": "+375",
    "BZ": "+501",
    "CA": "+1",
    "CC": "+61",
    "CD": "+243",
    "CF": "+236",
    "CG": "+242",
    "CH": "+41",
    "CI": "+225",
    "CK": "+682",
    "CL": "+56",
    "CM": "+237",
    "CN": "+86",
    "CO": "+57",
    "CR": "+506",
    "CS": "+381",
    "CU": "+53",
    "CV": "+238",
    "CX": "+61",
    "CY": "+90-392",
    "CY": "+357",
    "CZ": "+420",
    "DE": "+49",
    "DJ": "+253",
    "DK": "+45",
    "DM": "+1-767",
    "DO": "+1-809",
    "DZ": "+213",
    "EC": "+593",
    "EE": "+372",
    "EG": "+20",
    "EH": "+212",
    "ER": "+291",
    "ES": "+34",
    "ET": "+251",
    "FI": "+358",
    "FJ": "+679",
    "FK": "+500",
    "FM": "+691",
    "FO": "+298",
    "FR": "+33",
    "GA": "+241",
    "GB": "+44",
    "GD": "+1-473",
    "GE": "+995",
    "GF": "+594",
    "GG": "+44",
    "GH": "+233",
    "GI": "+350",
    "GL": "+299",
    "GM": "+220",
    "GN": "+224",
    "GP": "+590",
    "GQ": "+240",
    "GR": "+30",
    "GT": "+502",
    "GU": "+1-671",
    "GW": "+245",
    "GY": "+592",
    "HK": "+852",
    "HN": "+504",
    "HR": "+385",
    "HT": "+509",
    "HU": "+36",
    "ID": "+62",
    "IE": "+353",
    "IL": "+972",
    "IM": "+44",
    "IN": "+91",
    "IO": "+246",
    "IQ": "+964",
    "IR": "+98",
    "IS": "+354",
    "IT": "+39",
    "JE": "+44",
    "JM": "+1-876",
    "JO": "+962",
    "JP": "+81",
    "KE": "+254",
    "KG": "+996",
    "KH": "+855",
    "KI": "+686",
    "KM": "+269",
    "KN": "+1-869",
    "KP": "+850",
    "KR": "+82",
    "KW": "+965",
    "KY": "+1-345",
    "KZ": "+7",
    "LA": "+856",
    "LB": "+961",
    "LC": "+1-758",
    "LI": "+423",
    "LK": "+94",
    "LR": "+231",
    "LS": "+266",
    "LT": "+370",
    "LU": "+352",
    "LV": "+371",
    "LY": "+218",
    "MA": "+212",
    "MC": "+377",
    "MD": "+373-533",
    "MD": "+373",
    "ME": "+382",
    "MG": "+261",
    "MH": "+692",
    "MK": "+389",
    "ML": "+223",
    "MM": "+95",
    "MN": "+976",
    "MO": "+853",
    "MP": "+1-670",
    "MQ": "+596",
    "MR": "+222",
    "MS": "+1-664",
    "MT": "+356",
    "MU": "+230",
    "MV": "+960",
    "MW": "+265",
    "MX": "+52",
    "MY": "+60",
    "MZ": "+258",
    "NA": "+264",
    "NC": "+687",
    "NE": "+227",
    "NF": "+672",
    "NG": "+234",
    "NI": "+505",
    "NL": "+31",
    "NO": "+47",
    "NP": "+977",
    "NR": "+674",
    "NU": "+683",
    "NZ": "+64",
    "OM": "+968",
    "PA": "+507",
    "PE": "+51",
    "PF": "+689",
    "PG": "+675",
    "PH": "+63",
    "PK": "+92",
    "PL": "+48",
    "PM": "+508",
    "PR": "+1-787",
    "PS": "+970",
    "PT": "+351",
    "PW": "+680",
    "PY": "+595",
    "QA": "+974",
    "RE": "+262",
    "RO": "+40",
    "RS": "+381",
    "RU": "+7",
    "RW": "+250",
    "SA": "+966",
    "SB": "+677",
    "SC": "+248",
    "SD": "+249",
    "SE": "+46",
    "SG": "+65",
    "SH": "+290",
    "SI": "+386",
    "SJ": "+47",
    "SK": "+421",
    "SL": "+232",
    "SM": "+378",
    "SN": "+221",
    "SO": "+252",
    "SO": "+252",
    "SR": "+597",
    "ST": "+239",
    "SV": "+503",
    "SY": "+963",
    "SZ": "+268",
    "TA": "+290",
    "TC": "+1-649",
    "TD": "+235",
    "TG": "+228",
    "TH": "+66",
    "TJ": "+992",
    "TK": "+690",
    "TL": "+670",
    "TM": "+993",
    "TN": "+216",
    "TO": "+676",
    "TR": "+90",
    "TT": "+1-868",
    "TV": "+688",
    "TW": "+886",
    "TZ": "+255",
    "UA": "+380",
    "UG": "+256",
    "US": "+1",
    "UY": "+598",
    "UZ": "+998",
    "VA": "+379",
    "VC": "+1-784",
    "VE": "+58",
    "VG": "+1-284",
    "VI": "+1-340",
    "VN": "+84",
    "VU": "+678",
    "WF": "+681",
    "WS": "+685",
    "YE": "+967",
    "YT": "+262",
    "ZA": "+27",
    "ZM": "+260",
    "ZW": "+263"
};