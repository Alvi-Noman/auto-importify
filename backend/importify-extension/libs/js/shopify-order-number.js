if(href.indexOf('myshopify.com/admin/orders/') > -1) {
    chrome.storage.sync.get('store', function (data) {
        if(data.store == window.location.host) {
            $data = window.location.pathname.split('orders/');
            $id = '';
            if($data.length > 1) {
                $id = $data[1].split('/fulfill_and_ship')[0];
            }
            var urlData = window.location.href.split('?')
            urlData =  urlData[urlData.length-1];
            var order_key = urlData.split('=');
            order_key=order_key[order_key.length-1];

            if($id.length) {
                chrome.runtime.sendMessage({command : "importifyGetOreders", orderId: $id, order_key:order_key}, function (result) {
                    if(result) {
                        localStorage.setItem('orderProductNumber', result);
                        if(window.location.href.indexOf('fulfill_and_ship') > -1) {
                            var interval = setInterval(function () {
                                if($('input[data-bind="trackingNumber"]').length) {
                                    clearInterval(interval);
                                    $('input[data-bind="trackingNumber"]').val(result);
                                }
                            }, 500);
                        } else {
                            $('html').on('click', '.unfulfilled-card__action', function () {
                                var intervalPage = setInterval(function () {
                                    if(window.location.href.indexOf('fulfill_and_ship') > -1) {
                                        clearInterval(intervalPage);
                                        var interval = setInterval(function () {

                                            if ($('input[data-bind="trackingNumber"]').length) {
                                                clearInterval(interval);
                                                $('input[data-bind="trackingNumber"]').val(localStorage.getItem('orderProductNumber'));
                                            }
                                        }, 500);
                                    }
                                }, 1500);

                            });
                        }
                    }
                });
            }
        }
    });
}