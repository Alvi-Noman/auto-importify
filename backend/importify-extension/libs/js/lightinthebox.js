if (location.href.indexOf("inthebox.") != -1) {
    if (window.location.href.indexOf("lightinthebox") != -1) {
        $.urlParam = function (name) {
            var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(window.location.href);
            return results[1] || 0;
        };
        var order = [];
        if (window.location.href.indexOf("&orderId=") != -1) {
            var orderId = $.urlParam('orderId');
            chrome.runtime.sendMessage({
                command : "getOrder",
                link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
            },function (resultOrder) {
                order = JSON.parse(resultOrder);
                localStorage.setItem('order', resultOrder);
                getLightintheboxOrder(order, false);
                var form_submit = $(".cart_quantity_frm").attr("action");
                form_submit += "&action=importify";
                $(".cart_quantity_frm").attr("action",form_submit)
            })
        }
        if (window.location.href.indexOf("&selected=") != -1) {
            var selected = $.urlParam('selected');
            getGearbestOrder(null, selected);
        }
        if (window.location.href.indexOf("main_page=shopping_cart") != -1 && window.location.href.indexOf("action=importify") != -1) {
            window.location.href =  $('a[title="Proceed to Checkout"]').attr('href')+'#&addOrder=true';
        }
        if(window.location.href.indexOf("&addOrder=") != -1){
            var addOrder_ = $.urlParam('addOrder');
            if(addOrder_) {
                addOrder();
                $('#addOrder').click(function(){
                    chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],function(order){
                        var phone = order.Phone.split(')');
                        var phon_right = phone[1];
                        var phon_left = phone[0].split('(')[1];
                        $('#country option:selected').attr('selected', false);
                        $('#country option').each(function () {
                            if($(this).text() == order.Country) {
                                $(this).attr('selected', true);
                                $('#country_chzn>a>span').text(order.Country);
                            }
                        });
                        $('select[name="province"] option[value="'+order.Province+'"]').prop('selected', true);
                        $('input[name="firstname"]').val(order.First_name);
                        $('input[name="lastname"]').val(order.Last_name);
                        $('input[name="street_address"]').val(order.Address1);
                        $('input[name="suburb"]').val(order.Address2);
                        $('input[name="city"]').val(order.City);
                        $('input[name="postcode"]').val(order.Zip);
                        $('input[name="phone"]').val(phon_right);
                        $('#countryCode').val('+'+phon_left);
                        $('#phoneSample').text('Example: +'+phon_left+' '+phon_right);
                    });
                });
            }
        }
    }
    $(document).ready(function() {
        var url = window.location.href.split('_p')[1];
        if(url)
            var ka = url.split('.')[0];

        var dp=$("body.product-info-new").length;
        if(dp < 1) {
            dp = $('.product-main').length;
        }
        if(dp>0 ){
            if ($('span[itemprop="name"]').length || $('.widget.prod-info-title').length) {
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
                                var name = $('span[itemprop="name"]').text().trim();
                                var images = [];
                                var arr2=[];
                                var pImg = $("div #imgTagWrapperId img").prop("src");

                                if(name.length < 1)
                                {
                                    let product_json_data = getLightInTheBoxJsonData();

                                    if(typeof(product_json_data) !== "undefined")
                                    {
                                        let obj_keys = Object.keys(product_json_data);
                                        name = product_json_data[obj_keys[0]].original_name;
                                    }
                                }
                                if(!name || name.length < 1) { if(_data.title) name = _data.title; }

                                if($(".left .item").length>0) {
                                    $(".left .item img").each(function () {
                                        var img = $(this).data("normal");
                                        images.push({
                                            src: img
                                        });
                                    });
                                } else if($(".down .item").length>0) {
                                    $(".down .item img").each(function () {
                                        var img = $(this).data("normal");
                                        images.push({
                                            src: img
                                        });
                                    });
                                } else if($("#product-main .slide-item > img").length) {
                                    $("#product-main .slide-item > img").each(function () {
                                        var img = $(this).attr("data-src");
                                        if(img === undefined || !img.length) {
                                            img = $(this).attr("src");
                                        }

                                        images.push({
                                            src: img
                                        });
                                    });
                                }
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
                                        $.each(images,function(i,v){
                                            div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                                        });
                                        $('#importify_images').append(div);
                                        var undefined;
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
                                        gui_light(product);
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




function getLightintheboxOrder(order) {
    if (order !== undefined && !$.isEmptyObject(order)) {
        setOrderAddresStorage(order);


        var variant = order.title;
        variant = variant.split('&')[0].replace('#', "");
        var variants = variant.split(' / ');
        var countSelected = 0;
        $.each(variants, function (i, variant) {

            $('ul.widget.attributes>li').each(function () {
                $(this).find("h5 b").remove();
                $(this).find("h5 a").remove();
                if ($(this).find('.attr-v-show .attr-list-select  option').length > 0) {

                    $(this).find('.attr-v-show .attr-list-select option:not(:first)').each(function () {
                        if ($(this).text().trim() == variant) {
                            countSelected++;
                            $(this).trigger('change');
                        }
                    });
                }
                else if ($(this).find('.attr-v-show span').length > 0) {
                    $(this).find('.attr-v-show span').each(function () {
                        if ($(this).text().trim() == variant) {
                            countSelected++;
                            $(this).trigger('change');
                        }
                    });
                }
                else if ($(this).find('.attr-v-show-div .attr-list-select  option').length > 0) {
                    $(this).find('.attr-v-show-div .attr-list-select option:not(:first)').each(function () {
                        if ($(this).text().trim() == variant) {
                            countSelected++;
                            $(this).prop('selected', true);
                        }
                    });
                }
                else if ($(this).find('.attr-v-show-div span').length > 0) {
                    $(this).find('.attr-v-show-div span').each(function () {
                        var id = $(this).attr('image-id');
                        if ($(this).text().trim() == variant) {
                            countSelected++;
                            $(this).trigger('change');
                        }
                    });
                }
                else if ($(this).find('option').length > 0) {
                    $(this).find('option:not(:first)').each(function () {
                        if ($(this).text().trim() == variant) {
                            countSelected++;
                            $(this).prop('selected', true);
                        }
                    });
                }
            });
        });
        if (parseInt(countSelected) == variants.length) {
            $('#p-i-o').eq(0).submit();
        } else {
            //is not Selected aliexpress

        }
    }
}



function gui_light(product)
{
    var _data = importifyExtractProductData();
    let product_json_data = getLightInTheBoxJsonData();
    let product_data_obj;
    if(typeof(product_json_data) !== "undefined")
    {
        let obj_keys = Object.keys(product_json_data);
        product_data_obj = product_json_data[obj_keys[0]];
    }

    var price = 0;
    var cp=0;

    price = $('span[itemprop="price"]').text().trim();

    if(price == "" && typeof(product_data_obj) !== "undefined")
    {
        if(typeof(product_data_obj.salePrice) !== "undefined")
        {
            price = product_data_obj.salePrice;
        }
    }
    
    cp = price;
    //console.log(price);
    if(typeof(price) == "string")
    {
        price = importifyReplaceCurrency(price);
        price = importifyToFloat(price);
    }
    if(!price) price = _data.price || 0;
    $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    addPriceMultipler();

    var desc = '';
    var mobile = false;
    $("#shadow #nameAll").val(product.product.title);
    if($("#prod-description-specifications").length) {
        $("#prod-description-specifications a ").each(function(){
            $(this).replaceWith('<p>' + $(this).text() + '</p>');
        });
        desc = $("#prod-description-specifications").html();
    }else if($(".description-container.less").length) {
        desc = $(".description-container.less").html();
    } else if($('.description-left').length){
        $(".description-left a ").each(function(){
            $(this).replaceWith('<p>' + $(this).text() + '</p>');
        });
        $('.description-left .prod-des-v').each(function () {
            $(this).remove();
        });
        $(".description-left .prod-desc-g").each(function () {
            $(this).remove();
        });
        $(".description-left").find('script').remove();
        desc = $(".description-left").html();
    }else if($('.item-details .detail-block a.normal-title').length){
        mobile = true;
        $.get($('.item-details .detail-block a.normal-title').attr('href'), function (descriptionData) {
            descriptionData = descriptionData.slice(descriptionData.indexOf('<body'), descriptionData.indexOf('</body>')+7);
            $('body').append('<div class="importify-description-inbox" style="display: none">'+descriptionData+'</div>');
            $(".importify-description-inbox").find('script').remove();
            desc =  $(".importify-description-inbox").find('.detail-page-block').html();

            $(".importify-description-inbox").remove();

            $("#shadow #description").val(desc);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        });
    }else if($(".description-container .description-item").first().length > 0)
    {
        desc = $(".description-container .description-item").first().html();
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
    if(!mobile && desc !== undefined && desc.length) {
        localStorage.setItem('dsc',desc);
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

    }

    if($('#shadow #description').find('tr').length){
        var html = $('#shadow #description').val();
        var newHtml = '';
        $(html).find('tr').each(function () {
            if($(this).find('td').length || $(this).find('th').length){
                var itemValue = $(this).find('th').text()
                itemValue = '<b>'+itemValue.trim()+'</b>';
                newHtml += '<li>'+itemValue+':'+$(this).find('td').text()+'</li>';
            }
        });
        $('#shadow #description').val(newHtml);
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

    if (_data.vendor) {
        if(!$("#shadow #vendorIn").val()) $("#shadow #vendorIn").val(_data.vendor);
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

        var optionsAndImages = getAliOptions(product);
        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
        var map = optionsAndImages.map;

        if(map.length < 1)
        {
            map = getLightInTheBoxImageMap();
            optionsAndImages.map = map;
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
        var url = window.location.href.split('_p')[1];
        $('#sku_global').val(url.split('.')[0]);
        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);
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
                product.product.sku = sku_code;
                product.product.weight = weight;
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

function getLightInTheBoxImageMap()
{
    var map = [];

    if($("ul.attributes li.attr-model").length > 0)
    {
        $("ul.attributes li.attr-model").each(
            function()
            {
                if($(this).find("span.sku-item").length > 0)
                {
                    $(this).find("span.sku-item").each(
                        function()
                        {
                            if($(this).find("img").length > 0)
                            {
                                var val = $(this).attr("data-content");
                                var img = $(this).find("img").attr('src').replace("/50x50/","/x/").replace("/64x84/","/x/");
                                var obj = {
                                    val : val,
                                    img : img
                                };
                                map.push(obj);
                            }
                        }
                    );
                } 
            }
        );
    }

    return map;
}

function getLightInTheBoxJsonData()
{
    let json_obj_data;
    
    if($("body script[id='_prodInfoConfig_']").length)
    {
        let json_string = $("body script[id='_prodInfoConfig_']").attr("data-config");

        try {
            json_obj_data = JSON.parse(json_string);
        }
        catch(e)
        {

        }
    }

    return json_obj_data;
}