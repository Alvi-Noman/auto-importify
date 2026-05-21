$.urlParam = function (name) {
    var results = new RegExp('[\?&]' + name + '=([^&#]*)').exec(href);
    if(results)
        return results[1] || 0;
    return  false;
};
if(href.indexOf('trade.aliexpress.com/orderList.htm') > -1 || href.indexOf('trade.aliexpress.com/order_list.htm') > -1) {
    //if($('button[button_action="logisticsTracking"]').length) {
        $.get(chrome.runtime.getURL('/aliexpressOrederTracking.html'), function(data) {
            $('body .container .row:first > div:last .grid-col-container').eq(3).find('> div:last').prepend(data);
            $('#importify-oredr-tracking label > img').attr('src', chrome.runtime.getURL("icons/icon48.png"))
        });
    //}
}
else if(href.indexOf('icashier.alipay.com/payment/checkout.htm?orderId') > -1) {
    if( $('.order-no').length) {
        var orderId = $('.order-no').text().trim();
        chrome.storage.sync.get('catchKey', function (order) {
            chrome.runtime.sendMessage({
                command : "importifyAliexpresAddOreders",
                catchKey: order.catchKey,
                orderId: orderId
            },function (result) {});
        });
    }
} else if(href.indexOf('shoppingcart.aliexpress.com/order/payOnlineSuccess.htm?orderIds') > -1) {
    var orderIds =  $.urlParam('orderIds');
    if(orderIds.length) {
        orderIds = orderIds.split(',');
        for(var i in orderIds) {
            var orderId = orderIds[i];
            if(orderId !== undefined && orderId.length) {
                chrome.storage.sync.get('catchKey', function (order) {
                    chrome.runtime.sendMessage({
                        command : "importifyAliexpresAddOreders",
                        catchKey: order.catchKey,
                        orderId: orderId
                    },function (result) {
                        // console.log(result)
                    });
                })
            }
        }
    }
}
else if(href.indexOf('aliexpress.com/order/pay_online_result.htm') > -1) {
    if( $('div.channel-other').length) {
        var order_link = $('div.channel-other').find('a:first').attr('href');
        if(order_link.length) {
            var orderId = order_link.match(/orderId=([^&]+)/)[1];
            chrome.storage.sync.get('catchKey', function (order) {
                chrome.runtime.sendMessage({
                    command : "importifyAliexpresAddOreders",
                    catchKey: order.catchKey,
                    orderId: orderId
                },function (result) {});
            });
        }

    }
}

$('body').on('click', '#importify-oredr-tracking #importify-get-this-page', function () {
    var importifyAliexpresOreders = [];
    if($('button[button_action="logisticsTracking"]').length) {
        $('button[button_action="logisticsTracking"]').each(function () {
            if($(this).attr('orderid') !== undefined){
                importifyAliexpresOreders.push({id : $(this).attr('orderid'), name: ''});
            }
        });
    }if($('.order-body').length){
        $('.order-body').each(function () {
            if($(this).find('.order-status span').text().trim() ==  'Finished' ){
                importifyAliexpresOreders.push({id : $(this).find('button[button_action="reAddToCart"]').attr('orderid'), name: ''});
            }
        })
    }

    if(importifyAliexpresOreders.length) {
        // $(this).find('img').attr('src', chrome.runtime.getURL('icons/loading.gif'));
        $(this).find('img').fadeIn();
        sendAjax(0, importifyAliexpresOreders, $(this).find('img'));
    }

});
var r = function () {
    i("a.ui-goto-page").on("click", function (e) {
        e.preventDefault();
        var t = i(this).attr("pageno");
        if (t) {
            n(t)
        }
    });
    i("#btnGotoPageNum").on("click", function (e) {
        e.preventDefault();
        var t = i("#gotoPageNum").val();
        var r = /^[1-9][0-9]*$/;
        if (r.test(t)) {
            n(t)
        } else {
            i("#gotoPageNum").val("")
        }
    })
};

function sendAjax(i, importifyAliexpresOreders, $e) {
    var url = "https://ilogisticsaddress.aliexpress.com/ajax_logistics_track.htm?orderId="+importifyAliexpresOreders[i].id;
    $.ajax({
        url: url,
        type : "GET",
        dataType:"json",
        /*    contentType:"text/javascript",
         async:false,*/
        success: function (result) {},
        error:function (result) {
            result = result.responseText;
            result = result.slice(result.indexOf('({')+1);
            result = result.slice(0, result.indexOf('})')+1);
            try {
                result = JSON.parse(result);
            } catch (e) {
                if(i< importifyAliexpresOreders.length -1 ) {
                    i++;
                    setTimeout(sendAjax(i, importifyAliexpresOreders, $e), 100);
                } else {
                    $e.fadeOut();
                    chrome.runtime.sendMessage({
                    command : "importifyAliexpresOreders",
                    result: JSON.stringify(importifyAliexpresOreders)
                    },function (result) {});
                }
            }
            if(!$.isEmptyObject(result) && result.hasOwnProperty('tracking') && !$.isEmptyObject(result.tracking)) {
                result = result.tracking[0];
                if(result.hasOwnProperty('mailNo') && !$.isEmptyObject(result.mailNo)) {
                    importifyAliexpresOreders[i].name = result.mailNo;
                    if(i< importifyAliexpresOreders.length -1 ) {
                        i++;
                        setTimeout(sendAjax(i, importifyAliexpresOreders, $e), 100);
                    } else {
                        $e.fadeOut();
                         chrome.runtime.sendMessage({
                         command : "importifyAliexpresOreders",
                         result: JSON.stringify(importifyAliexpresOreders)
                         },function (result) {});
                    }
                }
            }
        }
    });
}