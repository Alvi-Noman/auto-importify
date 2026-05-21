/**
 * Created by User on 6/6/2018.
 */
chrome.storage.sync.get('woo_store', function (woo_store) {
    woo_store = woo_store.woo_store;
    if(woo_store !== undefined && woo_store && woo_store.length && href.indexOf(woo_store) > -1){
        chrome.runtime.sendMessage({
            command : "getWooProduct",
            link: href
        },function (result) {
            result = result.data;
            if(result!== undefined && result ) {
                try {
                    result = JSON.parse(result);
                } catch (e){result = false}
                if(result ) {
                    wooc = true;
                    addBtn();
                    addMsgBox();
                    $("body").on("click", "#addBtnCon", function () {
                        importifySwitchAddButtonLoader();
                        chrome.runtime.sendMessage({
                            command : "checkLogin",
                            },function (result) {

                                if(!result.login)
                                {
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    var name = result.name;
                                    var images =  result.images.map(function (image) {
                                        return {src: image.src}
                                    });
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
                                            gui_woocomerce(product, result);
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
});

function gui_woocomerce(product, data) {
    var price = data.price;

    $("#shadow #nameAll").val(product.product.title);

    var desc = data.description;
    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        localStorage.setItem("importify_default_description",desc);
        var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
        desc = replaceCustomDesc(custom_desc_data);
    }
    localStorage.setItem('dsc',desc);
    $("#shadow #description").val(desc);
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());

    $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    addPriceMultipler();

    if (localStorage.dsc) {
        $("#shadow #description").val(localStorage.dsc);
    }

    if (localStorage.pType) {
       $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag) {
       $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if(localStorage.weightOption == 1 && data.weight > 0) {
        $("#shadow #weightIn").val(data.weight);
    }
    else if(data.weight < 0)
    {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }
    else {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }

    
    $("#shadow #tagIn").val(data.tags.map(function (tag) {
        return tag.name;
    }).join());
    var sku = data.sku;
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
        var optionsAndImages = getWooOptions(data);
        product.product.body_html = "";
        product = getVariants(optionsAndImages.options, price, price, product, optionsAndImages.map);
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
        $('#sku_global').val(sku);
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
            var description = $("#shadow #description").val();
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
                    if($('#sku_global').length){
                        v.sku= $('#sku_global').val()
                    }if($('#barcode_global').length){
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

function getWooOptions(data) {
    var options = [];
    var map = [];
    var optionsNames = [];
    $.each(data.attributes, function (i, attribute) {
        optionsNames.push(attribute.name);
        options.push({
            name: attribute.name,
            values: []
        });
    });

    $colorKey = optionsNames.indexOf('color');
    if($colorKey < 0) {
        $colorKey = optionsNames.indexOf('Color');
    } if($colorKey < 0) {
        $colorKey = optionsNames.indexOf('Colour');
    } if($colorKey < 0) {
        $colorKey = 0;
    }

    $.each(data.variants, function (i, variant) {
        $.each(variant.attributes, function (j, attribute) {
            if(optionsNames.indexOf(attribute.name) > -1) {
                $key = optionsNames.indexOf(attribute.name);
                if(options[$key].values.indexOf(attribute.option) < 0) {
                    if($key === $colorKey) {
                        map.push({
                            val : attribute.option,
                            img : variant.image.src
                        });
                    }
                    options[$key].values.push(attribute.option)
                }
            }
        });
    });
    return {
        options: options,
        map: map
    };
}