// Macy's page-level script — runs in page context to extract product data from Pinia stores
// Pattern: same as shein_js_get.js and temu_intercept.js
(function() {
    try {
        var nuxtEl = document.getElementById('__nuxt');
        if (!nuxtEl || !nuxtEl.__vue_app__) return;

        var pinia = nuxtEl.__vue_app__.config.globalProperties.$pinia;
        if (!pinia) return;

        var productStore = pinia._s.get('productStore');
        var traitsStore = pinia._s.get('traitsStore');
        if (!productStore || !traitsStore) return;

        var product = productStore.$state.product;
        if (!product) return;

        var productId = product.id;

        // Reconstruct the same structure as the old data-bootstrap JSON
        var data = {
            product: {
                detail: product.detail || {},
                imagery: product.imagery || { images: [] },
                pricing: product.pricing || {},
                traits: {
                    colors: traitsStore.$state.colors[productId] || {},
                    sizes: traitsStore.$state.sizes[productId] || {}
                },
                id: productId
            }
        };

        localStorage.setItem("importifyMacysData", JSON.stringify(data));
    } catch(e) {
        // Silently fail — scraper will fall back to DOM extraction
    }
})();
