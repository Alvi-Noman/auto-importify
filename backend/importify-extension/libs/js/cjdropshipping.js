class Cjdropshipping extends Site {

    loadImages() {
        let images = [];
        
        if($("#cjProductInfoRightContainer").length > 0 && $("#slides").length > 0)
        {
            $("#slides").find("div[class*='slide--']").each(
                function()
                {
                    if($(this).attr("class").indexOf("video--") < 0)
                    {
                        if($(this).attr("data-id"))
                        {
                            images.push({
                                src: $(this).attr("data-id")
                            })
                        }
                        else if($(this).find("img").length > 0)
                        {
                            let img = $(this).find("img").attr("src");
                            images.push({
                                src: img
                            })
                        }
                    }
                }
            );
        }
        
        if(images.length > 0)
        {
            return images;
        }

        if($('#topNav img').length)
        {
            $('#topNav img').each(function () {
                if($(this).attr('src') !=undefined && $(this).attr('src').indexOf("image/public-img/default.jpg") <0 && $(this).attr("src").indexOf("default/img/bigplay.png") < 0 && $(this).attr('src').indexOf("video.cjdropshipping") <0){
                    var img = $(this).attr('src');

                    if(img.indexOf("cjdropshipping.com/nodeApi/proxy") > -1)
                    {
                        img = img.split("url=");
                        images.push({
                            src: img[1]
                        })
                    }
                    else
                    {
                        img  = img.split('?')
                        images.push({
                            src: img[0]
                        })
                    }
                }

            })
        }

        if(images.length < 1 && $(".videos-images-swiper a img").length > 0)
        {
            $(".videos-images-swiper a img").each(
                function()
                {
                    if(typeof($(this).attr("data-url")) !== "undefined")
                    {
                        if($(this).attr("data-url").indexOf("cjdropshipping.com/nodeApi/proxy") > -1)
                        {
                            let img = $(this).attr("data-url");
                            img  = img.split('url=');
                            images.push({src: img[1]});
                        }
                        else
                        {
                            let img = $(this).attr("data-url");
                            images.push({src: img});
                        }
                    }
                }
            );
        }

        return images;
    }

    setProductData() {
        var _data = importifyExtractProductData();

        // Read JSON data from Vue app for enhanced extraction
        var cjJsonData = null;
        try {
            if(typeof(window.productDetailData) !== "undefined" && window.productDetailData) {
                cjJsonData = window.productDetailData;
            }
        } catch(e) {}

        if($("#cjProductInfoRightContainer").length > 0)
        {
            this.title = $("#cjProductInfoRightContainer").find("h1").first().text().trim() || _data.title;

            // Prefer English title from JSON
            if(cjJsonData && cjJsonData.nameEn) {
                this.title = cjJsonData.nameEn;
            }

            this.price = 0;

            if($("#cjProductInfoRightContainer").find("div[class*='spu--']").length > 0)
            {
                this.sku = $("#cjProductInfoRightContainer").find("div[class*='spu--']").text().replace("SPU:","").replace("SKU:","").trim();
            }
            else
            {
                this.sku = "";
            }

            if($("#cjProductInfoRightContainer").find("div[class*='priceAndOriginAndCost--']").length > 0)
            {
                let tmp_price = $("#cjProductInfoRightContainer").find("div[class*='priceAndOriginAndCost--']").find("span[class*='priceBox--']").text().trim();

                if(tmp_price.indexOf("-") > -1)
                {
                    tmp_price = tmp_price.split("-")[0];
                }

                this.price = importifyToFloat(importifyReplaceCurrency(tmp_price));
            }

            // JSON price fallback
            if(!this.price && cjJsonData && cjJsonData.sellPrice) {
                this.price = importifyToFloat(String(cjJsonData.sellPrice));
            }

            var desc = $("#description-description").clone();

            if($(desc).find("div[class*='descriptionContainer--']").length > 0)
            {
                desc = $(desc).find("div[class*='descriptionContainer--']").clone();
            }

            desc.find("img").each(
                function()
                {
                    $(this).parent().remove();
                }
            );

            desc = $(desc).html();

            this.images = this.loadImages();

            // JSON images fallback
            if((!this.images || this.images.length === 0) && cjJsonData && cjJsonData.images && cjJsonData.images.length > 0) {
                this.images = [];
                for(var ci = 0; ci < cjJsonData.images.length; ci++) {
                    if(cjJsonData.images[ci]) this.images.push({ src: cjJsonData.images[ci] });
                }
            }
        }
        else
        {
            this.title = $('#pd-merchName').text().trim() || _data.title;

            // Prefer English title from JSON
            if(cjJsonData && cjJsonData.nameEn) {
                this.title = cjJsonData.nameEn;
            }

            this.price = $('#merch-price').text().replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

            if($("#merch-sku").length > 0)
            {
                this.sku = $("#merch-sku").html().trim();
            }
            else
            {
                this.sku = "";
            }

            var desc = $('#pd-description').html();
        }

        if(!this.images || !this.images.length) this.images = _data.images.length ? _data.images : this.loadImages();
        if(!this.price) this.price = _data.price || 0;
        this.sku = this.sku || _data.sku || '';

        // Vendor: prefer JSON supplierName, then ld+json, then empty
        if(cjJsonData && cjJsonData.supplierName) {
            this.vendor = cjJsonData.supplierName;
        } else {
            this.vendor = _data.vendor || '';
        }

        localStorage.setItem("importify_default_description",desc);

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

                desc = ImportifygetCJDStandardDescripton();
                $("#shadow #full_description_check").prop("checked",true);
            }
            else
            {
                desc = replaceCustomDesc(custom_desc_data);
                $("#shadow #custom_description_check").prop("checked",true);
            }
        }
        else
        {
            localStorage.setItem("importify_default_description",desc);
        }

        this.description = desc;
        super.setProductData();
    }

    getOptionsAndImages(){
        this.videoEnabled = true;
        let map = [];
        let options = [];

        // Try JSON-based variant extraction first (real names + per-variant prices)
        var cjJsonData = null;
        try {
            if(typeof(window.productDetailData) !== "undefined" && window.productDetailData) {
                cjJsonData = window.productDetailData;
            }
        } catch(e) {}

        if(cjJsonData && cjJsonData.stanProducts && cjJsonData.stanProducts.length > 0)
        {
            // Build options from stanProducts variantKey
            var optionNamesMap = {};
            var optionValuesMap = {};
            var variantImageMap = {};

            // Get option names from DOM (they're correct labels like "Color", "Size")
            var optionNames = [];
            if($("#cjProductInfoRightContainer").find("div[class*='variantKey--']").length > 0)
            {
                $("#cjProductInfoRightContainer").find("div[class*='variantKey--']").each(function(){
                    if($(this).find("span[class*='tit--']").length > 0)
                    {
                        optionNames.push($(this).find("span[class*='tit--']").text().trim());
                    }
                });
            }

            // Parse variant keys to extract unique values per option position
            for(var si = 0; si < cjJsonData.stanProducts.length; si++)
            {
                var sp = cjJsonData.stanProducts[si];
                if(!sp.variantKey) continue;
                var parts = sp.variantKey.split("/");
                for(var pi = 0; pi < parts.length; pi++)
                {
                    var val = parts[pi].trim();
                    if(!optionValuesMap[pi]) optionValuesMap[pi] = [];
                    if(optionValuesMap[pi].indexOf(val) === -1)
                    {
                        optionValuesMap[pi].push(val);
                    }
                }

                // Map first option value to variant image
                if(sp.variantImage && parts.length > 0)
                {
                    var firstVal = parts[0].trim();
                    if(!variantImageMap[firstVal])
                    {
                        variantImageMap[firstVal] = sp.variantImage;
                    }
                }
            }

            // Build options array
            for(var oi = 0; oi < Object.keys(optionValuesMap).length; oi++)
            {
                var optName = (optionNames.length > oi) ? optionNames[oi] : ("Option " + (oi+1));
                var opt = {
                    name: optName,
                    values: optionValuesMap[oi]
                };
                options.push(opt);

                // Build image map for first option (usually Color)
                if(oi === 0)
                {
                    for(var vi = 0; vi < opt.values.length; vi++)
                    {
                        if(variantImageMap[opt.values[vi]])
                        {
                            map.push({
                                val: opt.values[vi],
                                img: variantImageMap[opt.values[vi]]
                            });
                        }
                    }
                }
            }

            // Store per-variant prices for later mapping
            window.importifyCJVariantPrices = [];
            for(var si = 0; si < cjJsonData.stanProducts.length; si++)
            {
                var sp = cjJsonData.stanProducts[si];
                if(sp.variantKey && sp.sellPrice)
                {
                    window.importifyCJVariantPrices.push({
                        title: sp.variantKey.replace(/\s*\/\s*/g, ' / '),
                        price: sp.sellPrice
                    });
                }
            }
        }

        if(options.length > 0)
        {
            this.optionsAndImages = {options : options, map : map};
            return true;
        }

        // Fallback: DOM-based extraction (new layout)
        if($("#cjProductInfoRightContainer").length > 0 && $("#cjProductInfoRightContainer").find("div[class*='variantKey--']").length > 0)
        {
            $("#cjProductInfoRightContainer").find("div[class*='variantKey--']").each(
                function()
                {
                    var option = {
                        name: "",
                        values: []
                    };

                    if($(this).find("span[class*='tit--']").length > 0)
                    {
                        option.name = $(this).find("span[class*='tit--']").text().trim();
                    }

                    let cnt = 1;
                    $(this).find("ul li").each(
                        function()
                        {
                            if($(this).find("img").length > 0)
                            {
                                option.values.push(option.name+" "+cnt);

                                var obj = {
                                    val: option.name+" "+cnt,
                                    img: $(this).find("img").attr("src")
                                };

                                map.push(obj);
                            }
                            else
                            {
                                option.values.push($(this).text().trim());
                            }

                            cnt+=1;
                        }
                    );

                    if(option.values.length > 0)
                    {
                        options.push(option);
                    }
                }
            );
        }

        if(options.length > 0)
        {
            this.optionsAndImages = {options : options, map : map};
            return true;
        }

        if($('ul.pd-midr-tul li.pro-tab-varient-wrap .vitem.ng-scope').length){
            $('ul.pd-midr-tul li.pro-tab-varient-wrap .vitem.ng-scope').each((key, elem) => {
                let option = {
                    name : $(elem).find('.name').text(),
                    values : []
                };
                if($(elem).find('.items span.ng-scope').length){

                    $(elem).find('.items span.ng-scope').each((optValKey, optValue)=>{
                        if($(optValue).find('img').length){
                            option.values.push($(optValue).find('img').attr('title'));
                            if(option.name.toLowerCase().indexOf("color") > -1)
                            {
                                if($(optValue).find('img').attr('src').indexOf("cjdropshipping.com/nodeApi/proxy") > -1)
                                {
                                    var img = $(optValue).find('img').attr('src').split("url=");
                                    img = img[1];
                                    var value = $(optValue).find('img').attr('title');
                                    var obj = {
                                        val: value,
                                        img: img
                                    }
                                }
                                else
                                {
                                    var img = $(optValue).find('img').attr('src').split("?");
                                    img = img[0];
                                    var value = $(optValue).find('img').attr('title');
                                    var obj = {
                                        val: value,
                                        img: img
                                    }
                                }
                                
                                map.push(obj);
                            }
                        }else{
                            option.values.push($(optValue).text())

                        }

                    })
                }
                options.push(option)

            })
        }
        this.optionsAndImages = {options : options, map : map};
    }

    gui() {
        this.appendData();
        this.product = getVariants(this.optionsAndImages.options, this.price, this.price, this.product);

        // Map per-variant prices from JSON (stanProducts)
        if(window.importifyCJVariantPrices && window.importifyCJVariantPrices.length > 0 && this.product && this.product.product && this.product.product.variants)
        {
            for(var vi = 0; vi < this.product.product.variants.length; vi++)
            {
                for(var pi = 0; pi < window.importifyCJVariantPrices.length; pi++)
                {
                    if(this.product.product.variants[vi].title === window.importifyCJVariantPrices[pi].title)
                    {
                        this.product.product.variants[vi].price = window.importifyCJVariantPrices[pi].price;
                        break;
                    }
                }
            }
        }

        this.createVariantsHtml();
        this.showSku();
        this.showVariants();
        this.storageGet();
        this.importProduct();
        importifyCheckProductOverride();
    }

    getCDJVideoList()
    {
        var tmp_video_content_html = "";
        localStorage.setItem("video_default_description", $("#shadow #description").val());

        // Primary: extract videos from JSON data
        try {
            if(typeof(window.productDetailData) !== "undefined" && window.productDetailData && window.productDetailData.videos && window.productDetailData.videos.length > 0)
            {
                for(var vi = 0; vi < window.productDetailData.videos.length; vi++)
                {
                    var videoUrl = window.productDetailData.videos[vi];
                    if(videoUrl)
                    {
                        var tmp_video_image = "";
                        // Try to get poster from first image
                        if(window.productDetailData.images && window.productDetailData.images.length > 0)
                        {
                            tmp_video_image = window.productDetailData.images[0];
                        }

                        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+videoUrl+'" data-video-width="100%" data-video-height=""><br><input type="checkbox" ></label></div>';
                    }
                }
            }
        } catch(e) {}

        if(tmp_video_content_html.length > 0)
        {
            $("#shadow #videos").html(tmp_video_content_html);
            setVideoClick();
            return true;
        }

        // Fallback: DOM-based video extraction
        if($("#cjProductInfoRightContainer").length > 0 && $("div[class*='imagesSlide--']").find("div[class*='bigContainer--']").find("video").length > 0)
        {
            let video_element = $("div[class*='imagesSlide--']").find("div[class*='bigContainer--']").find("video");
            var tmp_image_link = $(video_element).attr("poster");

            var tmp_video_image = tmp_image_link;
            var tmp_video_link = $(video_element).attr("src");
            var tmp_video_width = "100%";
            var tmp_video_height = "";

            tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
        }

        if(tmp_video_content_html.length > 0)
        {
            $("#shadow #videos").html(tmp_video_content_html);
            setVideoClick();

            return true;
        }


        if($("#topNav .video-swiper").length > 0)
        {
            $("#topNav .video-swiper").each(
                function()
                {

                        var tmp_image_link = $(this).find("img").last().attr("src");
                        var tmp_video_id = tmp_image_link.split("?");

                        var tmp_video_image = tmp_image_link.replace("w_62", "w_150").replace("h_62","w_150");
                        var tmp_video_link = tmp_video_id[0];
                        var tmp_video_width = "100%";
                        var tmp_video_height = "";

                        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                }
            );
        }
        else if($(".video_box").length > 0)
        {
            $(".video_box").each(
                function()
                {
                    var tmp_image_link = $(this).find(".prism-cover").css("background-image").replace("url(\"","").replace("\")","");

                    var tmp_video_image = tmp_image_link;
                    var tmp_video_link = $(this).find("video").attr("src");
                    var tmp_video_width = "100%";
                    var tmp_video_height = "";

                    tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';

                }
            );
        }


        if(tmp_video_content_html.length > 0)
        {
            $("#shadow #videos").html(tmp_video_content_html);
            setVideoClick();
        }
    }
    

    getCJDStandardDescripton()
    {
        let tmp_desc = "";
        if($("#cjProductInfoRightContainer").length > 0)
        {
            tmp_desc =  $("#description-description").clone();
            $(tmp_desc).find("img").parent().remove();
            tmp_desc = $(tmp_desc).html();
        }
        else
        {
            tmp_desc = $('#pd-description').html();
        }

        return tmp_desc;
    }

    getCJDFullDescription()
    {
        let tmp_desc = "";
        if($("#cjProductInfoRightContainer").length > 0)
        {
            tmp_desc =  $("#description-description").clone();
            tmp_desc = $(tmp_desc).html();
        }
        else
        {
            tmp_desc = $('#pd-description').html();
        }

        return tmp_desc;
    }
}

function ImportifygetCJDStandardDescripton()
    {
        let tmp_desc = "";
        if($("#cjProductInfoRightContainer").length > 0)
        {
            tmp_desc = $("#description-description").clone();
            if($(tmp_desc).find("div[class*='descriptionContainer--']").length > 0)
            {
                tmp_desc = $(tmp_desc).find("div[class*='descriptionContainer--']").clone();
            }

            tmp_desc.find("img").each(
                function()
                {
                    $(this).parent().remove();
                }
            );  
        }
        else
        {
            tmp_desc = $('#pd-description').html();
        }

        return tmp_desc;
    }

function ImportifygetCJDFullDescription()
    {
        let tmp_desc = "";
        if($("#cjProductInfoRightContainer").length > 0)
        {
            tmp_desc = $("#description-description").clone();
            
            if($(tmp_desc).find("div[class*='descriptionContainer--']").length > 0)
            {
                tmp_desc = $(tmp_desc).find("div[class*='descriptionContainer--']").clone();
            }
            tmp_desc = $(tmp_desc).html();
        }
        else
        {
            tmp_desc = $('#pd-description').html();
        }

        return tmp_desc;
    }

if(window.location.href.indexOf('jdropshipping.com/product-detail')>-1 || window.location.href.indexOf('jdropshipping.com/product')>-1){
    new Cjdropshipping();
}
