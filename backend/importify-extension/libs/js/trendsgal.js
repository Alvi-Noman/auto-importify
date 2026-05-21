class trendsgal extends Site {

    loadImages() {
        let images = [];
        if($('.js_scrollableDiv .thumbnail_list img').length){
            $('.js_scrollableDiv .thumbnail_list img').each(function () {
                if($(this).attr('bigimg')){
                    images.push({
                        src: $(this).attr('bigimg')
                    })
                }
            })
        }
        return images;
    }

    setProductData() {
        var _data = importifyExtractProductData();
        this.title = _data.title || $('.titleMask').text().trim();
        this.images = this.loadImages();
        if(!this.images.length && _data.images.length) this.images = _data.images;
        this.price = _data.price || $('#unit_price').text().replace(/[!"#£₹$CDNAB¥EF¥Krčzł₪G₱HIJLMOPQR฿STUVWXYZ%&'()*+,\/:;<=>?@[\\\]^`{|}~]/g,"").trim();
        this.description = _data.description || $('.xxkkk').html();
        this.sku = _data.sku || '';
        this.vendor = _data.vendor || '';
        super.setProductData();
    }
    getOptionsAndImages(){

        let map = [];
        let options = [];

        if($('.pro_property li').length){
            $('.pro_property li').each(function () {
                    if($(this).find('.choose_color').length){
                        var option = {
                            name : 'Color',
                            values : []
                        };
                        $(this).find('.choose_color #js_property_color .item').each(function () {
                            option.values.push($(this).attr('data-value'));
                            let obj = {
                                val : $(this).attr('data-value'),
                                img : $(this).find('img').attr('data-bigimg')
                            };
                            map.push(obj);
                        })
                        options.push(option);
                    }

                    if($(this).find('.choose_size').length){
                        var option = {
                            name : 'Size',
                            values : []
                        };
                        $(this).find('#js_property_color .item').each(function () {
                            option.values.push($(this).attr('data-value'));
                        });
                        options.push(option);
                    }
            })
        }
        this.optionsAndImages = {options : options, map : map};
    }
}
if(href.includes('trendsgal.com')) {
        $(document).ready(function() {
            new trendsgal()
        });
}