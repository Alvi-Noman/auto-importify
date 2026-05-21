var importify_temu_started = false;
var temuObject;
class Temu extends Site {

    loadImages(product_data)
    {
        let images = [];

        if(typeof(product_data) !== "undefined" && typeof(product_data.store) !== "undefined" && typeof(product_data.store.preloadFirstImgList) !== "undefined" && product_data.store.preloadFirstImgList.length > 0)
        {
            $.each(product_data.store.preloadFirstImgList,
                function(key, value)
                {
                    if(typeof(value.url) !== "undefined")
                    {
                        images.push({
                            src: value.url
                        });
                    }
                    else if(typeof(value) == "string")
                    {
                        images.push({
                            src: value
                        });
                    }
                }
            );
        }

        if(typeof(product_data) !== "undefined" && typeof(product_data.goods) !== "undefined" && typeof(product_data.goods.gallery) !== "undefined" && product_data.goods.gallery.length > 0)
        {
            $.each(product_data.goods.gallery,
                function(key, value)
                {
                    if(typeof(value.url) !== "undefined")
                    {
                        images.push({
                            src: value.url
                        });
                    }
                    else if(typeof(value) == "string")
                    {
                        images.push({
                            src: value
                        });
                    }
                }
            );
        }

        if(images.length > 0)
        {
            return images;
        }

        if($('#leftContent div[class*="thumbInner-"] div img').length){
            $('#leftContent div[class*="thumbInner-"] div img').each(function () {
                var img  = $(this).attr('src');
                if(typeof(img) !== "undefined")
                {
                    images.push({
                        src: img.split('?')[0]
                    });
                }

            })
        }


        if(images.length < 1 && $('#leftContent div[aria-label="Goods image"]').length > 0)
        {
            $('#leftContent div[aria-label="Goods image"]').find("img").each(
                function () {
                    var img  = $(this).attr('src');
                    if(typeof(img) !== "undefined")
                    {
                        images.push({
                            src: img.split('?')[0]
                        });
                    }
                }
            );
        }

        // New layout (2025+): extract product images from #leftContent by URL pattern
        if(images.length < 1 && $('#leftContent').length > 0)
        {
            let seen = {};
            $('#leftContent img').each(function () {
                var src = $(this).attr('src');
                if(src && (src.indexOf('kwcdn.com/product/fancy') > -1 || src.indexOf('kwcdn.com/product/fancyalgo') > -1))
                {
                    var clean = src.split('?')[0];
                    if(!seen[clean])
                    {
                        seen[clean] = true;
                        images.push({ src: clean });
                    }
                }
            });
        }

        return images;
    }

    setProductData(product_data=null)
    {


        var price = this.getTemuPrice();

        if(product_data !== null)
        {
            if(typeof(product_data.goods) !== "undefined" && typeof(product_data.goods.min_on_sale_price_str) !== "undefined")
            {
                price = product_data.goods.min_on_sale_price_str;
            }
        }

        if(price == 0 && $('span[data-type="price"]').length > 0)
        {
            price = $('span[data-type="price"]').first().text();
        }

        // New layout (2025+): extract price from #rightContent currency text
        if(price == 0 && $('#rightContent').length > 0)
        {
            var priceFound = false;
            $('#rightContent span').each(function() {
                if(priceFound) return;
                var t = $(this).text().trim();
                if(t.length > 0 && t.length < 20 && t.match(/[฿$€£¥₹₩₪₫₱₲₴₸₺₼₽]\s*[\d,.]+|[\d,.]+\s*[฿$€£¥₹₩₪₫₱₲₴₸₺₼₽]/))
                {
                    // Only take leaf spans (no child spans)
                    if($(this).find('span').length === 0)
                    {
                        price = t;
                        priceFound = true;
                    }
                }
            });
        }



        if(typeof(price) == "string")
        {
            price = importifyReplaceCurrency(price);
            price = importifyToFloat(price);
        }



        if(product_data !== null)
        {
            if(typeof(product_data.store) !== "undefined" && typeof(product_data.store.goods) !== "undefined")
            {
                this.title = product_data.store.goods.goodsName;
            }
            else if(typeof(product_data.goods) !== "undefined")
            {
                this.title = product_data.goods.goods_name;
            }
        }

        // DOM fallback for title — always try if title is still empty
        if(!this.title || this.title.length < 1)
        {
            if($("h1").length > 0)
            {
                this.title = $("h1").text().trim();
            }
            else if($('meta[property="og:title"]').length > 0)
            {
                this.title = $('meta[property="og:title"]').attr('content').trim();
            }
        }

        // Vendor extraction
        if(product_data !== null)
        {
            try {
                if(typeof(product_data.store) !== "undefined" && typeof(product_data.store.storeInfo) !== "undefined" && product_data.store.storeInfo.storeName) {
                    this.vendor = product_data.store.storeInfo.storeName;
                } else if(typeof(product_data.store) !== "undefined" && typeof(product_data.store.goods) !== "undefined" && product_data.store.goods.mallName) {
                    this.vendor = product_data.store.goods.mallName;
                } else if(typeof(product_data.goods) !== "undefined" && product_data.goods.mall_name) {
                    this.vendor = product_data.goods.mall_name;
                }
            } catch(e) {}
        }
        if(!this.vendor) {
            this.vendor = $('meta[property="og:site_name"]').attr('content') || '';
        }

        this.images = this.loadImages(product_data);
        this.price = price;
        if($('.wrap-B_OB3 .more-3xcJK').length){
            $('.wrap-B_OB3 .more-3xcJK')[0].click()
        }
        var desc = this.getTemuDescription(product_data);
        let desc_content = false;
        var html = '';

        let sku_found = false;
        let sku_value = "";

        if($("head script[type='application/ld+json']").length > 0)
        {
            $("head script[type='application/ld+json']").each(
                function()
                {
                    if($(this).text().indexOf('"@type":"Product"') > -1)
                    {
                        try {
                            let json_obj = JSON.parse($(this).text());
                            sku_found = true;
                            sku_value = json_obj.inProductGroupWithID;
                        } catch(e) {
                            console.warn('Importify: Failed to parse Temu product JSON', e.message);
                        }
                    }
                }
            );
        }

        if(product_data !== null)
        {
            if(typeof(product_data.store) !== "undefined" && typeof(product_data.store.goods) !== "undefined")
            {
                sku_found = true;
                sku_value = product_data.store.goods.itemId;
            }
        }

        // SKU fallback: extract from URL (g-XXXXXXXXX pattern)
        if(!sku_found)
        {
            var urlMatch = window.location.href.match(/g-(\d+)/);
            if(urlMatch && urlMatch[1])
            {
                sku_found = true;
                sku_value = urlMatch[1];
            }
        }

        if(sku_found)
        {
            this.sku = sku_value;
        }

        if(desc == "" && $(".wrap-B_OB3").length > 0)
        {
            desc = $(".wrap-B_OB3").clone();
            desc_content = true;
        }


        if($(desc).children().length > 0 && desc_content)
        {

            if($(desc).find('.item-1YBVO').length){

                $(desc).find('.item-1YBVO').each(function () {
                    var splitText = $(this).text().split(':')
                    html+= `<b>${splitText[0].trim()}</b>:<span>${splitText[1].trim()}</span><br/>`
                })
            }
        }

        if($(desc).length < 1 && $('h2[aria-label="Description"]').length > 0)
        {
            $('h2[aria-label="Description"]').parent().find("div").each(
                function()
                {
                    if($(this).text().indexOf("See") > -1)
                    {
                        $(this).click();
                    }
                }
            );
            desc =  $('h2[aria-label="Description"]').next().clone();
            $(desc).find("div").each(
                function()
                {
                    if($(this).text() == "Copy")
                    {
                        $(this).remove();
                    }
                }
            );
        }

        // New layout (2025+): extract description from #goodsDetail
        if((desc == "" || $(desc).text().trim().length < 1) && $('#goodsDetail').length > 0)
        {
            var gdHtml = "<div><ul>";
            var gdFound = false;
            $('#goodsDetail').children().each(function() {
                var childText = $(this).text().trim();
                // Skip header row and empty divs
                if(childText.indexOf('Product details') > -1 || childText.indexOf('Store Information') > -1 || childText.length < 3) return;
                // Extract property-style items (Key: Value patterns)
                var clone = $(this).clone();
                clone.find('svg, button').remove();
                var rawText = clone.text().trim();
                if(rawText.length > 5)
                {
                    // Split on common separators
                    var items = rawText.split(/(?=[A-Z][a-z]+\s*:)/);
                    items.forEach(function(item) {
                        item = item.trim();
                        if(item.length > 2 && item.indexOf(':') > -1)
                        {
                            var parts = item.split(':');
                            var key = parts[0].trim();
                            var val = parts.slice(1).join(':').trim();
                            if(key.length > 0 && val.length > 0 && key !== 'See all details')
                            {
                                gdHtml += "<li><b>" + key + ":</b> " + val + "</li>";
                                gdFound = true;
                            }
                        }
                    });
                }
            });
            gdHtml += "</ul></div>";
            if(gdFound) desc = gdHtml;
        }

        $(desc).find("svg").remove();
        $(desc).find(".item-1YBVO").remove();
        $(desc).find(".title-2jCcF").remove();
        $(desc).find(".more-3xcJK").remove();


        // Custom description code
        if(localStorage.getItem("importify_selected_custom_description"))
        {
            localStorage.setItem("importify_default_description",$(desc).html() || desc);
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            if(custom_desc_data.id == "default_desc")
            {
                $("#shadow #default_description_check").prop("checked",true);
            }
            else if(custom_desc_data.id == "full_desc")
            {

                desc = this.getTemuDescription(product_data)+this.getTemuExtDescription();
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
            localStorage.setItem("importify_default_description",$(desc).html() || desc);
        }

        this.description = html + ($(desc).html() || desc);
        this.videoEnabled = true;
        super.setProductData();
    }

    getOptionsAndImages(product_data=null){

        let map = [];
        let options = [];

        let tmp_data_arr = window.location.href.split(".");
        let item_id = tmp_data_arr[tmp_data_arr.length-1];
        let shop_id = tmp_data_arr[tmp_data_arr.length-2];

        if(product_data != null && typeof(product_data.store) !== "undefined")
        {

            if(product_data.store.hasOwnProperty('sku'))
            {
                for(var i=0;i<product_data.store.sku.length; i++)
                {

                    if(product_data.store.sku[i].hasOwnProperty('specs')){
                        var obj = { val: '', img: '' };
                        if(product_data.store.sku[i].hasOwnProperty('thumbUrl')){
                            obj.img = product_data.store.sku[i].thumbUrl;
                        }
                        $.each(product_data.store.sku[i].specs, function (key, value) {
                            // console.log(value)
                            if(!options[key]){
                                options.push({name:value.specKey, values:[]})
                                options[key].values.push( value.specValue)
                                if(key == 0){
                                    obj.val = value.specValue
                                    map.push(obj);
                                }

                            }else{
                                if(options[key].name != value.specKey){
                                    options[key].name = value.specKey
                                }
                                if(!options[key].values.includes(value.specValue)){
                                    options[key].values.push( value.specValue)
                                    if(key == 0){
                                        obj.val = value.specValue
                                        map.push(obj);
                                    }

                                }

                            }
                        })
                    }
                }
                if(options.length > 0)
                {
                    this.optionsAndImages = {options : options, map : map};
                    return;
                }
            }
        }
        else if(product_data != null && typeof(product_data.sku) !== "undefined")
        {
            for(var i=0;i<product_data.sku.length; i++)
                {

                    if(product_data.sku[i].hasOwnProperty('specs'))
                    {
                        var obj = {};
                        if(product_data.sku[i].hasOwnProperty('thumbUrl') || product_data.sku[i].hasOwnProperty('spec_show_image_url') || product_data.sku[i].hasOwnProperty('thumb_url'))
                        {
                            if(typeof(product_data.sku[i].thumbUrl) !== "undefined")
                            {
                                var img = product_data.sku[i].thumbUrl;
                            }
                            else if(typeof(product_data.sku[i].spec_show_image_url) !== "undefined")
                            {
                                var img = product_data.sku[i].spec_show_image_url;
                            }
                            else if(typeof(product_data.sku[i].thumb_url) !== "undefined")
                            {
                                var img = product_data.sku[i].thumb_url;
                            }

                            obj = {
                                val : '',
                                img : img
                            };
                        }

                        $.each(product_data.sku[i].specs, function (key, value) {
                            // console.log(value)
                            if(!options[key]){
                                options.push({name:value.spec_key, values:[]})
                                options[key].values.push( value.spec_value)
                                if(key == 0){
                                    obj.val = value.spec_value
                                    map.push(obj);
                                }

                            }else{
                                if(options[key].name != value.spec_key){
                                    options[key].name = value.spec_key
                                }
                                if(!options[key].values.includes(value.spec_value)){
                                    options[key].values.push( value.spec_value)
                                    if(key == 0){
                                        obj.val = value.spec_value
                                        map.push(obj);
                                    }

                                }

                            }
                        })
                    }
                }
                if(options.length > 0)
                {
                    this.optionsAndImages = {options : options, map : map};
                    return;
                }
        }

        // New layout (2025+): extract variants from DOM using aria-label pattern
        if(options.length < 1 && $('#rightContent').length > 0)
        {
            var skipLabels = ['share', 'Previous slide', 'Next slide', 'Qty', 'selected'];
            var optionGroups = {};

            // Find variant option containers — they are div[aria-label] with product images inside
            $('#rightContent div[aria-label]').each(function() {
                var label = $(this).attr('aria-label');
                if(!label || label.length < 1 || label.length > 80) return;
                // Skip non-variant elements
                for(var s = 0; s < skipLabels.length; s++) {
                    if(label.toLowerCase().indexOf(skipLabels[s].toLowerCase()) > -1) return;
                }
                // Must have a product image or be within a variant section
                var img = $(this).find('img[src*="kwcdn.com"]');
                var varText = $(this).text().trim();
                if(img.length > 0 || (varText.length > 0 && varText.length < 60))
                {
                    // Find the option group label (sibling or parent text like "Color", "Size")
                    var groupName = 'Color'; // default
                    var parent = $(this).parent().parent();
                    parent.children().each(function() {
                        var t = $(this).text().trim();
                        if(t === 'Color' || t === 'Size' || t === 'Style' || t === 'Type' || t === 'Material') {
                            groupName = t;
                        }
                    });

                    if(!optionGroups[groupName]) optionGroups[groupName] = [];

                    var imgSrc = '';
                    if(img.length > 0) {
                        imgSrc = img.first().attr('src').split('?')[0];
                    }

                    // Only add if not duplicate
                    var exists = false;
                    for(var e = 0; e < optionGroups[groupName].length; e++) {
                        if(optionGroups[groupName][e].val === label) { exists = true; break; }
                    }
                    if(!exists) {
                        optionGroups[groupName].push({ val: label, img: imgSrc });
                    }
                }
            });

            // Convert to options + map format
            Object.keys(optionGroups).forEach(function(groupName) {
                var values = [];
                optionGroups[groupName].forEach(function(item) {
                    values.push(item.val);
                    if(item.img) {
                        map.push({ val: item.val, img: item.img });
                    }
                });
                if(values.length > 0) {
                    options.push({ name: groupName, values: values });
                }
            });
        }

        this.optionsAndImages = {options : options, map : map};
    }

    parseTemuRawData()
    {
        let json_obj = null;
        $("body script").each(
            function()
            {
                if($(this).text().indexOf("window.rawData") > -1)
                {
                    let string_start = $(this).text().indexOf("window.rawData")+15;
                    let string_end = $(this).text().indexOf(";document.dispatchEvent");
                    let json_string = $(this).text().substring(string_start, string_end);
                    try { json_obj = JSON.parse(json_string); } catch(e) { }
                    return false;
                }
            }
        );
        return json_obj;
    }

    getTemuPrice()
    {
        let temu_price = 0;
        let json_obj = this.parseTemuRawData();

        if(json_obj && typeof(json_obj.store) !== "undefined" && typeof(json_obj.store.goods) !== "undefined" && typeof(json_obj.store.goods.minOnSalePriceStr) !== "undefined")
        {
            temu_price = json_obj.store.goods.minOnSalePriceStr;
        }

        return temu_price;
    }

    getTemuDescription(product_data = null)
    {
        let desc_found = false;
        let desc_html = "";

        if(product_data !== null && typeof(product_data.description) !== "undefined")
        {
            desc_found = true;
            desc_html = "<div><ul>";

            for (var i = 0; i < product_data.description.items.length; i++)
            {
                desc_html += "<li>"+product_data.description.items[i].values+"</li>";
            }


            if(typeof(product_data.goods) !== "undefined" && typeof(product_data.goods.goods_property) !== "undefined")
            {
                for (var i = 0; i < product_data.goods.goods_property.length; i++)
                {
                    if(typeof(product_data.goods.goods_property[i].values) !== "undefined" && product_data.goods.goods_property[i].values.length > 0)
                    {
                        desc_html += "<li><b>"+product_data.goods.goods_property[i].key+":</b> "+product_data.goods.goods_property[i].values.join(",")+"</li>";
                    }
                }
            }

            desc_html += "</ul></div>";
            return desc_html;
        }

        if(product_data !== null && typeof(product_data.goods) !== "undefined" && typeof(product_data.goods.goods_property) !== "undefined")
        {
            desc_found = true;
            desc_html = "<div><ul>";

            for (var i = 0; i < product_data.goods.goods_property.length; i++)
            {
               desc_html += "<li><b>"+product_data.goods.goods_property[i].key+":</b> ";

               if(typeof(product_data.goods.goods_property[i].values) !== "undefined" && product_data.goods.goods_property[i].values.length > 0)
                {
                    desc_html += product_data.goods.goods_property[i].values.join(",");
                }
                desc_html += "</li>";

            }

            desc_html += "</ul></div>";
            return desc_html;
        }


        let json_obj = this.parseTemuRawData();

        if(json_obj && typeof(json_obj.store) !== "undefined" && typeof(json_obj.store.description) !== "undefined" && typeof(json_obj.store.description.items) !== "undefined" && json_obj.store.description.items.length > 0)
        {
            desc_found = true;
            desc_html = "<div><ul>";

            for (var i = 0; i < json_obj.store.description.items.length; i++)
            {
                desc_html += "<li>"+json_obj.store.description.items[i].values+"</li>";
            }

            if(typeof(json_obj.store.goods) !== "undefined" && typeof(json_obj.store.goods.goodsProperty) !== "undefined")
            {
                for (var i = 0; i < json_obj.store.goods.goodsProperty.length; i++)
                {
                   desc_html += "<li><b>"+json_obj.store.goods.goodsProperty[i].key+":</b> ";

                   if(typeof(json_obj.store.goods.goodsProperty[i].values) !== "undefined" && json_obj.store.goods.goodsProperty[i].values.length > 0)
                    {
                        desc_html += json_obj.store.goods.goodsProperty[i].values.join(",");
                    }

                    desc_html += "</li>";
                }
            }

            desc_html += "</ul></div>";
        }
        else if(json_obj && typeof(json_obj.store) !== "undefined" && typeof(json_obj.store.goods) !== "undefined" && typeof(json_obj.store.goods.goodsProperty) !== "undefined")
        {
            desc_found = true;
            desc_html = "<div><ul>";

            for (var i = 0; i < json_obj.store.goods.goodsProperty.length; i++)
            {
               desc_html += "<li><b>"+json_obj.store.goods.goodsProperty[i].key+":</b> ";

               if(typeof(json_obj.store.goods.goodsProperty[i].values) !== "undefined" && json_obj.store.goods.goodsProperty[i].values.length > 0)
                {
                    desc_html += json_obj.store.goods.goodsProperty[i].values.join(",");
                }

                desc_html += "</li>";
            }

            desc_html += "</ul></div>";
        }

        return desc_html;

    }

    getTemuExtDescription(return_data = false)
    {
        let html_text = "";

        if($("#goodsDetail").length > 0)
        {
            let good_children_nr = $("#goodsDetail").children().length;
            let clone_html = $("#goodsDetail").children().eq(good_children_nr-2).clone();
            clone_html = $(clone_html).html();

            html_text = clone_html;
        }

        return html_text;
    }

    getTemuVideoList(product_data = null)
    {
        let tmp_video_content_html = "";
        localStorage.setItem("video_default_description", $("#shadow #description").val());

        if(product_data != null  && typeof(product_data.store) !== "undefined")
        {
            if(typeof(product_data.store.goods) !== "undefined" && typeof(product_data.store.goods.video) !== "undefined")
            {
                let tmp_video_image = product_data.store.goods.video.url;
                let tmp_video_link = product_data.store.goods.video.videoUrl;
                let tmp_video_width = product_data.store.goods.video.width;
                let tmp_video_height = product_data.store.goods.video.height;

                tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
            }
        }

        // New layout (2025+): extract video from DOM
        if(tmp_video_content_html.length < 1 && $('#leftContent video').length > 0)
        {
            $('#leftContent video').each(function() {
                var videoSrc = $(this).attr('src') || $(this).find('source').attr('src');
                if(videoSrc)
                {
                    // Use poster or first product image as thumbnail
                    var poster = $(this).attr('poster') || '';
                    if(!poster && $('#leftContent img[src*="kwcdn.com/product/fancy"]').length > 0)
                    {
                        poster = $('#leftContent img[src*="kwcdn.com/product/fancy"]').first().attr('src');
                    }
                    if(!poster) poster = $("#shadow .mainImg img").attr("src") || '';
                    var w = $(this).attr('width') || $(this).prop('videoWidth') || 720;
                    var h = $(this).attr('height') || $(this).prop('videoHeight') || 1280;
                    tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+poster+'" data-video-source="'+videoSrc+'" data-video-width="'+w+'" data-video-height="'+h+'"><br><input type="checkbox" ></label></div>';
                }
            });
        }

        if(tmp_video_content_html.length > 0)
        {
            $("#shadow #videos").html(tmp_video_content_html);
            setVideoClick();
        }
    }

}
var temuLastUrl = '';

function isTemuProductPage() {
    var url = window.location.href;
    // Product pages have "g-" followed by digits in the URL, or og:type=product
    if(url.match(/g-\d+\.html/)) return true;
    if($('meta[property="og:type"]').attr('content') == 'product') return true;
    return false;
}

$(document).ready(function () {
    if(window.location.href.indexOf('temu') > -1 && isTemuProductPage()) {
        temuLastUrl = window.location.href;
        temuObject = new Temu();
        importify_temu_started = true;
    }

    if(window.location.href.indexOf('temu') > -1 && !importify_temu_started) {
        setTimeout(function() {
            if(!importify_temu_started && isTemuProductPage()) {
                temuLastUrl = window.location.href;
                temuObject = new Temu();
                importify_temu_started = true;
            }
        }, 7000);
    }
});

// SPA navigation detection
setInterval(function() {
    var currentUrl = window.location.href;
    if(currentUrl.indexOf('temu') < 0) return;

    // Detect SPA navigation to a new product page
    if(isTemuProductPage() && currentUrl !== temuLastUrl) {
        temuLastUrl = currentUrl;
        $('#addBtnCon').remove();
        $('.importify-add-button-page').remove();
        $('#shadow').remove();
        localStorage.removeItem('importifyTemuData');
        temuObject = new Temu();
        importify_temu_started = true;
        return;
    }

    // Re-add button if removed by page DOM update
    if(!$('#shadow').length && !$('#addBtnCon').length && !$('.importify-add-button-page').length && isTemuProductPage()) {
        if(typeof(temuObject) === "undefined" || $.isEmptyObject(temuObject)) {
            temuLastUrl = currentUrl;
            temuObject = new Temu();
            importify_temu_started = true;
        } else {
            addBtn();
        }
    }
}, 2000);
