if($('#extension_loaded').length) {
    $('#extension_loaded').val(1);
}
if(window.location.href.includes('?fbspy')) {
    createMenu('loader')
    $(document).ready(function () {
        setTimeout(function () {
            let a = $('a[href*="https://www.facebook.com/"]');
            if(a.length) {
                let href = a.attr('href');
                if(href[href.length - 1] == '/') {
                    href = href.slice(0, -1);
                }
                href += '/ads/?country=1';

                let message = `<a href="${href}">Click here to see their ads</a>`;
                createMenu('unset', message)

            } else {
                createMenu('unset','Sorry we didn\'t found facebook ad!')
            }
        }, 1000);

    });


}