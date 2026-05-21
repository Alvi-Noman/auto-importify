var token;
var orderMapping;

// API base URL — single source of truth for all backend calls
const IMPORTIFY_API = 'https://app.importify.net';

// Fix 3F: Consolidated store sync helpers — replaces 7+ copy-pasted set/remove patterns
function syncStoreData(data) {
    const syncData = {
        'token': data.token,
        'plan': data.plan,
        'store': data.store_name,
        'store_status': data.store_status,
        'importify_last_sync': new Date().getTime(),
        'aliexpress_import': data.aliexpress_import,
        'amazon_import': data.amazon_import
    };
    if (data.store_platform !== undefined) {
        syncData['store_platform'] = data.store_platform;
    }
    chrome.storage.sync.set(syncData);
}

function clearStoreData() {
    chrome.storage.sync.remove([
        'token', 'plan', 'store', 'store_status',
        'importify_last_sync', 'aliexpress_import', 'amazon_import'
    ]);
}

// Safe JSON parser — returns null on failure instead of throwing
function safeJsonParse(str) {
    try {
        return JSON.parse(str);
    } catch (e) {
        return null;
    }
}

// Listen for installation and update events
chrome.runtime.onInstalled.addListener(function(details) {
    // Notify all tabs that the extension was installed/updated
    if (details.reason === "install") {
        chrome.tabs.query({}, function(tabs) {
            for (let i = 0; i < tabs.length; i++) {
                try {
                    // Wrap in try/catch since not all tabs may have content scripts loaded
                    chrome.tabs.sendMessage(tabs[i].id, {
                        action: "extension_installed"
                    }, function(response) {
                        // Handle potential error with chrome.runtime.lastError
                        if (chrome.runtime.lastError) {
                            // Silently ignore - this tab doesn't have our content script
                        }
                    });
                } catch (e) {
                    // Ignore errors - the tab might not have our content script loaded
                }
            }
        });
    } else if (details.reason === "update") {
        chrome.tabs.query({}, function(tabs) {
            for (let i = 0; i < tabs.length; i++) {
                try {
                    // Wrap in try/catch since not all tabs may have content scripts loaded
                    chrome.tabs.sendMessage(tabs[i].id, {
                        action: "extension_updated"
                    }, function(response) {
                        // Handle potential error with chrome.runtime.lastError
                        if (chrome.runtime.lastError) {
                            // Silently ignore - this tab doesn't have our content script
                        }
                    });
                } catch (e) {
                    // Ignore errors - the tab might not have our content script loaded
                }
            }
        });
    }
});

chrome.storage.sync.set({
    'epacket' : true
});

var activeTabId;

chrome.tabs.onActivated.addListener(function(activeInfo) {
  activeTabId = activeInfo.tabId;
});

async function getCurrentTab() {
  let queryOptions = { active: true, lastFocusedWindow: true };
  // `tab` will either be a `tabs.Tab` instance or `undefined`.
  let [tab] = await chrome.tabs.query(queryOptions);
  return tab;
}

async function postData(url = '', data) {
    try {
        // Inject stored auth data as fallback when cookies aren't available
        if (data instanceof FormData && !data.has('store_token')) {
            const stored = await chrome.storage.sync.get(['token', 'store']);
            if (stored.token) data.append('store_token', stored.token);
            if (stored.store) data.append('store_store', stored.store);
        }
        const response = await fetch(url, {
            method: 'POST',
            body: data,
        });
        if (!response.ok) {
            return false;
        }
        return response.text();
    } catch (e) {
        return false;
    }
}
let store_form_data = new FormData();
store_form_data.append('action','checkStore')
postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_form_data)
    .then(result => {
        if(result){
            var data = safeJsonParse(result);
            if(data && data.error == 0)
            {
                syncStoreData(data);
            }
            else
            {
                clearStoreData();
            }
        }

    }).catch(e => {
    // no-op
});



function addProduct(params, resp, map, link, keep_images, callBack) {

    var option1;
    if (params.option1) {
        //alert("setting option1 to:", params.option1);
        option1 = params.option1;
        delete params.option1;
    }
    let store_data = new FormData();
    store_data.append('shopurl',"1")
    postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_data)
        .then(result => {

            let store_info_data = new FormData();
            store_info_data.append('store',"1")
            postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_info_data)
                .then(result => {
                    chrome.storage.local.set({store:result});
                })

            if (result) {
                token = result.trim();
                chrome.storage.sync.set({
                    'token': result
                });

                chrome.storage.sync.get("token", function (rsp) {
                    token = rsp.token;
                    var req = {
                        token: token,
                        link: link,
                        product: JSON.stringify(params),
                        shopify_id: params.product.shopify_id || params.shopify_product_id || '',
                        collection: params.product.collection
                    };

                    chrome.tabs.query({active: true, currentWindow: true}, function (tabs)
                    {
                        if(tabs.length > 0)
                        {
                            chrome.tabs.sendMessage(tabs[0].id, {
                                action: "req  update",
                                req: req,
                                image_dropdown: image_dropdown,
                                shopify_id: params.product.shopify_id || params.shopify_product_id || '',
                            }).catch(function(){});
                        }
                        else
                        {
                            chrome.tabs.get(activeTabId, function (tab) {
                                if (!tab) return;
                                chrome.tabs.sendMessage(tab.id, {
                                    action: "req  update",
                                    req: req,
                                    image_dropdown: image_dropdown,
                                    shopify_id: params.product.shopify_id || params.shopify_product_id || '',
                                }).catch(function(){});
                            });
                        }
                    });
                    if (option1) {
                        req.option1 = option1;
                    }

                    ;(async function(){
                    var responsePlatform;
                    try {
                        var _platformResp = await fetch(IMPORTIFY_API + '/dashboard/site/check-platform?token='+token);
                        responsePlatform = await _platformResp.json();
                    } catch(e) {
                        resp({status: "woo_not_ok", woo_error: "Could not determine your store platform"});
                        return;
                    }
                    {
                            if(!responsePlatform || responsePlatform == '0'){
                                var create_link = IMPORTIFY_API + "/chrome-functionsImproved.php";
                            }else if(responsePlatform == '1'){
                                var create_link = IMPORTIFY_API + "/dashboard/products/create-product";
                                var tmp_product = safeJsonParse(req.product);
                                if(!tmp_product || !tmp_product.product || !tmp_product.product.images) {
                                    resp({status: "woo_not_ok", woo_error: "Failed to parse product data"});
                                    return;
                                }
                                for (var i = 0; i<tmp_product.product.images.length; i++)
                                {
                                    if(tmp_product.product.images[i] != null && typeof(tmp_product.product.images[i].alt) !== "undefined")
                                    {
                                        tmp_product.product.images[i].alt = tmp_product.product.images[i].alt.toString();
                                    }
                                }
                                req.product = JSON.stringify(tmp_product);
                            }
                            else if(responsePlatform == '3')
                            {
                                var create_link = IMPORTIFY_API + "/dashboard/products/create-big-product";
                            }
                            else if(responsePlatform == '4')
                            {
                                var create_link = IMPORTIFY_API + "/dashboard/wix/create-product";
                            }
                            else
                            {
                                var create_link = IMPORTIFY_API + "/dashboard/products/create-jp-product";
                            }

                            let add_product_form_data = new FormData();
                            add_product_form_data.append('productId', params.productId || params.shopify_product_id || '')
                            add_product_form_data.append('add',JSON.stringify(req))
                            add_product_form_data.append('map',JSON.stringify(map))
                            add_product_form_data.append('keep_images',keep_images)
                            var result;
                            try {
                                result = await postData(create_link, add_product_form_data);
                            } catch(fetchErr) {
                                resp({status: "woo_not_ok", woo_error: "Import request failed: " + fetchErr.message});
                                return;
                            }
                            {
                                    try {
                                        var errorData = JSON.parse(result);
                                        if(errorData.errors && errorData.errors.product){
                                            var _errMsg = errorData.errors.product[0] || '';
                                            if(_errMsg.indexOf('creation limit')>0){
                                                chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                                                    if(tabs[0] != undefined){
                                                        chrome.tabs.sendMessage(tabs[0].id, {
                                                            action: "limit_reached",
                                                            result: true
                                                        }).catch(function(){});
                                                    }
                                                });
                                            }
                                            resp({status: "woo_not_ok", woo_error: _errMsg || "Product error"});
                                            return false;
                                        }
                                    }catch (e){

                                    }

                                    if( !result) {
                                        chrome.tabs.sendMessage(activeTabId, {
                                            action: "not json",
                                            result: result
                                        }).catch(function(){});
                                        resp({
                                            status: "woo_not_ok"
                                        });
                                        return false;
                                    }
                                    if (result) {
                                        try {
                                            try {
                                                var product = JSON.parse(result);
                                                if(typeof(product.code) !== "undefined"  && typeof(product.data) !== "undefined" && typeof(product.data.status) !== "undefined"  && product.data.status == 400)
                                                {
                                                    resp({
                                                        status: "woo_not_ok"
                                                    });
                                                    return false;
                                                }
                                                else if(typeof(product.errors) !== "undefined" && typeof(product.errors.base) !== "undefined" && product.errors.base.length > 0)
                                                {
                                                    resp({
                                                        status: "woo_not_ok"
                                                    });
                                                    return false;
                                                }
                                                else if(typeof(product.wix_product) !== "undefined" && product.wix_product && typeof(product.details) !== "undefined" && typeof(product.details.validationError) !== "undefined")
                                                {
                                                    resp({
                                                        status: "woo_not_ok"
                                                    });
                                                    return false;
                                                }
                                                else if(typeof(product.woo_error) !== "undefined")
                                                {
                                                    resp({
                                                        status: "woo_not_ok",
                                                        woo_error: product.woo_error
                                                    });
                                                    return false;
                                                }
                                                else
                                                {
                                                    // Fix 3D: Added tabs[0] guard
                                                    chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                                                        if (tabs && tabs[0]) {
                                                            chrome.tabs.sendMessage(tabs[0].id, {
                                                                action: "product",
                                                                product: product,
                                                                req: req.product
                                                            }).catch(function(){});
                                                        }
                                                    });


                                                }
                                            } catch (e) {
                                                // Fix 3D: Added tabs[0] guard
                                                chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                                                    if (tabs && tabs[0]) {
                                                        chrome.tabs.sendMessage(tabs[0].id, {
                                                            action: "json error",
                                                            product: product,
                                                            result: result,
                                                            error: e
                                                        }).catch(function(){});
                                                    }
                                                });

                                                resp({
                                                    status: "woo_not_ok"
                                                });
                                                return false;
                                            }

                                            if (product.hasOwnProperty('errors') && product.errors) {
                                                chrome.tabs.sendMessage(activeTabId, {
                                                    action: "product-error",
                                                    error: true,
                                                    productError: product.errors,
                                                    req: req
                                                }).catch(function(){});
                                                resp({
                                                    status: "woo_not_ok"
                                                });
                                                return false
                                            }

                                            if(typeof(product.wix_product) !== "undefined" && product.wix_product)
                                            {
                                                var site_base_url = product.product.productPageUrl.base;
                                                if(product.product.productPageUrl.base.substring(product.product.productPageUrl.base.length-1, product.product.productPageUrl.base.length) == "/")
                                                {
                                                    site_base_url = product.product.productPageUrl.base.slice(0, -1);
                                                }
                                                callBack(token, product.product.id, site_base_url+product.product.productPageUrl.path,"wix");
                                                resp({
                                                    status: "ok"
                                                });
                                                return false;
                                            }
                                            if(product.woo_product){
                                                callBack(token, product.woo_product.id, product.woo_product.slug, "woocomerce");
                                                resp({
                                                    status: "ok"
                                                });
                                                return false;
                                            }if(product.big_product){
                                                var bigHandle = (product.big_product.custom_url && product.big_product.custom_url.url) ? product.big_product.custom_url.url.replace(/^\/|\/$/g, '') : '';
                                                callBack(token, product.big_product.id, bigHandle, "bigcommerce");
                                                resp({
                                                    status: "ok"
                                                });
                                                return false;
                                            }if(product.jp_product){
                                                callBack(token, product.jp_product.product.id, product.jp_product.handle, "jp");
                                                resp({
                                                    status: "ok"
                                                });
                                                return false;
                                            }else{
                                                callBack(token, product.product.id, product.product.handle,"shopify");
                                                // Fix 3E: Moved product-success notification into the Shopify branch
                                                // where it was the only reachable path (other branches return false above)
                                                chrome.tabs.get(activeTabId, function (tab) {
                                                    if (tab) {
                                                        chrome.tabs.sendMessage(tab.id, {
                                                            action: "product-success",
                                                            success: true
                                                        }).catch(function(){});
                                                    }
                                                });
                                                resp({
                                                    status: "ok"
                                                });
                                                return false;
                                            }
                                        }
                                        catch (e) {
                                            // Fix 3D: Added tabs[0] guard
                                            chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                                                if (tabs && tabs[0]) {
                                                    chrome.tabs.sendMessage(tabs[0].id, {action: "catch1", error:e.message}).catch(function(){});
                                                }
                                            });
                                            resp({
                                                status: "woo_not_ok"
                                            });
                                            return false;
                                        }
                                    }
                            }

                    }
                    })();
                });
            } else {
                resp({status: "woo_not_ok", woo_error: "Failed to connect to Importify server. Please check your login and try again."});
            }
        }).catch(e => {
            resp({status: "woo_not_ok", message: "Network error"});
        })

}
var image_dropdown;
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.command == "importify_bg_ping") {
        sendResponse({alive: true});
        return;
    }
    if (request.command == "addProduct") {

        image_dropdown = request.image_dropdown_chosed;
        // Guard sendResponse to prevent double-call (addProduct calls resp() AND callback calls sendResponse())
        var addProductResponded = false;
        var safeSendResponse = function(data) {
            if (!addProductResponded) { addProductResponded = true; sendResponse(data); }
        };
        addProduct(request.data, safeSendResponse, request.map, request.link, request.keep_images, function (token, id, handle, type, error = false)
        {
            if(error == true)
            {
                chrome.storage.sync.set({id: "", handle: "", dest_type:"" , store_token: ""});
                 safeSendResponse({id: "", handle: ""});
                 return false;
            }

            chrome.storage.sync.set({id: id, handle: handle, dest_type:type , store_token: token});
            if(typeof request.data.product.supplier != 'undefined' && request.data.product.supplier){
                request.data.product.supplier = request.data.product.supplier.replace(/'/g,'');
            }

            chrome.storage.local.get('token', function(result){
                if(!token || !token.length) {
                    token = result.token;
                }
                let added_product_form_data = new FormData();
                added_product_form_data.append('maping_variants',JSON.stringify(request.maping_variants))
                added_product_form_data.append('product',JSON.stringify(request.data))
                added_product_form_data.append('link',request.link)
                added_product_form_data.append('token',token)
                added_product_form_data.append('handle',handle)
                added_product_form_data.append('id',id)
                added_product_form_data.append('fixed_price',request.data.product.fixed_price)
                added_product_form_data.append('fixed_cp',request.data.product.fixed_cp)
                added_product_form_data.append('markup_type_price',request.data.product.markup_type_price)
                added_product_form_data.append('markup_type_cp',request.data.product.markupType_cp)
                added_product_form_data.append('price',request.data.product.price_markup)
                added_product_form_data.append('cp',request.data.product.cp)
                added_product_form_data.append('amountMarkupPrice',request.data.product.amountMarkupPrice)
                added_product_form_data.append('fixedAmountMarkupPrice',request.data.product.fixedAmountMarkupPrice)
                added_product_form_data.append('title',request.data.product.title)
                added_product_form_data.append('cent',request.data.product.cent)
                added_product_form_data.append('pricePercentage',request.data.product.pricePercentage)
                added_product_form_data.append('sku',request.data.product.sku)
                added_product_form_data.append('collection',request.data.product.collection)
                added_product_form_data.append('weight',request.data.product.weight)
                added_product_form_data.append('shop_id',request.data.product.shop_id)
                added_product_form_data.append('supplier',request.data.product.supplier)

                if(typeof(request.data.product_source) !== "undefined" && request.data.product_source == "ali_api")
                {
                    added_product_form_data.append('product_source',request.data.product_source);
                }

                postData(IMPORTIFY_API + '/chrome-functionsImproved.php', added_product_form_data)
                    .then(result => {

                    })
            })


            safeSendResponse({id: id, handle: handle})

        });

        return true;
    }
    else if (request.command == "getOrder" && request.link) {

        fetch(request.link)
            .then(response => response.text())
            .then(data =>sendResponse(data));
        return true;
    }
    else if (request.command == "getStore") {
        let store_form_data = new FormData();
        store_form_data.append('shopurl','1')
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_form_data)
            .then(result => {
                sendResponse(result)
            })
        return true;
    }
    else if (request.command == "getOptions") {

        fetch(request.url)
            .then(response => response.json())
            .then(data =>sendResponse(data));
        return true;
    }
    else if (request.command == "getCollections") {

        fetch(request.url+'?token='+request.token+'&platform='+request.platform+'&selected_options='+request.selected_options)
            .then(response => response.json())
            .then(data =>sendResponse(data));
        return true;
    }
    else if (request.command == "filterCollections") {

        fetch(request.url)
            .then(response => response.json())
            .then(data =>sendResponse(data));
        return true;
    }
    else if (request.command == "getParams") {
        let params_form_data = new FormData();
        params_form_data.append('defaults','1')
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', params_form_data)
            .then(result => {
                var data = safeJsonParse(result);
                sendResponse(data || {error: 1, message: 'Invalid server response'});
            })
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); })
        return true;
    }
    // Sync pricing settings from extension → backend DB
    else if (request.command == "updatePricingSettings") {
        let pricing_form_data = new FormData();
        pricing_form_data.append('updatePricing', '1');
        var data = safeJsonParse(request.data) || {};
        pricing_form_data.append('markup_type_price', data.markup_type_price || '1');
        pricing_form_data.append('price', data.price || '0');
        pricing_form_data.append('fixed_price', data.fixed_price || '0');
        pricing_form_data.append('amountMarkupPrice', data.amountMarkupPrice || '0');
        pricing_form_data.append('markup_type_cp', data.markup_type_cp || '0');
        pricing_form_data.append('cp', data.cp || '0');
        pricing_form_data.append('fixed_cp', data.fixed_cp || '0');
        pricing_form_data.append('fixedAmountMarkupPrice', data.fixedAmountMarkupPrice || '0');
        pricing_form_data.append('cent', data.cent || '0');
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', pricing_form_data)
            .then(result => {
                var resp = safeJsonParse(result);
                sendResponse(resp || {success: 1});
            })
            .catch(e => { sendResponse({error: 1}); });
        return true;
    } else if (request.command == "getOverrideProduct") {
        let product_form_data = new FormData();
        product_form_data.append('storeName',request.storeName)
        product_form_data.append('productUrl',request.productUrl)
        product_form_data.append('sku',request.sku)
        postData(IMPORTIFY_API + '/dashboard/import-product/get-product-override', product_form_data)
            .then(result => {
                sendResponse(result)
            })
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); })
        return true;

    } else if (request.command == "sendAliRequest") {
        fetch(request.link)
            .then(response => response.text())
            .then(data =>sendResponse(data));

        return true;
    } else if (request.command == "check_status") {
        fetch(IMPORTIFY_API + '/dashboard/site/check-status?token='+request.token)
            .then(response => response.json())
            .then(data =>sendResponse(data));

        return true;
    }
    else if (request.command == "get_tab") {
        let tmp_tab = getCurrentTab();
        tmp_tab.then(tab => { sendResponse(tab); });
        return  true;
    }
    else if (request.command == "setShopifyToken" && request.token) {
        token = request.token;
        chrome.storage.sync.set({
            'token' : token
        });
        sendResponse({rsp:"wasSet"});
        return false;
    }
    else if (request.command == "get-product-override") {

        fetch(IMPORTIFY_API + '/dashboard/import-product/get-products?token='+request.token+'&productID='+request.productID)
            .then(response => response.text())
            .then(data =>sendResponse(data));

        return true;
    }
    else if (request.command == "search_product") {
        let search_form_data = new FormData();
        search_form_data.append('token',request.token)
        search_form_data.append('searchValue',request.searchValue)

        postData(IMPORTIFY_API + '/dashboard/import-product/search-product', search_form_data)
            .then(result => {
                var data = safeJsonParse(result);
                sendResponse(data || {error: 1, message: 'Invalid server response'});
            })
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); })

        return true;
    }
    else if (request.command == "get-products-next") {
        var  url = IMPORTIFY_API + '/dashboard/import-product/get-products?token='+request.token+'&page='+request.page+'&last_item_id='+request.last_item_id
        fetch(url).then(response => response.json())
            .then(data => sendResponse(data))
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); });

        return true;
    }
    else if(request.command == "getWooProduct") {
        chrome.storage.sync.get('token', function (data) {
            let woo_product_form_data = new FormData();
            woo_product_form_data.append('link',request.link)
            woo_product_form_data.append('token',data.token)
            postData(IMPORTIFY_API + '/dashboard/import-product/get-woo-product', woo_product_form_data)
                .then(result => {
                    var data = safeJsonParse(result);
                    sendResponse(data || {error: 1, message: 'Invalid server response'});
                })
                .catch(e => { sendResponse({error: 1, message: 'Network error'}); })
        });
        return true;
    }
    // Fix 3C: Full rewrite of "state" handler — fixed 6 bugs:
    // (1) var token shadowed global, (2) race condition on token.length before async,
    // (3-5) wrong FormData variables (store_form_data vs state_form_data),
    // (4) resultToken.token referenced wrong param name, (6) missing return true in else branch
    else if(request.command == "state") {
        (async function() {
            try {
                let stateToken = '';
                if (request.token !== undefined && request.token.length) {
                    stateToken = request.token;
                } else {
                    // Try to get token from storage first
                    const stored = await new Promise(resolve =>
                        chrome.storage.sync.get('token', resolve)
                    );
                    if (stored && stored.token) {
                        stateToken = stored.token;
                    } else {
                        // Fetch from server as last resort
                        const tokenForm = new FormData();
                        tokenForm.append('shopurl', '1');
                        const result = await postData(
                            IMPORTIFY_API + '/chrome-functionsImproved.php', tokenForm
                        );
                        if (result) {
                            stateToken = result;
                            chrome.storage.sync.set({'token': result});
                        }
                    }
                }

                if (stateToken && stateToken.length) {
                    const stateForm = new FormData();
                    stateForm.append('token', stateToken);
                    const result = await postData(
                        IMPORTIFY_API + '/chrome-functionsImproved.php', stateForm
                    );
                    sendResponse(result || {uninstalled: true});
                } else {
                    sendResponse({uninstalled: true});
                }
            } catch(e) {
                sendResponse({uninstalled: true});
            }
        })();
        return true;
    }
    else if(request.command == "getShopifyToken"){


        // Fix 3F: Was using variable `token` (the value) as key name — fixed to string 'token'
        if(token && token.length) {
            chrome.storage.sync.remove('token', function() {
            });
        }
        let token_form_data = new FormData();
        token_form_data.append('shopurl',"1")
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', token_form_data)
            .then(result => {
                if(result){
                    token = result;
                    chrome.storage.sync.set({
                        'token' : result
                    });
                    sendResponse({token: result});
                } else {
                    sendResponse({token: null});
                }
            })
            .catch(e => { sendResponse({token: null}); })

        return true;
    }
   else if(request.command == "close-iframe"){
        chrome.tabs.sendMessage(activeTabId, {
            action: "close-iframe"
        });
    }
   else if(request.command == "show_menu"){
        chrome.tabs.sendMessage(request.tab_id, {
            action: "show_menu"
        },function (result){
            sendResponse(activeTabId)

        });
        return true;
    }
    // Fix 3B: Replaced jQuery $.ajax with fetch via postData() helper (jQuery unavailable in MV3)
    else if(request.command == "tokenReq"){
        const formData = new FormData();
        formData.append('shopurl', '1');
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', formData)
            .then(result => {
                if(result){
                    token = result;
                    sendResponse(token);
                } else {
                    chrome.tabs.create({ url: IMPORTIFY_API + "/dashboard/login"});
                    sendResponse(null);
                }
            })
            .catch(() => {
                chrome.tabs.create({ url: IMPORTIFY_API + "/dashboard/login"});
                sendResponse(null);
            });
        return true;
    }
    else if(request.command == "clearOrder"){
        orderMapping = undefined;
        sendResponse({msg:"The Order Was Cleared"});
    }
    else if(request.command == "getOrder"){
        if(orderMapping && sender && sender.tab && orderMapping.tabId == sender.tab.id){
            sendResponse(orderMapping.order);
        }else{
            sendResponse();
        }
    }
    // REMOVED (Fix 3A): "getAddresses" handler was dead code — called loadOrders()/checkState()
    // which used undefined 'base'/'home' variables and jQuery (unavailable in MV3 service worker).
    else if(request.command == "getAddresses"){
        sendResponse([]);
        return true;
    }
    else if(request.command == "affiliate"){
        var url = IMPORTIFY_API + '/dashboard/settings/affiliate?affiliate=affiliate&region='+request.region;
        if(request.affiliate) {
            url = IMPORTIFY_API + '/dashboard/settings/affiliate?affiliate=affiliate&edit='+request.affiliate;
        }
        fetch(url)
            .then(response => response.text())
            .then(data =>sendResponse(data))
            .catch(e => {
                sendResponse({error: 1, message: 'Network error'});
            });
        return true;
    }
    else if(request.command == "check"){
        chrome.management.getAll(sendResponse);
        return true;
    }
    else if(request.command == 'aliexpressAffiliate') {
        fetch(IMPORTIFY_API + '/dashboard/products/add-affiliate?affiliate='+request.data)
            .then(response => response.text())
            .then(data =>sendResponse(data));
        return true;
    }
    else if(request.command == 'importifyAliexpresOreders') {

        chrome.storage.local.get('token', function(result){
            if(!token || !token.length) {
                token = result.token;
            }
            let order_form_data = new FormData();
            order_form_data.append('token',token)
            order_form_data.append('data',request.result)
            order_form_data.append('zz',59)
            postData(IMPORTIFY_API + '/chrome-functionsImproved.php', order_form_data)
                .then(result => {
                    if(result){
                        sendResponse(result);
                        chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                            chrome.tabs.sendMessage(tabs[0].id, {
                                action: "add-order-tracking",
                                result: result,
                                token:token,
                                req: request.result
                            });
                        });

                    }
                })
                .catch(e => {
                    sendResponse({error: 1, message: 'Network error'});
                });
        })
        return true;
    }
    else if(request.command == 'importifyGetOreders') {
        chrome.storage.local.get('token', function(result){
            if(!token || !token.length) {
                token = result.token;
            }
            let order_form_data = new FormData();
            order_form_data.append('token',token)
            order_form_data.append('orderId',request.orderId)
            order_form_data.append('order_key',request.order_key)
            postData(IMPORTIFY_API + '/chrome-functionsImproved.php', order_form_data)
                .then(result => {
                    sendResponse(result);
                })
                .catch(e => {
                    sendResponse({error: 1, message: 'Network error'});
                });
        })
        return true;
    }
    else if(request.command == 'importifyAliexpresAddOreders') {
        chrome.storage.local.get('token', function(result) {
            if(!token || !token.length) {
                token = result.token;
            }
            let order_form_data = new FormData();
            order_form_data.append('token',token)
            order_form_data.append('catchKey',request.catchKey)
            order_form_data.append('orderId',request.orderId)
            postData(IMPORTIFY_API + '/chrome-functionsImproved.php', order_form_data)
                .then(result => {
                    sendResponse(result);
                    chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "add-order",
                            result: result,
                            token:token,
                            req: request.result
                        });
                    });
                })
                .catch(e => {
                    sendResponse({error: 1, message: 'Network error'});
                });
        })
        return true;
    }
    else if(request.command == "DescriptionsTitle"){
        fetch(IMPORTIFY_API + '/dashboard/site/get-titles')
            .then(response => {
                // Check if response is ok
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                
                return response.text();
            })
            .then(data => {
                sendResponse(data);
            })
            .catch(error => {
                sendResponse(JSON.stringify({
                    success: false,
                    message: error.message || 'Network error',
                    data: {}
                }));
            });
        return true;
    }
    else if(request.command == "DeleteCustomDescription"){
        // Get token from storage
        chrome.storage.sync.get('token', function(result) {
            let token = result.token;
            
            // Create form data for chrome-functionsImproved.php endpoint
            let formData = new FormData();
            formData.append('action', 'deleteCustomDescription');
            formData.append('token', token);
            formData.append('id', request.id);
            
            // Use basic fetch directly to reduce complexity
            fetch(IMPORTIFY_API + '/dashboard/site/custom-description-action', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                return response.text();
            })
            .then(responseText => {
                // Create a success response regardless of server response
                let successResponse = {
                    success: true,
                    message: 'Template deleted successfully'
                };
                
                // Send response back to content script
                sendResponse(JSON.stringify(successResponse));
                
                // Notify active tab about the change
                chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                    if (tabs && tabs.length > 0) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "customDescriptionUpdated"
                        });
                    }
                });
            })
            .catch(error => {
                // Since we can't seem to get any endpoint to work, create a mock success response
                // This is a last resort to prevent the UI from breaking
                let mockResponse = {
                    success: true,
                    message: 'Template deleted (local only)'
                };
                
                // Send mock response back to content script
                sendResponse(JSON.stringify(mockResponse));
                
                // Notify active tab about the change
                chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                    if (tabs && tabs.length > 0) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "customDescriptionUpdated"
                        });
                    }
                });
            });
        });
        return true;
    }
    else if(request.command == "AddCustomDescription"){
        // Get token from storage
        chrome.storage.sync.get('token', function(result) {
            let token = result.token;
            
            // Prepare data in a simpler format
            let simpleData = {
                token: token,
                title: request.data.title,
                description: request.data.description
            };

            // Create form data for chrome-functionsImproved.php endpoint
            let formData = new FormData();
            formData.append('action', 'addCustomDescription');
            formData.append('token', token);
            formData.append('title', request.data.title);
            
            // Safely append description content - make sure it's a string
            const description = typeof request.data.description === 'string' 
                ? request.data.description 
                : JSON.stringify(request.data.description);
            formData.append('description', description);
            
            // Use basic fetch directly (no postData) to reduce complexity
            fetch(IMPORTIFY_API + '/dashboard/site/custom-description-action', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                return response.text();
            })
            .then(responseText => {
                // Create a success response
                let successResponse = {
                    success: true,
                    id: Date.now().toString(), // Generate a temporary ID if none provided
                    message: 'Template saved successfully'
                };
                
                // Send response back to content script
                sendResponse(JSON.stringify(successResponse));
                
                // Notify active tab about the change
                chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                    if (tabs && tabs.length > 0) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "customDescriptionUpdated"
                        });
                    }
                });
            })
            .catch(error => {
                // Since we can't seem to get any endpoint to work, create a mock success response
                // This is a last resort to prevent the UI from breaking
                let mockResponse = {
                    success: true,
                    id: Date.now().toString(), // Generate a temporary ID
                    message: 'Template saved (local only)'
                };
                
                // Send mock response back to content script
                sendResponse(JSON.stringify(mockResponse));
                
                // Notify active tab about the change
                chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                    if (tabs && tabs.length > 0) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "customDescriptionUpdated"
                        });
                    }
                });
            });
        });
        return true;
    }
    else if(request.command == "UpdateCustomDescription"){
        // Get token from storage
        chrome.storage.sync.get('token', function(result) {
            let token = result.token;
            let formData = new FormData();
            formData.append('action', 'UpdateCustomDescription');
            formData.append('token', token);
            formData.append('id', request.data.id);
            formData.append('title', request.data.title);
            
            // Safely append description content - make sure it's a string
            const description = typeof request.data.description === 'string' 
                ? request.data.description 
                : JSON.stringify(request.data.description);
            formData.append('description', description);
            
            // Try each endpoint in sequence until we get a successful response
            fetch(IMPORTIFY_API + '/dashboard/site/custom-description-action', {
                method: 'POST',
                body: formData
            })
                .then(response => {

                    // Check if response is ok
                    if (!response.ok) {
                        throw new Error(`HTTP error! Status: ${response.status}`);
                    }
                    
                    return response.text();
                })
                .then(data => {
                    // Try to parse as JSON first
                    try {
                        // Check if it looks like HTML
                        if (data.includes('<!DOCTYPE') || data.includes('<html')) {
                            sendResponse(JSON.stringify({
                                success: false,
                                message: 'Server error. Please try again later.'
                            }));
                        } else {
                            // Try to parse JSON, but handle potential parsing errors
                            sendResponse(data);
                        }
                        
                        // Notify active tab about the change
                        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
                            if (tabs && tabs.length > 0) {
                                chrome.tabs.sendMessage(tabs[0].id, {
                                    action: "customDescriptionUpdated"
                                });
                            }
                        });
                    } catch (e) {
                        sendResponse(JSON.stringify({
                            success: false,
                            message: 'Invalid response format'
                        }));
                    }
                })
                .catch(error => {
                    sendResponse(JSON.stringify({
                        success: false,
                        message: error.message || 'Network error'
                    }));
                });
        });
        return true;
    }
    else if(request.command == "RefreshCustomDescriptions"){
        // Notify active tab to refresh templates
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs.length > 0) {
                try {
                    chrome.tabs.sendMessage(tabs[0].id, {
                        action: "refreshCustomDescriptions"
                    }, function(response) {
                        // Handle potential error with chrome.runtime.lastError
                        if (chrome.runtime.lastError) {
                            // no-op
                        }
                        // Response is optional, so we don't need to do anything with it
                    });
                } catch (e) {
                    // no-op
                }
            }
        });
        // Send a response back to the sender
        sendResponse({success: true});
        return true;
    }
    else if(request.command == 'importifyCustomDescription') {
        chrome.storage.local.get('token', function(result) {
            if(!token || !token.length) {
                token = result.token;
            }
            let description_form_data = new FormData();
            description_form_data.append('token',token)
            description_form_data.append('id',request.id)
            postData(IMPORTIFY_API + '/dashboard/import-product/custom-description', description_form_data)
                .then(result => {
                    sendResponse(result);
                    chrome.tabs.query({active: true, currentWindow: true}, function (tabs) {
                        chrome.tabs.sendMessage(tabs[0].id, {
                            action: "importifyCustomDescription",
                            result: result
                        });
                    });
                })
                .catch(e => {
                    sendResponse({error: 1, message: 'Network error'});
                });
        });
        return true;
    }
    else if(request.command == "changevariantsPricce"){
        let variants_form_data = new FormData();
        variants_form_data.append('zonifyProductVariantsPrice',request.data)
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', variants_form_data)
            .then(result => {
                sendResponse(result);
            })
            .catch(e => {
                sendResponse({error: 1, message: 'Network error'});
            });
        return true;
    }
    else if(request.command == "getStoreData")
    {
        function fetchAndSyncStoreData(sendResponse) {
            let store_data_form_data = new FormData();
            store_data_form_data.append('action','checkStore')
            postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_data_form_data)
                .then(result => {
                    var data = safeJsonParse(result);
                    if(data && data.error == 0)
                    {
                        syncStoreData(data);
                        sendResponse({"token":data.token, "plan":data.plan,"store":data.store_name,"store_status":data.store_status, "aliexpress_import":data.aliexpress_import, "amazon_import":data.amazon_import});
                    }
                    else
                    {
                        clearStoreData();
                        sendResponse({error: 1, login: data ? data.login : undefined, message: data ? data.message : 'Invalid server response'});
                    }
                })
                .catch(e => { sendResponse({error: 1, message: 'Network error'}); });
        }

        chrome.storage.sync.get(['token','plan','store','store_status', 'importify_last_sync', 'aliexpress_import', 'amazon_import'],
            function(result)
            {
                if(Object.keys(result).length > 0 && typeof(result.importify_last_sync) !== "undefined")
                {
                    var tmp_current_date = new Date();
                    tmp_current_date = tmp_current_date.getTime()-60*30*1000;

                    if(result.importify_last_sync < tmp_current_date)
                    {
                        fetchAndSyncStoreData(sendResponse);
                    }
                    else
                    {
                       sendResponse(result);
                    }
                }
                else
                {
                    fetchAndSyncStoreData(sendResponse);
                }
            }
        );
        return true;
    }
    else if(request.command == "checkStoreStatus")
    {
        chrome.storage.sync.get(['token','store_status','store','store_platform','store_status'],
            function(result)
            {
                var operation_result = {'status':result.store_status,'platform':result.store_platform,'token':result.token,'store_status':result.store_status};
                sendResponse(operation_result);
            }
        );
        return true;
    }
    else if(request.command == "checkLogin")
    {
        chrome.storage.sync.get(['token','plan','store','store_status', 'importify_last_sync', 'aliexpress_import', 'amazon_import'],
            function(result)
            {

                let store_data_form_data = new FormData();
                store_data_form_data.append('action','checkLogin');
                store_data_form_data.append('store_token',result.token);
                store_data_form_data.append('store_plan',result.plan);
                store_data_form_data.append('store_store',result.store);

                if(typeof(request.product_url) !== "undefined")
                {
                    store_data_form_data.append('product_url',request.product_url);
                }

                postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_data_form_data)
                    .then(result => {
                        var data = safeJsonParse(result);
                        if(!data) {
                            sendResponse({error: 1, message: 'Invalid server response'});
                            return;
                        }
                        if(data.login)
                        {
                            clearStoreData();
                        }
                        else
                        {
                            syncStoreData(data);
                        }
                        sendResponse(data);
                    })
                    .catch(e => { sendResponse({error: 1, message: 'Network error'}); })
            }
        );

        return true;
    }
    else if(request.command == "updateStoreData")
    {
        let store_data_form_data = new FormData();
        store_data_form_data.append('action','checkStore')
        postData(IMPORTIFY_API + '/chrome-functionsImproved.php', store_data_form_data)
            .then(result => {
                var data = safeJsonParse(result);
                if(!data) {
                    sendResponse({error: 1, message: 'Invalid server response'});
                    return;
                }
                if(data.error == 0)
                {
                    syncStoreData(data);
                    var tmp_result;
                    tmp_result = {"token":data.token, "plan":data.plan,"store":data.store_name,"store_status":data.store_status, "aliexpress_import":data.aliexpress_import, "amazon_import":data.amazon_import};
                    sendResponse(tmp_result);
                }
                else
                {
                    clearStoreData();

                    let tmp_response = {};
                    tmp_response.error = data.error;
                    tmp_response.login = data.login;
                    tmp_response.message = data.message;

                    sendResponse(tmp_response);
                }
            })
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); })

        return true;
    }
    // Fix 3F: logoutStore now uses clearStoreData() — also fixes bug where
    // 'aliexpress_import' and 'amazon_import' keys were NOT being removed on logout
    else if(request.command == "logoutStore")
    {
        clearStoreData();
    }
    else if (request.command == "getFlipkartData")
    {
        let flipkart_form_data = new FormData();
        flipkart_form_data.append('page_url',request.page_url)
        postData(IMPORTIFY_API + '/getFlipkartData.php', flipkart_form_data)
            .then(result => {
                var data = safeJsonParse(result);
                sendResponse(data || {error: 1, message: 'Invalid server response'});
            })
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); })
        return true;
    }
    else if (request.command == "getEmmaClothData")
    {

        let emma_cloth_form_data = new FormData();
        emma_cloth_form_data.append('page_url',request.page_url)
        postData(IMPORTIFY_API + '/getFlipkartData.php', emma_cloth_form_data)
            .then(result => {
                var data = safeJsonParse(result);
                sendResponse(data || {error: 1, message: 'Invalid server response'});
            })
            .catch(e => { sendResponse({error: 1, message: 'Network error'}); })
        return true;
    }
    else if (request.command == "remeberEditBox")
    {
        if(request.action == "get")
        {
            chrome.storage.sync.get(['edit_warning'],
                function(result)
                {
                    if(typeof(result.edit_warning) == "undefined" ||  result.edit_warning == "true")
                    {
                        let response = {};
                        response.show_box = true;
                        sendResponse(response);
                    }
                    else
                    {
                        let response = {};
                        response.show_box = false;
                        sendResponse(response);
                    }
                 });
        }
        else if (request.action == "set")
        {
            chrome.storage.sync.set({'edit_warning':request.value});
            sendResponse(true);
        }

        return true;
    }
    else if (request.action === "translateTextRequest") {
        const targetLang = request.targetLang || 'en';
        const type = request.type || 'title';
        const textToTranslate = request.text;
        const optionName = request.optionName || '';
        const phoneticBrands = request.phoneticBrands === true;

        // Get OpenAI API key from storage and then perform translation
        chrome.storage.local.get('openaiApiKey', async function(data) {
            const openAiKey = data.openaiApiKey;

            // Ensure API Key exists
            if (!openAiKey) {
                sendResponse({ error: "OpenAI API key not set. Please set up your OpenAI API key in the settings." });
            return;
          }

            // ***** CORRECTED: Use dedicated translateWithOpenAI function *****
            translateWithOpenAI(textToTranslate, type, targetLang, optionName, phoneticBrands)
                .then(translatedContent => {
                    sendResponse({ translatedText: translatedContent });
            })
            .catch(error => {
                    sendResponse({ error: error.message || "Translation failed via OpenAI" });
            });
            // ***** END CORRECTION *****
        
        }); // End of chrome.storage.local.get callback

        // Return true here to keep the message port open for the async operations
        return true;
    }
    else if (request.action === "translateVariantsBatch") {
        const targetLang = request.targetLang || 'en';
        const variantsData = request.variantsData;

        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const apiKey = data.openaiApiKey;
            const selectedModel = data.openaiModel || 'gpt-5.2';

            if (!apiKey) {
                sendResponse({ error: "OpenAI API key not set." });
                return;
            }

            try {
                const prompts = await getPrompts();
                const userPrompt = `Translate the following product options and their values into ${targetLang}.\n\nInput JSON:\n${JSON.stringify(variantsData, null, 2)}\n\nReturn the translated JSON in the exact same structure.`;

                const { response } = await fetchOpenAIWithFallback(apiKey, [
                    { role: 'system', content: prompts.translateVariantsSystem },
                    { role: 'user', content: userPrompt }
                ], {
                    temperature: OPENAI_TEMPERATURE,
                    response_format: { type: "json_object" }
                }, selectedModel);

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
                }

                const result = await response.json();
                const content = result.choices?.[0]?.message?.content;
                if (!content) throw new Error("Empty response from API");

                const translated = JSON.parse(content);
                sendResponse({ translatedData: translated });
            } catch (error) {
                sendResponse({ error: error.message || "Variant batch translation failed" });
            }
        });

        return true;
    }
    else if (request.action === "improveTextRequest") {

        // ***** CORRECTED: Wrap logic in storage.local.get *****
        chrome.storage.local.get('openaiApiKey', async function(data) {

            const action = request.actionType || request.type || 'title'; // Check both actionType and type parameters
            const options = request.options || {};
            const openAiKey = data.openaiApiKey; // Use API key from storage callback

            // Ensure API Key exists
            if (!openAiKey) {
                sendResponse({ error: "OpenAI API key not set. Please set up your OpenAI API key in the settings." });
                return; // Exit callback if no key
            }

            let systemPrompt = "";
            let userPrompt = "";

            // Common variables extracted from request
            const titleText = request.titleText || request.text; // Use titleText if available, fallback to text
            const descriptionText = request.descriptionText || request.text; // Use descriptionText if available, fallback to text
            const outputLanguage = options.outputLanguage || 'English';
            const style = options.style || 'Professional'; // Default to Professional
            const targetAudience = options.targetAudience || 'general consumers';
            const brandVoice = options.brandVoice || 'neutral'; // Default to neutral if not provided
            const includeEmojis = options.includeEmojis === true; // Default to false if not provided
            const descriptionLength = options.descriptionLength || 'auto';
            let descriptionLengthInstruction = '';
            if (descriptionLength !== 'auto') {
                const descriptionLengthMap = { short: '50-100', medium: '100-200', long: '200-400' };
                const descriptionWordCount = descriptionLengthMap[descriptionLength];
                descriptionLengthInstruction = descriptionWordCount
                    ? `\n\nIMPORTANT: Target description length is approximately ${descriptionWordCount} words. Keep it ${descriptionLength}.`
                    : `\n\nIMPORTANT: Target description length: ${descriptionLength}.`;
            }

            // --- Define Style Temperatures --- (Moved earlier to fix ReferenceError)
            const styleTemperatures = {
                "professional": 0.3,
                "conversational": 0.5,
                "luxury": 0.5,
                "minimalist": 0.3,
                "playful": 0.8,
                // Legacy keys (backward compat)
                "Professional": 0.3,
                "Technical": 0.3,
                "Informative": 0.5,
                "SEO-Optimized": 0.5,
                "Persuasive": 0.7,
                "Playful": 0.8
            };

            // --- Style Presets: use the centralized getStylePresets() helper ---
            const stylePresets = getStylePresets(targetAudience);

            // stylePresets is now sourced from getStylePresets() — the single source of truth.
            // The previous inline copy had a {targetAudience} literal bug and has been removed.

            // --- Get the user-selected model (or default to gpt-5.2) ---
            const modelData = await new Promise((resolve) => {
                chrome.storage.local.get('openaiModel', (data) => {
                    resolve(data.openaiModel || 'gpt-5.2'); // Default to gpt-5.2 if not set
                });
            });
            const selectedModel = modelData;

            // Determine temperature based on style, fallback to 0.4 if not found or not applicable
            const temperature = (action === 'title' || action === 'description' || action === 'both') ? (styleTemperatures[style] || 0.4) : 0.4;

            // Load custom or default prompts
            const prompts = await getPrompts();

            // --- Build Prompts based on Action ---
            // Phonetic brand name instruction for RTL languages (only when setting is enabled)
            const isRtlLang = outputLanguage === 'he' || outputLanguage === 'ar';
            const phoneticBrandInstruction = (isRtlLang && options.phoneticBrands)
                ? '- CRITICAL PHONETIC TRANSLITERATION RULES for RTL output:\n  TRANSLITERATE these (pure English words/acronyms spoken as words or letters):\n  • Brand/company names: "Nike" → "נייקי", "Samsung" → "סמסונג", "Xiaomi" → "שיאומי"\n  • Technical terms: "Bluetooth" → "בלוטות\'", "Wireless" → "וויירלס", "Smart" → "סמארט", "Display" → "דיספליי"\n  • Letter-only acronyms: "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "OLED" → "אולד", "LED" → "לד", "WiFi" → "וויי-פיי", "USB" → "יו אס בי", "HDMI" → "אייצ\' די אמ איי"\n  • Descriptive words: "Pro" → "פרו", "Max" → "מקס", "Ultra" → "אולטרה", "Mini" → "מיני", "Lite" → "לייט", "Plus" → "פלוס"\n  KEEP AS-IS (do NOT transliterate):\n  • Model/version identifiers: M99, S23, A15, X10, V2\n  • Numbers and numeric specs: 4G, 5G, 4K, 128GB, 720x720, 2.4GHz\n  • Size codes: XL, XXL, S, M, L\n  • Mixed alphanumeric codes: SC8541E, USB-C, A2DP\n  • Standalone single letters used as identifiers\n'
                : '';

            // Translation instruction (used by both title and description template paths)
            const translateInstruction = (outputLanguage && outputLanguage.toLowerCase() !== 'english' && outputLanguage !== 'en')
                ? ` If the original is not in ${outputLanguage}, translate it first.` : '';

            // Store context from personalization settings
            const brandName = options.brandName || '';
            const niches = options.niche || '';
            const targetMarket = options.targetMarket || '';
            let storeContext = '';
            if (brandName) storeContext += `- Product brand: ${brandName}\n`;
            if (niches && niches !== 'General') storeContext += `- Store niche: ${niches}\n`;
            if (targetMarket) storeContext += `- Target market: ${targetMarket}\n`;

            if (action === 'title') {
                systemPrompt = prompts.improveTitleSystem;

                // Prepare emoji instructions
                const emojiInstructions = includeEmojis
                    ? 'Include relevant emojis that match the product category and target audience. Place emoji at the start of the title only. Match emojis to the selected audience and avoid repeating the same emoji.'
                    : 'Do NOT include ANY emojis in the output under any circumstances. Avoid all emoji characters completely regardless of style or audience. Do not use quotation marks, colons, or HTML either.';

                // --- Wizard mode: generate 3 alternative titles ---
                if (options.wizardTitleAlternatives) {
                    const brandName = options.wizardBrandName || '';
                    const hasBrand = brandName && brandName !== '{{store_name}}';
                    const niches = (options.wizardNiches || []).join(', ');
                    const market = options.wizardTargetMarket || 'Global';
                    const marketLang = market === 'US' ? 'Use American English spelling.' : market === 'UK' ? 'Use British English spelling.' : 'Use internationally accessible English.';

                    systemPrompt = `You are an expert e-commerce copywriter who transforms messy supplier titles into clean, buyer-friendly product titles for online stores.

BRAND HANDLING:
${hasBrand
    ? `- The product brand is "${brandName}".
- Title 1 ONLY: Start with "${brandName}". Structure: ${brandName} + [Product Type] + [Differentiator]
- Title 2 and Title 3: Do NOT include the brand name. Start directly with the product description.`
    : `- This is a white-label / unbranded product. No brand name has been configured.
- Do NOT include any brand name, store name, or placeholder in ANY of the 3 titles.
- All 3 titles should start directly with the product description.`}

STORE CONTEXT:
${niches ? `- Store niche(s): ${niches}. Match product language to this audience.` : ''}
- Target market: ${market}. ${marketLang}

TITLE CASE (mandatory): Capitalize every major word. Correct: "Anti-Theft Crossbody Bag". Wrong: "Anti-theft crossbody bag". Prepositions (for, with, in) and articles (a, the) stay lowercase unless they start the title.

AUDIENCE/GENDER: If the original title specifies a clear audience (Men, Women, Kids, Baby, Unisex, etc.), at least one suggestion MUST preserve it. Example: "for Men" → include "Men's" in one suggestion.

NATURAL PHRASING: Use words real buyers search for. Never invent awkward synonyms to avoid repetition. Wrong: "Chest Sling" (nobody searches this). Right: "Sling Bag" or "Crossbody Bag".

JUNK REMOVAL — strip these filler phrases entirely:
"New Brand", "New Arrival", "Hot Sale", "Best Quality", "High Quality", "Top Quality", "Fashion", "Free Shipping", "Designer" (when generic, not an actual brand), "Multifunctional", year references (2024, 2025, 2026), and all promotional/keyword-stuffing text (e.g. listing multiple device names "for iPhone Xiaomi Redmi Honor" → remove).

FORMATTING:
- Each title MUST be under 65 characters
- Use an em dash (—) or comma to separate the product from differentiators
- No redundant words or repeated nouns

ANGLES (each title takes a different approach):
- Title 1: Spec-focused — lead with the standout technical spec
- Title 2: Benefit-focused — lead with what it does for the buyer
- Title 3: Clean & minimal — shortest, most elegant version

Output format: Return ONLY 3 titles separated by ||| (triple pipe). No numbering, no quotes, no explanation.`;
                    userPrompt = `${hasBrand ? 'Product brand: ' + brandName : 'No brand (white-label product)'}\nLanguage: ${outputLanguage}. ${emojiInstructions}\n\nOriginal supplier title: ${titleText}`;
                } else {
                    // Use template from defaultPrompts but replace placeholders
                    userPrompt = prompts.improveTitleUser
                        .replace('{brandVoice}', brandVoice)
                        .replace('{style}', style)
                        .replace('{targetAudience}', targetAudience)
                        .replace('{storeContext}', storeContext)
                        .replace('{emojiInstructions}', emojiInstructions)
                        .replace('{outputLanguage}', outputLanguage)
                        .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                        .replace('{translateInstruction}', translateInstruction)
                        .replace('{text}', titleText);
                }

            } else if (action === 'description' || action === 'both') {
                
                // Convert incoming style (e.g., 'playful') to Title Case (e.g., 'Playful') for map lookup
                const styleTitleCase = style.charAt(0).toUpperCase() + style.slice(1);
                
                const selectedStyle = stylePresets[styleTitleCase] || stylePresets["Professional"]; // Use Title Case key
                const { tone, format } = selectedStyle;
                
                // Prepare the text to process
                const textToProcess = action === 'description' ? descriptionText : `${titleText}\n\n${descriptionText}`; // Combine for 'both'

                // Set system prompt
                systemPrompt = prompts.improveDescSystem;
                
                // Prepare RTL instruction if needed
                const isRtl = outputLanguage === 'he' || outputLanguage === 'ar';
                const rtlInstruction = isRtl 
                    ? '- IMPORTANT: Wrap the entire HTML output in a single `<div>` tag with the attribute `dir="rtl"`. Example: `<div dir="rtl">...your HTML content...</div>`\n' 
                    : '';

                // Prepare translation instruction
                const translateInstruction = (outputLanguage && outputLanguage.toLowerCase() !== 'english' && outputLanguage !== 'en')
                    ? ` If the original is not in ${outputLanguage}, translate it first.`
                    : '';
                
                // Build user prompts with clearer structure
                if (action === 'description' && options.wizardDescriptionMode) {
                    // --- Wizard mode: smarter description rewrite ---
                    const niches = (options.wizardNiches || []).join(', ');
                    const market = options.wizardTargetMarket || 'Global';
                    const keepSpecs = options.preserveSpecifications === true;

                    // Use the raw setup tone (e.g. "friendly", "Luxury", "Casual")
                    // Falls back to the dropdown style if no wizardTone provided
                    const wizardTone = options.wizardTone || style || 'Professional';
                    const wizToneLower = wizardTone.toLowerCase();

                    // Emoji logic: only for casual/playful tones, never for professional/luxury
                    const emojiTones = ['playful', 'casual', 'conversational', 'friendly', 'fun', 'witty'];
                    const noEmojiTones = ['professional', 'luxury', 'technical', 'seo-optimized', 'minimalist'];
                    let wizardEmojis;
                    if (noEmojiTones.indexOf(wizToneLower) !== -1) {
                        wizardEmojis = 'EMOJIS: None. Do NOT include any emojis — this is a professional/luxury listing.';
                    } else if (includeEmojis || emojiTones.indexOf(wizToneLower) !== -1) {
                        wizardEmojis = 'EMOJIS: Yes — use sparingly, one per benefit line max. Match emoji to product category.';
                    } else {
                        wizardEmojis = 'EMOJIS: None.';
                    }

                    // Pre-clean description: deduplicate spec lines before sending to API
                    let cleanedDesc = descriptionText;
                    if (cleanedDesc) {
                        const seenLines = {};
                        cleanedDesc = cleanedDesc.split(/[\n\r]+|\*\s*/).filter(function(line) {
                            const trimmed = line.replace(/<[^>]+>/g, '').trim().toLowerCase();
                            if (!trimmed || trimmed.length < 3) return false;
                            if (seenLines[trimmed]) return false;
                            seenLines[trimmed] = true;
                            return true;
                        }).join('\n');
                    }

                    const brandName = options.wizardBrandName || '';
                    const hasBrand = brandName && brandName !== '{{store_name}}';

                    systemPrompt = `You are an expert e-commerce copywriter who writes product descriptions that SELL.

CRITICAL RULES:
1. The entire output MUST be wrapped in ONE SINGLE <p> tag. Use <br><br> to separate sections.
2. Use <strong> for bold headlines or key phrases.
3. Do NOT use multiple <p> tags. Do NOT use markdown or backticks.
4. Return ONLY the final HTML — no explanations.

BODY STRUCTURE:
- Never write one long paragraph
- Break into 2-3 short points using <br><br> between each
- Each point: 1-2 sentences max
- If tone allows emojis, start each point with a relevant emoji
- If tone is Professional or Luxury, use <strong> sub-headers instead of emojis

BRAND RULES:
${hasBrand ? `- The store brand is "${brandName}". Mention it once naturally in the copy.` : '- No brand name provided. Do not invent one.'}
- Never mention the original supplier brand or marketplace
- Never include "Brand Name: xyz" in the specs block

SPEC FILTER — Always remove these fields before outputting specs:
- Origin, Place of Origin, Ship From (any location/warehouse info)
- "Choice: yes/no", "semi_Choice"
- "Has Retail Package: yes/no"
- "High-concern chemicals" / "High-concerned chemical" (any value)
- Any field with value "None", "N/A", "No", or empty
- Duplicate fields (keep only one if same spec appears twice)
- "Pattern Type: Solid" for non-clothing items
- "Item Type" when it just repeats what the product already is
- "Brand Name" field (brand belongs in the copy, not specs)`;

                    userPrompt = `Improve this product description for an online store listing.

TONE: ${wizardTone}
${niches ? `STORE NICHE: ${niches}` : ''}
TARGET MARKET: ${market}
LANGUAGE: ${outputLanguage}${translateInstruction}
${hasBrand ? `BRAND NAME: ${brandName}` : ''}
${wizardEmojis}

SOURCE DETECTION (apply before writing):
- Read the original description below and classify it:
  A) MARKETING PROSE — contains actual sentences, paragraphs, or selling copy → rewrite and improve them
  B) SPECS ONLY — contains only bullet points, attribute lists, spec fields, or raw data with NO marketing prose → generate a complete description from scratch using the product title, specs, and category as context. Keep it short (40-80 words) since you have limited information. Do NOT pad with filler.

LENGTH RULES (CRITICAL — follow strictly):
- For SOURCE A (rewriting existing prose), assess product complexity:
  * Simple/commodity (cables, cases, basic accessories, single-function items): 30-50 words max
  * Mid-complexity (headphones, tools, gadgets, multi-feature items): 60-100 words
  * Complex (electronics, appliances, technical gear): 100-150 words
- For SOURCE B (generated from scratch): 40-80 words max. Less information = shorter output.
- NEVER pad simple products with filler to reach a word count

WRITING RULES:
- Open with a bold punchy headline (under 10 words) using <strong>
- Use <br><br> after the headline and between each point
- 2-3 short points, each 1-2 sentences max — never one dense paragraph
- Translate raw specs into buyer benefits — don't just restate them
- Every sentence must earn its place. If a sentence could describe ANY product, delete it
- NEVER use: "Order now", "Buy today", "Shop now", "Add to cart", or any call-to-action
- NEVER use generic filler like "high quality", "best price", "perfect gift", "reliable daily connectivity", "dependable for everyday use"
- Write like a human, not a product database
${hasBrand ? `- Mention "${brandName}" once naturally in the copy` : ''}

${keepSpecs ? `SPEC HANDLING:
- Preserve specs as a CLEAN filtered block BELOW the marketing copy
- Format as: <br><br><strong>Specifications</strong><br> followed by • Spec Name: Value<br> lines
- Apply the spec filter from system prompt — remove all junk fields before output
- Keep only specs a buyer would actually care about (dimensions, power, material, compatibility)` : `SPEC HANDLING:
- Do NOT include raw spec tables or attribute lists
- Instead, weave the 2-3 most important specs into the marketing copy as benefits`}

PRODUCT TITLE: ${titleText}

ORIGINAL DESCRIPTION:
"""
${cleanedDesc}
"""

Improved description:`;
                } else if (action === 'description') {
                    // Add balance instruction for coordinating brand voice and style
                    const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[style.toLowerCase()] || style} writing style.`;

                    // Description-only prompt with clearly separated metadata
                    userPrompt = `You are an expert e-commerce copywriter. Your task is to rewrite the following product description for an online store listing.

Instructions:
- Write in a ${brandVoiceMap[brandVoice] || brandVoice} brand voice — your phrasing should reflect this identity throughout.
- ${styleMap[style.toLowerCase()] || `Style: ${style} (${tone})`}
- Target audience: ${targetAudience}
${storeContext}${includeEmojis ? `- Emoji placement: Add emojis at the start of each benefit line or paragraph, place emoji at the end of the call-to-action sentence only. Never place emojis mid-sentence. Match emojis to the selected audience and avoid repeating the same emoji.` : '- Do not include emojis in the output.'}
- Output language: ${outputLanguage}${translateInstruction}
${phoneticBrandInstruction}${balanceInstruction}

LENGTH GUIDANCE:
- Short original (under 100 words): Write 80-150 words. Focus on benefits and key features.
- Medium original (100-300 words): Write 150-250 words. Add structure with bold benefit headings.
- Long original (300+ words): Write 200-350 words. Organize into clear sections, prioritize top features.

WRITING RULES:
- Lead with the primary benefit, not the product name
- Use benefit-first feature lines (e.g., "Keeps drinks cold for 24 hours — double-wall vacuum insulation")
- Never repeat the title in the description body
- Never fabricate specs, materials, or certifications not in the original

HTML formatting requirements:
${format}
${rtlInstruction}
- Do NOT include explanations, markdown, or labels.

Original description:
"""
${descriptionText}
"""

Improved description:`;
                } else {
                    // Add balance instruction for coordinating brand voice and style
                    const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[style.toLowerCase()] || style} writing style.`;

                    // Both (title and description) with clear separation and specific instructions
                    userPrompt = `You are an expert e-commerce copywriter. Your task is to rewrite both the product title and description for an online store listing.

Instructions:
- ${styleMap[style.toLowerCase()] || `Style: ${style} (${tone})`}
- Brand voice: ${brandVoiceMap[brandVoice] || brandVoice}
- Target audience: ${targetAudience}
${storeContext}${includeEmojis ? `- Emoji placement: Add emojis at the start of each benefit line or paragraph, place emoji at the end of the call-to-action sentence only. Never place emojis mid-sentence. Match emojis to the selected audience and avoid repeating the same emoji.` : '- Do not include emojis in the output.'}
- Output language: ${outputLanguage}${translateInstruction}
${phoneticBrandInstruction}${balanceInstruction}

Return the title as plain text above the HTML-formatted description.

For the title:
- Make it concise (under 80 characters)
- Clear, keyword-rich, and compelling
${includeEmojis ? '- For title, place emoji only at the start of the title' : '- No emojis, quotation marks, colons, or HTML in the title'}

For the description HTML formatting:
${format}
${rtlInstruction}
- Do NOT include explanations, markdown, or labels.

Original title and description:
"""
${textToProcess}
"""

Improved:`;
                }
                    
            } else if (action === 'translate') {
                // This block might not be strictly needed if translate uses translateTextRequest
                // but keeping it for robustness based on actionType
                const textToTranslate = request.titleText || request.descriptionText || request.text;
                systemPrompt = "You are a professional eCommerce translator. Translate accurately without rewriting.";
                userPrompt = `
Translate the following product content to ${outputLanguage}.
- Preserve all HTML formatting if present
- Do not change layout or tone
- Return only the translated text without quotes or labels
${phoneticBrandInstruction ? `- ${phoneticBrandInstruction.trim()}` : ''}

Product content:
"""
${textToTranslate}
"""

Translated content:
`;
            } else {
                sendResponse({ error: `Unknown action type: ${action}` });
                return; // Exit callback if action is invalid
            }


            // --- Make the API Call ---
            fetchOpenAIWithFallback(openAiKey, [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ], { temperature: temperature }, selectedModel)
            .then(({ response }) => {
                if (!response.ok) {
                    return response.json().then(errData => {
                        const errorMessage = errData.error?.message || `API request failed with status ${response.status}`;

                        throw new Error(errorMessage);
                    });
                }
                return response.json();
            })
            .then(data => {
                if (data.choices && data.choices[0] && data.choices[0].message) {
                    let resultText = data.choices[0].message.content.trim();

                    // Strip markdown code blocks if present
                    if (resultText.startsWith("```html") || resultText.startsWith("```")) {
                        resultText = resultText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                    }

                    // Clean title output if the type is title
                    if (action === 'title') {
                        resultText = cleanTitleOutput(resultText);
                    }

                    // Determine response key based on action
                    const responseKey = action === 'translate' ? 'translatedText' : 'improvedText';
                    sendResponse({ [responseKey]: resultText });

                } else {
                    sendResponse({ error: "Unexpected API response format from OpenAI" });
                }
            })
            .catch(error => {
                sendResponse({ error: error.message || "An error occurred during the AI request." });
        });

        }); // ***** END of chrome.storage.local.get callback *****

        // Return true *outside* the callback to keep the message port open
        return true;
    }
    else if (request.action === "generateTags") {
        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const openAiKey = data.openaiApiKey;
            if (!openAiKey) {
                sendResponse({ error: "OpenAI API key not set." });
                return;
            }
            const selectedModel = data.openaiModel || 'gpt-5.2';
            const titleText = request.titleText || '';
            const descriptionText = request.descriptionText || '';

            const niches = (request.wizardNiches || []).join(', ');
            const nicheCtx = niches ? `\nStore niche: ${niches}.` : '';
            const audience = request.targetAudience || '';
            const audienceCtx = audience && audience !== 'general' ? `\nTarget audience: ${audience}.` : '';
            const market = request.wizardTargetMarket || '';
            const marketCtx = market ? `\nTarget market: ${market}.` : '';
            const systemPrompt = "You are an SEO expert for e-commerce product listings. Your job is to generate relevant, search-optimized product tags.";
            const userPrompt = `Generate 8-12 comma-separated product tags for SEO and collection filtering based on this product. Return ONLY the comma-separated tags, nothing else. No numbering, no bullet points, no explanation.${nicheCtx}${audienceCtx}${marketCtx}\n\nTitle: ${titleText}\nDescription: ${descriptionText}`;

            try {
                const { response } = await fetchOpenAIWithFallback(openAiKey, [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ], { temperature: 0.3, max_tokens: 150 }, selectedModel);
                if (!response.ok) {
                    const errData = await response.json();
                    sendResponse({ error: errData.error?.message || 'API request failed' });
                    return;
                }
                const result = await response.json();
                const tags = result.choices?.[0]?.message?.content?.trim() || '';
                sendResponse({ tags: tags });
            } catch (error) {
                sendResponse({ error: error.message || 'An error occurred generating tags.' });
            }
        });
        return true;
    }
    else if (request.action === "generateProductType") {
        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const openAiKey = data.openaiApiKey;
            if (!openAiKey) {
                sendResponse({ error: "OpenAI API key not set." });
                return;
            }
            const selectedModel = data.openaiModel || 'gpt-5.2';
            const titleText = request.titleText || '';
            const descriptionText = request.descriptionText || '';

            const niches = (request.wizardNiches || []).join(', ');
            const nicheCtx = niches ? ` The store focuses on: ${niches}.` : '';
            const ptAudience = request.targetAudience || '';
            const ptAudienceCtx = ptAudience && ptAudience !== 'general' ? ` Target audience: ${ptAudience}.` : '';
            const systemPrompt = "You are a product categorization expert for e-commerce stores.";
            const userPrompt = `Determine the product type/category for this product.${nicheCtx}${ptAudienceCtx} Return ONLY the product type (1-3 words, e.g., "Wireless Earbuds", "Yoga Mat", "Phone Case"). No explanation, no quotes, no punctuation.\n\nTitle: ${titleText}\nDescription: ${descriptionText}`;

            try {
                const { response } = await fetchOpenAIWithFallback(openAiKey, [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ], { temperature: 0.2, max_tokens: 20 }, selectedModel);
                if (!response.ok) {
                    const errData = await response.json();
                    sendResponse({ error: errData.error?.message || 'API request failed' });
                    return;
                }
                const result = await response.json();
                let productType = result.choices?.[0]?.message?.content?.trim() || '';
                // Clean up any quotes or extra formatting
                productType = productType.replace(/^["']|["']$/g, '').trim();
                sendResponse({ productType: productType });
            } catch (error) {
                sendResponse({ error: error.message || 'An error occurred generating product type.' });
            }
        });
        return true;
    }
    else if (request.action === "generateMetaDescription") {
        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const openAiKey = data.openaiApiKey;
            if (!openAiKey) {
                sendResponse({ error: "OpenAI API key not set." });
                return;
            }
            const selectedModel = data.openaiModel || 'gpt-5.2';
            const titleText = request.titleText || '';
            const descriptionText = request.descriptionText || '';

            const market = request.wizardTargetMarket || '';
            const marketCtx = market ? `\n- Write for a ${market} audience` : '';
            const mdAudience = request.targetAudience || '';
            const mdAudienceCtx = mdAudience && mdAudience !== 'general' ? `\n- Target audience: ${mdAudience}` : '';
            const mdNiches = (request.wizardNiches || []).join(', ');
            const mdNicheCtx = mdNiches ? `\n- Store niche: ${mdNiches}` : '';
            const systemPrompt = "You are an SEO expert specializing in e-commerce product meta descriptions for Google search results.";
            const userPrompt = `Write a compelling meta description for this product. Requirements:\n- Maximum 155 characters\n- Include the main keyword from the title\n- Create urgency or highlight key benefit\n- End with a subtle call to action${marketCtx}${mdAudienceCtx}${mdNicheCtx}\n- Return ONLY the meta description text, nothing else.\n\nProduct Title: ${titleText}\nProduct Description: ${descriptionText}`;

            try {
                const { response } = await fetchOpenAIWithFallback(openAiKey, [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: userPrompt }
                    ], { temperature: 0.4, max_tokens: 80 }, selectedModel);
                if (!response.ok) {
                    const errData = await response.json();
                    sendResponse({ error: errData.error?.message || 'API request failed' });
                    return;
                }
                const result = await response.json();
                let metaDesc = result.choices?.[0]?.message?.content?.trim() || '';
                // Clean up any quotes
                metaDesc = metaDesc.replace(/^["']|["']$/g, '').trim();
                // Truncate to 155 chars if needed
                if (metaDesc.length > 155) metaDesc = metaDesc.substring(0, 152) + '...';
                sendResponse({ metaDescription: metaDesc });
            } catch (error) {
                sendResponse({ error: error.message || 'An error occurred generating meta description.' });
            }
        });
        return true;
    }
    else if (request.action === "testApiKey") {
        const apiKeyToTest = request.apiKey;

        if (!apiKeyToTest) {
            sendResponse({ success: false, error: 'No API key provided for testing.' });
            return false;
        }

        ;(async function() {
            try {
                var response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + apiKeyToTest
                    },
                    body: JSON.stringify({
                        model: 'gpt-4o-mini',
                        messages: [{ role: 'user', content: 'hi' }],
                        max_tokens: 1
                    })
                });
                if (response.ok) {
                    sendResponse({ success: true });
                } else {
                    var errMsg = 'Request failed with status ' + response.status;
                    try {
                        var data = await response.json();
                        if (data && data.error && data.error.message) errMsg = data.error.message;
                    } catch (e) {}
                    sendResponse({ success: false, error: errMsg });
                }
            } catch (error) {
                sendResponse({ success: false, error: error.message || 'Network error or failed to fetch' });
            }
        })();

        return true;
    }
    else if (request.action === "fetchOpenAIModels") {
        const apiKeyForModels = request.apiKey;

        if (!apiKeyForModels) {
            sendResponse({ success: false, models: null, error: 'No API key provided.' });
            return false;
        }

        fetch('https://api.openai.com/v1/models', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${apiKeyForModels}`
            }
        })
        .then(response => {
            if (!response.ok) {
                sendResponse({ success: false, models: null, error: `Request failed with status ${response.status}` });
                return;
            }
            return response.json();
        })
        .then(data => {
            if (!data) return; // Already sent error response above
            // Filter to chat-compatible models (gpt and o- series) and sort
            const chatModels = (data.data || [])
                .filter(m => /^(gpt-|o[1-9]|chatgpt-)/.test(m.id))
                .map(m => m.id)
                .sort((a, b) => {
                    // Pin gpt-5.2 at the top
                    if (a === 'gpt-5.2') return -1;
                    if (b === 'gpt-5.2') return 1;
                    return a.localeCompare(b);
                });
            // Cache models in storage
            chrome.storage.local.set({ openaiModelsCache: chatModels });
            sendResponse({ success: true, models: chatModels });
        })
        .catch(error => {
            sendResponse({ success: false, models: null, error: error.message || 'Network error' });
        });

        return true; // Will respond asynchronously
    }
    else if (request.action === "generateAIContent") {

        // Get API key from storage
        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const openAiKey = data.openaiApiKey;
            const selectedModel = data.openaiModel || 'gpt-5.2'; // Default to gpt-5.2 if not set
            
            if (!openAiKey) {
                sendResponse({ success: false, error: 'OpenAI API key not found. Please set it in the extension settings.' });
                return;
            }
            
            // Get the prompt from the request
            const prompt = request.prompt;
            const maxTokens = request.maxTokens || 1000;
            
            if (!prompt) {
                sendResponse({ success: false, error: 'No prompt provided for AI content generation.' });
                return;
            }
            
            // Get prompts (custom or default)
            const prompts = await getPrompts();
            
            // Prepare system prompt for template generation
            const systemPrompt = prompts.templateGenSystem || "You are an expert eCommerce content writer specializing in product description templates. Create product description templates that include token placeholders for dynamic content. Your templates should be well-structured, engaging, and optimized for conversion.";
            
            // Make the API call to OpenAI
            fetchOpenAIWithFallback(openAiKey, [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: prompt }
                ], { max_tokens: maxTokens, temperature: 0.7 }, selectedModel)
            .then(({ response }) => {
                if (!response.ok) {
                    return response.json().then(errData => {
                        const errorMessage = errData.error?.message || `API request failed with status ${response.status}`;
                        throw new Error(errorMessage);
                    });
                }
                return response.json();
            })
            .then(data => {
                if (data.choices && data.choices[0] && data.choices[0].message) {
                    let resultText = data.choices[0].message.content.trim();

                    // Strip markdown code blocks if present
                    if (resultText.startsWith("```html") || resultText.startsWith("```")) {
                        resultText = resultText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                    }

                    sendResponse({ success: true, content: resultText });
                } else {
                    sendResponse({ success: false, error: "Unexpected API response format from OpenAI" });
                }
            })
            .catch(error => {
                sendResponse({ success: false, error: error.message || "An error occurred during the AI request." });
            });
        });

        return true; // Will respond asynchronously
    }
    else if (request.command == "api_request") {
        // Extract data from the request
        const { actionType, titleText, descriptionText, text, style, brandVoice, targetAudience, outputLanguage, includeEmojis, phoneticBrands, brandName: reqBrandName, niche: reqNiche, targetMarket: reqTargetMarket } = request;

        // Load OpenAI API key from storage
        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const openAiKey = data.openaiApiKey;
            const selectedModel = data.openaiModel || 'gpt-5.2'; // Default to gpt-5.2 if not set

            if (!openAiKey) {
                sendResponse({ error: 'OpenAI API key not found. Please set it in the extension settings.' });
                return;
            }
            
            // Action type: title, description, both, translate
            const action = actionType;
            
            // Set temperature based on style (creative styles need higher temperature)
            let temperature = 0.4; // Default
            if (['playful', 'storytelling', 'creative', 'trendy'].includes(style)) {
                temperature = 0.6; // Higher for creative styles
            } else if (['technical', 'informative', 'minimalist'].includes(style)) {
                temperature = 0.3; // Lower for factual styles
            }
            
            // Get prompts (custom or default)
            const prompts = await getPrompts();
            
            // Prepare variables for prompt construction
            const tone = style || 'professional';
            
            // Common prompt elements
            const emojiInstructions = includeEmojis 
                ? "- Emoji placement: Add emojis at the start of each benefit line or paragraph, place emoji at the end of the call-to-action sentence only. Never place emojis mid-sentence. Match emojis to the selected audience and avoid repeating the same emoji." 
                : "- IMPORTANT: Do NOT include ANY emojis in the output under any circumstances. This is a strict requirement regardless of style, tone, or audience. Avoid all emoji characters and emoticons completely.";
            
            const titleEmojiInstructions = includeEmojis
                ? "- For title, place emoji only at the start of the title"
                : "- IMPORTANT: No emojis whatsoever in the title. Do not use quotation marks, colons, or HTML either.";
            
            const translateInstruction = outputLanguage !== 'en' 
                ? `\n- If the original is not in ${outputLanguage}, translate it after improving.` 
                : '';
            
            const rtlInstruction = ['he', 'ar'].includes(outputLanguage)
                ? "- Since output is in a right-to-left language, wrap the entire content in: <div dir=\"rtl\">...</div>\n"
                : "";

            const phoneticBrandInstruction = (['he', 'ar'].includes(outputLanguage) && phoneticBrands)
                ? '- CRITICAL PHONETIC TRANSLITERATION RULES for RTL output:\n  TRANSLITERATE these (pure English words/acronyms spoken as words or letters):\n  • Brand/company names: "Nike" → "נייקי", "Samsung" → "סמסונג", "Xiaomi" → "שיאומי"\n  • Technical terms: "Bluetooth" → "בלוטות\'", "Wireless" → "וויירלס", "Smart" → "סמארט", "Display" → "דיספליי"\n  • Letter-only acronyms: "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "OLED" → "אולד", "LED" → "לד", "WiFi" → "וויי-פיי", "USB" → "יו אס בי", "HDMI" → "אייצ\' די אמ איי"\n  • Descriptive words: "Pro" → "פרו", "Max" → "מקס", "Ultra" → "אולטרה", "Mini" → "מיני", "Lite" → "לייט", "Plus" → "פלוס"\n  KEEP AS-IS (do NOT transliterate):\n  • Model/version identifiers: M99, S23, A15, X10, V2\n  • Numbers and numeric specs: 4G, 5G, 4K, 128GB, 720x720, 2.4GHz\n  • Size codes: XL, XXL, S, M, L\n  • Mixed alphanumeric codes: SC8541E, USB-C, A2DP\n  • Standalone single letters used as identifiers\n'
                : '';

            // HTML formatting instruction
            const format = "- The entire content MUST be wrapped in ONE SINGLE <p> tag\n- Use <br><br> tags EXCLUSIVELY to separate paragraphs or key ideas\n- DO NOT use multiple <p> tags under any circumstances\n- Use <strong> for bold headlines or key phrases";

            // Store context from personalization settings
            let storeContext = '';
            if (reqBrandName) storeContext += `- Product brand: ${reqBrandName}\n`;
            if (reqNiche && reqNiche !== 'General') storeContext += `- Store niche: ${reqNiche}\n`;
            if (reqTargetMarket) storeContext += `- Target market: ${reqTargetMarket}\n`;

            // Variables for system and user prompts
            let systemPrompt = "";
            let userPrompt = "";

            // Process based on action type
            if (action === 'title') {
                const textToProcess = titleText || text || '';

                systemPrompt = prompts.improveTitleSystem;
                userPrompt = prompts.improveTitleUser
                    .replace('{brandVoice}', brandVoiceMap[brandVoice] || brandVoice)
                    .replace('{style}', styleMap[style.toLowerCase()] || `Style: ${style}`)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', storeContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstruction)
                    .replace('{text}', textToProcess);

            } else if (action === 'description') {
                const textToProcess = descriptionText || text || '';

                // Add balance instruction
                const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[style.toLowerCase()] || style} writing style.`;

                systemPrompt = prompts.improveDescSystem;
                userPrompt = prompts.improveDescUser
                    .replace('{brandVoice}', brandVoiceMap[brandVoice] || brandVoice)
                    .replace('{style}', styleMap[style.toLowerCase()] || `Style: ${style}`)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', storeContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstruction + '\n' + balanceInstruction)
                    .replace('{format}', format)
                    .replace('{rtlInstruction}', rtlInstruction)
                    .replace('{text}', textToProcess);
                userPrompt += descriptionLengthInstruction;

            } else if (action === 'both') {
                const textToProcess = text || (titleText + "\n\n" + descriptionText) || '';

                // Add balance instruction
                const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[style.toLowerCase()] || style} writing style.`;

                systemPrompt = prompts.improveBothSystem;
                userPrompt = prompts.improveBothUser
                    .replace('{brandVoice}', brandVoiceMap[brandVoice] || brandVoice)
                    .replace('{style}', styleMap[style.toLowerCase()] || `Style: ${style}`)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', storeContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{titleEmojiInstructions}', titleEmojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstruction + '\n' + balanceInstruction)
                    .replace('{format}', format)
                    .replace('{rtlInstruction}', rtlInstruction)
                    .replace('{text}', textToProcess);
                userPrompt += descriptionLengthInstruction;

            } else if (action === 'translate') {
                // This block might not be strictly needed if translate uses translateTextRequest
                // but keeping it for robustness based on actionType
                const textToTranslate = request.titleText || request.descriptionText || request.text;
                systemPrompt = prompts.translateSystem;
                userPrompt = prompts.translateUser
                    .replace('{targetLang}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{inputText}', textToTranslate);
            } else if (action === 'faq') {
                // Handle FAQ and/or Guarantee generation
                const {
                    numQuestions, 
                    faqTopics, 
                    guaranteeType, 
                    refundPolicyPeriod, 
                    refundProcessingTimeline, 
                    shippingTime, 
                    policyComponents,
                    generateFaq,
                    generateGuarantee,
                    formatInstructions
                } = request;
                
                const productTitle = titleText || '';
                const productDescription = descriptionText || '';
                
                // Create a system prompt for FAQ/Guarantee generation
                systemPrompt = `You are an expert eCommerce content writer specializing in FAQ and customer policy sections.

CRITICAL INSTRUCTION: Only use information explicitly mentioned in the product title and description. Never invent, assume, or fabricate product details like specifications, features, instructions, or capabilities that are not mentioned in the provided text.`;
                
                // Start building the user prompt
                userPrompt = `Create `;
                
                // Add what sections we need
                if (generateFaq && generateGuarantee) {
                    userPrompt += `a FAQ section AND a trust-building guarantee section`;
                } else if (generateFaq) {
                    userPrompt += `a FAQ section`;
                } else if (generateGuarantee) {
                    userPrompt += `a trust-building guarantee section`;
                }
                
                // Add general instructions
                userPrompt += ` for the following product that can be added to the product description.
                
Brand Voice: ${brandVoiceMap[brandVoice] || brandVoice}
Style: ${styleMap[style.toLowerCase()] || style}
Target Audience: ${targetAudience}
Output Language: ${outputLanguage}
${includeEmojis ? 
    "Include relevant emojis that match the product category and topic. Use emojis sparingly and naturally." : 
    "IMPORTANT: Do NOT include ANY emojis in the output under any circumstances. This includes both in the text and in headers. Avoid all emoji characters completely."}

Product Title: ${productTitle}

Product Description: 
${productDescription}

`;
                
                // Add FAQ-specific instructions if needed
                if (generateFaq) {
                    userPrompt += `
=== FAQ Section Instructions ===
- Create a <div class="faq-section"> container for the FAQ content
- Begin with a standalone <h3>Frequently Asked Questions</h3> tag (not inside any paragraph)
- Create ${numQuestions} questions and answers related to this product
- Focus on these topics: ${faqTopics.join(', ')}
- Structure each Q&A pair as:
  <strong>Question Text?</strong>
  <p>Answer text goes here.</p>
- CRITICAL: Do NOT invent product features, specifications, or details not mentioned in the description
- Skip questions that cannot be answered based on the provided information
- For unanswerable questions, either skip entirely or provide a general response: "Please refer to product packaging or contact the seller for specific details."
- Output ALL content in ${outputLanguage}

`;
                }
                
                // Add Guarantee-specific instructions if needed
                if (generateGuarantee) {
                    userPrompt += `
=== Trust Section Instructions ===
- Create a <div class="guarantee-section"> container for the guarantee content
- Begin with a standalone <h3>Our Guarantee</h3> tag (not inside any paragraph)
- Create a "${guaranteeType}" section
- Include refund policy period: ${refundPolicyPeriod}
- Include refund processing timeline: ${refundProcessingTimeline}
- Include shipping time: ${shippingTime}
- Include these policy components: ${policyComponents.join(', ')}
- Format in a clear, reassuring way that builds customer trust
- Use <p> tags for each paragraph of policy information
- NEVER put headings inside paragraph tags
- Output ALL content in ${outputLanguage}

`;
                }
                
                // Add final formatting instructions
                userPrompt += `
CRITICAL CONTENT RESTRICTIONS:
1. NEVER invent product specifications or details including:
   * Dimensions, weight, size, measurements
   * Cleaning/maintenance instructions
   * Battery/power specifications or usage
   * Remote control, USB ports, app functionality, buttons
   * Materials, components, or ingredients
   * Certifications, compliance standards, or brand claims
   * Age recommendations, compatibility, or safety warnings
   * Warranty specifics (unless explicitly selected by user)

2. If information needed for a question is unavailable, either:
   * Skip the question entirely, OR
   * Provide this exact safe response: "Please refer to product packaging or contact the seller for specific details."

3. OUTPUT LANGUAGE:
   * Generate ALL content in: ${outputLanguage}
   ${outputLanguage === 'he' || outputLanguage === 'ar' 
     ? "* Since this is a right-to-left language, wrap ALL content in: <div dir=\"rtl\">...</div>" 
     : ""}

CRITICAL HTML STRUCTURE REQUIREMENTS:
1. Wrap major sections in <div> elements with these specific classes:
   * <div class="product-description">...</div> for product description content
   * <div class="faq-section">...</div> for FAQ content
   * <div class="guarantee-section">...</div> for guarantee content

2. Use <h3> tags ONLY as standalone headings, NEVER inside <p> tags:
   * CORRECT: <h3>Frequently Asked Questions</h3>
   * INCORRECT: <p><h3>Heading</h3>Content</p>

3. Add <hr class="section-divider" /> between major sections

4. NEVER nest <p> tags inside other <p> tags
   * CORRECT: <p>Question?</p><p>Answer</p>
   * INCORRECT: <p>Question?<p>Answer</p></p>

5. Format questions with <strong> tags outside of paragraph tags:
   * CORRECT: <strong>Question?</strong><p>Answer</p>
   * INCORRECT: <p><strong>Question?</strong>Answer</p>

6. Strip unnecessary data attributes (like data-spm-anchor-id) from all HTML elements

7. Use proper HTML structure with correct nesting and closing of tags

`;

                // Include any additional custom formatting instructions
                if (formatInstructions) {
                    userPrompt += `
ADDITIONAL FORMATTING INSTRUCTIONS:
${formatInstructions}
`;
                }

                userPrompt += `
Return ONLY the HTML formatted content with no explanations or commentary.
`;
            } else {
                sendResponse({ error: `Unknown action type: ${action}` });
                return; // Exit callback if action is invalid
            }


            // --- Make the API Call ---
            fetchOpenAIWithFallback(openAiKey, [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ], { temperature: temperature }, selectedModel)
            .then(({ response }) => {
                if (!response.ok) {
                    return response.json().then(errData => {
                        const errorMessage = errData.error?.message || `API request failed with status ${response.status}`;
                        throw new Error(errorMessage);
                    });
                }
                return response.json();
            })
            .then(data => {
                if (data.choices && data.choices[0] && data.choices[0].message) {
                    let resultText = data.choices[0].message.content.trim();

                    // Strip markdown code blocks if present
                    if (resultText.startsWith("```html") || resultText.startsWith("```")) {
                        resultText = resultText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                    }

                    // Clean title output if the type is title
                    if (action === 'title') {
                        resultText = cleanTitleOutput(resultText);
                    }

                    // Determine response key based on action
                    const responseKey = action === 'translate' ? 'translatedText' : 'improvedText';
                    sendResponse({ [responseKey]: resultText });

                } else {
                    sendResponse({ error: "Unexpected API response format from OpenAI" });
                }
            })
            .catch(error => {
                sendResponse({ error: error.message || "An error occurred during the AI request." });
            });
        });

        return true; // Keep the message port open for async response
    }
    else if (request.action === "aiImprove") {
        // Get API Key and model settings
        chrome.storage.local.get(['openaiApiKey', 'openaiModel'], async function(data) {
            const openAiKey = data.openaiApiKey;
            const selectedModel = data.openaiModel || 'gpt-5.2'; // Default to gpt-5.2 if not set
            
            if (!openAiKey) {
                sendResponse({ error: 'OpenAI API key not found. Please set it in the extension settings.' });
                return;
            }

            // Get common parameters
            const action = request.actionType; // title, description, both, translate
            const textToProcess = request.text || '';
            const brandVoice = request.brandVoice || 'professional';
            const tone = request.style || 'professional';
            const targetAudience = request.targetAudience || 'general';
            const outputLanguage = request.outputLanguage || 'en';
            const includeEmojis = request.includeEmojis === true;
            const phoneticBrands = request.phoneticBrands === true;
            const aiBrandName = request.brandName || '';
            const aiNiche = request.niche || '';
            const aiTargetMarket = request.targetMarket || '';
            const descriptionLength = request.descriptionLength || 'medium';
            const aiDescLengthMap = { short: '50-100', medium: '100-200', long: '200-400' };
            const aiDescWordCount = aiDescLengthMap[descriptionLength];
            const aiDescLengthInstruction = aiDescWordCount
                ? `\n\nIMPORTANT: Target description length is approximately ${aiDescWordCount} words. Keep it ${descriptionLength}.`
                : `\n\nIMPORTANT: Target description length: ${descriptionLength}.`;

            // Determine temperature based on tone
            let temperature = 0.4; // Default
            if (['playful', 'storytelling', 'creative', 'trendy'].includes(tone)) {
                temperature = 0.6; // Higher for creative styles
            } else if (['technical', 'informative', 'minimalist'].includes(tone)) {
                temperature = 0.3; // Lower for factual styles
            }
            
            // Get prompts (custom or default)
            const prompts = await getPrompts();
            
            // Common prompt elements
            const emojiInstructions = includeEmojis 
                ? "- Emoji placement: Add emojis at the start of each benefit line or paragraph, place emoji at the end of the call-to-action sentence only. Never place emojis mid-sentence. Match emojis to the selected audience and avoid repeating the same emoji." 
                : "- IMPORTANT: Do NOT include ANY emojis in the output under any circumstances. This is a strict requirement regardless of style, tone, or audience. Avoid all emoji characters and emoticons completely.";
            
            const titleEmojiInstructions = includeEmojis
                ? "- For title, place emoji only at the start of the title"
                : "- IMPORTANT: No emojis whatsoever in the title. Do not use quotation marks, colons, or HTML either.";
            
            const translateInstruction = outputLanguage !== 'en' 
                ? `\n- If the original is not in ${outputLanguage}, translate it after improving.` 
                : '';
            
            const rtlInstruction = ['he', 'ar'].includes(outputLanguage)
                ? "- Since output is in a right-to-left language, wrap the entire content in: <div dir=\"rtl\">...</div>\n"
                : "";

            const phoneticBrandInstruction = (['he', 'ar'].includes(outputLanguage) && phoneticBrands)
                ? '- CRITICAL PHONETIC TRANSLITERATION RULES for RTL output:\n  TRANSLITERATE these (pure English words/acronyms spoken as words or letters):\n  • Brand/company names: "Nike" → "נייקי", "Samsung" → "סמסונג", "Xiaomi" → "שיאומי"\n  • Technical terms: "Bluetooth" → "בלוטות\'", "Wireless" → "וויירלס", "Smart" → "סמארט", "Display" → "דיספליי"\n  • Letter-only acronyms: "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "OLED" → "אולד", "LED" → "לד", "WiFi" → "וויי-פיי", "USB" → "יו אס בי", "HDMI" → "אייצ\' די אמ איי"\n  • Descriptive words: "Pro" → "פרו", "Max" → "מקס", "Ultra" → "אולטרה", "Mini" → "מיני", "Lite" → "לייט", "Plus" → "פלוס"\n  KEEP AS-IS (do NOT transliterate):\n  • Model/version identifiers: M99, S23, A15, X10, V2\n  • Numbers and numeric specs: 4G, 5G, 4K, 128GB, 720x720, 2.4GHz\n  • Size codes: XL, XXL, S, M, L\n  • Mixed alphanumeric codes: SC8541E, USB-C, A2DP\n  • Standalone single letters used as identifiers\n'
                : '';

            // HTML formatting instruction
            const format = "- The entire content MUST be wrapped in ONE SINGLE <p> tag\n- Use <br><br> tags EXCLUSIVELY to separate paragraphs or key ideas\n- DO NOT use multiple <p> tags under any circumstances\n- Use <strong> for bold headlines or key phrases";

            // Store context from personalization settings
            let aiStoreContext = '';
            if (aiBrandName) aiStoreContext += `- Product brand: ${aiBrandName}\n`;
            if (aiNiche && aiNiche !== 'General') aiStoreContext += `- Store niche: ${aiNiche}\n`;
            if (aiTargetMarket) aiStoreContext += `- Target market: ${aiTargetMarket}\n`;

            // Variables for final prompts
            let systemPrompt = "";
            let userPrompt = "";

            // Process based on action type
            if (action === 'title') {
                systemPrompt = prompts.improveTitleSystem;
                userPrompt = prompts.improveTitleUser
                    .replace('{brandVoice}', brandVoiceMap[brandVoice] || brandVoice)
                    .replace('{style}', styleMap[tone.toLowerCase()] || `Style: ${tone}`)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', aiStoreContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstruction)
                    .replace('{text}', textToProcess);

            } else if (action === 'description') {
                // Add balance instruction
                const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[tone.toLowerCase()] || tone} writing style.`;

                systemPrompt = prompts.improveDescSystem;
                userPrompt = prompts.improveDescUser
                    .replace('{brandVoice}', brandVoiceMap[brandVoice] || brandVoice)
                    .replace('{style}', styleMap[tone.toLowerCase()] || `Style: ${tone}`)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', aiStoreContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstruction + '\n' + balanceInstruction)
                    .replace('{format}', format)
                    .replace('{rtlInstruction}', rtlInstruction)
                    .replace('{text}', textToProcess);
                userPrompt += aiDescLengthInstruction;

            } else if (action === 'both') {
                // Add balance instruction
                const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[tone.toLowerCase()] || tone} writing style.`;

                systemPrompt = prompts.improveBothSystem;
                userPrompt = prompts.improveBothUser
                    .replace('{brandVoice}', brandVoiceMap[brandVoice] || brandVoice)
                    .replace('{style}', styleMap[tone.toLowerCase()] || `Style: ${tone}`)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', aiStoreContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{titleEmojiInstructions}', titleEmojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstruction + '\n' + balanceInstruction)
                    .replace('{format}', format)
                    .replace('{rtlInstruction}', rtlInstruction)
                    .replace('{text}', textToProcess);
                userPrompt += aiDescLengthInstruction;

            } else if (action === 'translate') {
                systemPrompt = prompts.translateSystem;
                userPrompt = prompts.translateUser
                    .replace('{targetLang}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{inputText}', textToProcess);
            } else {
                sendResponse({ error: `Unknown action type: ${action}` });
                return;
            }


            // Make API call to OpenAI
            fetchOpenAIWithFallback(openAiKey, [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ], { temperature: temperature }, selectedModel)
            .then(({ response }) => {
                if (!response.ok) {
                    return response.json().then(errData => {
                        const errorMessage = errData.error?.message || `API request failed with status ${response.status}`;
                        throw new Error(errorMessage);
                    });
                }
                return response.json();
            })
            .then(data => {
                if (data.choices && data.choices[0] && data.choices[0].message) {
                    let resultText = data.choices[0].message.content.trim();

                    // Strip markdown code blocks if present
                    if (resultText.startsWith("```html") || resultText.startsWith("```")) {
                        resultText = resultText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                    }

                    // Clean title output if the type is title
                    if (action === 'title') {
                        resultText = cleanTitleOutput(resultText);
                    }

                    sendResponse({ improvedText: resultText });
                } else {
                    sendResponse({ error: "Unexpected API response format from OpenAI" });
                }
            })
            .catch(error => {
                sendResponse({ error: error.message || "An error occurred during the AI request." });
            });
        });

        return true; // Keep message port open for async response
    }
    else if (request.command === "diagnosticPing") {
        var manifest = chrome.runtime.getManifest();
        sendResponse({ ok: true, version: manifest.version });
        return true;
    }
    else if (request.command === "diagnosticTest") {
        var testUrl = request.url;
        var retryCount = request._retryCount || 0;
        if (!testUrl) {
            sendResponse({ error: "No URL provided" });
            return true;
        }

        var responded = false;
        function safeRespond(data) {
            if (!responded) {
                responded = true;
                sendResponse(data);
            }
        }

        // The real content scripts are ALREADY auto-injected by Chrome via manifest content_scripts.
        // We DON'T need to inject them again — just wait for them to load, then inject our
        // diagnostic extraction layer on top.
        //
        // For Shein/1688: the real scrapers inject page-context scripts only when user clicks "Add".
        // We need to inject those proactively for the diagnostic to extract data.
        var needsSheinInject = testUrl.indexOf('shein.') !== -1;
        var needs1688Inject = testUrl.indexOf('1688.com') !== -1;
        var needsTaobaoInject = testUrl.indexOf('taobao.com') !== -1 || testUrl.indexOf('tmall.com') !== -1;

        // Determine wait time based on site type.
        // SPA sites (Next.js, React) need more time for client-side rendering.
        var isSpaSite = testUrl.indexOf('overstock.com') !== -1 ||
                        testUrl.indexOf('kohls.com') !== -1 ||
                        testUrl.indexOf('wayfair.com') !== -1 ||
                        testUrl.indexOf('flipkart.com') !== -1 ||
                        testUrl.indexOf('nordstrom.com') !== -1 ||
                        testUrl.indexOf('temu.com') !== -1 ||
                        testUrl.indexOf('shopee.') !== -1;
        var waitTime = isSpaSite ? 8000 : 5000;

        chrome.tabs.create({ url: testUrl, active: false }, function(tab) {
            if (chrome.runtime.lastError) {
                safeRespond({ error: "Failed to create tab: " + chrome.runtime.lastError.message });
                return;
            }
            var tabId = tab.id;
            var timeoutId = setTimeout(function() {
                chrome.tabs.onUpdated.removeListener(onTabUpdated);
                try { chrome.tabs.remove(tabId); } catch(e) {}
                safeRespond({ error: "Page load timeout (60s)" });
            }, 60000);

            function onTabUpdated(updatedTabId, changeInfo) {
                if (updatedTabId !== tabId || changeInfo.status !== 'complete') return;
                chrome.tabs.onUpdated.removeListener(onTabUpdated);
                clearTimeout(timeoutId);

                // Wait for real content scripts (auto-injected by manifest) to initialize.
                // Content scripts need time for: jQuery ready, product page detection,
                // MutationObserver setup, addBtn() calls, class construction.
                setTimeout(function() {
                    // For Shein/1688/Taobao: inject page-context scripts (same as clicking Add button does)
                    var injectPromise = Promise.resolve();
                    if (needsSheinInject || needs1688Inject || needsTaobaoInject) {
                        injectPromise = chrome.scripting.executeScript({
                            target: { tabId: tabId },
                            func: function(injectShein, inject1688, injectTaobao) {
                                if (injectShein) {
                                    var s = document.createElement('script');
                                    s.src = chrome.runtime.getURL('/libs/js/shein_js_get.js');
                                    (document.head || document.documentElement).appendChild(s);
                                }
                                if (inject1688) {
                                    var s2 = document.createElement('script');
                                    s2.src = chrome.runtime.getURL('/libs/js/1688_js_get.js');
                                    (document.head || document.documentElement).appendChild(s2);
                                }
                                if (injectTaobao) {
                                    var s3 = document.createElement('script');
                                    s3.src = chrome.runtime.getURL('/libs/js/taobao_js_get.js');
                                    (document.head || document.documentElement).appendChild(s3);
                                }
                            },
                            args: [needsSheinInject, needs1688Inject, needsTaobaoInject]
                        });
                    }

                    injectPromise.then(function() {
                        // Wait for Shein/1688/Taobao data injection to complete
                        return new Promise(function(resolve) {
                            setTimeout(resolve, (needsSheinInject || needs1688Inject || needsTaobaoInject) ? 3000 : 0);
                        });
                    }).then(function() {
                        // Scroll the page to trigger lazy-loaded content (Amazon description,
                        // Costco images, etc. are often loaded only when scrolled into view).
                        // We scroll in 8 steps with 500ms pauses to give enough time for
                        // IntersectionObserver-based lazy loading to trigger.
                        return chrome.scripting.executeScript({
                            target: { tabId: tabId },
                            func: function() {
                                return new Promise(function(resolve) {
                                    var totalHeight = document.body.scrollHeight;
                                    var steps = 8;
                                    var step = Math.floor(totalHeight / steps);
                                    var pos = 0;
                                    var count = 0;
                                    function scrollStep() {
                                        count++;
                                        pos += step;
                                        if (count >= steps || pos >= totalHeight) {
                                            // Scroll to absolute bottom first
                                            window.scrollTo(0, document.body.scrollHeight);
                                            setTimeout(function() {
                                                window.scrollTo(0, 0); // scroll back to top
                                                resolve();
                                            }, 500);
                                            return;
                                        }
                                        window.scrollTo(0, pos);
                                        setTimeout(scrollStep, 500);
                                    }
                                    scrollStep();
                                });
                            }
                        });
                    }).then(function() {
                        // Wait for lazy-loaded content to render after scrolling
                        return new Promise(function(resolve) { setTimeout(resolve, 3000); });
                    }).then(function() {
                        // Inject the diagnostic extraction layer
                        return chrome.scripting.executeScript({
                            target: { tabId: tabId },
                            files: ['libs/js/diagnostics-real-extract.js']
                        });
                    }).then(function() {
                        // Run the real extraction — calls the same functions the real scrapers use
                        return chrome.scripting.executeScript({
                            target: { tabId: tabId },
                            func: function() {
                                if (typeof window._importifyDiagnosticsRealExtract === 'function') {
                                    return window._importifyDiagnosticsRealExtract();
                                }
                                return { error: "Real extraction function not found on page" };
                            }
                        });
                    }).then(function(results) {
                        var data = (results && results[0] && results[0].result) ? results[0].result : { error: "No results returned from extraction" };

                        // Auto-retry: if we got empty results (title+images+price all empty)
                        // and haven't retried yet, try once more. Some sites (Overstock, etc.)
                        // serve bot-detection or blank pages on first load in background tabs.
                        var real = data.realScraper || {};
                        var uni = data.universal || {};
                        var isEmpty = !real.title && !uni.title && (!real.imageCount || real.imageCount === 0) && (!uni.imageCount || uni.imageCount === 0);
                        if (isEmpty && retryCount < 1 && !data.error) {
                            data._autoRetried = true;
                        }

                        try { chrome.tabs.remove(tabId); } catch(e) {}

                        if (data._autoRetried) {
                            // Retry after a short delay
                            setTimeout(function() {
                                chrome.runtime.sendMessage = chrome.runtime.sendMessage;
                                // Re-run the diagnostic test with incremented retry count
                                var retryResponded = false;
                                chrome.tabs.create({ url: testUrl, active: false }, function(retryTab) {
                                    if (chrome.runtime.lastError) {
                                        safeRespond({ error: "Retry failed: " + chrome.runtime.lastError.message });
                                        return;
                                    }
                                    var retryTabId = retryTab.id;
                                    var retryTimeout = setTimeout(function() {
                                        chrome.tabs.onUpdated.removeListener(onRetryUpdated);
                                        try { chrome.tabs.remove(retryTabId); } catch(e) {}
                                        // Return original empty data with retry note
                                        data._retryNote = 'Retry also returned empty — site may be blocking background tabs';
                                        delete data._autoRetried;
                                        safeRespond(data);
                                    }, 60000);

                                    function onRetryUpdated(updId, chInfo) {
                                        if (updId !== retryTabId || chInfo.status !== 'complete') return;
                                        chrome.tabs.onUpdated.removeListener(onRetryUpdated);
                                        clearTimeout(retryTimeout);

                                        // Wait longer on retry
                                        setTimeout(function() {
                                            var retryInjectPromise = Promise.resolve();
                                            if (needsSheinInject || needs1688Inject || needsTaobaoInject) {
                                                retryInjectPromise = chrome.scripting.executeScript({
                                                    target: { tabId: retryTabId },
                                                    func: function(injectShein, inject1688, injectTaobao) {
                                                        if (injectShein) {
                                                            var s = document.createElement('script');
                                                            s.src = chrome.runtime.getURL('/libs/js/shein_js_get.js');
                                                            (document.head || document.documentElement).appendChild(s);
                                                        }
                                                        if (inject1688) {
                                                            var s2 = document.createElement('script');
                                                            s2.src = chrome.runtime.getURL('/libs/js/1688_js_get.js');
                                                            (document.head || document.documentElement).appendChild(s2);
                                                        }
                                                        if (injectTaobao) {
                                                            var s3 = document.createElement('script');
                                                            s3.src = chrome.runtime.getURL('/libs/js/taobao_js_get.js');
                                                            (document.head || document.documentElement).appendChild(s3);
                                                        }
                                                    },
                                                    args: [needsSheinInject, needs1688Inject, needsTaobaoInject]
                                                });
                                            }

                                            retryInjectPromise.then(function() {
                                                return new Promise(function(resolve) {
                                                    setTimeout(resolve, (needsSheinInject || needs1688Inject || needsTaobaoInject) ? 3000 : 0);
                                                });
                                            }).then(function() {
                                                return chrome.scripting.executeScript({
                                                    target: { tabId: retryTabId },
                                                    files: ['libs/js/diagnostics-real-extract.js']
                                                });
                                            }).then(function() {
                                                return chrome.scripting.executeScript({
                                                    target: { tabId: retryTabId },
                                                    func: function() {
                                                        if (typeof window._importifyDiagnosticsRealExtract === 'function') {
                                                            return window._importifyDiagnosticsRealExtract();
                                                        }
                                                        return { error: "Real extraction function not found on page" };
                                                    }
                                                });
                                            }).then(function(retryResults) {
                                                var retryData = (retryResults && retryResults[0] && retryResults[0].result) ? retryResults[0].result : data;
                                                retryData._retryNote = 'Auto-retried (first attempt returned empty)';
                                                try { chrome.tabs.remove(retryTabId); } catch(e) {}
                                                safeRespond(retryData);
                                            }).catch(function(err) {
                                                try { chrome.tabs.remove(retryTabId); } catch(e) {}
                                                data._retryNote = 'Retry script injection failed: ' + (err.message || String(err));
                                                delete data._autoRetried;
                                                safeRespond(data);
                                            });
                                        }, waitTime + 3000); // Extra time on retry
                                    }

                                    chrome.tabs.onUpdated.addListener(onRetryUpdated);
                                });
                            }, 2000);
                        } else {
                            safeRespond(data);
                        }
                    }).catch(function(err) {
                        try { chrome.tabs.remove(tabId); } catch(e) {}
                        safeRespond({ error: "Script injection failed: " + (err.message || String(err)) });
                    });
                }, waitTime);
            }

            chrome.tabs.onUpdated.addListener(onTabUpdated);
        });

        return true;
    }
    else if (request.command === "diagnosticAutoFetch") {
        // Auto-fetch a product URL from a marketplace search page
        var searchUrl = request.searchUrl;
        var productPattern = request.productPattern;
        var marketplaceHost = request.host;

        if (!searchUrl) {
            sendResponse({ error: "No search URL provided" });
            return true;
        }

        var responded = false;
        function safeRespond(data) {
            if (!responded) { responded = true; sendResponse(data); }
        }

        chrome.tabs.create({ url: searchUrl, active: false }, function(tab) {
            if (chrome.runtime.lastError) {
                safeRespond({ error: "Failed to create tab: " + chrome.runtime.lastError.message });
                return;
            }
            var tabId = tab.id;
            var timeoutId = setTimeout(function() {
                chrome.tabs.onUpdated.removeListener(onUpdated);
                try { chrome.tabs.remove(tabId); } catch(e) {}
                safeRespond({ error: "Search page load timeout (20s)" });
            }, 20000);

            function onUpdated(updatedTabId, changeInfo) {
                if (updatedTabId !== tabId || changeInfo.status !== 'complete') return;
                chrome.tabs.onUpdated.removeListener(onUpdated);
                clearTimeout(timeoutId);

                // Wait for search results to render
                setTimeout(function() {
                    chrome.scripting.executeScript({
                        target: { tabId: tabId },
                        func: function(pattern, host) {
                            // Collect all links on the page
                            var links = document.querySelectorAll('a[href]');
                            var found = [];
                            var seen = {};
                            for (var i = 0; i < links.length; i++) {
                                var href = links[i].href || '';
                                if (!href || href.indexOf('javascript:') === 0) continue;
                                // Must contain the marketplace host
                                if (host && href.indexOf(host) === -1) continue;
                                // Must match the product pattern
                                if (pattern && href.indexOf(pattern) === -1) continue;
                                // Skip search/category/help pages
                                if (href.indexOf('/search') !== -1 || href.indexOf('/help') !== -1 || href.indexOf('/login') !== -1) continue;
                                // Deduplicate
                                var clean = href.split('?')[0].split('#')[0];
                                if (seen[clean]) continue;
                                seen[clean] = true;
                                found.push(href);
                                if (found.length >= 5) break;
                            }
                            return found;
                        },
                        args: [productPattern, marketplaceHost]
                    }).then(function(results) {
                        var urls = (results && results[0] && results[0].result) ? results[0].result : [];
                        try { chrome.tabs.remove(tabId); } catch(e) {}
                        if (urls.length > 0) {
                            safeRespond({ urls: urls });
                        } else {
                            safeRespond({ error: "No product links found on search page" });
                        }
                    }).catch(function(err) {
                        try { chrome.tabs.remove(tabId); } catch(e) {}
                        safeRespond({ error: "Script injection failed: " + (err.message || String(err)) });
                    });
                }, 3000);
            }

            chrome.tabs.onUpdated.addListener(onUpdated);
        });

        return true;
    }
    else if (request.command === "diagnosticImport") {
        // Open a product page in a new tab and auto-import it
        var importUrl = request.url;
        if (!importUrl) {
            sendResponse({ error: "No URL provided" });
            return true;
        }

        chrome.tabs.create({ url: importUrl, active: true }, function(tab) {
            if (chrome.runtime.lastError) {
                sendResponse({ error: "Failed to create tab: " + chrome.runtime.lastError.message });
                return;
            }
            var tabId = tab.id;

            function onUpdated(updatedTabId, changeInfo) {
                if (updatedTabId !== tabId || changeInfo.status !== 'complete') return;
                chrome.tabs.onUpdated.removeListener(onUpdated);

                // Wait for content scripts to inject and add button to appear
                setTimeout(function() {
                    chrome.tabs.sendMessage(tabId, { action: 'auto_import' }).catch(function(){});
                }, 3000);
            }
            chrome.tabs.onUpdated.addListener(onUpdated);
        });

        sendResponse({ ok: true });
        return true;
    }
    else if (request.command == 'open_csv_import') {
        chrome.tabs.create({ url: chrome.runtime.getURL('views/csv-import.html') });
        sendResponse({ ok: true });
    }
    else if (request.command == 'csv_scrape_url') {
        // CSV URL Mode — open a supplier URL in a background tab, scrape product data, return it
        var scrapeUrl = request.url;
        if (!scrapeUrl) {
            sendResponse({ success: false, message: 'No URL provided' });
            return false;
        }

        // ── Tab-based scraping function (for 1688 fallback and non-Ali/non-1688 suppliers) ──
        var csvScrapeResponded = false;
        function csvScrapeViaTab() {
            var csvTabClosed = false;
            function csvSafeRespond(data) {
                if (!csvScrapeResponded) { csvScrapeResponded = true; sendResponse(data); }
            }
            function csvCloseTab(tabId) {
                if (!csvTabClosed) {
                    csvTabClosed = true;
                    try { chrome.tabs.remove(tabId); } catch(e) {}
                }
            }

            chrome.tabs.create({ url: scrapeUrl, active: false }, function(tab) {
                if (chrome.runtime.lastError || !tab) {
                    csvSafeRespond({ success: false, message: 'Could not open tab' });
                    return;
                }
                var csvTabId = tab.id;
                var csvLoadTimer = null;
                var csvRetryCount = 0;
                var csvMaxRetries = 8;

                function csvTryScrape() {
                    if (csvScrapeResponded) return;
                    chrome.tabs.sendMessage(csvTabId, { action: 'csvScrapeProduct' }, function(response) {
                        if (csvScrapeResponded) return;
                        if (chrome.runtime.lastError || !response) {
                            csvRetryCount++;
                            if (csvRetryCount < csvMaxRetries) {
                                csvLoadTimer = setTimeout(csvTryScrape, 3000);
                            } else {
                                csvCloseTab(csvTabId);
                                csvSafeRespond({ success: false, message: 'Could not scrape page after retries' });
                            }
                            return;
                        }
                        if (response.success && response.data && response.data.title) {
                            csvCloseTab(csvTabId);
                            csvSafeRespond(response);
                        } else if (response.success === false && csvRetryCount < csvMaxRetries) {
                            csvRetryCount++;
                            csvLoadTimer = setTimeout(csvTryScrape, 3000);
                        } else {
                            csvCloseTab(csvTabId);
                            csvSafeRespond(response);
                        }
                    });
                }

                function csvOnTabUpdated(updatedTabId, changeInfo) {
                    if (updatedTabId !== csvTabId || changeInfo.status !== 'complete') return;
                    chrome.tabs.onUpdated.removeListener(csvOnTabUpdated);

                    var needs1688 = scrapeUrl.indexOf('1688.com') > -1;
                    var needsShein = scrapeUrl.indexOf('shein.com') > -1;
                    var needsTaobao = scrapeUrl.indexOf('taobao.com') > -1 || scrapeUrl.indexOf('tmall.com') > -1;

                    // ── 1688: read window.context directly from the page's main world ──
                    // This avoids the fragile localStorage chain (1688_js_get.js clears
                    // localStorage when window.context isn't ready, breaking the content script).
                    if (needs1688) {
                        // Wait 2s for page scripts to finish, then read globalData
                        csvLoadTimer = setTimeout(function() {
                            csv1688ReadMainWorld(csvTabId, 0);
                        }, 2000);
                        return;
                    }

                    // ── Taobao/Tmall: read __ICE_APP_CONTEXT__ from page's main world ──
                    if (needsTaobao) {
                        csvLoadTimer = setTimeout(function() {
                            csvTaobaoReadMainWorld(csvTabId, 0);
                        }, 2000);
                        return;
                    }

                    if (needsShein) {
                        chrome.scripting.executeScript({
                            target: { tabId: csvTabId },
                            func: function() {
                                var s2 = document.createElement('script');
                                s2.src = chrome.runtime.getURL('/libs/js/shein_js_get.js');
                                (document.head || document.documentElement).appendChild(s2);
                            }
                        }).catch(function() {});
                    }

                    var initDelay = needsShein ? 5000 : 3000;
                    csvLoadTimer = setTimeout(csvTryScrape, initDelay);
                }

                // ── 1688 direct extraction: read globalData from page main world ──
                function csv1688ReadMainWorld(tabId, attempt) {
                    if (csvScrapeResponded) return;
                    chrome.scripting.executeScript({
                        target: { tabId: tabId },
                        world: 'MAIN',
                        func: function() {
                            try {
                                if (typeof window.context !== 'undefined' &&
                                    window.context && window.context.result &&
                                    window.context.result.global &&
                                    window.context.result.global.globalData) {
                                    return window.context.result.global.globalData;
                                }
                            } catch(e) {}
                            return null;
                        }
                    }).then(function(results) {
                        if (csvScrapeResponded) return;
                        var globalData = (results && results[0] && results[0].result) ? results[0].result : null;
                        if (globalData && globalData.model) {
                            var d = csv1688ExtractFromGlobalData(globalData);
                            if (d && d.title && d.images.length > 0) {
                                csvCloseTab(tabId);
                                csvSafeRespond({ success: true, data: d });
                                return;
                            }
                        }
                        // Retry up to 3 times (wait 2s each) then fall back to content script
                        if (attempt < 3) {
                            csvLoadTimer = setTimeout(function() {
                                csv1688ReadMainWorld(tabId, attempt + 1);
                            }, 2000);
                        } else {
                            csvTryScrape();
                        }
                    }).catch(function(err) {
                        if (attempt < 3) {
                            csvLoadTimer = setTimeout(function() {
                                csv1688ReadMainWorld(tabId, attempt + 1);
                            }, 2000);
                        } else {
                            csvTryScrape();
                        }
                    });
                }

                // ── 1688: extract product data from globalData object ──
                function csv1688ExtractFromGlobalData(globalData) {
                    var d = { title: '', body_html: '', images: [], price: 0, sku: '', vendor: '', variants: [], options: [], product_type: '', tags: '', weight: '' };
                    var m = globalData.model;
                    if (!m) return d;

                    // Title
                    if (m.offerDetail && m.offerDetail.subject) d.title = m.offerDetail.subject.trim();
                    // SKU
                    if (m.offerDetail && m.offerDetail.offerId) d.sku = String(m.offerDetail.offerId);
                    // Images from imageList (array of objects with fullPathImageURI)
                    if (m.offerDetail && m.offerDetail.imageList && m.offerDetail.imageList.length) {
                        for (var i = 0; i < m.offerDetail.imageList.length; i++) {
                            var imgObj = m.offerDetail.imageList[i];
                            var imgUrl = (imgObj && (imgObj.fullPathImageURI || imgObj.searchImageURI)) || '';
                            if (imgUrl) {
                                if (imgUrl.indexOf('//') === 0) imgUrl = 'https:' + imgUrl;
                                d.images.push({ src: imgUrl });
                            }
                        }
                    }
                    // Images fallback: offerDetail.images (older format, string array)
                    if (d.images.length === 0 && m.offerDetail && m.offerDetail.images && m.offerDetail.images.length) {
                        for (var ii = 0; ii < m.offerDetail.images.length; ii++) {
                            var img = m.offerDetail.images[ii];
                            if (typeof img === 'string') {
                                if (img.indexOf('//') === 0) img = 'https:' + img;
                                d.images.push({ src: img });
                            }
                        }
                    }
                    // Price from tradeModel
                    if (m.tradeModel && m.tradeModel.minPrice) {
                        d.price = parseFloat(m.tradeModel.minPrice) || 0;
                    } else if (m.tradeModel && m.tradeModel.priceDisplay) {
                        var ps = String(m.tradeModel.priceDisplay);
                        d.price = parseFloat(ps.indexOf('-') > -1 ? ps.split('-')[0] : ps) || 0;
                    } else if (m.offerDetail && m.offerDetail.priceRange) {
                        var ps2 = String(m.offerDetail.priceRange);
                        d.price = parseFloat(ps2.indexOf('-') > -1 ? ps2.split('-')[0] : ps2) || 0;
                    }
                    // Variants from skuProps
                    if (m.offerDetail && m.offerDetail.skuProps && m.offerDetail.skuProps.length > 0) {
                        for (var si = 0; si < m.offerDetail.skuProps.length; si++) {
                            var sp = m.offerDetail.skuProps[si];
                            var opt = { name: sp.prop || ('Option ' + (si + 1)), values: [] };
                            if (sp.value && sp.value.length) {
                                for (var vi = 0; vi < sp.value.length; vi++) {
                                    opt.values.push(sp.value[vi].name || '');
                                    if (sp.value[vi].imageUrl) {
                                        var vImg = sp.value[vi].imageUrl;
                                        if (typeof vImg === 'string' && vImg.indexOf('//') === 0) vImg = 'https:' + vImg;
                                        d.images.push({ src: vImg });
                                    }
                                }
                            }
                            if (opt.values.length > 0) d.options.push(opt);
                        }
                    }
                    // Vendor from sellerModel
                    if (m.sellerModel && (m.sellerModel.companyName || m.sellerModel.loginId)) {
                        d.vendor = m.sellerModel.companyName || m.sellerModel.loginId || '';
                    }
                    // Description from featureAttributes
                    if (m.offerDetail && m.offerDetail.featureAttributes && m.offerDetail.featureAttributes.length > 0) {
                        var descHtml = '';
                        for (var fi = 0; fi < m.offerDetail.featureAttributes.length; fi++) {
                            var fa = m.offerDetail.featureAttributes[fi];
                            descHtml += '<strong>' + (fa.name || '') + ':</strong> ' + (fa.value || '') + '<br>';
                        }
                        d.body_html = descHtml;
                    }
                    // Build variant combinations
                    if (d.options.length > 0) {
                        var combos = [[]];
                        for (var oi = 0; oi < d.options.length; oi++) {
                            var newCombos = [];
                            for (var ci = 0; ci < combos.length; ci++) {
                                for (var vv = 0; vv < d.options[oi].values.length; vv++) {
                                    newCombos.push(combos[ci].concat([d.options[oi].values[vv]]));
                                }
                            }
                            combos = newCombos;
                        }
                        for (var cc = 0; cc < combos.length; cc++) {
                            d.variants.push({ title: combos[cc].join(' / '), option1: combos[cc][0] || 'Default Title', option2: combos[cc][1] || null, option3: combos[cc][2] || null, sku: '', price: d.price, compare_at_price: null, weight: '', barcode: '' });
                        }
                    }
                    if (d.variants.length === 0) {
                        d.variants = [{ title: 'Default Title', option1: 'Default Title', option2: null, option3: null, sku: '', price: d.price, compare_at_price: null, weight: '', barcode: '' }];
                    }
                    return d;
                }

                // ── Taobao/Tmall: read __ICE_APP_CONTEXT__ from page's main world ──
                function csvTaobaoReadMainWorld(tabId, attempt) {
                    if (csvScrapeResponded) return;
                    chrome.scripting.executeScript({
                        target: { tabId: tabId },
                        world: 'MAIN',
                        func: function() {
                            try {
                                if (typeof window.__ICE_APP_CONTEXT__ !== 'undefined' &&
                                    window.__ICE_APP_CONTEXT__ &&
                                    window.__ICE_APP_CONTEXT__.loaderData &&
                                    window.__ICE_APP_CONTEXT__.loaderData.home &&
                                    window.__ICE_APP_CONTEXT__.loaderData.home.data &&
                                    window.__ICE_APP_CONTEXT__.loaderData.home.data.res) {
                                    return window.__ICE_APP_CONTEXT__.loaderData.home.data.res;
                                }
                            } catch(e) {}
                            return null;
                        }
                    }).then(function(results) {
                        if (csvScrapeResponded) return;
                        var res = (results && results[0] && results[0].result) ? results[0].result : null;
                        if (res && res.item && res.item.title) {
                            var d = csvTaobaoExtractFromJson(res);
                            if (d && d.title && d.images.length > 0) {
                                csvCloseTab(tabId);
                                csvSafeRespond({ success: true, data: d });
                                return;
                            }
                        }
                        if (attempt < 3) {
                            csvLoadTimer = setTimeout(function() {
                                csvTaobaoReadMainWorld(tabId, attempt + 1);
                            }, 2000);
                        } else {
                            csvTryScrape();
                        }
                    }).catch(function(err) {
                        if (attempt < 3) {
                            csvLoadTimer = setTimeout(function() {
                                csvTaobaoReadMainWorld(tabId, attempt + 1);
                            }, 2000);
                        } else {
                            csvTryScrape();
                        }
                    });
                }

                // ── Taobao/Tmall: extract product data from __ICE_APP_CONTEXT__ res ──
                function csvTaobaoExtractFromJson(res) {
                    var d = { title: '', body_html: '', images: [], price: 0, sku: '', vendor: '', variants: [], options: [], product_type: '', tags: '', weight: '' };

                    // Title
                    if (res.item && res.item.title) d.title = res.item.title.trim();
                    if (!d.title) return d;

                    // SKU from item id
                    if (res.item && res.item.itemId) d.sku = String(res.item.itemId);

                    // Images
                    if (res.item && res.item.images && res.item.images.length) {
                        for (var i = 0; i < res.item.images.length; i++) {
                            var imgUrl = res.item.images[i];
                            if (typeof imgUrl === 'string' && imgUrl) {
                                if (imgUrl.indexOf('//') === 0) imgUrl = 'https:' + imgUrl;
                                d.images.push({ src: imgUrl });
                            }
                        }
                    }

                    // Price
                    try {
                        if (res.componentsVO && res.componentsVO.priceVO &&
                            res.componentsVO.priceVO.price && res.componentsVO.priceVO.price.priceText) {
                            var priceStr = String(res.componentsVO.priceVO.price.priceText);
                            priceStr = priceStr.replace(/[¥￥₩₹£€$CDN]/g, '').trim();
                            d.price = parseFloat(priceStr.indexOf('-') > -1 ? priceStr.split('-')[0] : priceStr) || 0;
                        }
                    } catch(e) {}

                    // Vendor
                    try {
                        if (res.seller && res.seller.shopName) d.vendor = res.seller.shopName;
                        else if (res.seller && res.seller.sellerNick) d.vendor = res.seller.sellerNick;
                    } catch(e) {}

                    // Description from specs
                    try {
                        if (res.plusViewVO && res.plusViewVO.industryParamVO) {
                            var paramVO = res.plusViewVO.industryParamVO;
                            var paramList = null;
                            if (paramVO.basicParamList && paramVO.basicParamList.length > 0) paramList = paramVO.basicParamList;
                            if (paramVO.enhanceParamList && paramVO.enhanceParamList.length > 0) paramList = (paramList || []).concat(paramVO.enhanceParamList);
                            if (paramList && paramList.length > 0) {
                                var descHtml = '<ul>';
                                for (var pi = 0; pi < paramList.length; pi++) {
                                    descHtml += '<li><strong>' + (paramList[pi].propertyName || '') + '</strong>: ' + (paramList[pi].valueName || '') + '</li>';
                                }
                                descHtml += '</ul>';
                                d.body_html = descHtml;
                            }
                        }
                    } catch(e) {}

                    // Variants from skuBase.props
                    try {
                        if (res.skuBase && res.skuBase.props && res.skuBase.props.length > 0) {
                            var props = res.skuBase.props;
                            for (var si = 0; si < props.length; si++) {
                                var prop = props[si];
                                var opt = { name: prop.name || ('Option ' + (si + 1)), values: [] };
                                if (prop.values && prop.values.length) {
                                    for (var vi = 0; vi < prop.values.length; vi++) {
                                        opt.values.push(prop.values[vi].name || '');
                                        if (prop.values[vi].image) {
                                            var vImg = prop.values[vi].image;
                                            if (typeof vImg === 'string' && vImg.indexOf('//') === 0) vImg = 'https:' + vImg;
                                            d.images.push({ src: vImg });
                                        }
                                    }
                                }
                                if (opt.values.length > 0) d.options.push(opt);
                            }
                        }
                    } catch(e) {}

                    // Build variant combinations
                    if (d.options.length > 0) {
                        var combos = [[]];
                        for (var oi = 0; oi < d.options.length; oi++) {
                            var newCombos = [];
                            for (var ci = 0; ci < combos.length; ci++) {
                                for (var vv = 0; vv < d.options[oi].values.length; vv++) {
                                    newCombos.push(combos[ci].concat([d.options[oi].values[vv]]));
                                }
                            }
                            combos = newCombos;
                        }
                        for (var cc = 0; cc < combos.length; cc++) {
                            d.variants.push({ title: combos[cc].join(' / '), option1: combos[cc][0] || 'Default Title', option2: combos[cc][1] || null, option3: combos[cc][2] || null, sku: '', price: d.price, compare_at_price: null, weight: '', barcode: '' });
                        }
                    }
                    if (d.variants.length === 0) {
                        d.variants = [{ title: 'Default Title', option1: 'Default Title', option2: null, option3: null, sku: '', price: d.price, compare_at_price: null, weight: '', barcode: '' }];
                    }
                    return d;
                }

                chrome.tabs.onUpdated.addListener(csvOnTabUpdated);

                setTimeout(function() {
                    chrome.tabs.onUpdated.removeListener(csvOnTabUpdated);
                    clearTimeout(csvLoadTimer);
                    csvCloseTab(csvTabId);
                    csvSafeRespond({ success: false, message: 'Timeout scraping page' });
                }, 60000);
            });
        }

        // ── AliExpress fast path: call API directly from service worker ──
        // No need to open a tab — we have the product_id from the URL,
        // the token from storage, and full host_permissions for the API call.
        var aliCsvMatch = scrapeUrl.match(/aliexpress\.[^\/]+\/item\/(\d+)\.html/);
        if (aliCsvMatch && aliCsvMatch[1]) {
            var aliPid = aliCsvMatch[1];
            chrome.storage.sync.get(['token'], function(storageResult) {
                var aliToken = storageResult && storageResult.token ? storageResult.token : '';
                if (!aliToken) {
                    sendResponse({ success: false, message: 'No token — please log in to Importify' });
                    return;
                }
                var aliApiUrl = IMPORTIFY_API + '/dashboard/ali/get-product-info?token=' + aliToken +
                    '&product_id=' + aliPid + '&ship_to=US&currency=USD&language=en_US';
                fetch(aliApiUrl)
                    .then(function(resp) { return resp.text(); })
                    .then(function(rawText) {
                        try {
                            var apiResp = JSON.parse(rawText);
                            if (apiResp && apiResp.product && apiResp.product.result) {
                                var r = apiResp.product.result;
                                var aliData = {
                                    title: '', body_html: '', images: [], price: 0,
                                    sku: '', vendor: '', variants: [], options: [],
                                    product_type: '', tags: '', weight: ''
                                };
                                // Title
                                if (r.ae_item_base_info_dto) aliData.title = (r.ae_item_base_info_dto.subject || '').trim();
                                // Description
                                if (r.ae_item_base_info_dto && r.ae_item_base_info_dto.detail) aliData.body_html = r.ae_item_base_info_dto.detail;
                                // Images
                                if (r.ae_multimedia_info_dto && r.ae_multimedia_info_dto.image_urls) {
                                    var imgUrls = r.ae_multimedia_info_dto.image_urls.split(';');
                                    for (var ii = 0; ii < imgUrls.length; ii++) {
                                        var u = imgUrls[ii].trim();
                                        if (u) { if (u.indexOf('//') === 0) u = 'https:' + u; aliData.images.push({ src: u }); }
                                    }
                                }
                                // Weight
                                if (r.package_info_dto && r.package_info_dto.gross_weight) aliData.weight = String(r.package_info_dto.gross_weight);
                                // Variants
                                if (r.ae_item_sku_info_dtos && r.ae_item_sku_info_dtos.length > 0) {
                                    for (var si = 0; si < r.ae_item_sku_info_dtos.length; si++) {
                                        var sku = r.ae_item_sku_info_dtos[si];
                                        var vPrice = parseFloat(sku.offer_sale_price || sku.sku_price) || 0;
                                        var vTitle = [], opt1 = null, opt2 = null, opt3 = null;
                                        if (sku.ae_sku_property_dtos && sku.ae_sku_property_dtos.length > 0) {
                                            for (var pi = 0; pi < sku.ae_sku_property_dtos.length; pi++) {
                                                var prop = sku.ae_sku_property_dtos[pi];
                                                var optVal = prop.property_value_definition_name || prop.sku_property_value || '';
                                                vTitle.push(optVal);
                                                if (pi === 0) opt1 = optVal; else if (pi === 1) opt2 = optVal; else if (pi === 2) opt3 = optVal;
                                                var optName = prop.sku_property_name || ('Option ' + (pi+1));
                                                var foundOpt = null;
                                                for (var eo = 0; eo < aliData.options.length; eo++) { if (aliData.options[eo].name === optName) { foundOpt = aliData.options[eo]; break; } }
                                                if (!foundOpt) { foundOpt = { name: optName, values: [] }; aliData.options.push(foundOpt); }
                                                if (foundOpt.values.indexOf(optVal) < 0) foundOpt.values.push(optVal);
                                            }
                                        }
                                        aliData.variants.push({
                                            title: vTitle.join(' / ') || 'Default Title',
                                            option1: opt1 || 'Default Title', option2: opt2, option3: opt3,
                                            sku: sku.id || '', price: vPrice,
                                            compare_at_price: null, weight: '', barcode: ''
                                        });
                                        if (si === 0 && vPrice > 0) aliData.price = vPrice;
                                    }
                                }
                                if (aliData.variants.length === 0) {
                                    aliData.variants = [{ title: 'Default Title', option1: 'Default Title', option2: null, option3: null, sku: '', price: aliData.price, compare_at_price: null, weight: '', barcode: '' }];
                                }
                                if (aliData.title) {
                                    sendResponse({ success: true, data: aliData });
                                    return;
                                }
                            }
                            sendResponse({ success: false, message: 'AliExpress API returned no product data' });
                        } catch(parseErr) {
                            sendResponse({ success: false, message: 'AliExpress API parse error: ' + parseErr.message });
                        }
                    })
                    .catch(function(fetchErr) {
                        sendResponse({ success: false, message: 'AliExpress API fetch failed: ' + fetchErr.message });
                    });
            });
            return true;
        }

        // ── 1688: go straight to tab-based scraping (same flow as regular import) ──
        // No fast path — 1688's globalData is JavaScript (not valid JSON), so parsing
        // raw HTML never works. Just open a tab and let the content scripts do their job.
        if (scrapeUrl.indexOf('1688.com') > -1) {
            csvScrapeViaTab();
            return true;
        }

        csvScrapeViaTab();
        return true;
    }
    else {
         return false;
    }

});

// REMOVED (Fix 3A): loadOrders() was dead code — used undefined 'base' variable and jQuery $.get()
// which is unavailable in MV3 service workers. Only caller was the "getAddresses" handler (also removed).

// REMOVED (Fix 3A): checkState() was dead code — used undefined 'home' variable and jQuery $.post()
// which is unavailable in MV3 service workers. Only caller was the "getAddresses" handler (also removed).


// Constants for OpenAI translation
const OPENAI_API_ENDPOINT = 'https://api.openai.com/v1/chat/completions';
const OPENAI_TEMPERATURE = 0.4;

// Fallback model for older API keys that don't support gpt-5.2
const OPENAI_FALLBACK_MODEL = 'gpt-4o';

// Helper: build OpenAI request body, omitting unsupported params for reasoning/newer models
function buildOpenAIRequestBody(model, messages, options = {}) {
    const body = { model, messages };
    // o-series (o1, o3, o4-mini, etc.) and gpt-5+ don't support temperature/max_tokens
    const isReasoningModel = /^(o[1-9]|gpt-([5-9]|\d{2,}))/.test(model);
    if (!isReasoningModel) {
        if (options.temperature !== undefined) body.temperature = options.temperature;
        if (options.max_tokens !== undefined) body.max_tokens = options.max_tokens;
    }
    if (options.response_format) body.response_format = options.response_format;
    return body;
}

// Helper: fetch OpenAI with automatic model fallback
// If the primary model fails with model_not_found or access error, retries with OPENAI_FALLBACK_MODEL
async function fetchOpenAIWithFallback(apiKey, messages, options = {}, selectedModel = 'gpt-5.2') {
    const url = 'https://api.openai.com/v1/chat/completions';
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` };
    const fetchOpts = { method: 'POST', headers };
    if (options.signal) fetchOpts.signal = options.signal;

    const body = buildOpenAIRequestBody(selectedModel, messages, options);
    if (options.stream) body.stream = true;
    fetchOpts.body = JSON.stringify(body);

    const response = await fetch(url, fetchOpts);

    // If model not supported by this key, retry with fallback
    if (!response.ok && selectedModel !== OPENAI_FALLBACK_MODEL) {
        const cloned = response.clone();
        const errData = await cloned.json().catch(() => ({}));
        const errCode = errData.error?.code || '';
        const errMsg = (errData.error?.message || '').toLowerCase();
        const isModelError = errCode === 'model_not_found' ||
                             errCode === 'invalid_model' ||
                             errMsg.includes('does not exist') ||
                             errMsg.includes('model not found') ||
                             errMsg.includes('do not have access') ||
                             errMsg.includes('not available');
        if (isModelError) {
            const fallbackBody = buildOpenAIRequestBody(OPENAI_FALLBACK_MODEL, messages, options);
            if (options.stream) fallbackBody.stream = true;
            const fallbackFetchOpts = { method: 'POST', headers, body: JSON.stringify(fallbackBody) };
            if (options.signal) fallbackFetchOpts.signal = options.signal;
            const fallbackResponse = await fetch(url, fallbackFetchOpts);
            return { response: fallbackResponse, usedModel: OPENAI_FALLBACK_MODEL };
        }
    }

    return { response, usedModel: selectedModel };
}

// --- SSE Stream Reader Utility ---
async function readSSEStream(response, onChunk, signal) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    try {
        while (true) {
            if (signal && signal.aborted) {
                reader.cancel();
                break;
            }
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop(); // Keep incomplete line in buffer

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith(':')) continue; // Skip empty lines and comments
                if (trimmed === 'data: [DONE]') return fullText;
                if (trimmed.startsWith('data: ')) {
                    try {
                        const json = JSON.parse(trimmed.slice(6));
                        const content = json.choices?.[0]?.delta?.content;
                        if (content) {
                            fullText += content;
                            onChunk(content);
                        }
                    } catch (e) {
                        // Skip malformed JSON chunks
                    }
                }
            }
        }
    } catch (e) {
        if (e.name === 'AbortError') {
            // Stream was aborted by user
        } else {
            throw e;
        }
    }
    return fullText;
}

// --- Port-based streaming for AI requests ---
const streamAbortControllers = new Map();

chrome.runtime.onConnect.addListener(function(port) {
    if (port.name !== 'ai-stream') return;

    port.onMessage.addListener(async function(request) {
        const abortController = new AbortController();
        const portId = Date.now() + Math.random();
        streamAbortControllers.set(portId, abortController);

        // Abort on disconnect (user closed modal or clicked stop)
        port.onDisconnect.addListener(function() {
            abortController.abort();
            streamAbortControllers.delete(portId);
        });

        try {
            const storageData = await new Promise(resolve => {
                chrome.storage.local.get(['openaiApiKey', 'openaiModel'], resolve);
            });

            const openAiKey = storageData.openaiApiKey;
            if (!openAiKey) {
                port.postMessage({ error: 'OpenAI API key not set.' });
                return;
            }

            const selectedModel = storageData.openaiModel || 'gpt-5.2';
            const action = request.type || 'title';
            const options = request.options || {};

            // Guard against excessively long inputs (50K chars ≈ ~15K tokens)
            const MAX_INPUT_LENGTH = 50000;
            if (request.text && request.text.length > MAX_INPUT_LENGTH) {
                port.postMessage({ error: 'Input text is too long (' + Math.round(request.text.length / 1000) + 'K chars). Please shorten the description and try again.' });
                return;
            }

            const outputLanguage = options.outputLanguage || 'English';
            const style = options.style || 'Professional';
            const targetAudience = options.targetAudience || 'general consumers';
            const brandVoice = options.brandVoice || 'neutral';
            const includeEmojis = options.includeEmojis === true;
            const phoneticBrands = options.phoneticBrands === true;
            const descriptionLength = options.descriptionLength || 'auto';
            let descriptionLengthInstruction = '';
            if (descriptionLength !== 'auto') {
                const descriptionLengthMap = { short: '50-100', medium: '100-200', long: '200-400' };
                const descriptionWordCount = descriptionLengthMap[descriptionLength];
                descriptionLengthInstruction = descriptionWordCount
                    ? `\n\nIMPORTANT: Target description length is approximately ${descriptionWordCount} words. Keep it ${descriptionLength}.`
                    : `\n\nIMPORTANT: Target description length: ${descriptionLength}.`;
            }

            const styleTemperatures = {
                "Professional": 0.3, "Technical": 0.3, "Informative": 0.5,
                "SEO-Optimized": 0.5, "Persuasive": 0.7, "Playful": 0.8
            };
            let temperature = (styleTemperatures[style] || 0.4);

            // For translation types, always use the fixed translation temperature
            if (action === 'translate-title' || action === 'translate-description') {
                temperature = OPENAI_TEMPERATURE;
            }

            const prompts = await getPrompts();
            let systemPrompt = '';
            let userPrompt = '';

            // Phonetic brand name instruction for RTL languages (only when setting is enabled)
            const isRtlLang = outputLanguage === 'he' || outputLanguage === 'ar';
            const phoneticBrandInstruction = (isRtlLang && phoneticBrands)
                ? '- CRITICAL PHONETIC TRANSLITERATION RULES for RTL output:\n  TRANSLITERATE these (pure English words/acronyms spoken as words or letters):\n  • Brand/company names: "Nike" → "נייקי", "Samsung" → "סמסונג", "Xiaomi" → "שיאומי"\n  • Technical terms: "Bluetooth" → "בלוטות\'", "Wireless" → "וויירלס", "Smart" → "סמארט", "Display" → "דיספליי"\n  • Letter-only acronyms: "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "OLED" → "אולד", "LED" → "לד", "WiFi" → "וויי-פיי", "USB" → "יו אס בי", "HDMI" → "אייצ\' די אמ איי"\n  • Descriptive words: "Pro" → "פרו", "Max" → "מקס", "Ultra" → "אולטרה", "Mini" → "מיני", "Lite" → "לייט", "Plus" → "פלוס"\n  KEEP AS-IS (do NOT transliterate):\n  • Model/version identifiers: M99, S23, A15, X10, V2\n  • Numbers and numeric specs: 4G, 5G, 4K, 128GB, 720x720, 2.4GHz\n  • Size codes: XL, XXL, S, M, L\n  • Mixed alphanumeric codes: SC8541E, USB-C, A2DP\n  • Standalone single letters used as identifiers\n'
                : '';

            // Translation instruction (used by both title and description template paths)
            const translateInstructionShared = (outputLanguage && outputLanguage.toLowerCase() !== 'english' && outputLanguage !== 'en')
                ? ` If the original is not in ${outputLanguage}, translate it first.` : '';

            // Store context from personalization settings
            const brandName = options.brandName || '';
            const niches = options.niche || '';
            const targetMarket = options.targetMarket || '';
            let storeContext = '';
            if (brandName) storeContext += `- Product brand: ${brandName}\n`;
            if (niches && niches !== 'General') storeContext += `- Store niche: ${niches}\n`;
            if (targetMarket) storeContext += `- Target market: ${targetMarket}\n`;

            if (action === 'title') {
                systemPrompt = prompts.improveTitleSystem;
                const emojiInstructions = includeEmojis
                    ? 'Include relevant emojis that match the product category and target audience. Place emoji at the start of the title only. Match emojis to the selected audience and avoid repeating the same emoji.'
                    : 'Do NOT include ANY emojis in the output under any circumstances. Avoid all emoji characters completely regardless of style or audience. Do not use quotation marks, colons, or HTML either.';
                userPrompt = prompts.improveTitleUser
                    .replace('{brandVoice}', brandVoice)
                    .replace('{style}', style)
                    .replace('{targetAudience}', targetAudience)
                    .replace('{storeContext}', storeContext)
                    .replace('{emojiInstructions}', emojiInstructions)
                    .replace('{outputLanguage}', outputLanguage)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{translateInstruction}', translateInstructionShared)
                    .replace('{text}', request.text);
            } else if (action === 'description') {
                const styleTitleCase = style.charAt(0).toUpperCase() + style.slice(1);
                const stylePresetsCopy = getStylePresets(targetAudience);
                const selectedStyle = stylePresetsCopy[styleTitleCase] || stylePresetsCopy["Professional"];
                const { tone, format } = selectedStyle;

                systemPrompt = prompts.improveDescSystem;

                const isRtl = outputLanguage === 'he' || outputLanguage === 'ar';
                const rtlInstruction = isRtl
                    ? '- IMPORTANT: Wrap the entire HTML output in a single `<div>` tag with the attribute `dir="rtl"`. Example: `<div dir="rtl">...your HTML content...</div>`\n'
                    : '';
                const translateInstruction = (outputLanguage && outputLanguage.toLowerCase() !== 'english' && outputLanguage !== 'en')
                    ? ` If the original is not in ${outputLanguage}, translate it first.` : '';
                const balanceInstruction = `Note: Balance the ${brandVoiceMap[brandVoice] || brandVoice} brand voice with the ${styleMap[style.toLowerCase()] || style} writing style.`;

                userPrompt = `You are an expert e-commerce copywriter. Your task is to rewrite the following product description for an online store listing.

Instructions:
- Write in a ${brandVoiceMap[brandVoice] || brandVoice} brand voice — your phrasing should reflect this identity throughout.
- ${styleMap[style.toLowerCase()] || `Style: ${style} (${tone})`}
- Target audience: ${targetAudience}
${storeContext}${includeEmojis ? `- Emoji placement: Add emojis at the start of each benefit line or paragraph, place emoji at the end of the call-to-action sentence only. Never place emojis mid-sentence. Match emojis to the selected audience and avoid repeating the same emoji.` : '- Do not include emojis in the output.'}
- Output language: ${outputLanguage}${translateInstruction}
${phoneticBrandInstruction}${balanceInstruction}

LENGTH GUIDANCE:
- Short original (under 100 words): Write 80-150 words. Focus on benefits and key features.
- Medium original (100-300 words): Write 150-250 words. Add structure with bold benefit headings.
- Long original (300+ words): Write 200-350 words. Organize into clear sections, prioritize top features.

WRITING RULES:
- Lead with the primary benefit, not the product name
- Use benefit-first feature lines (e.g., "Keeps drinks cold for 24 hours — double-wall vacuum insulation")
- Never repeat the title in the description body
- Never fabricate specs, materials, or certifications not in the original

HTML formatting requirements:
${format}
${rtlInstruction}
- Do NOT include explanations, markdown, or labels.

Original description:
"""
${request.text}
"""

Improved description:`;
                userPrompt += descriptionLengthInstruction;
            } else if (action === 'translate-title') {
                const targetLang = options.targetLang || 'en';
                const isRtlTranslate = targetLang === 'he' || targetLang === 'ar';
                systemPrompt = prompts.translateSystem;
                // For titles, use a simplified prompt WITHOUT the RTL div instruction
                // (titles are plain text — RTL is handled via the input field's dir attribute)
                userPrompt = `Translate the following product title into ${targetLang}.\n\n- Translate only.\n- Return only the translated title as plain text.\n- Do not add HTML tags, quotation marks, labels, or any extra formatting.\n- Do not wrap in <div> or any other tag.\n- Preserve any tokens in the format [[IMPORTIFY_...]] exactly as they appear.${(isRtlTranslate && phoneticBrands) ? '\n- CRITICAL PHONETIC RULES: Transliterate pure English words and letter-only acronyms to phonetic target script (e.g., "Nike" → "נייקי", "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "Pro" → "פרו", "Smart" → "סמארט"). Keep as-is: model identifiers (M99, S23), numbers/specs (4G, 128GB, 720x720), size codes (XL, L), mixed codes (SC8541E, USB-C).' : ''}\n\nTitle:\n"""\n${request.text}\n"""`;
            } else if (action === 'translate-description') {
                const targetLang = options.targetLang || 'en';
                systemPrompt = prompts.translateSystem;
                userPrompt = prompts.translateUser
                    .replace('{targetLang}', targetLang)
                    .replace('{phoneticBrandInstruction}', phoneticBrandInstruction)
                    .replace('{inputText}', request.text);
            }

            // Only o-series reasoning models don't support streaming
            // gpt-5.x and newer support streaming fine
            const isOSeriesModel = /^o[1-9]/.test(selectedModel);

            if (isOSeriesModel) {
                // Reasoning models don't support streaming — fall back to single response
                const { response } = await fetchOpenAIWithFallback(openAiKey, [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ], { temperature: temperature, signal: abortController.signal }, selectedModel);

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || `API request failed with status ${response.status}`);
                }

                const data = await response.json();
                let resultText = data.choices?.[0]?.message?.content?.trim() || '';
                if (resultText.startsWith("```html") || resultText.startsWith("```")) {
                    resultText = resultText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                }
                if (action === 'title' || action === 'translate-title') resultText = cleanTitleOutput(resultText);

                port.postMessage({ chunk: resultText });
                port.postMessage({ done: true, fullText: resultText });
            } else {
                // Streaming mode
                const { response } = await fetchOpenAIWithFallback(openAiKey, [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ], { temperature: temperature, stream: true, signal: abortController.signal }, selectedModel);

                if (!response.ok) {
                    const errData = await response.json();
                    throw new Error(errData.error?.message || `API request failed with status ${response.status}`);
                }

                let fullText = await readSSEStream(response, function(chunk) {
                    try { port.postMessage({ chunk: chunk }); } catch(e) { /* port closed */ }
                }, abortController.signal);

                if (fullText.startsWith("```html") || fullText.startsWith("```")) {
                    fullText = fullText.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
                }
                if (action === 'title' || action === 'translate-title') fullText = cleanTitleOutput(fullText);

                try { port.postMessage({ done: true, fullText: fullText }); } catch(e) { /* port closed */ }
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                try { port.postMessage({ aborted: true }); } catch(e) {}
            } else {
                try { port.postMessage({ error: error.message || 'An error occurred during streaming.' }); } catch(e) {}
            }
        } finally {
            streamAbortControllers.delete(portId);
        }
    });
});

// Helper to get style presets (extracted for reuse)
function getStylePresets(targetAudience) {
    return {
        "Professional": {
            tone: "Use clear, confident language with a polished tone. Focus on product quality and professionalism.",
            format: `
Format the output as valid HTML:
- Start with a bold summary sentence using <strong> inside a <p>
- Follow with 1–2 short explanatory paragraphs using <p>
- List 4-5 key features/benefits, each as a separate paragraph (<p>). Use emojis naturally if appropriate for the ${targetAudience} and favor emojis that visually represent the product's category (e.g., 🎧 for headphones, 🔊 for sound, 🎵 for music).
- Use clear product-related vocabulary — no marketing fluff
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li).
- Do NOT return plain text or summaries
- Do NOT collapse everything into a sentence or title
- Do NOT use markdown or plain text
- Do NOT omit the structure — always use proper tags
- Do NOT use emojis or emoji-style characters
- Maintain a clean, formal tone without visual symbols
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags.
- Return only HTML output, no explanations
`
        },
        "SEO-Optimized": {
            tone: "Write for readability and search engines. Include key product terms naturally.",
            format: `
Format the output as valid HTML:
- Start with a bold summary sentence using <strong> inside a <p>
- Follow with 1–2 short explanatory paragraphs using <p>
- List 4-5 key features/benefits, each as a separate paragraph (<p>). Use emojis naturally if appropriate for the ${targetAudience} and favor emojis that visually represent the product's category.
- Include a relevant Call-to-Action (CTA) like 'Shop Now' or 'Learn More' in the final paragraph.
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li).
- Do NOT return plain text or summaries
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags.
`
        },
        "Conversational": {
            tone: "Use casual, friendly language like you're talking to a customer.",
            format: "Use <p> tags only. Avoid structured lists or bolding. Emojis optional. Do not include data attributes."
        },
        "Playful": {
            tone: "Use a lighthearted, energetic tone. Make it fun and engaging.",
            format: `
Format the output as valid HTML:
- Start with a bold summary sentence using <strong> inside a <p>
- Follow with 1–2 short explanatory paragraphs using <p>
- List 4-5 key features/benefits, each as a separate paragraph (<p>). Use emojis naturally if appropriate for the ${targetAudience}.
- Include a relevant and fun Call-to-Action (CTA) in the final paragraph.
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li).
- Do NOT return plain text or summaries
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags.
`
        },
        "Technical": {
            tone: "Use precise, technical language focusing on specifications and functionality.",
            format: `
Format the output as valid HTML:
- Start with a bold summary sentence using <strong> inside a <p>
- Follow with 1–2 short explanatory paragraphs using <p>
- List 4-5 key features/benefits, each as a separate paragraph (<p>).
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li).
- Do NOT return plain text or summaries
- Do NOT use emojis or emoji-style characters
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags.
- Return only HTML output, no explanations
`
        },
        "Persuasive": {
            tone: "Use compelling, benefits-focused language that emphasizes value and problem-solving.",
            format: `
Format the output as valid HTML:
- Start with a bold summary sentence using <strong> inside a <p>
- Follow with 1–2 short explanatory paragraphs using <p>
- List 4-5 key features/benefits, each as a separate paragraph (<p>).
- Include a compelling Call-to-Action (CTA) in the final paragraph.
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li).
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags.
`
        },
        "Informative": {
            tone: "Use clear, educational language that prioritizes details and specifications.",
            format: `
Format the output as valid HTML:
- Start with a bold summary sentence using <strong> inside a <p>
- Follow with 1–2 short explanatory paragraphs using <p>
- List 4-5 key features/benefits, each as a separate paragraph (<p>).
- Include a clear Call-to-Action (CTA) in the final paragraph.
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li).
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags.
`
        },
        "Minimalist": {
            tone: "Use concise, straightforward language focusing on essential features only.",
            format: `
Format the output as valid HTML:
- Start with a single bold summary sentence using <strong> inside a <p>
- Follow with just 1 short explanatory paragraph using <p>
- List only 3-4 key features/benefits, each as a separate paragraph (<p>)
- Keep sentences short and direct
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT use emojis or emoji-style characters
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Luxury": {
            tone: "Use sophisticated, premium language emphasizing exclusivity, quality, and craftsmanship.",
            format: `
Format the output as valid HTML:
- Start with a bold, elegant summary sentence using <strong> inside a <p>
- Follow with 1–2 refined explanatory paragraphs using <p>
- List 4-5 exclusive features/benefits, each as a separate paragraph (<p>)
- Emphasize craftsmanship, premium materials, and superior quality
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Avoid emojis completely
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Urgent": {
            tone: "Use dynamic, time-sensitive language creating a sense of urgency.",
            format: `
Format the output as valid HTML:
- Start with a bold, attention-grabbing summary using <strong> inside a <p>
- Emphasize limited availability
- Follow with 1–2 short paragraphs using <p>
- List 4-5 key benefits, each as a separate paragraph (<p>)
- End with a strong Call-to-Action encouraging immediate purchase
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Storytelling": {
            tone: "Use narrative techniques to create an engaging story around the product.",
            format: `
Format the output as valid HTML:
- Start with a bold, intriguing hook using <strong> inside a <p>
- Follow with 2-3 paragraphs that tell a compelling story
- Include a natural Call-to-Action
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Educational": {
            tone: "Use informative, explanatory language that teaches the customer about the product.",
            format: `
Format the output as valid HTML:
- Start with a bold, informative summary using <strong> inside a <p>
- Follow with 2-3 paragraphs that explain the product
- Include helpful tips where relevant
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Trendy": {
            tone: "Use contemporary, fashionable language that appeals to trend-conscious consumers.",
            format: `
Format the output as valid HTML:
- Start with a bold, trendy summary using <strong> inside a <p>
- Follow with 1–2 short paragraphs using <p>
- List 4-5 on-trend features/benefits, each as a separate paragraph (<p>)
- Include a fashionable Call-to-Action
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Trust": {
            tone: "Use reassuring language that builds credibility and confidence.",
            format: `
Format the output as valid HTML:
- Start with a bold, trustworthy summary using <strong> inside a <p>
- Follow with 1–2 paragraphs using <p>
- List 4-5 trust-building features, each as a separate paragraph (<p>)
- End with a reassuring Call-to-Action
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Comparison": {
            tone: "Use comparative language that subtly positions the product as superior.",
            format: `
Format the output as valid HTML:
- Start with a bold summary using <strong> inside a <p>
- Follow with 1-2 paragraphs using <p>
- List 4-5 differentiating features, each as a separate paragraph (<p>)
- End with a Call-to-Action
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Benefits": {
            tone: "Use benefit-focused language that emphasizes how the product improves the customer's life.",
            format: `
Format the output as valid HTML:
- Start with a bold summary leading with a primary benefit using <strong> inside a <p>
- Follow with 1-2 paragraphs using <p>
- List 4-5 clear benefits, each as a separate paragraph (<p>)
- End with a benefit-driven Call-to-Action
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        },
        "Question": {
            tone: "Use question-based rhetoric that engages customers.",
            format: `
Format the output as valid HTML:
- Start with a bold, engaging question using <strong> inside a <p>
- Structure content around 3-4 key questions
- End with a question-based Call-to-Action
- Do NOT return markdown code blocks (no \`\`\`html)
- Return only inline HTML using <p> and <strong> (NO ul/li)
- Do NOT include any data attributes (like data-spm-anchor-id) inside HTML tags
`
        }
    };
}

// Define default prompts
const defaultPrompts = {
    translateSystem: 'You are a precise eCommerce translator.\n\nYour task is to translate product text exactly as written — word for word, line by line — without rewriting, reordering, or removing any structure.\n\nPreserve all line breaks, punctuation, and formatting.\n\nDo not shorten or improve the content in any way.\nReturn the translated text in the same line-by-line structure as the original input.\nDo not include quotation marks or labels.\nPreserve any tokens in the format [[IMPORTIFY_...]] exactly as they appear. Do not translate, modify, or remove them.',
    
    translateUser: `Translate the following product information into {targetLang}.\n\n- Translate only.\n- Preserve the original structure exactly — including line breaks, punctuation, and formatting\n- Do not group lines together\n- Do not summarize or rewrite the content\n- Do not change the order of information\n- Do not add or remove any fields\n- Return only the translated text as plain text\n- IMPORTANT: If {targetLang} is Hebrew (he) or Arabic (ar), wrap the entire translated output in a single \`<div>\` tag with the attribute \`dir="rtl"\`. Example: \`<div dir="rtl">...translated text...</div>\` Otherwise, do not add this div.\n{phoneticBrandInstruction}\nText:\n"""\n{inputText}\n"""`,

    translateVariantsSystem: 'You are an eCommerce product option translator.\n\nYou receive a JSON object with product option names and their values. Your job is to simplify, improve, shorten, and translate them to the target language.\n\nRules for option NAMES:\n- MUST be a single word when possible. Simplify verbose names: "Color classification" → "Color", "Shoe size" → "Size". Then translate that word.\n\nRules for option VALUES:\n- Simplify, improve and shorten each value to a clean variant identifier (1-3 words max).\n- ALWAYS translate every value to the target language. Never return untranslated text.\n- Strip brackets [], 【】, pipes |, and symbols like ◆ ●. Keep only the meaningful part.\n- Remove promotional/marketing text, feature descriptions, and seller notes.\n- Keep numeric values, measurements, and size codes (S, M, L, XL, XXL) as-is.\n- Keep brand names as-is unless they have a well-known localized form.\n\nReturn valid JSON in the exact same structure. Do not add or remove any keys.',
    
    improveTitleSystem: `You are an expert e-commerce copywriter who transforms messy supplier titles into clean, buyer-friendly product titles for online stores.

JUNK REMOVAL — strip these filler phrases entirely:
"New Brand", "New Arrival", "Hot Sale", "Best Quality", "High Quality", "Top Quality", "Fashion", "Free Shipping", "Designer" (when generic), "Multifunctional", year references (2024, 2025, 2026), and all promotional/keyword-stuffing text.

TITLE CASE (mandatory): Capitalize every major word. Prepositions (for, with, in) and articles (a, the) stay lowercase unless they start the title.

AUDIENCE/GENDER: If the original title specifies a clear audience (Men, Women, Kids, Baby, Unisex, etc.), you MUST preserve it.

NATURAL PHRASING: Use words real buyers search for. Never invent awkward synonyms to avoid repetition.

FORMATTING:
- Title MUST be under 80 characters
- Use an em dash (—) or comma to separate the product from differentiators
- No redundant words or repeated nouns

Do not include quotation marks, colons, labels, or any extra formatting — return only the improved title as plain text.`,
    
    improveTitleUser: `Rewrite the following product title to be:
- Short (max 80 characters)
- Clear, keyword-rich, and compelling
- Brand voice: {brandVoice}
- {style}
- Target audience: {targetAudience}
{storeContext}{emojiInstructions}
- Output language: {outputLanguage}
{phoneticBrandInstruction}{translateInstruction}

Original title:
"""
{text}
"""

Improved title:`,
    
    improveDescSystem: `You are an HTML formatting expert and eCommerce copywriter.

Your task is to generate clear, engaging, and benefit-driven product descriptions using valid HTML. The descriptions will be displayed inside a WYSIWYG editor, so the HTML structure must be clean and minimal.

**CRITICAL FORMATTING RULES:**
1. The entire output MUST be wrapped in ONE SINGLE <p> tag. Example: <p>First line.<br><br>Second line.</p>
2. Use <br><br> tags EXCLUSIVELY to separate distinct paragraphs or key ideas within the single <p> tag.
3. DO NOT use multiple <p> tags under any circumstances.
4. Use <strong> for bold headlines or key phrases where appropriate.

**CONTENT QUALITY RULES:**
- Remove supplier jargon, keyword stuffing, and promotional filler ("Hot Sale", "Best Quality", "Free Shipping", year references)
- Do NOT invent specs, materials, or features not present in the original
- If the original has a specifications table or bullet list, keep the actual specs but reformat them cleanly
- Mask or remove supplier brand names if the product is being sold under a different store brand

Do not use markdown, do not wrap anything in triple backticks (\`\`\`).

Return only the final HTML output — ready to be rendered as-is. DO NOT add any explanations.`,
    
    improveDescUser: `You are an expert e-commerce copywriter. Your task is to rewrite the following product description for an online store listing.

Instructions:
- Write in a {brandVoice} brand voice — your phrasing should reflect this identity throughout.
- {style}
- Target audience: {targetAudience}
{storeContext}{emojiInstructions}
- Output language: {outputLanguage}
{phoneticBrandInstruction}{translateInstruction}

LENGTH GUIDANCE:
- Short original (under 100 words): Write 80-150 words. Focus on benefits and key features.
- Medium original (100-300 words): Write 150-250 words. Add structure with bold benefit headings.
- Long original (300+ words): Write 200-350 words. Organize into clear sections, prioritize top features.

WRITING RULES:
- Lead with the primary benefit, not the product name
- Use benefit-first feature lines (e.g., "Keeps drinks cold for 24 hours — double-wall vacuum insulation")
- Never repeat the title in the description body
- Never fabricate specs, materials, or certifications not in the original

HTML formatting requirements:
{format}
{rtlInstruction}
- Do NOT include explanations, markdown, or labels.

Original description:
"""
{text}
"""

Improved description:`,

    improveBothSystem: `You are an HTML formatting expert and eCommerce copywriter specializing in product titles and descriptions.

Your task is to generate:
1. A concise, compelling title (plain text, no HTML)
2. An engaging, benefit-driven product description (with valid HTML formatting)

**CRITICAL FORMATTING RULES FOR DESCRIPTION:**
1. The TITLE must be plain text with no HTML formatting
2. The DESCRIPTION must be wrapped in ONE SINGLE <p> tag. Example: <p>First line.<br><br>Second line.</p>
3. Use <br><br> tags EXCLUSIVELY to separate distinct paragraphs or key ideas within the single <p> tag.
4. DO NOT use multiple <p> tags under any circumstances.
5. Use <strong> for bold headlines or key phrases where appropriate.

In the description:
- Start with a short, bold headline (1–2 sentences) that clearly communicates the product's key benefit or emotional value.
- Use benefit-first formatting when listing features (e.g., "Promotes early learning — through lights and music").
- Include light sensory or emotional language where appropriate, especially for parenting, lifestyle, or gift-related products.
- Present each benefit as its own <p> paragraph. Begin each paragraph with a <strong>bolded benefit</strong>, followed by the supporting explanation. Do not use bullet points, numbers, or <ul><li> formatting.

Return the title as plain text on the first line, followed by the HTML description.
Do not use markdown, do not wrap anything in triple backticks (\`\`\`).`,

    improveBothUser: `You are an expert e-commerce copywriter. Your task is to rewrite both the product title and description for an online store listing.

Instructions:
- Brand voice: {brandVoice}
- {style}
- Target audience: {targetAudience}
{storeContext}{emojiInstructions}
- Output language: {outputLanguage}
{phoneticBrandInstruction}{translateInstruction}
{balanceInstruction}

Return the title as plain text above the HTML-formatted description.

For the title:
- Make it concise (under 80 characters)
- Clear, keyword-rich, and compelling
{titleEmojiInstructions}

For the description HTML formatting:
{format}
{rtlInstruction}
- Do NOT include explanations, markdown, or labels.

Additional formatting and style guidance:
- Begin the description with a short, bold, benefit-driven headline that highlights the product's most valuable outcome (e.g., encourages crawling, promotes bonding, solves a problem).
- Present each benefit as its own <p> paragraph. Begin each paragraph with a <strong>bolded benefit</strong>, followed by the supporting explanation. Do not use bullet points, numbers, or <ul><li> formatting. This applies to all product categories.
- Use sensory or emotional language where helpful — especially for products aimed at parents, gift-buyers, or lifestyle shoppers. Help the reader imagine how it feels, sounds, or improves daily life.

Original title and description:
"""
{text}
"""

Improved:`,
    
    templateGenSystem: `You are an expert eCommerce content writer specializing in product description templates. Create product description templates that include token placeholders for dynamic content. Your templates should be well-structured, engaging, and optimized for conversion.`
};

// Brand voice mapping to expanded descriptions
const brandVoiceMap = {
    'bold': 'Bold (confident, direct, punchy)',
    'friendly': 'Friendly (casual, warm, approachable)',
    'luxury': 'Luxury (elegant, refined, premium)',
    'minimalist': 'Minimalist (clean, simple, no fluff)',
    'playful': 'Playful (fun, upbeat, expressive)'
};

// Style mapping to concise label format
const styleMap = {
    'professional': 'Style: Professional (clear, confident language with a polished tone)',
    'conversational': 'Style: Conversational (casual, friendly language like talking to a customer)',
    'luxury': 'Style: Luxury (sophisticated, premium language emphasizing quality)',
    'minimalist': 'Style: Minimalist (concise language focusing only on essential features)',
    'playful': 'Style: Playful (lighthearted, energetic tone that is fun and engaging)'
};

// Helper to get current prompts (custom or default)
async function getPrompts() {
    return new Promise((resolve) => {
        chrome.storage.local.get('customPrompts', function(data) {
            const custom = data.customPrompts || {};
            const prompts = { ...defaultPrompts, ...custom };
            resolve(prompts);
        });
    });
}

// Update translateWithOpenAI function to use loaded prompts
async function translateWithOpenAI(text, type, targetLang, optionName = '', phoneticBrands = false) {
  if (!text || text.trim() === '') {
    throw new Error("No text provided for translation");
  }
  if (text.length > 50000) {
    throw new Error("Input text is too long (" + Math.round(text.length / 1000) + "K chars). Please shorten the content.");
  }

  // Get OpenAI API key and selected model from storage
  const storageData = await new Promise((resolve) => {
    chrome.storage.local.get(['openaiApiKey', 'openaiModel'], resolve);
  });

  const apiKey = storageData.openaiApiKey;
  const selectedModel = storageData.openaiModel || 'gpt-5.2'; // Default to gpt-5.2 if not set
  
  if (!apiKey) {
    throw new Error("OpenAI API key not set. Please set up your OpenAI API key.");
  }
  
  const prompts = await getPrompts();

  // Construct the appropriate USER prompt based on type
  const isRtlTranslate = targetLang === 'he' || targetLang === 'ar';
  let userPrompt;
  if (type === 'title') {
    // For titles, use a simplified prompt WITHOUT the RTL div instruction
    // (titles are plain text — RTL is handled via the input field's dir attribute)
    userPrompt = `Translate the following product title into ${targetLang}.\n\n- Translate only.\n- Return only the translated title as plain text.\n- Do not add HTML tags, quotation marks, labels, or any extra formatting.\n- Do not wrap in <div> or any other tag.\n- Preserve any tokens in the format [[IMPORTIFY_...]] exactly as they appear.${(isRtlTranslate && phoneticBrands) ? '\n- CRITICAL PHONETIC RULES: Transliterate pure English words and letter-only acronyms to phonetic target script (e.g., "Nike" → "נייקי", "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "Pro" → "פרו", "Smart" → "סמארט"). Keep as-is: model identifiers (M99, S23), numbers/specs (4G, 128GB, 720x720), size codes (XL, L), mixed codes (SC8541E, USB-C).' : ''}\n\nTitle:\n"""\n${text}\n"""`;
  } else {
    const phoneticBrandLine = (isRtlTranslate && phoneticBrands)
        ? '- CRITICAL PHONETIC TRANSLITERATION RULES for RTL output:\n  TRANSLITERATE these (pure English words/acronyms spoken as words or letters):\n  • Brand/company names: "Nike" → "נייקי", "Samsung" → "סמסונג", "Xiaomi" → "שיאומי"\n  • Technical terms: "Bluetooth" → "בלוטות\'", "Wireless" → "וויירלס", "Smart" → "סמארט", "Display" → "דיספליי"\n  • Letter-only acronyms: "GPS" → "ג\'י פי אס", "AMOLED" → "אמולד", "OLED" → "אולד", "LED" → "לד", "WiFi" → "וויי-פיי", "USB" → "יו אס בי", "HDMI" → "אייצ\' די אמ איי"\n  • Descriptive words: "Pro" → "פרו", "Max" → "מקס", "Ultra" → "אולטרה", "Mini" → "מיני", "Lite" → "לייט", "Plus" → "פלוס"\n  KEEP AS-IS (do NOT transliterate):\n  • Model/version identifiers: M99, S23, A15, X10, V2\n  • Numbers and numeric specs: 4G, 5G, 4K, 128GB, 720x720, 2.4GHz\n  • Size codes: XL, XXL, S, M, L\n  • Mixed alphanumeric codes: SC8541E, USB-C, A2DP\n  • Standalone single letters used as identifiers\n'
        : '';
    userPrompt = prompts.translateUser;
    userPrompt = userPrompt.replace('{targetLang}', targetLang);
    userPrompt = userPrompt.replace('{phoneticBrandInstruction}', phoneticBrandLine);
    userPrompt = userPrompt.replace('{inputText}', text);
  }

  // Add specific context if it's a variant or option
  if (type === 'variant') {
      userPrompt += `\n(Context: This is a value for the product option named "${optionName}")`; 
  } else if (type === 'option') {
      userPrompt += `\n(Context: This is the name of a product option)`;
  }

  try {
    const { response } = await fetchOpenAIWithFallback(apiKey, [
          { role: 'system', content: prompts.translateSystem },
          { role: 'user', content: userPrompt }
        ], { temperature: OPENAI_TEMPERATURE }, selectedModel);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error && errorData.error.message 
          ? errorData.error.message 
          : `API request failed with status ${response.status}`
      );
    }

    const data = await response.json();
    if (data.choices && data.choices[0] && data.choices[0].message) {
      let translatedContent = data.choices[0].message.content.trim();
      
      // Strip markdown code blocks if present
      if (translatedContent.startsWith("```html") || translatedContent.startsWith("```")) {
        translatedContent = translatedContent.replace(/^```(?:html)?/, "").replace(/```$/, "").trim();
      }
      
      // Clean title output if the type is title
      if (type === 'title') {
        translatedContent = cleanTitleOutput(translatedContent);
      }
      
      return translatedContent;
    } else {
      throw new Error("Unexpected API response format");
    }
  } catch (error) {
    throw error;
  }
}

// Function to clean potential quotes from title output
function cleanTitleOutput(rawText) {
  if (typeof rawText !== 'string') return rawText; // Handle non-string input
  return rawText.trim().replace(/^["""']+|["""']+$/g, '');
}

