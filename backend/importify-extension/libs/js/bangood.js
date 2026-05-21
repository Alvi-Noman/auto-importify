
if(href.indexOf('banggood') > -1) {
    $.urlParam = function (name) {
        var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(window.location.href);
        if(results)
            return results[1] || 0;
        return false;
    };
    if(href.indexOf('orderId=') >-1){
        chrome.storage.sync.set({banggoodCart: true});
        var orderId = $.urlParam('orderId');
        chrome.runtime.sendMessage({
            command : "getOrder",
            link: 'https://app.importify.net/dashboard/products/get-order?id=' + orderId,
        },function (resultOrder) {
            var order = JSON.parse(resultOrder);
            getBanggoodOrder(order);
        })
    }
    else if(window.location.href.indexOf('shopping_cart_new') >-1){
        $('.proceed_parent a')[0].click()
    }
    else if(href.indexOf('checkout.html') > -1) {
        chrome.storage.sync.get('banggoodCart', function (data) {
            if((data.banggoodCart || href.indexOf('importifyCart=true') > -1) && href.indexOf('&adressSet=true') < 0 ) 
            {
                if(data.banggoodCart) {
                    chrome.storage.sync.set({banggoodCart: false});
                    window.history.pushState(null,"", href+'#&importifyCart=true');
                }
                addOrder();
                setTimeout(function () {
                    $('#addOrder').click()
                },1000)
                if($('#add_address_area').css('display') == 'none')
                    $('span[data-point-id="1101300136"]')[0].click();
                $('#addOrder').click(function(){
                    if($('.addnew_shipping_address_btn').length){
                        $('.addnew_shipping_address_btn')[0].click()
                    }
                    if($(".address-btn .add-new-address").length)
                    {
                        setTimeout(function () {
                            $(".address-btn .add-new-address")[0].click();
                            setTimeout(
                                function(){autofillBanggoodAddress();},
                                4000
                            );
                        },3000);
                    }
                    else
                    {
                        setTimeout(function () {
                            chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],function(order){
                                var phone = order.Phone.replace(/[ ()-]/g, '');
                                if(order.Country == 'US') {
                                    order.Country = 'United States';
                                }
                                $('.inputbox .select_box ul > li').each(function () {
                                    if($(this).find('a').text() == order.Country) {
                                        $(this).find('a')[0].click();
                                        $(this)[0].click();
                                    }
                                });

                                setTimeout(function () {
                                    $('.inputbox#zoneList .select_box ul > li').each(function () {
                                        if($(this).find('a').text() == order.Province) {
                                            $(this).find('a')[0].click();
                                        }
                                    });
                                    $('input#firstname').val(order.First_name);
                                    $('input#lastname').val(order.Last_name);
                                    $('input#address').val(order.Address1);
                                    $('input#address2').val(order.Address2);
                                    $('input#city').val(order.City);
                                    $('input#postcode').val(order.Zip);
                                    $('input#telephone').val(phone);
                                    $('#zoneList ul > li').each(function () {
                                        var nameProvince = $(this).find('>a').text();
                                        nameProvince = $.trim($(this).find('>a').text());
                                        nameProvince = nameProvince.toLowerCase();
                                        if(nameProvince == order.Province.toLowerCase()) {
                                            $(this).attr('style', 'display:list-item').trigger('change');
                                            $(this).closest('.cartselect').find('.select_text span.text:first').html($(this).find('>a').text());
                                        }
                                    });
                                }, 3000);
                            });
                        },3000)
                    }
                });
            }
            else if(window.location.href.indexOf('importifyCart=true') > -1 && window.location.href.indexOf('&adressSet=true') > -1)
            {
                setTimeout(
                    function()
                    {
                        proceedWithOrder();
                    },3000
                );
            }
        });
    }
    else {

        $(document).ready(function() {
            var url = window.location.href.split('-p-');
            var ka = url[url.length-1].split('.')[0];


            setTimeout(function () {
                var dp=$("body .pro_right").length;
                var dp1 =$("body .good_view").length;
                //let isProductPage = $("meta[property='og:type']").attr('content') == 'product' || $("meta[property='og:type']").attr('content') == 'article';
                let isProductPage = $(".item_wrap").length;
                let isProductPage2 = $(".product-main").length;
                if(dp>0 || dp1>0 || isProductPage > 0 || isProductPage2 > 0){
                    if ($(".good_main >h1").length > 0 || $(".pro_right >h1").length > 0 || isProductPage > 0 || isProductPage2 > 0) {
                        addBtn();
                        addMsgBox();
                        $("body").on("click", "#addBtnCon", function() 
                        {
                            importifySwitchAddButtonLoader();

                            const targetNode = $(".tab-cnt-detail .tab-cnt-description")[0];
                            const config = { attributes: true, childList: true, subtree: true };
                            var cnt_delay = 1;
                            const callback = function(mutationsList, observer) 
                            {
                                for(const mutation of mutationsList) 
                                {
                                    setTimeout(function(){$('html, body').animate({scrollTop:mutation.target.offsetTop}, 10);}, 250*cnt_delay);
                                    cnt_delay=cnt_delay+1;
                                }
                            };

                            const observer = new MutationObserver(callback);
                            //observer.observe(targetNode, config);
                            if($(".detail-tab-bar").length > 0)
                            {
                                $('html, body').animate({scrollTop:$(".detail-tab-bar")[0].offsetTop}, 1000);
                            }
                            chrome.runtime.sendMessage({
                                command : "checkLogin",
                                },function (result) {

                                    if(!result.login)
                                    {
                                        $('#addBtnCon').hide();
                                        $(".importify-processing-btn").remove();

                                        if($('.title_strong').length) {
                                            var name = $('.title_strong').text().trim();
                                        }
                                        else if($(".pro_right >h1").length > 0 ) {

                                            var name = $(".pro_right >h1").text().trim();

                                        } else {
                                            name = $('meta[property="og:title"]').attr('content');
                                        }

                                        if(name.length < 3)
                                        {
                                            name = $("h1.product-title .product-title-text").attr("data-text").trim();
                                        }
                                        var _data = importifyExtractProductData();
                                        if(!name || name.length < 3) { if(_data.title) name = _data.title; }
                                        var images = [];


                                        if($(".good_photo_min").length>0) {
                                            $(".good_photo_min ul li a").each(function () {
                                                var img = $(this).attr("big").split('._')[0];
                                                images.push({
                                                    src: img
                                                });
                                            });
                                        }else if($(".pro_left .image_additional").length>0) {
                                            $(".pro_left .image_additional a img").each(function () {
                                                var img = $(this).data("normal");
                                                images.push({
                                                    src: img
                                                });
                                            });
                                        }  else if($("#imageBlockThumbs").length>0) {
                                            $("#imageBlockThumbs  img").each(function () {
                                                var img = $(this).prop("src").split('._')[0] + '.jpg';
                                                images.push({
                                                    src: img
                                                });
                                            });
                                        }
                                        else if($(".thumbnail-box").length>0) {
                                            $(".thumbnail-box ul li").each(function () {
                                                var img = $(this).attr("data-large");
                                                images.push({
                                                    src: img
                                                });
                                            });
                                        }
                                        else $("#ebooksImageBlock  img").each(function () {
                                                var img = $(this).prop("src").split('._')[0] + '.jpg';
                                                images.push({
                                                    src: img
                                                });
                                            });

                                        if(images.length < 1)
                                        {
                                            $(".product-image .imgList-slide ul li").each(
                                                function()
                                                {
                                                    var img = $(this).attr("data-large");
                                                    images.push({
                                                        src: img
                                                    });
                                                }
                                            );
                                        }
                                        if(!images.length && _data.images && _data.images.length) images = _data.images;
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
                                                
                                                $('#review_check').show();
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
                                                    setTimeout(function(){getBanggoodVideoList();gui_banggood(product);},4000);
                                                }
                                                else
                                                {
                                                    setTimeout(function(){getBanggoodVideoList();gui_banggood(product);},4000);
                                                }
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
            }, 400)


        });
    }
}

function getBanggoodOrder(order ) {
    if (order !== undefined && !$.isEmptyObject(order)) {
        setOrderAddresStorage(order);
        var variant = order.title;
        variant = variant.split('&')[0].replace('#', "");
        var variants = variant.split(' / ');
        var countSelected = 0;
        $(window).load(function () {
            $.each(variants, function (i, variant) {
                setTimeout(function () {
                    $('.good_main .item_box.attr').each(function () {
                        if ($(this).find('a').length) {
                            $(this).find('a').each(function () {
                                if ($(this).attr('title').trim().toLowerCase() == variant.toLowerCase()) {
                                    if($(this).find('img').length) {
                                        if(!$(this).hasClass('out_stock_img')) {
                                            $(this)[0].click();
                                            $(this).find('a')[0].click();
                                            countSelected++;
                                        }
                                    } else {
                                        if(!$(this).hasClass('out_stock')) {
                                            $(this)[0].click();
                                            $(this).find('a')[0].click();
                                            countSelected++;
                                        }
                                    }
                                }
                            });
                        }
                    });
                    $('.item_color_box').each(function () {
                        if ($(this).find('li').length) {
                            $(this).find('li').each(function () {
                                if ($(this).attr('title').trim().toLowerCase() == variant.toLowerCase()) {
                                    if($(this).find('img').length) {
                                        if(!$(this).hasClass('out_stock_img')) {
                                            $(this)[0].click();
                                            $(this).find('a')[0].click();
                                            countSelected++;
                                        }
                                    } else {
                                        if(!$(this).hasClass('out_stock')) {
                                            $(this)[0].click();
                                            $(this).find('a')[0].click();
                                            countSelected++;
                                        }
                                    }
                                }
                            });
                        }
                    });
                    $('.item_size_box .item_size_bd .clearfix').each(function () {
                        if ($(this).find('.listSize').length) {
                            $(this).find('.listSize').each(function () {
                                if ($(this).attr('data-name').trim().toLowerCase() == variant.toLowerCase()) {
                                    if($(this).find('img').length) {
                                        if(!$(this).hasClass('out_stock_img')) {
                                            $(this)[0].click();
                                            $(this).find('a')[0].click();
                                            countSelected++;
                                        }
                                    } else {
                                        if(!$(this).hasClass('out_stock')) {
                                            $(this)[0].click();
                                            $(this).find('a')[0].click();
                                            countSelected++;
                                        }
                                    }
                                }
                            });
                        }
                    });
                    $(".product-block .block-cnt").each(
                        function()
                        {
                            if($(this).find("a").length > 0)
                            {
                                $(this).find("a").each(
                                    function()
                                    {
                                        if (typeof($(this).attr('title')) != "undefined" && $(this).attr('title').trim().toLowerCase() == variant.toLowerCase()) 
                                        {
                                            $(this).trigger("click");
                                            countSelected++;
                                        }
                                    }
                                );
                            }
                        }
                    );
                }, 1200 * i);

            });
            setTimeout(function () {
                if ( (parseInt(countSelected) == variants.length) ) 
                {
                    if($('.add_buy_now').length > 0)
                    {
                        $('.add_buy_now')[0].click();
                    }

                    if($(".product-action .buy-now-btn").length > 0)
                    {
                        $(".product-action .buy-now-btn")[0].click();
                    }
                    // setInterval(function () {
                    //     window.location.href = 'https://www.banggood.com/shopping_cart_new.php?&addOrder=true';
                    // }, 1200);

                } else {

                }

            }, 1010* variants.length +1);
        });
    }
}
function getBangoodPrice() {
    var price = 0;

    // Price new version
    if($(".now").length>0) {
        price = importifyReplaceCurrency($(".now").text().trim());
        var myarray = price.split('  ');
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
    else if(price ==0 && $('.pro_price  b').length>0){

        price = importifyReplaceCurrency($(".pro_price b").text().trim());
        var myarray = price.split('  ');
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
    else if($('.item_now_price').length){
        price = $('.item_now_price').text().trim();
        price = importifyReplaceCurrency(price);
        cp = price;

    }

    if(price == '' && $('meta[itemprop="price"]').length) {
        price = importifyReplaceCurrency($('meta[itemprop="price"]').attr('content'));
        cp = price;
    }

    if(price == 0 || price == '' | typeof(price) == "undefined")
    {
        price = importifyReplaceCurrency($(".main-price").text().trim());
    }

    price = importifyToFloat(price);
    return price
}


function gui_banggood(product) {
    var _data = importifyExtractProductData();
    var price = getBangoodPrice();
    if(!price) price = _data.price || 0;
    var cp=0;
    var myarray = [];
    var desc = "";

    if(window.location.href.indexOf("aliexpress") >-1 || window.location.href.indexOf("banggood") >-1 || window.location.href.indexOf("alibaba") >-1 || window.location.href.indexOf("dhgate") >-1 || window.location.href.indexOf("taobao") >-1 || window.location.href.indexOf("tmall") > -1)
    {
        $('#full_description_check').parent().attr("style","");
                    
    }
    
    $("#shadow #nameAll").val(product.product.title);
    desc = getBanggoodDescription();

    if(desc.length < 2)
    {
        if($("#J-specification .specification-box").length > 0)
        {
            desc = $("#J-specification .specification-box").html();

        }

        if($(".detail-tab-cnt .tab-cnt-description #specification").length > 0 && $(".detail-tab-cnt .tab-cnt-description #specification").html().length > 0  && desc.length < 1)
        {
            desc = $(".detail-tab-cnt .tab-cnt-description #specification").html();
        }

        if($(".detail-tab-cnt .tab-cnt-description .tab-cnt").length > 0 && desc.length < 1)
        {
           desc = $(".detail-tab-cnt .tab-cnt-description .tab-cnt").html();
        }

        if($(".good_tabs_box #specification").length>0)
        {
            desc = $(".good_tabs_box #specification table").html();

        }
        
        if($("#tab-description ").length>0 && desc.length < 1)
        {
            $("#tab-description img ").remove();
            $("#tab-description a ").remove();
            var whole = $("#tab-description").html();
            desc = whole.split('Package')[0]+ ' ';
        }

        if($('div[aria-cont="productdetails"]').length && desc.length < 1){
            desc = $('div[aria-cont="productdetails"]').html()
        }

        if(typeof(desc) == "undefined" || desc.length < 1)
        {
            desc = $(".tab-cnt-description").text().trim();
        }
    }

    if(price != undefined) {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }else{
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }

    addPriceMultipler();

    localStorage.setItem("importify_default_description",desc);
    localStorage.setItem('dsc',desc);

    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
        $(".description_checkbox:checked").prop("checked", false);
        if(custom_desc_data.id == "default_desc")
        {
            // desc = setBanggoodSpecs(true);
            $("#shadow #default_description_check").prop("checked",true);
        }
        else if(custom_desc_data.id == "full_desc")
        {

            desc = setBanggoodSpecs(true)+setBanggoodOverview(true);
            $("#shadow #full_description_check").prop("checked",true);
        }
        else
        {
            desc = replaceCustomDesc(custom_desc_data);
            $("#shadow #custom_description_check").prop("checked",true);
        }
        var info = desc;
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
    else
    {
        var info = desc;
        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        
    }


    
    


    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag && localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes") {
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
    var new_images = Array.from(product.product.images);
    var show = true;
    var title = product.product.title;
    if(show == true){
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        if(localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes")
        {
            $("#shadow #tagIn").val(importifyGetBanggoodTags());
        }

        var optionsAndImages = getBanggoodOptions(product);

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
        var url = window.location.href.split('-p-');
        $('#sku_global').val(url[url.length-1].split('.')[0])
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
            var price_val = localStorage.getItem('PriceMarkup');
            var oldPrice_val = localStorage.getItem('ComparePrice');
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


function getBanggoodOptions(){
var options= [];
var map = [];

        if($('.good_main').length) {
            $('.good_main .item_box.attr').each(function(inx){
                var option = {
                    name : $(this).find(".item_name").text().replace(":", "").trim(),
                    values : []
                };

                $(this).find('a').each(function() {
                    var val = $(this).attr('title');
                    if($(this).find('img').length) {
                        var img = $(this).find('img').attr('largeimage');
                        var obj = {
                            val : val,
                            img : img
                        };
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
                    option.values.push($(this).attr('title'));
                });
                options.push(option);
            });
        } else if(!$('.good_main').length){
            if($('.item_color_box').length){
                var option = {
                    name : $('.item_color_box').attr('data-text'),
                    values : []
                };
                $('.item_color_box li').each(function () {
                    option.values.push($(this).attr('title'));
                    var img = $(this).attr('data-large');
                    var value = $(this).attr('data-name');
                    var obj = {
                        val : value,
                        img : img
                    };
                    map.push(obj);
                })
                
                options.push(option);
                
            }
            if($('.item_size_box').length){
                $('.item_size_box').each(function () {
                    var option = {
                        name : $(this).attr('data-text'),
                        values : []
                    };
                    if($('.item_size_box .size_left').length && $('.item_size_box .size_left').attr('data-name') != undefined){
                        $.each($('.item_size_box .size_left').attr('data-name').split(','), function (key, value) {
                            option.values.push(value);
                        })
                        options.push(option)
                    }else if($(this).find('.listSize a').length){

                        $(this).find('.listSize a').each(function () {

                            option.values.push($(this).text());
                        })
                        options.push(option)
                    }

                })

            }
        }
        else
        {
            var google_tag = $('script[type="text/javascript"]:contains("var google_tag_params")');
            if(google_tag.length) {
                var google_tag_html = google_tag.html();
                if(google_tag_html.length) {
                    google_tag_html = google_tag_html.split(';')[0].trim();
                    var google_tag_params;
                    try {
                        var jsonMatch = google_tag_html.match(/google_tag_params\s*=\s*(\{[\s\S]*\})/);
                        if (jsonMatch && jsonMatch[1]) {
                            google_tag_params = JSON.parse(jsonMatch[1].replace(/'/g, '"').replace(/(\w+)\s*:/g, '"$1":'));
                        }
                    } catch(e) { google_tag_params = null; }
                    if(google_tag_params && google_tag_params.color && google_tag_params.color.length) {
                        options.push({
                            name: 'Color',
                            values: google_tag_params.color
                        });
                        if($('.color_list li').length) {
                            $('.color_list li').each(function () {
                                var img = $(this).attr('data-large');
                                var obj = {
                                    val : $(this).attr('data-name'),
                                    img : img
                                };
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
                            });
                        }

                    }
                    if(google_tag_params.size.length) {
                        options.push({
                            name: 'Size',
                            values: google_tag_params.size
                        })
                    }
                    if(google_tag_params.material.length) {
                        options.push({
                            name: 'Material',
                            values: google_tag_params.material
                        })
                    }
                }

            }

        }

        if(options.length < 1)
        {
            if($(".product-poa .product-block").length)
            {
                if($(".product-block-img").length > 0 )
                {
                    var option = {
                        name : $(".product-block-img .block-title").attr('data-text'),
                        values : []
                    };

                    $(".product-block-img .imgtag").each(
                        function()
                        {
                            option.values.push($(this).attr("title"));
                            var img = $(this).attr('data-large');
                            var value = $(this).attr('title');
                            var tmp_obj = {
                                val:value,
                                img: img
                            }

                            map.push(tmp_obj);
                        }
                    );

                    options.push(option);
                }

                if($(".product-block-text").length > 0 )
                {
                    $(".product-block-text").each(
                        function()
                        {
                            var option = {
                                name : $(this).find(".block-title").attr('data-text'),
                                values : []
                            };

                            $(this).find(".block-cnt a").each(
                                function()
                                {
                                    option.values.push($(this).attr("title"));
                                }
                            );

                            options.push(option);
                        }
                    );
                }
            }
        }
        return {
            options : options,
            map : map
        };

}

function autofillBanggoodAddress()
{
    chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province','Zip','Phone','Country','Province'],
        function(order){
           

            if($(".addedit-address-wrap .country .select-downwrap ul li").length > 0 )
            {
                $(".addedit-address-wrap .country .select-downwrap ul li").each(
                    function()
                    {
                        if($(this).find("i").attr("class") == order.Country)
                        {
                            $(this).trigger("click");
                            setTimeout(
                                function()
                                {
                                    setOrderState(order)
                                },
                                2000
                            );
                            return true;
                        }
                    }
                );
            }
        }
    );
}

function setOrderState(order)
{
    if($(".addedit-address-wrap .state .select-downwrap ul li").length > 0 )
            {
                $(".addedit-address-wrap .state .select-downwrap ul li").each(
                    function()
                    {
                        if($(this).text().trim() == order.Province)
                        {
                            $(this).trigger("click");
                            setTimeout(
                                function()
                                {
                                    setOrderCity(order)
                                },
                                2000
                            );
                            return true;
                        }
                    }
                );
            }
}

function setOrderCity(order)
{
    $(".addedit-address-wrap .city input").val(order.City);
    $(".addedit-address-wrap .city input")[0].focus();

    setTimeout(
        function()
        {
            $(".addedit-address-wrap .city input")[0].blur();
            setOrderPostCode(order);

        },2000
    );
}

function setOrderPostCode(order)
{
    $(".addedit-address-wrap .postcode input").val(order.Zip);
    $(".addedit-address-wrap .postcode input")[0].focus();

     setTimeout(
        function()
        {
            $(".addedit-address-wrap .postcode input")[0].blur();
            setOrderAddress1(order);

        },2000
    );
}

function setOrderAddress1(order)
{
    $(".addedit-address-wrap .addrssline1 input").val(order.Address1);
    $(".addedit-address-wrap .addrssline1 input")[0].focus();

     setTimeout(
        function()
        {
            $(".addedit-address-wrap .addrssline1 input")[0].blur();
            setOrderAddress2(order);

        },2000
    );
}

function setOrderAddress2(order)
{
    $(".addedit-address-wrap .addrssline2 input").val(order.Address2);
    $(".addedit-address-wrap .addrssline2 input")[0].focus();

     setTimeout(
        function()
        {
            $(".addedit-address-wrap .addrssline2 input")[0].blur();
            setOrderPhone(order);

        },2000
    );
}

function setOrderPhone(order)
{
    var phone = order.Phone.replace(/[ ()-]/g, '');
    $(".addedit-address-wrap .telephone input").val(phone);
    $(".addedit-address-wrap .telephone input")[0].focus();

     setTimeout(
        function()
        {
            $(".addedit-address-wrap .telephone input")[0].blur();
            setOrderFirstName(order);

        },2000
    );
}

function setOrderFirstName(order)
{
    $(".addedit-address-wrap .firstname input").val(order.First_name);
    $(".addedit-address-wrap .firstname input")[0].focus();

     setTimeout(
        function()
        {
            $(".addedit-address-wrap .firstname input")[0].blur();
            setOrderLastName(order);

        },2000
    );
}

function setOrderLastName(order)
{
    $(".addedit-address-wrap .lastname input").val(order.Last_name);
    $(".addedit-address-wrap .lastname input")[0].focus();
    
     setTimeout(
        function()
        {
            $(".addedit-address-wrap .lastname input")[0].blur();
            window.history.pushState(null,"", window.location.href+'&adressSet=true');
            $(".address-btn-wrap .confirm.addrSave").trigger("click");
        },2000
    );
}

function proceedWithOrder()
{
    $(".place-order-wrap a").trigger("click");    
}

function setBanggoodOverview(return_data = false)
{
    if(return_data)
    {
        return getBanggoodImages();
    }
    else
    {
        $("#shadow #description").val(getBanggoodImages());
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
    return;
    output = "";
    if($(".tab-cnt-description .tab-cnt").length > 0)
    {
        output = $(".tab-cnt-description .tab-cnt").html();
        if(!return_data)
        {
            $("#shadow #description").val(getCheckedVideos()+output);
            $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        }
    }

    if(return_data)
    {
        return output;
    }
}

function setBanggoodSpecs(return_data = false)
{
    if(return_data)
    {
        return getBanggoodDescription();
    }
    else
    {
        $("#shadow #description").val(getCheckedVideos()+getBanggoodDescription());
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }

    return;
    var desc = "";

    if($("#J-specification .specification-box").length > 0)
    {
        desc = $("#J-specification .specification-box").html();

    }

    if($(".detail-tab-cnt .tab-cnt-description #specification").length > 0 && $(".detail-tab-cnt .tab-cnt-description #specification").html().length > 0  && desc.length < 1)
    {
        desc = $(".detail-tab-cnt .tab-cnt-description #specification").html();
    }

    if($(".detail-tab-cnt .tab-cnt-description .tab-cnt").length > 0 && desc.length < 1)
    {
       desc = $(".detail-tab-cnt .tab-cnt-description .tab-cnt").html();
    }

    if($(".good_tabs_box #specification").length>0)
    {
        desc = $(".good_tabs_box #specification table").html();

    }
    
    if($("#tab-description ").length>0 && desc.length < 1)
    {
        $("#tab-description img ").remove();
        $("#tab-description a ").remove();
        var whole = $("#tab-description").html();
        desc = whole.split('Package')[0]+ ' ';
    }

    if($('div[aria-cont="productdetails"]').length && desc.length < 1){
        desc = $('div[aria-cont="productdetails"]').html()
    }

    if(typeof(desc) == "undefined" || desc.length < 1)
    {
        desc = $(".tab-cnt-description").text().trim();
    }

    $("#shadow #description").val(desc);
    if($(desc).find('li').length){
        var html = $('#shadow #description').val();
        var newHtml = '';
        $(html).find('li').each(function () {
            $('#shadow #description').find('div').remove();
            if($(this).text().indexOf(':')> -1){
                var itemValue = $(this).text().trim().split(':');

                itemValue[0] = '<b>'+itemValue[0].trim()+'</b>';
                newHtml += $(this).html('<li>'+itemValue.join(':').trim()+'</li>').html();
            }else{
                newHtml += '<li>'+$(this).html()+'</li>';
            }
        });
        $('#shadow #description').val(desc);
    }
    if($(desc).find('tr').length){
        var html = $('#shadow #description').val();
        var newHtml = '<ul>';
        $(html).find('tr').each(function () {
            if($(this).find('td').length == 2){
                var itemValue = $(this).find('td').first().text()
                itemValue = '<b>'+itemValue.trim()+'</b>';
                newHtml += '<li>'+itemValue+':'+$(this).find('td').last().text()+'</li>';
            }
        });
        desc = "</ul>"+newHtml;
    }

    if(return_data)
    {
        return desc;
    }
    else
    {
        $("#shadow #description").val(getCheckedVideos()+desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
}

function setBanggoodOverviewSpecs()
{
    $("#shadow #description").val(getCheckedVideos()+setBanggoodSpecs(true)+setBanggoodOverview(true));
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function getBanggoodDescription()
{
    var output = "";
    if($(".tab-cnt-detail .tab-cnt-description").length > 0)
    {
        if($(".tab-cnt-detail .tab-cnt-description .tab-cnt-specification").length > 0)
        {
            if($(".tab-cnt-detail .tab-cnt-description .tab-cnt-specification ul").length > 0)
            {
                output = "<p>";

                $(".tab-cnt-detail .tab-cnt-description .tab-cnt-specification ul").each(
                    function()
                    {
                        $(this).find("li").each(
                            function()
                            {
                                output += $(this).text()+"<br>";
                            }
                        );
                    }
                );

                output += "</p>";

                // New layout (2025+): Also include detailed specs from the specification modal
                var specModal = $(".tab-cnt-detail .tab-cnt-description .tab-cnt-specification .modal-specification-pop");
                if(specModal.length > 0 && specModal.text().trim().length > 0)
                {
                    var modalClone = specModal.clone();
                    modalClone.find("img, iframe, svg, a").remove();
                    modalClone.find("*").attr("style","").attr("color","").attr("class","");
                    output += modalClone.html();
                }

                return output;
            }
        }
        else if(output.length < 1 && $(".tab-cnt-detail .tab-cnt-description .tab-cnt").length > 0)
        {
            var tmp_html = $(".tab-cnt-detail .tab-cnt-description .tab-cnt").clone();
            $(tmp_html).find("#coupon_banner").remove();
            $(tmp_html).find("#imgBox").remove();
            $(tmp_html).find("#J-compatibility-wrap").remove();
            
            // Checking for a table and converting it
            $(tmp_html).find("table").each(
                function()
                {
                    var tmp_table_data = "<p>";

                    $(this).find("tr").each(
                        function()
                        {
                            var tmp_row_data = "";
                            var tmp_row_cnt = 0;
                            $(this).find("td").each(
                                function()
                                {
                                    if(tmp_row_cnt == 0)
                                    {
                                        tmp_row_data += "<strong>"+$(this).text().trim()+":</strong> ";
                                    }
                                    else
                                    {
                                        tmp_row_data += $(this).text().trim()+" ";
                                    }

                                    tmp_row_cnt++;
                                }
                            );

                            if(tmp_row_data.length > 0)
                            {
                                tmp_table_data += tmp_row_data+"<br>";
                            }
                        }
                    );

                    tmp_table_data += "</p>";
                    $(tmp_table_data).insertBefore(this);
                    $(this).remove();
                }
            );

            // Checking if we have content
            if($(tmp_html).find("#featureSpecification").text().length > 0)
            {
                if($(tmp_html).find("#featureSpecification ul li").length > 0)
                {
                    $(tmp_html).find("#featureSpecification ul li").each(
                        function()
                        {
                            output += $(this).text().trim()+"<br>";
                        }
                    );
                }

                $(tmp_html).find("#featureSpecification").remove();
            }

            if($(tmp_html).find("#specification").length > 0)
            {
                $(tmp_html).find("#specification").find("*").attr("style","");
                    
                $(tmp_html).find("#specification").find("*").attr("color","");
                $(tmp_html).find("#specification").find("*").attr("class","");
                output += $(tmp_html).find("#specification").html();
                $(tmp_html).find("#specification").remove();
                $(tmp_html).find("#specification_end").remove();
            }

            if($(tmp_html).html().length > 0)
            {
                $(tmp_html).find("img").remove();
                $(tmp_html).find("iframe").remove();
                $(tmp_html).find("a").remove();
                $(tmp_html).find("*").attr("style","");
                    
                $(tmp_html).find("*").attr("color","");
                $(tmp_html).find("*").attr("class","");
                output += $(tmp_html).html();
            }
        }
    }

    if(output.length < 1)
    {
        if($(".tab-cnt-detail .tab-cnt").length > 0)
        {
            $(".tab-cnt-detail .tab-cnt p").each(
                function()
                {
                    if($(this).find("img").length < 1 && !$(this).hasClass("fee-title") && !$(this).hasClass("fee-description"))
                    {
                        output += "<p>"+$(this).text()+"</p>";
                    }
                }
            );
        }
    }

    if(output.length < 1)
    {
        if($(".tab-cnt-detail .tab-cnt").length > 0)
        {
            let tmp_clone = $(".tab-cnt-detail .tab-cnt").clone();

            // Remove unwanted text
            $(tmp_clone).find(".addition-fee-wrap").remove();
            $(tmp_clone).find("#coupon_banner").remove();
            $(tmp_clone).find("#featureSpecification").remove();
            $(tmp_clone).find("#J-compatibility-wrap").remove();
            $(tmp_clone).find("#specification").remove();
            $(tmp_clone).find("#specification_end").remove();
            $(tmp_clone).find("#imgBox").remove();
            $(tmp_clone).find("#iframe").remove();

            $(tmp_clone).children().each(
                function()
                {
                    output += "<p>"+$(this).html()+"</p>";
                }
            );
        }
    }

    output = output.replaceAll("&nbsp;"," ");
    return output;
}

function getBanggoodImages()
{
    var output = "";

    if($(".tab-cnt-detail .tab-cnt").length > 0)
    {
        var tmp_html = $(".tab-cnt-detail .tab-cnt").first().clone();
            $(tmp_html).find("img").each(
                function()
                {
                    if($(this).attr("class") == "bg_lazy")
                    {
                        if($(this).attr("src").indexOf("grey.gif") > -1)
                        {
                            $(this).attr("src", $(this).attr("data-original"));
                            $(this).attr("data-original","");
                            $(this).attr("class","");
                            $(this).attr("title","");
                        }
                    }
                    output += $(this)[0].outerHTML;
                }
            );
    }
    else if(output.length < 1 && $(".tab-cnt-detail .tab-cnt-description").length > 0)
    {
        if($(".tab-cnt-detail .tab-cnt-description .tab-cnt").length > 0)
        {
            var tmp_html = $(".tab-cnt-detail .tab-cnt-description .tab-cnt").clone();
            $(tmp_html).find("img").each(
                function()
                {
                    if($(this).attr("class") == "bg_lazy")
                    {
                        if($(this).attr("src").indexOf("grey.gif") > -1)
                        {
                            $(this).attr("src", $(this).attr("data-original"));
                            $(this).attr("data-original","");
                            $(this).attr("class","");
                            $(this).attr("title","");
                        }
                    }
                    output += $(this)[0].outerHTML;
                }
            );
        }
    }

    return output;
}

function getBanggoodVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());
    if($(".product-main .product-image .player-btn").length > 0 && $(".product-main .product-image .player-btn").attr("data-play-id") != '' && typeof($(".product-main .product-image .player-btn").attr("data-play-id")) !== "undefined")
    {
        var tmp_video_image = 'https://i.ytimg.com/vi/' + $(".product-main .product-image .player-btn").attr("data-play-id") + '/hqdefault.jpg';
        var tmp_video_link = "https://www.youtube.com/embed/"+$(".product-main .product-image .player-btn").attr("data-play-id");
        var tmp_video_width = "100%";
        var tmp_video_height = "";

        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
    }

    if($("iframe").length > 0)
    {

        $("iframe").each(
            function()
            {
                if(typeof($(this).attr("src")) !== "undefined" && $(this).attr("src").indexOf("youtube") > -1)
                {
                    var tmp_image_link = $(this).attr("src");
                    var tmp_video_id = tmp_image_link.split("/");
                    tmp_video_id = tmp_video_id.pop();
                    // Strip query params from video ID
                    if(tmp_video_id && tmp_video_id.indexOf('?') > -1) tmp_video_id = tmp_video_id.split('?')[0];
                    // Skip if video ID is empty (placeholder iframe with no actual video)
                    if(!tmp_video_id || tmp_video_id.length < 2) return true;

                    var tmp_video_image = 'https://i.ytimg.com/vi/' + tmp_video_id + '/hqdefault.jpg';
                    var tmp_video_link = "https://www.youtube.com/embed/"+tmp_video_id;
                    var tmp_video_width = "100%";
                    var tmp_video_height = "";

                    tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                }
            }
        );
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);
        setVideoClick();
    }
}

function importifyGetBanggoodTags()
{
    var output = "";

    if($(".detail-main .breadcrumb-widget").length > 0)
    {
        $(".detail-main .breadcrumb-widget li[typeof='ListItem']").each(
            function()
            {
                if($(this).find("span[property='name']").text().indexOf("Home") < 0)
                {
                    output += $(this).find("span[property='name']").text().trim()+",";
                }

            }
        );

        output= output.slice(0, -1);
        return output; 
    }

    return output;
}