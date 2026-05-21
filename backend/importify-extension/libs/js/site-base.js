var iOfferClassLoaded = false;
var iOfferClass;
var temuProductData;
class Site {

    constructor() {

    this.init();
    }

    init(){
        this.title = '';
        this.images = [];
        this.price = 0;
        this.product = {};
        this.description = '';
        this.optionsAndImages = [];
        this.sku = '';
        this.vendor = '';
        this.emmaclothData = '';
        this.productData = '';
        this.videoData = '';
        this.videoEnabled = false;
        this.product_initial_data = false;
        addBtn();
        addMsgBox();
        $("body").off("click", "#addBtnCon").on("click", "#addBtnCon", (e) => {
            e.preventDefault()
            this.doLoad(e.target);
        });

        iOfferClassLoaded = true;
        iOfferClass = this;
    }


    imagesChecked() {
        imagesChecked(this.images, this.product)
    }

    appendData(){
        $("#shadow #nameAll").val(this.title);
        $("#shadow #costInShop").val(parseFloat(this.price).toFixed(2));
        addPriceMultipler();
        $("#shadow #description").val(this.description);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
        $("#shadow #description img").remove()
        $("#shadow #description iframe").remove()
        $("#shadow #description svg").remove()
        $('#shadow #description').find('*').removeAttr('style');
        $('#shadow #description').find('*').removeAttr('id');
        $('#shadow #description').find('*').removeAttr('class');
        $("#shadow #sku_global").val(this.sku);
        $("#shadow #vendorIn").val(this.vendor);
        localStorage.setItem("importify_default_description", this.description || '');
        localStorage.setItem('dsc', this.description || '');
    }

    setProductData(){
        this.product = {
            product : {
                title : this.title,
                images : this.images,
                variants : [],
                product_type : "",
                tags : "",
                published : false
            }
        };
    }

    loadImages() {}

    appendImages() {
        // Use centralized renderImages() for consistent HTML generation
        renderImages(this.images);
    }

    createVariantsHtml(){
        createVariantsHtml(this.product, this.optionsAndImages.map, this.price)
    }

    showSku(){
        var  sku = ''
        $('#switch').click(() => {
            if($('#switch').is(':checked')){
                $('#global').hide();
                $.each(this.product.product.variants,function(i,v){
                    sku += '<div style="margin:1%" class = "sku_barcode sku_'+i+'"><h4 style="margin-bottom: 2%">Variant #'+ (i+1) +': '+v.title+'</h4><label style="float: left" class="'+i+'"> Variant SKU  <input type="text"  class="sku_'+i+'"></label><label style="float:right;" class="'+i+'"> Variant Barcode  <input type="text"  class="barcode_'+i+'"></label> </div><hr class="hr" style="margin-top:8%">';
                });
                $('#sku').append(sku);
            } else{
                $('#global').show();
                $('.sku_barcode').remove();
                $('.hr').remove();
            }
        });
    }

    showVariants(){
        // Register with centralized variant handler (replaces duplicate #price_switch click binding)
        ImportifyVariantHandler.register(this.product, this.optionsAndImages);
        if (typeof ImportifySplitHandler !== 'undefined') { ImportifySplitHandler.register(this.product, this.optionsAndImages); }
    }



    importProduct(){
        $("body").on("click", "#shadow #addBtnSec", ()=> {
            if(!importRequaridParamsImportify()){
                return false;
            }
            var price = $("#shadow #priceInputElm").val();
            var collection = $("#collect").multipleSelect("getSelects");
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
                $.each(this.product.product.variants, (i,v) => {

                    if($('input.sku_'+i).val().length>0){
                        v.sku= $('input.sku_'+i).val()

                    }if($('input.barcode_'+i).val().length>0){
                        v.barcode=$('input.barcode_'+i).val()
                    }
                })
            } else{
                $.each(this.product.product.variants, (i,v) => {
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
                   this.product.product.options = '';
                } else {
                    this.product.product.variants = $.grep(this.product.product.variants,function(el,i)
                    {
                        var result = false;
                    $("#var_price table tbody tr .include_variant:checked").each(
                        function()
                        {
                            if(typeof(el.option1) !== "undefined" && ($(this).parent().parent().find("input[data-oldvalue='"+escapeJQuerySelector(el.option1)+"']").length > 0 || $(this).parent().parent().find("input[value='"+escapeJQuerySelector(el.option1)+"']").length > 0))
                            {
                                if(typeof(el.option2) !== "undefined")
                                {
                                    if(($(this).parent().parent().find("input[data-oldvalue='"+escapeJQuerySelector(el.option2)+"']").length > 0 || $(this).parent().parent().find("input[value='"+escapeJQuerySelector(el.option2)+"']").length > 0))
                                    {
                                        if(typeof(el.option3) !== "undefined")
                                        {
                                            if(($(this).parent().parent().find("input[data-oldvalue='"+escapeJQuerySelector(el.option3)+"']").length > 0 || $(this).parent().parent().find("input[value='"+escapeJQuerySelector(el.option3)+"']").length > 0))
                                            {
                                                result=true;
                                                return false;
                                            }
                                            else
                                            {
                                                result=false;
                                                return true;
                                            }
                                        }

                                        result=true;
                                        return false;
                                    }
                                    else
                                    {
                                        result=false;
                                        return true;
                                    }
                                }

                                result=true;
                                return false;
                            }
                        }
                    );

                    return result;
                    })
                }
            }

            var sku_code = '';
            $.each(this.product.product.variants, (k, v) => {
                if(v.sku){
                    sku_code = v.sku;
                    return false;
                }
            });
            if($('#price_switch').is(':checked')){
                $.each(this.product.product.variants,function(i,v){
                    if($('input.variant_price_'+i).val().length>0){
                        v.price= $('input.variant_price_'+i).val()
                    } else{
                        v.price = price;
                    }
                })
            } else{
                $.each(this.product.product.variants,function(i,v){
                    v.price= price
                })
            }

            if(sku_code.length < 1)
            {
                sku_code = this.sku;
            }

            if (!single) {

                var name = $("#shadow #nameAll").val();
                this.product.product.title = name;
                this.product.product.collection = collection;
                this.product.product.body_html = description;
                this.product.product.product_type = type;
                this.product.product.published = published;
                this.product.product.tags = tag;
                this.product.product.vendor = $("#shadow #vendorIn").val();
                this.product.product.vendor = vendor;
                this.product.product.price_markup = price_val;
                this.product.product.cp = oldPrice_val;
                this.product.product.cent = priceEnd;
                this.product.product.sku = sku_code;
                this.product.product.weight = weight;
                this.product.product.supplier = supplier;
                this.product.product.main_image = $("#shadow #main_image_path").val();
                $.each(this.product.product.variants, (k, v)=> {
                    v.compare_at_price = oldPrice;
                    v.weight = weight;
                });
                var images = getCheckedImages()
                addProduct(this.product, this.optionsAndImages.map);
            } else {

                var variants = this.product.product.variants;
                singles(variants, description, type, published, tag, weight, this.optionsAndImages);
            }
        });

    }

    storageGet(){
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
    }


    gui() {
       this.appendData();
       this.product = getVariants(this.optionsAndImages.options, this.price, this.price, this.product);
       this.createVariantsHtml();
       this.showSku();
       this.showVariants();
       this.storageGet();
       this.importProduct();
       importifyCheckProductOverride();
    }

    doLoad(target) {
        var current_object = this;
        importifySwitchAddButtonLoader();
            chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result) { importifySwitchAddButtonLoader(); return; }
                    if(!result.login)
                    {

                        if(window.location.href.includes('emmacloth.com'))
                        {

                            let result = {};
                            result.error = 0;

                            if(result.error == 1)
                            {
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                createMenu('unset', result.message)

                            }
                            else if(result.error == 0 && typeof(result.data) == "undefined")
                            {
                                $(target).remove();
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                $("html, body").animate({
                                    scrollTop: 2000
                                },1000);
                                setTimeout(()=>{
                                    current_object.loadImages();
                                    current_object.setProductData();
                                    var store_platform = result.store_platform;
                                    var store_plan = result.plan;

                                    $.get(chrome.runtime.getURL('/views/gui.html'), (data) => {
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

                                        current_object.appendImages();
                                        current_object.imagesChecked();
                                        current_object.getOptionsAndImages();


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
                                        setTimeout( ()=> {
                                            current_object.gui();
                                        },3000)
                                    });
                                },1500)
                            }
                            else
                            {
                                current_object.emmaclothData = result.data;
                                $(target).remove();
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();
                                $("html, body").animate({
                                    scrollTop: 2000
                                },1000);
                                setTimeout(()=>{
                                    current_object.loadImages();
                                    current_object.setProductData();
                                    var store_platform = result.store_platform;
                                    var store_plan = result.plan;
                                    $.get(chrome.runtime.getURL('/views/gui.html'), (data) => {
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

                                        current_object.appendImages();
                                        current_object.imagesChecked();
                                        current_object.getOptionsAndImages();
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
                                        setTimeout( ()=> {
                                            current_object.gui();
                                        },3000)
                                    });
                                },1500)
                            }

                        }
                        else if(window.location.href.includes('shopee'))
                        {
                            let tmp_data_arr = window.location.href.split(".");
                            let item_id = '';
                            let shop_id = '';

                            $("head script").each(
                                function()
                                {
                                    if($(this).html().indexOf('{"@context":"http://schema.org","@type":"Product",') > -1)
                                    {
                                        var tmp_data = JSON.parse($(this).html());
                                        item_id = tmp_data.productID;
                                        current_object.sku = tmp_data.productID;
                                        let tmp_link_data_arr = tmp_data.url.split(".");
                                        shop_id = tmp_link_data_arr[tmp_link_data_arr.length-2];
                                        return false;
                                    }


                                }
                            );

                            if(item_id.length < 1)
                            {
                                item_id = tmp_data_arr[tmp_data_arr.length-1];
                            }

                            if(shop_id.length < 1)
                            {
                                shop_id = tmp_data_arr[tmp_data_arr.length-2];
                            }



                            // $.get("https://"+window.location.host+"/api/v4/item/get?itemid="+item_id+"&shopid="+shop_id,
                            //     function(data)
                            //     {
                                    var product_data = null;
                                    current_object.product_data = product_data;
                                    $(target).remove();
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    $("html, body").animate({
                                        scrollTop: 2000
                                    },1000);
                                    setTimeout(()=>{
                                        current_object.loadImages();
                                        current_object.setProductData(product_data);
                                        var store_platform = result.store_platform;
                                        var store_plan = result.plan;
                                        $.get(chrome.runtime.getURL('/views/gui.html'), (data) => {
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

                                            current_object.appendImages();
                                            current_object.imagesChecked();
                                            current_object.getOptionsAndImages(product_data);

                                            if(current_object.videoEnabled)
                                            {
                                                if(store_platform != "4")
                                                {
                                                    $("#shadow .video-tab").attr("style","");

                                                    if(store_plan == "0")
                                                    {
                                                        $('#videos').css('opacity', 0)
                                                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                                                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                                    }

                                                    current_object.getShopeeVideoList(product_data);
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
                                            setTimeout( ()=> {
                                                current_object.gui();
                                            },3000)
                                        });
                                    },1500);
                            //     }
                            // );
                        }else if(window.location.href.includes('temu'))
                        {
                                var product_data = null;
                                if(localStorage.getItem("importifyTemuData"))
                                {
                                    product_data = JSON.parse(localStorage.getItem("importifyTemuData"));
                                    localStorage.removeItem("importifyTemuData")
                                }
                                else
                                {
                                    var scriptData = $('script:contains("window.rawData=")').text();
                                    var start = 'window.rawData=';
                                    product_data = scriptData.substring((scriptData.indexOf('window.rawData=')+start.length), scriptData.indexOf(';document.dispat'))
                                    try
                                    {
                                        product_data = JSON.parse(product_data);
                                        current_object.product_data = product_data;
                                    }
                                    catch(error)
                                    {

                                    }
                                }




                                    $(target).remove();
                                    $('#addBtnCon').hide();
                                    $(".importify-processing-btn").remove();
                                    $("html, body").animate({
                                        scrollTop: 2000
                                    },1000);
                                    temuProductData = product_data;
                                    setTimeout(()=>{
                                        current_object.loadImages();
                                        current_object.setProductData(product_data);
                                        var store_platform = result.store_platform;
                                        var store_plan = result.plan;
                                        $.get(chrome.runtime.getURL('/views/gui.html'), (data) => {
                                            $("body").append(data);
                                            init_gui(store_plan);
                                            importifyGuiFiledsDisplay(store_platform);
                                            $('#full_description_check').parent().attr("style","");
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

                                            current_object.appendImages();
                                            current_object.imagesChecked();
                                            current_object.getOptionsAndImages(product_data);

                                            if(current_object.videoEnabled)
                                            {
                                                if(store_platform != "4")
                                                {
                                                    $("#shadow .video-tab").attr("style","");

                                                    if(store_plan == "0")
                                                    {

                                                        $('#videos').css('opacity', 0)
                                                        $("#shadow .video-tab .video-plan-limitation").attr("style","");
                                                        $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                                    }

                                                    current_object.getTemuVideoList(product_data);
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
                                            setTimeout( ()=> {
                                                current_object.gui();
                                            },3000)
                                        });
                                    },1500);
                            //     }
                            // );
                        }
                        else
                        {
                            $(target).remove();
                            $('#addBtnCon').hide();
                            $(".importify-processing-btn").remove();
                            if($(".pd-mid-info .detail-info-box").length > 0)
                            {
                                $("html, body").animate({
                                    scrollTop: $(".pd-mid-info .detail-info-box")[0].offsetTop
                                },1000);
                            }
                            else
                            {
                                $("html, body").animate({
                                    scrollTop: 2000
                                },1000);
                            }

                            setTimeout(()=>{
                                current_object.loadImages();
                                current_object.setProductData();
                                var store_platform = result.store_platform;
                                var store_plan = result.plan;

                                $.get(chrome.runtime.getURL('/views/gui.html'), (data) => {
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

                                    current_object.appendImages();
                                    current_object.imagesChecked();
                                    current_object.getOptionsAndImages();
                                    if(current_object.videoEnabled)
                                    {
                                        if(store_platform != "4")
                                        {
                                            $("#shadow .video-tab").attr("style","");

                                            if(store_plan == "0")
                                            {


                                                        $('#videos').css('opacity', 0)
                                                            $("#shadow .video-tab .video-plan-limitation").attr("style","");

                                                $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                                            }

                                            current_object.getCDJVideoList();
                                        }
                                    }
                                    $('#full_description_check').parent().attr("style","");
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
                                    setTimeout( ()=> {
                                        current_object.gui();
                                    },4000)
                                });
                            },4000)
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

    }

    getOptionsAndImages() {}

}
