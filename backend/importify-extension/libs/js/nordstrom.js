class nordstrom extends Site {

    loadImages() {
        let images = [];

        $("script").each(
            function()
            {
                if($(this).text().indexOf("window.__INITIAL_CONFIG__ =") > -1)
                {
                    var star_pos = $(this).text().indexOf("window.__INITIAL_CONFIG__ = ")+28;
                    var json_string = $(this).text().substring(star_pos, $(this).text().trim().length);

                    var json_object = JSON.parse(json_string);

                    if(typeof(json_object) !== "undefined")
                    {
                        if(typeof(json_object.viewData) !== "undefined")
                        {
                            if(typeof(json_object.viewData.filterOptions) !== "undefined" && json_object.viewData.filterOptions.length > 0)
                            {
                                for(var i=0; i< json_object.viewData.filterOptions.length; i++)
                                {
                                    if(typeof(json_object.viewData.filters) !== "undefined" && typeof(json_object.viewData.filters[json_object.viewData.filterOptions[i]]) !== "undefined")
                                    {
                                        for(var j=0; j < json_object.viewData.filters[json_object.viewData.filterOptions[i]].allIds.length; j++)
                                        {
                                            let tmp_option_id = json_object.viewData.filters[json_object.viewData.filterOptions[i]].allIds[j];

                                            if(typeof(json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds) !== "undefined" && json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds.length > 0)
                                            {
                                                for (var k = 0; k < json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds.length; k++) 
                                                {
                                                    var tmp_image_id = json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds[k];

                                                    if(typeof(json_object.viewData.styleMedia) !== "undefined" && typeof(json_object.viewData.styleMedia.byId) !== "undefined" && typeof(json_object.viewData.styleMedia.byId[tmp_image_id]) !== "undefined" )
                                                    {
                                                        if(typeof(json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.baseUrl) !== "undefined")
                                                        {
                                                            images.push({src: json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.baseUrl});
                                                        }
                                                        else if(typeof(json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.largeDesktop) !== "undefined")
                                                        {
                                                            images.push({src: json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.largeDesktop});
                                                        }
                                                        else if(typeof(json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.smallDesktop) !== "undefined")
                                                        {
                                                            images.push({src: json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.smallDesktop});
                                                        }
                                                    }
                                                }

                                            }
                                        }
                                    }
                                }
                            }


                            if(images.length < 1 && typeof(json_object.viewData.filters) !== "undefined" )
                            {
                                $.each(json_object.viewData.filters,
                                    function(index,value)
                                    {
                                        let tmp_keys = Object.keys(value.byId);
                                        let tmp_image_keys_found = false;

                                        if(tmp_keys.length > 0)
                                        {
                                            if(typeof(value.byId[tmp_keys[0]].swatchMedia) !== "undefined")
                                            {
                                                tmp_image_keys_found = true;
                                            }
                                        }


                                        if(tmp_image_keys_found && typeof(json_object.viewData.mediaExperiences) !== "undefined" && typeof(json_object.viewData.mediaExperiences.carouselsByColor) !== "undefined")
                                        {
                                            for (var i = 0; i < tmp_keys.length; i++) 
                                            {
                                                for (var j = 0; j < json_object.viewData.mediaExperiences.carouselsByColor.length; j++) 
                                                {
                                                    if(json_object.viewData.mediaExperiences.carouselsByColor[j].colorCode == tmp_keys[i])
                                                    {
                                                        if(typeof(json_object.viewData.mediaExperiences.carouselsByColor[j].orderedShots) !== "undefined")
                                                        {
                                                            $.each(json_object.viewData.mediaExperiences.carouselsByColor[j].orderedShots,
                                                                function(index_image, value_image)
                                                                {
                                                                    if(typeof(value_image.url) !== "undefined")
                                                                    {
                                                                        images.push({src: value_image.url});
                                                                    }
                                                                }
                                                            );
                                                        }
                                                    }    
                                                }
                                            }
                                        }
                                    }
                                );
                            }
                        }
                    }

                    return false;
                }
            }
        );

        if(images.length > 0)
        {
            return images;
        }

        if($('#carousel-container-media-carousel-wrapper:first  ul li  img').length){
            $('#carousel-container-media-carousel-wrapper:first  ul li img').each(function () {
                images.push({
                    src: $(this).attr('src').replace('&w=60&h=90', '&w=780&h=1196')
                })
            })
        }else if($('#product-page-thumbnail-gallery li img').length){
            $('#product-page-thumbnail-gallery li img').each(function () {
                images.push({
                    src: $(this).attr('src').replace('&w=60&h=90', '&w=780&h=1196')
                })
            })
        }

        return images;
    }

    setProductData() {
        var _data = importifyExtractProductData();
        this.getProductInitialData();
        var price = 0;

        // Primary: extract price from JSON viewData.price.style
        if(this.product_initial_data !== false)
        {
            try {
                var priceData = this.product_initial_data.viewData.price;
                if(typeof(priceData) !== "undefined" && priceData)
                {
                    // Sale/style price
                    if(typeof(priceData.style) !== "undefined" && priceData.style)
                    {
                        if(typeof(priceData.style.totalPriceRange) !== "undefined" && priceData.style.totalPriceRange && typeof(priceData.style.totalPriceRange.min) !== "undefined")
                        {
                            var minPrice = priceData.style.totalPriceRange.min;
                            price = (minPrice.units || 0) + ((minPrice.nanos || 0) / 1000000000);
                        }
                    }
                    // Regular price fallback
                    if(!price && typeof(priceData.regular) !== "undefined" && priceData.regular)
                    {
                        if(typeof(priceData.regular.priceRange) !== "undefined" && priceData.regular.priceRange && typeof(priceData.regular.priceRange.min) !== "undefined")
                        {
                            var minPrice = priceData.regular.priceRange.min;
                            price = (minPrice.units || 0) + ((minPrice.nanos || 0) / 1000000000);
                        }
                    }
                }
            } catch(e) {}
        }

        // DOM fallback for price
        if(!price)
        {
            var domPrice = $($('span:contains("Price")').closest('span').find('span')[3]).text().replace(/[!"#£CDN$USABCDEFGHIJKLMNOPQRSTUVWXYZ+%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            if(!domPrice.length){
                domPrice = $($('span:contains("Price")').closest('span').find('span')[1]).text().replace(/[!"#£CDN$USABCDEFGHIJKLMNOPQRSTUVWXYZ+%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            }
            if(!domPrice.length && $("#product-page-product-title-lockup").next().find('span:contains("Price")').length > 0)
            {
                let price_element = $("#product-page-product-title-lockup").next().find('span:contains("Price")');
                if($(price_element).prev().length > 0) {
                    domPrice = $(price_element).prev().text().trim();
                } else {
                    domPrice = $(price_element).text().replace("Current Price","").trim();
                }
                domPrice = importifyReplaceCurrency(domPrice);
            }
            if(domPrice) price = importifyToFloat(domPrice);
        }

        if(this.product_initial_data !== false)
        {
            this.title = this.product_initial_data.viewData.productName || _data.title;
        }
        else
        {
            this.title = $('h1[itemprop="name"]').text().trim() || _data.title;
        }

        // Description: DOM primary (has Details & care + Size info sections)
        let description_html = $('div:contains("Details & Care"):last');
        if(description_html.length < 1)
        {
            description_html = $('div:contains("Details & care"):last');
        }
        if(description_html.length > 0)
        {
            description_html = $(description_html).parent().clone();
            $(description_html).find("button").remove();
            // Remove Shipping & Returns section
            $(description_html).find('h2, h3, h4, span, div').each(function() {
                var txt = $(this).text().trim().toLowerCase();
                if(txt === 'shipping & returns' || txt === 'shipping & return' || txt === 'shipping and returns') {
                    // Remove the closest ancestor section that wraps this heading
                    var section = $(this).closest('section, [data-testid]');
                    if(section.length) { section.remove(); }
                    else { $(this).parent().remove(); }
                }
            });
            this.description = $(description_html).html();
        }

        // JSON fallback for description (only if DOM found nothing)
        if(!this.description && this.product_initial_data !== false)
        {
            var jsonDesc = this.product_initial_data.viewData.description;
            if(typeof(jsonDesc) === "string" && jsonDesc.length > 0 && jsonDesc !== "null") {
                this.description = jsonDesc;
            }
        }
        if(!this.description) this.description = _data.description || "";
        
        this.images = this.loadImages();
        this.price = price;

        if(this.product_initial_data !== false)
        {
            if(typeof(this.product_initial_data.viewData) !== "undefined" && typeof(this.product_initial_data.viewData.brand) !== "undefined")
            {
                this.vendor = this.product_initial_data.viewData.brand.brandName;

                if(this.vendor.indexOf("</") > -1)
                {
                    this.vendor = this.vendor.replace(/(<([^>]+)>)/gi, "");
                }
            }

            if(typeof(this.product_initial_data.viewData.id) !== "undefined")
            {
                this.sku = this.product_initial_data.viewData.id;
            }
        }
        else
        {
            if($("section.wii70 h2").length > 0)
            {
                this.vendor = $("section.wii70 h2").text().trim();
            }
        }

        if(!this.price) this.price = _data.price || 0;
        if(!this.images || !this.images.length) this.images = _data.images.length ? _data.images : [];
        if(!this.sku) this.sku = _data.sku || '';
        if(!this.vendor) this.vendor = _data.vendor || '';

        super.setProductData();
    }

    getOptionsAndImages(){
        $($('div[aria-label="dropdown"]')[0]).trigger("click")
        let map = [];
        let options = [];
        var exists = false


        $("script").each(
            function()
            {
                if($(this).text().indexOf("window.__INITIAL_CONFIG__ =") > -1)
                {
                    var star_pos = $(this).text().indexOf("window.__INITIAL_CONFIG__ = ")+28;
                    var json_string = $(this).text().substring(star_pos, $(this).text().trim().length);

                    var json_object = JSON.parse(json_string);

                    if(typeof(json_object) !== "undefined")
                    {
                        if(typeof(json_object.viewData) !== "undefined")
                        {
                            if(typeof(json_object.viewData.filterOptions) !== "undefined" && json_object.viewData.filterOptions.length > 0)
                            {
                                for(var i=0; i< json_object.viewData.filterOptions.length; i++)
                                {
                                    let option = {
                                        name : json_object.viewData.filterOptions[i],
                                        values : []
                                    };

                                    if(typeof(json_object.viewData.filters) !== "undefined" && typeof(json_object.viewData.filters[json_object.viewData.filterOptions[i]]) !== "undefined")
                                    {
                                        for(var j=0; j < json_object.viewData.filters[json_object.viewData.filterOptions[i]].allIds.length; j++)
                                        {
                                            let tmp_option_id = json_object.viewData.filters[json_object.viewData.filterOptions[i]].allIds[j];
                                            option.values.push(json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].displayValue);

                                            if(typeof(json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds) !== "undefined" && json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds.length > 0)
                                            {
                                                var tmp_image_id = json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].styleMediaIds[0];

                                                if(typeof(json_object.viewData.styleMedia) !== "undefined" && typeof(json_object.viewData.styleMedia.byId) !== "undefined" && typeof(json_object.viewData.styleMedia.byId[tmp_image_id]) !== "undefined" )
                                                {
                                                    if(typeof(json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.baseUrl) !== "undefined")
                                                    {   
                                                        var obj = {
                                                            val: json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].displayValue,
                                                            img: json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.baseUrl
                                                        }
                                                    }
                                                    else if(typeof(json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.largeDesktop) !== "undefined")
                                                    {
                                                        var obj = {
                                                            val: json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].displayValue,
                                                            img: json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.largeDesktop
                                                        }
                                                    }
                                                    else if(typeof(json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.smallDesktop) !== "undefined")
                                                    {
                                                        var obj = {
                                                            val: json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].displayValue,
                                                            img: json_object.viewData.styleMedia.byId[tmp_image_id].imageMediaUri.smallDesktop
                                                        }
                                                    }
                                                    map.push(obj);
                                                }


                                            }
                                            else if(typeof(json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].swatchMedia) !== "undefined")
                                            {
                                                let color_image = json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].swatchMedia.desktop;

                                                if(color_image.indexOf("?") > -1)
                                                {
                                                    let tmp_image_split = color_image.split("?");
                                                    color_image = tmp_image_split[0];
                                                }


                                                if(typeof(json_object.viewData.mediaExperiences) !== "undefined" && typeof(json_object.viewData.mediaExperiences.carouselsByColor) !== "undefined" && json_object.viewData.mediaExperiences.carouselsByColor.length > 0)
                                                {
                                                    $.each(json_object.viewData.mediaExperiences.carouselsByColor,
                                                        function(index_color,value_color)
                                                        {
                                                            if(value_color.colorCode == json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].code)
                                                            {
                                                                color_image = value_color.orderedShots[0].url;
                                                                return false;
                                                            }
                                                        }
                                                    );
                                                }

                                                let map_obj = {
                                                    val: json_object.viewData.filters[json_object.viewData.filterOptions[i]].byId[tmp_option_id].displayValue,
                                                    img: color_image
                                                }

                                                map.push(map_obj);
                                            }
                                        }
                                    }

                                    if(option.values.length > 0)
                                    {
                                        options.push(option);
                                    }
                                }
                            }
                        }
                    }

                    return false;
                }
            }
        );

        if(options.length > 0)
        {
            this.optionsAndImages = {options : options, map : map};
            return;
        }          

        if($('ul[role="listbox"] li').length){

            $('ul[role="listbox"]').each((key, elem) => {
                let option = {
                    name : '',
                    values : []
                };
                $(elem).find('li').each((optKey, optVal) => {
                    option.values.push($(optVal).find('div>div span:first').text())
                    if($(optVal).find('img').length) {
                        var obj = {
                            val: $(optVal).find('div>div span:first').text(),
                            img: $(optVal).find('img').attr('src').replace('&w=60&h=90', '&w=780&h=1196')
                        };
                        // map.push(obj);
                        option.name = "Color";
                    }else{
                        if(options.length == 2){
                            option.name = "Width" ;
                        }else{
                            option.name = "Size" ;

                        }
                    }
                })
                if(!exists){
                    options.push(option);
                }
                if(option.name == "Size"){
                    exists = true
                }

            })
        }

        if(options.length ==3){
            options[1].name = 'Width'
        }
        $($('div[aria-label="dropdown"]')[1]).trigger("click")
        setTimeout( ()=> {
            if($('ul[role="listbox"] li').length){

                $('ul[role="listbox"]').each((key, elem) => {
                    let option = {
                        name : '',
                        values : []
                    };
                    $(elem).find('li').each((optKey, optVal) => {
                        option.values.push($(optVal).find('div>div span:first').text())
                        if($(optVal).find('img').length) {
                            var obj = {
                                val: $(optVal).find('div>div span:first').text(),
                                img: $(optVal).find('img').attr('src').replace('&w=60&h=90', '&w=780&h=1196')
                            };
                            // map.push(obj);
                            option.name = "Color";
                        }else{
                            if(options.length == 2){
                                option.name = "Width" ;
                            }else{
                                option.name = "Size" ;

                            }
                        }
                    })
                    if(!exists){
                        options.push(option);
                    }
                    if(option.name == "Size"){
                        exists = true
                    }
                })
            }
        },1500)

        this.optionsAndImages = {options : options, map : map};
    }

    getProductInitialData()
    {
        var product_json_data = false;

        // Search ALL script tags (head + body) for __INITIAL_CONFIG__
        $("script").each(
        function()
        {
            if($(this).text().indexOf("window.__INITIAL_CONFIG__ =") > -1)
            {
                let star_pos = $(this).text().indexOf("window.__INITIAL_CONFIG__ = ")+28;
                let json_string = $(this).text().substring(star_pos, $(this).text().trim().length);

                try {
                    let json_object = JSON.parse(json_string);
                    product_json_data = json_object;
                }
                catch(error)
                {
                }

                return false;
            }
        });

        // Fallback: try __NEXT_DATA__ (some Nordstrom pages use Next.js)
        if(product_json_data === false && $("#__NEXT_DATA__").length > 0)
        {
            try {
                let nextData = JSON.parse($("#__NEXT_DATA__").text());
                if(nextData && nextData.props && nextData.props.pageProps) {
                    product_json_data = nextData.props.pageProps;
                }
            } catch(e) {}
        }

        if(product_json_data !== false)
        {
            this.product_initial_data = product_json_data;
        }
    }
}

var nordstromLastUrl = '';

if(window.location.href.indexOf('nordstrom.com/s/') > -1) {
    $(document).ready(function() {
        nordstromLastUrl = window.location.href;
        window.myObj = new nordstrom();
    });
}

setInterval(function () {
    var currentUrl = window.location.href;
    if(currentUrl.indexOf('nordstrom.com') < 0) return;

    // Detect SPA navigation to a new product page
    if(currentUrl.indexOf('nordstrom.com/s/') > -1 && currentUrl !== nordstromLastUrl) {
        nordstromLastUrl = currentUrl;
        // Remove old button and GUI for clean re-init
        $('#addBtnCon').remove();
        $('.importify-add-button-page').remove();
        $('#shadow').remove();
        window.myObj = new nordstrom();
        return;
    }

    // Re-add button if it was removed (e.g. by page DOM update)
    if(!$('#shadow').length && !$('#addBtnCon').length && !$('.importify-add-button-page').length && currentUrl.indexOf('nordstrom.com/s/') > -1) {
        if($.isEmptyObject(window.myObj)) {
            nordstromLastUrl = currentUrl;
            window.myObj = new nordstrom();
        } else {
            addBtn();
        }
    }
}, 2000);

