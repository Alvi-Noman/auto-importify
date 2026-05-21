if(typeof(window.context) !== "undefined" && typeof(window.context.result) !== "undefined" && typeof(window.context.result.global) !== "undefined" && typeof(window.context.result.global.globalData) !== "undefined")
{
	localStorage.setItem("importify_1688_json", JSON.stringify(window.context.result.global.globalData));

	let data_obj = window.context.result.global.globalData;
	if(typeof(data_obj.model) !== "undefined" && typeof(data_obj.model.offerDetail) !== "undefined" && typeof(data_obj.model.offerDetail.detailUrl) !== "undefined")
        {
            fetch(data_obj.model.offerDetail.detailUrl)
            .then(response => response.text())
            .then(data => {
                    let start_pos = data.indexOf("{");
                    let end_pos = data.length-1;
                    let json_string = data.substring(start_pos,end_pos);

                    try{
                    	let json_obj = JSON.parse(json_string);
                    	// Resolve lazy-loaded images and remove broken ones
                    	let descHtml = json_obj.content || "";
                    	if (descHtml) {
                    		let tmp = document.createElement("div");
                    		tmp.innerHTML = descHtml;
                    		tmp.querySelectorAll("img").forEach(function(img) {
                    			let realSrc = img.getAttribute("data-ks-lazyload")
                    				|| img.getAttribute("data-src")
                    				|| img.getAttribute("data-lazyload-src")
                    				|| img.getAttribute("src") || "";
                    			if (realSrc && realSrc.indexOf("//") === 0) realSrc = "https:" + realSrc;
                    			if (realSrc && realSrc.length > 5) {
                    				img.setAttribute("src", realSrc);
                    				img.removeAttribute("data-ks-lazyload");
                    				img.removeAttribute("data-src");
                    				img.removeAttribute("data-lazyload-src");
                    				img.setAttribute("style", "max-width:100%");
                    				img.removeAttribute("alt");
                    			} else {
                    				img.remove();
                    			}
                    		});
                    		descHtml = tmp.innerHTML;
                    	}
                    	localStorage.setItem("importify_1688_ext_desc", descHtml);
                    }
                    catch(err)
                    {
                    	// description parse error handled silently
                    }
                }
            );
        }
}
else
{
    // window.context not available — try window.__INIT_DATA as fallback
    // Don't remove localStorage if __INIT_DATA is available (preserves data for Pattern E)
    var _found1688 = false;
    try {
        if (typeof(window.__INIT_DATA) !== "undefined" && window.__INIT_DATA) {
            localStorage.setItem("importify_1688_initdata", JSON.stringify(window.__INIT_DATA));
            _found1688 = true;
        }
    } catch(e) {}
    // Also try to find __INIT_DATA from script tags (it may be assigned but not yet on window)
    if (!_found1688) {
        try {
            var scripts = document.querySelectorAll('script');
            for (var i = 0; i < scripts.length; i++) {
                var txt = scripts[i].textContent || '';
                if (txt.indexOf('window.__INIT_DATA=') > -1) {
                    var jsonStart = txt.indexOf('window.__INIT_DATA=') + 19;
                    var jsonStr = txt.substring(jsonStart);
                    var parsed = JSON.parse(jsonStr);
                    localStorage.setItem("importify_1688_initdata", JSON.stringify(parsed));
                    _found1688 = true;
                    break;
                }
            }
        } catch(e) {}
    }
    if (!_found1688) {
        localStorage.removeItem("importify_1688_ext_desc");
        localStorage.removeItem("importify_1688_json");
        localStorage.removeItem("importify_1688_initdata");
    }
}