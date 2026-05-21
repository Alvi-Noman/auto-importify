
if(href.indexOf("saleyee.") > -1)
{
	// Checking if we are on a porduct page
	$(document).ready(
		function()
		{
			if($(".product_details_box").length > 0)
			{
				setTimeout(
					function()
					{
						addBtn();
                        addMsgBox();

                         $("body").on("click", "#addBtnCon", 
                         	function() 
                         	{
                            	importifySwitchAddButtonLoader();

                            	chrome.runtime.sendMessage({
                                command : "checkLogin",
                                },
                                function (result) 
                                {
                                	if(!result.login)
                                	{
                                		var store_platform = result.store_platform;
                                        var store_plan = result.plan;
                                		
                                        var _data = importifyExtractProductData();
                                        var name = "";
                                        var images = [];

                                        if($(".goods-tit h1").length > 0)
                                        {
                                        	name = $(".goods-tit h1").text().trim();
                                        }
                                        if(!name) name = _data.title || '';

                                        if($(".product_details_box .imgbigbox .magnifier-line ul li").length > 0)
                                        {
                                        	$(".product_details_box .imgbigbox .magnifier-line ul li").each(
                                        		function()
                                        		{
                                        			if($(this).find("img") .length > 0)
                                        			{
                                        				var img = $(this).find("img").attr("src");
                                        				images.push({
		                                                    src: img
		                                                });

                                        			}
                                        		}
                                        	);
                                        }

                                		$('#addBtnCon').hide();
                                        $(".importify-processing-btn").remove();

                                        if (name) 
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
                                                gui_saleyee(product);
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
                        );
					}
				,500)
			}
		}
	);
}

function gui_saleyee(product)
{
    var _data = importifyExtractProductData();
	var price ="";
    var cp=0;
    var myarray = [];
    var desc = "";

    $("#shadow #nameAll").val(product.product.title);


    // Getting Product Description
    if($(".martop .details .layui-tab-content .choose_description").length > 0)
    {
    	desc = $(".martop .details .layui-tab-content .choose_description").html();
    }

    // Getting Product Price
    if($(".product_details_box .goods-mian .currPrice").length > 0)
    {
    	price = $(".product_details_box .goods-mian .currPrice").text().trim();
        price = importifyToFloat(importifyReplaceCurrency(price));
    }
    if(!price) price = _data.price || '';
    if(!desc) desc = _data.description || '';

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

    if(price != "") {
        $("#shadow #costInShop").val(price);
    }

    addPriceMultipler();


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
    var info_const = info;
    var new_images = Array.from(product.product.images);
    var show = true;
    var title = product.product.title;

    if(show == true)
    {
        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        var optionsAndImages = getSaleyeeOptions();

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
        
        if($(".product_details_box .choose_sku").length > 0)
        {
            let sku_value_text = $(".product_details_box .choose_sku").text().trim();

            if(sku_value_text.indexOf(":") > -1)
            {
                sku_value_text = sku_value_text.split(":")[1].trim();
            }
            else if(sku_value_text.indexOf("：") > -1)
            {
                sku_value_text = sku_value_text.split("：")[1].trim();
            }

        	$('#sku_global').val(sku_value_text);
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

function getSaleyeeOptions()
{
	var options= [];
	var map = [];

    $(".goods-summary .li_attr").each(
        function()
        {
            let tmp_option = {
                name : $(this).find("span").first().text().replace("：","").trim(),
                values : []
            }

            $(this).find(".details_em").each(
                function()
                {
                    tmp_option.values.push($(this).attr("data-attrval"));

                    if($(this).css("background-image") != "none")
                    {
                        var obj = {
                            val : $(this).attr("data-attrval"),
                            img : $(this).css("background-image").replace('url("','').replace('")','')
                        };
                        map.push(obj);
                    }
                }
            );

            options.push(tmp_option);
        }
    );

	return {
            options : options,
            map : map
        };
}