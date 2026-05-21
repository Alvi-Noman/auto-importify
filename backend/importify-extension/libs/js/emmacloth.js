class emmacloth extends Site 
{

    loadImages(image_list = []) {
        let images = [];

        if(image_list.length > 0)
        {
            $.each(image_list,
                function(index, value)
                {
                    images.push({
                        src: value.replace("http:","https:")
                    });
                }
            );

            if(images.length > 0)
            {
                return images;
            }
        }

        if($('.otheImg_li img').length){
            $('.otheImg_li img').each(function () {
                if($(this).attr('imgb')){
                    images.push({
                        src: 'https:'+$(this).attr('imgb').trim()
                    })
                }
            })
        }

        if(images.length < 1)
        {
            // Images new version
            if($(".product-single .product-single__photos").length > 0)
            {
                $(".product-single .product-single__photos .product-single__image-wrapper").each(
                    function()
                    {
                         images.push({
                            src: 'https:'+$(this).find("img.product-single__image").attr('data-zoom')
                        })
                    }
                );
            }
        }
        return images;
    }
    setProductData()
    {
        var _data = importifyExtractProductData();

        // SKU
        this.sku = _data.sku || '';
        if(!this.sku && $('#productCodeSpan').length > 0)
        {
            this.sku = $('#productCodeSpan').text().trim();
        }
        if(!this.sku && $('.product-single form[id*="product_form_"]').length > 0)
        {
            this.sku = $('.product-single form[id*="product_form_"]').attr("id").replace("product_form_","");
        }

        // Title
        this.title = _data.title || '';
        if(!this.title && $('.good_descright h1').length > 0)
        {
            this.title = $('.good_descright h1').text().trim();
        }
        if(!this.title && $('h1[itemprop="name"]').length > 0)
        {
            this.title = $('h1[itemprop="name"]').text().trim();
        }

        // Images
        this.images = _data.images.length ? _data.images : this.loadImages();

        // Price
        this.price = _data.price || '';
        if(!this.price && $('#member_price_u').length > 0)
        {
            this.price = $('#member_price_u').attr('price').replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        }
        if(!this.price && $("span#ProductPrice").length > 0)
        {
            this.price = $("span#ProductPrice").attr('content').replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        }

        this.vendor = _data.vendor || '';

        // Description: DOM selectors first (richer HTML), then universal extractor fallback
        var desc = '';
        if($("div[class*='style_features']").length > 0)
        {
            if($("div[class*='style_features']").find(".fun-pc-std-collapse-content").length > 0)
            {
                desc = $("div[class*='style_features']").find(".fun-pc-std-collapse-content").html();
            }
        }
        if(!desc && $('.ItemSpecificationCenter.goods_description_center').length > 0)
        {
            desc = $('.ItemSpecificationCenter.goods_description_center').html();
        }
        if(!desc && $('div[itemprop="description"]').length > 0)
        {
            desc = $('div[itemprop="description"]').html();
        }
        if(!desc) desc = _data.description || '';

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

        this.description = desc;
        super.setProductData();
    }

    getOptionsAndImages(){

        let map = [];
        let options = [];

        if($("div[class*='style_mainAttrTitle'").length > 0)
        {
            if($("div[class*='style_mainAttrTitle'").length > 0)
            {
                var option = {
                    name : $("div[class*='style_mainAttrTitle'").find("span").first().text().trim().replace(":",""),
                    values : []
                };

                $("div[class*='style_mainAttrTitle'").next().find(".fun-pc-std-checkbox-wrapper").each(
                    function()
                    {
                        if(typeof($(this).attr('title')) !== "undefined" && $(this).attr('title').length > 0)
                        {
                            option.values.push($(this).attr('title'));
                        }
                    }
                );

                if(option.values.length > 0)
                {
                    options.push(option);
                }
            }

            if($("div[class*='style_attrTitle'").length > 0)
            {
                var option = {
                    name : $("div[class*='style_attrTitle'").find("span[class*='style_label']").text().trim().replace(":",""),
                    values : []
                };

                $("div[class*='style_attrs'").find(".fun-pc-std-checkbox-wrapper").each(
                    function()
                    {
                        if($(this).text().length > 0)
                        {
                            option.values.push($(this).text().trim());
                        }
                    }
                );

                if(option.values.length > 0)
                {
                    options.push(option);
                }
            }

            this.optionsAndImages = {options : options, map : map};
            return false;
        }

        if($(".product-single div[itemprop='offers']").length > 0)
        {
            $(".product-single div[itemprop='offers'] .selector-wrapper").each(
                function()
                {
                    var option = {
                        name : $(this).find("label").text().trim(),
                        values : []
                    };

                    $(this).find("select.single-option-selector option").each(
                        function()
                        {
                            option.values.push($(this).val());
                        }
                    );

                    options.push(option);
                }
            );

            this.optionsAndImages = {options : options, map : map};
        }

        if($('#_related_goods em:contains(Color)').length){
            var option = {
                name : 'Color',
                values : []
            };
            $('#_related_goods span').each((key, elem) => {
                option.values.push($(elem).find('img').attr('alt'));
                let obj = {
                    val : $(elem).find('img').attr('alt'),
                    img : 'https:'+$(elem).find('img').attr('src').trim()
                };
                map.push(obj);
            })
            options.push(option);
        }
        if($('.good_size').length){
            var option = {
                name : 'Size',
                values : []
            };
            $('.good_size .good_size_cell').each((key, elem) => {
                option.values.push($(elem).attr('value-caption'));
            })
            options.push(option);
        }

        if(this.emmaclothData && this.emmaclothData.length > 0)
        {
            map = this.emmaclothData;
        }
        
        this.optionsAndImages = {options : options, map : map};
    }

    getProductJson()
    {
        var output = false;
        $("head script").each(
            function()
            {
                if($(this).text().indexOf('"@type": "Product"') > 0)
                {
                    try{
                        output = JSON.parse($(this).text().trim());
                    }
                    catch(error)
                    {
                        // parse error handled silently
                    }
                }
            }
        );

        return output;
    }
}

if(href.includes('emmacloth.com')) {
    if(window.location.href.indexOf("product/") || $("html").text().indexOf('@type": "Product"') > -1)
    {
        $(document).ready(function() {
            new emmacloth();

            var emmacloth_state_element = $('head')[0];
            var emmacloth_config = {childList: true, subtree: true, attributes: true};
            var emmacloth_callback = function(mutationsList, observer)
            {
                if(mutationsList.length > 100)
                {
                    if($("#addBtnCon").length < 1)
                    {
                        if($(".importify-menu-wrapper").length > 0)
                        {
                            $(".importify-menu-wrapper").remove();
                        }
                        setTimeout(function(){importifyCreateAddButton();}, 1500);
                    }
                    else if($("#addBtnCon").length > 0)
                    {
                        if($(".importify-menu-wrapper").length > 0)
                        {
                            $(".importify-menu-wrapper").remove();
                        }
                        $("#addBtnCon").remove();
                        importifyCreateAddButton();
                    }
                }
            }

            var emmacloth_observer = new MutationObserver(emmacloth_callback);
            emmacloth_observer.observe(emmacloth_state_element, emmacloth_config);
        });
    }
}