window.importifyWalmartLoaded = false;
window.importifyWalmartVariantPrices = false;
if (href.indexOf("walmart") != -1) 
{
    let lastUrl = location.href; 
    new MutationObserver(() => {
      const url = location.href;
      if (url !== lastUrl) {
        lastUrl = url;
        //onImportifyWalmartUrlChange();
        window.location.reload();
      }
    }).observe(document, {subtree: true, childList: true});
     
     
    function onImportifyWalmartUrlChange() {
        setTimeout(
            function()
            {
                if($("#addBtnCon").length < 1 && window.importifyWalmartLoaded)
                {
                    addBtn();
                }
                else if($("#addBtnCon").length < 1 && !window.importifyWalmartLoaded)
                {
                    window.importifyWalmartLoaded = true;
                    addBtn();
                    addMsgBox();
                    $("body").on("click", "#addBtnCon", function() {
                        window.importifyWalmartLoaded = true;
                        importifySwitchAddButtonLoader();
                        chrome.runtime.sendMessage({
                            command : "checkLogin",
                            },function (result) {

                                if(!result.login)
                                {
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    $('#prod-ProductHighlights-cta-SeeMoreInfo').click();
                                    setTimeout(function () {
                                        var _data = importifyExtractProductData();
                                        var name = getWalmartTitle();
                                        var images = getWalmartImages();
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
                                                        $('#videos').css('opacity', 0);
                                                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                                                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                                    }
                                                    getWalmartVideoList();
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
                                                gui_walmart(product);
                                            });
                                        }
                                    },2000)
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
            },
            1500
        );
    }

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
                var variants = order.title.split(' / ');
                selectedWalmartOrder(order, variants);
            } catch(e) { }
        })
    }
    else if(href.indexOf("orderr=") != -1) {
        $(document).ready(function() {
            var z = href.replace('#&','#');
            var y = z.split('#');
            var x = y[y.length -1].split('&')[0].replace('#',"").split(' / ');
            try {
                var order = JSON.parse(href.split('orderr=')[1]);
                selectedWalmartOrder(order, x);
            } catch(e) { }
        });
    }
    else if(href.indexOf("/checkout") != -1) {
        setTimeout(function () {
            $('.CXO_fulfillment_continue button').trigger('click');
        }, 2000);
       setTimeout(function () {
           addOrder();
           $('#addOrder').click(function() {
               chrome.storage.sync.get(['Address1','Address2','First_name','Last_name','City','Province_code','Zip','Phone','Country','Province'],function(order) {
                   $('input[data-tl-id="COAC2ShpAddrFirstName"]').val(order.First_name).change().focus();
                   $('input[data-tl-id="COAC2ShpAddrLastName"]').val(order.Last_name).change().focus();
                   $('input[data-tl-id="COAC2ShpAddrPhone"]').val(order.Phone).change().focus();
                   $('input[data-tl-id="COAC2ShpAddrAddress1"]').val(order.Address1).change().focus();
                   $('input[data-tl-id="COAC2ShpAddrAddress2"]').val(order.Address2).change().focus();
                   $('input[data-tl-id="COAC2ShpAddrCity"]').focus().val(order.City).change().focus();
                   $('input[data-tl-id="COAC2ShpAddrZip"]').val(order.Zip).change().focus();
                   var element = document.getElementsByTagName('select');
                   var event = new Event('change',{"bubbles":true, "cancelable":false,"composed":true});
                   element[0].value = order.Province_code;
                   element[0].dispatchEvent(event);
                   var element = document.querySelectorAll('[data-tl-id="COAC2ShpAddrCity"]')[0];
                   $('span[data-automation-id="address-form-city"]').click();
                   var e1 = document.createEvent("MouseEvents");
                   e1.initMouseEvent("mousedown", true, true, window, 1, 0, 0, 0, 0, false, false, false, false, 0, null);
                   element.dispatchEvent(e1);
                   element.value = order.City;
                   element.dispatchEvent(event);
                   var element = document.querySelectorAll('[data-tl-id="COAC2ShpAddrZip"]')[0];
                   element.value = order.Zip;
                   element.dispatchEvent(event);
               });
           });
       }, 5000);


    } else{
        $(document).ready(function() {
            var url = href.split('/');
            var ka = url[url.length-1].split('?')[0];
            if(getWalmartProductPage()) {
                 window.importifyWalmartLoaded = true;
                    addBtn();
                    addMsgBox();
                    $("body").on("click", "#addBtnCon", function() {
                        window.importifyWalmartLoaded = true;
                        importifySwitchAddButtonLoader();
                        chrome.runtime.sendMessage({
                            command : "checkLogin",
                            },function (result) {

                                if(!result.login)
                                {
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    $('#prod-ProductHighlights-cta-SeeMoreInfo').click();
                                    if( $("section[data-testid='vertical-hero-carousel'] div[data-testid='vertical-carousel-container']").find("div.tc").last().text().toLowerCase().indexOf("view all") > -1)
                                    {
                                        $("section[data-testid='vertical-hero-carousel'] div[data-testid='vertical-carousel-container']").find("div.tc").last().find("button").click();
                                    }

                                    setTimeout(function () {
                                        var name = getWalmartTitle();
                                        var images = getWalmartImages();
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
                                                        $('#videos').css('opacity', 0);
                                                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                                                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                                    }
                                                    getWalmartVideoList();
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
                                                gui_walmart(product);
                                            });
                                        }
                                    },1000)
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
}

/**
 * @return boolean
 */
function getWalmartProductPage() {


    if ($(".prod-ProductTitle").length || $("#title span#ebooksProductTitle").length || $(".a-spacing-top-extra-large").length
        || $('#olpProductDetails').length || $('#product-desc h1').length || $('.breadcrumb-search-term').length || window.location.href.indexOf('/ip/')>-1){
        return true;
    }

    return false;
}


/** @function etsy order select */
function selectedWalmartOrder (order, variants) {
    var count = 0;
    setOrderAddresStorage(order);
    $.each(variants,function(i,v) {
        if($('.prod-VariantSection > div:first > div .prod-VariantTypeTile ').length) {
            var variantDiv = $('.prod-VariantSection > div:first > div .prod-VariantTypeTile .prod-VariantGrid');
            if(variantDiv.find('> .prod-VariantGridItem').length) {
                variantDiv.find('> .prod-VariantGridItem').each(function (i) {
                    if($(this).find('img').length) {
                        if(i+1 == v) {
                            count++;
                            $(this).find('[role="button"]').trigger('click');
                        }
                    } else {
                        if($(this).text().trim() == v) {
                            $(this).find('[role="button"]').trigger('click');
                            count++
                        }
                    }

                });
            }
        }else {
            $('.prod-BotRow--colored .prod-ProductVariantType ').each(function(inx){
                var option = {
                    name : $(this).find('.prod-ProductVariantType-label').text().split(":")[0].trim(),
                    values : []
                };
                if(option.name == "Size") {
                    if($(this).find('.prod-ProductVariantDropdown .chooser option').length > 0) {
                        $(this).find('.prod-ProductVariantDropdown .chooser option:not(:first)').each(function(index,value) {
                            var x = $(this).text().split('-')[0];
                            var y = $(this).text().trim().replace(x + '-', '');
                            if(y != "" && y == v) {
                                setTimeout(function(){
                                    var number = index + 1;
                                    count++;
                                    $('div.chooser-option-current').first().click();
                                    setTimeout(function () {
                                        var elem = document.getElementsByClassName('rendered')[0];
                                        elem.children[number].dispatchEvent(new Event('mousedown',{"bubbles":true, "cancelable":false,"composed":true}))
                                    },500);
                                },2000);

                            }
                        });
                    }
                    else{
                        $(this).find('.prod-VariantGridItem').each(function() {
                            if($(this).find('.prod-sizeVariantName').text() !="" && $(this).find('.prod-sizeVariantName').text() ==v ) {
                                count++;
                                $(this).click();
                            }
                        });
                    }
                }
                else {
                    if($(this).find('.prod-ProductVariantSwatch .variants .variant-container').length> 0 ) {
                        $(this).find('.prod-ProductVariantSwatch .variants .variant-container').each(function() {
                            if($(this).find('label span').length>0) {
                                if($(this).find('label span').text().trim() != "" && $(this).find('label span').text().trim() == v) {
                                    count++;
                                    $(this).click();
                                }
                            }
                        });
                    }else if($(this).find('.prod-ProductVariantDropdown .chooser option').length>0) {
                        $(this).find('.prod-ProductVariantDropdown .chooser option').each(function() {
                            var optText = $(this).text().trim().split('-');
                            var optValue = optText.length > 1 ? optText[1] : optText[0];
                            if( optValue != "" && optValue == v) {
                                count++;
                                var val = $(this).val();
                                $(this).parent.val(val).change();
                            }
                        });
                    }
                    else{
                        $(this).find('.prod-VariantGridItem').each(function() {
                            if( $(this).find('.prod-variantName').text() != "" && $(this).find('.prod-variantName').text() == v) {
                                count++;
                                $(this).click();
                            }
                        });
                    }
                };
            });
        }
    });
    if(count != variants.length) {

    } else {
        setTimeout(function(){
            $('button.prod-ProductCTA--primary').click(function() {
                setTimeout(function(){
                    $('.Cart-POS-proceedToCheckout > button').click(function(){
                    });
                    $('.Cart-POS-proceedToCheckout > button').click();

                },1000)
            });
            $('button.prod-ProductCTA--primary').click();
        },3000)
    }
}

/** @import product walmart */
function gui_walmart(product) {
    var _data = importifyExtractProductData();
    var supplier = $('.prod-BrandName:first span');
    if(!supplier.length) {
        supplier = $('span[itemprop="brand"]');
    }
    if(!supplier.length) {
        supplier = $('div[itemprop="brand"]');
    }

    if(!supplier.length)
    {
        $("head script").each(
            function()
            {
                if($(this).text().indexOf('"@type":"Product"') > -1)
                {
                    try {
                    let tmp_json = JSON.parse($(this).text().trim());

                    if(typeof(tmp_json.brand) !== "undefined" && typeof(tmp_json.brand.name) !== "undefined")
                    {
                        supplier = tmp_json.brand.name;
                    }

                    if(typeof(tmp_json[0]) !== "undefined" && typeof(tmp_json[0].hasVariant) !== "undefined" && typeof(tmp_json[0].hasVariant[0]) !== "undefined")
                    {
                        supplier = tmp_json[0].hasVariant[0].brand.name;
                    }
                    } catch(e) { }
                }
            }
        );
    }
    
    if(typeof(supplier) != "string")
    {
        supplier = $.trim(supplier.text());
    }

    $('#vendorIn').val(supplier);
    if(!$('#vendorIn').val() && _data.vendor) $('#vendorIn').val(_data.vendor);
    $("#shadow #nameAll").val(product.product.title);
    var desc = getWalmartDescription();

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
        } catch(e) { }
    }
    else
    {
        localStorage.setItem("importify_default_description",desc);
    }
    
    localStorage.setItem('dsc',desc);
    var info = desc;

    var price = getWalmartPrice();
    if(!price) price = _data.price || 0;
    if(typeof(price) == "string" && price.length)
    {
        $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    }
    else
    {
        $("#shadow #costInShop").val(price);
    }


    addPriceMultipler();

    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());


    if (localStorage.pType != undefined && localStorage.pType != 'undefined') {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag != undefined && localStorage.pTag != 'undefined' && localStorage.getItem("ImportifyTagScrape") && localStorage.getItem("ImportifyTagScrape") == "yes") {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    var info_const = info;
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
            $("#shadow #tagIn").val(importifyGetWallmartTags());
        }
        var optionsAndImages = getWalmartOptions(product);
        if($.isEmptyObject(optionsAndImages.options)) {
            optionsAndImages = getAliOptions(product);

        }
        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);

        let tmp_variant_prices = importifyGetWallmartVariantPrices();

        if(tmp_variant_prices.length > 0)
        {
            product.product.variants = importifyMapWallmartVariantPrices(product.product.variants, tmp_variant_prices);
        }

        var map = optionsAndImages.map;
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
        $('#sku_global').val(importifyGetWallmartSKU());
        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);
        // Register with centralized variant handler (replaces duplicate #price_switch click binding)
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
            var href = $('.prod-BrandName').attr('href');
            $('.prod-BrandName').attr('href','https://www.walmart.com' + href);
            if($('.prod-BrandName').length) {
                supplier = $('.prod-BrandName').parent().html().replace('By','Store');
            }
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
                    if($('input.variant_price_'+i).length && $('input.variant_price_'+i).val().length){
                        v.price= $('input.variant_price_'+i).val()
                    } else{
                        v.price = price;
                    }

                    v.compare_at_price = importifyChangeCompareAtPrice(v.compare_at_price);
                })
            } else if(!window.importifyWalmartVariantPrices){
                $.each(product.product.variants,function(i,v){
                    v.price= price;
                    v.compare_at_price = oldPrice;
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
                    //v.compare_at_price = oldPrice;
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

function getWalmartTitle() {
    if($("h1[itemprop='name']").length)
    {
        var name = $("h1[itemprop='name']").text();
    }
    else if($("#title span#ebooksProductTitle").length) {
        var name = $("#title span#ebooksProductTitle").text();
    } else if($(".prod-ProductTitle").length) {
        var name = $(".prod-ProductTitle").attr('content');
    } else if ($('#product-desc h1:first').length) {
        var name = $('#product-desc h1:first').text();
    }else if ($('h1[data-automation="product-title"]').length) {
        var name = $('h1[data-automation="product-title"]').text();
    }
    return $.trim(name);
}

function getWalmartImages() {
    var images = [];
    if($("section[data-testid='vertical-hero-carousel'] div[data-testid='vertical-carousel-container'] img").length)
    {

        if( $("section[data-testid='vertical-hero-carousel'] div[data-testid='vertical-carousel-container']").find("div.tc").last().text().toLowerCase().indexOf("view all") > -1)
        {

            $(".hero-overlay-backdrop div[data-testid='vertical-carousel-container'] div[data-seo-id='hero-carousel-image']").each(
                function()
                {
                    if($(this).find("img").length > 0)
                    {
                        var img = $(this).find("img").prop("src");
                        if(img.indexOf('.png') > -1)
                        {
                            img = img.slice(0, img.indexOf('.png')+    5 );
                        }
                        else if(img.indexOf('.jpeg') > -1)
                        {
                            img = img.slice(0, img.indexOf('.jpeg')+    5 );
                        }
                        else if(img.indexOf('.jpg') > -1)
                        {
                            img = img.slice(0, img.indexOf('.jpg')+    5 );
                        }
                        
                        images.push({
                            src: img
                        });
                    }
                }
            );
        }
        else
        {

            $("section[data-testid='vertical-hero-carousel'] div[data-testid='vertical-carousel-container'] img").each(
                function()
                {
                    var img = $(this).prop("src");
                    if(img.indexOf('.png') > -1)
                    {
                        img = img.slice(0, img.indexOf('.png')+    5 );
                    }
                    else if(img.indexOf('.jpeg') > -1)
                    {
                        img = img.slice(0, img.indexOf('.jpeg')+    5 );
                    }
                    else if(img.indexOf('.jpg') > -1)
                    {
                        img = img.slice(0, img.indexOf('.jpg')+    5 );
                    }
                    
                    images.push({
                        src: img
                    });
                }
            );
        }
    }
    else if($(".prod-AltImageWrapper ul li").length) {
        $(".prod-AltImageWrapper ul li img").each(function () {
            var img = $(this).prop("src");
            img = img.slice(0, img.indexOf('.jpeg')+    5 );
            images.push({
                src: img
            });
        });
    }else if($(".prod-AltImageWrapper ul>div").length) {
        $(".prod-AltImageWrapper ul>div img").each(function () {
            var img = $(this).prop("src");
            img = img.slice(0, img.indexOf('.jpeg')+5);
            images.push({
                src: img
            });
        });
    } else if($(".prod-alt-image-wrapper ul li").length) {
        $(".prod-alt-image-wrapper ul li img").each(function () {
            var img = $(this).prop("src");
            img = img.slice(0, img.indexOf('.jpeg')+    5 );
            images.push({
                src: img
            });
        });
    }else if($(".prod-alt-image-wrapper ul>div").length) {
        $(".prod-alt-image-wrapper ul>div img").each(function () {
            var img = $(this).prop("src");
            img = img.slice(0, img.indexOf('.jpeg')+5);
            images.push({
                src: img
            });
        });
    } else if($(".prod-HeroImage-container").length) {
        $("prod-HeroImage-container  img").each(function () {
            var img = $(this).prop("src");
            img = img.slice(0, img.indexOf('.jpeg')+5);
            images.push({
                src: img
            });
        });
    } else if($("#product-images").length) {
        $images = $('#product-images .centered-img-wrap img');
        if(!$images.length) {
            $images = $('#product-images img');
        }
        $images.each(function () {
            var img = $(this).prop("src");
            if( img.indexOf('.jpeg') > -1) {
                img = img.slice(0, img.indexOf('.jpeg')+5);
            } else  if( img.indexOf('.jpg?') > -1) {
                img = img.slice(0, img.indexOf('.jpg?')+4);
            }

            images.push({
                src: img
            });
        });
    }else if($('.hover-zoom-hero-image').length){
        $('.hover-zoom-hero-image').each(function () {
            var img = $(this).attr('src').split('?')
            images.push({
                src: img[0]
            });
        })
    }else if($('.variant-option-inner-container img').length){
        $('.variant-option-inner-container img').each(function () {
            var img = $(this).attr('src').split('?')
            images.push({
                src: img[0]
            });
        })
    }else if($('div[data-automation="thumb-gallery-image"] div[data-automation="scaled-img"]').length){
        $('div[data-automation="thumb-gallery-image"] div[data-automation="scaled-img"]').each(function () {
            var img = $(this).css('background-image').split('"')
            images.push({
                src: img[1]
            });
        })
    }else if($('.slider-list .prod-alt-image-carousel-image--left').length){
        $('.slider-list .prod-alt-image-carousel-image--left').each(function () {
            var img = $(this).attr('src')
            images.push({
                src: img
            });
        })
    }

    return images;
}

function getWalmartPrice() {
    var price = 0;
    var cp = 0;

    if($("span[itemprop='price']").length)
    {
        price = $("span[itemprop='price']").first().text().trim();

        if(price.indexOf("Now") > -1)
        {
            price = price.replace("Now", "").trim();
        }

        price = importifyToFloat(importifyReplaceCurrency(price));
        //price = $("span[itemprop='price']").html().trim().replace(/[!"#£$CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"");
        // price = importifyToFloat(price);
        return price;
    }
    else if ($("#priceblock_saleprice").length > 0) {

        if($(".currencyINR").length>13)
        {
            price = $("#priceblock_saleprice").text().replace(/[!"#£$CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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
        else
        {
            price = $("#priceblock_saleprice").text().replace(/[!"#£CDN$%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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
    }
    else if($(".prod-PriceHero").length)
    {
        price = $(".prod-PriceHero").text().replace(/[!"#£$CDN%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    }
    else
    {
        price = $("#priceblock_ourprice").text().replace(/[!"#£$CDN%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    }
    if($("#priceblock_ourprice").length)
    {

        price = $("#priceblock_ourprice").text().replace(/[!"#$£CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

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

    } else if($(".prod-PriceHero").length)
    {

        price = $(".prod-PriceHero").text().replace(/[!"#$£CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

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
    if($('.guild_priceblock_value').text()!=''){
        price = $(".guild_priceblock_value").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim()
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

    } else if($("#priceblock_dealprice").length>0)
    {

        price = $("#priceblock_dealprice").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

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
    if(price == 0 && $(".display-inline-block.arrange-fit.Price.Price--stylized.u-textColor:first-of-type").first().closest('.PriceRange').length > 0){
        price = $(".display-inline-block.arrange-fit.Price.Price--stylized.u-textColor:first-of-type").first().closest('.PriceRange').text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        myarray =[];
        var values = price.split('-');
        var v0parts = values[0] ? values[0].split('.') : [];
        var v1parts = values[1] ? values[1].split('.') : [];
        value1 = v0parts[0] + '.' + (v0parts[2] || v0parts[1] || '00');
        value2 = v1parts.length > 0 ? v1parts[0] + '.' + (v1parts[2] || v1parts[1] || '00') : value1;
        myarray[0] = value1;
        myarray[1] = value2;
        price=myarray[0].replace(",","").trim();
        if(myarray[1])
        {
            cp=myarray[1].trim();
        }
        else
        {
            cp=myarray[0].replace(",","").trim();
        }

    } else if($('.prod-ProductOffer').find('.Price-group').length > 0) {
        price = $('.prod-ProductOffer').find('.Price-group').attr('title').replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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
    } else if(price == 0 && $(".display-inline-block.arrange-fit.Price.Price--stylized.u-textColor:first-of-type").first().length > 0){
        price = $(".display-inline-block.arrange-fit.Price.Price--stylized.u-textColor:first-of-type").first().text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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
    if(!price) {
        price = cp;
    }
    if(!price && $('.product-price-analytics').length) {
        price = $('.product-price-analytics').attr('data-analytics-value');
        if(price == undefined) {
            price = 0;
        }
    }
    if(price == 0 && $('span[data-automation="buybox-price"]').length ){
        price = $('span[data-automation="buybox-price"]').text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
    }
    return price;
}

function getWalmartDescription() {
        var desc = '';
        if($("section[data-testid='product-description']").length)
        {
            var desc = "";

            $("section[data-testid='product-description'] .dangerous-html").each(
                function()
                {
                    desc += $(this).html();
                }
            );
        }
        else if($("#accordion-card-content-collapsable-about-product-features").length) {
            // $(".AboutProduct").remove();
            var desc = $("#accordion-card-content-collapsable-about-product-features").html();

        } else if($('section[aria-labelledby="product-description-heading"]').length) {
            desc = $('section[aria-labelledby="product-description-heading"]').html();
        }else if($('#accordion-card-content-accordion-card-features').length){
            desc = $('#accordion-card-content-accordion-card-features').html()

        }else if($('div[data-automation="long-description"]').length || $('div[data-automation="feature-specifications"]').length){
           if($('div[data-automation="long-description"]').length){
               desc = $('div[data-automation="long-description"]').html()
           }
           if($('div[data-automation="feature-specifications"]').length){
               desc += $('div[data-automation="feature-specifications"]').html()
           }

        }else if($('#about-product-section').length){
            desc = $('#about-product-section').html()
        }
        
        if($("#maincontent section[aria-describedby='delivery-instructions']").length > 0)
        {
            $("#maincontent section[aria-describedby='delivery-instructions']").each(
                function()
                {
                    if($(this).text().indexOf("Specifications") > -1)
                    {
                        let tmp_html = "";

                        if($(this).find("h2").length > 0 && $(this).find("h2").eq(0).text().trim().length > 0)
                        {
                            tmp_html += "<p><strong>"+$(this).find("h2").first().text().trim()+"</strong></p>";
                        }

                        if($(this).find("div.nt1").children().length > 0)
                        {
                            tmp_html += "<p>";
                            
                            $(this).find("div.nt1").children().each(
                                function()
                                {
                                    if($(this).find("h3").length > 0 && $(this).find("h3").eq(0).text().trim().length > 0)
                                    {
                                        tmp_html += "<strong>"+$(this).find("h3").text().trim()+":</strong>";
                                    }

                                    if($(this).find("div").length > 0)
                                    {
                                        tmp_html += " "+$(this).find("div").text().trim()+"<br>";
                                    }
                                }
                            );

                            tmp_html += "</p>";
                        }

                        desc += tmp_html;
                    }

                    if($(this).text().indexOf("Warranty") > -1)
                    {
                        let tmp_html = "";

                        if($(this).find("h2").length > 0 && $(this).find("h2").eq(0).text().trim().length > 0)
                        {
                            tmp_html += "<p><strong>"+$(this).find("h2").first().text().trim()+"</strong></p>";
                        }

                        if($(this).find("div.nt1").children().length > 0)
                        {
                            tmp_html += "<p>";
                            
                            $(this).find("div.nt1").children().each(
                                function()
                                {
                                    if($(this).find("h3").length > 0 && $(this).find("h3").eq(0).text().trim().length > 0)
                                    {
                                        tmp_html += "<strong>"+$(this).find("h3").text().trim()+":</strong>";
                                    }

                                    if($(this).find("div").length > 0)
                                    {
                                        tmp_html += " "+$(this).find("div").text().trim()+"<br>";
                                    }
                                }
                            );

                            tmp_html += "</p>";
                        }

                        desc += tmp_html;
                    }

                    if($(this).text().indexOf("Warnings") > -1)
                    {
                        let tmp_html = "";

                        if($(this).find("h2").length > 0 && $(this).find("h2").eq(0).text().trim().length > 0)
                        {
                            tmp_html += "<p><strong>"+$(this).find("h2").first().text().trim()+"</strong></p>";
                        }

                        if($(this).find("div.nt1").children().length > 0)
                        {
                            tmp_html += "<p>";
                            
                            $(this).find("div.nt1").children().each(
                                function()
                                {
                                    if($(this).find("h3").length > 0 && $(this).find("h3").eq(0).text().trim().length > 0) 
                                    {
                                        tmp_html += "<strong>"+$(this).find("h3").text().trim()+":</strong>";
                                    }

                                    if($(this).find("div").length > 0)
                                    {
                                        tmp_html += " "+$(this).find("div").text().trim()+"<br>";
                                    }
                                }
                            );

                            tmp_html += "</p>";
                        }

                        desc += tmp_html;
                    }

                    if($(this).text().indexOf("Directions") > -1)
                    {
                        let tmp_html = "";

                        if($(this).find("h2").length > 0 && $(this).find("h2").eq(0).text().trim().length > 0)
                        {
                            tmp_html += "<p><strong>"+$(this).find("h2").first().text().trim()+"</strong></p>";
                        }

                        if($(this).find("div.nt1").children().length > 0)
                        {
                            tmp_html += "<p>";
                            
                            $(this).find("div.nt1").children().each(
                                function()
                                {
                                    if($(this).find("h3").length > 0 && $(this).find("h3").eq(0).text().trim().length > 0) 
                                    {
                                        tmp_html += "<strong>"+$(this).find("h3").text().trim()+":</strong>";
                                    }

                                    if($(this).find("div").length > 0)
                                    {
                                        tmp_html += " "+$(this).find("div").text().trim()+"<br>";
                                    }
                                }
                            );

                            tmp_html += "</p>";
                        }

                        desc += tmp_html;
                    }
                }
            );
        }
        return desc;

}

/** *@walmart options and images */
function getWalmartOptions() {
    var map = [];
    var options = [];
    var optNames = [];

    // New Wallmart Version
    var json_object = "";

    if($("#__NEXT_DATA__").length)
    {
        try
        {
            json_object = JSON.parse($("#__NEXT_DATA__").text());
        }
        catch (error) {
        }
    }

    if(json_object !== "")
    {
        var product_data = json_object.props.pageProps.initialData.data.product;

        if(typeof(product_data.variantCriteria) !== "undefined" && product_data.variantCriteria.length > 0)
        {
            for(variant_index in product_data.variantCriteria)
            {
                var option = {
                    name : product_data.variantCriteria[variant_index].name,
                    values : []
                };

                // Getting Variant Names
                for(variant_item_index in product_data.variantCriteria[variant_index].variantList)
                {
                    // Sanitize variant name: replace pipe "|" with "/" to avoid collision
                    // with the " | " separator used by getCombinations()/showVariantsLoad()
                    var variantName = product_data.variantCriteria[variant_index].variantList[variant_item_index].name;
                    if(variantName && variantName.indexOf("|") > -1) {
                        variantName = variantName.replace(/\s*\|\s*/g, " / ");
                    }
                    option.values.push(variantName);

                    // Getting Color Mapping Options
                    if(product_data.variantCriteria[variant_index].type == "SWATCH")
                    {
                        var img ="";

                        if(typeof(product_data.variantCriteria[variant_index].variantList[variant_item_index].swatchImageUrl) !== "undefined")
                        {

                            if(typeof(product_data.variantCriteria[variant_index].variantList[variant_item_index].images) !== "undefined" && product_data.variantCriteria[variant_index].variantList[variant_item_index].images !== null)
                            {
                                let image_id = product_data.variantCriteria[variant_index].variantList[variant_item_index].images[0];

                                if(typeof(product_data.imageMap[image_id]) !== "undefined")
                                {
                                    img = product_data.imageMap[image_id].url;
                                }
                            }

                            var obj = {
                                val: variantName,
                                img: img
                                };

                            map.push(obj);
                        }
                    }
                }

                options.push(option);
            }
        }

        return {
            options : options,
            map : map
        };
    }

    if($("div[data-testid='sticky-buy-box']").length)
    {
        $("div[data-testid='sticky-buy-box']").find("div[data-testid*='variant-group']").each(
            function()
            {
                var option = {
                    name : $(this).find('.mid-gray').find("span").first().text().split(":")[0].trim(),
                    values : []
                };

                $(this).find("button").each(
                    function()
                    {
                        if($(this).text().indexOf("View all") > -1)
                        {
                            $(this).click();
                            return true;
                        }
                    }
                );

                $(this).find("button").each(
                    function()
                    {
                        //Checking if we have image
                        if($(this).find("label img").length)
                        {
                            option.values.push($(this).find("label img").attr("alt").trim());

                            var img = $(this).find("label img").attr("src").slice(0, $(this).find("label img").attr("src").indexOf('.jpeg')+5);
                            var obj = {
                            val: $(this).find("label img").attr("alt").trim(),
                            img: img
                            }
                            map.push(obj);
                        }
                        else
                        {
                            if($(this).find("label span").length)
                            {
                                option.values.push($(this).find("label span")[1].innerText);
                            }
                        }
                    }
                );
                options.push(option); 
            }
        );
    }
    else if($('.prod-BotRow--colored .prod-ProductVariantType').length) {
        $('.prod-BotRow--colored .prod-ProductVariantType').each(function(inx){
            var option = {
                name : $(this).find('.prod-ProductVariantType-label').text().split(":")[0].trim(),
                values : []
            };
            /* var_size */
            if(option.name == "Size") {
                if($(this).find('.prod-ProductVariantDropdown .chooser option').length > 0){
                    $(this).find('.prod-ProductVariantDropdown .chooser option:not(:first)').each(function() {
                        var x = $(this).text().split('-')[0];
                        option.values.push($(this).text().trim().replace(x + '-', '').replace(',', '').trim());

                    });
                }  else if($(this).find('.prod-VariantGrid').length > 0){
                    $(this).find('.product-variant-tile-name').each(function () {
                        option.values.push($(this).find('div').text().replace(',', '').trim());
                    })
                } else{
                    $(this).find('.prod-VariantGridItem').each(function() {
                        option.values.push($(this).find('.prod-sizeVariantName').text().replace(',', '').trim());
                    });
                }
            }
            else if($(this).find('.prod-VariantTypeTile').length) {
                var i = 0;
                $(this).find('.prod-VariantTypeTile .prod-VariantGridItem').each(function () {
                    var walmartValue = $(this).find('.product-variant-tile-name div').text().trim().replace(',', '').trim();
                    if(walmartValue == 'undefined' || walmartValue.length === 0) {
                        walmartValue = ++i;
                    }
                    option.values.push(walmartValue);
                    if($(this).find('.product-variant-tile-image').length) {
                        var img = $(this).find('.product-variant-tile-image').attr('src');
                        if(img !== undefined) {
                            img = img.slice(0, img.indexOf('.jpeg')+5);
                        }
                        var obj = {
                            val: walmartValue.replace(',', '').trim(),
                            img: img
                        };
                        map.push(obj);
                    }
                })
            }
            else {
                if($(this).find('.prod-ProductVariantSwatch .variants .variant-container').length){
                    $(this).find('.prod-ProductVariantSwatch .variants .variant-container').each(function() {
                        if($(this).find('label span').length>0){
                            option.values.push($(this).find('label span').text().trim().replace(',', '').trim());
                        }
                    })
                }else if($(this).find('.prod-ProductVariantDropdown .chooser option').length){
                    $(this).find('.prod-ProductVariantDropdown .chooser option').each(function() {
                        var optParts = $(this).text().trim().split('-');
                        var optVal = optParts.length > 1 ? optParts[1].replace(',', '').trim() : optParts[0].replace(',', '').trim();
                        option.values.push(optVal);
                    });
                }else if($(this).find('.prod-VariantGrid').length){
                    var i = 0;
                    $(this).find('.prod-VariantGrid').find('.prod-VariantGridItem').each(function () {
                        var walmartValue = $(this).find('span').text().trim();
                        if(walmartValue == 'undefined') {
                            walmartValue = ++i;
                        }
                        option.values.push(walmartValue.replace(',', '').trim());
                        if($(this).find('.product-variant-tile-image').length){
                            var img = $(this).find('.product-variant-tile-image').attr('src');
                            if(img !== undefined) {
                                img = img.slice(0, img.indexOf('.jpeg')+5);
                            }
                            var obj = {
                                val : walmartValue.replace(',', '').trim(),
                                img : img
                            };
                            map.push(obj);
                        }
                    })
                } else{
                    $(this).find('.prod-VariantGridItem').each(function() {
                        option.values.push($(this).find('.prod-variantName').text().replace(',', '').trim());
                    });
                }
            };
            options.push(option);
        });
    }
    else if($('.product-options').length) {
        $('.product-options > .options').each(function () {
            var name = $(this).find('.option-name').attr('for');
            if(name === undefined) {
                name = $(this).find('.option-name').text().split(":")[0].trim();
            }
            if(name.length) {
                var option = {
                    name : name,
                    values : []
                };
                $(this).find('.option-values > button').each(function () {
                    var val = $(this).attr('title');
                    if(val === undefined) {
                        val = $.trim($(this).text());
                    }
                    if(val.length) {
                        option.values.push(val.replace(',', '').trim());
                    }
                    if($(this).find('img').length) {
                        var obj = {
                            val : val.replace(',', '').trim(),
                            img : $(this).find('img').attr('src')
                        };
                        map.push(obj);
                    }
                });
                options.push(option);
            }
        });
    }
    else if ($('.variants-category-wrapper .variant-category-container').length) {
        $('.variants-category-wrapper .variant-category-container').each(function () {
            $name = $(this).find('.variant-label-container .variants-label-text');
            if($name) {
                var option = {
                    name: $name.text().replace(':', ''),
                    values: []
                };
                $(this).find('.variant-option-outer-container').each(function () {
                    var val = $(this).attr('title');
                    if(val !== undefined && val.length) {
                        option.values.push(val.replace(',', '').trim());
                    }
                    if($(this).find('img').length && val.length) {
                        var img = $(this).find('img').attr('src');
                        if(img.indexOf('?') >-1) {
                            img = img.slice(0, img.indexOf('?'));
                        }

                        var obj = {
                            val: val.replace(',', '').trim(),
                            img: img
                        };
                        map.push(obj);
                    }
                });
                options.push(option);
            }
        });
    }
    else if($('#variants-section .variants__contain').length){
        if($('#variants-section .variants__contain button.tog__tile').length > 0)
        {
            $('#variants-section .variants__contain button.tog__tile').click();
        }
        $('#variants-section .variants__contain').each(function () {
            var option = {
                name: $(this).attr('label'),
                values: []
            };
            $(this).find('.variants__list .var__overlay').each(function () {
                var val = $(this).attr('data-variant-id')
                option.values.push(val.replace(',', '').trim())
                if($(this).closest('label').find('img').length){
                    var img = $(this).closest('label').find('img').attr('src');
                    if(img.indexOf("https") < 0)
                    {
                        img = "https:"+img;
                    }
                    var obj = {
                        val: val.replace(',', '').trim(),
                        img: img.split('?')[0]
                    };
                    map.push(obj);
                }
            })
            options.push(option);
        })

    }else{
        // var scriptData = $('script:contains(window.__PRELOADED_STATE__)').text().split('__PRELOADED_STATE__=')
        // scriptData = scriptData[scriptData.length-1].trim()
        // scriptData = scriptData.substring(0, scriptData.length - 1).trim();
        // scriptData = JSON.parse(scriptData);
        // if(scriptData.length){
        //      optNames = scriptData.product.item.variantNames
        // }
        if($('div[data-automation="variant"]').length){
            $('div[data-automation="variant"]').each(function () {
                var name = $(this).parent().find('span').first().parent().text().split(':')[0]
                var option = {
                    name : name,
                    values : []
                };
                if($(this).find('button').length){
                    $(this).find('button').each(function () {
                        if($(this).attr('aria-label')){
                            option.values.push($(this).attr('aria-label').replace('; not available',''))
                            if($(this).css('background-image')){
                                var bgParts = $(this).css('background-image').split('"');
                                var img = bgParts.length > 1 ? bgParts[1] : '';
                                if (img) {
                                    var obj = {
                                        val: $(this).attr('aria-label').replace('; not available',''),
                                        img: img
                                    };
                                    map.push(obj)
                                }
                            }
                        }

                    })

                }
                options.push(option);

            })
        }
    }
    return {
        options : options,
        map : map
    };
}

function importifyGetWallmartTags()
{
    var output = "";

    var output = "";

    $("head script[type='application/ld+json']").each(
        function()
        {
            if($(this).text().indexOf('"@type":"BreadcrumbList"') > -1)
            {
                try {
                    var json_obj = JSON.parse($(this).text());

                    if(typeof(json_obj.itemListElement) !== "undefined")
                    {
                        for(var i=1; i<json_obj.itemListElement.length-1; i++)
                        {
                            output += json_obj.itemListElement[i].item.name+","
                        }
                    }
                    output= output.slice(0, -1);
                    return output;
                } catch(e) { }
            }
        }
    );
    return output;
    return output;
}

function importifyGetWallmartVariantPrices()
{
    // New Wallmart Version
    var json_object = "";
    let tmp_option_list = [];
    let variant_list = [];

    if($("#__NEXT_DATA__"))
    {
        try
        {
            json_object = JSON.parse($("#__NEXT_DATA__").text());
        }
        catch (error) {
        }
    }

    if(json_object !== "")
    {
        var product_data = json_object.props.pageProps.initialData.data.product;

        if(typeof(product_data.variantCriteria) !== "undefined" && product_data.variantCriteria.length > 0)
        {
            for(variant_index in product_data.variantCriteria)
            {
                var option = {
                    name : product_data.variantCriteria[variant_index].name,
                    values : []
                };

                // Getting Variant Names
                for(variant_item_index in product_data.variantCriteria[variant_index].variantList)
                {
                    let tmp_value = [];
                    // Sanitize variant name: replace pipe "|" with "/" to match getWalmartOptions()
                    var tmpVarName = product_data.variantCriteria[variant_index].variantList[variant_item_index].name;
                    if(tmpVarName && tmpVarName.indexOf("|") > -1) {
                        tmpVarName = tmpVarName.replace(/\s*\|\s*/g, " / ");
                    }
                    tmp_value["name"]   = tmpVarName;
                    tmp_value["id"]     = product_data.variantCriteria[variant_index].variantList[variant_item_index].id;
                    option.values.push(tmp_value);
                }

                tmp_option_list.push(option);
            }
        }
    }

    if(tmp_option_list.length > 0)
    {
        window.importifyWalmartVariantPrices = true;
        variant_list = importifyGenerateVariantList(tmp_option_list);

        var product_data = json_object.props.pageProps.initialData.data.product;

        for(var i=0; i< variant_list.length; i++)
        {
            let product_price = 0;

            if(typeof(product_data.variantProductIdMap[variant_list[i]["option_id"]]) !== "undefined")
            {
                if(typeof(product_data.variantsMap[product_data.variantProductIdMap[variant_list[i]["option_id"]]]) !== "undefined")
                {
                    if(typeof(product_data.variantsMap[product_data.variantProductIdMap[variant_list[i]["option_id"]]].priceInfo) !== "undefined" && product_data.variantsMap[product_data.variantProductIdMap[variant_list[i]["option_id"]]].priceInfo.currentPrice !== null)
                    {
                        product_price = product_data.variantsMap[product_data.variantProductIdMap[variant_list[i]["option_id"]]].priceInfo.currentPrice.price;
                    }
                }
            }

            variant_list[i]["price"] = product_price;
        }
    }

    return variant_list;
}

function importifyGenerateVariantList(options_list)
{
    let tmp_variant_list = [];

    for (var i = 0; i < options_list[0].values.length; i++) 
    {
        
        if(typeof(options_list[1]) !== "undefined")
        {
            for (var j = 0; j < options_list[1].values.length; j++) 
            {
                if(typeof(options_list[2]) !== "undefined")
                {
                    for (var k = 0; k < options_list[2].values.length; k++) 
                    {
                        let variant_data = [];
                        variant_data["option_1"] = options_list[0].values[i]["name"];
                        variant_data["option_2"] = options_list[1].values[j]["name"];
                        variant_data["option_3"] = options_list[2].values[k]["name"];
                        variant_data["option_id"] = options_list[0].values[i]["id"]+"-"+options_list[1].values[j]["id"]+"-"+options_list[2].values[k]["id"];

                        tmp_variant_list.push(variant_data);
                    }

                }
                else
                {
                    let variant_data = [];
                    variant_data["option_1"] = options_list[0].values[i]["name"];
                    variant_data["option_2"] = options_list[1].values[j]["name"];
                    variant_data["option_id"] = options_list[0].values[i]["id"]+"-"+options_list[1].values[j]["id"];

                    tmp_variant_list.push(variant_data);
                }
            }
        }
        else
        {
            let variant_data = [];
            variant_data["option_1"] = options_list[0].values[i]["name"];
            variant_data["option_id"] = options_list[0].values[i]["id"];

            tmp_variant_list.push(variant_data);
        } 
    }

    return tmp_variant_list;
}

function importifyMapWallmartVariantPrices(variants, tmp_variant_prices)
{
    let variant_list = [];

    for(var i=0; i<variants.length; i++)
    {
        for(j=0; j<tmp_variant_prices.length; j++)
        {
            if(tmp_variant_prices[j]["price"] == 0)
            {
                tmp_variant_prices[j]["price"] = getWalmartPrice();
            }
            if(variants[i].option1 == tmp_variant_prices[j].option_1)
            {
                if(typeof(variants[i].option2) !== "undefined")
                {
                    if(variants[i].option2 == tmp_variant_prices[j].option_2)
                    {
                        if(typeof(variants[i].option3) !== "undefined")
                        {
                            if(variants[i].option3 == tmp_variant_prices[j].option_3)
                            {
                                let variant = variants[i];
                                variant.price = tmp_variant_prices[j]["price"];
                                variant.compare_at_price = tmp_variant_prices[j]["price"];

                                variant_list.push(variant); 
                            }
                        }
                        else
                        {
                            let variant = variants[i];
                            variant.price = tmp_variant_prices[j]["price"];
                            variant.compare_at_price = tmp_variant_prices[j]["price"];

                            variant_list.push(variant); 
                        }
                    }   
                }
                else
                {
                    let variant = variants[i];
                    variant.price = tmp_variant_prices[j]["price"];
                    variant.compare_at_price = tmp_variant_prices[j]["price"];

                    variant_list.push(variant);                }
            }
        }
    }

    return variant_list;
}

function importifyGetWallmartSKU()
{
    let prod_sku = "";
    $("head script").each(
        function()
        {
            if($(this).text().indexOf('"@type":"Product"') > -1)
            {
                try {
                    let json_object = JSON.parse($(this).text().trim());
                    if(typeof(json_object.sku) !== "undefined")
                    {
                      prod_sku = json_object.sku;
                    }
                    else if(prod_sku == "" && typeof(json_object[0].sku) !== "undefined")
                    {
                        prod_sku = json_object[0].sku;
                    }
                    else if(prod_sku == "" && typeof(json_object[0].hasVariant) !== "undefined" && typeof(json_object[0].hasVariant[0].sku) !== "undefined")
                    {
                        prod_sku = json_object[0].hasVariant[0].sku;
                    }
                } catch(e) { }
                return false;
            }   
        }
    );

    return prod_sku;
}

/** @walmart video list from __NEXT_DATA__ idml.videos */
function getWalmartVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

    try
    {
        if($("#__NEXT_DATA__").length)
        {
            var json_object = JSON.parse($("#__NEXT_DATA__").text());
            var idml = json_object.props.pageProps.initialData.data.idml;

            // Get a fallback thumbnail from product images
            var walmartFallbackThumb = "";
            try {
                var product_data = json_object.props.pageProps.initialData.data.product;
                if(product_data && product_data.imageInfo && product_data.imageInfo.allImages && product_data.imageInfo.allImages.length > 0) {
                    walmartFallbackThumb = product_data.imageInfo.allImages[0].url || "";
                }
                if(!walmartFallbackThumb && product_data && product_data.images && product_data.images.length > 0) {
                    walmartFallbackThumb = product_data.images[0].url || product_data.images[0] || "";
                }
            } catch(e) {}
            if(!walmartFallbackThumb) walmartFallbackThumb = $("#shadow .mainImg img").attr("src") || "";

            if(typeof(idml) !== "undefined" && typeof(idml.videos) !== "undefined" && idml.videos.length > 0)
            {
                for(var vi = 0; vi < idml.videos.length; vi++)
                {
                    var video_entry = idml.videos[vi];
                    var tmp_video_link = "";
                    var tmp_video_image = "";

                    // Get video URL from versions
                    if(typeof(video_entry.versions) !== "undefined")
                    {
                        if(typeof(video_entry.versions.large) !== "undefined") tmp_video_link = video_entry.versions.large;
                        else if(typeof(video_entry.versions.small) !== "undefined") tmp_video_link = video_entry.versions.small;
                    }

                    // Get thumbnail
                    if(typeof(video_entry.poster) !== "undefined" && video_entry.poster) tmp_video_image = video_entry.poster;
                    else if(typeof(video_entry.thumbnailUrl) !== "undefined" && video_entry.thumbnailUrl) tmp_video_image = video_entry.thumbnailUrl;
                    if(!tmp_video_image) tmp_video_image = walmartFallbackThumb;

                    if(tmp_video_link)
                    {
                        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="100%" data-video-height=""><br><input type="checkbox" ></label></div>';
                    }
                }
            }
        }
    }
    catch(e) { }

    // Fallback: check for video element in DOM
    if(tmp_video_content_html.length === 0)
    {
        var domVideo = $("video[src]");
        if(domVideo.length > 0)
        {
            var tmp_video_image = domVideo.attr("poster") || "";
            var tmp_video_link = domVideo.attr("src") || "";
            if(tmp_video_link)
            {
                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="100%" data-video-height=""><br><input type="checkbox" ></label></div>';
            }
        }
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);
        setVideoClick();
    }
}