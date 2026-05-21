if (window.location.href.indexOf("snapdeal") != -1) {
    $(document).ready(function() {
        var url = window.location.href.split('/');
        var ka = url[url.length-1];

        var dp=$("body.product-detail").length;
        var dp1 =$("body .product-detail").length;
        if(dp>0 || dp1>0){
            if ($(".pdp-e-i-head").length > 0 || $("#title span#ebooksProductTitle").length > 0 || $(".a-spacing-top-extra-large").length > 0 || $('#olpProductDetails').length>0) {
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
                                if($("#title span#ebooksProductTitle").length > 0 ) {
                                    var name = $("#title span#ebooksProductTitle").text().trim();
                                } else {
                                    name = $(".pdp-e-i-head").text().trim();
                                }
                                if(!name) name = _data.title || '';
                                var images = [];
                                var arr2=[];
                                var pImg = $("div #imgTagWrapperId img").prop("src");

                                if($("#bx-pager-left-image-panel").length>0) {
                                    $("#bx-pager-left-image-panel a img").each(function () {
                                        var img = $(this).prop("src");
                                        images.push({
                                            src: img
                                        });
                                    });
                                } else if($("#imageBlockThumbs").length>0) {
                                    $("#imageBlockThumbs  img").each(function () {
                                        var img = $(this).prop("src").split('._')[0] + '.jpg';
                                        images.push({
                                            src: img
                                        });
                                    });
                                } else if ($('#bx-slider-left-image-panel').length > 0) {
                                    $("#bx-slider-left-image-panel img").each(function () {
                                        var img = $(this).prop("src");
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
                                        })
                                        $('#importify_images').append(div);
                                        $('#shadow #select-main-img .modal-body').html(main_image_select);
                                        imagesChecked(images, product);
                                        var price = cp = 0;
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

                                        }
                                        if(price == 0 && $(".pdp-final-price").length > 0){
                                            price = $(".payBlkBig").text().replace(/[!"#£CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                                            price= (price).toString(10);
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
                                        val1=$('.price-percentage').val()*0.01 *cp;
                                        $('#priceInputElm').val(val1);
                                        val2=$('.compare-price').val()*0.01*cp;
                                        $('#oldPriceInputElm').val(val2);
                                        if(images.length > 0)
                                        {
                                            $("#shadow .mainImg img").attr("src",images[0].src);
                                            $("#main_image_path").val(images[0].src);
                                        }

                                        // Video Support
                                        if(store_platform != "4")
                                        {
                                            $("#shadow .video-tab").attr("style","");

                                            if(store_plan == "0")
                                            {


                    $('#videos').css('opacity', 0)
                                                            $("#shadow .video-tab .video-plan-limitation").attr("style","");

                                                $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                            }
                                            getSnapdealVideoList();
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
                                        gui_snapdeal(product);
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

function gui_snapdeal(product) {
    var _data = importifyExtractProductData();
    $('body').on('click', '.open-link', function () {
        window.open($(this).attr('data-href'))
    })
    var price = 0;
    var cp=0;
    var myarray = [];

    if($(".pdp-final-price").length>0)
    {
        price = $(".payBlkBig").text().trim();
        var myarray = price.split('-');
        price=myarray[0].trim();

    }
    if($('.guild_priceblock_value').text()!=''){
        price = $(".guild_priceblock_value").text().trim()
        var myarray = price.split('-');
        price=myarray[0].trim();


    } else if($("#priceblock_dealprice").length>0)
    {
        price = $("#priceblock_dealprice").text().trim();

        var myarray = price.split('-');
        price=myarray[0].trim();

    }
    if(price == 0 && $("#tmmSwatches .a-color-base .a-color-price").length > 0){
        price = $("#tmmSwatches .a-color-base .a-color-price").text().trim();
        var myarray = price.split('-');
        price=myarray[0].trim();

    }

    if(typeof(price) == "string")
    {
        price = importifyReplaceCurrency(price);
        price = importifyToFloat(price);
    }
    if(!price) price = _data.price || 0;

    $("#shadow #nameAll").val(product.product.title);
    if($("#description").length>0)
    {
        $(".detailssubbox a").remove();
        var desc = $(".detailssubbox").html();
    }
    else if($("#bookDesc_iframe").length>0)
    {
        var desc = $('#bookDesc_iframe').contents().find('#iframeContent').html();
    }
    else {
        var desc= $("#productDescription").find('script').remove();
        desc = $("#productDescription").text().replace('P.when("ReplacementPartsBulletLoader").execute(function(module){ module.initializeDPX(); })','').replace($('#replacementPartsFitmentBullet').text(),'').trim();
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

    $("#shadow #costInShop").val(parseFloat(price).toFixed(2));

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
        $('#sku_global').val(url[url.length-1].split('?')[0]);
        if(!$('#sku_global').val() && _data.sku) $('#sku_global').val(_data.sku);

        var variant_images = optionsAndImages.map;
        $.each(variant_images,function(i,v) {
            variant_images[v.val] = map[i];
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

            /* variants remove  */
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
                    var price_val = $('input.variant_price_'+i).val();
                    if(price_val !== undefined && price_val.length){
                        v.price= price_val;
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

function getSnapdealVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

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
