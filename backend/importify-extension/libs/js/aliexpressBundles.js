if(window.location.href.indexOf("aliexpress.") > - 1 && window.location.href.indexOf("BundleDeals") > -1)
{
	var state_element_bundle = $('body')[0];
    var config_bundle = {childList: true, subtree: true, attributes: true};
    var state_callback_bundle = function(mutationsList, observer)
    {
        if(mutationsList.length > 2)
        {
        	for (var i = 0; i < mutationsList.length; i++) 
        	{
        		if(typeof(mutationsList[i].target) !== "undefined" && $(mutationsList[i].target).hasClass("comet-v2-modal-content") )
        		{
        			importifyShowAliBunldeAddButton(mutationsList[i].target);
        		}
        	}
        }
    }

    var observer_bundle = new MutationObserver(state_callback_bundle);
    observer_bundle.observe(state_element_bundle, config_bundle);
}

function importifyShowAliBunldeAddButton(target_popup)
{
	if($("a[class*='description--report--']").length > 0)
	{
		let report_link = $("a[class*='description--report--']").attr("href");
		report_link = report_link.split("?")[1];

        if(report_link.indexOf("%2F") > -1)
        {
    		let report_link_split = report_link.split("%2F");
    		let product_id = "";

    		if(report_link_split[report_link_split.length-1].indexOf(".html") > -1)
    		{
    			product_id = report_link_split[report_link_split.length-1].replace(".html","");
    		}
        }
        else if(report_link.indexOf("product_id=") > -1)
        {
            let param_list = report_link.split("&");

            $.each(param_list, 
                function(index, value)
                {
                    if(value.indexOf("product_id=") > -1)
                    {
                        product_id = value.replace("product_id=","").trim();
                        return false;
                    }
                }
            );
        }

		// Generate Add Button
		if(product_id !== "")
		{
			importifyGenerateAliBundleAddButton(product_id);
		}
	}
}

function importifyGenerateAliBundleAddButton(product_id)
{
	importifyCreateAddButton(product_id);

	$("#aliAddBundleButton").click(
		function()
		{
			importifySwitchAddButtonLoader();
            chrome.runtime.sendMessage({
                command : "checkLogin",
                product_url : window.location.href
                },function (result) {

                    if(!result.login && typeof(result.message) == "undefined")
                    {
                        
                        

                        // Aliexpress Api Process
                        importifyAliexpressObj = new importifyAliexpress();
                        importifyAliexpressObj.getUserSettings();
                        let ali_api_request_url = "https://app.importify.net/dashboard/ali/get-product-info?token="+result.store_token+"&product_id="+product_id+"&ship_to="+encodeURIComponent(importifyAliexpressObj.user_country)+"&currency="+importifyAliexpressObj.user_currency+"&language="+importifyAliexpressObj.user_lang;
                        $.get(ali_api_request_url,
                            function(data)
                            {
                                $('#addBtnCon').hide();
                                $(".importify-processing-btn").remove();

                                let response = JSON.parse(data);

                                // In Case The product Was Found In the api
                                if(typeof(response.product) !== "undefined")
                                {
                                    importifyAliexpressObj.parseApiResult(response.product.result);
                                    importifyStartAliexpressProcess(true, importifyAliexpressObj.api_parse_result, result.store_platform, result.plan);
                                }
                                else if(typeof(response.api_not_connected) !== "undefined")
                                {
                                    createMenu("connect_ali","");
                                }
                                else
                                {
                                    createMenu("ali_product_not_found","");
                                }
                            }
                        );


                    }
                    
                    else
                    {
                        $('#addBtnCon').hide();
                        $(".importify-processing-btn").remove();
                        createMenu('unset', result.message)

                    }
                }
            );
		}
	);
}