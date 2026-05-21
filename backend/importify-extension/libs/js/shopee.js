if (href.indexOf("shopee") != -1) 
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
}

class Shopee extends Site {

    loadImages() {
        let images = [];
        if(this.product_data != null)
        {
            if(typeof(this.product_data.data.images) !=="undefined")
            {
                for(var image_index in this.product_data.data.images)
                {
                    var tmp_image = window.location.protocol+"//cf."+window.location.host+"/file/"+this.product_data.data.images[image_index];
                    images.push({
                        src: tmp_image
                    })

                }

                return images;
            }
        }

        if($("section.product-briefing").length > 0)
        {
            $("section.product-briefing").find(".icon-arrow-left-bold").parent().parent().find("img").each(
            function()
            {
                var img  = $(this).attr("src");
                if(typeof(img) !== "undefined")
                {
                    img = img.replace('_tn','')
                    images.push({
                        src: img
                    });
                }
            }
            );

            if(images.length > 0)
            {
                return images;
            }

            $("section.product-briefing picture img").each(
                function()
                {
                    var img  = $(this).attr("src");
                    if(typeof(img) !== "undefined")
                    {
                        img = img.replace('_tn','')
                        images.push({
                            src: img
                        });
                    }
                }
            );

            if(images.length > 0)
            {
                return images;
            }
        }


        if($('.flex.flex-column .F3D_QV ._2MDwq_ ._2Fw7Qu.V1Fpl5').length){
            $('.flex.flex-column .F3D_QV ._2MDwq_ ._2Fw7Qu.V1Fpl5').each(function () {
                if($(this).css('background-image') !=undefined){
                    var img  = $(this).css('background-image');
                    if(typeof(img) !== "undefined")
                    {
                        img = img.split('"')[1];
                        if (!img) return;
                        img = img.replace('_tn','')
                        images.push({
                            src: img
                        });
                    }
                }

            })
        }

        if($('.flex.flex-column .dVsPSb .FHubWi .Hl-jtg').length){
            $('.flex.flex-column .dVsPSb .FHubWi .Hl-jtg').each(function () {
                if($(this).css('background-image') !=undefined){
                    var img  = $(this).css('background-image');
                    if(typeof(img) !== "undefined")
                    {
                        img = img.split('"')[1];
                        if (!img) return;
                        img = img.replace('_tn','')
                        images.push({
                            src: img
                        });
                    }
                }

            })
        }

        if($('.flex.flex-column .MTpc1O .MZ9yDd .A4dsoy').length){
            $('.flex.flex-column .MTpc1O .MZ9yDd .A4dsoy').each(function () {
                if($(this).css('background-image') !=undefined){
                    var img  = $(this).css('background-image');
                    if(typeof(img) !== "undefined")
                    {
                        img = img.split('"')[1];
                        if (!img) return;
                        img = img.replace('_tn','')
                        images.push({
                            src: img
                        });
                    }
                }

            })
        }


        if($("div.product-briefing.flex.card._2qM0Iy div.flex.flex-column div._6LPTQB ._3Usfk_").length > 0)
        {
            $("div.product-briefing.flex.card._2qM0Iy div.flex.flex-column div._6LPTQB ._3Usfk_ ._1BkYjB").each(
                function()
                {
                    if($(this).css('background-image') !=undefined){
                        var img  = $(this).css('background-image')
                        if(typeof(img) !== "undefined")
                        {
                            img = img.split('"')[1];
                            if (!img) return;
                            img = img.replace('_tn','')
                            images.push({
                                src: img
                            });
                        }
                    }
                }
            );
        }

        if($("div.product-briefing div.flex.flex-column .r2zPhs").length > 0)
        {
            $("div.product-briefing div.flex.flex-column .r2zPhs .CyAhNs").each(
                function()
                {
                    if($(this).css('background-image') !=undefined){
                        var img  = $(this).css('background-image')
                        if(typeof(img) !== "undefined")
                        {
                            img = img.split('"')[1];
                            if (!img) return;
                            img = img.replace('_tn','')
                            images.push({
                                src: img
                            });
                        }
                    }
                }
            );
        }

        if($(".page-product .flex.flex-column .airUhU img.RIhds1").length > 0)
        {
            $(".page-product .flex.flex-column .airUhU img.RIhds1").each(
                function()
                {
                    let img = $(this).attr("src");
                    images.push({
                        src: img
                    });
                }
            );
        }

        if($(".page-product .flex.flex-column .airUhU img.uXN1L5").length > 0)
        {
            $(".page-product .flex.flex-column .airUhU img.uXN1L5").each(
                function()
                {
                    let img = $(this).attr("src");
                    images.push({
                        src: img
                    });
                }
            );
        }

        if(images.length < 1 && $("section.product-briefing").find("section").first().find("div").first().children().eq(1).length > 0)
        {
            $("section.product-briefing").find("section").first().find("div").first().children().eq(1).find("picture img").each(
                function()
                {
                    let img = $(this).attr("src").replace('_tn','')
                    images.push({
                        src: img
                    });
                }
            );
        }

        if(images.length < 1 && $("h2").length > 0)
        {
            var img_parent_element = false;
            $("h2").each(
                function()
                {
                    if($(this).text() == "Product Image Section")
                    {
                        img_parent_element = $(this).next();
                    }
                }
            );

            if(img_parent_element)
            {
                var added_elements = [];
                $(img_parent_element).find("picture").each(
                    function()
                    {
                        if($(this).find("img").length > 0)
                        {
                            let image_src = $(this).find("img").attr("src");

                            if(added_elements.indexOf(image_src) < 0)
                            {
                                added_elements.push(image_src);
                                images.push({
                                    src: image_src
                                });
                            }
                        }
                    }
                );
            }
        }

        return images;
    }

    setProductData(product_data=null) {
        var price = $('.flex.items-center._2n_9_X .flex.items-center ._3n5NQx').text()
        if(!price || price == undefined || price == ''){
            var price = $('.flex.flex-column .flex.items-center ._3n5NQx').text()


        }
        if(price.indexOf(',')>-1){
            price = price.replace(',','.')
        }
        if(price.indexOf('-')>-1){
            price = price.split('-')

            price = price[price.length-1]

        }
        price = price.replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIRp₫JLMOPQ฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();

        if(price.length < 1)
        {
            $("head script").each(
                function()
                {
                    if($(this).html().indexOf('{"@context":"http://schema.org","@type":"Product",') > -1)
                    {
                        try {
                            var tmp_data = JSON.parse($(this).html());
                            if(typeof(tmp_data.offers.lowPrice) !== "undefined")
                            {
                                price = tmp_data.offers.lowPrice;
                            }

                            if(price.length < 1 && typeof(tmp_data.offers.price) !== "undefined")
                            {
                                price = tmp_data.offers.price;
                            }
                        } catch(e) {
                            console.warn('Importify: Failed to parse Shopee product JSON', e.message);
                        }

                        return false;
                    }
                }
            );
        }

        var ogTitle = $('meta[property="og:title"]').attr('content');
        this.title = ogTitle ? ogTitle.trim() : '';
        this.images = this.loadImages(product_data);
        this.price = price;
        var desc = $(".product-detail.page-product__detail").clone();
        var html = '';
        
        if($(desc).children().length > 0)
        {
            if($(desc).find("section").length > 1)
            {
                desc = $(desc).find("section").eq(1).clone();
            }
            
            $(desc).children().each(
                function()
                {
                    if($(this).text().toLowerCase().indexOf("product description") > -1)
                    {
                        $(this).find("span").text().replaceAll("\n","<br/>");
                        return false;
                    }
                }
            );
            if($(desc).find('.OktMMO').length){
                
                $(desc).find('.OktMMO').each(function () {
                    html+= `<b>${$(this).find('label').text()}</b>:<span>${$(this).find('div').text()}</span><br/>`
                })
            }
        }

        $(desc).find("svg").remove();
        $(desc).find(".OktMMO").remove();
        $(desc).find("._2N2_VN").remove();

        if($(desc).children().length > 0)
        {   
            $(desc).children().each(
                function()
                {
                    if($(this).attr("class"))
                    {
                       $(this).attr("class", ""); 
                    }

                    $(this).find("div").each(
                        function()
                        {
                            if($(this).attr("class"))
                            {
                               $(this).attr("class", ""); 
                            }
                        }
                    );

                    $(this).find("span").each(
                        function()
                        {
                            if($(this).attr("class"))
                            {
                               $(this).attr("class", ""); 
                            }
                        }
                    );

                    $(this).find("a").each(
                        function()
                        {
                            if($(this).attr("class"))
                            {
                               $(this).attr("class", ""); 
                            }
                        }
                    );

                    $(this).find("img").each(
                        function()
                        {
                            if($(this).attr("class"))
                            {
                               $(this).attr("class", ""); 
                            }
                        }
                    );

                    $(this).find("label").each(
                        function()
                        {
                            if($(this).attr("class"))
                            {
                               $(this).attr("class", ""); 
                            }
                        }
                    );

                    $(this).find("h2").each(
                        function()
                        {
                            if($(this).attr("class"))
                            {
                               $(this).attr("class", ""); 
                            }
                        }
                    );
                }
            );
        }

        // Custom description code
        if(localStorage.getItem("importify_selected_custom_description"))
        {
            localStorage.setItem("importify_default_description",$(desc).html() || '');
            var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
            if(custom_desc_data.id != "default_desc")
            {
                desc = replaceCustomDesc(custom_desc_data);
            }
        }
        else
        {
            localStorage.setItem("importify_default_description",$(desc).html() || '');
        }

        this.description = html+($(desc).html() || '');
        this.videoEnabled = true;
        super.setProductData();
    }

    gui() {
        // Re-extract description if it was empty/missing at setProductData() time
        // (Shopee SPA may not have rendered description at 1.5s when setProductData runs)
        if(!this.description || this.description.trim().length < 10) {
            var desc = $(".product-detail.page-product__detail").clone();
            if($(desc).children().length > 0) {
                if($(desc).find("section").length > 1) {
                    desc = $(desc).find("section").eq(1).clone();
                }
                $(desc).find("svg").remove();
                $(desc).find(".OktMMO").remove();
                $(desc).find("._2N2_VN").remove();
                if($(desc).children().length > 0) {
                    $(desc).children().each(function() {
                        if($(this).attr("class")) $(this).attr("class", "");
                        $(this).find("div, span, a, img, label, h2").each(function() {
                            if($(this).attr("class")) $(this).attr("class", "");
                        });
                    });
                }
                var reExtracted = $(desc).html() || '';
                if(reExtracted.trim().length > 10) {
                    this.description = reExtracted;
                    localStorage.setItem("importify_default_description", reExtracted);
                }
            }
        }
        super.gui();
    }

    getOptionsAndImages(product_data=null){

        let map = [];
        let options = [];

        let tmp_data_arr = window.location.href.split(".");
        let item_id = tmp_data_arr[tmp_data_arr.length-1];
        let shop_id = tmp_data_arr[tmp_data_arr.length-2];

        
        if(product_data != null)
        {
            if(typeof(product_data.data.tier_variations) !== "undefined")
            {
                for(var i=0;i<product_data.data.tier_variations.length; i++)
                {
                    let option_name = product_data.data.tier_variations[i].name;

                    if(option_name.length < 1)
                    {
                        option_name = "Option "+(options.length+1);
                    }
                    let option = {
                        name : option_name,
                        values : []
                    };

                    if(typeof(product_data.data.tier_variations[i].options) !== "undefined")
                    {
                        for(var j=0;j<product_data.data.tier_variations[i].options.length; j++)
                        {
                            option.values.push(product_data.data.tier_variations[i].options[j]);

                            if(typeof(product_data.data.tier_variations[i].images) !== "undefined" && product_data.data.tier_variations[i].images !== null)
                            {
                                var img = "https://cf.shopee.tw/file/"+product_data.data.tier_variations[i].images[j];
                                var value = product_data.data.tier_variations[i].options[j];
                                var obj = {
                                    val : value,
                                    img : img
                                };
                                map.push(obj);
                            }
                        }
                    }

                    options.push(option)
                }

                this.optionsAndImages = {options : options, map : map};
                return; 
            }
        }
       

        

        if($('.flex.flex-column .flex.flex-column .flex.items-center label').length){
            $('.flex.flex-column .flex.flex-column .flex.items-center').each((key, elem) => {
                if($(elem).find('label').length){
                    let option = {
                        name : $(elem).find('label').text(),
                        values : []
                    };
                    if($(elem).find('.flex.items-center .product-variation').length){
                        $(elem).find('.flex.items-center .product-variation').each((optValKey, optValue)=>{
                            option.values.push($(optValue).text())
                        })
                        options.push(option)
                    }
                }



            })
        }else if($('.flex.flex-column .flex .flex.items-center').length){
            $('.flex.flex-column .flex .flex.items-center').each((key, elem) => {
                let option = {
                    name : '',
                    values : []
                };
                if($(elem).find('.product-variation').length)
                {
                    if($(elem).closest('.flex.flex-column').find('label').length > 0)
                    {
                        option.name = $(elem).closest('.flex.flex-column').find('label').text()
                    }

                    if($(elem).find('h3').length > 0)
                    {
                        option.name = $(elem).find('h3').text()
                    }

                    if($(elem).find('.product-variation').length){
                        $(elem).find('.product-variation').each((optValKey, optValue)=>{
                            option.values.push($(optValue).text())
                        })
                    }

                    let option_found = false;

                    for (var i = 0; i < options.length; i++) 
                    {
                        if(options[i].name == option.name)
                        {
                            option_found = true;
                        }
                    }

                    if(!option_found && option.name.length > 0)
                    {
                        options.push(option);
                    }
                }
                else if($(elem).find("button.selection-box-unselected").length > 0)
                {
                    if($(elem).find('h3').length > 0)
                    {
                        option.name = $(elem).find('h3').text()
                    }

                    $(elem).find("button.selection-box-unselected").each(
                        function()
                        {
                            option.values.push($(this).attr("aria-label"));

                            if($(this).find("img").length > 0)
                            {
                                let image_source = $(this).find("img").attr("src");
                                image_source = image_source.replace("@resize_w48_nl","");

                                let obj = {
                                    val : $(this).attr("aria-label"),
                                    img : image_source
                                };
                                map.push(obj);
                            }
                        }
                    );


                    let option_found = false;

                    for (var i = 0; i < options.length; i++) 
                    {
                        if(options[i].name == option.name)
                        {
                            option_found = true;
                        }
                    }

                    if(!option_found && option.name.length > 0)
                    {
                        options.push(option);
                    }
                }

            })
        }
        

        if(options.length < 1 && $("section.product-briefing div.flex-auto.flex-column div.flex.flex-column").length > 0)
        {
            $("section.product-briefing div.flex-auto.flex-column div.flex.flex-column").eq(2).find("section.flex.items-center").each(
                function()
                {
                    let option = {
                        name : '',
                        values : []
                    };

                    if($(this).find("input").length < 1)
                    {
                        option.name = $(this).find("h3").text().trim();

                        $(this).find("button").each(
                            function()
                            {
                                option.values.push($(this).text().trim());


                                if($(this).find("img").length > 0)
                                {
                                    var obj = {
                                        val : $(this).text().trim(),
                                        img : $(this).find("img").attr("src")
                                    };
                                    map.push(obj);
                                }
                            }
                        );
                    

                        let option_found = false;

                        for (var i = 0; i < options.length; i++) 
                        {
                            if(options[i].name == option.name)
                            {
                                option_found = true;
                            }
                        }

                        if(!option_found && option.name.length > 0)
                        {
                            options.push(option);
                        }
                    }
                }
            );
        }


        if(options.length < 1 && $(".page-product h2.Dagtcd").length > 0)
        {
            $(".page-product h2.Dagtcd").each(
                function()
                {
                    let option = {
                        name : $(this).text().trim(),
                        values : []
                    };

                    if($(this).next().find("input").length < 1)
                    {
                        $(this).next().find("button").each(
                            function()
                            {
                                option.values.push($(this).attr("aria-label"));
                            }
                        );

                        if(option.values.length > 0)
                        {
                            options.push(option);
                        }
                    }
                }
            );
        }

        this.optionsAndImages = {options : options, map : map};
    }

    getShopeeVideoList(product_data)
    {
        var tmp_video_content_html = "";
        localStorage.setItem("video_default_description", $("#shadow #description").val());

        if(product_data != null)
        {
            if(typeof(product_data.data.video_info_list) !== "undefined" && product_data.data.video_info_list !== null)
            {
                for(var video_item_index in product_data.data.video_info_list)
                {
                    var tmp_video_image = 'https://cf.shopee.co.th/file/'+product_data.data.video_info_list[video_item_index].thumb_url;
                    var tmp_video_link = "https://cvf.shopee.co.th/file/"+product_data.data.video_info_list[video_item_index].video_id;
                    var tmp_video_width = "100%";
                    var tmp_video_height = "";

                    tmp_video_content_html += '<div style="" class = " flexes"><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'" ><br><input type="checkbox" ></label></div>';
                }
            }
        }


        if($(".product-briefing .flex video").length > 0)
        {
            var tmp_video_image = '';
            var tmp_video_link = $(".product-briefing .flex video").attr("src");
            var tmp_video_width = "100%";
            var tmp_video_height = "";

            if($("div.product-briefing.flex.card._2qM0Iy div.flex.flex-column div._6LPTQB ._3Usfk_ ._1BkYjB").length > 0)
            {

                    if($("div.product-briefing.flex.card._2qM0Iy div.flex.flex-column div._6LPTQB ._3Usfk_ ._1BkYjB").first().css('background-image') !=undefined){
                        var img  = $("div.product-briefing.flex.card._2qM0Iy div.flex.flex-column div._6LPTQB ._3Usfk_ ._1BkYjB").first().css('background-image')
                        img = img.split('"')[1];
                        if (img) {
                            img = img.replace('_tn','')
                            tmp_video_image = img;
                        }
                    }
            }

            if($("div.product-briefing div.flex.flex-column .r2zPhs .CyAhNs").length > 0)
            {

                    if($("div.product-briefing div.flex.flex-column .r2zPhs .CyAhNs").first().css('background-image') !=undefined){
                        var img  = $("div.product-briefing div.flex.flex-column .r2zPhs .CyAhNs").first().css('background-image')
                        img = img.split('"')[1];
                        if (img) {
                            img = img.replace('_tn','')
                            tmp_video_image = img;
                        }
                    }
            }

            if( $('.flex.flex-column .MTpc1O .MZ9yDd .A4dsoy').length > 0)
            {
                if($(".flex.flex-column .MTpc1O .MZ9yDd .A4dsoy").first().css('background-image') !=undefined){
                    var img  = $(".flex.flex-column .MTpc1O .MZ9yDd .A4dsoy").first().css('background-image')
                    img = img.split('"')[1];
                    if (img) {
                        img = img.replace('_tn','')
                        tmp_video_image = img;
                    }
                }
            }

            if($("section.product-briefing video").length > 0)
            {
                var img = $("section.product-briefing video").prev().attr("src");
                tmp_video_image = img;    
            }

            if(tmp_video_link){
                tmp_video_content_html += '<div style="" class = " flexes"><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'" ><br><input type="checkbox" ></label></div>';

            }

        }
        

        if(tmp_video_content_html.length > 0)
        {
            $("#shadow #videos").html(tmp_video_content_html);
            setVideoClick();
        }
    }

}
$(document).ready(function () {

    var shopInterval = setInterval(function () {
        if(window.location.href.indexOf('shopee')>-1 && $('.page-product').length){
            clearInterval(shopInterval);
            new Shopee();
        }
    },1000);

    // Safety timeout — clear interval after 30 seconds to prevent memory leak
    setTimeout(function() { clearInterval(shopInterval); }, 30000);

})

