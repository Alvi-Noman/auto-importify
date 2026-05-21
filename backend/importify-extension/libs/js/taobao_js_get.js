(function() {
    try {
        if (typeof(window.__ICE_APP_CONTEXT__) !== "undefined"
            && window.__ICE_APP_CONTEXT__
            && window.__ICE_APP_CONTEXT__.loaderData
            && window.__ICE_APP_CONTEXT__.loaderData.home
            && window.__ICE_APP_CONTEXT__.loaderData.home.data
            && window.__ICE_APP_CONTEXT__.loaderData.home.data.res) {

            var res = window.__ICE_APP_CONTEXT__.loaderData.home.data.res;
            localStorage.setItem("importify_taobao_json", JSON.stringify(res));
        }
    } catch(e) {}
})();
