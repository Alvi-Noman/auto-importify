class Rosegal extends Site {

    loadImages() {
        let images = [];
        if($('.goods_imgshow_thumb_wrap ul li').length){
            $('.goods_imgshow_thumb_wrap ul li').each(function () {
                if($(this).attr('data-zoomimg') !=undefined){
                    images.push({
                        src: $(this).attr('data-zoomimg')
                    })
                }

            })
        }
        return images;
    }

    setProductData() {
        var _data = importifyExtractProductData();

        this.title = _data.title || $('#js_goodTitle').text().trim();
        this.images = this.loadImages();
        if(!this.images.length && _data.images.length) this.images = _data.images;
        this.price = _data.price || $('meta[property="product:price:amount"]').attr('content');
        this.sku = _data.sku || '';
        this.vendor = _data.vendor || '';

        let desc_index = 0;

        $(".goods-des .js_goodsDesTab li").each(
            function()
            {
                if($(this).text().toLowerCase().indexOf("description") > -1)
                {
                    desc_index = $(this).parent().find("li").index(this);
                }
            }
        );


        var desc = $($(".goods-des div.content")[desc_index]).find(".xxkkk").first().html()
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

        if($('div[id*="select-attr-"]').length){
            $('div[id*="select-attr-"]').each((key, elem) => {
                let option = {
                    name : $(elem).attr('data-type'),
                    values : []
                };
                if($(elem).find('a').length){
                    $(elem).find('a').each((optValKey, optValue)=>{
                        if($(optValue).attr('title') != undefined)
                        {
                            var optVal = $(optValue).attr('title');
                            
                            if(optVal.length < 1)
                            {
                                optVal = option.name+" "+(option.values.length+1);
                            }

                            if(optVal.indexOf('|') > -1){
                                optVal = optVal.replace('|', '')
                            }
                            option.values.push(optVal)
                        }

                    })
                }
                options.push(option)

            })
        }
        this.optionsAndImages = {options : options, map : map};
    }

}


if(window.location.href.indexOf('rosegal')>-1){
    var url = window.location.href.split('g_');
    if(url[1] != undefined){
        var ka = url[1].split('.')[0]
        if(ka.length){
            new Rosegal();
        }
    }

}