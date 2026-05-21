var tmallTaobaoLastUrl = '';

function getTaobaoJsonData() {
    try {
        var raw = localStorage.getItem("importify_taobao_json");
        if (raw && raw !== "undefined") {
            var res = JSON.parse(raw);
            if (res && res.item && res.item.title) {
                return res;
            }
        }
    } catch(e) {}
    return null;
}

function extractTaobaoFromJson(res) {
    var title = "";
    if (res.item && res.item.title) {
        title = res.item.title;
    }
    if (!title) return null;

    var images = [];
    if (res.item && res.item.images && res.item.images.length > 0) {
        for (var i = 0; i < res.item.images.length; i++) {
            var imgUrl = res.item.images[i];
            if (imgUrl.indexOf("//") === 0) {
                imgUrl = "https:" + imgUrl;
            }
            images.push({ src: imgUrl });
        }
    }
    if (images.length < 1) return null;

    var price = "0";
    try {
        if (res.componentsVO && res.componentsVO.priceVO
            && res.componentsVO.priceVO.price
            && res.componentsVO.priceVO.price.priceText) {
            price = res.componentsVO.priceVO.price.priceText;
        }
    } catch(e) {}

    var vendor = "";
    try {
        if (res.seller && res.seller.shopName) {
            vendor = res.seller.shopName;
        } else if (res.seller && res.seller.sellerNick) {
            vendor = res.seller.sellerNick;
        }
    } catch(e) {}

    return {
        title: title,
        images: images,
        price: price,
        vendor: vendor
    };
}

function getTaobaoOptionsFromJson(res) {
    var options = [];
    var map = [];

    try {
        if (!res.skuBase || !res.skuBase.props) return { options: options, map: map };

        var props = res.skuBase.props;
        for (var p = 0; p < props.length; p++) {
            var prop = props[p];
            var option = {
                name: prop.name || ("Option " + (p + 1)),
                values: []
            };

            if (prop.values && prop.values.length > 0) {
                for (var v = 0; v < prop.values.length; v++) {
                    var val = prop.values[v];
                    option.values.push(val.name);

                    if (val.image) {
                        var imgUrl = val.image;
                        if (imgUrl.indexOf("//") === 0) {
                            imgUrl = "https:" + imgUrl;
                        }
                        map.push({ val: val.name, img: imgUrl });
                    }
                }
            }

            if (option.values.length > 0) {
                options.push(option);
            }
        }
    } catch(e) {}

    return { options: options, map: map };
}

function getTaobaoSpecsFromJson(res) {
    try {
        var paramList = null;
        if (res.plusViewVO && res.plusViewVO.industryParamVO) {
            var paramVO = res.plusViewVO.industryParamVO;
            if (paramVO.basicParamList && paramVO.basicParamList.length > 0) {
                paramList = paramVO.basicParamList;
            }
            if (paramVO.enhanceParamList && paramVO.enhanceParamList.length > 0) {
                paramList = (paramList || []).concat(paramVO.enhanceParamList);
            }
        }
        if (paramList && paramList.length > 0) {
            var output = "<ul>";
            for (var i = 0; i < paramList.length; i++) {
                output += "<li><strong>" + paramList[i].propertyName + "</strong>:" + paramList[i].valueName + "</li>";
            }
            output += "</ul>";
            return output;
        }
    } catch(e) {}
    return false;
}

function getTaobaoVideoFromJson(res) {
    var videos = [];
    try {
        if (res.componentsVO && res.componentsVO.headImageVO
            && res.componentsVO.headImageVO.videos
            && res.componentsVO.headImageVO.videos.length > 0) {

            var vids = res.componentsVO.headImageVO.videos;
            for (var i = 0; i < vids.length; i++) {
                var vid = vids[i];
                if (vid.url) {
                    var videoUrl = vid.url;
                    if (videoUrl.indexOf("//") === 0) {
                        videoUrl = "https:" + videoUrl;
                    }
                    videos.push({
                        src: videoUrl,
                        poster: (vid.coverUrl || vid.poster || "")
                    });
                }
            }
        }
    } catch(e) {}
    return videos;
}

function startTaobaoTmallFromJson(res, extracted) {
    var images = extracted.images;
    var name = extracted.title;
    var price = extracted.price;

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
    var store_platform = window.importifyLoginResult.store_platform;
    var store_plan = window.importifyLoginResult.plan;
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
        if (images.length > 0) {
            $('#shadow .mainImg img').attr('src', images[0].src);
            $('#shadow #main_image_path').val(images[0].src);
        }

        var cp = price;
        val1=$('.price-percentage').val()*0.01 *cp;
        $('#priceInputElm').val(val1);
        val2=$('.compare-price').val()*0.01*cp;
        $('#oldPriceInputElm').val(val2);

        if(store_platform != "4")
        {
            $("#shadow .video-tab").attr("style","");

            if(store_plan == "0")
            {
                $('#videos').css('opacity', 0)
                $("#shadow .video-tab .video-plan-limitation").attr("style","");
                $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
            }

            localStorage.setItem("video_default_description", $("#shadow #description").val());
            var jsonVideos = getTaobaoVideoFromJson(res);
            if (jsonVideos.length > 0) {
                var videoHtml = '';
                for (var vi = 0; vi < jsonVideos.length; vi++) {
                    var vPoster = jsonVideos[vi].poster || '';
                    if (vPoster && vPoster.indexOf('//') === 0) vPoster = 'https:' + vPoster;
                    videoHtml += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+vPoster+'" data-video-source="'+jsonVideos[vi].src+'" data-video-width="100%" data-video-height=""><br><input type="checkbox" ></label></div>';
                }
                $("#shadow #videos").html(videoHtml);
                setVideoClick();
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
        gui_taobao(product, price);
    });
}

function isTmallProductPage() {
    return window.location.href.indexOf('item.htm') > -1;
}

function initTmallProduct() {
    addBtn();
    addMsgBox();
    $("body").off("click", "#addBtnCon").on("click", "#addBtnCon", function()
    {
        importifySwitchAddButtonLoader();
        var s = document.createElement('script');
        s.src = chrome.runtime.getURL('/libs/js/taobao_js_get.js');
        s.onload = function() {};
        (document.head || document.documentElement).appendChild(s);

        chrome.runtime.sendMessage({
            command : "checkLogin",
            },function (result) {

                if(!result) { importifySwitchAddButtonLoader(); return; }
                if(!result.login)
                {
                    window.importifyLoginResult = result;
                    $('#addBtnCon').hide();

                    var storeName = localStorage.getItem('StoreUrl');

                    startTmall();
                    $(".importify-processing-btn").remove();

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

if(window.location.href.indexOf('tmall')!=-1){
    $(document).ready(function() {
        if(isTmallProductPage()){
            tmallTaobaoLastUrl = window.location.href;
            initTmallProduct();
        }
    });

}

else if (window.location.href.indexOf("taobao") != -1) {

    function isTaobaoProductPage() {
        return window.location.href.indexOf('item.htm') > -1;
    }

    function initTaobaoProduct() {
        addBtn();
        addMsgBox();
        $("body").off("click", "#addBtnCon").on("click", "#addBtnCon", function() {
            importifySwitchAddButtonLoader();
            var s = document.createElement('script');
            s.src = chrome.runtime.getURL('/libs/js/taobao_js_get.js');
            s.onload = function() {};
            (document.head || document.documentElement).appendChild(s);

            chrome.runtime.sendMessage({
                command : "checkLogin",
                },function (result) {

                    if(!result) { importifySwitchAddButtonLoader(); return; }
                    if(!result.login)
                    {

                        $('#addBtnCon').hide();

                        var storeName = localStorage.getItem('StoreUrl');
                        window.importifyLoginResult = result;

                        startTaobao();
                        $(".importify-processing-btn").remove();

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

    $(document).ready(function() {
        setTimeout(function()
        {
            if(isTaobaoProductPage()){
                tmallTaobaoLastUrl = window.location.href;
                initTaobaoProduct();
            }
        },2500);
    });
}

window.startTaobao = function()
{
    var jsonRes = getTaobaoJsonData();
    if (jsonRes) {
        var jsonExtracted = extractTaobaoFromJson(jsonRes);
        if (jsonExtracted) {
            console.log("[Importify] Taobao: using JSON extraction");
            startTaobaoTmallFromJson(jsonRes, jsonExtracted);
            return;
        }
    }
    console.log("[Importify] Taobao: JSON not available");
    importifySwitchAddButtonLoader();
    return;

    // Legacy DOM scraping — disabled
    if($("#J_TabBarWrap").length > 0)
    {
        $('html, body').animate({scrollTop:$("#J_TabBarWrap")[0].offsetTop}, 1000);
    }
    var name = "";
    
    if($("#title span#ebooksProductTitle").length > 0 ) 
    {
        name = $("#title span#ebooksProductTitle").text().trim();

    }
    else if($("h1[class*='ItemHeader--mainTitle']").length > 0)
    {
        name = $("h1[class*='ItemHeader--mainTitle']").text().trim();
    }
    else if($("h1[class*='ItemTitle--mainTitle']").length > 0)
    {
        name = $("h1[class*='ItemTitle--mainTitle']").text().trim();
    }
    else if($("h1[class*='mainTitle--']").length > 0)
    {
        name = $("h1[class*='mainTitle--']").text().trim();
    }
    else if($("div[class*='ItemTitle--'] span[class*='mainTitle--']").length > 0)
    {
        name = $("div[class*='ItemTitle--'] span[class*='mainTitle--']").text().trim();
    }
    else
    {  
        name = $(".tb-main-title")[0].textContent.trim();
    }

    var images = [];
    var arr2=[];
    var pImg = $("div #imgTagWrapperId img").prop("src");
    if($("._3aYEat").length) {
        $("._3aYEat ul li ._1kJJoT").each(function () {
            var img = $(this).prop("src").slice(0, $(this).prop("src").indexOf('.jpg_')+4);
            img = img.replace('url("https','http');
            if(img.indexOf('400x400') > -1) {
                img = img.replace('50x50', '300x300');
            }
            images.push({
                src: img.replace('50x50', '300x300')
            });
        });
    } else if($(".item-gallery").length) {
        $(".item-gallery  ul li img").each(function () {
            var rawSrc = $(this).prop("src");
            var jpgIdx = rawSrc.indexOf('.jpg_');
            var img = jpgIdx > -1 ? rawSrc.substring(0, jpgIdx + 4) : rawSrc;
            if(img.indexOf('400x400') > -1) {
                img = img.replace('50x50', '300x300');
            }
            images.push({
                src: img.replace('50x50', '300x300')
            });
        });
    }else if($(".tb-gallery").length) {
        $(".tb-gallery  ul li img").each(function () 
        {
            if(!$(this).parents("li").hasClass("tb-video-thumb"))
            {
                if($(this).prop("src").indexOf(".webp") > -1)
                {
                    var img = $(this).prop("src");
                    if(img.indexOf("jpg") > - 1)
                    {
                        img = img.replace(".jpg_50x50","");
                    }

                    images.push({
                        src: img
                    });
                }
                else
                {
                    var img = $(this).prop("src").slice(0, $(this).prop("src").indexOf('.jpg_')+4);
                    if(img.indexOf('400x400') > -1) {
                        img = img.replace('50x50', '300x300');
                    }
                    if(img != 'htt'){
                        images.push({
                            src: img.replace('50x50', '300x300')
                        });
                    }
                }
            }
        });
    } else $("#ebooksImageBlock  img").each(function () {
        var rawSrc = $(this).prop("src");
        var jpgIdx = rawSrc.indexOf('.jpg_');
        var img = jpgIdx > -1 ? rawSrc.substring(0, jpgIdx + 4) : rawSrc;
        if(img.indexOf('400x400') > -1) {
            img = img.replace('50x50', '300x300');
        }
        images.push({
            src: img.replace('50x50', '300x300')
        });
    });

    if(images.length < 1 && $("div[class*='PicGallery--root']").length > 0)
    {
        $("div[class*='PicGallery--root']").find("li[class*='PicGallery--thumbnail']").each(
            function()
            {
                if($(this).find("img").length > 0)
                {
                    let image_src = $(this).find("img").attr("src");
                    if(image_src.indexOf(".jpg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpg_");
                        let src = image_src_split[0]+".jpg";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".png_") > -1)
                    {
                        let image_src_split = image_src.split(".png_");
                        let src = image_src_split[0]+".png";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".jpeg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpeg_");
                        let src = image_src_split[0]+".jpeg";

                        images.push({
                            src: src
                        });
                    }
                }
            }
        );
    }

    // Version New
    if(images.length < 1 && $("ul[class*='PicGallery--thumbnails--']").length > 0)
    {
        $("ul[class*='PicGallery--thumbnails--']").find("li").each(
            function()
            {
                let image_src = $(this).find("img").attr("src");
                if(image_src.indexOf(".jpg_") > -1)
                {
                    let image_src_split = image_src.split(".jpg_");
                    let src = image_src_split[0]+".jpg";

                    images.push({
                        src: src
                    });
                }
                else if(image_src.indexOf(".png_") > -1)
                {
                    let image_src_split = image_src.split(".png_");
                    let src = image_src_split[0]+".png";

                    images.push({
                        src: src
                    });
                }
                else if(image_src.indexOf(".jpeg_") > -1)
                {
                    let image_src_split = image_src.split(".jpeg_");
                    let src = image_src_split[0]+".jpeg";

                    images.push({
                        src: src
                    });
                }
            }
        );
    }

    // Version New 2
    if(images.length < 1 && $("div[class*='picGallery']").length > 0)
    {
        $("div[class*='picGallery'] ul li").each(
            function()
            {
                let image_src = $(this).find("img").attr("src");
                if(image_src !== undefined)
                {
                    if(image_src.indexOf(".jpg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpg_");
                        let src = image_src_split[0]+".jpg";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".png_") > -1)
                    {
                        let image_src_split = image_src.split(".png_");
                        let src = image_src_split[0]+".png";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".jpeg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpeg_");
                        let src = image_src_split[0]+".jpeg";

                        images.push({
                            src: src
                        });
                    }
                }
            }
        );
    }

    // Version New 3
    if(images.length < 1 && $("div[class*='thumbnailsWrap--']").length > 0)
    {
         $("div[class*='thumbnailsWrap--'] div[class*='thumbnailItem']").each(
            function()
            {
                let image_src = $(this).find("img").attr("src");
                if(image_src !== undefined)
                {
                    if(image_src.indexOf(".jpg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpg_");
                        let src = image_src_split[0]+".jpg";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".png_") > -1)
                    {
                        let image_src_split = image_src.split(".png_");
                        let src = image_src_split[0]+".png";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".jpeg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpeg_");
                        let src = image_src_split[0]+".jpeg";

                        images.push({
                            src: src
                        });
                    }
                }
            }
        );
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
        var store_platform = window.importifyLoginResult.store_platform;
        var store_plan = window.importifyLoginResult.plan;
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
            var count = 0;
            var main_image_select = "";
            var cp = 0;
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
            if (images.length > 0) {
                $('#shadow .mainImg img').attr('src', images[0].src);
                $('#shadow #main_image_path').val(images[0].src);
            }
            if ($(".tb-item-info-r #priceblock_saleprice").length > 0) {

                if($(".currencyINR").length>13)
                {
                    price = $(".tb-item-info-r #priceblock_saleprice").text().replace(/[!"#£$CDN%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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

                    price = $(".tb-item-info-r #priceblock_saleprice").text().replace(/[!"#£CDN$%&'()*+\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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
            else
            {
                price = $(".tb-item-info-r #priceblock_ourprice").text().replace(/[!"#£$CDN%&'()*+,.\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
            }
            if($("#priceblock_ourprice").length>0)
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

            }

            if(price ==0 && $('.currency-exchange').length>0){
                var ceParts = $('.currency-exchange').text().split(' ');
                price = ceParts.length > 2 ? ceParts[2].split('?')[0] : (ceParts[1] || ceParts[0] || '').split('?')[0];
                cp = price;
            }
            else if(price == 0 && $('#J_StrPrice .tb-rmb-num').length>0){
                price = $('#J_StrPrice .tb-rmb-num').text();
                cp = price;
            }
            else if($('.guild_priceblock_value').text()!=''){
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
            else if($("#priceblock_dealprice").length>0)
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
            if(price == 0 && $("._37U4_g").length > 0){
                price = $("._37U4_g").text().replace(/[!"#£₹CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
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
            else if(price == 0 && $(".price span").length > 0){
                price = $(".price span").text().replace(/[!"#£₹CDN$%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');

                if(myarray[1])
                {
                    price=myarray[1].replace(",","").trim();
                    cp=price
                }
                else
                {
                    cp=myarray[0].replace(",","").trim();
                    price=myarray[0].replace(",","").trim();
                }
            }

            if($("div[class*='Price--priceWrap']").length > 0)
            {
                price = $("div[class*='Price--priceWrap']").find("span[class*='Price--priceText']").first().text().trim();
                price = importifyReplaceCurrency(price);
                cp = price;
            }

            if(price == 0 && $("div[class*='priceWrap--']").length > 0)
            {
                if($("div[class*='priceWrap--'] div[class*='originPrice--']").length > 0)
                {
                    price = $("div[class*='priceWrap--'] div[class*='originPrice--']").find("span[class*='priceText--']").text().trim();
                    cp = price;
                }
                else if($("div[class*='priceWrap--'] div[class*='highlightPrice--']").length > 0)
                {
                    price = $("div[class*='priceWrap--'] div[class*='highlightPrice--']").find("span[class*='text--']").first().text().trim();
                    cp = price;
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

            if(store_platform != "4")
            {
                $("#shadow .video-tab").attr("style","");

                if(store_plan == "0")
                {
                     

                    $('#videos').css('opacity', 0)
                    $("#shadow .video-tab .video-plan-limitation").attr("style","");

                    $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                }

                
                getTaobaoVideoList();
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
            setTimeout(
                function()
                {
                    gui_taobao(product, price);
                },3000
            );
        });
    }
}

window.startTmall = function()
{
    var jsonRes = getTaobaoJsonData();
    if (jsonRes) {
        var jsonExtracted = extractTaobaoFromJson(jsonRes);
        if (jsonExtracted) {
            console.log("[Importify] Tmall: using JSON extraction");
            startTaobaoTmallFromJson(jsonRes, jsonExtracted);
            return;
        }
    }
    console.log("[Importify] Tmall: JSON not available");
    importifySwitchAddButtonLoader();
    return;

    // Legacy DOM scraping — disabled
    var name = '';

    if($("#title span#ebooksProductTitle").length > 0 ) {
        name = $("#title span#ebooksProductTitle").text().trim();
    }else if($("h1[class*='ItemHeader--mainTitle--']").length > 0 ) {
        name = $("h1[class*='ItemHeader--mainTitle--']").text().trim();
    } 
    else if($("div[class*='ItemTitle--root--'] h1").length > 0)
    {
        name = $("div[class*='ItemTitle--root--'] h1").text().trim();
    }
    else if($("div[class*='ItemTitle--'] h1[class*='mainTitle--']").length > 0)
    {
        name = $("div[class*='ItemTitle--'] h1[class*='mainTitle--']").text().trim();
    }
    else if($("div[class*='ItemTitle--'] span[class*='mainTitle--']").length > 0)
    {
        name = $("div[class*='ItemTitle--'] span[class*='mainTitle--']").first().text().trim();
    }
    else  {
        name = $(".tb-detail-hd").text().trim();
    }
    var images = [];
    if($("._3aYEat").length) {

        $("._3aYEat ul li ._1kJJoT").each(function () {
            var nkar = $(this).css("background-image").replace('128/128','832/832');
            var img = nkar.split('.jpeg')[0] + '.jpeg';
            img = img.replace('url("https','http');
            images.push({
                src: img
            });
        });
    } else if($(".item-gallery").length) {

        $(".item-gallery  ul li img").each(function () {
            var img = $(this).prop("src").split('.jpg')[0] + '.jpg';
            images.push({
                src: img
            });
        });
    }else if($('li[class*="PicGallery--thumbnail--"] img').length) {

        $('li[class*="PicGallery--thumbnail--"] img').each(function () 
        {
            var img = $(this).attr("src");

            if(img.indexOf(".jpg") > -1)
            {
                img = img.split('.jpg')[0] + '.jpg';
            }
            
            images.push({
                src: img
            });
        });
    } 
    else if($('div[class*="picGallery--"] li[class*="thumbnail--"]').length) {

        $('div[class*="picGallery--"] li[class*="thumbnail--"] img').each(function () 
        {
            var img = $(this).attr("src");

            if(img.indexOf(".jpg") > -1)
            {
                img = img.split('.jpg')[0] + '.jpg';
            }
            
            images.push({
                src: img
            });
        });
    }
    else if($(".tb-gallery").length) {
        $(".tb-gallery  ul li img").each(function () {
            var img = $(this).prop("src").split('.jpg')[0] + '.jpg';
            images.push({
                src: img
            });
        });
    }

     // Version New 3
    if(images.length < 1 && $("div[class*='thumbnailsWrap--']").length > 0)
    {
         $("div[class*='thumbnailsWrap--'] div[class*='thumbnailItem']").each(
            function()
            {
                let image_src = $(this).find("img").attr("src");
                if(image_src !== undefined)
                {
                    if(image_src.indexOf(".jpg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpg_");
                        let src = image_src_split[0]+".jpg";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".png_") > -1)
                    {
                        let image_src_split = image_src.split(".png_");
                        let src = image_src_split[0]+".png";

                        images.push({
                            src: src
                        });
                    }
                    else if(image_src.indexOf(".jpeg_") > -1)
                    {
                        let image_src_split = image_src.split(".jpeg_");
                        let src = image_src_split[0]+".jpeg";

                        images.push({
                            src: src
                        });
                    }
                }
            }
        );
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
        var store_platform = window.importifyLoginResult.store_platform;
        var store_plan = window.importifyLoginResult.plan;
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
                if(i == 0) {
                    div += '<div style="" class = "'+i+' flexes main-image"><img class="'+i+'"src="'+v.src+'" style="background-position: center center; background-repeat: no-repeat; overflow: hidden;background-size: cover; display: inline-block; margin-right: 5px; margin-bottom: 4px; cursor: pointer; width: 100px; height:100px"><br> <label style="margin-left: 25%; display:none;" class="'+i+'">  <input type="checkbox" checked="checked" class="'+i+'"></label>Click to change the main image</div>';
                } else {
                    div += '<div style="" class = "'+i+' flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ v.src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox" checked="checked"  class="'+i+'"></label></div>';
                }
                main_image_select += "<img class='modal-images-importify main-image-variants' src='"+v.src+"' />";
            });
            $('#importify_images').append(div);
            $('#shadow #select-main-img .modal-body').html(main_image_select);
            imagesChecked(images, product);
            if (images.length > 0) {
                $('#shadow .mainImg img').attr('src', images[0].src);
                $('#shadow #main_image_path').val(images[0].src);
            }

            var price = 0;
            var cp = 0;
            if($(".tm-promo-price .tm-price").length>0) {
                price = $(".tm-promo-price .tm-price").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();
                if(myarray[1]) {
                    cp=myarray[1].trim();
                } else {
                    cp=myarray[0].replace(",","").trim();
                }
            }else if( $(".tm-price").length>0) {
                price = $(".tm-price").text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                var myarray = price.split('-');
                price=myarray[0].replace(",","").trim();
                if(myarray[1]) {
                    cp=myarray[1].trim();
                } else {
                    cp=myarray[0].replace(",","").trim();
                }
            }else if( $('span[class*="Price--priceText--"]').length) {
                price = $('span[class*="Price--priceText--"]').last().text().replace(/[!"#£$CDN%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
                cp=price
            }
            else if($("div[class*='Price--']").length > 0)
            {
                if($("div[class*='Price--']").find("div[class*='extraPrice--']").length > 0)
                {
                    price = $("div[class*='Price--']").find("div[class*='extraPrice--']").find("span[class*='priceText--']").first().text().trim();
                    cp=price
                }
                else if($("div[class*='Price--']").find("div[class*='originPrice--']").length > 0)
                {
                    price = $("div[class*='Price--']").find("div[class*='originPrice--']").find("span[class*='priceText--']").first().text().trim();
                    cp=price
                }
            }
            else if($("div[class*='purchasePanel--']").length > 0)
            {
                if($("div[class*='purchasePanel--']").find("span[class*='text--']").length > 0)
                {
                    price = $("div[class*='purchasePanel--']").find("span[class*='text--']").first().text().trim();
                    cp=price
                }
            }


            if(price == 0 && $("div[class*='priceWrap--']").length > 0)
            {
                if($("div[class*='priceWrap--'] div[class*='originPrice--']").length > 0)
                {
                    price = $("div[class*='priceWrap--'] div[class*='originPrice--']").find("span[class*='priceText--']").text().trim();
                    cp = price;
                }
                else if($("div[class*='priceWrap--'] div[class*='highlightPrice--']").length > 0)
                {
                    price = $("div[class*='priceWrap--'] div[class*='highlightPrice--']").find("span[class*='text--']").first().text().trim();
                    cp = price;
                }
            }

            price = cp;
            val1=$('.price-percentage').val()*0.01 *cp;
            $('#priceInputElm').val(val1);
            val2=$('.compare-price').val()*0.01*cp;
            $('#oldPriceInputElm').val(val2);
            if(images.length > 0)
            {
                $("#shadow .mainImg img").attr("src",images[0].src);
            }

            if(store_platform != "4")
            {
                $("#shadow .video-tab").attr("style","");

                if(store_plan == "0")
                {
                     
                     
                    $('#videos').css('opacity', 0)
                                                            $("#shadow .video-tab .video-plan-limitation").attr("style","");
                    
                    $("#shadow #add_first_video_checkbox").attr("data-plan-limited","true");
                }
                getTmallVideoList();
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
            gui_taobao(product, price);
        });
    }
}

function gui_taobao(product, resultprice) 
{

    var price = 0;
    if(resultprice) {
        price = resultprice;
    }

    $("#shadow #nameAll").val(product.product.title);

    var jsonResForSpecs = getTaobaoJsonData();
    var desc = jsonResForSpecs ? getTaobaoSpecsFromJson(jsonResForSpecs) : "";
    if (!desc) desc = "";
    

    // Custom description code
    if(localStorage.getItem("importify_selected_custom_description"))
    {
        localStorage.setItem("importify_default_description",desc);
        var custom_desc_data = JSON.parse(localStorage.getItem("importify_selected_custom_description"));
        $(".description_checkbox:checked").prop("checked", false);
        if(custom_desc_data.id == "default_desc")
        {
            desc = setTaobaoSpecs(true);
            $("#shadow #default_description_check").prop("checked",true);
        }
        else if(custom_desc_data.id == "full_desc")
        {
            desc = setTaobaoSpecs(true);
            $("#shadow #full_description_check").prop("checked",true);
        }
        else
        {
            desc = replaceCustomDesc(custom_desc_data);
            $("#shadow #custom_description_check").prop("checked",true);
        }

        $("#shadow #description").val(desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }
    else
    {
        if($(desc).find('img').length){
            $(desc).find('img').remove();
        }

        $("#shadow #description").val(desc);
         localStorage.setItem("importify_default_description",desc);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }

    $("#shadow #costInShop").val(parseFloat(price).toFixed(2));
    addPriceMultipler();

    if (localStorage.pType) {
        $("#shadow #typeIn").val(localStorage.pType).trigger('change');
    }

    if (localStorage.pTag) {
        $("#shadow #tagIn").val(localStorage.pTag).trigger('change');
    }

    if (localStorage.pWeight) {
        $("#shadow #weightIn").val(localStorage.pWeight);
    }

    localStorage.setItem('dsc',desc);
    if(typeof(price) == "string" && price.indexOf('-')>-1)
    {
        price = price.split("-")[0];
    }

    var new_images = Array.from(product.product.images);
    var show = true;
    var const_price = price;
    var title = product.product.title;
    if(show==true){

        $('#inputs').hide();
        $('.blk').show();
        $('.reviews').hide();
        $('input.in1').prop( "checked", false );
        $('input.delete_button').prop( "checked", false );

        var optionsAndImages = { options: [], map: [] };
        var jsonResForOpts = getTaobaoJsonData();
        if (jsonResForOpts) {
            optionsAndImages = getTaobaoOptionsFromJson(jsonResForOpts);
        }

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
        if($('input[name="item_id"]').length){
            $('#sku_global').val($('input[name="item_id"]').val());
        }else{
            var url = window.location.href.split('&id=');
            if(url[1] == undefined){
                url = url = window.location.href.split('id=');
            }
            $('#sku_global').val(url[1].split('&')[0]);
        }
        var variant_images = optionsAndImages.map;
        // Register with centralized variant handler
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
            var description = ' ';
            if($("#shadow #description").val() != undefined){
                 description = $("#shadow #description").val().replace(/\n/g, "");
            }
            var type = $("#shadow #typeIn").val();
            var tag = $("#shadow #tagIn").val();
            var weight = $("#shadow #weightIn").val();
            var published = $("#shadow #publishedChkBox").val();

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


            /* remove variants taobao */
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

            /* s */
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
                    var input_price = $('input.variant_price_'+i).val();
                    if(input_price !== undefined && input_price.length){
                        v.price= input_price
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

function getTaobaoOptions()
{
    var map = [];
    var options = [];

    if($(".skuWrapper").length > 0 && $("div[class*='skuWrapper--']").length < 1)
    {
        if($(".skuWrapper").find(".skuCate").length > 0)
        {
            $(".skuWrapper").find(".skuCate").each(
                function()
                {
                    let option = {};
                    option.name = $(this).find(".skuCateText").text().replace("：","").trim();
                    option.values = [];

                    $(this).find(".skuItem").each(
                        function()
                        {
                            if(!$(this).hasClass("disabled"))
                            {
                                option.values.push($(this).find(".skuValueName").text().trim());

                                if($(this).find(".skuIcon").length > 0)
                                {
                                    let obj = {};
                                    obj.val = $(this).find(".skuValueName").text().trim();

                                    let image_src = $(this).find("img").attr("src");
                                    let src = "";
                                    if(image_src.indexOf(".jpg_") > -1)
                                    {
                                        let image_src_split = image_src.split(".jpg_");
                                        src = image_src_split[0]+".jpg";
                                    }
                                    else if(image_src.indexOf(".png_") > -1)
                                    {
                                        let image_src_split = image_src.split(".png_");
                                        src = image_src_split[0]+".png";
                                    }
                                    else if(image_src.indexOf(".jpeg_") > -1)
                                    {
                                        let image_src_split = image_src.split(".jpeg_");
                                        src = image_src_split[0]+".jpeg";
                                    }

                                    if(src.length > 0)
                                    {
                                        obj.img = src
                                        map.push(obj);
                                    }
                                }
                            }
                        }
                    );

                    options.push(option);
                }
            );
        }
        else if($(".skuWrapper").find("div[class*='SkuContent--skuItem--']").length > 0)
        {
            $(".skuWrapper").find("div[class*='SkuContent--skuItem--']").each(
                function()
                {
                    let option = {};
                    option.name = $(this).find("div[class*='ItemLabel--label--']").text().replace("：","").trim();
                    option.values = [];


                    $(this).find("div[class*='SkuContent--valueItem--']").each(
                        function()
                        {
                            option.values.push($(this).find("span[class*='SkuContent--valueItemText--']").text().trim());

                            if($(this).find("img").length > 0)
                            {
                                let obj = {};
                                obj.val = $(this).find("span[class*='SkuContent--valueItemText--']").text().trim();

                                let image_src = $(this).find("img").attr("src").replace(".jpg_60x60q50", "").replace(".png_60x60q50", "").replace(".jpeg_60x60q50", "");
                                let src = image_src;

                                if(src.length > 0)
                                {
                                    obj.img = src
                                    map.push(obj);
                                }
                            }
                        }
                    );

                    options.push(option);
                }
            );
        }
        else if($(".skuWrapper").find("div[class*='skuItem--']").length > 0)
        {
            $(".skuWrapper").find("div[class*='skuItem--']").each(
                function()
                {
                    let option = {};
                    option.name = $(this).find("div[class*='ItemLabel--']").text().replace("：","").trim();
                    option.values = [];


                    $(this).find("div[class*='valueItem--']").each(
                        function()
                        {
                            option.values.push($(this).find("span[class*='valueItemText--']").text().trim());

                            if($(this).find("img").length > 0)
                            {
                                let obj = {};
                                obj.val = $(this).find("span[class*='valueItemText--']").text().trim();

                                let image_src = $(this).find("img").attr("src").replace(".jpg_60x60q50", "").replace(".png_60x60q50", "").replace(".jpeg_60x60q50", "").replace(".jpg_q30","").replace(".jpeg_q30","").replace(".png_q30","");
                                let src = image_src;

                                if(src.length > 0)
                                {
                                    obj.img = src
                                    map.push(obj);
                                }
                            }
                        }
                    );

                    options.push(option);
                }
            );
        }

    }
    else if($("div[class*='skuWrapper--']").length > 0)
    {
        $("div[class*='skuWrapper--']").find("div[class*='skuItem--']").each(
                function()
                {
                    let option = {};
                    option.name = $(this).find("div[class*='ItemLabel--']").text().replace("：","").trim();
                    option.values = [];


                    $(this).find("div[class*='valueItem--']").each(
                        function()
                        {
                            let option_value_name = "";
                            if($(this).find("span[class*='valueItemText--']").length > 0)
                            {
                                option_value_name = $(this).find("span[class*='valueItemText--']").text().trim();
                            }
                            else
                            {
                                option_value_name = $(this).find("span").text().trim();
                            }
                            option.values.push(option_value_name);

                            if($(this).find("img").length > 0)
                            {
                                let obj = {};
                                obj.val = option_value_name;

                                let image_src = $(this).find("img").attr("src").replace(".jpg_60x60q50", "").replace(".png_60x60q50", "").replace(".jpeg_60x60q50", "").replace(".jpg_q30","").replace(".jpeg_q30","").replace(".png_q30","").replace(".jpg_90x90q30","").replace(".jpeg_90x90q30","").replace(".png_90x90q30","");
                                let src = image_src;

                                if(src.length > 0)
                                {
                                    obj.img = src
                                    map.push(obj);
                                }
                            }
                        }
                    );

                    options.push(option);
                }
            );
    }


    return {
        options : options,
        map : map
    };
}

function setTaobaoOverview(return_value = false)
{

    var output = "";

    output = importifyGetTaobaoOverview();

    if(!output)
    {
        if($("#description").length > 0)
        {
            // if($("#J_TabBarWrap").length > 0)
            // {
            //     $('html, body').animate({scrollTop:$("#attributes")[0].offsetTop+$("#J_TabBarWrap")[0].offsetTop}, 100);
            // }
            // else  if($("#mainwrap").length > 0)
            // {
            //     $('html, body').animate({scrollTop:$("#attributes")[0].offsetTop+$("#mainwrap")[0].offsetTop}, 100);
            // }
            output = $("#description").clone();

            if($(output).find("img").length > 0)
            {
                $(output).find("img").each(
                    function()
                    {
                        if(typeof($(this).attr("class")) !== "undefined" && $(this).attr("class").indexOf("img-ks-beforeload") > -1)
                        {
                            $(this).attr("class","");
                        }
                        if(typeof($(this).attr("data-ks-lazyload")) !== "undefined")
                        {
                           $(this).attr("src",$(this).attr("data-ks-lazyload")); 
                           $(this).removeAttr("data-ks-lazyload");
                        }
                    }
                );
            }

            output = $(output).html();
            if(!return_value)
            {
                $("#shadow #description").val(getCheckedVideos()+output);
                $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
            }
        }
    }

    if(return_value)
    {
        return output;
    }
}


function setTaobaoSpecs(return_value = false)
{
    var output = "";

    var jsonResForSetSpecs = getTaobaoJsonData();
    if (jsonResForSetSpecs) {
        output = getTaobaoSpecsFromJson(jsonResForSetSpecs);
    }

    if(output && !return_value)
    {
        $("#shadow #description").val(getCheckedVideos()+output);
        $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
    }

    if(return_value)
    {
        return output;
    }
}

function setTaobaoOverviewSpecs()
{
    $("#shadow #description").val(getCheckedVideos()+setTaobaoSpecs(true));
    $("#shadow #description").trumbowyg("html",$("#shadow #description").val());
}

function getTaobaoVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());

    if($("#mainPicVideoEl").length > 0)
    {
        var tmp_video_image  = "";
        var tmp_video_link   =  $("#mainPicVideoEl video").attr("src");
        if (tmp_video_link && tmp_video_link.indexOf("//") === 0) {
            tmp_video_link = "https:" + tmp_video_link;
        }
        var tmp_video_width  = "100%";
        var tmp_video_height = "";

        if($("div[class*='picGallery--']").find("div[class*='thumbnails--']").find("div[class*='thumbnail--']").eq(0).find("img").length > 0)
        {
            tmp_video_image = $("div[class*='picGallery--']").find("div[class*='thumbnails--']").find("div[class*='thumbnail--']").eq(0).find("img").eq(0).attr("src").replace(".jpg_q50", "").replace(".jpeg_q50", "").replace(".png_q50", "");
        }

        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
    }

    

    if( $('script:contains(videoId)').length > 0 && tmp_video_content_html.length < 1)
    {
        var scriptData = $('script:contains(videoId)').text().split("('video', ");
        if(scriptData[scriptData.length - 1].indexOf("g_config.dingzhi") > -1)
        {
            scriptData[scriptData.length - 1] = scriptData[scriptData.length - 1].substring(0,scriptData[scriptData.length - 1].indexOf("g_config.dingzhi")-1);
        }
        var vidData = scriptData[scriptData.length - 1].replace(');', '').trim();

        if(vidData[vidData.length-1] == ";")
        {
            vidData = vidData.substring(0,vidData.length-1);
        }

        try
        {
            vidData = JSON.parse(vidData);

            var tmp_video_image = vidData.picUrl;
            var tmp_video_link =  "https://cloud.video.taobao.com/play/u/" + vidData.videoOwnerId + "/p/1/e/6/t/1/" + vidData.videoId + ".mp4";
            var tmp_video_width = "100%";
            var tmp_video_height = "";

              tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
        }
        catch(error)
        {
        }
    }


    if($("#detail .tb-detail-bd").length > 0 && tmp_video_content_html.length < 1)
    {
        if($("#detail .tb-detail-bd .tb-video").length > 0)
        {
            $("#detail .tb-detail-bd .tb-video").each(
                function()
                {
                    var tmp_video_image = $(this).css("background-image").replace("url(\"","").replace("\")","");
                    var tmp_video_link = $(this).find("video").attr("src").replace("blob:","");
                    var tmp_video_width = "100%";
                    var tmp_video_height = "";

                      tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                                            
                }
            );
        }
    }
    else if($("div.lib-video").length)
    {
        $("div.lib-video").each(
            function()
            {
                var tmp_video_image = $(this).parent().parent().parent().find("ul li").first().find("img").attr("src").split(".jpg_")[0]+".jpg";
                var tmp_video_link = $(this).find('video').attr("src");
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

function getTmallVideoList()
{
    var tmp_video_content_html = "";
    localStorage.setItem("video_default_description", $("#shadow #description").val());
    if($("#mainPicVideoEl").length > 0)
    {
        var tmp_video_image  = "";
        var tmp_video_link   =  $("#mainPicVideoEl video").attr("src");
        if (tmp_video_link && tmp_video_link.indexOf("//") === 0) {
            tmp_video_link = "https:" + tmp_video_link;
        }
        var tmp_video_width  = "100%";
        var tmp_video_height = "";

        if($("div[class*='picGallery--']").find("div[class*='thumbnails--']").find("div[class*='thumbnail--']").eq(0).find("img").length > 0)
        {
            tmp_video_image = $("div[class*='picGallery--']").find("div[class*='thumbnails--']").find("div[class*='thumbnail--']").eq(0).find("img").eq(0).attr("src").replace(".jpg_q50", "").replace(".jpeg_q50", "").replace(".png_q50", "");
        }

        tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
    }
    else if( $('script:contains(TShop.Setup)').length > 0)
    {
        var scriptData = $('script:contains(TShop.Setup)').text().split("TShop.Setup(");
        var vidData = scriptData[scriptData.length - 1].replace('})();', '').trim().replace(");","").trim();
        vidData = JSON.parse(vidData);

        var tmp_video_image = vidData.itemDO.imgVedioPic;
        var tmp_video_link =  "https://cloud.video.taobao.com/play/u/" + vidData.itemDO.userId + "/p/1/e/6/t/1/" + vidData.itemDO.imgVedioID + ".mp4";
        var tmp_video_width = "100%";
        var tmp_video_height = "";

          tmp_video_content_html += '<div style="" class = " flexes video-selection"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';

    }
    else if($("#detail .tb-detail-bd").length > 0)
    {
        if($("#detail .tb-detail-bd .tb-video").length > 0)
        {
            $("#detail .tb-detail-bd .tb-video").each(
                function()
                {
                    var tmp_video_image = $(this).css("background-image").replace("url(\"","").replace("\")","");
                    var tmp_video_link = $(this).find("video").attr("src").replace("blob:","");
                    var tmp_video_width = "100%";
                    var tmp_video_height = "";

                      tmp_video_content_html += '<div style="" class = " flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';
                                            
                }
            );
        }
    }else if($("div.lib-video").length)
    {
        $("div.lib-video").each(
            function()
            {
                var tmp_video_image = $(this).parent().parent().parent().find("ul li").first().find("img").attr("src").split(".jpg_")[0]+".jpg";
                var tmp_video_link = $(this).find('video').attr("src").replace("blob:","");
                var tmp_video_width = "100%";
                var tmp_video_height = "";

                tmp_video_content_html += '<div style="" class = " flexes video-selection selected"><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class=" importify-videos-add" src="'+tmp_video_image+'" data-video-source="'+tmp_video_link+'" data-video-width="'+tmp_video_width+'" data-video-height="'+tmp_video_height+'"><br><input type="checkbox" ></label></div>';

            }
        );
    }

    if(tmp_video_content_html.length > 0)
    {
        $("#shadow #videos").html(tmp_video_content_html);

        setVideoClick();
    }
}
function setTmallDescriptionImages(images)
{
    let main_image = "";
    let dividerAdded = false;

    function addDescDivider() {
        if (!dividerAdded && $('#shadow #importify_images .description-images-divider').length === 0) {
            $('#shadow #importify_images').append('<div class="description-images-divider"><div class="desc-divider-line"><span class="desc-divider-title">Description Images</span></div><div class="desc-divider-hint">These images below are extracted from the product description and may include unrelated content. They are unselected by default.</div></div>');
            dividerAdded = true;
        }
    }

    if($("div[class*='ItemDetail--itemDesc--']").length > 0)
    {
        $("div[class*='ItemDetail--itemDesc--']").find("img").each(
            function()
            {
                let src = "";
                
                if(typeof($(this).attr("data-src")) !== "undefined")
                {
                    src = $(this).attr("data-src");
                }
                else
                {
                   src = $(this).attr("src");
                }
                
                // Check if the image is there
                if($('#shadow #importify_images img[src="'+src+'"]').length < 1)
                {
                    let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);

                    main_image += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";

                    images.push({src:src});
                }
            }
        );

        if(main_image.length > 0)
        {
            $('#shadow #select-main-img .modal-body').append(main_image);

            return true;
        }
    }

    if(main_image.length < 1 && $("#J_DivItemDesc").length > 0)
    {
        $("#J_DivItemDesc").find("img").each(
            function()
            {
                let src = "";
                
                if(typeof($(this).attr("data-ks-lazyload")) !== "undefined")
                {
                    src = $(this).attr("data-ks-lazyload");
                }
                else if(typeof($(this).attr("data-src")) !== "undefined")
                {
                    src = $(this).attr("data-src");
                }
                else if(typeof($(this).attr("data-lazyload-src")) !== "undefined")
                {
                    src = $(this).attr("data-lazyload-src");
                }
                else
                {
                   src = $(this).attr("src");
                }
                
                // Check if the image is there
                if($('#shadow #importify_images img[src="'+src+'"]').length < 1)
                {
                    let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ src+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                    addDescDivider();
                    $('#shadow #importify_images').append(div);

                    main_image += "<img class='modal-images-importify main-image-variants' src='"+src+"' />";

                    images.push({src:src});
                }
            }
        );

        if(main_image.length > 0)
        {
            $('#shadow #select-main-img .modal-body').append(main_image);

            return true;
        }
    }

    if(main_image.length < 1 && $("div[class*='ImageTextInfo--imageTextInfo--']").length > 0)
    {
        if($("div[class*='ImageTextInfo--imageTextInfo--']").find("img.richtext-lazyload").length > 0)
        {
            $("div[class*='ImageTextInfo--imageTextInfo--']").find("img.richtext-lazyload").each(
                function()
                {
                    let tmp_image = $(this).attr("src");

                    // Check if the image is there
                    if($('#shadow #importify_images img[src="'+tmp_image+'"]').length < 1)
                    {
                        let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ tmp_image+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                        addDescDivider();
                    $('#shadow #importify_images').append(div);

                        main_image += "<img class='modal-images-importify main-image-variants' src='"+tmp_image+"' />";

                        images.push({src:tmp_image});
                    }
                }
            );
        }
        else
        {

            $("div[class*='ImageTextInfo--imageTextInfo--']").find("div.descV8-singleImage").each(
                function()
                {
                    let tmp_image = $(this).find("img").attr("src");

                    // Check if the image is there
                    if($('#shadow #importify_images img[src="'+tmp_image+'"]').length < 1)
                    {
                        let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ tmp_image+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                        addDescDivider();
                    $('#shadow #importify_images').append(div);

                        main_image += "<img class='modal-images-importify main-image-variants' src='"+tmp_image+"' />";

                        images.push({src:tmp_image});
                    }
                }
            );
        }

        if(main_image.length > 0)
        {
            $('#shadow #select-main-img .modal-body').append(main_image);

            return true;
        }

    }
    else if(main_image.length < 1 && $("div[class*='imageTextInfo--']").length > 0)
    {
        var output = "";
        if($("div[class*='imageTextInfo--']").find("img.richtext-lazyload").length > 0)
        {
            $("div[class*='imageTextInfo--']").find("img.richtext-lazyload").each(
                function()
                {
                    let tmp_image = $(this).attr("src");

                    if($(this).attr("data-src") !== undefined )
                    {
                        tmp_image = $(this).attr("data-src");
                    }

                    // Check if the image is there
                    if($('#shadow #importify_images img[src="'+tmp_image+'"]').length < 1)
                    {
                        let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ tmp_image+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                        addDescDivider();
                    $('#shadow #importify_images').append(div);

                        main_image += "<img class='modal-images-importify main-image-variants' src='"+tmp_image+"' />";

                        images.push({src:tmp_image});
                    }
                }
            );
        }
        else
        {

            $("div[class*='imageTextInfo--']").find("div.descV8-singleImage").each(
                function()
                {
                    let tmp_image = $(this).find("img").attr("src");

                    if($(this).find("img").attr("data-src") !== undefined )
                    {
                        tmp_image = $(this).find("img").attr("data-src");
                    }

                    // Check if the image is there
                    if($('#shadow #importify_images img[src="'+tmp_image+'"]').length < 1)
                    {
                        let div = '<div style="" class = "'+i+' flexes video-selection "><div class="image-hover"><button class="select-image-button importify-button-design"><i class="fa fa-check"></i> Select<span>ed</span></button></div><img class="'+i+' importify-images-add" src="'+ tmp_image+'"><br> <label style="margin-left: 25%" class="'+i+'"><input type="checkbox"  class="'+i+'"></label></div>';
                        addDescDivider();
                    $('#shadow #importify_images').append(div);

                        main_image += "<img class='modal-images-importify main-image-variants' src='"+tmp_image+"' />";

                        images.push({src:tmp_image});
                    }
                }
            );
        }

        if(main_image.length > 0)
        {
            $('#shadow #select-main-img .modal-body').append(main_image);

            return true;
        }
    }
}

function importifyGetTaobaoSpecs()
{
    var output = false;

    if($("div[class*='BaseDropsInfo--baseDropsInfo--']").length > 0)
    {
        output = "<ul>";
        $("div[class*='BaseDropsInfo--baseDropsInfo--']").find("div[class*='InfoItem--infoItem--']").each(
            function()
            {
                let tmp_spec_title = $(this).find("div[class*='InfoItem--infoItemTitle']").attr("title");
                let tmp_spec_value = $(this).find("div[class*='InfoItem--infoItemContent']").attr("title");

                output += "<li><strong>"+tmp_spec_title+"</strong>:"+tmp_spec_value+"</li>";
            }
        );

        output += "</ul>";

        return output;
    }
    else if($("div[class*='baseDropsInfo--']").length > 0)
    {
        output = "<ul>";
        $("div[class*='baseDropsInfo--']").find("div[class*='infoItem--']").each(
            function()
            {
                let tmp_spec_title = $(this).find("div[class*='infoItemTitle']").attr("title");
                let tmp_spec_value = $(this).find("div[class*='infoItemContent']").attr("title");

                output += "<li><strong>"+tmp_spec_title+"</strong>:"+tmp_spec_value+"</li>";
            }
        );

        output += "</ul>";

        return output;
    }
    else if($("div[class*='paramsWrap--']").length > 0)
    {
        output = "<ul>";
        $("div[class*='paramsWrap--']").find("div[class*='generalParamsInfoItem--']").each(
            function()
            {
                let tmp_spec_title = $(this).find("div[class*='generalParamsInfoItemTitle--']").attr("title");
                let tmp_spec_value = $(this).find("div[class*='generalParamsInfoItemSubTitle--']").attr("title");

                output += "<li><strong>"+tmp_spec_title+"</strong>:"+tmp_spec_value+"</li>";
            }
        );

        output += "</ul>";

        return output;
    }


    return output;
}

function importifyGetTaobaoOverview()
{
    var output = false;

    if($("div[class*='ImageTextInfo--imageTextInfo--']").length > 0)
    {
        output = "";
        if($("div[class*='ImageTextInfo--imageTextInfo--']").find("img.richtext-lazyload").length > 0)
        {
            $("div[class*='ImageTextInfo--imageTextInfo--']").find("img.richtext-lazyload").each(
                function()
                {
                    let tmp_image = $(this).attr("src");

                    if($(this).attr("data-src"))
                    {
                        tmp_image = $(this).attr("data-src");
                    }

                    output += "<p><img src='"+tmp_image+"' /></p>";
                }
            );
        }
        else
        {

            $("div[class*='ImageTextInfo--imageTextInfo--']").find("div.descV8-singleImage").each(
                function()
                {
                    let tmp_image = $(this).find("img").attr("src");

                    if($(this).find("img").attr("data-src"))
                    {
                        tmp_image = $(this).find("img").attr("data-src");
                    }
                    output += "<p><img src='"+tmp_image+"' /></p>";
                }
            );
        }

        return output;
    }
    else if($("div[class*='imageTextInfo--']").length > 0)
    {
        output = "";
        if($("div[class*='imageTextInfo--']").find("img.richtext-lazyload").length > 0)
        {
            $("div[class*='imageTextInfo--']").find("img.richtext-lazyload").each(
                function()
                {
                    let tmp_image = $(this).attr("src");

                    if($(this).attr("data-src"))
                    {
                        tmp_image = $(this).attr("data-src");
                    }

                    output += "<p><img src='"+tmp_image+"' /></p>";
                }
            );
        }
        else
        {

            $("div[class*='imageTextInfo--']").find("div.descV8-singleImage").each(
                function()
                {
                    let tmp_image = $(this).find("img").attr("src");

                    if($(this).find("img").attr("data-src"))
                    {
                        tmp_image = $(this).find("img").attr("data-src");
                    }
                    output += "<p><img src='"+tmp_image+"' /></p>";
                }
            );
        }

        return output;
    }

    return output;
}

// SPA navigation detection for Tmall and Taobao
setInterval(function() {
    var currentUrl = window.location.href;
    var isTmall = currentUrl.indexOf('tmall') > -1;
    var isTaobao = currentUrl.indexOf('taobao') > -1;
    if(!isTmall && !isTaobao) return;

    var isProduct = currentUrl.indexOf('item.htm') > -1;
    if(!isProduct) return;

    // URL changed — new product via SPA navigation
    if(currentUrl !== tmallTaobaoLastUrl) {
        tmallTaobaoLastUrl = currentUrl;
        localStorage.removeItem("importify_taobao_json");
        $('#addBtnCon').remove();
        $('.importify-add-button-page').remove();
        $('#shadow').remove();
        if(isTmall) {
            initTmallProduct();
        } else {
            initTaobaoProduct();
        }
        return;
    }

    // Button removed by page re-render — re-add it
    if(!$('#shadow').length && !$('#addBtnCon').length && !$('.importify-add-button-page').length) {
        addBtn();
    }
}, 2000);
